import Link from "next/link";
import { Clock, Mail, MapPin } from "lucide-react";
import { JsonLd } from "@/components/json-ld";
import { BackLink, PageHeader, PageShell } from "@/components/page-shell";
import { SOCIAL_LINKS, WhatsAppIcon } from "@/components/social-icons";
import { buildBreadcrumbJsonLd, buildPublicMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site-config";

export const metadata = buildPublicMetadata({
    title: "تواصل معنا",
    description:
        "تواصل مع فريق مبادرة زاد الخير في مدينة السادات عبر واتساب أو البريد الإلكتروني للاستفسارات والملاحظات والتنسيق.",
    path: "/contact",
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "الرئيسية", path: "/" },
    { name: "تواصل معنا", path: "/contact" },
]);

export default function ContactPage() {
    const followLinks = SOCIAL_LINKS.filter((link) => link.name !== "WhatsApp");

    return (
        <PageShell width="medium">
            <JsonLd data={breadcrumbJsonLd} />
            <BackLink />

            <PageHeader
                eyebrow="تواصل معنا"
                title="كيف يمكننا مساعدتك؟"
                subtitle="نحن هنا للإجابة على استفساراتكم ومساعدتكم في أي وقت"
            />

            <div className="space-y-4 max-w-2xl mx-auto">
                <a
                    href={SITE.whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-4 p-5 md:p-6 rounded-[14px] bg-surface border border-line hover:border-brand transition-colors focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2"
                >
                    <div className="size-10 rounded-[10px] bg-brand-soft text-brand flex items-center justify-center shrink-0">
                        <WhatsAppIcon className="size-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                        <h2 className="text-h3 text-ink">واتساب</h2>
                        <p className="text-small text-ink-2">راسلنا مباشرة</p>
                    </div>
                    <span className="text-small font-semibold text-brand shrink-0">
                        اضغط للمراسلة
                    </span>
                </a>

                <a
                    href={`mailto:${SITE.email}`}
                    className="flex items-center gap-4 p-5 md:p-6 rounded-[14px] bg-surface border border-line hover:border-brand transition-colors focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2"
                >
                    <div className="size-10 rounded-[10px] bg-brand-soft text-brand flex items-center justify-center shrink-0">
                        <Mail className="size-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                        <h2 className="text-h3 text-ink">البريد الإلكتروني</h2>
                        <p className="text-small text-ink-2">للمراسلات على البريد الإلكتروني</p>
                        <p dir="ltr" className="text-small font-semibold text-brand text-start mt-1 break-all">
                            {SITE.email}
                        </p>
                    </div>
                </a>

                <div className="rounded-[14px] bg-surface-2 border border-line p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-small text-ink-2">
                    <span className="inline-flex items-center gap-2">
                        <Clock className="size-4 text-brand shrink-0" aria-hidden="true" />
                        {SITE.hours}
                    </span>
                    <span className="inline-flex items-center gap-2">
                        <MapPin className="size-4 text-brand shrink-0" aria-hidden="true" />
                        {SITE.city}
                    </span>
                </div>
            </div>

            <div className="mt-10 text-center">
                <h2 className="text-body font-semibold text-ink mb-4">تابعونا على</h2>
                <div className="flex justify-center gap-2.5">
                    {followLinks.map(({ name, href, hoverClass, Icon }) => (
                        <a
                            key={name}
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={name}
                            className={`size-10 rounded-[10px] bg-surface border border-line text-ink-2 flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2 ${hoverClass}`}
                        >
                            <Icon className="size-5" aria-hidden="true" />
                        </a>
                    ))}
                </div>
            </div>

            <div className="mt-10 text-center">
                <p className="text-small text-ink-2">
                    لديك سؤال؟ راجع{" "}
                    <Link
                        href="/#faq"
                        className="text-brand font-semibold hover:text-brand-strong underline-offset-4 hover:underline"
                    >
                        الأسئلة الشائعة
                    </Link>
                </p>
            </div>
        </PageShell>
    );
}
