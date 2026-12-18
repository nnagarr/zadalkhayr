"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

const BACKGROUNDS = [
    "/bgs/bg1.png",
    "/bgs/bg2.jpg",
    "/bgs/bg3.jpg",
    "/bgs/bg4.jpg",
];

const SLIDE_INTERVAL_MS = 6000;

export function HeroSlideshow() {
    const [currentIndex, setCurrentIndex] = useState(0);
    // Only mount slide 0 on initial render so secondary slides never compete with LCP.
    const [loadedIndexes, setLoadedIndexes] = useState<Set<number>>(() => new Set([0]));

    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const interval = setInterval(() => {
            if (document.hidden) return;
            setCurrentIndex((prev) => (prev + 1) % BACKGROUNDS.length);
        }, SLIDE_INTERVAL_MS);

        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const nextIndex = (currentIndex + 1) % BACKGROUNDS.length;
        const preloadTimer = setTimeout(() => {
            setLoadedIndexes((prev) => {
                if (prev.has(nextIndex)) return prev;
                const copy = new Set(prev);
                copy.add(nextIndex);
                return copy;
            });
        }, currentIndex === 0 ? 2500 : 0);

        return () => clearTimeout(preloadTimer);
    }, [currentIndex]);

    return (
        <div className="absolute inset-0">
            {BACKGROUNDS.map((bg, index) => {
                if (!loadedIndexes.has(index)) return null;
                const isFirst = index === 0;
                return (
                    <div
                        key={bg}
                        className={`absolute inset-0 transition-all duration-[2000ms] ease-out ${
                            index === currentIndex ? "opacity-100 scale-100" : "opacity-0 scale-105"
                        }`}
                    >
                        <Image
                            src={bg}
                            alt=""
                            fill
                            priority={isFirst}
                            fetchPriority={isFirst ? "high" : "low"}
                            loading={isFirst ? "eager" : "lazy"}
                            className="object-cover"
                            sizes="100vw"
                        />
                    </div>
                );
            })}
            <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/80" />
            <div className="absolute inset-0 opacity-30">
                <div className="absolute top-1/4 right-1/4 w-2 h-2 bg-primary rounded-full animate-float" />
                <div
                    className="absolute top-1/3 left-1/3 w-3 h-3 bg-primary/70 rounded-full animate-float"
                    style={{ animationDelay: "1s" }}
                />
                <div
                    className="absolute bottom-1/3 right-1/3 w-2 h-2 bg-primary/50 rounded-full animate-float"
                    style={{ animationDelay: "2s" }}
                />
            </div>
        </div>
    );
}
