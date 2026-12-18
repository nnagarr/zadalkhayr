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
            className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-white/15 bg-slate-900 p-0 text-white shadow-2xl shadow-black/60 backdrop:bg-slate-950/75"
        >
            <div className="p-6 text-center">
                <div
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 ${
                        variant === "destructive"
                            ? "bg-red-500/15 text-red-400 border border-red-500/25"
                            : "bg-amber-500/15 text-amber-400 border border-amber-500/25"
                    }`}
                >
                    <AlertTriangle className="w-7 h-7" aria-hidden="true" />
                </div>
                <h2 id={titleId} className="text-lg font-bold text-white mb-2">
                    {title}
                </h2>
                <p id={descId} className="text-sm text-white/65 leading-relaxed mb-6">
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
