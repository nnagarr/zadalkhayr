"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface RevealProps {
    children: ReactNode;
    className?: string;
    delayMs?: number;
    threshold?: number;
}

export function Reveal({
    children,
    className,
    delayMs = 0,
    threshold = 0.15,
}: RevealProps) {
    // Keep server-rendered content visible by default so crawlers and non-JS
    // visitors always see every section without scroll-gated opacity: 0.
    const [isHiddenForReveal, setIsHiddenForReveal] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const element = ref.current;
        if (!element) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        // Only animate sections that start below the initial viewport fold.
        const rect = element.getBoundingClientRect();
        if (rect.top <= window.innerHeight * 0.95) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsHiddenForReveal(false);
                    observer.disconnect();
                }
            },
            { threshold }
        );

        setIsHiddenForReveal(true);
        observer.observe(element);
        return () => observer.disconnect();
    }, [threshold]);

    return (
        <div
            ref={ref}
            className={cn(
                "transition-all duration-700 motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0",
                isHiddenForReveal ? "opacity-0 translate-y-8" : "opacity-100 translate-y-0",
                className
            )}
            style={delayMs ? { transitionDelay: `${delayMs}ms` } : undefined}
        >
            {children}
        </div>
    );
}
