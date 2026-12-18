import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const SITE_URL = "https://zadalkhayr.org";

function findAppFiles(dir: string, filename: string, out: string[] = []): string[] {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            findAppFiles(fullPath, filename, out);
        } else if (entry.name === filename) {
            out.push(fullPath);
        }
    }
    return out;
}

describe("SEO configuration", () => {
    it("keeps sitemap strictly to canonical public indexable routes without fake lastModified", () => {
        const content = fs.readFileSync(path.resolve("src/app/sitemap.ts"), "utf8");

        assert.equal(content.includes("lastModified: new Date()"), false);
        assert.equal(content.includes("/login"), false);
        assert.equal(content.includes("/signup"), false);
        assert.equal(content.includes("/admin"), false);
        assert.equal(content.includes("/profile"), false);
        assert.equal(content.includes("/success"), false);
        assert.equal(content.includes("/volunteer/dashboard"), false);
        assert.equal(content.includes("/volunteer/pending"), false);

        for (const route of ["/donate", "/volunteer", "/contact", "/terms"]) {
            assert.equal(content.includes(route), true, `sitemap missing ${route}`);
        }
    });

    it("configures robots.ts to block private routes without blocking public or noindex auth pages", () => {
        const content = fs.readFileSync(path.resolve("src/app/robots.ts"), "utf8");

        for (const blocked of [
            '"/admin"',
            '"/api/"',
            '"/profile"',
            '"/success"',
            '"/volunteer/dashboard"',
            '"/volunteer/pending"',
        ]) {
            assert.equal(content.includes(blocked), true, `robots.ts missing disallow ${blocked}`);
        }

        assert.equal(content.includes('"/volunteer"'), false);
        assert.equal(content.includes('"/donate"'), false);
        assert.equal(content.includes('"/contact"'), false);
        assert.equal(content.includes('"/terms"'), false);
        assert.equal(content.includes('"/login"'), false);
        assert.equal(content.includes('"/signup"'), false);
        assert.equal(content.includes("sitemap: `${SITE_URL}/sitemap.xml`"), true);
    });

    it("defines metadata for every page route (either on page.tsx or its route layout.tsx)", () => {
        const appDir = path.resolve("src/app");
        const pages = findAppFiles(appDir, "page.tsx");
        const missing: string[] = [];

        for (const pagePath of pages) {
            const pageContent = fs.readFileSync(pagePath, "utf8");
            const layoutPath = path.join(path.dirname(pagePath), "layout.tsx");
            const hasPageMetadata = /export\s+(const\s+metadata|async\s+function\s+generateMetadata|function\s+generateMetadata)/.test(
                pageContent
            );
            const hasLayoutMetadata =
                path.dirname(pagePath) !== appDir &&
                fs.existsSync(layoutPath) &&
                /export\s+(const\s+metadata|async\s+function\s+generateMetadata|function\s+generateMetadata)/.test(
                    fs.readFileSync(layoutPath, "utf8")
                );

            if (!hasPageMetadata && !hasLayoutMetadata) {
                missing.push(path.relative(appDir, pagePath).replace(/\\/g, "/"));
            }
        }

        assert.deepEqual(missing, []);
    });

    it("keeps manifest.json icon files valid and shortcut sizes consistent", () => {
        const manifest = JSON.parse(
            fs.readFileSync(path.resolve("public/manifest.json"), "utf8")
        ) as {
            icons: Array<{ src: string; sizes: string }>;
            shortcuts: Array<{ icons: Array<{ src: string; sizes: string }> }>;
        };

        for (const icon of manifest.icons) {
            const filePath = path.resolve("public", icon.src.replace(/^\//, ""));
            assert.equal(fs.existsSync(filePath), true, `missing icon ${icon.src}`);
        }

        for (const shortcut of manifest.shortcuts) {
            for (const icon of shortcut.icons) {
                const filePath = path.resolve("public", icon.src.replace(/^\//, ""));
                assert.equal(fs.existsSync(filePath), true, `missing shortcut icon ${icon.src}`);
                if (icon.sizes === "192x192") {
                    assert.equal(
                        icon.src.includes("icon-192"),
                        true,
                        `192x192 shortcut icon should use icon-192.png, got ${icon.src}`
                    );
                }
            }
        }
    });

    it("ships the referenced Open Graph image and uses SITE_URL consistently", () => {
        assert.equal(fs.existsSync(path.resolve("public/og-image.png")), true);
        const constants = fs.readFileSync(path.resolve("src/lib/constants.ts"), "utf8");
        assert.equal(constants.includes(`SITE_URL = "${SITE_URL}"`), true);
    });
});
