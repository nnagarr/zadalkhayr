import type { Metadata, Viewport } from "next";
import { Amiri, Cairo } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { signOutAction } from "@/lib/auth-actions";
import { SITE_URL } from "@/lib/constants";
import {
    DEFAULT_DESCRIPTION,
    DEFAULT_OG_IMAGE,
    DEFAULT_TITLE,
    SITE_NAME,
} from "@/lib/seo";
import { getCurrentUser } from "@/lib/session";
import "./globals.css";

const cairo = Cairo({
    variable: "--font-cairo",
    subsets: ["arabic", "latin"],
    weight: ["400", "600", "700"],
});

const amiri = Amiri({
    variable: "--font-amiri",
    subsets: ["arabic", "latin"],
    weight: ["400"],
});

export const viewport: Viewport = {
    themeColor: "#00072F",
    width: "device-width",
    initialScale: 1,
};

export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    applicationName: SITE_NAME,
    title: {
        default: DEFAULT_TITLE,
        template: `%s | ${SITE_NAME}`,
    },
    description: DEFAULT_DESCRIPTION,
    authors: [{ name: SITE_NAME }],
    manifest: "/manifest.json",
    appleWebApp: {
        capable: true,
        statusBarStyle: "black-translucent",
        title: SITE_NAME,
    },
    formatDetection: {
        telephone: true,
    },
    openGraph: {
        title: DEFAULT_TITLE,
        description: DEFAULT_DESCRIPTION,
        siteName: SITE_NAME,
        locale: "ar_EG",
        type: "website",
        images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
        card: "summary_large_image",
        title: DEFAULT_TITLE,
        description: DEFAULT_DESCRIPTION,
        images: [DEFAULT_OG_IMAGE.url],
    },
    icons: {
        icon: "/logo/logoapp.png",
        apple: "/logo/logoapp.png",
    },
    ...(process.env.GOOGLE_SITE_VERIFICATION
        ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } }
        : {}),
};

export default async function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    // Shared per-request lookup with page components so profile edits and role
    // changes apply immediately without duplicate auth/DB roundtrips.
    const dbUser = await getCurrentUser();
    const isLoggedIn = Boolean(dbUser);
    const isAdmin = dbUser?.role === "ADMIN";

    return (
        <html lang="ar" dir="rtl" data-scroll-behavior="smooth">
            <body
                className={`${cairo.variable} ${amiri.variable} font-sans antialiased min-h-screen flex flex-col bg-canvas text-ink`}
            >
                <a
                    href="#main-content"
                    className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:start-4 focus:z-50 focus:rounded-[10px] focus:bg-brand focus:px-4 focus:py-2.5 focus:text-small focus:font-semibold focus:text-brand-ink focus:outline-2 focus:outline-offset-2 focus:outline-ink"
                >
                    تخطي إلى المحتوى الرئيسي
                </a>
                <Navbar
                    isLoggedIn={isLoggedIn}
                    userName={dbUser?.name}
                    isAdmin={isAdmin}
                    signOutAction={signOutAction}
                />
                <main id="main-content" tabIndex={-1} className="flex-1 pt-14 outline-none">
                    {children}
                </main>
                <Footer />
                <SpeedInsights />
                <Analytics />
            </body>
        </html>
    );
}
