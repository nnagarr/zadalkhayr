"use client";

import { useEffect } from "react";
import { AlertCircle, CheckCircle2, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface FeedbackMessage {
    type: "success" | "error";
    text: string;
}

interface FeedbackBannerProps {
    feedback: FeedbackMessage | null;
    onDismiss: () => void;
    autoDismissMs?: number;
}

export function FeedbackBanner({
    feedback,
    onDismiss,
    autoDismissMs = 5000,
}: FeedbackBannerProps) {
    useEffect(() => {
        if (!feedback || autoDismissMs <= 0) return;
        const timer = setTimeout(onDismiss, autoDismissMs);
        return () => clearTimeout(timer);
    }, [feedback, autoDismissMs, onDismiss]);

    if (!feedback) return null;

    const isSuccess = feedback.type === "success";

    return (
        <div
            role={isSuccess ? "status" : "alert"}
            aria-live={isSuccess ? "polite" : "assertive"}
            className={`mb-4 flex items-center justify-between gap-3 rounded-[10px] border px-4 py-3 text-small ${
                isSuccess
                    ? "border-success/25 bg-success/10 text-success"
                    : "border-danger/25 bg-danger/10 text-danger"
            }`}
        >
            <div className="flex items-center gap-2 min-w-0">
                {isSuccess ? (
                    <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
                ) : (
                    <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
                )}
                <span className="truncate">{feedback.text}</span>
            </div>
            <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={onDismiss}
                aria-label="إغلاق الرسالة"
                className="text-current hover:bg-surface-2 shrink-0"
            >
                <X className="size-4" aria-hidden="true" />
            </Button>
        </div>
    );
}
