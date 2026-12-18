import { beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import {
    __resetRateLimitStateForTests,
    checkRateLimit,
    isAccountLocked,
    trackLoginAttempt,
} from "../src/lib/rate-limit.ts";

describe("rate-limit", () => {
    beforeEach(() => {
        __resetRateLimitStateForTests();
    });

    it("enforces maxRequests within window and resets after window expires", () => {
        const config = { windowSeconds: 60, maxRequests: 2 };
        const t0 = 1_000_000;

        assert.equal(checkRateLimit("ip1", "donate", config, t0).success, true);
        assert.equal(checkRateLimit("ip1", "donate", config, t0 + 1000).success, true);

        const blocked = checkRateLimit("ip1", "donate", config, t0 + 2000);
        assert.equal(blocked.success, false);
        assert.equal(blocked.remaining, 0);

        const afterWindow = checkRateLimit("ip1", "donate", config, t0 + 61_000);
        assert.equal(afterWindow.success, true);
        assert.equal(afterWindow.remaining, 1);
    });

    it("locks account after 5 consecutive failures and resets count after lockout expires", () => {
        const phone = "01012345678";
        const t0 = 1_000_000;

        for (let i = 0; i < 4; i++) {
            assert.equal(trackLoginAttempt(phone, false, t0 + i * 1000).isLocked, false);
        }

        const fifth = trackLoginAttempt(phone, false, t0 + 5000);
        assert.equal(fifth.isLocked, true);
        assert.equal(isAccountLocked(phone, t0 + 6000).isLocked, true);

        // Regression test: after the 15-minute lockout expires, one failure must NOT re-lock immediately
        const afterLockout = t0 + 5000 + 15 * 60 * 1000 + 1000;
        assert.equal(isAccountLocked(phone, afterLockout).isLocked, false);
        assert.equal(trackLoginAttempt(phone, false, afterLockout).isLocked, false);
    });

    it("clears failed attempts on successful login", () => {
        const phone = "01112345678";
        const t0 = 1_000_000;

        for (let i = 0; i < 4; i++) {
            trackLoginAttempt(phone, false, t0 + i * 1000);
        }
        trackLoginAttempt(phone, true, t0 + 5000);

        // Should take another full 5 failures to lock
        for (let i = 0; i < 4; i++) {
            assert.equal(trackLoginAttempt(phone, false, t0 + 6000 + i * 1000).isLocked, false);
        }
        assert.equal(trackLoginAttempt(phone, false, t0 + 11000).isLocked, true);
    });

    it("evicts expired/oldest entries instead of growing unboundedly", () => {
        const config = { windowSeconds: 60, maxRequests: 5 };
        const t0 = 1_000_000;

        // Fill past MAX_STORE_ENTRIES (10,000) with distinct identifiers
        for (let i = 0; i < 10_050; i++) {
            checkRateLimit(`ip-${i}`, "donate", config, t0);
        }

        // Oldest entries should have been evicted so ip-0 starts a fresh window (remaining = 4)
        const rechecked = checkRateLimit("ip-0", "donate", config, t0 + 1000);
        assert.equal(rechecked.success, true);
        assert.equal(rechecked.remaining, 4);
    });
});
