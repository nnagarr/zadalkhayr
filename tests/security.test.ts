import { beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { extractClientIPFromHeaders } from "../src/lib/client-ip.ts";
import {
    __resetRateLimitStateForTests,
    checkRateLimit,
    getRateLimitResetSeconds,
    RATE_LIMITS,
} from "../src/lib/rate-limit.ts";
import {
    beneficiaryImportItemSchema,
    entityIdSchema,
    passwordChangeSchema,
    volunteerRegistrationSchema,
} from "../src/lib/validation.ts";

function makeHeaders(map: Record<string, string>) {
    const normalized = new Map<string, string>(
        Object.entries(map).map(([k, v]) => [k.toLowerCase(), v])
    );
    return {
        get: (name: string) => normalized.get(name.toLowerCase()) ?? null,
    };
}

describe("client IP extraction", () => {
    it("ignores spoofed leftmost X-Forwarded-For and x-vercel-forwarded-for outside Vercel", () => {
        const headers = makeHeaders({
            "x-vercel-forwarded-for": "198.51.100.99",
            "x-forwarded-for": "203.0.113.1, 198.51.100.42",
        });

        assert.equal(
            extractClientIPFromHeaders(headers, { isVercel: false }),
            "198.51.100.42"
        );
    });

    it("prefers x-real-ip outside Vercel when valid", () => {
        const headers = makeHeaders({
            "x-real-ip": "192.0.2.10",
            "x-forwarded-for": "203.0.113.1, 198.51.100.42",
        });

        assert.equal(
            extractClientIPFromHeaders(headers, { isVercel: false }),
            "192.0.2.10"
        );
    });

    it("trusts x-vercel-forwarded-for when running on Vercel", () => {
        const headers = makeHeaders({
            "x-vercel-forwarded-for": "203.0.113.55, 10.0.0.1",
            "x-forwarded-for": "198.51.100.1",
        });

        assert.equal(
            extractClientIPFromHeaders(headers, { isVercel: true }),
            "203.0.113.55"
        );
    });

    it("rejects malformed or oversized IP header values", () => {
        const headers = makeHeaders({
            "x-real-ip": "127.0.0.1;drop table",
            "x-forwarded-for": `${"1".repeat(100)}, not-an-ip`,
        });

        assert.equal(
            extractClientIPFromHeaders(headers, { isVercel: false }),
            "unknown"
        );
    });
});

describe("rate-limit bucket isolation", () => {
    beforeEach(() => {
        __resetRateLimitStateForTests();
    });

    it("prevents flooding one action from evicting login rate-limit entries", () => {
        const t0 = 1_000_000;

        for (let i = 0; i < RATE_LIMITS.login.maxRequests; i++) {
            assert.equal(checkRateLimit("attacker-ip", "login", RATE_LIMITS.login, t0).success, true);
        }
        assert.equal(checkRateLimit("attacker-ip", "login", RATE_LIMITS.login, t0 + 1000).success, false);

        // Flood the donate bucket past its capacity
        for (let i = 0; i < 5_100; i++) {
            checkRateLimit(`10.0.${Math.floor(i / 256)}.${i % 256}`, "donate", RATE_LIMITS.donate, t0);
        }

        // Login block must still be active
        assert.equal(checkRateLimit("attacker-ip", "login", RATE_LIMITS.login, t0 + 2000).success, false);
    });

    it("reads remaining reset seconds without incrementing request count", () => {
        const t0 = 1_000_000;
        const config = { windowSeconds: 60, maxRequests: 2 };

        assert.equal(getRateLimitResetSeconds("ip-ro", "login", t0), 0);
        assert.equal(checkRateLimit("ip-ro", "login", config, t0).success, true);
        assert.equal(getRateLimitResetSeconds("ip-ro", "login", t0 + 10_000), 50);
        // Second real request must still succeed
        assert.equal(checkRateLimit("ip-ro", "login", config, t0 + 10_000).success, true);
    });
});

describe("hardened validation schemas", () => {
    it("rejects non-phone characters in beneficiary import phoneNumber", () => {
        const base = { name: "أسرة", zone: "الأولى", address: "عنوان تفصيلي", familyMembers: 3 };

        assert.equal(
            beneficiaryImportItemSchema.safeParse({ ...base, phoneNumber: "javascript:alert(1)" }).success,
            false
        );
        assert.equal(
            beneficiaryImportItemSchema.safeParse({ ...base, phoneNumber: "abc123456" }).success,
            false
        );
        assert.equal(
            beneficiaryImportItemSchema.safeParse({ ...base, phoneNumber: "010-1234-5678" }).success,
            true
        );
        assert.equal(
            beneficiaryImportItemSchema.safeParse({ ...base, phoneNumber: "+201012345678" }).success,
            true
        );
    });

    it("requires strict ISO calendar dates for volunteer dateOfBirth", () => {
        const base = {
            vehicleType: "CAR",
            zone: "RESIDENTIAL_1",
            gender: "MALE",
            addressText: "شارع النصر، عمارة 5",
        };

        assert.equal(
            volunteerRegistrationSchema.safeParse({ ...base, dateOfBirth: "2000-02-31" }).success,
            false
        );
        assert.equal(
            volunteerRegistrationSchema.safeParse({ ...base, dateOfBirth: "05/15/2000" }).success,
            false
        );
        assert.equal(
            volunteerRegistrationSchema.safeParse({ ...base, dateOfBirth: "2000-05-15" }).success,
            true
        );
    });

    it("caps passwordChangeSchema currentPassword and confirmPassword lengths", () => {
        const oversized = "a".repeat(129);
        assert.equal(
            passwordChangeSchema.safeParse({
                currentPassword: oversized,
                newPassword: "validpassword",
                confirmPassword: "validpassword",
            }).success,
            false
        );
        assert.equal(
            passwordChangeSchema.safeParse({
                currentPassword: "oldpassword",
                newPassword: "validpassword",
                confirmPassword: oversized,
            }).success,
            false
        );
    });

    it("bounds entityIdSchema", () => {
        assert.equal(entityIdSchema.safeParse("").success, false);
        assert.equal(entityIdSchema.safeParse("   ").success, false);
        assert.equal(entityIdSchema.safeParse("a".repeat(65)).success, false);
        assert.equal(entityIdSchema.safeParse("cm1234567890abcdef").success, true);
    });
});

describe("security regression invariants", () => {
    it("enforces login rate limiting and lockout inside NextAuth authorize()", () => {
        const authSource = fs.readFileSync(path.resolve("src/auth.ts"), "utf8");
        assert.match(authSource, /checkRateLimit\(/);
        assert.match(authSource, /isAccountLocked\(/);
        assert.match(authSource, /trackLoginAttempt\(/);
        assert.match(authSource, /getDummyPasswordHash\(/);
    });

    it("guards approveVolunteer and rejectVolunteer against non-pending roles", () => {
        const adminActions = fs.readFileSync(
            path.resolve("src/app/admin/actions.ts"),
            "utf8"
        );
        const matches = adminActions.match(/role:\s*"PENDING_VOLUNTEER"/g) ?? [];
        assert.equal(matches.length, 2);
    });

    it("clears beneficiaryId on volunteer release and avoids Math.random()", () => {
        const volunteerActions = fs.readFileSync(
            path.resolve("src/app/volunteer/actions.ts"),
            "utf8"
        );
        assert.match(volunteerActions, /beneficiaryId:\s*null/);
        assert.equal(/Math\.random\(/.test(volunteerActions), false);
    });

    it("ships hardened headers and no inline onclick handler in offline.html", () => {
        const nextConfig = fs.readFileSync(path.resolve("next.config.ts"), "utf8");
        assert.match(nextConfig, /poweredByHeader:\s*false/);
        assert.match(nextConfig, /Content-Security-Policy/);
        assert.match(nextConfig, /Strict-Transport-Security/);

        const offlineHtml = fs.readFileSync(path.resolve("public/offline.html"), "utf8");
        assert.equal(/\bonclick\s*=/i.test(offlineHtml), false);
    });
});
