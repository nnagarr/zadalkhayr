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
            className="pointer-events-none relative flex-1 min-h-[220px] w-full overflow-hidden lg:flex-none lg:absolute lg:inset-0 lg:h-auto lg:min-h-0"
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
                    className={`object-cover object-[14%_35%] lg:object-left transition-opacity duration-1000 ease-in-out ${
                        index === activeIndex ? "opacity-100" : "opacity-0"
                    }`}
                />
            ))}

            {/* Mobile & tablet feather: leaves the mosque/lantern crisp and uncrowded, softening only the bottom seam */}
            <div className="lg:hidden absolute inset-x-0 top-0 h-12 bg-[linear-gradient(to_bottom,rgba(0,7,47,0.42),transparent)]" />
            <div className="lg:hidden absolute inset-x-0 bottom-0 h-[34%] bg-[linear-gradient(to_top,var(--canvas)_0%,rgba(0,7,47,0.72)_34%,transparent_100%)]" />

            {/* Desktop side feather: mosque/lantern stays crisp on the left while text zone on the right rests on clean navy */}
            <div className="hidden lg:block absolute inset-0 bg-[linear-gradient(to_left,var(--canvas)_0%,var(--canvas)_38%,rgba(0,7,47,0.86)_48%,rgba(0,7,47,0.28)_60%,transparent_72%)]" />
            <div className="hidden lg:block absolute inset-x-0 bottom-0 h-28 bg-[linear-gradient(to_top,var(--canvas)_0%,transparent_100%)]" />
            <div className="hidden lg:block absolute inset-x-0 top-0 h-16 bg-[linear-gradient(to_bottom,rgba(0,7,47,0.45),transparent)]" />
        </div>
    );
}
