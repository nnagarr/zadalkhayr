"use server";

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
    helpRequestSchema,
    NATIONAL_ID_REGEX,
    volunteerRegistrationSchema,
} from "@/lib/validation";

export type VolunteerActionResult =
    | { success: true }
    | { success: false; error: string };

class LimitExceededError extends Error {}

export async function assignDonationToSelf(
    donationId: string
): Promise<VolunteerActionResult> {
    const { user } = await requireVolunteer();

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
                    id: donationId,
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
            where: { id: donationId },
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

    const donation = await db.donation.findUnique({
        where: { id: donationId },
        select: { volunteerId: true, status: true },
    });

    if (!donation) {
        return { success: false, error: "الطلب غير موجود" };
    }

    if (donation.volunteerId !== user.id && user.role !== "ADMIN") {
        return { success: false, error: "ليست لديك صلاحية تعديل هذا الطلب" };
    }

    if (!ACTIVE_DONATION_STATUSES.includes(donation.status)) {
        return { success: false, error: "لا يمكن إلغاء استلام هذا الطلب في حالته الحالية" };
    }

    await db.donation.update({
        where: { id: donationId },
        data: {
            volunteerId: null,
            status: "PENDING",
        },
    });

    revalidatePath("/volunteer/dashboard");
    revalidatePath("/admin");
    return { success: true };
}

async function pickAvailableBeneficiaryId(
    where: Prisma.BeneficiaryWhereInput
): Promise<string | null> {
    const count = await db.beneficiary.count({ where });
    if (count === 0) return null;

    const skip = Math.floor(Math.random() * count);
    const picked = await db.beneficiary.findFirst({
        where,
        skip,
        orderBy: { id: "asc" },
        select: { id: true },
    });
    return picked?.id ?? null;
}

async function assignBeneficiary(donationId: string, volunteerZone: string | null) {
    const donation = await db.donation.findUnique({
        where: { id: donationId },
        select: { beneficiaryId: true },
    });

    if (donation?.beneficiaryId) return;

    const { start: todayStart, end: todayEnd } = getCairoDayRangeUTC();

    // Relational NOT EXISTS filter avoids shipping huge NOT IN id arrays and
    // selecting the full Beneficiary table into Node memory.
    const availableWhere: Prisma.BeneficiaryWhereInput = {
        isActive: true,
        donations: {
            none: {
                scheduledDate: { gte: todayStart, lte: todayEnd },
            },
        },
    };

    let selectedId = volunteerZone
        ? await pickAvailableBeneficiaryId({ ...availableWhere, zone: volunteerZone })
        : null;

    if (!selectedId) {
        selectedId = await pickAvailableBeneficiaryId(availableWhere);
    }

    if (!selectedId) return;

    await db.donation.updateMany({
        where: { id: donationId, beneficiaryId: null },
        data: { beneficiaryId: selectedId },
    });
}

export async function updateDonationStatus(
    donationId: string,
    newStatus: DonationStatus
): Promise<VolunteerActionResult> {
    const { user } = await requireVolunteer();

    const donation = await db.donation.findUnique({
        where: { id: donationId },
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
                id: donationId,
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
                id: donationId,
                status: donation.status,
                volunteerId: donation.volunteerId,
            },
            data: { status: newStatus },
        });
        if (updated.count === 0) {
            return { success: false, error: "تم تحديث حالة الطلب بالفعل" };
        }

        if (newStatus === "COLLECTED" || newStatus === "OUT_FOR_DELIVERY") {
            await assignBeneficiary(donationId, user.zone ?? null);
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

    const birthDate = new Date(parsed.data.dateOfBirth);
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

    await db.helpRequest.create({
        data: {
            requesterId: user.id,
            reason: parsed.data.reason,
            location: parsed.data.location,
            donationId: parsed.data.donationId ?? null,
        },
    });

    revalidatePath("/volunteer/dashboard");
    return { success: true };
}

export async function acceptHelpRequest(
    requestId: string
): Promise<VolunteerActionResult> {
    const { user } = await requireVolunteer();

    const updated = await db.helpRequest.updateMany({
        where: {
            id: requestId,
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
            where: { id: requestId },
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

    const request = await db.helpRequest.findUnique({
        where: { id: requestId },
        select: { requesterId: true, status: true },
    });

    if (!request) {
        return { success: false, error: "طلب المساعدة غير موجود" };
    }

    if (request.requesterId !== user.id && user.role !== "ADMIN") {
        return { success: false, error: "فقط صاحب الطلب يمكنه إغلاقه" };
    }

    if (request.status !== "PENDING" && request.status !== "ACCEPTED") {
        return { success: false, error: "تم إغلاق هذا الطلب بالفعل" };
    }

    await db.helpRequest.update({
        where: { id: requestId },
        data: { status: "RESOLVED" },
    });

    revalidatePath("/volunteer/dashboard");
    return { success: true };
}

export async function cancelHelpRequest(
    requestId: string
): Promise<VolunteerActionResult> {
    const { user } = await requireVolunteer();

    const request = await db.helpRequest.findUnique({
        where: { id: requestId },
        select: { requesterId: true, status: true },
    });

    if (!request) {
        return { success: false, error: "طلب المساعدة غير موجود" };
    }

    if (request.requesterId !== user.id && user.role !== "ADMIN") {
        return { success: false, error: "فقط صاحب الطلب يمكنه إلغاءه" };
    }

    if (request.status !== "PENDING" && request.status !== "ACCEPTED") {
        return { success: false, error: "لا يمكن إلغاء هذا الطلب في حالته الحالية" };
    }

    await db.helpRequest.update({
        where: { id: requestId },
        data: { status: "CANCELLED" },
    });

    revalidatePath("/volunteer/dashboard");
    return { success: true };
}
