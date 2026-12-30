"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ChevronDown, LogOut, Menu, Settings, User, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollProgress } from "@/components/scroll-progress";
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
    const mobileToggleRef = useRef<HTMLButtonElement>(null);
    const pathname = usePathname();
    const prevPathnameRef = useRef(pathname);

    // Close mobile drawer automatically after navigating to another route.
    useEffect(() => {
        if (prevPathnameRef.current !== pathname) {
            prevPathnameRef.current = pathname;
            setIsMobileMenuOpen(false);
            setIsAccountMenuOpen(false);
        }
    }, [pathname]);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                if (isMobileMenuOpen) {
                    setIsMobileMenuOpen(false);
                    mobileToggleRef.current?.focus();
                }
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

        const mediaQuery = window.matchMedia("(min-width: 768px)");
        const handleBreakpoint = (event: MediaQueryListEvent) => {
            if (event.matches) setIsMobileMenuOpen(false);
        };

        document.addEventListener("keydown", handleKeyDown);
        document.addEventListener("mousedown", handlePointerDown);
        mediaQuery.addEventListener("change", handleBreakpoint);
        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.removeEventListener("mousedown", handlePointerDown);
            mediaQuery.removeEventListener("change", handleBreakpoint);
        };
    }, [isMobileMenuOpen]);

    // Lock background scroll while the mobile overlay drawer is open.
    useEffect(() => {
        if (!isMobileMenuOpen) return;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [isMobileMenuOpen]);

    const isLinkActive = (href: string) => {
        if (href.startsWith("/#")) return false;
        return pathname === href || pathname?.startsWith(`${href}/`);
    };

    const closeAll = () => {
        setIsMobileMenuOpen(false);
        setIsAccountMenuOpen(false);
    };

    return (
        <>
            <header className="fixed top-0 inset-x-0 z-50 h-14 bg-canvas/95 border-b border-line/60">
                <div className="container-page h-full">
                    <div className="h-full flex items-center justify-between gap-2 sm:gap-4">
                        <Link
                            href="/"
                            onClick={closeAll}
                            className="flex items-center gap-2 min-h-11 shrink-0 rounded-[8px] focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2"
                        >
                            <Image
                                src="/logo/logo.png"
                                alt={SITE.name}
                                width={34}
                                height={34}
                                className="size-8 sm:size-9 object-contain shrink-0"
                                priority
                            />
                            <span className="text-[18px] sm:text-[20px] leading-none font-bold text-ink">
                                {SITE.name}
                            </span>
                        </Link>

                        <nav aria-label="التنقل الرئيسي" className="hidden md:flex items-center gap-5 lg:gap-7">
                            {navLinks.map((link) => {
                                const isActive = isLinkActive(link.href);
                                return (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        aria-current={isActive ? "page" : undefined}
                                        className={`py-1.5 text-small transition-colors border-b-2 focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-4 ${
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

                        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                            <Button asChild size="sm" className="md:hidden h-10 px-4">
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
                                        className="inline-flex h-9 items-center gap-2 rounded-[10px] border border-line bg-surface px-2.5 text-small font-semibold text-ink hover:bg-surface-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2"
                                    >
                                        <span className="size-6 rounded-full bg-brand-soft text-brand-strong flex items-center justify-center text-caption font-bold">
                                            {userName?.charAt(0) || "م"}
                                        </span>
                                        <span className="max-w-28 truncate">{userName || "حسابي"}</span>
                                        <ChevronDown
                                            className={`size-4 text-ink-3 transition-[rotate] duration-200 ease-[cubic-bezier(0.2,0,0,1)] ${
                                                isAccountMenuOpen ? "rotate-180" : ""
                                            }`}
                                            aria-hidden="true"
                                        />
                                    </button>

                                    <div
                                        role="menu"
                                        aria-hidden={!isAccountMenuOpen}
                                        inert={!isAccountMenuOpen}
                                        className={`absolute end-0 mt-2 w-56 rounded-[12px] border border-line bg-surface p-1.5 shadow-lg z-50 origin-top transition-[opacity,translate,scale] ${
                                            isAccountMenuOpen
                                                ? "opacity-100 translate-y-0 scale-100 duration-200 ease-[cubic-bezier(0.05,0.7,0.1,1)]"
                                                : "opacity-0 -translate-y-1.5 scale-[0.98] pointer-events-none duration-150 ease-[cubic-bezier(0.3,0,1,1)]"
                                        }`}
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
                                </div>
                            ) : (
                                <div className="hidden md:flex items-center gap-2">
                                    <Button asChild variant="ghost" size="sm" className="h-9 px-3">
                                        <Link href="/login">دخول</Link>
                                    </Button>
                                    <Button asChild size="sm" className="h-9 px-4">
                                        <Link href="/signup">حساب جديد</Link>
                                    </Button>
                                </div>
                            )}

                            <Button
                                ref={mobileToggleRef}
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => setIsMobileMenuOpen((open) => !open)}
                                aria-label={isMobileMenuOpen ? "إغلاق القائمة" : "فتح القائمة"}
                                aria-expanded={isMobileMenuOpen}
                                aria-controls="mobile-nav-menu"
                                className="md:hidden text-ink relative overflow-hidden"
                            >
                                <span
                                    className={`inline-flex items-center justify-center transition-[opacity,rotate,scale] duration-200 ease-[cubic-bezier(0.2,0,0,1)] ${
                                        isMobileMenuOpen
                                            ? "opacity-0 rotate-90 scale-75"
                                            : "opacity-100 rotate-0 scale-100"
                                    }`}
                                    aria-hidden="true"
                                >
                                    <Menu className="size-6" />
                                </span>
                                <span
                                    className={`absolute inset-0 inline-flex items-center justify-center transition-[opacity,rotate,scale] duration-200 ease-[cubic-bezier(0.2,0,0,1)] ${
                                        isMobileMenuOpen
                                            ? "opacity-100 rotate-0 scale-100"
                                            : "opacity-0 -rotate-90 scale-75"
                                    }`}
                                    aria-hidden="true"
                                >
                                    <X className="size-6" />
                                </span>
                            </Button>
                        </div>
                    </div>
                </div>
                <ScrollProgress />
            </header>

            {/* Mobile overlay backdrop — keeps header fixed height and never pushes page content */}
            <div
                aria-hidden="true"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`md:hidden fixed inset-x-0 top-14 bottom-0 z-40 bg-footer/80 transition-opacity ${
                    isMobileMenuOpen
                        ? "opacity-100 duration-[260ms] ease-[cubic-bezier(0.05,0.7,0.1,1)]"
                        : "opacity-0 pointer-events-none duration-[180ms] ease-[cubic-bezier(0.3,0,1,1)]"
                }`}
            />

            {/* Animated mobile navigation sheet anchored cleanly beneath the 56px header */}
            <div
                id="mobile-nav-menu"
                aria-hidden={!isMobileMenuOpen}
                inert={!isMobileMenuOpen}
                className={`md:hidden fixed inset-x-0 top-14 z-50 max-h-[calc(100svh-3.5rem)] overflow-y-auto border-b border-line bg-surface shadow-2xl transition-[opacity,translate] will-change-[opacity,translate] ${
                    isMobileMenuOpen
                        ? "opacity-100 translate-y-0 duration-[280ms] ease-[cubic-bezier(0.05,0.7,0.1,1)]"
                        : "opacity-0 -translate-y-4 pointer-events-none duration-[180ms] ease-[cubic-bezier(0.3,0,1,1)]"
                }`}
            >
                <nav aria-label="قائمة الجوال" className="container-page py-3 flex flex-col gap-0.5">
                    {navLinks.map((link, index) => {
                        const isActive = isLinkActive(link.href);
                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                aria-current={isActive ? "page" : undefined}
                                onClick={closeAll}
                                style={{
                                    transitionDelay: isMobileMenuOpen
                                        ? `${40 + index * 35}ms`
                                        : "0ms",
                                }}
                                className={`min-h-12 px-3 flex items-center justify-between text-body rounded-[10px] border-s-2 transition-[color,background-color,opacity,translate] duration-200 ease-[cubic-bezier(0.05,0.7,0.1,1)] focus-visible:outline-2 focus-visible:outline-brand ${
                                    isMobileMenuOpen
                                        ? "opacity-100 translate-x-0"
                                        : "opacity-0 translate-x-2"
                                } ${
                                    isActive
                                        ? "border-brand bg-brand-soft text-ink font-semibold"
                                        : "border-transparent text-ink-2 hover:text-ink hover:bg-surface-2"
                                }`}
                            >
                                <span>{link.label}</span>
                            </Link>
                        );
                    })}

                    <div className="my-2.5 border-t border-line" />

                    {isLoggedIn ? (
                        <div className="flex flex-col gap-0.5 pb-1">
                            <Link
                                href="/profile"
                                aria-current={pathname === "/profile" ? "page" : undefined}
                                onClick={closeAll}
                                className="min-h-12 px-3 flex items-center gap-2.5 text-body text-ink hover:bg-surface-2 rounded-[10px]"
                            >
                                <User className="size-4 text-ink-3" aria-hidden="true" />
                                الملف الشخصي
                            </Link>
                            <Link
                                href={isAdmin ? "/admin" : "/volunteer/dashboard"}
                                onClick={closeAll}
                                className="min-h-12 px-3 flex items-center gap-2.5 text-body text-ink hover:bg-surface-2 rounded-[10px]"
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
                                    className="w-full min-h-12 px-3 flex items-center gap-2.5 text-body text-danger hover:bg-danger/10 rounded-[10px] cursor-pointer"
                                >
                                    <LogOut className="size-4" aria-hidden="true" />
                                    تسجيل الخروج
                                </button>
                            </form>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 gap-2.5 pt-1 pb-2">
                            <Button asChild variant="secondary" size="lg" className="w-full">
                                <Link href="/login" onClick={closeAll}>
                                    دخول
                                </Link>
                            </Button>
                            <Button asChild size="lg" className="w-full">
                                <Link href="/signup" onClick={closeAll}>
                                    حساب جديد
                                </Link>
                            </Button>
                        </div>
                    )}
                </nav>
            </div>
        </>
    );
}
