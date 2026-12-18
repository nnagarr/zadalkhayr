import { auth } from "@/auth";
import { db } from "./db";
import { normalizePhone } from "./validation";

export class AuthGuardError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "AuthGuardError";
    }
}

export async function isPhoneBlocked(phone: string): Promise<boolean> {
    const normalized = normalizePhone(phone);
    if (!normalized) return false;

    const blocked = await db.blockedPhone.findUnique({
        where: { phone: normalized },
        select: { id: true },
    });

    return Boolean(blocked);
}

/**
 * Verifies the current user exists in the database and is not blocked.
 */
export async function requireUser() {
    const session = await auth();
    if (!session?.user?.id) {
        throw new AuthGuardError("Unauthorized");
    }

    const dbUser = await db.user.findUnique({
        where: { id: session.user.id },
        select: { id: true, role: true, name: true, phone: true, zone: true },
    });

    if (!dbUser) {
        throw new AuthGuardError("Unauthorized");
    }

    if (await isPhoneBlocked(dbUser.phone)) {
        throw new AuthGuardError("Account is blocked");
    }

    return { session, user: dbUser };
}

/**
 * Verifies the current user is an active (non-blocked) ADMIN directly against
 * the database so demotions take effect immediately regardless of JWT age.
 */
export async function requireAdmin() {
    const { session, user } = await requireUser();

    if (user.role !== "ADMIN") {
        throw new AuthGuardError("Unauthorized");
    }

    return { session, user, adminName: user.name };
}

/**
 * Verifies the current user is an active (non-blocked) VOLUNTEER or ADMIN
 * directly against the database.
 */
export async function requireVolunteer() {
    const { session, user } = await requireUser();

    if (user.role !== "VOLUNTEER" && user.role !== "ADMIN") {
        throw new AuthGuardError("Unauthorized");
    }

    return { session, user };
}
