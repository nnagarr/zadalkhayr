"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { signIn, signOut } from "@/auth";
import { db } from "@/lib/db";
import { isPhoneBlocked } from "@/lib/guards";
import { getClientIP } from "@/lib/request";
import {
    checkRateLimit,
    isAccountLocked,
    RATE_LIMITS,
    trackLoginAttempt,
} from "@/lib/rate-limit";
import { BCRYPT_ROUNDS, loginSchema, signUpSchema } from "@/lib/validation";

export type AuthActionState =
    | {
          error?:
              | string
              | {
                    name?: string[];
                    phone?: string[];
                    password?: string[];
                };
      }
    | undefined;

export async function signOutAction() {
    await signOut({ redirectTo: "/" });
}

export async function signUp(
    _prevState: AuthActionState,
    formData: FormData
): Promise<AuthActionState> {
    const ip = await getClientIP();
    const rateLimitResult = checkRateLimit(ip, "signup", RATE_LIMITS.signup);
    if (!rateLimitResult.success) {
        return {
            error: `تم تجاوز الحد المسموح. يرجى المحاولة بعد ${Math.ceil(rateLimitResult.resetInSeconds / 60)} دقيقة`,
        };
    }

    const validatedFields = signUpSchema.safeParse({
        name: formData.get("name"),
        phone: formData.get("phone"),
        password: formData.get("password"),
    });

    if (!validatedFields.success) {
        return { error: validatedFields.error.flatten().fieldErrors };
    }

    const { name, phone, password } = validatedFields.data;

    if (await isPhoneBlocked(phone)) {
        return { error: { phone: ["عذراً، هذا الرقم محظور من إنشاء حساب جديد."] } };
    }

    try {
        const hashedPassword = await bcrypt.hash(password, BCRYPT_ROUNDS);
        await db.user.create({
            data: {
                name,
                phone,
                password: hashedPassword,
            },
        });
    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2002"
        ) {
            return { error: { phone: ["رقم الهاتف مسجل بالفعل"] } };
        }
        console.error("Error during signup:", error);
        return { error: "حدث خطأ أثناء إنشاء الحساب. يرجى المحاولة مرة أخرى." };
    }

    try {
        await signIn("credentials", {
            phone,
            password,
            redirect: false,
        });
    } catch (error) {
        if (error instanceof AuthError) {
            return { error: "تم إنشاء الحساب ولكن تعذر تسجيل الدخول تلقائياً." };
        }
        throw error;
    }

    redirect("/");
}

export async function login(
    _prevState: AuthActionState,
    formData: FormData
): Promise<AuthActionState> {
    const validatedFields = loginSchema.safeParse({
        phone: formData.get("phone"),
        password: formData.get("password"),
    });

    if (!validatedFields.success) {
        return { error: "يرجى إدخال رقم هاتف وكلمة مرور صحيحين" };
    }

    const { phone, password } = validatedFields.data;

    const ip = await getClientIP();
    const rateLimitResult = checkRateLimit(ip, "login", RATE_LIMITS.login);
    if (!rateLimitResult.success) {
        return {
            error: `تم تجاوز الحد المسموح. يرجى المحاولة بعد ${Math.ceil(rateLimitResult.resetInSeconds / 60)} دقيقة`,
        };
    }

    const lockStatus = isAccountLocked(phone);
    if (lockStatus.isLocked) {
        return {
            error: `تم تجميد الحساب مؤقتاً. يرجى المحاولة بعد ${lockStatus.lockoutMinutes} دقيقة`,
        };
    }

    try {
        await signIn("credentials", {
            phone,
            password,
            redirect: false,
        });
    } catch (error) {
        if (error instanceof AuthError) {
            const lockResult = trackLoginAttempt(phone, false);
            if (lockResult.isLocked) {
                return {
                    error: `تم تجميد الحساب مؤقتاً بسبب محاولات خاطئة متعددة. يرجى المحاولة بعد ${lockResult.lockoutMinutes} دقيقة`,
                };
            }

            if (error.type === "CredentialsSignin") {
                return { error: "رقم الهاتف أو كلمة المرور غير صحيحة" };
            }

            return { error: "حدث خطأ ما. يرجى المحاولة مرة أخرى" };
        }
        throw error;
    }

    trackLoginAttempt(phone, true);
    redirect("/");
}
