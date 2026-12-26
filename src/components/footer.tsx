import Link from "next/link";
import Image from "next/image";
import { PWARegister } from "@/components/pwa-register";
import { SOCIAL_LINKS } from "@/components/social-icons";
import { SITE } from "@/lib/site-config";

const footerLinks = [
    { href: "/donate", label: "تبرع" },
    { href: "/volunteer", label: "تطوع" },
    { href: "/#about", label: "عن المبادرة" },
    { href: "/#faq", label: "الأسئلة الشائعة" },
];

export function Footer() {
    return (
        <footer className="bg-surface-2 border-t border-line pt-14 pb-8">
            <div className="container-page">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">
                    <div>
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2.5 rounded-[8px] focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2"
                        >
                            <div className="size-9 rounded-[8px] bg-ink p-1 shrink-0">
                                <Image
                                    src="/logo/logo.png"
                                    alt={SITE.name}
                                    width={36}
                                    height={36}
                                    className="size-full object-contain"
                                />
                            </div>
                            <span className="text-[18px] leading-[24px] font-bold text-ink">
                                {SITE.name}
                            </span>
                        </Link>
                        <p className="mt-4 text-small text-ink-2 max-w-xs">
                            مبادرة خيرية رمضانية في مدينة السادات، نجمع الطعام ونوصله لأسر متعففة بكل كرامة وسرية.
                        </p>

                        <div className="flex flex-wrap gap-2 mt-5">
                            {SOCIAL_LINKS.map(({ name, href, hoverClass, Icon }) => (
                                <a
                                    key={name}
                                    href={href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`size-10 rounded-[10px] bg-surface border border-line flex items-center justify-center text-ink-2 transition-colors focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2 ${hoverClass}`}
                                    aria-label={name}
                                >
                                    <Icon className="size-5" aria-hidden="true" />
                                </a>
                            ))}
                        </div>
                    </div>

                    <div>
                        <h2 className="text-body font-semibold text-ink mb-4">روابط</h2>
                        <ul className="space-y-2.5">
                            {footerLinks.map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        className="text-small text-ink-2 hover:text-ink transition-colors rounded-[4px] focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h2 className="text-body font-semibold text-ink mb-4">تواصل</h2>
                        <ul className="space-y-2.5 text-small text-ink-2">
                            <li>
                                <a
                                    href={`mailto:${SITE.email}`}
                                    dir="ltr"
                                    className="inline-block text-start hover:text-ink transition-colors rounded-[4px] focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2"
                                >
                                    {SITE.email}
                                </a>
                            </li>
                            <li>
                                <a
                                    href={SITE.whatsapp}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="hover:text-ink transition-colors rounded-[4px] focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2"
                                >
                                    واتساب
                                </a>
                            </li>
                            <li>{SITE.hours}</li>
                        </ul>
                    </div>

                    <div>
                        <h2 className="text-body font-semibold text-ink mb-4">قانوني</h2>
                        <ul className="space-y-2.5">
                            <li>
                                <Link
                                    href="/terms"
                                    className="text-small text-ink-2 hover:text-ink transition-colors rounded-[4px] focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2"
                                >
                                    الشروط والأحكام
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/terms#privacy"
                                    className="text-small text-ink-2 hover:text-ink transition-colors rounded-[4px] focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2"
                                >
                                    سياسة الخصوصية
                                </Link>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="mt-12 pt-6 border-t border-line flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <p className="text-small text-ink-2">
                        © 2027 {SITE.name} · مدينة السادات
                    </p>
                    <PWARegister />
                </div>
            </div>
        </footer>
    );
}
