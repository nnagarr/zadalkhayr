"use server";

import { randomInt } from "node:crypto";
import { revalidatePath } from "next/cache";
import { DonationStatus, Prisma } from "@prisma/client";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import {
    ACTIVE_DONATION_STATUSES,
    MAX_ACTIVE_VOLUNTEER_DONATIONS,
    VOLUNTEER_STATUS_TRANSITIONS,
} from "@/lib/constants";
import { getCairoDayRangeUTC } from "@/lib/egypt-time";
import { isPhoneBlocked, requireVolunteer } from "@/lib/guards";
import { checkRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { getSystemSettings } from "@/lib/settings";
import {
    calculateAge,
    entityIdSchema,
    helpRequestSchema,
    NATIONAL_ID_REGEX,
    volunteerRegistrationSchema,
} from "@/lib/validation";

export type VolunteerActionResult =
    | { success: true }
    | { success: false; error: string };

class LimitExceededError extends Error {}
class ActiveHelpRequestExistsError extends Error {}

// Fixed transaction-scoped advisory lock key (arbitrary constant) to serialize
// concurrent beneficiary selection and prevent double-assigning the same household.
const BENEFICIARY_ASSIGN_LOCK_KEY = 927_418_531;

const ALLOWED_VOLUNTEER_STATUS_VALUES = new Set<string>(Object.values(DonationStatus));

export async function assignDonationToSelf(
    donationId: string
): Promise<VolunteerActionResult> {
    const { user } = await requireVolunteer();

    const parsedId = entityIdSchema.safeParse(donationId);
    if (!parsedId.success) {
        return { success: false, error: "معرف الطلب غير صالح" };
    }
    const targetDonationId = parsedId.data;

    const rateLimitResult = checkRateLimit(
        user.id,
        "claimDonation",
        RATE_LIMITS.claimDonation
    );
    if (!rateLimitResult.success) {
        return {
            success: false,
            error: `تم تجاوز الحد المسموح لاستلام الطلبات. يرجى المحاولة بعد ${Math.ceil(rateLimitResult.resetInSeconds / 60)} دقيقة`,
        };
    }

    const settings = await getSystemSettings();
    if (!settings.volunteerDashOpen && user.role !== "ADMIN") {
        return { success: false, error: "لوحة المتطوعين مغلقة حالياً" };
    }

    const { start: todayStart, end: todayEnd } = getCairoDayRangeUTC();

    let updatedCount = 0;
    try {
        updatedCount = await db.$transaction(async (tx) => {
            const updated = await tx.donation.updateMany({
                where: {
                    id: targetDonationId,
                    status: "PENDING",
                    volunteerId: null,
                    deliveryMethod: "PICKUP",
                    scheduledDate: { gte: todayStart, lte: todayEnd },
                },
                data: {
                    volunteerId: user.id,
                    status: "ASSIGNED",
                },
            });

            if (updated.count === 0) {
                return 0;
            }

            const activeCount = await tx.donation.count({
                where: {
                    volunteerId: user.id,
                    status: { in: ACTIVE_DONATION_STATUSES },
                },
            });

            if (activeCount > MAX_ACTIVE_VOLUNTEER_DONATIONS) {
                throw new LimitExceededError();
            }

            return updated.count;
        });
    } catch (error) {
        if (error instanceof LimitExceededError) {
            return {
                success: false,
                error: `لا يمكنك استلام أكثر من ${MAX_ACTIVE_VOLUNTEER_DONATIONS} طلبات نشطة في نفس الوقت`,
            };
        }
        throw error;
    }

    if (updatedCount === 0) {
        const existing = await db.donation.findUnique({
            where: { id: targetDonationId },
            select: { volunteerId: true, status: true },
        });
        if (!existing) {
            return { success: false, error: "الطلب غير موجود" };
        }
        if (existing.volunteerId && existing.volunteerId !== user.id) {
            return { success: false, error: "عذراً، هذا الطلب مع متطوع آخر" };
        }
        return { success: false, error: "هذا الطلب غير متاح للاستلام حالياً" };
    }

    revalidatePath("/volunteer/dashboard");
    revalidatePath("/admin");
    return { success: true };
}

export async function releaseDonation(
    donationId: string
): Promise<VolunteerActionResult> {
    const { user } = await requireVolunteer();

    const parsedId = entityIdSchema.safeParse(donationId);
    if (!parsedId.success) {
        return { success: false, error: "معرف الطلب غير صالح" };
    }
    const targetDonationId = parsedId.data;

    // Atomic conditional update prevents TOCTOU races (e.g. overwriting COMPLETED)
    // and clears beneficiaryId so released orders do not leak or lock households.
    const updated = await db.donation.updateMany({
        where: {
            id: targetDonationId,
            status: { in: ACTIVE_DONATION_STATUSES },
            ...(user.role === "ADMIN" ? {} : { volunteerId: user.id }),
        },
        data: {
            volunteerId: null,
            beneficiaryId: null,
            status: "PENDING",
        },
    });

    if (updated.count === 0) {
        const donation = await db.donation.findUnique({
            where: { id: targetDonationId },
            select: { volunteerId: true, status: true },
        });

        if (!donation) {
            return { success: false, error: "الطلب غير موجود" };
        }

        if (donation.volunteerId !== user.id && user.role !== "ADMIN") {
            return { success: false, error: "ليست لديك صلاحية تعديل هذا الطلب" };
        }

        return { success: false, error: "لا يمكن إلغاء استلام هذا الطلب في حالته الحالية" };
    }

    revalidatePath("/volunteer/dashboard");
    revalidatePath("/admin");
    return { success: true };
}

async function pickAvailableBeneficiaryId(
    tx: Prisma.TransactionClient,
    where: Prisma.BeneficiaryWhereInput
): Promise<string | null> {
    const count = await tx.beneficiary.count({ where });
    if (count === 0) return null;

    const skip = randomInt(count);
    const picked = await tx.beneficiary.findFirst({
        where,
        skip,
        orderBy: { id: "asc" },
        select: { id: true },
    });
    return picked?.id ?? null;
}

async function assignBeneficiary(donationId: string, volunteerZone: string | null) {
    const { start: todayStart, end: todayEnd } = getCairoDayRangeUTC();

    await db.$transaction(async (tx) => {
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(${BENEFICIARY_ASSIGN_LOCK_KEY})`;

        const donation = await tx.donation.findUnique({
            where: { id: donationId },
            select: { beneficiaryId: true },
        });

        if (donation?.beneficiaryId) return;

        // Relational NOT EXISTS filter avoids shipping huge NOT IN id arrays and
        // ignores cancelled donations so households are not skipped all day.
        const availableWhere: Prisma.BeneficiaryWhereInput = {
            isActive: true,
            donations: {
                none: {
                    scheduledDate: { gte: todayStart, lte: todayEnd },
                    status: { not: "CANCELLED" },
                },
            },
        };

        let selectedId = volunteerZone
            ? await pickAvailableBeneficiaryId(tx, { ...availableWhere, zone: volunteerZone })
            : null;

        if (!selectedId) {
            selectedId = await pickAvailableBeneficiaryId(tx, availableWhere);
        }

        if (!selectedId) return;

        await tx.donation.updateMany({
            where: { id: donationId, beneficiaryId: null },
            data: { beneficiaryId: selectedId },
        });
    });
}

export async function updateDonationStatus(
    donationId: string,
    newStatus: DonationStatus
): Promise<VolunteerActionResult> {
    const { user } = await requireVolunteer();

    const parsedId = entityIdSchema.safeParse(donationId);
    if (!parsedId.success) {
        return { success: false, error: "معرف الطلب غير صالح" };
    }
    if (typeof newStatus !== "string" || !ALLOWED_VOLUNTEER_STATUS_VALUES.has(newStatus)) {
        return { success: false, error: "انتقال الحالة غير مسموح به" };
    }
    const targetDonationId = parsedId.data;

    const donation = await db.donation.findUnique({
        where: { id: targetDonationId },
        select: { volunteerId: true, status: true },
    });

    if (!donation) {
        return { success: false, error: "الطلب غير موجود" };
    }

    if (donation.volunteerId !== user.id && user.role !== "ADMIN") {
        return { success: false, error: "ليست لديك صلاحية تعديل هذا الطلب" };
    }

    const expectedNext = VOLUNTEER_STATUS_TRANSITIONS[donation.status];
    if (expectedNext !== newStatus) {
        return { success: false, error: "انتقال الحالة غير مسموح به" };
    }

    if (newStatus === "COMPLETED") {
        // Retain volunteerId so delivery history and completed counts stay accurate.
        const updated = await db.donation.updateMany({
            where: {
                id: targetDonationId,
                status: donation.status,
                volunteerId: donation.volunteerId,
            },
            data: {
                status: "COMPLETED",
                deliveredByName: user.name,
            },
        });
        if (updated.count === 0) {
            return { success: false, error: "تم تحديث حالة الطلب بالفعل" };
        }
    } else {
        const updated = await db.donation.updateMany({
            where: {
                id: targetDonationId,
                status: donation.status,
                volunteerId: donation.volunteerId,
            },
            data: { status: newStatus },
        });
        if (updated.count === 0) {
            return { success: false, error: "تم تحديث حالة الطلب بالفعل" };
        }

        if (newStatus === "COLLECTED" || newStatus === "OUT_FOR_DELIVERY") {
            await assignBeneficiary(targetDonationId, user.zone ?? null);
        }
    }

    revalidatePath("/volunteer/dashboard");
    revalidatePath("/admin");
    return { success: true };
}

export type VolunteerRegistrationState = {
    error?:
        | string
        | {
              nationalId?: string[];
              vehicleType?: string[];
              addressText?: string[];
              zone?: string[];
              gender?: string[];
              dateOfBirth?: string[];
          };
} | null;

export async function registerAsVolunteer(
    _prevState: VolunteerRegistrationState,
    formData: FormData
): Promise<VolunteerRegistrationState> {
    const session = await auth();
    if (!session?.user?.id) {
        return { error: "غير مصرح" };
    }

    const existingUser = await db.user.findUnique({
        where: { id: session.user.id },
        select: { id: true, role: true, phone: true },
    });

    if (!existingUser) {
        return { error: "الحساب غير موجود. يرجى تسجيل الخروج وإنشاء حساب جديد." };
    }

    if (await isPhoneBlocked(existingUser.phone)) {
        return { error: "عذراً، هذا الحساب محظور من التسجيل كمتطوع." };
    }

    if (existingUser.role !== "USER") {
        return { error: "لديك طلب تطوع قيد المراجعة أو أنت مسجل بالفعل كمتطوع." };
    }

    const rateLimitResult = checkRateLimit(
        existingUser.id,
        "volunteerRegister",
        RATE_LIMITS.volunteerRegister
    );
    if (!rateLimitResult.success) {
        return {
            error: `تم تجاوز الحد المسموح لمحاولات التسجيل. يرجى المحاولة بعد ${Math.ceil(rateLimitResult.resetInSeconds / 60)} دقيقة`,
        };
    }

    const parsed = volunteerRegistrationSchema.safeParse({
        nationalId: formData.get("nationalId") || undefined,
        vehicleType: formData.get("vehicleType"),
        addressText: formData.get("addressText"),
        zone: formData.get("zone"),
        gender: formData.get("gender"),
        dateOfBirth: formData.get("dateOfBirth"),
    });

    if (!parsed.success) {
        return { error: parsed.error.flatten().fieldErrors };
    }

    const birthDate = new Date(`${parsed.data.dateOfBirth}T00:00:00Z`);
    const age = calculateAge(birthDate);

    if (age >= 18) {
        if (!parsed.data.nationalId || !NATIONAL_ID_REGEX.test(parsed.data.nationalId)) {
            return {
                error: {
                    nationalId: ["الرقم القومي يجب أن يتكون من 14 رقماً للبالغين (18 سنة فأكبر)"],
                },
            };
        }
    }

    try {
        const updated = await db.user.updateMany({
            where: { id: session.user.id, role: "USER" },
            data: {
                nationalId: age >= 18 ? parsed.data.nationalId : null,
                vehicleType: parsed.data.vehicleType,
                addressText: parsed.data.addressText,
                zone: parsed.data.zone,
                gender: parsed.data.gender,
                dateOfBirth: birthDate,
                role: "PENDING_VOLUNTEER",
            },
        });
        if (updated.count === 0) {
            return { error: "لديك طلب تطوع قيد المراجعة أو أنت مسجل بالفعل كمتطوع." };
        }
    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2002"
        ) {
            return { error: { nationalId: ["الرقم القومي مسجل بالفعل لمستخدم آخر"] } };
        }
        console.error("Error registering volunteer:", error);
        return { error: "حدث خطأ غير متوقع" };
    }

    revalidatePath("/volunteer");
    return null;
}

export async function createHelpRequest(
    reason: string,
    location: string,
    donationId?: string
): Promise<VolunteerActionResult> {
    const { user } = await requireVolunteer();

    const rateLimitResult = checkRateLimit(user.id, "helpRequest", RATE_LIMITS.helpRequest);
    if (!rateLimitResult.success) {
        return {
            success: false,
            error: `تم تجاوز الحد المسموح. يرجى المحاولة بعد ${Math.ceil(rateLimitResult.resetInSeconds / 60)} دقيقة`,
        };
    }

    const parsed = helpRequestSchema.safeParse({ reason, location, donationId });
    if (!parsed.success) {
        return {
            success: false,
            error: parsed.error.issues[0]?.message ?? "بيانات طلب المساعدة غير صالحة",
        };
    }

    const existingRequest = await db.helpRequest.findFirst({
        where: {
            requesterId: user.id,
            status: { in: ["PENDING", "ACCEPTED"] },
        },
        select: { id: true },
    });

    if (existingRequest) {
        return { success: false, error: "لديك طلب مساعدة نشط بالفعل" };
    }

    if (parsed.data.donationId) {
        const donation = await db.donation.findUnique({
            where: { id: parsed.data.donationId },
            select: { volunteerId: true },
        });
        if (!donation || (donation.volunteerId !== user.id && user.role !== "ADMIN")) {
            return { success: false, error: "الطلب المرتبط غير صالح" };
        }
    }

    try {
        await db.$transaction(async (tx) => {
            await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`help_req:${user.id}`}))`;

            const active = await tx.helpRequest.findFirst({
                where: {
                    requesterId: user.id,
                    status: { in: ["PENDING", "ACCEPTED"] },
                },
                select: { id: true },
            });

            if (active) {
                throw new ActiveHelpRequestExistsError();
            }

            await tx.helpRequest.create({
                data: {
                    requesterId: user.id,
                    reason: parsed.data.reason,
                    location: parsed.data.location,
                    donationId: parsed.data.donationId ?? null,
                },
            });
        });
    } catch (error) {
        if (error instanceof ActiveHelpRequestExistsError) {
            return { success: false, error: "لديك طلب مساعدة نشط بالفعل" };
        }
        throw error;
    }

    revalidatePath("/volunteer/dashboard");
    return { success: true };
}

export async function acceptHelpRequest(
    requestId: string
): Promise<VolunteerActionResult> {
    const { user } = await requireVolunteer();

    const parsedId = entityIdSchema.safeParse(requestId);
    if (!parsedId.success) {
        return { success: false, error: "معرف الطلب غير صالح" };
    }
    const targetRequestId = parsedId.data;

    const updated = await db.helpRequest.updateMany({
        where: {
            id: targetRequestId,
            status: "PENDING",
            requesterId: { not: user.id },
        },
        data: {
            status: "ACCEPTED",
            helperId: user.id,
        },
    });

    if (updated.count === 0) {
        const existing = await db.helpRequest.findUnique({
            where: { id: targetRequestId },
            select: { status: true, requesterId: true },
        });
        if (!existing) {
            return { success: false, error: "طلب المساعدة غير موجود" };
        }
        if (existing.requesterId === user.id) {
            return { success: false, error: "لا يمكنك قبول طلبك الخاص" };
        }
        return { success: false, error: "تم قبول هذا الطلب بالفعل" };
    }

    revalidatePath("/volunteer/dashboard");
    return { success: true };
}

export async function resolveHelpRequest(
    requestId: string
): Promise<VolunteerActionResult> {
    const { user } = await requireVolunteer();

    const parsedId = entityIdSchema.safeParse(requestId);
    if (!parsedId.success) {
        return { success: false, error: "معرف الطلب غير صالح" };
    }
    const targetRequestId = parsedId.data;

    const updated = await db.helpRequest.updateMany({
        where: {
            id: targetRequestId,
            status: { in: ["PENDING", "ACCEPTED"] },
            ...(user.role === "ADMIN" ? {} : { requesterId: user.id }),
        },
        data: { status: "RESOLVED" },
    });

    if (updated.count === 0) {
        const request = await db.helpRequest.findUnique({
            where: { id: targetRequestId },
            select: { requesterId: true, status: true },
        });

        if (!request) {
            return { success: false, error: "طلب المساعدة غير موجود" };
        }

        if (request.requesterId !== user.id && user.role !== "ADMIN") {
            return { success: false, error: "فقط صاحب الطلب يمكنه إغلاقه" };
        }

        return { success: false, error: "تم إغلاق هذا الطلب بالفعل" };
    }

    revalidatePath("/volunteer/dashboard");
    return { success: true };
}

export async function cancelHelpRequest(
    requestId: string
): Promise<VolunteerActionResult> {
    const { user } = await requireVolunteer();

    const parsedId = entityIdSchema.safeParse(requestId);
    if (!parsedId.success) {
        return { success: false, error: "معرف الطلب غير صالح" };
    }
    const targetRequestId = parsedId.data;

    const updated = await db.helpRequest.updateMany({
        where: {
            id: targetRequestId,
            status: { in: ["PENDING", "ACCEPTED"] },
            ...(user.role === "ADMIN" ? {} : { requesterId: user.id }),
        },
        data: { status: "CANCELLED" },
    });

    if (updated.count === 0) {
        const request = await db.helpRequest.findUnique({
            where: { id: targetRequestId },
            select: { requesterId: true, status: true },
        });

        if (!request) {
            return { success: false, error: "طلب المساعدة غير موجود" };
        }

        if (request.requesterId !== user.id && user.role !== "ADMIN") {
            return { success: false, error: "فقط صاحب الطلب يمكنه إلغاءه" };
        }

        return { success: false, error: "لا يمكن إلغاء هذا الطلب في حالته الحالية" };
    }

    revalidatePath("/volunteer/dashboard");
    return { success: true };
}
