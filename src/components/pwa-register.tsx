"use client";

import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function PWARegister() {
    const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
    const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);
    const [showInstallHint, setShowInstallHint] = useState(false);

    useEffect(() => {
        let shouldReloadOnControllerChange = Boolean(navigator.serviceWorker?.controller);
        const handleControllerChange = () => {
            if (shouldReloadOnControllerChange) {
                window.location.reload();
            } else {
                shouldReloadOnControllerChange = true;
            }
        };

        if ("serviceWorker" in navigator) {
            navigator.serviceWorker
                .register("/sw.js")
                .then((registration) => {
                    registration.addEventListener("updatefound", () => {
                        const newWorker = registration.installing;
                        if (!newWorker) return;

                        newWorker.addEventListener("statechange", () => {
                            if (
                                newWorker.state === "installed" &&
                                navigator.serviceWorker.controller
                            ) {
                                setWaitingWorker(newWorker);
                            }
                        });
                    });

                    if (registration.waiting) {
                        setWaitingWorker(registration.waiting);
                    }
                })
                .catch((error) => {
                    console.error("Service Worker registration failed:", error);
                });

            navigator.serviceWorker.addEventListener("controllerchange", handleControllerChange);
        }

        const handleBeforeInstallPrompt = (e: Event) => {
            e.preventDefault();
            setDeferredPrompt(e as BeforeInstallPromptEvent);
        };

        const handleAppInstalled = () => {
            setDeferredPrompt(null);
            setShowInstallHint(false);
        };

        window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
        window.addEventListener("appinstalled", handleAppInstalled);

        return () => {
            window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
            window.removeEventListener("appinstalled", handleAppInstalled);
            if ("serviceWorker" in navigator) {
                navigator.serviceWorker.removeEventListener(
                    "controllerchange",
                    handleControllerChange
                );
            }
        };
    }, []);

    const handleInstallClick = async () => {
        if (deferredPrompt) {
            try {
                if ("serviceWorker" in navigator) {
                    await navigator.serviceWorker.ready;
                }
                await deferredPrompt.prompt();
                await deferredPrompt.userChoice;
            } catch (err) {
                console.error("Error during PWA install prompt", err);
            } finally {
                setDeferredPrompt(null);
            }
            return;
        }
        setShowInstallHint((prev) => !prev);
    };

    const handleUpdate = () => {
        if (waitingWorker) {
            waitingWorker.postMessage({ type: "SKIP_WAITING" });
        }
        setWaitingWorker(null);
    };

    return (
        <div className="flex flex-col items-start sm:items-end gap-1.5">
            {waitingWorker && (
                <div className="flex items-center gap-2 text-small text-ink">
                    <span>فيه نسخة جديدة،</span>
                    <button
                        type="button"
                        onClick={handleUpdate}
                        className="min-h-10 inline-flex items-center font-semibold text-brand underline underline-offset-4 hover:text-brand-strong cursor-pointer focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2 rounded-[4px]"
                    >
                        حدّث
                    </button>
                </div>
            )}
            <button
                type="button"
                onClick={handleInstallClick}
                className="min-h-10 inline-flex items-center text-small text-ink-2 hover:text-ink underline-offset-4 hover:underline cursor-pointer focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2 rounded-[4px]"
            >
                أضف زاد الخير على شاشتك الرئيسية
            </button>
            {showInstallHint && (
                <p className="text-caption text-ink-2">
                    من قائمة المتصفح، اختر &laquo;إضافة إلى الشاشة الرئيسية&raquo;.
                </p>
            )}
        </div>
    );
}
