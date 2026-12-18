import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import { cn } from "@/lib/utils";

export function FieldError({
    id,
    message,
    className,
}: {
    id?: string;
    message?: string | string[];
    className?: string;
}) {
    if (!message) return null;
    const errorMessage = Array.isArray(message) ? message[0] : message;
    if (!errorMessage) return null;

    return (
        <p
            id={id}
            role="alert"
            className={cn("text-red-400 text-xs flex items-center gap-1.5 mt-1", className)}
        >
            <span className="w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
        </p>
    );
}

interface StatusAlertProps {
    variant: "error" | "success" | "info";
    children: React.ReactNode;
    className?: string;
}

export function StatusAlert({ variant, children, className }: StatusAlertProps) {
    const config = {
        error: {
            role: "alert" as const,
            classes: "bg-red-500/10 border-red-500/25 text-red-300",
            Icon: AlertCircle,
        },
        success: {
            role: "status" as const,
            classes: "bg-green-500/10 border-green-500/25 text-green-300",
            Icon: CheckCircle2,
        },
        info: {
            role: "status" as const,
            classes: "bg-teal-500/10 border-teal-500/25 text-teal-300",
            Icon: Info,
        },
    }[variant];

    const Icon = config.Icon;

    return (
        <div
            role={config.role}
            className={cn(
                "p-4 rounded-xl border text-sm flex items-center justify-center gap-2",
                config.classes,
                className
            )}
        >
            <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>{children}</span>
        </div>
    );
}
