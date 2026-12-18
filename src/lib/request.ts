import { headers } from "next/headers";
import { extractClientIPFromHeaders } from "./client-ip";

export async function getClientIP(): Promise<string> {
    const headersList = await headers();
    return extractClientIPFromHeaders(headersList);
}
