import Image from "next/image";
import Link from "next/link";
import {
    DoorOpen,
    HandHeart,
    Heart,
    ShieldCheck,
    Star,
    UserX,
} from "lucide-react";
import { FaqAccordion, type FaqItemData } from "@/components/home/faq-accordion";
import { JsonLd } from "@/components/json-ld";
import { Badge } from "@/components/ui/badge";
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

const trustItems = [
    { icon: UserX, label: "من غير حساب" },
    { icon: DoorOpen, label: "استلام من بابك" },
    { icon: ShieldCheck, label: "بياناتك محفوظة" },
];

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
            "يقوم فريق التطوع بجمع الطعام من المتبرعين وتنظيمه، ثم توزيعه على الأسر المحتاجة في مدينة السادات بشكل يومي خلال شهر رمضان.",
    },
    {
        question: "كيف يمكنني التبرع؟",
        answer:
            'اضغط على "تبرع بالطعام" واملأ الاستمارة ببياناتك وعنوانك وعدد الوجبات، بعد ذلك يتصل بك أحد المتطوعين ويستلم الطعام من بابك، ويوصله لأسرة محتاجة في نفس اليوم.',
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
    const campaignLabel = `رمضان ${toWesternDigits(getCairoHijriYear())}`;

    return (
        <div>
            <JsonLd data={homeJsonLd} />

            {/* 1. Hero Section */}
            <section className="relative h-[min(78vh,720px)] min-h-[560px] flex items-center overflow-hidden bg-ink">
                {/* Replace /bgs/bg4.jpg with a real photo of the team or a delivery at 1600x900 (and 800x1000 for mobile) as soon as one exists. No stock imagery. */}
                <Image
                    src="/bgs/bg4.jpg"
                    alt=""
                    fill
                    priority
                    sizes="100vw"
                    className="object-cover"
                />
                <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                        background:
                            "linear-gradient(to left, rgba(28,25,23,.82), rgba(28,25,23,.45) 55%, rgba(28,25,23,.15))",
                    }}
                />

                <div className="container-page relative z-10 py-14">
                    <div className="max-w-[620px] text-start">
                        <Badge className="mb-5 bg-surface text-ink border-transparent">
                            {campaignLabel}
                        </Badge>
                        <h1 className="text-display font-bold text-white mb-4">
                            {SITE.tagline}
                        </h1>
                        <p className="text-body-lg text-white/90 mb-8 max-w-[54ch]">
                            مبادرة زاد الخير بتجمع طعام الإفطار وتوصله لأسر في مدينة السادات. متطوع بييجي لبابك، ومن غير ما تعمل حساب.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-3 sm:items-center mb-6">
                            <Button asChild size="xl" className="w-full sm:w-auto">
                                <Link href="/donate">تبرع بالطعام</Link>
                            </Button>
                            <Button
                                asChild
                                size="xl"
                                variant="secondary"
                                className="w-full sm:w-auto"
                            >
                                <Link href="/volunteer">تطوع للتوصيل</Link>
                            </Button>
                        </div>
                        <p className="text-small text-white/80">
                            الاستلام يومياً 5:05 ص إلى 3 م · من غير تسجيل · بياناتك مش بتتشارك
                        </p>
                    </div>
                </div>
            </section>

            {/* 2. Trust Strip */}
            <section aria-label="مميزات المبادرة" className="bg-surface border-b border-line">
                <div className="container-page py-6">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                        {trustItems.map(({ icon: Icon, label }) => (
                            <div
                                key={label}
                                className="flex items-center justify-start sm:justify-center gap-2.5 text-small font-semibold text-ink"
                            >
                                <Icon className="size-5 text-brand shrink-0" aria-hidden="true" />
                                <span>{label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 3. About Section */}
            <section id="about" className="bg-canvas py-14 md:py-20">
                <div className="container-page">
                    <div className="text-center max-w-[68ch] mx-auto mb-10 md:mb-12">
                        <Badge variant="amber" className="mb-4">
                            عن المبادرة
                        </Badge>
                        <h2 className="text-h1 font-bold text-ink mb-4">
                            مبادرة {SITE.name}
                        </h2>
                        <p className="text-body-lg text-ink-2">
                            مجموعة شبابية من مدينة السادات، بنجمع طعام الإفطار من أهل المدينة ونوصله لأسر متعففة بكل كرامة وسرية.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {features.map(({ icon: Icon, title, description }) => (
                            <div
                                key={title}
                                className="rounded-[14px] border border-line bg-surface p-6"
                            >
                                <div className="size-10 rounded-[10px] bg-brand-soft text-brand flex items-center justify-center mb-4">
                                    <Icon className="size-5" aria-hidden="true" />
                                </div>
                                <h3 className="text-h3 text-ink mb-2">{title}</h3>
                                <p className="text-body text-ink-2">{description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 4. How It Works */}
            <section className="bg-surface border-y border-line py-14 md:py-20">
                <div className="container-page">
                    <div className="text-center max-w-[68ch] mx-auto mb-10 md:mb-12">
                        <h2 className="text-h1 font-bold text-ink mb-3">
                            كيف يتم التبرع؟
                        </h2>
                        <p className="text-body-lg text-ink-2">
                            ثلاث خطوات بسيطة لإيصال وجبتك لمستحقيها.
                        </p>
                    </div>

                    <ol className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {steps.map((step, index) => (
                            <li
                                key={step.title}
                                className="rounded-[14px] border border-line bg-canvas p-6"
                            >
                                <span className="size-8 rounded-full bg-brand-soft text-brand text-small font-bold inline-flex items-center justify-center tabular-nums mb-4">
                                    {index + 1}
                                </span>
                                <h3 className="text-h3 text-ink mb-2">{step.title}</h3>
                                <p className="text-body text-ink-2">{step.description}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            {/* 5. Verse Band */}
            <section aria-label="آية قرآنية" className="bg-surface-2 py-14 md:py-20">
                <div className="container-page text-center max-w-3xl">
                    <blockquote className="font-serif text-[22px] leading-[2] text-ink mb-4">
                        «وَيُطْعِمُونَ الطَّعَامَ عَلَىٰ حُبِّهِ مِسْكِينًا وَيَتِيمًا وَأَسِيرًا ۝ إِنَّمَا نُطْعِمُكُمْ لِوَجْهِ اللَّهِ لَا نُرِيدُ مِنكُمْ جَزَاءً وَلَا شُكُورًا»
                    </blockquote>
                    <p className="text-small text-ink-2">سورة الإنسان: 8-9</p>
                </div>
            </section>

            {/* 6. FAQ Section */}
            <section id="faq" className="bg-canvas py-14 md:py-20">
                <div className="container-page">
                    <div className="text-center max-w-[68ch] mx-auto mb-10 md:mb-12">
                        <Badge variant="amber" className="mb-4">
                            الأسئلة الشائعة
                        </Badge>
                        <h2 className="text-h1 font-bold text-ink mb-3">
                            كل ما تريد معرفته
                        </h2>
                        <p className="text-body-lg text-ink-2">
                            أجوبة على أكثر الأسئلة شيوعاً حول المبادرة
                        </p>
                    </div>
                    <FaqAccordion items={faqs} />
                </div>
            </section>

            {/* 7. Final CTA */}
            <section className="bg-brand-soft border-t border-line py-14 md:py-20">
                <div className="container-page text-center max-w-2xl">
                    <h2 className="text-h1 font-bold text-ink mb-3">جاهز تساهم؟</h2>
                    <p className="text-body-lg text-ink-2 mb-8">
                        وجبة واحدة بتفرق. ابدأ بتبرعك دلوقتي.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <Button asChild size="xl" className="w-full sm:w-auto">
                            <Link href="/donate">تبرع بالطعام</Link>
                        </Button>
                        <Button asChild variant="link" size="lg">
                            <a
                                href={SITE.whatsapp}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                كلمنا على واتساب
                            </a>
                        </Button>
                    </div>
                </div>
            </section>
        </div>
    );
}
