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
 * Keeps background, container padding, and max-width uniform.
 * The `glow` prop is kept for API compatibility and is intentionally a no-op.
 */
export function PageShell({
    children,
    width = "full",
    glow: _glow = "none",
    className,
    containerClassName,
}: PageShellProps) {
    void _glow;

    return (
        <div className={cn("bg-canvas", className)}>
            <div
                className={cn(
                    "container-page py-14 md:py-20",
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
                "inline-flex items-center gap-1.5 text-small text-ink-2 hover:text-ink transition-colors mb-6 md:mb-8 rounded-[6px] focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2",
                className
            )}
        >
            <ChevronLeft className="size-4 shrink-0" aria-hidden="true" />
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
                <Badge variant="amber" className="mb-4">
                    {eyebrow}
                </Badge>
            )}
            {icon && <div className="mb-5 flex justify-center">{icon}</div>}
            <h1 className="text-h1 font-bold text-ink mb-3">
                {title}
            </h1>
            {subtitle && (
                <p className="text-body-lg text-ink-2 max-w-[68ch] mx-auto">
                    {subtitle}
                </p>
            )}
        </div>
    );
}
