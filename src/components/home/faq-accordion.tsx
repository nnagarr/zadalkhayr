"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

export interface FaqItemData {
    question: string;
    answer: string;
}

export function FaqAccordion({ items }: { items: FaqItemData[] }) {
    const [openIndex, setOpenIndex] = useState<number | null>(null);
    const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
    const panelRefs = useRef<Array<HTMLDivElement | null>>([]);
    const openIndexRef = useRef<number | null>(null);

    useEffect(() => {
        openIndexRef.current = openIndex;
    }, [openIndex]);

    useEffect(() => {
        const cleanups: Array<() => void> = [];

        panelRefs.current.forEach((panel, index) => {
            if (!panel) return;
            if (openIndexRef.current !== index) {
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
    }, [items.length]);

    useEffect(() => {
        const prefersReduced =
            typeof window !== "undefined" &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        if (openIndex !== null) {
            panelRefs.current[openIndex]?.removeAttribute("hidden");
        }

        if (prefersReduced) {
            panelRefs.current.forEach((panel, index) => {
                if (panel && index !== openIndex) {
                    panel.setAttribute("hidden", "until-found");
                }
            });
            const id = requestAnimationFrame(() => setExpandedIndex(openIndex));
            return () => cancelAnimationFrame(id);
        }

        // Wait one frame after removing `hidden` so the grid transition animates 0fr -> 1fr.
        const rafId = requestAnimationFrame(() => {
            setExpandedIndex(openIndex);
        });
        return () => cancelAnimationFrame(rafId);
    }, [openIndex]);

    return (
        <div className="max-w-xl mx-auto rounded-[12px] border border-line bg-surface divide-y divide-line overflow-hidden">
            {items.map((faq, index) => {
                const isOpen = openIndex === index;
                const isExpanded = expandedIndex === index;
                const panelId = `faq-panel-${index}`;
                return (
                    <div key={faq.question}>
                        <h3 className="m-0">
                            <button
                                type="button"
                                onClick={() => setOpenIndex(isOpen ? null : index)}
                                aria-expanded={isOpen}
                                aria-controls={panelId}
                                className="w-full min-h-12 text-start px-4 sm:px-5 py-3.5 md:py-4 flex items-center justify-between gap-3 sm:gap-4 cursor-pointer hover:bg-surface-2/60 transition-colors focus-visible:outline-2 focus-visible:outline-brand focus-visible:-outline-offset-2"
                            >
                                <span className="text-small sm:text-body font-semibold text-ink flex-1 text-start">
                                    {faq.question}
                                </span>
                                <ChevronDown
                                    className={`size-4 shrink-0 transition-[transform,color] ${
                                        isExpanded
                                            ? "rotate-180 text-brand duration-300 ease-[cubic-bezier(0.2,0,0,1)]"
                                            : "text-ink-3 duration-200 ease-[cubic-bezier(0.3,0,1,1)]"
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
                            onTransitionEnd={(event) => {
                                if (
                                    event.target === event.currentTarget &&
                                    event.propertyName === "grid-template-rows" &&
                                    openIndexRef.current !== index
                                ) {
                                    event.currentTarget.setAttribute("hidden", "until-found");
                                }
                            }}
                            className={`grid transition-[grid-template-rows,opacity] ${
                                isExpanded
                                    ? "grid-rows-[1fr] opacity-100 duration-[320ms] ease-[cubic-bezier(0.2,0,0,1)]"
                                    : "grid-rows-[0fr] opacity-0 duration-[220ms] ease-[cubic-bezier(0.3,0,1,1)]"
                            }`}
                        >
                            <div className="overflow-hidden">
                                <div
                                    className={`px-4 sm:px-5 pb-4 transition-transform ${
                                        isExpanded
                                            ? "translate-y-0 duration-[320ms] ease-[cubic-bezier(0.2,0,0,1)]"
                                            : "-translate-y-1 duration-[220ms] ease-[cubic-bezier(0.3,0,1,1)]"
                                    }`}
                                >
                                    <p className="text-small leading-[1.8] text-ink-2 max-w-[60ch]">
                                        {faq.answer}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
