import { AlertCircle, AlertTriangle, CheckCircle2, Info } from "lucide-react";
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
            className={cn("text-danger text-small flex items-center gap-1.5 mt-1.5", className)}
        >
            <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
        </p>
    );
}

interface StatusAlertProps {
    variant: "error" | "success" | "warning" | "info";
    children: React.ReactNode;
    className?: string;
}

export function StatusAlert({ variant, children, className }: StatusAlertProps) {
    const config = {
        error: {
            role: "alert" as const,
            classes: "bg-danger/10 border-danger/25 text-danger",
            Icon: AlertCircle,
        },
        success: {
            role: "status" as const,
            classes: "bg-success/10 border-success/25 text-success",
            Icon: CheckCircle2,
        },
        warning: {
            role: "status" as const,
            classes: "bg-brand-soft border-brand/25 text-brand-strong",
            Icon: AlertTriangle,
        },
        info: {
            role: "status" as const,
            classes: "bg-info/10 border-info/25 text-info",
            Icon: Info,
        },
    }[variant];

    const Icon = config.Icon;

    return (
        <div
            role={config.role}
            className={cn(
                "p-4 rounded-[10px] border text-small flex items-start gap-2.5",
                config.classes,
                className
            )}
        >
            <Icon className="size-3.5 mt-1 shrink-0" aria-hidden="true" />
            <div className="min-w-0 flex-1">{children}</div>
        </div>
    );
}
