"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { AuthGuardError, requireUser } from "@/lib/guards";
import { checkRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import {
    BCRYPT_ROUNDS,
    passwordChangeSchema,
    profileUpdateSchema,
    volunteerProfileSchema,
} from "@/lib/validation";

export type ProfileFormState = {
    error?:
        | string
        | {
              name?: string[];
              currentPassword?: string[];
              newPassword?: string[];
              confirmPassword?: string[];
              vehicleType?: string[];
              zone?: string[];
              addressText?: string[];
          };
    success?: string;
};

function handleGuardError(error: unknown): ProfileFormState {
    if (error instanceof AuthGuardError) {
        return {
            error:
                error.message === "Account is blocked"
                    ? "عذراً، هذا الحساب محظور."
                    : "غير مصرح لك",
        };
    }
    throw error;
}

export async function updateProfile(
    _prevState: ProfileFormState,
    formData: FormData
): Promise<ProfileFormState> {
    let userId: string;
    try {
        const { user } = await requireUser();
        userId = user.id;
    } catch (error) {
        return handleGuardError(error);
    }

    const validatedFields = profileUpdateSchema.safeParse({
        name: formData.get("name"),
    });

    if (!validatedFields.success) {
        return { error: validatedFields.error.flatten().fieldErrors };
    }

    try {
        await db.user.update({
            where: { id: userId },
            data: { name: validatedFields.data.name },
        });
        revalidatePath("/profile");
        revalidatePath("/", "layout");
        return { success: "تم تحديث الملف الشخصي بنجاح" };
    } catch (error) {
        console.error("Error updating profile:", error);
        return { error: "حدث خطأ أثناء التحديث" };
    }
}

export async function changePassword(
    _prevState: ProfileFormState,
    formData: FormData
): Promise<ProfileFormState> {
    let userId: string;
    try {
        const { user } = await requireUser();
        userId = user.id;
    } catch (error) {
        return handleGuardError(error);
    }

    const rateLimitResult = checkRateLimit(
        userId,
        "passwordChange",
        RATE_LIMITS.passwordChange
    );
    if (!rateLimitResult.success) {
        return {
            error: `تم تجاوز الحد المسموح. يرجى المحاولة بعد ${Math.ceil(rateLimitResult.resetInSeconds / 60)} دقيقة`,
        };
    }

    const validatedFields = passwordChangeSchema.safeParse({
        currentPassword: formData.get("currentPassword"),
        newPassword: formData.get("newPassword"),
        confirmPassword: formData.get("confirmPassword"),
    });

    if (!validatedFields.success) {
        return { error: validatedFields.error.flatten().fieldErrors };
    }

    const { currentPassword, newPassword } = validatedFields.data;

    try {
        const user = await db.user.findUnique({
            where: { id: userId },
            select: { password: true },
        });

        if (!user?.password) {
            return { error: "المستخدم غير موجود" };
        }

        const isValid = await bcrypt.compare(currentPassword, user.password);
        if (!isValid) {
            return { error: { currentPassword: ["كلمة المرور الحالية غير صحيحة"] } };
        }

        const hashedPassword = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
        await db.user.update({
            where: { id: userId },
            data: { password: hashedPassword },
        });

        revalidatePath("/profile");
        return { success: "تم تغيير كلمة المرور بنجاح" };
    } catch (error) {
        console.error("Error changing password:", error);
        return { error: "حدث خطأ أثناء تغيير كلمة المرور" };
    }
}

export async function updateVolunteerProfile(
    _prevState: ProfileFormState,
    formData: FormData
): Promise<ProfileFormState> {
    let userId: string;
    try {
        const { user } = await requireUser();
        userId = user.id;
    } catch (error) {
        return handleGuardError(error);
    }

    const validatedFields = volunteerProfileSchema.safeParse({
        vehicleType: formData.get("vehicleType"),
        zone: formData.get("zone"),
        addressText: formData.get("addressText"),
    });

    if (!validatedFields.success) {
        return { error: validatedFields.error.flatten().fieldErrors };
    }

    try {
        await db.user.update({
            where: { id: userId },
            data: {
                vehicleType: validatedFields.data.vehicleType,
                zone: validatedFields.data.zone,
                addressText: validatedFields.data.addressText,
            },
        });
        revalidatePath("/profile");
        revalidatePath("/volunteer/dashboard");
        return { success: "تم تحديث البيانات بنجاح" };
    } catch (error) {
        console.error("Error updating volunteer profile:", error);
        return { error: "حدث خطأ أثناء تحديث بيانات التطوع" };
    }
}
