import Link from "next/link";
import {
    CheckCircle2,
    Gift,
    HandHeart,
    Heart,
    Mail,
    MessageCircle,
    Star,
    Users,
} from "lucide-react";
import { JsonLd } from "@/components/json-ld";
import { FaqAccordion, type FaqItemData } from "@/components/home/faq-accordion";
import { HeroSlideshow } from "@/components/home/hero-slideshow";
import { Reveal } from "@/components/reveal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    CONTACT_EMAIL,
    SITE_URL,
    SOCIAL_PROFILE_URLS,
    WHATSAPP_URL,
} from "@/lib/constants";
import { getCairoHijriYear } from "@/lib/egypt-time";
import {
    buildPublicMetadata,
    DEFAULT_DESCRIPTION,
    SITE_NAME,
} from "@/lib/seo";

export const metadata = buildPublicMetadata({
    description: DEFAULT_DESCRIPTION,
    path: "/",
});

const features = [
    {
        icon: Heart,
        title: "إحياء الأجواء الرمضانية",
        description: "نسعى لجعل رمضان مميزاً للجميع من خلال نشر روح الكرم والمحبة",
    },
    {
        icon: HandHeart,
        title: "مساعدة المتعففين",
        description: "توصيل الطعام للمحتاجين بكل كرامة وسرية تامة",
    },
    {
        icon: Star,
        title: "تعزيز روح التطوع",
        description: "بناء مجتمع متحاب يشارك الجميع فيه بالعطاء",
    },
];

const religiousContent = [
    {
        type: "quran" as const,
        title: "من القرآن الكريم",
        content:
            "وَيُطْعِمُونَ الطَّعَامَ عَلَىٰ حُبِّهِ مِسْكِينًا وَيَتِيمًا وَأَسِيرًا ۝ إِنَّمَا نُطْعِمُكُمْ لِوَجْهِ اللَّهِ لَا نُرِيدُ مِنكُمْ جَزَاءً وَلَا شُكُورًا",
        source: "سورة الإنسان: ٨-٩",
        gradient: "from-emerald-500/20 to-teal-500/20",
    },
    {
        type: "hadith" as const,
        title: "ثواب إفطار الصائم",
        content:
            "مَنْ فَطَّرَ صَائِمًا كَانَ لَهُ مِثْلُ أَجْرِهِ، غَيْرَ أَنَّهُ لا يَنْقُصُ مِنْ أَجْرِ الصَّائِمِ شَيْئًا",
        source: "رواه الترمذي - حديث حسن صحيح",
        gradient: "from-amber-500/20 to-orange-500/20",
    },
    {
        type: "hadith" as const,
        title: "فضل الصدقة",
        content: "اتَّقُوا النَّارَ وَلَوْ بِشِقِّ تَمْرَةٍ",
        source: "متفق عليه",
        gradient: "from-rose-500/20 to-pink-500/20",
    },
];

const faqs: FaqItemData[] = [
    {
        question: "كيف يتم توزيع الطعام؟",
        answer:
            "يقوم فريق التطوع بجمع الطعام من المتبرعين وتنظيمه، ثم توزيعه على الأسر المحتاجة في مدينة السادات بشكل يومي خلال شهر رمضان.",
    },
    {
        question: "كيف يمكنني التبرع؟",
        answer:
            'بكل سهولة! اضغط على زر "تبرع بالطعام"، عبئ الاستمارة بالتفاصيل، سترى تعليمات تسليم الطعام.',
    },
    {
        question: "ما هو نوع الطعام الذي تقبلونه؟",
        answer:
            "نقبل جميع أنواع الطعام الصالح للأكل، مطبوخاً كان أو مواداً جافة ومعلبات، بالإضافة إلى العصائر والتمور.",
    },
    {
        question: "هل يمكنني التطوع معكم؟",
        answer:
            'طبعاً! نحن نبحث دائماً عن شركاء في الخير. سجل كمتطوع عبر زر "تطوع للتوصيل" وسنكون سعداء بانضمامك لمجتمعنا.',
    },
];

const homeJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "Organization",
            "@id": `${SITE_URL}/#organization`,
            name: SITE_NAME,
            url: SITE_URL,
            logo: {
                "@type": "ImageObject",
                url: `${SITE_URL}/logo/logoapp.png`,
                width: 512,
                height: 512,
            },
            description: DEFAULT_DESCRIPTION,
            email: CONTACT_EMAIL,
            address: {
                "@type": "PostalAddress",
                addressLocality: "مدينة السادات",
                addressCountry: "EG",
            },
            areaServed: {
                "@type": "City",
                name: "مدينة السادات",
            },
            sameAs: [
                SOCIAL_PROFILE_URLS.facebook,
                SOCIAL_PROFILE_URLS.instagram,
                SOCIAL_PROFILE_URLS.youtube,
                SOCIAL_PROFILE_URLS.tiktok,
            ],
        },
        {
            "@type": "WebSite",
            "@id": `${SITE_URL}/#website`,
            url: SITE_URL,
            name: SITE_NAME,
            description: DEFAULT_DESCRIPTION,
            inLanguage: "ar",
            publisher: {
                "@id": `${SITE_URL}/#organization`,
            },
        },
        {
            "@type": "FAQPage",
            mainEntity: faqs.map((faq) => ({
                "@type": "Question",
                name: faq.question,
                acceptedAnswer: {
                    "@type": "Answer",
                    text: faq.answer,
                },
            })),
        },
    ],
};

export default function Home() {
    const hijriYear = getCairoHijriYear();

    return (
        <div className="min-h-screen">
            <JsonLd data={homeJsonLd} />
            {/* Hero Section */}
            <section className="relative min-h-screen flex flex-col overflow-hidden -mt-16 md:-mt-20">
                <HeroSlideshow />

                <div className="relative z-10 flex-1 flex items-center justify-center pt-20 md:pt-24 pb-8">
                    <div className="container mx-auto px-4 text-center">
                        <div className="inline-flex items-center gap-2 mb-4 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/20">
                            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                            <span className="text-white/90 text-xs md:text-sm font-medium">
                                رمضان كريم {hijriYear}
                            </span>
                        </div>

                        <div className="mb-4 md:mb-6 max-w-2xl mx-auto">
                            <div className="relative px-4 py-3 md:px-5 md:py-4 rounded-xl bg-white/5 backdrop-blur-md border border-white/10">
                                <div className="absolute top-1.5 right-1.5 w-3 h-3 border-t-2 border-r-2 border-amber-400/50 rounded-tr-md" />
                                <div className="absolute top-1.5 left-1.5 w-3 h-3 border-t-2 border-l-2 border-amber-400/50 rounded-tl-md" />
                                <div className="absolute bottom-1.5 right-1.5 w-3 h-3 border-b-2 border-r-2 border-amber-400/50 rounded-br-md" />
                                <div className="absolute bottom-1.5 left-1.5 w-3 h-3 border-b-2 border-l-2 border-amber-400/50 rounded-bl-md" />

                                <p className="font-quran text-white/95 text-sm md:text-base lg:text-lg leading-relaxed mb-2">
                                    ۞ وَسَارِعُوٓاْ إِلَىٰ مَغۡفِرَةٖ مِّن رَّبِّكُمۡ وَجَنَّةٍ
                                    عَرۡضُهَا ٱلسَّمَٰوَٰتُ وَٱلۡأَرۡضُ أُعِدَّتۡ لِلۡمُتَّقِينَ
                                    ﴿۱۳۳﴾
                                </p>
                                <p className="font-quran text-white/90 text-xs md:text-sm lg:text-base leading-relaxed">
                                    ٱلَّذِينَ يُنفِقُونَ فِي ٱلسَّرَّآءِ وَٱلضَّرَّآءِ
                                    وَٱلۡكَٰظِمِينَ ٱلۡغَيۡظَ وَٱلۡعَافِينَ عَنِ ٱلنَّاسِۗ
                                    وَٱللَّهُ يُحِبُّ ٱلۡمُحۡسِنِينَ ﴿۱۳٤﴾
                                </p>
                                <p className="mt-2 text-amber-400/80 text-xs">— سورة آل عمران</p>
                            </div>
                        </div>

                        <h1 className="mb-3 md:mb-4 text-3xl font-bold leading-tight text-white sm:text-4xl md:text-5xl lg:text-6xl">
                            <span className="block mb-1 text-white/90 text-lg sm:text-xl md:text-2xl">
                                مبادرة
                            </span>
                            <span className="relative inline-block">
                                <span className="text-transparent bg-clip-text bg-gradient-to-l from-amber-300 via-amber-400 to-amber-500">
                                    زاد الخير
                                </span>
                                <span className="block h-0.5 md:h-1 bg-gradient-to-l from-amber-300 via-amber-400 to-amber-500 rounded-full opacity-50 mt-1" />
                            </span>
                        </h1>

                        <p className="mb-2 max-w-xl mx-auto text-base text-white/80 sm:text-lg md:text-xl">
                            مساهمتك هي إفطارهم
                        </p>
                        <p className="mb-6 md:mb-8 text-white/60 text-sm md:text-base">
                            مبادرة خيرية رمضانية لجمع وتوزيع الطعام في مدينة السادات
                        </p>

                        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                            <Button
                                asChild
                                size="xl"
                                className="w-full sm:w-auto px-8 shadow-2xl shadow-amber-500/30 hover:scale-105 hover:shadow-amber-500/50"
                            >
                                <Link href="/donate">
                                    <Gift className="w-5 h-5" aria-hidden="true" />
                                    تبرع بالطعام
                                </Link>
                            </Button>
                            <Button
                                asChild
                                size="xl"
                                variant="outline"
                                className="w-full sm:w-auto px-8 backdrop-blur-sm border-2 border-white/30 hover:bg-white/15 hover:border-white/50 hover:scale-105"
                            >
                                <Link href="/volunteer">
                                    <Users className="w-5 h-5" aria-hidden="true" />
                                    تطوع للتوصيل
                                </Link>
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            {/* About Section */}
            <section className="relative py-24 overflow-hidden bg-slate-950">
                <div className="absolute top-20 right-10 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-20 left-10 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

                <div className="container mx-auto px-4 relative">
                    <Reveal className="text-center mb-16">
                        <Badge variant="amber" size="lg" className="mb-4">
                            من نحن
                        </Badge>
                        <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4">
                            مبادرة{" "}
                            <span className="text-transparent bg-clip-text bg-gradient-to-l from-amber-300 to-amber-500">
                                زاد الخير
                            </span>
                        </h2>
                        <p className="text-lg text-white/60 max-w-2xl mx-auto">
                            مجموعة شبابية تطوعية من مدينة السادات، جمعنا حب الخير والرغبة في إحياء
                            الأجواء الرمضانية
                        </p>
                    </Reveal>

                    <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
                        {features.map((feature, index) => {
                            const Icon = feature.icon;
                            return (
                                <Reveal key={feature.title} delayMs={index * 150}>
                                    <div className="group relative h-full p-8 rounded-3xl bg-white/5 backdrop-blur-sm border border-white/10 shadow-lg transition-all duration-300 hover:shadow-2xl hover:shadow-amber-500/10 hover:-translate-y-2 hover:border-amber-500/30 hover:bg-white/10">
                                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500/20 to-amber-600/10 text-amber-400 mb-6 transition-transform group-hover:scale-110 group-hover:rotate-3">
                                            <Icon className="w-8 h-8" />
                                        </div>
                                        <h3 className="text-xl font-bold text-white mb-3">
                                            {feature.title}
                                        </h3>
                                        <p className="text-white/60 leading-relaxed">
                                            {feature.description}
                                        </p>
                                    </div>
                                </Reveal>
                            );
                        })}
                    </div>

                    <Reveal
                        delayMs={300}
                        className="mt-16 p-8 md:p-12 rounded-3xl bg-gradient-to-br from-amber-500/10 via-white/5 to-teal-500/10 border border-white/10"
                    >
                        <div className="text-center max-w-3xl mx-auto">
                            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-amber-500/20 text-amber-400 mb-6">
                                <Star className="w-6 h-6 fill-amber-400" />
                            </div>
                            <p className="text-xl md:text-2xl text-white/90 font-medium leading-relaxed">
                                نسعى ليكون رمضان هذا العام مختلفاً، بحيث{" "}
                                <span className="text-transparent bg-clip-text bg-gradient-to-l from-amber-300 to-amber-500 font-bold">
                                    لا يبقى أي شخص دون طعام إفطار
                                </span>
                                ، من خلال جمع الطعام والمواد الغذائية وتوصيلها للمتعففين بكل حب
                                وكرامة.
                            </p>
                        </div>
                    </Reveal>
                </div>
            </section>

            {/* Religious Content Section */}
            <section className="relative py-24 overflow-hidden bg-slate-900">
                <div className="absolute inset-0 pattern-overlay opacity-50 pointer-events-none" />
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

                <div className="container mx-auto px-4 relative">
                    <Reveal className="text-center mb-16">
                        <Badge variant="amber" size="lg" className="mb-4">
                            الثواب والأجر
                        </Badge>
                        <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4">
                            فضل{" "}
                            <span className="text-transparent bg-clip-text bg-gradient-to-l from-amber-300 to-amber-500">
                                العطاء
                            </span>
                        </h2>
                        <p className="text-lg text-white/60">
                            من القرآن الكريم والسنة النبوية الشريفة
                        </p>
                    </Reveal>

                    <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
                        {religiousContent.map((item, index) => (
                            <Reveal key={item.title} delayMs={index * 150}>
                                <div
                                    className={`group relative h-full p-8 rounded-3xl bg-gradient-to-br ${item.gradient} backdrop-blur-sm border border-white/10 shadow-xl transition-all duration-500 hover:shadow-2xl hover:-translate-y-3 hover:border-amber-500/30 overflow-hidden`}
                                >
                                    <div className="absolute top-0 left-0 w-24 h-24 bg-amber-500/10 rounded-br-full -ml-8 -mt-8 transition-all group-hover:scale-150 group-hover:bg-amber-500/15" />
                                    <div className="absolute top-6 left-6 px-3 py-1 rounded-full bg-slate-950/50 backdrop-blur-sm text-xs font-medium text-white/70 border border-white/10">
                                        {item.type === "quran" ? "آية" : "حديث"}
                                    </div>
                                    <h3 className="text-xl font-bold text-amber-400 mb-4 mt-8">
                                        {item.title}
                                    </h3>
                                    <p className="text-lg leading-loose text-white/90 font-medium mb-6">
                                        «{item.content}»
                                    </p>
                                    <div className="pt-4 border-t border-white/10">
                                        <p className="text-sm text-white/60">{item.source}</p>
                                    </div>
                                </div>
                            </Reveal>
                        ))}
                    </div>
                </div>
            </section>

            {/* FAQ Section */}
            <section id="faq" className="relative py-24 bg-slate-950 overflow-hidden">
                <div className="absolute right-0 top-1/2 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl -translate-y-1/2 pointer-events-none" />
                <div className="container mx-auto px-4 relative">
                    <Reveal className="text-center mb-12">
                        <Badge variant="amber" size="lg" className="mb-4">
                            الأسئلة الشائعة
                        </Badge>
                        <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                            كل ما تريد معرفته
                        </h2>
                        <p className="text-white/60 max-w-xl mx-auto">
                            أجوبة على أكثر الأسئلة شيوعاً حول المبادرة
                        </p>
                    </Reveal>
                    <FaqAccordion items={faqs} />
                </div>
            </section>

            {/* Final CTA Section */}
            <section className="relative py-24 overflow-hidden bg-slate-900">
                <div className="absolute top-0 right-1/4 w-96 h-96 bg-amber-500/20 rounded-full blur-3xl animate-pulse-soft pointer-events-none" />
                <div
                    className="absolute bottom-0 left-1/4 w-80 h-80 bg-teal-500/15 rounded-full blur-3xl animate-pulse-soft pointer-events-none"
                    style={{ animationDelay: "1s" }}
                />

                <Reveal className="container mx-auto px-4 relative max-w-3xl text-center">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-amber-500/20 text-amber-400 mb-8 animate-float">
                        <Heart className="w-10 h-10" />
                    </div>
                    <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-6">
                        جاهز للمساهمة في{" "}
                        <span className="text-transparent bg-clip-text bg-gradient-to-l from-amber-300 to-amber-500">
                            الخير
                        </span>
                        ؟
                    </h2>
                    <p className="text-xl text-white/60 mb-10 max-w-xl mx-auto">
                        كل وجبة يمكن أن تكون إفطار شخص محتاج
                        <br />
                        <span className="text-amber-400 font-medium">ابدأ رحلة العطاء الآن</span>
                    </p>
                    <Button
                        asChild
                        size="xl"
                        className="px-10 h-16 text-xl shadow-2xl shadow-amber-500/30 hover:scale-105 hover:shadow-amber-500/50"
                    >
                        <Link href="/donate">
                            <Gift className="w-6 h-6" aria-hidden="true" />
                            ابدأ التبرع الآن
                        </Link>
                    </Button>
                    <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-white/60 text-sm">
                        <span className="flex items-center gap-2">
                            <CheckCircle2 className="w-5 h-5 text-green-400" />
                            سري وآمن
                        </span>
                        <span className="flex items-center gap-2">
                            <CheckCircle2 className="w-5 h-5 text-green-400" />
                            بكل كرامة
                        </span>
                    </div>
                </Reveal>
            </section>

            {/* Feedback Section */}
            <section className="py-16 bg-slate-950">
                <div className="container mx-auto px-4">
                    <Reveal className="max-w-2xl mx-auto">
                        <div className="relative p-8 rounded-3xl bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-sm border border-white/10 overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
                            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-teal-500/20 text-teal-400 mb-6">
                                <MessageCircle className="w-7 h-7" />
                            </div>
                            <h2 className="text-2xl font-bold text-white mb-3">شاركنا رأيك</h2>
                            <p className="text-white/60 mb-6 leading-relaxed">
                                نرحب بملاحظاتكم واقتراحاتكم لتطوير المبادرة. سواء كانت عن النظام أو
                                طريقة العمل أو الفكرة نفسها، تواصلوا معنا عبر:
                            </p>
                            <div className="flex flex-col sm:flex-row gap-4">
                                <a
                                    href={WHATSAPP_URL}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex-1 flex items-center justify-center gap-3 px-6 py-4 rounded-xl bg-green-500/10 hover:bg-green-500/20 border border-green-500/30 hover:border-green-500/50 text-green-400 font-medium transition-all duration-300 hover:scale-[1.02]"
                                >
                                    <MessageCircle className="w-5 h-5" />
                                    واتساب
                                </a>
                                <a
                                    href={`mailto:${CONTACT_EMAIL}`}
                                    className="flex-1 flex items-center justify-center gap-3 px-6 py-4 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 hover:border-amber-500/50 text-amber-400 font-medium transition-all duration-300 hover:scale-[1.02]"
                                >
                                    <Mail className="w-5 h-5" />
                                    <span dir="ltr">{CONTACT_EMAIL}</span>
                                </a>
                            </div>
                        </div>
                    </Reveal>
                </div>
            </section>
        </div>
    );
}
