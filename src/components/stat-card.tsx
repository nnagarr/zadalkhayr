import type { ComponentType } from "react";
import { cn } from "@/lib/utils";

interface StatCardProps {
    label: string;
    value: number | string;
    icon: ComponentType<{ className?: string }>;
    iconClass?: string;
    valueClass?: string;
    className?: string;
}

export function StatCard({
    label,
    value,
    icon: Icon,
    iconClass = "bg-surface-2 text-brand",
    valueClass = "text-ink",
    className,
}: StatCardProps) {
    return (
        <div
            className={cn(
                "bg-surface rounded-[14px] border border-line p-3.5 sm:p-4 md:p-6 flex flex-col justify-between",
                className
            )}
        >
            <div className="flex items-start justify-between gap-2 sm:gap-3 mb-2.5 sm:mb-3">
                <p className="text-[13px] sm:text-small leading-snug text-ink-2">{label}</p>
                <div
                    className={cn(
                        "size-9 sm:size-10 rounded-[10px] flex items-center justify-center shrink-0",
                        iconClass
                    )}
                >
                    <Icon className="size-4 sm:size-5" aria-hidden="true" />
                </div>
            </div>
            <p className={cn("text-h2 sm:text-h1 font-bold tabular-nums", valueClass)}>
                {value}
            </p>
        </div>
    );
}
