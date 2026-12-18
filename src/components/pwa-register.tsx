"use client";

import { useEffect, useState } from "react";
import { RefreshCw, Smartphone, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_DURATION_MS = 3 * 24 * 60 * 60 * 1000;

function safeGetStorage(key: string): string | null {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
}

function safeSetStorage(key: string, value: string): void {
    try {
        localStorage.setItem(key, value);
    } catch {
        // Ignore storage errors in restricted/private browsing contexts.
    }
}

export function PWARegister() {
    const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
    const [showInstallBanner, setShowInstallBanner] = useState(false);
    const [showUpdateBanner, setShowUpdateBanner] = useState(false);
    const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);

    useEffect(() => {
        const visitCount = Number.parseInt(safeGetStorage("pwa-visit-count") || "0", 10) + 1;
        safeSetStorage("pwa-visit-count", String(visitCount));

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
                                setShowUpdateBanner(true);
                            }
                        });
                    });

                    if (registration.waiting) {
                        setWaitingWorker(registration.waiting);
                        setShowUpdateBanner(true);
                    }
                })
                .catch((error) => {
                    console.error("Service Worker registration failed:", error);
                });

            navigator.serviceWorker.addEventListener("controllerchange", handleControllerChange);
        }

        const isStandalone = window.matchMedia("(display-mode: standalone)").matches;
        const dismissedAt = Number.parseInt(safeGetStorage("pwa-banner-dismissed") || "0", 10);
        const isRecentlyDismissed =
            dismissedAt > 0 && Date.now() - dismissedAt < DISMISS_DURATION_MS;

        const handleBeforeInstallPrompt = (e: Event) => {
            e.preventDefault();
            setDeferredPrompt(e as BeforeInstallPromptEvent);

            if (!isStandalone && !isRecentlyDismissed && visitCount >= 2) {
                setShowInstallBanner(true);
            }
        };

        const handleAppInstalled = () => {
            setShowInstallBanner(false);
            setDeferredPrompt(null);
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
        if (!deferredPrompt) return;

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
            setShowInstallBanner(false);
        }
    };

    const handleDismissInstall = () => {
        setShowInstallBanner(false);
        safeSetStorage("pwa-banner-dismissed", String(Date.now()));
    };

    const handleUpdate = () => {
        if (waitingWorker) {
            waitingWorker.postMessage({ type: "SKIP_WAITING" });
        }
        setShowUpdateBanner(false);
    };

    return (
        <>
            {showUpdateBanner && (
                <div className="fixed top-20 left-4 right-4 md:left-auto md:right-4 md:w-96 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-2xl shadow-2xl p-4 z-50">
                    <div className="flex items-start gap-3">
                        <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center shrink-0">
                            <RefreshCw className="w-6 h-6" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="font-bold text-lg mb-1">تحديث متاح</p>
                            <p className="text-sm text-white/90 mb-3">
                                يتوفر إصدار جديد من التطبيق. قم بالتحديث للحصول على أحدث الميزات.
                            </p>
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={handleUpdate}
                                    className="px-4 py-2 bg-white text-blue-700 rounded-lg font-semibold text-sm hover:bg-white/90 transition-colors"
                                >
                                    تحديث الآن
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowUpdateBanner(false)}
                                    className="px-4 py-2 bg-white/20 rounded-lg font-medium text-sm hover:bg-white/30 transition-colors"
                                >
                                    لاحقاً
                                </button>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => setShowUpdateBanner(false)}
                            className="p-1 hover:bg-white/20 rounded-lg transition-colors"
                            aria-label="إغلاق"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            )}

            {showInstallBanner && (
                <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-2xl shadow-2xl p-4 z-50">
                    <div className="flex items-start gap-3">
                        <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center shrink-0">
                            <Smartphone className="w-6 h-6" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="font-bold text-lg mb-1">تثبيت التطبيق</p>
                            <p className="text-sm text-white/90 mb-3">
                                أضف زاد الخير إلى شاشتك الرئيسية للوصول السريع!
                            </p>
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={handleInstallClick}
                                    className="px-4 py-2 bg-white text-emerald-700 rounded-lg font-semibold text-sm hover:bg-white/90 transition-colors"
                                >
                                    تثبيت الآن
                                </button>
                                <button
                                    type="button"
                                    onClick={handleDismissInstall}
                                    className="px-4 py-2 bg-white/20 rounded-lg font-medium text-sm hover:bg-white/30 transition-colors"
                                >
                                    لاحقاً
                                </button>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={handleDismissInstall}
                            className="p-1 hover:bg-white/20 rounded-lg transition-colors"
                            aria-label="إغلاق"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}
