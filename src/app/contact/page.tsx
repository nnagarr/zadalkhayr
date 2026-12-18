import Link from "next/link";
import { Mail } from "lucide-react";
import { JsonLd } from "@/components/json-ld";
import { BackLink, PageHeader, PageShell } from "@/components/page-shell";
import { SOCIAL_LINKS, WhatsAppIcon } from "@/components/social-icons";
import { CONTACT_EMAIL, WHATSAPP_URL } from "@/lib/constants";
import { buildBreadcrumbJsonLd, buildPublicMetadata } from "@/lib/seo";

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
        <PageShell width="wide" glow="amber">
            <JsonLd data={breadcrumbJsonLd} />
            <BackLink />

            <PageHeader
                eyebrow="تواصل معنا"
                title={
                    <>
                        كيف يمكننا{" "}
                        <span className="text-transparent bg-clip-text bg-gradient-to-l from-amber-300 to-amber-500">
                            مساعدتك؟
                        </span>
                    </>
                }
                subtitle="نحن هنا للإجابة على استفساراتكم ومساعدتكم في أي وقت"
            />

            <div className="grid md:grid-cols-2 gap-6 mb-12 max-w-2xl mx-auto">
                <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group p-6 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 hover:border-amber-500/30 hover:bg-white/10 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    <div className="w-14 h-14 rounded-2xl bg-green-500/20 text-green-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <WhatsAppIcon className="w-7 h-7" aria-hidden="true" />
                    </div>
                    <h2 className="text-lg font-bold text-white mb-1">واتساب</h2>
                    <p className="text-white/60 text-sm mb-3">راسلنا مباشرة</p>
                    <p className="text-amber-400 font-medium">اضغط للمراسلة</p>
                </a>

                <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="group p-6 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 hover:border-amber-500/30 hover:bg-white/10 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    <div className="w-14 h-14 rounded-2xl bg-blue-500/20 text-blue-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <Mail className="w-7 h-7" aria-hidden="true" />
                    </div>
                    <h2 className="text-lg font-bold text-white mb-1">البريد الإلكتروني</h2>
                    <p className="text-white/60 text-sm mb-3">
                        للمراسلات على البريد الإلكتروني
                    </p>
                    <p className="text-amber-400 font-medium text-sm" dir="ltr">
                        {CONTACT_EMAIL}
                    </p>
                </a>
            </div>

            <div className="text-center">
                <h2 className="text-lg font-bold text-white mb-4">تابعونا على</h2>
                <div className="flex justify-center gap-4">
                    {followLinks.map(({ name, href, hoverClass, Icon }) => (
                        <a
                            key={name}
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={name}
                            className={`w-12 h-12 rounded-xl bg-white/5 border border-white/10 text-white/60 hover:text-white flex items-center justify-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${hoverClass}`}
                        >
                            <Icon className="w-6 h-6" aria-hidden="true" />
                        </a>
                    ))}
                </div>
            </div>

            <div className="mt-12 text-center">
                <p className="text-white/60 text-sm">
                    لديك سؤال؟ راجع{" "}
                    <Link
                        href="/#faq"
                        className="text-amber-400 hover:text-amber-300 transition-colors"
                    >
                        الأسئلة الشائعة
                    </Link>
                </p>
            </div>
        </PageShell>
    );
}
