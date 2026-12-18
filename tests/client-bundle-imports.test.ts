import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

function walkSourceFiles(dir: string, out: string[] = []): string[] {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            walkSourceFiles(fullPath, out);
        } else if (/\.(ts|tsx)$/.test(entry.name)) {
            out.push(fullPath);
        }
    }
    return out;
}

describe("client bundle hygiene", () => {
    it("prevents client components from importing Zod validation schemas or runtime Prisma enums", () => {
        const srcDir = path.resolve("src");
        const violations: string[] = [];

        for (const filePath of walkSourceFiles(srcDir)) {
            const content = fs.readFileSync(filePath, "utf8");
            const isClientFile = /^\s*["']use client["'];?/m.test(content);
            if (!isClientFile) continue;

            const relPath = path.relative(srcDir, filePath).replace(/\\/g, "/");

            if (/from\s+["']@\/lib\/validation["']/.test(content)) {
                violations.push(`${relPath}: imports @/lib/validation (use @/lib/validation-helpers)`);
            }

            if (/import\s+(?!type\b)[^;]*from\s+["']@prisma\/client["']/.test(content)) {
                violations.push(`${relPath}: value-imports @prisma/client (use import type)`);
            }
        }

        assert.deepEqual(violations, []);
    });

    it("keeps shared constants free of runtime @prisma/client imports", () => {
        const constants = fs.readFileSync(path.resolve("src/lib/constants.ts"), "utf8");
        assert.equal(
            /import\s+(?!type\b)[^;]*from\s+["']@prisma\/client["']/.test(constants),
            false
        );
    });
});
