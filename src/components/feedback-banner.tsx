"use client";

import { useEffect } from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";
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
            className={`mb-4 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
                isSuccess
                    ? "border-green-500/30 bg-green-500/10 text-green-300"
                    : "border-red-500/30 bg-red-500/10 text-red-300"
            }`}
        >
            <div className="flex items-center gap-2">
                {isSuccess ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>{feedback.text}</span>
            </div>
            <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={onDismiss}
                aria-label="إغلاق الرسالة"
                className="text-current hover:bg-white/10"
            >
                <X className="w-4 h-4" aria-hidden="true" />
            </Button>
        </div>
    );
}
