import Link from "next/link";
import { FaqAccordion, type FaqItemData } from "@/components/home/faq-accordion";
import { HeroBackdrop } from "@/components/home/hero-backdrop";
import { JsonLd } from "@/components/json-ld";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { SITE_URL, SOCIAL_PROFILE_URLS } from "@/lib/constants";
import { getCairoHijriYear } from "@/lib/egypt-time";
import {
    buildPublicMetadata,
    DEFAULT_DESCRIPTION,
    SITE_NAME,
} from "@/lib/seo";
import { SITE } from "@/lib/site-config";
import { toWesternDigits } from "@/lib/utils";

export const metadata = buildPublicMetadata({
    description: DEFAULT_DESCRIPTION,
    path: "/",
});

const features = [
    {
        number: "01",
        title: "إحياء الأجواء الرمضانية",
        description: "نسعى لجعل رمضان مميزاً للجميع من خلال نشر روح الكرم والمحبة",
    },
    {
        number: "02",
        title: "مساعدة المتعففين",
        description: "توصيل الطعام للمحتاجين بكل كرامة وسرية تامة",
    },
    {
        number: "03",
        title: "تعزيز روح التطوع",
        description: "بناء مجتمع متحاب يشارك الجميع فيه بالعطاء",
    },
];

const steps = [
    {
        title: "سجل تبرعك",
        description: "اسمك ورقمك وعنوانك. 30 ثانية.",
    },
    {
        title: "متطوع يوصلك",
        description: "بيتصل بيك قبل ما يجي، ويستلم الطعام من بابك.",
    },
    {
        title: "الطعام يوصل",
        description: "بيتوصل لأسر في المدينة قبل الإفطار.",
    },
];

const faqs: FaqItemData[] = [
    {
        question: "كيف يتم توزيع الطعام؟",
        answer:
            "يقوم فريق التطوع بجمع الطعام من المتبرعين، ثم توزيعه على المحتاجين في مدينة السادات بشكل يومي خلال شهر رمضان.",
    },
    {
        question: "كيف يمكنني التبرع؟",
        answer:
            'اضغط على "تبرع بالطعام" واملأ الاستمارة ببياناتك وعنوانك وعدد الوجبات، بعد ذلك يتصل بك أحد المتطوعين ويستلم الطعام من بابك، ويوصله لأسرة محتاجة في نفس اليوم.',
    },
    {
        question: "ما هو نوع الطعام الذي تقبلونه؟",
        answer:
            "نقبل جميع أنواع الطعام المطبوخ الصالح للأكل بالإضافة إلى العصائر والتمور.",
    },
    {
        question: "هل يمكنني التطوع معكم؟",
        answer:
            'طبعاً! نحن نبحث دائماً عن شركاء في الخير. سجل كمتطوع عبر زر "تطوع للتوصيل" وسنكون سعداء بانضمامك لنا.',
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
            email: SITE.email,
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
    const campaignLabel = `رمضان ${toWesternDigits(getCairoHijriYear())}`;

    return (
        <div>
            <JsonLd data={homeJsonLd} />

            {/* 1. Hero Section — image flexes to fill all remaining space above the fold so the buttons sit cleanly at the bottom edge */}
            <section className="relative flex flex-col justify-between lg:justify-center overflow-hidden bg-canvas min-h-[calc(100svh-56px)] lg:h-[calc(100svh-56px)] lg:min-h-[580px] lg:max-h-[820px]">
                <HeroBackdrop />

                <div className="relative z-10 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-14 pt-3 pb-6 sm:pt-5 sm:pb-8 lg:py-12 shrink-0">
                    <div className="max-w-[680px] lg:max-w-[540px] xl:max-w-[680px] text-start">
                        <blockquote
                            className="hero-enter font-serif text-[15px] sm:text-[18px] xl:text-[20px] leading-[1.85] text-ink/95 mb-4 sm:mb-5 [text-wrap:balance] xl:whitespace-nowrap"
                            style={{ animationDelay: "0ms" }}
                        >
                            «وَسَارِعُوا إِلَىٰ مَغْفِرَةٍ مِّن رَّبِّكُمْ وَجَنَّةٍ عَرْضُهَا السَّمَاوَاتُ وَالْأَرْضُ أُعِدَّتْ لِلْمُتَّقِينَ»
                            <cite className="block not-italic font-sans text-caption text-ink-3 mt-1.5">
                                سورة آل عمران: 133
                            </cite>
                        </blockquote>
                        <p
                            className="hero-enter text-small font-semibold text-brand mb-2 sm:mb-3"
                            style={{ animationDelay: "60ms" }}
                        >
                            {campaignLabel}
                        </p>
                        <h1
                            className="hero-enter text-display font-bold text-ink mb-3 sm:mb-4"
                            style={{ animationDelay: "120ms" }}
                        >
                            {SITE.tagline}
                        </h1>
                        <p
                            className="hero-enter text-body sm:text-body-lg text-ink/90 mb-6 sm:mb-8 max-w-[46ch]"
                            style={{ animationDelay: "180ms" }}
                        >
                            مبادرة زاد الخير، بنجمع طعام الإفطار ونوصله للمحتاجين في مدينة السادات. المتطوع بييجي لحد بابك يستلم منك ونوصله للمحتاجين.
                        </p>
                        <div
                            className="hero-enter grid grid-cols-2 sm:flex sm:flex-row gap-2.5 sm:gap-3 sm:items-center"
                            style={{ animationDelay: "240ms" }}
                        >
                            <Button
                                asChild
                                size="lg"
                                className="w-full sm:w-auto px-3 sm:px-6 text-[14px] sm:text-body whitespace-nowrap"
                            >
                                <Link href="/donate">تبرع بالطعام</Link>
                            </Button>
                            <Button
                                asChild
                                size="lg"
                                variant="secondary"
                                className="w-full sm:w-auto px-3 sm:px-6 text-[14px] sm:text-body whitespace-nowrap"
                            >
                                <Link href="/volunteer">تطوع للتوصيل</Link>
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            {/* 2. About Section — open minimalist editorial columns */}
            <section id="about" className="bg-canvas py-10 sm:py-12 md:py-16">
                <div className="container-page">
                    <Reveal className="text-start md:text-center max-w-[60ch] md:mx-auto mb-7 md:mb-10">
                        <p className="text-small font-semibold text-brand mb-2">
                            عن المبادرة
                        </p>
                        <h2 className="text-h2 md:text-h1 font-bold text-ink mb-2.5">
                            مبادرة {SITE.name}
                        </h2>
                        <p className="text-body text-ink-2">
                            مجموعة شبابية من مدينة السادات، بنجمع طعام الإفطار من أهل المدينة ونوصله لأسر متعففة بكل كرامة وسرية.
                        </p>
                    </Reveal>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-10">
                        {features.map(({ number, title, description }, index) => (
                            <Reveal
                                key={title}
                                delayMs={index * 80}
                                className="border-t border-line pt-5"
                            >
                                <span className="block text-caption font-semibold text-brand tabular-nums mb-2">
                                    {number}
                                </span>
                                <h3 className="text-body font-semibold text-ink mb-1.5">{title}</h3>
                                <p className="text-small leading-[1.75] text-ink-2">{description}</p>
                            </Reveal>
                        ))}
                    </div>
                </div>
            </section>

            {/* 3. How It Works — same minimalist editorial style as About */}
            <section className="bg-surface border-y border-line py-10 sm:py-12 md:py-16">
                <div className="container-page">
                    <Reveal className="text-start md:text-center max-w-[60ch] md:mx-auto mb-7 md:mb-10">
                        <p className="text-small font-semibold text-brand mb-2">
                            خطوات بسيطة
                        </p>
                        <h2 className="text-h2 md:text-h1 font-bold text-ink mb-2.5">
                            كيف يتم التبرع؟
                        </h2>
                        <p className="text-body text-ink-2">
                            ثلاث خطوات بسيطة لإيصال وجبتك لمستحقيها.
                        </p>
                    </Reveal>

                    <ol className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-10">
                        {steps.map((step, index) => (
                            <li key={step.title}>
                                <Reveal
                                    delayMs={index * 80}
                                    className="border-t border-line pt-5"
                                >
                                    <span className="block text-caption font-semibold text-brand tabular-nums mb-2">
                                        {String(index + 1).padStart(2, "0")}
                                    </span>
                                    <h3 className="text-body font-semibold text-ink mb-1.5">{step.title}</h3>
                                    <p className="text-small leading-[1.75] text-ink-2">{step.description}</p>
                                </Reveal>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            {/* 4. FAQ Section */}
            <section id="faq" className="bg-canvas py-10 sm:py-12 md:py-16">
                <div className="container-page">
                    <Reveal className="text-start md:text-center max-w-[60ch] md:mx-auto mb-7 md:mb-10">
                        <p className="text-small font-semibold text-brand mb-2">
                            الأسئلة الشائعة
                        </p>
                        <h2 className="text-h2 md:text-h1 font-bold text-ink mb-2.5">
                            كل ما تريد معرفته
                        </h2>
                        <p className="text-body text-ink-2">
                            أجوبة على أكثر الأسئلة شيوعاً حول المبادرة
                        </p>
                    </Reveal>
                    <Reveal delayMs={80}>
                        <FaqAccordion items={faqs} />
                    </Reveal>
                </div>
            </section>

            {/* 5. Final CTA — calm slim section matching the rest of the site */}
            <section className="bg-surface border-t border-line py-10 sm:py-12 md:py-16">
                <div className="container-page text-start md:text-center max-w-xl">
                    <Reveal>
                        <p className="text-small font-semibold text-brand mb-2">
                            شارك معنا
                        </p>
                        <h2 className="text-h2 md:text-h1 font-bold text-ink mb-2.5">جاهز تساهم؟</h2>
                        <p className="text-body text-ink-2 mb-6">
                            وجبة واحدة بتفرق. ابدأ بتبرعك دلوقتي.
                        </p>
                        <div className="grid grid-cols-2 sm:flex sm:flex-row items-center md:justify-center gap-2.5 sm:gap-3">
                            <Button
                                asChild
                                size="lg"
                                className="w-full sm:w-auto px-3 sm:px-6 text-[14px] sm:text-body whitespace-nowrap"
                            >
                                <Link href="/donate">تبرع بالطعام</Link>
                            </Button>
                            <Button
                                asChild
                                variant="secondary"
                                size="lg"
                                className="w-full sm:w-auto px-3 sm:px-6 text-[14px] sm:text-body whitespace-nowrap"
                            >
                                <Link href="/contact">تواصل معنا</Link>
                            </Button>
                        </div>
                    </Reveal>
                </div>
            </section>
        </div>
    );
}
