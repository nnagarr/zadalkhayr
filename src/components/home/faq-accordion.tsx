"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

export interface FaqItemData {
    question: string;
    answer: string;
}

export function FaqAccordion({ items }: { items: FaqItemData[] }) {
    const [openIndex, setOpenIndex] = useState<number | null>(null);
    const panelRefs = useRef<Array<HTMLDivElement | null>>([]);

    useEffect(() => {
        const cleanups: Array<() => void> = [];

        panelRefs.current.forEach((panel, index) => {
            if (!panel) return;
            if (openIndex === index) {
                panel.removeAttribute("hidden");
            } else {
                // Upgrade React's boolean `hidden=""` to `hidden="until-found"` in the DOM
                // so closed FAQ answers remain discoverable by find-in-page and crawlers.
                panel.setAttribute("hidden", "until-found");
            }

            const handleBeforeMatch = () => {
                setOpenIndex(index);
            };
            panel.addEventListener("beforematch", handleBeforeMatch);
            cleanups.push(() => panel.removeEventListener("beforematch", handleBeforeMatch));
        });

        return () => {
            cleanups.forEach((cleanup) => cleanup());
        };
    }, [openIndex, items.length]);

    return (
        <div className="max-w-2xl mx-auto space-y-4">
            {items.map((faq, index) => {
                const isOpen = openIndex === index;
                const panelId = `faq-panel-${index}`;
                return (
                    <div
                        key={faq.question}
                        className={`w-full rounded-2xl transition-all duration-300 backdrop-blur-sm border ${
                            isOpen
                                ? "bg-amber-500/10 border-amber-500/30 shadow-lg shadow-amber-500/10"
                                : "bg-white/5 hover:bg-white/10 border-white/10 hover:border-amber-500/20 hover:shadow-md"
                        }`}
                    >
                        <h3 className="m-0">
                            <button
                                type="button"
                                onClick={() => setOpenIndex(isOpen ? null : index)}
                                aria-expanded={isOpen}
                                aria-controls={panelId}
                                className="w-full text-right p-6 flex items-center justify-between gap-4 cursor-pointer rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <span className="text-lg font-bold text-white flex-1 text-right">
                                    {faq.question}
                                </span>
                                <span
                                    className={`shrink-0 w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center transition-transform duration-300 ${
                                        isOpen ? "rotate-180" : ""
                                    }`}
                                    aria-hidden="true"
                                >
                                    <ChevronDown className="w-4 h-4 text-amber-400" />
                                </span>
                            </button>
                        </h3>
                        <div
                            ref={(el) => {
                                panelRefs.current[index] = el;
                            }}
                            id={panelId}
                            hidden={!isOpen}
                        >
                            <div className="px-6 pb-6">
                                <p className="text-white/70 leading-relaxed pe-2 border-s-2 border-amber-500/30 ps-3">
                                    {faq.answer}
                                </p>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
