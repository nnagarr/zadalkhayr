"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

const HERO_IMAGES = [
    "/bgs/hero-mosque.jpg",
    "/bgs/hero-lantern.jpg",
] as const;

const INTERVAL_MS = 6000;

export function HeroBackdrop() {
    const [activeIndex, setActiveIndex] = useState(0);

    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            return;
        }

        const timer = window.setInterval(() => {
            if (!document.hidden) {
                setActiveIndex((prev) => (prev + 1) % HERO_IMAGES.length);
            }
        }, INTERVAL_MS);

        return () => window.clearInterval(timer);
    }, []);

    return (
        <div
            aria-hidden="true"
            className="pointer-events-none relative h-[38svh] min-h-[240px] max-h-[340px] w-full shrink-0 overflow-hidden md:absolute md:inset-0 md:h-auto md:min-h-0 md:max-h-none"
        >
            {HERO_IMAGES.map((src, index) => (
                <Image
                    key={src}
                    src={src}
                    alt=""
                    fill
                    priority={index === 0}
                    fetchPriority={index === 0 ? "high" : "low"}
                    quality={95}
                    sizes="100vw"
                    className={`object-cover object-left transition-opacity duration-1000 ease-in-out ${
                        index === activeIndex ? "opacity-100" : "opacity-0"
                    }`}
                />
            ))}
        </div>
    );
}
