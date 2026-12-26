import Link from "next/link";
import { Check, MessageCircle, Plus } from "lucide-react";
import { PageHeader, PageShell } from "@/components/page-shell";
import { StatusAlert } from "@/components/form-feedback";
import { Button } from "@/components/ui/button";
import { buildNoIndexMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site-config";

export const metadata = buildNoIndexMetadata({
    title: "تم استلام تبرعك",
    description: "تأكيد استلام تبرعك في مبادرة زاد الخير والخطوات التالية للتسليم.",
});

interface SuccessPageProps {
    searchParams: Promise<{ tomorrow?: string; ref?: string; qty?: string }>;
}

export default async function SuccessPage({ searchParams }: SuccessPageProps) {
    const params = await searchParams;
    const isForTomorrow = params.tomorrow === "true";

    const rawRef = params.ref?.trim().toUpperCase() ?? "";
    const reference = /^[A-Z0-9]{1,12}$/.test(rawRef) ? rawRef : "";

    const parsedQty = Number.parseInt(params.qty ?? "", 10);
    const quantity = Number.isInteger(parsedQty) && parsedQty >= 1 && parsedQty <= 100
        ? parsedQty
        : null;

    const whatsappParts = ["السلام عليكم، سجلت تبرع في زاد الخير"];
    if (reference) whatsappParts.push(`رقم التبرع: ${reference}`);
    if (quantity) whatsappParts.push(`عدد الوجبات: ${quantity}`);
    const whatsappHref = `${SITE.whatsapp}?text=${encodeURIComponent(whatsappParts.join(" - "))}`;

    const nextSteps = [
        {
            title: "جهّز الطعام للاستلام",
            subtitle: isForTomorrow ? "غداً إن شاء الله" : undefined,
        },
        {
            title: "انتظر اتصالاً من المتطوع",
            subtitle: "سيتصل بك قبل الحضور",
        },
        {
            title: "سلّم الطعام للمتطوع",
            subtitle: "عند بابك مباشرة",
        },
    ];

    return (
        <PageShell width="narrow">
            <div className="bg-surface rounded-[14px] border border-line p-6 md:p-8 space-y-6">
                <PageHeader
                    compact
                    className="mb-0"
                    icon={
                        <div className="size-16 rounded-full bg-success/10 text-success flex items-center justify-center">
                            <Check className="size-8 stroke-[2.5]" aria-hidden="true" />
                        </div>
                    }
                    title="تم استلام تبرعك بنجاح"
                    subtitle={
                        isForTomorrow
                            ? "سيتواصل معك أحد متطوعينا غداً"
                            : "سيتواصل معك أحد متطوعينا قريباً"
                    }
                />

                {reference && (
                    <div className="rounded-[10px] bg-surface-2 border border-line p-4 text-center">
                        <p className="text-small text-ink-2 mb-1">رقم تبرعك</p>
                        <p
                            dir="ltr"
                            className="text-body font-bold text-ink tabular-nums tracking-wider"
                        >
                            #{reference}
                        </p>
                    </div>
                )}

                {isForTomorrow && (
                    <StatusAlert variant="warning">
                        تبرعك مسجل لإفطار الغد.
                    </StatusAlert>
                )}

                <div className="space-y-3 border-t border-line pt-6">
                    <h2 className="text-h3 text-ink">الخطوات التالية</h2>
                    <ol className="space-y-3">
                        {nextSteps.map((step, index) => (
                            <li
                                key={step.title}
                                className="flex items-start gap-3"
                            >
                                <span className="size-7 rounded-full bg-brand-soft text-brand text-small font-bold flex items-center justify-center shrink-0 tabular-nums mt-0.5">
                                    {index + 1}
                                </span>
                                <div>
                                    <p className="text-body font-semibold text-ink">{step.title}</p>
                                    {step.subtitle && (
                                        <p className="text-small text-ink-2">{step.subtitle}</p>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ol>
                </div>

                <div className="rounded-[10px] bg-surface-2 p-5 text-center">
                    <p className="font-serif text-[20px] leading-[1.9] text-ink">
                        «مَن فَطَّرَ صائِمًا كانَ لَهُ مِثلُ أجْرِهِ»
                    </p>
                    <p className="text-small text-ink-2 mt-1">رواه الترمذي</p>
                </div>

                <div className="flex flex-col gap-3">
                    <Button asChild size="xl" className="w-full">
                        <Link href="/donate">
                            <Plus className="size-5" aria-hidden="true" />
                            تبرع آخر
                        </Link>
                    </Button>
                    <Button asChild variant="secondary" size="lg" className="w-full">
                        <a
                            href={whatsappHref}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <MessageCircle className="size-5" aria-hidden="true" />
                            ابعت التفاصيل على واتساب
                        </a>
                    </Button>
                    <Button asChild variant="link" className="w-full">
                        <Link href="/">العودة للرئيسية</Link>
                    </Button>
                </div>
            </div>
        </PageShell>
    );
}
