"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Zone } from "@prisma/client";
import { db } from "@/lib/db";
import { getScheduledDate } from "@/lib/egypt-time";
import { isPhoneBlocked } from "@/lib/guards";
import { checkRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { getClientIP } from "@/lib/request";
import { donationSchema } from "@/lib/validation";

export type DonationFormState = {
    success: boolean;
    error?: string;
    fieldErrors?: {
        donorName?: string;
        donorPhone?: string;
        zone?: string;
        addressText?: string;
        description?: string;
        quantity?: string;
        deliveryMethod?: string;
    };
};

export async function submitDonation(
    _prevState: DonationFormState,
    formData: FormData
): Promise<DonationFormState> {
    const ip = await getClientIP();
    const rateLimitResult = checkRateLimit(ip, "donate", RATE_LIMITS.donate);
    if (!rateLimitResult.success) {
        return {
            success: false,
            error: `تم تجاوز الحد المسموح. يرجى المحاولة بعد ${rateLimitResult.resetInSeconds} ثانية.`,
        };
    }

    const parsed = donationSchema.safeParse({
        donorName: formData.get("donorName"),
        donorPhone: formData.get("donorPhone"),
        deliveryMethod: formData.get("deliveryMethod"),
        zone: formData.get("zone") || undefined,
        addressText: formData.get("addressText") || undefined,
        description: formData.get("description"),
        quantity: formData.get("quantity"),
    });

    if (!parsed.success) {
        const flat = parsed.error.flatten().fieldErrors;
        return {
            success: false,
            fieldErrors: {
                donorName: flat.donorName?.[0],
                donorPhone: flat.donorPhone?.[0],
                zone: flat.zone?.[0],
                addressText: flat.addressText?.[0],
                description: flat.description?.[0],
                quantity: flat.quantity?.[0],
                deliveryMethod: flat.deliveryMethod?.[0],
            },
        };
    }

    const { donorName, donorPhone, deliveryMethod, zone, addressText, description, quantity } =
        parsed.data;

    const phoneRateLimit = checkRateLimit(donorPhone, "donatePhone", RATE_LIMITS.donatePhone);
    if (!phoneRateLimit.success) {
        return {
            success: false,
            error: `تم إرسال عدة طلبات لهذا الرقم مؤخراً. يرجى المحاولة بعد ${Math.ceil(phoneRateLimit.resetInSeconds / 60)} دقيقة.`,
        };
    }

    if (await isPhoneBlocked(donorPhone)) {
        return {
            success: false,
            error: "عذراً، هذا الرقم محظور من استخدام النظام.",
            fieldErrors: {
                donorPhone: "تم حظر هذا الرقم من التبرع. يرجى التواصل مع الإدارة للمراجعة.",
            },
        };
    }

    const { date: scheduledDate, isForTomorrow } = getScheduledDate();

    let donationRef = "";

    try {
        const created = await db.donation.create({
            data: {
                donorName,
                donorPhone,
                zone: deliveryMethod === "PICKUP" ? (zone as Zone) : null,
                addressText: deliveryMethod === "PICKUP" ? (addressText?.trim() ?? null) : null,
                description,
                quantity,
                deliveryMethod,
                scheduledDate,
            },
            select: { id: true },
        });
        donationRef = created.id.slice(-6).toUpperCase();

        revalidatePath("/admin");
        revalidatePath("/volunteer/dashboard");
    } catch (error) {
        console.error("Error creating donation:", error);
        return {
            success: false,
            error: "حدث خطأ أثناء إرسال التبرع. يرجى المحاولة مرة أخرى.",
        };
    }

    redirect(
        `/success?method=${deliveryMethod}&tomorrow=${isForTomorrow}&ref=${donationRef}&qty=${quantity}`
    );
}
