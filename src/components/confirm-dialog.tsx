"use client";

import { useEffect, useId, useRef } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ConfirmDialogProps {
    open: boolean;
    title: string;
    description: string;
    confirmLabel?: string;
    cancelLabel?: string;
    variant?: "destructive" | "default";
    isLoading?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
}

/**
 * Native modal <dialog> confirmation replacing browser confirm().
 * Uses showModal() for native focus trapping, Escape dismissal, and inert backdrop.
 */
export function ConfirmDialog({
    open,
    title,
    description,
    confirmLabel = "تأكيد",
    cancelLabel = "إلغاء",
    variant = "destructive",
    isLoading = false,
    onConfirm,
    onCancel,
}: ConfirmDialogProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const titleId = useId();
    const descId = useId();

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (open) {
            if (!dialog.open) {
                dialog.showModal();
            }
        } else if (dialog.open) {
            dialog.close();
        }
    }, [open]);

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby={titleId}
            aria-describedby={descId}
            onCancel={(e) => {
                e.preventDefault();
                if (!isLoading) onCancel();
            }}
            onClick={(e) => {
                // Light-dismiss when clicking directly on the dialog backdrop area
                if (e.target === dialogRef.current && !isLoading) {
                    onCancel();
                }
            }}
            className="m-auto w-[calc(100%-2rem)] max-w-md rounded-[14px] border border-line bg-surface p-0 text-ink shadow-lg"
        >
            <div className="p-5 sm:p-6 text-center">
                <div
                    className={`size-12 rounded-[10px] flex items-center justify-center mx-auto mb-4 ${
                        variant === "destructive"
                            ? "bg-danger/10 text-danger border border-danger/25"
                            : "bg-brand-soft text-brand border border-brand/25"
                    }`}
                >
                    <AlertTriangle className="size-6" aria-hidden="true" />
                </div>
                <h2 id={titleId} className="text-h3 text-ink mb-2">
                    {title}
                </h2>
                <p id={descId} className="text-small text-ink-2 leading-relaxed mb-6">
                    {description}
                </p>
                <div className="flex flex-col-reverse sm:flex-row gap-3">
                    <Button
                        type="button"
                        variant="outline"
                        size="lg"
                        onClick={onCancel}
                        disabled={isLoading}
                        className="flex-1"
                    >
                        {cancelLabel}
                    </Button>
                    <Button
                        type="button"
                        variant={variant === "destructive" ? "destructive" : "default"}
                        size="lg"
                        onClick={onConfirm}
                        disabled={isLoading}
                        className="flex-1"
                    >
                        {isLoading ? "جاري التنفيذ..." : confirmLabel}
                    </Button>
                </div>
            </div>
        </dialog>
    );
}
