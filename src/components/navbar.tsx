"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Gift, LogOut, Mail, Menu, Settings, User, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface NavbarProps {
    isLoggedIn: boolean;
    userName?: string | null;
    isAdmin?: boolean;
    signOutAction: () => Promise<void>;
}

const navLinks = [
    { href: "/donate", label: "تبرع", mobileLabel: "تبرع بالطعام", icon: Gift },
    { href: "/volunteer", label: "تطوع", mobileLabel: "تطوع معنا", icon: Users },
    { href: "/contact", label: "تواصل معنا", mobileLabel: "تواصل معنا", icon: Mail },
];

export function Navbar({ isLoggedIn, userName, isAdmin, signOutAction }: NavbarProps) {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const pathname = usePathname();

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };
        handleScroll();
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    return (
        <header
            className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
                isScrolled || isMobileMenuOpen
                    ? "bg-slate-950/95 backdrop-blur-xl border-b border-white/10 shadow-xl shadow-black/20"
                    : "bg-gradient-to-b from-black/50 to-transparent"
            }`}
        >
            <div className="container mx-auto px-4">
                <div className="h-16 md:h-20 flex items-center justify-between">
                    <Link
                        href="/"
                        className="flex items-center gap-3 group rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        <div className="relative w-10 h-10 md:w-12 md:h-12 transition-transform duration-300 group-hover:scale-110">
                            <Image
                                src="/logo/logo.png"
                                alt="زاد الخير"
                                fill
                                className="object-contain drop-shadow-lg"
                                sizes="48px"
                                priority
                            />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-xl md:text-2xl font-bold bg-gradient-to-l from-amber-300 to-amber-500 bg-clip-text text-transparent">
                                زاد الخير
                            </span>
                            <span className="text-[11px] text-white/60 hidden sm:block">
                                مبادرة خيرية رمضانية
                            </span>
                        </div>
                    </Link>

                    <nav aria-label="التنقل الرئيسي" className="hidden md:flex items-center gap-1">
                        {navLinks.map((link) => {
                            const isActive =
                                pathname === link.href ||
                                pathname?.startsWith(`${link.href}/`);
                            return (
                                <Button
                                    key={link.href}
                                    asChild
                                    variant="ghost"
                                    className={
                                        isActive
                                            ? "text-amber-300 bg-white/10 hover:text-amber-200 hover:bg-white/15 relative after:absolute after:inset-x-3 after:bottom-1 after:h-0.5 after:rounded-full after:bg-amber-400"
                                            : "text-white/80 hover:text-white hover:bg-white/10"
                                    }
                                >
                                    <Link
                                        href={link.href}
                                        aria-current={isActive ? "page" : undefined}
                                    >
                                        {link.label}
                                    </Link>
                                </Button>
                            );
                        })}
                    </nav>

                    <div className="flex items-center gap-2 md:gap-3">
                        {isLoggedIn ? (
                            <div className="flex items-center gap-2 md:gap-3">
                                <Link
                                    href="/profile"
                                    className={`hidden sm:flex items-center justify-center p-1 rounded-full bg-white/10 border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                        pathname === "/profile"
                                            ? "border-amber-400/70 bg-white/15"
                                            : "border-white/10 hover:bg-white/20"
                                    }`}
                                    aria-current={pathname === "/profile" ? "page" : undefined}
                                    aria-label={userName || "الملف الشخصي"}
                                >
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-sm">
                                        <span className="text-sm font-bold text-slate-950">
                                            {userName?.charAt(0) || "م"}
                                        </span>
                                    </div>
                                </Link>

                                {isAdmin && !pathname?.startsWith("/admin") && (
                                    <Button
                                        asChild
                                        size="sm"
                                        variant="ghost"
                                        className="text-amber-400 hover:text-amber-300 hover:bg-amber-500/10"
                                    >
                                        <Link href="/admin">
                                            <Settings aria-hidden="true" />
                                            <span className="hidden lg:inline">لوحة التحكم</span>
                                        </Link>
                                    </Button>
                                )}

                                <form action={signOutAction} className="hidden md:block">
                                    <Button
                                        type="submit"
                                        size="sm"
                                        variant="ghost"
                                        className="text-red-400 hover:text-red-300 hover:bg-red-500/10 border border-transparent hover:border-red-500/30"
                                    >
                                        <LogOut aria-hidden="true" />
                                        <span>خروج</span>
                                    </Button>
                                </form>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Button asChild variant="ghost" size="sm">
                                    <Link href="/login">دخول</Link>
                                </Button>
                                <Button asChild size="sm">
                                    <Link href="/signup">حساب جديد</Link>
                                </Button>
                            </div>
                        )}

                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => setIsMobileMenuOpen((open) => !open)}
                            aria-label={isMobileMenuOpen ? "إغلاق القائمة" : "فتح القائمة"}
                            aria-expanded={isMobileMenuOpen}
                            aria-controls="mobile-nav-menu"
                            className="md:hidden"
                        >
                            {isMobileMenuOpen ? (
                                <X className="size-6" aria-hidden="true" />
                            ) : (
                                <Menu className="size-6" aria-hidden="true" />
                            )}
                        </Button>
                    </div>
                </div>

                <div
                    id="mobile-nav-menu"
                    hidden={!isMobileMenuOpen}
                    className="md:hidden pb-4"
                >
                    <nav
                        aria-label="قائمة الجوال"
                        className="flex flex-col gap-1 pt-2 border-t border-white/10"
                    >
                        {navLinks.map((link) => {
                            const Icon = link.icon;
                            const isActive =
                                pathname === link.href ||
                                pathname?.startsWith(`${link.href}/`);
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    aria-current={isActive ? "page" : undefined}
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className={`px-4 py-3 rounded-xl transition-colors flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                        isActive
                                            ? "bg-white/10 text-amber-300 font-semibold border-s-2 border-amber-400"
                                            : "text-white/80 hover:text-white hover:bg-white/10"
                                    }`}
                                >
                                    <Icon className="w-5 h-5 text-amber-400 shrink-0" aria-hidden="true" />
                                    {link.mobileLabel}
                                </Link>
                            );
                        })}

                        {isLoggedIn && (
                            <>
                                <Link
                                    href="/profile"
                                    aria-current={pathname === "/profile" ? "page" : undefined}
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className={`px-4 py-3 rounded-xl transition-colors flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                        pathname === "/profile"
                                            ? "bg-white/10 text-amber-300 font-semibold border-s-2 border-amber-400"
                                            : "text-white/80 hover:text-white hover:bg-white/10"
                                    }`}
                                >
                                    <User className="w-5 h-5 text-amber-400 shrink-0" aria-hidden="true" />
                                    ملفي الشخصي
                                </Link>
                                <div className="my-2 border-t border-white/10" />
                                <form action={signOutAction}>
                                    <button
                                        type="submit"
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        className="w-full px-4 py-3 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl transition-colors flex items-center gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    >
                                        <LogOut className="w-5 h-5 shrink-0" aria-hidden="true" />
                                        تسجيل الخروج
                                    </button>
                                </form>
                            </>
                        )}
                    </nav>
                </div>
            </div>
        </header>
    );
}
