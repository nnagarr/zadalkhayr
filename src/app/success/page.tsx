import Link from "next/link";
import { ArrowRight, Check, Clock, Home, Plus, Star } from "lucide-react";
import { PageHeader, PageShell } from "@/components/page-shell";
import { Button } from "@/components/ui/button";
import { buildNoIndexMetadata } from "@/lib/seo";

export const metadata = buildNoIndexMetadata({
    title: "تم استلام تبرعك",
    description: "تأكيد استلام تبرعك في مبادرة زاد الخير والخطوات التالية للتسليم.",
});

interface SuccessPageProps {
    searchParams: Promise<{ tomorrow?: string }>;
}

export default async function SuccessPage({ searchParams }: SuccessPageProps) {
    const params = await searchParams;
    const isForTomorrow = params.tomorrow === "true";

    const nextSteps = [
        {
            title: "جهّز الطعام للاستلام",
            subtitle: isForTomorrow ? "غداً إن شاء الله" : undefined,
            highlight: isForTomorrow,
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
        <PageShell width="narrow" glow="success">
            <PageHeader
                compact
                icon={
                    <div className="relative">
                        <div className="w-24 h-24 rounded-full bg-green-500/20 flex items-center justify-center animate-pulse-soft">
                            <div className="w-16 h-16 rounded-full bg-green-500/30 flex items-center justify-center">
                                <Check className="w-10 h-10 text-green-400 stroke-[2.5]" aria-hidden="true" />
                            </div>
                        </div>
                        <Star className="absolute -top-2 -right-2 w-6 h-6 text-amber-400 fill-amber-400" aria-hidden="true" />
                        <Star className="absolute -bottom-1 -left-3 w-4 h-4 text-amber-300 fill-amber-300" aria-hidden="true" />
                    </div>
                }
                title={
                    <>
                        تم استلام تبرعك{" "}
                        <span className="text-transparent bg-clip-text bg-gradient-to-l from-green-300 to-green-500">
                            بنجاح!
                        </span>
                    </>
                }
                subtitle={
                    isForTomorrow
                        ? "سيتواصل معك أحد متطوعينا غداً"
                        : "سيتواصل معك أحد متطوعينا قريباً"
                }
            />

            <div className="bg-white/5 backdrop-blur-sm rounded-3xl border border-white/10 p-6 md:p-8 space-y-6">
                {isForTomorrow && (
                    <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30">
                        <div className="flex items-center justify-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center shrink-0">
                                <Clock className="w-5 h-5 text-amber-400" aria-hidden="true" />
                            </div>
                            <p className="font-bold text-amber-400">تبرعك مسجل لإفطار الغد</p>
                        </div>
                    </div>
                )}

                <div className="space-y-4">
                    <h2 className="text-xl font-bold text-white text-center flex items-center justify-center gap-2">
                        <span className="w-8 h-8 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center text-sm" aria-hidden="true">
                            <ArrowRight className="w-4 h-4 rotate-180" />
                        </span>
                        الخطوات التالية
                    </h2>

                    <div className="space-y-3">
                        {nextSteps.map((step, index) => (
                            <div
                                key={step.title}
                                className="flex items-start gap-4 p-4 rounded-xl bg-white/5 border border-white/10"
                            >
                                <div className="w-8 h-8 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 text-sm font-bold">
                                    {index + 1}
                                </div>
                                <div>
                                    <p className="font-medium text-white">{step.title}</p>
                                    {step.subtitle && (
                                        <p
                                            className={`text-sm ${
                                                step.highlight
                                                    ? "text-amber-400"
                                                    : "text-white/60"
                                            }`}
                                        >
                                            {step.subtitle}
                                        </p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="p-6 rounded-2xl bg-gradient-to-br from-teal-500/10 to-green-500/10 border border-teal-500/20 text-center">
                    <div className="w-10 h-10 mx-auto mb-3 rounded-full bg-teal-500/20 flex items-center justify-center">
                        <Star className="w-5 h-5 text-teal-400 fill-teal-400" aria-hidden="true" />
                    </div>
                    <p className="text-xl font-bold text-teal-300 leading-relaxed">
                        «مَن فَطَّرَ صائِمًا كانَ لَهُ مِثلُ أجْرِهِ»
                    </p>
                    <p className="text-sm text-white/60 mt-2">رواه الترمذي</p>
                </div>

                <div className="flex flex-col gap-3 pt-2">
                    <Button asChild size="xl" className="w-full">
                        <Link href="/donate">
                            <Plus className="w-5 h-5" aria-hidden="true" />
                            تبرع آخر
                        </Link>
                    </Button>
                    <Button asChild variant="outline" size="lg" className="w-full">
                        <Link href="/">
                            <Home className="w-5 h-5" aria-hidden="true" />
                            الرئيسية
                        </Link>
                    </Button>
                </div>
            </div>

            <div className="mt-8 text-center">
                <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/5 border border-white/10">
                    <span className="text-white/80 font-medium">جزاك الله خيراً على كرمك</span>
                </div>
            </div>
        </PageShell>
    );
}
