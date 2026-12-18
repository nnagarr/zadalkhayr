import type { ReactNode } from "react";
import { buildNoIndexMetadata } from "@/lib/seo";

export const metadata = buildNoIndexMetadata({
    title: "تسجيل الدخول",
    description: "سجل الدخول إلى حسابك في منصة زاد الخير لإدارة التبرعات أو مهام التطوع.",
    follow: true,
});

export default function LoginLayout({ children }: { children: ReactNode }) {
    return children;
}
