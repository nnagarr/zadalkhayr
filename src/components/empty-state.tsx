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
                "rounded-[14px] border border-line bg-surface p-8 md:p-10 text-center",
                className
            )}
        >
            {icon && (
                <div className="size-12 rounded-[10px] bg-surface-2 text-ink-3 flex items-center justify-center mx-auto mb-4">
                    {icon}
                </div>
            )}
            <h3 className="text-h3 text-ink">{title}</h3>
            {description && (
                <p className="text-small text-ink-2 mt-2 max-w-md mx-auto">
                    {description}
                </p>
            )}
            {action && <div className="mt-6 flex justify-center">{action}</div>}
        </div>
    );
}
