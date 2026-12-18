"use server";

import { revalidatePath } from "next/cache";
import { DonationStatus, Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import {
    ACTIVE_DONATION_STATUSES,
    MAX_BENEFICIARY_IMPORT_BYTES,
    MAX_BENEFICIARY_IMPORT_ROWS,
} from "@/lib/constants";
import { requireAdmin } from "@/lib/guards";
import {
    beneficiaryImportItemSchema,
    isValidEgyptianPhone,
    MAX_LENGTHS,
    normalizePhone,
    updateDonationSchema,
    userRoleSchema,
} from "@/lib/validation";

export type ActionResult =
    | { success: true }
    | { success: false; error: string };

interface UpdateDonationData {
    status: DonationStatus;
    volunteerId: string | null;
    adminNotes: string | null;
}

const VOLUNTEER_CLEAR_FIELDS = {
    nationalId: null,
    vehicleType: null,
    addressText: null,
    zone: null,
    gender: null,
    dateOfBirth: null,
} as const;

async function updateUserOrError(
    userId: string,
    data: Prisma.UserUpdateInput,
    fallbackError: string
): Promise<ActionResult> {
    try {
        await db.user.update({ where: { id: userId }, data });
        return { success: true };
    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2025"
        ) {
            return { success: false, error: "المستخدم غير موجود" };
        }
        console.error(fallbackError, error);
        return { success: false, error: fallbackError };
    }
}

export async function updateDonation(
    id: string,
    data: UpdateDonationData
): Promise<ActionResult> {
    await requireAdmin();

    const parsed = updateDonationSchema.safeParse({ id, ...data });
    if (!parsed.success) {
        return { success: false, error: "بيانات التحديث غير صالحة" };
    }

    const { status, volunteerId, adminNotes } = parsed.data;

    const donation = await db.donation.findUnique({
        where: { id },
        select: {
            volunteerId: true,
            volunteer: { select: { id: true, name: true, role: true } },
        },
    });

    if (!donation) {
        return { success: false, error: "التبرع غير موجود" };
    }

    let finalStatus: DonationStatus = status;
    let finalVolunteerId: string | null = volunteerId;
    let deliveredByName: string | undefined;

    if (status === "COMPLETED") {
        // Keep volunteerId linked for delivery history; active queues already filter by status.
        if (volunteerId) {
            const volunteer =
                donation.volunteer?.id === volunteerId
                    ? donation.volunteer
                    : await db.user.findUnique({
                          where: { id: volunteerId },
                          select: { id: true, name: true, role: true },
                      });
            if (volunteer) {
                if (volunteer.role !== "VOLUNTEER" && volunteer.role !== "ADMIN") {
                    return { success: false, error: "المتطوع المحدد غير صالح" };
                }
                finalVolunteerId = volunteer.id;
                deliveredByName = volunteer.name;
            } else {
                finalVolunteerId = donation.volunteerId;
                deliveredByName = donation.volunteer?.name;
            }
        } else {
            finalVolunteerId = donation.volunteerId;
            deliveredByName = donation.volunteer?.name;
        }
    } else if (status === "PENDING" || status === "CANCELLED") {
        finalVolunteerId = null;
    } else if (ACTIVE_DONATION_STATUSES.includes(status)) {
        if (!volunteerId) {
            finalStatus = "PENDING";
            finalVolunteerId = null;
        } else {
            const volunteer =
                donation.volunteer?.id === volunteerId
                    ? donation.volunteer
                    : await db.user.findUnique({
                          where: { id: volunteerId },
                          select: { id: true, role: true },
                      });
            if (!volunteer || (volunteer.role !== "VOLUNTEER" && volunteer.role !== "ADMIN")) {
                return { success: false, error: "المتطوع المحدد غير صالح" };
            }
        }
    }

    await db.donation.update({
        where: { id },
        data: {
            status: finalStatus,
            volunteerId: finalVolunteerId,
            adminNotes: adminNotes || null,
            ...(deliveredByName ? { deliveredByName } : {}),
        },
    });

    revalidatePath("/admin");
    revalidatePath("/volunteer/dashboard");
    return { success: true };
}

export async function blockPhone(
    phone: string,
    reason?: string
): Promise<ActionResult> {
    const { user, adminName } = await requireAdmin();
    const normalizedPhone = normalizePhone(phone);

    if (!isValidEgyptianPhone(normalizedPhone)) {
        return { success: false, error: "رقم الهاتف غير صالح" };
    }

    const trimmedReason = reason?.trim().slice(0, MAX_LENGTHS.blockReason) || null;

    if (normalizePhone(user.phone) === normalizedPhone) {
        return { success: false, error: "لا يمكنك حظر رقمك الخاص" };
    }

    try {
        await db.blockedPhone.create({
            data: {
                phone: normalizedPhone,
                reason: trimmedReason,
                blockedBy: adminName,
            },
        });
    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2002"
        ) {
            return { success: false, error: "هذا الرقم محظور بالفعل" };
        }
        console.error("Error blocking phone:", error);
        return { success: false, error: "حدث خطأ أثناء حظر الرقم" };
    }

    revalidatePath("/admin");
    return { success: true };
}

export async function unblockPhone(phone: string): Promise<ActionResult> {
    await requireAdmin();
    const normalizedPhone = normalizePhone(phone);

    try {
        await db.blockedPhone.delete({
            where: { phone: normalizedPhone },
        });
    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2025"
        ) {
            return { success: false, error: "هذا الرقم غير محظور" };
        }
        console.error("Error unblocking phone:", error);
        return { success: false, error: "حدث خطأ أثناء إلغاء الحظر" };
    }

    revalidatePath("/admin");
    return { success: true };
}

export async function approveVolunteer(userId: string): Promise<ActionResult> {
    await requireAdmin();

    const result = await updateUserOrError(
        userId,
        { role: "VOLUNTEER" },
        "حدث خطأ أثناء قبول المتطوع"
    );
    if (!result.success) return result;

    revalidatePath("/admin");
    revalidatePath("/volunteer/pending");
    return result;
}

export async function rejectVolunteer(userId: string): Promise<ActionResult> {
    await requireAdmin();

    const result = await updateUserOrError(
        userId,
        { role: "USER", ...VOLUNTEER_CLEAR_FIELDS },
        "حدث خطأ أثناء رفض الطلب"
    );
    if (!result.success) return result;

    revalidatePath("/admin");
    revalidatePath("/volunteer/pending");
    return result;
}

export async function changeUserRole(
    userId: string,
    newRole: string
): Promise<ActionResult> {
    const { user } = await requireAdmin();

    if (userId === user.id) {
        return { success: false, error: "لا يمكنك تغيير دورك الخاص" };
    }

    const parsedRole = userRoleSchema.safeParse(newRole);
    if (!parsedRole.success) {
        return { success: false, error: "دور غير صالح" };
    }

    const result = await updateUserOrError(
        userId,
        {
            role: parsedRole.data,
            ...(parsedRole.data === "USER" ? VOLUNTEER_CLEAR_FIELDS : {}),
        },
        "حدث خطأ أثناء تغيير الدور"
    );
    if (!result.success) return result;

    revalidatePath("/admin");
    return result;
}

export async function toggleVolunteerDashboard(open: boolean): Promise<ActionResult> {
    const { adminName } = await requireAdmin();

    await db.systemSettings.upsert({
        where: { id: "main" },
        create: {
            id: "main",
            volunteerDashOpen: Boolean(open),
            updatedBy: adminName,
        },
        update: {
            volunteerDashOpen: Boolean(open),
            updatedBy: adminName,
        },
    });

    revalidatePath("/admin");
    revalidatePath("/volunteer/dashboard");
    return { success: true };
}

export type ImportBeneficiariesResult =
    | { success: true; count: number; skipped: number }
    | { success: false; error: string };

export async function importBeneficiaries(
    jsonData: string
): Promise<ImportBeneficiariesResult> {
    await requireAdmin();

    if (Buffer.byteLength(jsonData, "utf8") > MAX_BENEFICIARY_IMPORT_BYTES) {
        return { success: false, error: "حجم الملف يتجاوز الحد الأقصى المسموح (2 ميجابايت)" };
    }

    let raw: unknown;
    try {
        raw = JSON.parse(jsonData);
    } catch {
        return { success: false, error: "صيغة JSON غير صحيحة" };
    }

    if (!Array.isArray(raw)) {
        return { success: false, error: "صيغة JSON غير صحيحة: يجب أن تكون مصفوفة" };
    }

    if (raw.length > MAX_BENEFICIARY_IMPORT_ROWS) {
        return {
            success: false,
            error: `عدد الصفوف يتجاوز الحد الأقصى (${MAX_BENEFICIARY_IMPORT_ROWS})`,
        };
    }

    let skipped = 0;
    const deduplicatedByPhone = new Map<
        string,
        { name: string; phone: string; zone: string; address: string; familyMembers: number }
    >();

    for (const item of raw) {
        const parsed = beneficiaryImportItemSchema.safeParse(item);
        if (!parsed.success) {
            skipped++;
            continue;
        }
        const { name, phoneNumber: phone, zone, address, familyMembers } = parsed.data;
        // Last valid entry wins when duplicate phones appear in the same upload.
        deduplicatedByPhone.set(phone, { name, phone, zone, address, familyMembers });
    }

    const entries = Array.from(deduplicatedByPhone.values());
    if (entries.length === 0) {
        return { success: true, count: 0, skipped };
    }

    const existingRows = await db.beneficiary.findMany({
        where: { phone: { in: entries.map((e) => e.phone) } },
        select: { id: true, phone: true },
    });

    const existingByPhone = new Map<string, string>();
    for (const row of existingRows) {
        if (!existingByPhone.has(row.phone)) {
            existingByPhone.set(row.phone, row.id);
        }
    }

    const toCreate: {
        name: string;
        phone: string;
        zone: string;
        address: string;
        familyMembers: number;
        isActive: boolean;
    }[] = [];
    const toUpdate: {
        id: string;
        name: string;
        zone: string;
        address: string;
        familyMembers: number;
    }[] = [];

    for (const entry of entries) {
        const existingId = existingByPhone.get(entry.phone);
        if (existingId) {
            toUpdate.push({
                id: existingId,
                name: entry.name,
                zone: entry.zone,
                address: entry.address,
                familyMembers: entry.familyMembers,
            });
        } else {
            toCreate.push({ ...entry, isActive: true });
        }
    }

    const operations: Prisma.PrismaPromise<unknown>[] = [];
    if (toCreate.length > 0) {
        operations.push(db.beneficiary.createMany({ data: toCreate }));
    }
    for (const row of toUpdate) {
        operations.push(
            db.beneficiary.update({
                where: { id: row.id },
                data: {
                    name: row.name,
                    zone: row.zone,
                    address: row.address,
                    familyMembers: row.familyMembers,
                    isActive: true,
                },
            })
        );
    }

    // Batch transaction avoids holding an interactive JS transaction open across
    // hundreds of sequential round-trips.
    await db.$transaction(operations);

    revalidatePath("/admin");
    return { success: true, count: toCreate.length + toUpdate.length, skipped };
}
