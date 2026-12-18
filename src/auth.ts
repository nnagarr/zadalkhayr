import { randomBytes } from "node:crypto";
import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { extractClientIPFromHeaders } from "@/lib/client-ip";
import { db } from "@/lib/db";
import {
    checkRateLimit,
    isAccountLocked,
    RATE_LIMITS,
    trackLoginAttempt,
} from "@/lib/rate-limit";
import { BCRYPT_ROUNDS, loginSchema } from "@/lib/validation";

class RateLimitedSigninError extends CredentialsSignin {
    code = "rate_limited";
}

class AccountLockedSigninError extends CredentialsSignin {
    code = "account_locked";
}

let dummyPasswordHashPromise: Promise<string> | null = null;

function getDummyPasswordHash(): Promise<string> {
    if (!dummyPasswordHashPromise) {
        dummyPasswordHashPromise = bcrypt.hash(
            randomBytes(32).toString("hex"),
            BCRYPT_ROUNDS
        );
    }
    return dummyPasswordHashPromise;
}

export const { handlers, signIn, signOut, auth } = NextAuth({
    providers: [
        Credentials({
            credentials: {
                phone: { label: "Phone", type: "text" },
                password: { label: "Password", type: "password" },
            },
            authorize: async (credentials, request) => {
                // Enforce IP rate limit directly inside authorize() so direct calls
                // to POST /api/auth/callback/credentials cannot bypass server-action limits.
                const ip = request?.headers
                    ? extractClientIPFromHeaders(request.headers)
                    : "unknown";
                const rateLimitResult = checkRateLimit(ip, "login", RATE_LIMITS.login);
                if (!rateLimitResult.success) {
                    throw new RateLimitedSigninError();
                }

                const parsed = loginSchema.safeParse(credentials);
                if (!parsed.success) return null;

                const { phone, password } = parsed.data;

                const lockStatus = isAccountLocked(phone);
                if (lockStatus.isLocked) {
                    throw new AccountLockedSigninError();
                }

                const user = await db.user.findUnique({
                    where: { phone },
                    select: { id: true, name: true, phone: true, role: true, password: true },
                });

                // Always run bcrypt.compare to equalize response timing for unknown phones.
                const targetHash = user?.password ?? (await getDummyPasswordHash());
                const passwordsMatch = await bcrypt.compare(password, targetHash);

                if (!user || !passwordsMatch) {
                    const lockResult = trackLoginAttempt(phone, false);
                    if (lockResult.isLocked) {
                        throw new AccountLockedSigninError();
                    }
                    return null;
                }

                trackLoginAttempt(phone, true);

                return {
                    id: user.id,
                    name: user.name,
                    phone: user.phone,
                    role: user.role,
                };
            },
        }),
    ],
    session: {
        strategy: "jwt",
        maxAge: 7 * 24 * 60 * 60, // 7 days
        updateAge: 24 * 60 * 60, // 1 day
    },
    pages: {
        signIn: "/login",
    },
    trustHost: true,
    callbacks: {
        async jwt({ token, user }) {
            if (user?.id) {
                token.role = user.role;
                token.id = user.id;
                token.phone = user.phone;
            }
            return token;
        },
        async session({ session, token }) {
            if (token && session.user) {
                session.user.role = token.role;
                session.user.id = token.id;
                session.user.phone = token.phone;
            }
            return session;
        },
    },
});
