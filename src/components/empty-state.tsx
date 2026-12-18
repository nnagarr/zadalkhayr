import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
    icon?: ReactNode;
    title: string;
    description?: string;
    action?: ReactNode;
    className?: string;
}

export function EmptyState({
    icon,
    title,
    description,
    action,
    className,
}: EmptyStateProps) {
    return (
        <div
            className={cn(
                "rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm p-8 md:p-10 text-center",
                className
            )}
        >
            {icon && (
                <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 text-white/50 flex items-center justify-center mx-auto mb-4">
                    {icon}
                </div>
            )}
            <h3 className="text-base md:text-lg font-bold text-white/90">{title}</h3>
            {description && (
                <p className="text-sm text-white/60 mt-1.5 max-w-md mx-auto">
                    {description}
                </p>
            )}
            {action && <div className="mt-5 flex justify-center">{action}</div>}
        </div>
    );
}
