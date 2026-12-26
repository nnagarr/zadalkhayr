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
        <div className="max-w-2xl mx-auto space-y-3">
            {items.map((faq, index) => {
                const isOpen = openIndex === index;
                const panelId = `faq-panel-${index}`;
                return (
                    <div
                        key={faq.question}
                        className="w-full rounded-[14px] border border-line bg-surface"
                    >
                        <h3 className="m-0">
                            <button
                                type="button"
                                onClick={() => setOpenIndex(isOpen ? null : index)}
                                aria-expanded={isOpen}
                                aria-controls={panelId}
                                className="w-full text-start px-5 py-4 md:px-6 md:py-5 flex items-center justify-between gap-4 cursor-pointer rounded-[14px] focus-visible:outline-2 focus-visible:outline-brand focus-visible:-outline-offset-2"
                            >
                                <span className="text-[18px] leading-[28px] font-semibold text-ink flex-1 text-start">
                                    {faq.question}
                                </span>
                                <ChevronDown
                                    className={`size-5 shrink-0 text-ink-3 transition-transform duration-150 ${
                                        isOpen ? "rotate-180 text-brand" : ""
                                    }`}
                                    aria-hidden="true"
                                />
                            </button>
                        </h3>
                        <div
                            ref={(el) => {
                                panelRefs.current[index] = el;
                            }}
                            id={panelId}
                            hidden={!isOpen}
                        >
                            <div className="px-5 pb-5 md:px-6 md:pb-6">
                                <p className="text-body text-ink-2 max-w-[68ch]">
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
