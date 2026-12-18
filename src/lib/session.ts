import { cache } from "react";
import { auth } from "@/auth";
import { db } from "./db";
import { isPhoneBlocked } from "./guards";

/**
 * Per-request memoized session lookup so RootLayout and page components
 * share a single JWT decode within the same render pass.
 */
export const getSession = cache(async () => auth());

/**
 * Per-request memoized current user lookup returning only non-sensitive fields.
 * Reused across RootLayout and route pages to avoid duplicate User queries
 * while keeping name/role edits immediately visible without re-login.
 */
export const getCurrentUser = cache(async () => {
    const session = await getSession();
    if (!session?.user?.id) return null;

    return db.user.findUnique({
        where: { id: session.user.id },
        select: {
            id: true,
            name: true,
            phone: true,
            role: true,
            zone: true,
            vehicleType: true,
            addressText: true,
            createdAt: true,
        },
    });
});

/**
 * Per-request memoized blocked-phone check.
 */
export const isPhoneBlockedCached = cache(async (phone: string) => isPhoneBlocked(phone));
