import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, Heart, Mail, MapPin } from "lucide-react";
import { SOCIAL_LINKS } from "@/components/social-icons";
import { CONTACT_EMAIL } from "@/lib/constants";

const quickLinks = [
    { href: "/donate", label: "تبرع بالطعام" },
    { href: "/volunteer", label: "تطوع معنا" },
    { href: "/contact", label: "تواصل معنا" },
    { href: "/terms", label: "الشروط والأحكام" },
];

export function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="relative bg-slate-950 border-t border-white/10 overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-accent/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2 pointer-events-none" />

            <div className="container mx-auto px-4 relative">
                <div className="py-12 md:py-16">
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">
                        <div className="lg:col-span-2">
                            <Link href="/" className="inline-flex items-center gap-3 group">
                                <div className="relative w-12 h-12 transition-transform duration-300 group-hover:scale-110">
                                    <Image
                                        src="/logo/logo.png"
                                        alt="زاد الخير"
                                        fill
                                        className="object-contain"
                                        sizes="48px"
                                    />
                                </div>
                                <span className="text-2xl font-bold bg-gradient-to-l from-amber-300 to-amber-500 bg-clip-text text-transparent">
                                    زاد الخير
                                </span>
                            </Link>
                            <p className="mt-4 text-white/60 max-w-md leading-relaxed">
                                مبادرة خيرية رمضانية في مدينة السادات، نسعى لتوصيل الطعام للمحتاجين.
                            </p>

                            <div className="flex gap-3 mt-6">
                                {SOCIAL_LINKS.map(({ name, href, Icon }) => (
                                    <a
                                        key={name}
                                        href={href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-primary/30 flex items-center justify-center text-white/60 hover:text-primary transition-all duration-300 hover:scale-110"
                                        aria-label={name}
                                    >
                                        <Icon className="w-5 h-5" />
                                    </a>
                                ))}
                            </div>
                        </div>

                        <div>
                            <h2 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
                                <span className="w-8 h-0.5 bg-gradient-to-l from-amber-400 to-amber-600 rounded-full" />
                                روابط سريعة
                            </h2>
                            <ul className="space-y-3">
                                {quickLinks.map((link) => (
                                    <li key={link.href}>
                                        <Link
                                            href={link.href}
                                            className="text-white/60 hover:text-primary transition-colors duration-200 flex items-center gap-2 group"
                                        >
                                            <ChevronLeft
                                                className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-primary"
                                                aria-hidden="true"
                                            />
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div>
                            <h2 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
                                <span className="w-8 h-0.5 bg-gradient-to-l from-amber-400 to-amber-600 rounded-full" />
                                تواصل معنا
                            </h2>
                            <ul className="space-y-4">
                                <li className="flex items-start gap-3 text-white/60">
                                    <MapPin className="w-5 h-5 text-primary mt-0.5 shrink-0" aria-hidden="true" />
                                    <span>مدينة السادات، مصر</span>
                                </li>
                                <li className="flex items-start gap-3 text-white/60">
                                    <Mail className="w-5 h-5 text-primary mt-0.5 shrink-0" aria-hidden="true" />
                                    <a
                                        href={`mailto:${CONTACT_EMAIL}`}
                                        dir="ltr"
                                        className="hover:text-primary transition-colors"
                                    >
                                        {CONTACT_EMAIL}
                                    </a>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>

                <div className="py-6 border-t border-white/10">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-white/60 text-sm">
                        <p className="flex items-center gap-2">
                            <span>©</span>
                            <span>{currentYear}</span>
                            <span className="text-primary">زاد الخير</span>
                            <span>- جميع الحقوق محفوظة</span>
                        </p>
                        <p className="flex items-center gap-1">
                            صنع بـ
                            <Heart className="w-4 h-4 text-red-400 fill-red-400" aria-hidden="true" />
                            في مدينة السادات
                        </p>
                    </div>
                    <div className="flex items-center justify-center mt-4 pt-4 border-t border-white/5 text-white/55 text-xs">
                        <p>
                            تم التطوير بواسطة شخص لا يود الإفصاح عن نفسه — للتواصل:{" "}
                            <a
                                href="mailto:unknownuser6861@gmail.com"
                                className="text-white/75 hover:text-primary transition-colors"
                            >
                                unknownuser6861@gmail.com
                            </a>
                        </p>
                    </div>
                </div>
            </div>
        </footer>
    );
}
