import { headers } from "next/headers";

export async function getClientIP(): Promise<string> {
    const headersList = await headers();
    const forwardedFor = headersList.get("x-forwarded-for");
    const realIP = headersList.get("x-real-ip");
    return forwardedFor?.split(",")[0]?.trim() || realIP || "unknown";
}
