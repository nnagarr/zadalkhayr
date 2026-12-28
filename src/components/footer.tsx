import Link from "next/link";
import Image from "next/image";
import { PWARegister } from "@/components/pwa-register";
import { Reveal } from "@/components/reveal";
import { SOCIAL_LINKS } from "@/components/social-icons";
import { SITE } from "@/lib/site-config";

const footerLinks = [
    { href: "/donate", label: "تبرع" },
    { href: "/volunteer", label: "تطوع" },
    { href: "/#about", label: "عن المبادرة" },
    { href: "/#faq", label: "الأسئلة الشائعة" },
    { href: "/contact", label: "تواصل معنا" },
];

export function Footer() {
    return (
        <footer className="bg-footer border-t border-line pt-10 pb-7">
            <div className="container-page">
                <div className="grid grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr] gap-x-6 gap-y-8 lg:gap-12">
                    <Reveal className="col-span-2 lg:col-span-1">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 min-h-11 rounded-[8px] transition-opacity duration-200 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2"
                        >
                            <Image
                                src="/logo/logo.png"
                                alt={SITE.name}
                                width={32}
                                height={32}
                                className="size-8 object-contain shrink-0"
                            />
                            <span className="text-[18px] leading-none font-bold text-ink">
                                {SITE.name}
                            </span>
                        </Link>
                        <p className="mt-2.5 text-small text-ink-2 max-w-xs">
                            مبادرة خيرية رمضانية في مدينة السادات، نجمع الطعام ونوصله لأسر متعففة بكل كرامة وسرية.
                        </p>

                        <div className="flex flex-wrap gap-2 mt-4">
                            {SOCIAL_LINKS.map(({ name, href, hoverClass, Icon }) => (
                                <a
                                    key={name}
                                    href={href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`size-11 rounded-[10px] bg-surface border border-line flex items-center justify-center text-ink-2 transition-[color,border-color,transform] duration-200 ease-[cubic-bezier(0.2,0,0,1)] hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2 ${hoverClass}`}
                                    aria-label={name}
                                >
                                    <Icon className="size-5" aria-hidden="true" />
                                </a>
                            ))}
                        </div>
                    </Reveal>

                    <Reveal delayMs={70}>
                        <h2 className="text-body font-semibold text-ink mb-3">روابط</h2>
                        <ul className="space-y-1">
                            {footerLinks.map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        className="inline-flex items-center min-h-10 py-1 text-small text-ink-2 hover:text-ink transition-[color,transform] duration-200 ease-[cubic-bezier(0.2,0,0,1)] hover:-translate-x-1 rounded-[4px] focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </Reveal>

                    <Reveal delayMs={140}>
                        <h2 className="text-body font-semibold text-ink mb-3">قانوني</h2>
                        <ul className="space-y-1">
                            <li>
                                <Link
                                    href="/terms"
                                    className="inline-flex items-center min-h-10 py-1 text-small text-ink-2 hover:text-ink transition-[color,transform] duration-200 ease-[cubic-bezier(0.2,0,0,1)] hover:-translate-x-1 rounded-[4px] focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2"
                                >
                                    الشروط والأحكام
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/terms#privacy"
                                    className="inline-flex items-center min-h-10 py-1 text-small text-ink-2 hover:text-ink transition-[color,transform] duration-200 ease-[cubic-bezier(0.2,0,0,1)] hover:-translate-x-1 rounded-[4px] focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2"
                                >
                                    سياسة الخصوصية
                                </Link>
                            </li>
                        </ul>
                    </Reveal>
                </div>

                <Reveal
                    delayMs={180}
                    className="mt-8 pt-5 border-t border-line flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                    <div className="space-y-1 min-w-0">
                        <p className="text-small text-ink-2">
                            © 2027 {SITE.name} · مدينة السادات
                        </p>
                        <p className="text-caption text-ink-3 leading-relaxed">
                            تم التطوير بواسطة شخص لا يود الإفصاح عن نفسه — للتواصل:{" "}
                            <a
                                href={`mailto:${SITE.ownerEmail}`}
                                dir="ltr"
                                className="inline-flex items-center min-h-8 text-ink-2 hover:text-brand transition-colors duration-200 underline-offset-4 hover:underline break-all sm:break-normal rounded-[4px] focus-visible:outline-2 focus-visible:outline-brand"
                            >
                                {SITE.ownerEmail}
                            </a>
                        </p>
                    </div>
                    <PWARegister />
                </Reveal>
            </div>
        </footer>
    );
}
