import Link from "next/link";
import { Gift, Home, Mail, SearchX, Users } from "lucide-react";
import { PageHeader, PageShell } from "@/components/page-shell";
import { Button } from "@/components/ui/button";
import { buildNoIndexMetadata } from "@/lib/seo";

export const metadata = buildNoIndexMetadata({
    title: "الصفحة غير موجودة",
    description: "الصفحة التي تبحث عنها غير متوفرة أو تم نقلها.",
    follow: true,
});

export default function NotFound() {
    return (
        <PageShell width="narrow" glow="amber">
            <PageHeader
                compact
                icon={
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-amber-500/20 text-amber-400">
                        <SearchX className="w-10 h-10" aria-hidden="true" />
                    </div>
                }
                eyebrow="404"
                title="الصفحة غير موجودة"
                subtitle="عذراً، لم نتمكن من العثور على الصفحة التي تبحث عنها."
            />

            <div className="flex flex-col sm:flex-row gap-3 justify-center mb-10">
                <Button asChild size="lg" className="w-full sm:w-auto px-8">
                    <Link href="/">
                        <Home className="w-5 h-5" aria-hidden="true" />
                        العودة للرئيسية
                    </Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="w-full sm:w-auto px-8">
                    <Link href="/donate">
                        <Gift className="w-5 h-5" aria-hidden="true" />
                        تبرع بالطعام
                    </Link>
                </Button>
            </div>

            <nav
                aria-label="روابط مقترحة"
                className="flex flex-wrap items-center justify-center gap-6 text-sm text-white/65"
            >
                <Link
                    href="/volunteer"
                    className="inline-flex items-center gap-2 hover:text-amber-400 transition-colors"
                >
                    <Users className="w-4 h-4" aria-hidden="true" />
                    تطوع معنا
                </Link>
                <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 hover:text-amber-400 transition-colors"
                >
                    <Mail className="w-4 h-4" aria-hidden="true" />
                    تواصل معنا
                </Link>
            </nav>
        </PageShell>
    );
}
