"use client";

import { useEffect, useRef } from "react";

/**
 * Subtle 2px gold hairline scrolling progress indicator pinned to the header bottom edge.
 * Runs purely via requestAnimationFrame + transform: scaleX() on the GPU.
 */
export function ScrollProgress() {
    const barRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            return;
        }

        let ticking = false;

        const update = () => {
            ticking = false;
            const bar = barRef.current;
            if (!bar) return;
            const scrollTop = window.scrollY;
            const maxScroll =
                document.documentElement.scrollHeight - window.innerHeight;
            const progress =
                maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;
            bar.style.transform = `scaleX(${progress})`;
        };

        const onScroll = () => {
            if (!ticking) {
                ticking = true;
                requestAnimationFrame(update);
            }
        };

        update();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll, { passive: true });
        return () => {
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
        };
    }, []);

    return (
        <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] overflow-hidden"
        >
            <div
                ref={barRef}
                className="h-full w-full bg-brand/85 origin-right will-change-transform"
                style={{ transform: "scaleX(0)" }}
            />
        </div>
    );
}
