import Link from "next/link";
import { Mail, MapPin } from "lucide-react";
import { JsonLd } from "@/components/json-ld";
import { PageHeader, PageShell } from "@/components/page-shell";
import { FacebookIcon, InstagramIcon, TikTokIcon } from "@/components/social-icons";
import { SOCIAL_PROFILE_URLS } from "@/lib/constants";
import { buildBreadcrumbJsonLd, buildPublicMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site-config";

export const metadata = buildPublicMetadata({
    title: "تواصل معنا",
    description:
        "تواصل مع فريق مبادرة زاد الخير في مدينة السادات عبر البريد الإلكتروني أو برسالة مباشرة على فيسبوك (ماسنجر) وإنستجرام وتيك توك.",
    path: "/contact",
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "الرئيسية", path: "/" },
    { name: "تواصل معنا", path: "/contact" },
]);

const socialChannels = [
    {
        name: "فيسبوك (ماسنجر)",
        hint: "رسالة عبر ماسنجر",
        href: SOCIAL_PROFILE_URLS.facebook,
        Icon: FacebookIcon,
    },
    {
        name: "إنستجرام",
        hint: "رسالة مباشرة",
        href: SOCIAL_PROFILE_URLS.instagram,
        Icon: InstagramIcon,
    },
    {
        name: "تيك توك",
        hint: "رسالة أو تواصل مباشر",
        href: SOCIAL_PROFILE_URLS.tiktok,
        Icon: TikTokIcon,
    },
] as const;

export default function ContactPage() {
    return (
        <PageShell width="narrow">
            <JsonLd data={breadcrumbJsonLd} />

            <PageHeader
                compact
                eyebrow="تواصل معنا"
                title="كيف يمكننا مساعدتك؟"
                subtitle="تقدر تراسلنا عبر الإيميل أو تبعت رسالة مباشرة على أي منصة من منصاتنا."
            />

            <div className="rounded-[12px] bg-surface border border-line divide-y divide-line overflow-hidden">
                <a
                    href={`mailto:${SITE.email}`}
                    className="flex items-center gap-3 sm:gap-3.5 px-4 min-h-14 py-3.5 hover:bg-surface-2 transition-colors focus-visible:outline-2 focus-visible:outline-brand focus-visible:-outline-offset-2"
                >
                    <Mail className="size-4 text-brand shrink-0" aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                        <p className="text-small font-semibold text-ink">بريد المبادرة</p>
                        <p className="text-caption text-ink-2 break-all sm:truncate">
                            <span dir="ltr">{SITE.email}</span>
                        </p>
                    </div>
                    <span className="text-caption font-semibold text-brand shrink-0">إرسال</span>
                </a>

                <a
                    href={`mailto:${SITE.ownerEmail}`}
                    className="flex items-center gap-3 sm:gap-3.5 px-4 min-h-14 py-3.5 hover:bg-surface-2 transition-colors focus-visible:outline-2 focus-visible:outline-brand focus-visible:-outline-offset-2"
                >
                    <Mail className="size-4 text-brand shrink-0" aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                        <p className="text-small font-semibold text-ink">بريد مطور الموقع</p>
                        <p className="text-caption text-ink-2 break-all sm:truncate">
                            <span dir="ltr">{SITE.ownerEmail}</span>
                        </p>
                    </div>
                    <span className="text-caption font-semibold text-brand shrink-0">إرسال</span>
                </a>

                {socialChannels.map(({ name, hint, href, Icon }) => (
                    <a
                        key={name}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 sm:gap-3.5 px-4 min-h-14 py-3.5 hover:bg-surface-2 transition-colors focus-visible:outline-2 focus-visible:outline-brand focus-visible:-outline-offset-2"
                    >
                        <Icon className="size-4 text-brand shrink-0" aria-hidden="true" />
                        <div className="min-w-0 flex-1">
                            <p className="text-small font-semibold text-ink">{name}</p>
                            <p className="text-caption text-ink-2">{hint}</p>
                        </div>
                        <span className="text-caption font-semibold text-brand shrink-0">رسالة</span>
                    </a>
                ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-caption text-ink-2">
                <span className="inline-flex items-center gap-1.5">
                    <MapPin className="size-3.5 text-brand shrink-0" aria-hidden="true" />
                    {SITE.city}
                </span>
                <span aria-hidden="true" className="text-line">·</span>
                <Link
                    href="/#faq"
                    className="text-brand font-semibold hover:text-brand-strong underline-offset-4 hover:underline"
                >
                    الأسئلة الشائعة
                </Link>
            </div>
        </PageShell>
    );
}
