import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type PageWidth = "narrow" | "medium" | "wide" | "full";
type GlowVariant = "amber" | "teal" | "success" | "none";

const WIDTH_CLASSES: Record<PageWidth, string> = {
    narrow: "max-w-xl",
    medium: "max-w-3xl",
    wide: "max-w-4xl",
    full: "",
};

interface PageShellProps {
    children: ReactNode;
    width?: PageWidth;
    glow?: GlowVariant;
    className?: string;
    containerClassName?: string;
}

/**
 * Canonical outer wrapper for inner pages.
 * Keeps background, header offset, ambient glow, container padding, and max-width uniform.
 */
export function PageShell({
    children,
    width = "full",
    glow = "amber",
    className,
    containerClassName,
}: PageShellProps) {
    return (
        <div
            className={cn(
                "min-h-screen bg-slate-950 -mt-16 md:-mt-20 pt-16 md:pt-20 relative overflow-x-clip",
                className
            )}
        >
            {glow !== "none" && (
                <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
                    {glow === "amber" && (
                        <>
                            <div className="absolute top-1/4 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl" />
                            <div className="absolute bottom-1/4 left-0 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl" />
                        </>
                    )}
                    {glow === "teal" && (
                        <>
                            <div className="absolute top-1/4 right-0 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl" />
                            <div className="absolute bottom-1/4 left-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl" />
                        </>
                    )}
                    {glow === "success" && (
                        <>
                            <div className="absolute top-1/4 right-0 w-96 h-96 bg-green-500/10 rounded-full blur-3xl" />
                            <div className="absolute bottom-1/4 left-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl" />
                        </>
                    )}
                </div>
            )}

            <div
                className={cn(
                    "container mx-auto px-4 py-8 md:py-12 relative",
                    WIDTH_CLASSES[width],
                    containerClassName
                )}
            >
                {children}
            </div>
        </div>
    );
}

interface BackLinkProps {
    href?: string;
    label?: string;
    className?: string;
}

export function BackLink({
    href = "/",
    label = "العودة للرئيسية",
    className,
}: BackLinkProps) {
    return (
        <Link
            href={href}
            className={cn(
                "inline-flex items-center gap-2 text-sm text-white/60 hover:text-white transition-colors mb-6 md:mb-8 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                className
            )}
        >
            <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{label}</span>
        </Link>
    );
}

interface PageHeaderProps {
    eyebrow?: string;
    icon?: ReactNode;
    title: ReactNode;
    subtitle?: string;
    className?: string;
    compact?: boolean;
}

export function PageHeader({
    eyebrow,
    icon,
    title,
    subtitle,
    className,
    compact = false,
}: PageHeaderProps) {
    return (
        <div className={cn("text-center", compact ? "mb-8" : "mb-10 md:mb-12", className)}>
            {eyebrow && (
                <Badge variant="amber" size="lg" className="mb-4">
                    {eyebrow}
                </Badge>
            )}
            {icon && <div className="mb-6 flex justify-center">{icon}</div>}
            <h1
                className={cn(
                    "font-bold text-white mb-3 md:mb-4",
                    compact
                        ? "text-3xl md:text-4xl"
                        : "text-3xl md:text-4xl lg:text-5xl"
                )}
            >
                {title}
            </h1>
            {subtitle && (
                <p className="text-base md:text-lg text-white/60 max-w-2xl mx-auto">
                    {subtitle}
                </p>
            )}
        </div>
    );
}
