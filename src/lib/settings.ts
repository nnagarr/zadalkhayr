import { cache } from "react";
import { db } from "./db";

/**
 * Fetch the singleton system settings row using a read-only lookup first,
 * only creating it if absent. Avoids write-lock overhead of upsert on every read.
 */
export const getSystemSettings = cache(async () => {
    const existing = await db.systemSettings.findUnique({
        where: { id: "main" },
    });

    if (existing) {
        return existing;
    }

    return db.systemSettings.upsert({
        where: { id: "main" },
        create: { id: "main" },
        update: {},
    });
});
