"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCairoTime } from "@/lib/egypt-time";
import { toWesternDigits } from "@/lib/utils";

interface RefreshControlsProps {
    intervalMs?: number;
    showIntervalLabel?: boolean;
}

export function RefreshControls({
    intervalMs = 30_000,
    showIntervalLabel = false,
}: RefreshControlsProps) {
    const router = useRouter();
    const [lastRefreshText, setLastRefreshText] = useState<string | null>(null);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const lastRefreshAtRef = useRef<number>(0);
    const spinTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const stampRefresh = useCallback(() => {
        const now = new Date();
        lastRefreshAtRef.current = now.getTime();
        setLastRefreshText(toWesternDigits(formatCairoTime(now)));
    }, []);

    useEffect(() => {
        lastRefreshAtRef.current = Date.now();

        const triggerRefresh = () => {
            if (document.hidden) return;
            router.refresh();
            stampRefresh();
        };

        const timer = setInterval(triggerRefresh, intervalMs);
        const handleVisibilityChange = () => {
            if (
                !document.hidden &&
                Date.now() - lastRefreshAtRef.current >= intervalMs
            ) {
                triggerRefresh();
            }
        };

        document.addEventListener("visibilitychange", handleVisibilityChange);
        return () => {
            clearInterval(timer);
            document.removeEventListener("visibilitychange", handleVisibilityChange);
            if (spinTimeoutRef.current) {
                clearTimeout(spinTimeoutRef.current);
            }
        };
    }, [intervalMs, router, stampRefresh]);

    const handleManualRefresh = () => {
        setIsRefreshing(true);
        router.refresh();
        stampRefresh();
        if (spinTimeoutRef.current) {
            clearTimeout(spinTimeoutRef.current);
        }
        spinTimeoutRef.current = setTimeout(() => setIsRefreshing(false), 800);
    };

    return (
        <div className="flex flex-col items-start sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2 sm:gap-3 w-full">
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleManualRefresh}
                    disabled={isRefreshing}
                >
                    <RefreshCw
                        className={`size-4 ${isRefreshing ? "animate-spin" : ""}`}
                        aria-hidden="true"
                    />
                    تحديث
                </Button>
                {lastRefreshText && (
                    <span className="text-caption text-ink-3 tabular-nums">
                        آخر تحديث: {lastRefreshText}
                    </span>
                )}
            </div>
            {showIntervalLabel && (
                <span className="text-caption text-ink-3 tabular-nums">
                    تحديث تلقائي كل {Math.round(intervalMs / 1000)} ثانية
                </span>
            )}
        </div>
    );
}
