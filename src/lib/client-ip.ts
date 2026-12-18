import { isIP } from "node:net";

const MAX_IP_LENGTH = 64;

function parseValidIP(raw: string | null | undefined): string | null {
    if (!raw) return null;
    const candidate = raw.trim();
    if (!candidate || candidate.length > MAX_IP_LENGTH) return null;
    return isIP(candidate) ? candidate : null;
}

function parseForwardedFor(
    headerValue: string | null | undefined,
    position: "first" | "last"
): string | null {
    if (!headerValue) return null;
    const parts = headerValue.split(",");
    if (position === "first") {
        for (const part of parts) {
            const ip = parseValidIP(part);
            if (ip) return ip;
        }
        return null;
    }

    for (let i = parts.length - 1; i >= 0; i--) {
        const ip = parseValidIP(parts[i]);
        if (ip) return ip;
    }
    return null;
}

/**
 * Extracts a validated client IP from proxy headers while avoiding client-spoofable
 * leftmost X-Forwarded-For entries on non-Vercel deployments.
 */
export function extractClientIPFromHeaders(
    headersList: Pick<Headers, "get">,
    options?: { isVercel?: boolean }
): string {
    const isVercel = options?.isVercel ?? process.env.VERCEL === "1";

    if (isVercel) {
        return (
            parseForwardedFor(headersList.get("x-vercel-forwarded-for"), "first") ??
            parseValidIP(headersList.get("x-real-ip")) ??
            parseForwardedFor(headersList.get("x-forwarded-for"), "last") ??
            "unknown"
        );
    }

    // Outside Vercel, do not trust x-vercel-forwarded-for (client-spoofable).
    // Prefer x-real-ip, then the rightmost hop appended by the reverse proxy.
    return (
        parseValidIP(headersList.get("x-real-ip")) ??
        parseForwardedFor(headersList.get("x-forwarded-for"), "last") ??
        "unknown"
    );
}
