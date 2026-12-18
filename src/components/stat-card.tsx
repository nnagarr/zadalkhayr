import type { ComponentType } from "react";
import { cn } from "@/lib/utils";

interface StatCardProps {
    label: string;
    value: number | string;
    icon: ComponentType<{ className?: string }>;
    iconClass: string;
    valueClass?: string;
    className?: string;
}

export function StatCard({
    label,
    value,
    icon: Icon,
    iconClass,
    valueClass = "text-white",
    className,
}: StatCardProps) {
    return (
        <div
            className={cn(
                "bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-4 md:p-5",
                className
            )}
        >
            <div className="flex items-center gap-2 md:gap-3 mb-2 md:mb-3">
                <div
                    className={cn(
                        "w-9 h-9 md:w-10 md:h-10 rounded-xl flex items-center justify-center shrink-0",
                        iconClass
                    )}
                >
                    <Icon className="w-4 h-4 md:w-5 md:h-5" aria-hidden="true" />
                </div>
            </div>
            <p className="text-xs md:text-sm text-white/60 mb-1">{label}</p>
            <p className={cn("text-xl md:text-2xl font-bold tabular-nums", valueClass)}>
                {value}
            </p>
        </div>
    );
}
