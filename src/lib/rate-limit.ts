/**
 * Simple in-memory rate limiter and login lockout tracker.
 * Note: state is per-process and resets on restart. For multi-instance
 * deployments at scale, replace the backing store with Redis/Upstash.
 */

interface RateLimitEntry {
    count: number;
    resetTime: number;
}

interface LoginAttemptEntry {
    count: number;
    lockedUntil: number;
    lastAttempt: number;
}

const CLEANUP_INTERVAL_MS = 5 * 60 * 1000;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 5;
const ATTEMPT_TTL_MS = 30 * 60 * 1000;
const MAX_STORE_ENTRIES = 10_000;
const CAPACITY_CLEANUP_COOLDOWN_MS = 10_000;

const globalStore = globalThis as typeof globalThis & {
    __zadRateLimitStore?: Map<string, RateLimitEntry>;
    __zadLoginAttempts?: Map<string, LoginAttemptEntry>;
    __zadRateLimitCleanupStarted?: boolean;
    __zadLastCapacityCleanupAt?: number;
};

const rateLimitStore =
    globalStore.__zadRateLimitStore ??
    (globalStore.__zadRateLimitStore = new Map<string, RateLimitEntry>());

const loginAttempts =
    globalStore.__zadLoginAttempts ??
    (globalStore.__zadLoginAttempts = new Map<string, LoginAttemptEntry>());

function cleanupExpiredEntries(now: number = Date.now()) {
    for (const [key, entry] of rateLimitStore.entries()) {
        if (entry.resetTime <= now) {
            rateLimitStore.delete(key);
        }
    }

    for (const [phone, entry] of loginAttempts.entries()) {
        const lockExpired = entry.lockedUntil > 0 && entry.lockedUntil <= now;
        const staleUnlocked =
            entry.lockedUntil === 0 && now - entry.lastAttempt > ATTEMPT_TTL_MS;
        if (lockExpired || staleUnlocked) {
            loginAttempts.delete(phone);
        }
    }
}

if (!globalStore.__zadRateLimitCleanupStarted) {
    globalStore.__zadRateLimitCleanupStarted = true;
    const timer = setInterval(() => cleanupExpiredEntries(), CLEANUP_INTERVAL_MS);
    if (typeof timer.unref === "function") {
        timer.unref();
    }
}

export interface RateLimitConfig {
    /** Time window in seconds */
    windowSeconds: number;
    /** Maximum requests allowed in the window */
    maxRequests: number;
}

export interface RateLimitResult {
    success: boolean;
    remaining: number;
    resetInSeconds: number;
}

function ensureCapacity<V>(store: Map<string, V>, now: number) {
    if (store.size < MAX_STORE_ENTRIES) return;
    const lastCleanup = globalStore.__zadLastCapacityCleanupAt ?? 0;
    if (now - lastCleanup >= CAPACITY_CLEANUP_COOLDOWN_MS) {
        globalStore.__zadLastCapacityCleanupAt = now;
        cleanupExpiredEntries(now);
    }
    while (store.size >= MAX_STORE_ENTRIES) {
        const oldestKey = store.keys().next().value;
        if (oldestKey === undefined) break;
        store.delete(oldestKey);
    }
}

export function checkRateLimit(
    identifier: string,
    action: string,
    config: RateLimitConfig,
    now: number = Date.now()
): RateLimitResult {
    const key = `${action}:${identifier}`;
    const windowMs = config.windowSeconds * 1000;
    const entry = rateLimitStore.get(key);

    if (!entry || entry.resetTime <= now) {
        ensureCapacity(rateLimitStore, now);
        rateLimitStore.set(key, {
            count: 1,
            resetTime: now + windowMs,
        });
        return {
            success: true,
            remaining: config.maxRequests - 1,
            resetInSeconds: config.windowSeconds,
        };
    }

    const resetInSeconds = Math.ceil((entry.resetTime - now) / 1000);

    if (entry.count >= config.maxRequests) {
        return {
            success: false,
            remaining: 0,
            resetInSeconds,
        };
    }

    entry.count++;
    return {
        success: true,
        remaining: Math.max(0, config.maxRequests - entry.count),
        resetInSeconds,
    };
}

export const RATE_LIMITS = {
    login: { windowSeconds: 300, maxRequests: 5 },
    signup: { windowSeconds: 3600, maxRequests: 3 },
    donate: { windowSeconds: 60, maxRequests: 3 },
    passwordChange: { windowSeconds: 3600, maxRequests: 3 },
    helpRequest: { windowSeconds: 300, maxRequests: 2 },
} as const;

export function trackLoginAttempt(
    phone: string,
    success: boolean,
    now: number = Date.now()
): { isLocked: boolean; lockoutMinutes: number } {
    const entry = loginAttempts.get(phone);

    // Active lockout: keep locked until expiration
    if (entry && entry.lockedUntil > now) {
        return {
            isLocked: true,
            lockoutMinutes: Math.ceil((entry.lockedUntil - now) / 60000),
        };
    }

    if (success) {
        loginAttempts.delete(phone);
        return { isLocked: false, lockoutMinutes: 0 };
    }

    // Reset counter if a previous lockout has expired or the prior attempt went stale
    const shouldReset =
        !entry ||
        entry.lockedUntil > 0 ||
        now - entry.lastAttempt > ATTEMPT_TTL_MS;

    const currentCount = shouldReset ? 1 : entry.count + 1;

    if (currentCount >= MAX_LOGIN_ATTEMPTS) {
        ensureCapacity(loginAttempts, now);
        loginAttempts.set(phone, {
            count: currentCount,
            lockedUntil: now + LOCKOUT_DURATION_MS,
            lastAttempt: now,
        });
        return {
            isLocked: true,
            lockoutMinutes: Math.ceil(LOCKOUT_DURATION_MS / 60000),
        };
    }

    ensureCapacity(loginAttempts, now);
    loginAttempts.set(phone, {
        count: currentCount,
        lockedUntil: 0,
        lastAttempt: now,
    });

    return { isLocked: false, lockoutMinutes: 0 };
}

export function isAccountLocked(
    phone: string,
    now: number = Date.now()
): { isLocked: boolean; lockoutMinutes: number } {
    const entry = loginAttempts.get(phone);

    if (!entry || entry.lockedUntil <= now) {
        return { isLocked: false, lockoutMinutes: 0 };
    }

    return {
        isLocked: true,
        lockoutMinutes: Math.ceil((entry.lockedUntil - now) / 60000),
    };
}

export function __resetRateLimitStateForTests() {
    rateLimitStore.clear();
    loginAttempts.clear();
    globalStore.__zadLastCapacityCleanupAt = 0;
}
