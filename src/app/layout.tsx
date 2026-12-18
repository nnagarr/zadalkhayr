import type { Metadata, Viewport } from "next";
import { Cairo } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { PWARegister } from "@/components/pwa-register";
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
    weight: ["300", "400", "500", "600", "700", "800"],
});

export const viewport: Viewport = {
    themeColor: "#020617",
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
        statusBarStyle: "default",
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
        <html lang="ar" dir="rtl" className="dark">
            <body
                className={`${cairo.variable} font-sans antialiased min-h-screen flex flex-col bg-background text-foreground`}
            >
                <a href="#main-content" className="skip-link">
                    تخطي إلى المحتوى الرئيسي
                </a>
                <Navbar
                    isLoggedIn={isLoggedIn}
                    userName={dbUser?.name}
                    isAdmin={isAdmin}
                    signOutAction={signOutAction}
                />
                <main id="main-content" tabIndex={-1} className="flex-1 pt-16 md:pt-20 outline-none">
                    {children}
                </main>
                <Footer />
                <SpeedInsights />
                <Analytics />
                <PWARegister />
            </body>
        </html>
    );
}
