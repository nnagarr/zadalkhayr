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
const MAX_ENTRIES_PER_ACTION = 5_000;
const MAX_LOGIN_ATTEMPT_ENTRIES = 10_000;
const CAPACITY_CLEANUP_COOLDOWN_MS = 10_000;

const globalStore = globalThis as typeof globalThis & {
    __zadRateLimitBuckets?: Map<string, Map<string, RateLimitEntry>>;
    __zadLoginAttempts?: Map<string, LoginAttemptEntry>;
    __zadRateLimitCleanupStarted?: boolean;
    __zadLastCapacityCleanupAt?: number;
};

// Partitioned per action so flooding one endpoint (e.g. /donate) cannot evict
// rate-limit entries for another action (e.g. login, signup, passwordChange).
const rateLimitBuckets =
    globalStore.__zadRateLimitBuckets ??
    (globalStore.__zadRateLimitBuckets = new Map<string, Map<string, RateLimitEntry>>());

const loginAttempts =
    globalStore.__zadLoginAttempts ??
    (globalStore.__zadLoginAttempts = new Map<string, LoginAttemptEntry>());

function cleanupExpiredEntries(now: number = Date.now()) {
    for (const [action, bucket] of rateLimitBuckets.entries()) {
        for (const [key, entry] of bucket.entries()) {
            if (entry.resetTime <= now) {
                bucket.delete(key);
            }
        }
        if (bucket.size === 0) {
            rateLimitBuckets.delete(action);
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

function getActionBucket(action: string): Map<string, RateLimitEntry> {
    let bucket = rateLimitBuckets.get(action);
    if (!bucket) {
        bucket = new Map<string, RateLimitEntry>();
        rateLimitBuckets.set(action, bucket);
    }
    return bucket;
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

function ensureCapacity<V>(
    store: Map<string, V>,
    maxEntries: number,
    now: number
) {
    if (store.size < maxEntries) return;
    const lastCleanup = globalStore.__zadLastCapacityCleanupAt ?? 0;
    if (now - lastCleanup >= CAPACITY_CLEANUP_COOLDOWN_MS) {
        globalStore.__zadLastCapacityCleanupAt = now;
        cleanupExpiredEntries(now);
    }
    while (store.size >= maxEntries) {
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
    const bucket = getActionBucket(action);
    const windowMs = config.windowSeconds * 1000;
    const entry = bucket.get(identifier);

    if (!entry || entry.resetTime <= now) {
        ensureCapacity(bucket, MAX_ENTRIES_PER_ACTION, now);
        bucket.set(identifier, {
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

/**
 * Read-only lookup for remaining rate-limit window without incrementing count.
 */
export function getRateLimitResetSeconds(
    identifier: string,
    action: string,
    now: number = Date.now()
): number {
    const entry = rateLimitBuckets.get(action)?.get(identifier);
    if (!entry || entry.resetTime <= now) return 0;
    return Math.ceil((entry.resetTime - now) / 1000);
}

export const RATE_LIMITS = {
    login: { windowSeconds: 300, maxRequests: 5 },
    signup: { windowSeconds: 3600, maxRequests: 3 },
    donate: { windowSeconds: 60, maxRequests: 3 },
    donatePhone: { windowSeconds: 600, maxRequests: 5 },
    passwordChange: { windowSeconds: 3600, maxRequests: 3 },
    helpRequest: { windowSeconds: 300, maxRequests: 2 },
    volunteerRegister: { windowSeconds: 3600, maxRequests: 5 },
    claimDonation: { windowSeconds: 600, maxRequests: 10 },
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
        ensureCapacity(loginAttempts, MAX_LOGIN_ATTEMPT_ENTRIES, now);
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

    ensureCapacity(loginAttempts, MAX_LOGIN_ATTEMPT_ENTRIES, now);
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
    rateLimitBuckets.clear();
    loginAttempts.clear();
    globalStore.__zadLastCapacityCleanupAt = 0;
}
