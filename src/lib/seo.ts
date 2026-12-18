import type { Metadata } from "next";
import { SITE_URL } from "@/lib/constants";

export const SITE_NAME = "زاد الخير";
export const DEFAULT_TITLE = "زاد الخير | مبادرة خيرية رمضانية في مدينة السادات";
export const DEFAULT_DESCRIPTION =
    "منصة محلية لتنظيم جمع الطعام من سكان مدينة السادات وتوزيعه على المحتاجين خلال شهر رمضان.";

export const DEFAULT_OG_IMAGE = {
    url: "/og-image.png",
    width: 1200,
    height: 630,
    alt: "شعار مبادرة زاد الخير في مدينة السادات",
} as const;

interface PublicMetadataOptions {
    /** Short page title (root template appends `| زاد الخير`). Omit for homepage default title. */
    title?: string;
    description: string;
    /** Route path starting with `/`, e.g. `/` or `/donate`. */
    path: string;
    /** Optional full Open Graph title override when `title` is omitted or customized. */
    ogTitle?: string;
}

export function buildCanonicalUrl(path: string): string {
    if (path === "/") return SITE_URL;
    const normalized = path.startsWith("/") ? path : `/${path}`;
    return `${SITE_URL}${normalized.replace(/\/+$/, "")}`;
}

export function buildPublicMetadata({
    title,
    description,
    path,
    ogTitle,
}: PublicMetadataOptions): Metadata {
    const canonicalUrl = buildCanonicalUrl(path);
    const socialTitle = ogTitle ?? (title ? `${title} | ${SITE_NAME}` : DEFAULT_TITLE);

    return {
        ...(title ? { title } : { title: DEFAULT_TITLE }),
        description,
        alternates: {
            canonical: canonicalUrl,
        },
        openGraph: {
            title: socialTitle,
            description,
            url: canonicalUrl,
            siteName: SITE_NAME,
            locale: "ar_EG",
            type: "website",
            images: [DEFAULT_OG_IMAGE],
        },
        twitter: {
            card: "summary_large_image",
            title: socialTitle,
            description,
            images: [DEFAULT_OG_IMAGE.url],
        },
        robots: {
            index: true,
            follow: true,
        },
    };
}

interface NoIndexMetadataOptions {
    title: string;
    description?: string;
    follow?: boolean;
}

export function buildNoIndexMetadata({
    title,
    description,
    follow = false,
}: NoIndexMetadataOptions): Metadata {
    return {
        title,
        ...(description ? { description } : {}),
        robots: {
            index: false,
            follow,
        },
    };
}

export interface BreadcrumbItem {
    name: string;
    path: string;
}

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]) {
    return {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: items.map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: item.name,
            item: buildCanonicalUrl(item.path),
        })),
    };
}

/** Serialize JSON-LD safely for inline `<script type="application/ld+json">`. */
export function serializeJsonLd(data: Record<string, unknown>): string {
    return JSON.stringify(data).replace(/</g, "\\u003c");
}
