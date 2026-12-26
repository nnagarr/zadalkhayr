"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ChevronDown, LogOut, Menu, Settings, User, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SITE } from "@/lib/site-config";

interface NavbarProps {
    isLoggedIn: boolean;
    userName?: string | null;
    isAdmin?: boolean;
    signOutAction: () => Promise<void>;
}

const navLinks = [
    { href: "/donate", label: "تبرع" },
    { href: "/volunteer", label: "تطوع" },
    { href: "/#about", label: "عن المبادرة" },
    { href: "/contact", label: "تواصل" },
];

export function Navbar({ isLoggedIn, userName, isAdmin, signOutAction }: NavbarProps) {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
    const accountMenuRef = useRef<HTMLDivElement>(null);
    const pathname = usePathname();

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setIsMobileMenuOpen(false);
                setIsAccountMenuOpen(false);
            }
        };

        const handlePointerDown = (event: MouseEvent) => {
            if (
                accountMenuRef.current &&
                !accountMenuRef.current.contains(event.target as Node)
            ) {
                setIsAccountMenuOpen(false);
            }
        };

        document.addEventListener("keydown", handleKeyDown);
        document.addEventListener("mousedown", handlePointerDown);
        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.removeEventListener("mousedown", handlePointerDown);
        };
    }, []);

    const isLinkActive = (href: string) => {
        if (href.startsWith("/#")) return false;
        return pathname === href || pathname?.startsWith(`${href}/`);
    };

    const closeAll = () => {
        setIsMobileMenuOpen(false);
        setIsAccountMenuOpen(false);
    };

    return (
        <header className="sticky top-0 z-40 bg-surface border-b border-line">
            <div className="container-page">
                <div className="h-16 md:h-[72px] flex items-center justify-between gap-4">
                    <Link
                        href="/"
                        onClick={closeAll}
                        className="flex items-center gap-2.5 shrink-0 rounded-[8px] focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2"
                    >
                        <div className="relative size-8 rounded-[8px] bg-ink p-1 shrink-0">
                            <Image
                                src="/logo/logo.png"
                                alt={SITE.name}
                                width={32}
                                height={32}
                                className="size-full object-contain"
                                priority
                            />
                        </div>
                        <div className="flex flex-col leading-tight">
                            <span className="text-[18px] leading-[22px] font-bold text-ink">
                                {SITE.name}
                            </span>
                            <span className="text-caption text-ink-3 hidden sm:block">
                                مبادرة خيرية رمضانية
                            </span>
                        </div>
                    </Link>

                    <nav aria-label="التنقل الرئيسي" className="hidden md:flex items-center gap-7">
                        {navLinks.map((link) => {
                            const isActive = isLinkActive(link.href);
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    aria-current={isActive ? "page" : undefined}
                                    className={`py-2 text-body transition-colors border-b-2 focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-4 ${
                                        isActive
                                            ? "text-ink font-semibold border-brand"
                                            : "text-ink-2 hover:text-ink border-transparent"
                                    }`}
                                >
                                    {link.label}
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="flex items-center gap-2 shrink-0">
                        <Button asChild size="sm" className="md:hidden">
                            <Link href="/donate" onClick={closeAll}>
                                تبرع
                            </Link>
                        </Button>

                        {isLoggedIn ? (
                            <div ref={accountMenuRef} className="relative hidden md:block">
                                <button
                                    type="button"
                                    onClick={() => setIsAccountMenuOpen((open) => !open)}
                                    aria-expanded={isAccountMenuOpen}
                                    aria-haspopup="menu"
                                    aria-label={userName || "حسابي"}
                                    className="inline-flex h-11 items-center gap-2 rounded-[10px] border border-line bg-surface px-2.5 text-small font-semibold text-ink hover:bg-surface-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2"
                                >
                                    <span className="size-7 rounded-full bg-brand-soft text-brand-strong flex items-center justify-center text-small font-bold">
                                        {userName?.charAt(0) || "م"}
                                    </span>
                                    <span className="max-w-28 truncate">{userName || "حسابي"}</span>
                                    <ChevronDown className="size-4 text-ink-3" aria-hidden="true" />
                                </button>

                                {isAccountMenuOpen && (
                                    <div
                                        role="menu"
                                        className="absolute end-0 mt-2 w-56 rounded-[12px] border border-line bg-surface p-1.5 shadow-sm z-50"
                                    >
                                        <Link
                                            href="/profile"
                                            role="menuitem"
                                            onClick={closeAll}
                                            className="flex items-center gap-2.5 rounded-[8px] px-3 min-h-11 text-small text-ink hover:bg-surface-2 transition-colors"
                                        >
                                            <User className="size-4 text-ink-3" aria-hidden="true" />
                                            الملف الشخصي
                                        </Link>
                                        <Link
                                            href={isAdmin ? "/admin" : "/volunteer/dashboard"}
                                            role="menuitem"
                                            onClick={closeAll}
                                            className="flex items-center gap-2.5 rounded-[8px] px-3 min-h-11 text-small text-ink hover:bg-surface-2 transition-colors"
                                        >
                                            {isAdmin ? (
                                                <Settings className="size-4 text-ink-3" aria-hidden="true" />
                                            ) : (
                                                <Users className="size-4 text-ink-3" aria-hidden="true" />
                                            )}
                                            {isAdmin ? "لوحة التحكم" : "لوحة المتطوعين"}
                                        </Link>
                                        <div className="my-1 border-t border-line" />
                                        <form action={signOutAction}>
                                            <button
                                                type="submit"
                                                role="menuitem"
                                                onClick={closeAll}
                                                className="w-full flex items-center gap-2.5 rounded-[8px] px-3 min-h-11 text-small text-danger hover:bg-danger/10 transition-colors cursor-pointer"
                                            >
                                                <LogOut className="size-4" aria-hidden="true" />
                                                تسجيل الخروج
                                            </button>
                                        </form>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <Button asChild size="lg" className="hidden md:inline-flex">
                                <Link href="/donate">تبرع بالطعام</Link>
                            </Button>
                        )}

                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => setIsMobileMenuOpen((open) => !open)}
                            aria-label={isMobileMenuOpen ? "إغلاق القائمة" : "فتح القائمة"}
                            aria-expanded={isMobileMenuOpen}
                            aria-controls="mobile-nav-menu"
                            className="md:hidden text-ink"
                        >
                            {isMobileMenuOpen ? (
                                <X className="size-6" aria-hidden="true" />
                            ) : (
                                <Menu className="size-6" aria-hidden="true" />
                            )}
                        </Button>
                    </div>
                </div>
            </div>

            {isMobileMenuOpen && (
                <div
                    id="mobile-nav-menu"
                    className="md:hidden w-full border-t border-line bg-surface"
                >
                    <nav aria-label="قائمة الجوال" className="container-page py-3 flex flex-col">
                        {navLinks.map((link) => {
                            const isActive = isLinkActive(link.href);
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    aria-current={isActive ? "page" : undefined}
                                    onClick={closeAll}
                                    className={`min-h-11 px-2 flex items-center text-body rounded-[8px] transition-colors focus-visible:outline-2 focus-visible:outline-brand ${
                                        isActive
                                            ? "text-ink font-semibold bg-surface-2"
                                            : "text-ink-2 hover:text-ink hover:bg-surface-2"
                                    }`}
                                >
                                    {link.label}
                                </Link>
                            );
                        })}

                        <div className="my-2 border-t border-line" />

                        {isLoggedIn ? (
                            <>
                                <Link
                                    href="/profile"
                                    aria-current={pathname === "/profile" ? "page" : undefined}
                                    onClick={closeAll}
                                    className="min-h-11 px-2 flex items-center gap-2.5 text-body text-ink hover:bg-surface-2 rounded-[8px]"
                                >
                                    <User className="size-4 text-ink-3" aria-hidden="true" />
                                    الملف الشخصي
                                </Link>
                                <Link
                                    href={isAdmin ? "/admin" : "/volunteer/dashboard"}
                                    onClick={closeAll}
                                    className="min-h-11 px-2 flex items-center gap-2.5 text-body text-ink hover:bg-surface-2 rounded-[8px]"
                                >
                                    {isAdmin ? (
                                        <Settings className="size-4 text-ink-3" aria-hidden="true" />
                                    ) : (
                                        <Users className="size-4 text-ink-3" aria-hidden="true" />
                                    )}
                                    {isAdmin ? "لوحة التحكم" : "لوحة المتطوعين"}
                                </Link>
                                <form action={signOutAction}>
                                    <button
                                        type="submit"
                                        onClick={closeAll}
                                        className="w-full min-h-11 px-2 flex items-center gap-2.5 text-body text-danger hover:bg-danger/10 rounded-[8px] cursor-pointer"
                                    >
                                        <LogOut className="size-4" aria-hidden="true" />
                                        تسجيل الخروج
                                    </button>
                                </form>
                            </>
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    onClick={closeAll}
                                    className="min-h-11 px-2 flex items-center text-body text-ink-2 hover:text-ink hover:bg-surface-2 rounded-[8px]"
                                >
                                    دخول
                                </Link>
                                <Link
                                    href="/signup"
                                    onClick={closeAll}
                                    className="min-h-11 px-2 flex items-center text-body font-semibold text-brand hover:bg-brand-soft rounded-[8px]"
                                >
                                    حساب جديد
                                </Link>
                            </>
                        )}
                    </nav>
                </div>
            )}
        </header>
    );
}
