import Link from "next/link";
import { PageShell } from "@/components/page-shell";
import { Button } from "@/components/ui/button";
import { buildNoIndexMetadata } from "@/lib/seo";

export const metadata = buildNoIndexMetadata({
    title: "الصفحة غير موجودة",
    description: "الصفحة التي تبحث عنها غير متوفرة أو تم نقلها.",
    follow: true,
});

export default function NotFound() {
    return (
        <PageShell width="narrow">
            <div className="py-12 md:py-20 text-center space-y-5">
                <p className="text-[48px] leading-[56px] font-bold text-ink tabular-nums">
                    404
                </p>
                <p className="text-body-lg text-ink-2">
                    عذراً، الصفحة التي تبحث عنها غير موجودة.
                </p>
                <div className="pt-2">
                    <Button asChild size="lg">
                        <Link href="/">العودة للرئيسية</Link>
                    </Button>
                </div>
            </div>
        </PageShell>
    );
}
