import type { ReactNode } from "react";
import { buildNoIndexMetadata } from "@/lib/seo";

export const metadata = buildNoIndexMetadata({
    title: "إنشاء حساب جديد",
    description: "أنشئ حساباً جديداً في منصة زاد الخير للتطوع أو متابعة تبرعاتك.",
    follow: true,
});

export default function SignupLayout({ children }: { children: ReactNode }) {
    return children;
}
