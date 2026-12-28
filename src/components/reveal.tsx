"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface RevealProps {
    children: ReactNode;
    className?: string;
    delayMs?: number;
    yOffset?: number;
    style?: CSSProperties;
}

/**
 * Lightweight GPU-composited scroll reveal powered by IntersectionObserver.
 * Immediately reveals items already inside/above the viewport, fires once,
 * and stays visible under `prefers-reduced-motion: reduce`.
 */
export function Reveal({
    children,
    className,
    delayMs = 0,
    yOffset = 18,
    style,
}: RevealProps) {
    const ref = useRef<HTMLDivElement>(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        if (
            typeof IntersectionObserver === "undefined" ||
            window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
            const raf = requestAnimationFrame(() => setVisible(true));
            return () => cancelAnimationFrame(raf);
        }

        // Reveal immediately if already inside or above the viewport on mount.
        const rect = el.getBoundingClientRect();
        if (rect.top <= window.innerHeight * 0.96) {
            const raf = requestAnimationFrame(() => setVisible(true));
            return () => cancelAnimationFrame(raf);
        }

        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting || entry.boundingClientRect.top <= 0) {
                        setVisible(true);
                        observer.disconnect();
                        break;
                    }
                }
            },
            {
                threshold: 0.08,
                rootMargin: "0px 0px -24px 0px",
            }
        );

        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    return (
        <div
            ref={ref}
            data-reveal=""
            data-visible={visible ? "true" : "false"}
            style={{
                ...style,
                ["--reveal-delay" as string]: `${delayMs}ms`,
                ["--reveal-y" as string]: `${yOffset}px`,
            }}
            className={cn("reveal-item", className)}
        >
            {children}
        </div>
    );
}
