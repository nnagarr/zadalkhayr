"use client";

import { useCallback, useMemo, useState } from "react";
import type { Zone } from "@prisma/client";
import { Clock, HelpCircle } from "lucide-react";
import { FeedbackBanner, type FeedbackMessage } from "@/components/feedback-banner";
import { RefreshControls } from "@/components/refresh-controls";
import { AvailableDonationsTab } from "./components/available-donations-tab";
import { HelpRequestsTab } from "./components/help-requests-tab";
import { MyOrdersTab } from "./components/my-orders-tab";
import type {
    AvailableDonation,
    DonationWithBeneficiary,
    HelpRequestWithRelations,
    RunVolunteerAction,
} from "./types";

interface VolunteerDashboardProps {
    activeOrders: DonationWithBeneficiary[];
    availableDonations: AvailableDonation[];
    volunteerZone: Zone | null;
    volunteerId: string;
    helpRequests: HelpRequestWithRelations[];
    isSystemOpen: boolean;
}

export function VolunteerDashboardClient({
    activeOrders,
    availableDonations,
    volunteerZone,
    volunteerId,
    helpRequests,
    isSystemOpen,
}: VolunteerDashboardProps) {
    const [loadingAction, setLoadingAction] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<"available" | "my-orders" | "help">("available");
    const [feedback, setFeedback] = useState<FeedbackMessage | null>(null);

    const dismissFeedback = useCallback(() => setFeedback(null), []);
    const showValidationError = useCallback((text: string) => {
        setFeedback({ type: "error", text });
    }, []);

    const runAction: RunVolunteerAction = async (
        actionKey,
        fn,
        successMessage,
        onSuccess
    ) => {
        setLoadingAction(actionKey);
        setFeedback(null);
        try {
            const result = await fn();
            if (result.success) {
                if (successMessage) {
                    setFeedback({ type: "success", text: successMessage });
                }
                onSuccess?.();
            } else if (result.error) {
                setFeedback({ type: "error", text: result.error });
            }
        } catch {
            setFeedback({ type: "error", text: "حدث خطأ غير متوقع، يرجى المحاولة مرة أخرى" });
        } finally {
            setLoadingAction(null);
        }
    };

    const { myHelpRequest, otherHelpRequests, pendingHelpCount } = useMemo(() => {
        let mine: HelpRequestWithRelations | null = null;
        const others: HelpRequestWithRelations[] = [];
        let pendingCount = 0;

        for (const req of helpRequests) {
            if (req.requesterId === volunteerId) {
                if (!mine) mine = req;
            } else {
                others.push(req);
                if (req.status === "PENDING") pendingCount++;
            }
        }

        return {
            myHelpRequest: mine,
            otherHelpRequests: others,
            pendingHelpCount: pendingCount,
        };
    }, [helpRequests, volunteerId]);

    if (!isSystemOpen) {
        return (
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center space-y-6">
                <div className="w-24 h-24 bg-amber-500/10 rounded-full flex items-center justify-center mb-4">
                    <Clock className="w-12 h-12 text-amber-500" />
                </div>
                <h2 className="text-3xl font-bold text-white">النظام مغلق حالياً</h2>
                <div className="bg-white/5 p-6 rounded-2xl border border-white/10 max-w-md w-full text-right text-sm text-white/80 space-y-2">
                    <p className="font-bold text-amber-400 mb-2">تعليمات العمل:</p>
                    <ul className="list-disc list-inside space-y-1">
                        <li>يمكنك اختيار حتى 5 طلبات في وقت واحد.</li>
                        <li>الأولوية للطلبات في منطقتك السكنية.</li>
                        <li>
                            يجب تحديث حالة الطلب أولاً بأول (استلام من المتبرع ← في الطريق ← تم
                            التوصيل).
                        </li>
                        <li>التزم بالمواعيد المحددة لضمان وصول الطعام طازجاً.</li>
                    </ul>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <FeedbackBanner feedback={feedback} onDismiss={dismissFeedback} />

            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div
                    role="tablist"
                    aria-label="أقسام لوحة المتطوعين"
                    className="flex gap-1 p-1.5 bg-white/5 rounded-2xl border border-white/10 w-full md:w-fit shrink-0"
                >
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === "available"}
                        onClick={() => setActiveTab("available")}
                        className={`flex-1 md:flex-none px-4 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring whitespace-nowrap ${
                            activeTab === "available"
                                ? "bg-teal-500 text-white shadow-lg shadow-teal-500/20 border-b-2 border-white/60"
                                : "text-white/65 hover:text-white hover:bg-white/5"
                        }`}
                    >
                        الطلبات المتاحة ({availableDonations.length})
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === "my-orders"}
                        onClick={() => setActiveTab("my-orders")}
                        className={`flex-1 md:flex-none px-4 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring whitespace-nowrap ${
                            activeTab === "my-orders"
                                ? "bg-teal-500 text-white shadow-lg shadow-teal-500/20 border-b-2 border-white/60"
                                : "text-white/65 hover:text-white hover:bg-white/5"
                        }`}
                    >
                        طلباتي ({activeOrders.length})
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === "help"}
                        onClick={() => setActiveTab("help")}
                        className={`flex-1 md:flex-none px-4 py-2.5 rounded-xl text-sm font-medium transition-all relative cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring whitespace-nowrap ${
                            activeTab === "help"
                                ? "bg-amber-500 text-slate-950 font-bold shadow-lg shadow-amber-500/20 border-b-2 border-slate-950/30"
                                : "text-white/65 hover:text-white hover:bg-white/5"
                        }`}
                    >
                        <span className="flex items-center justify-center gap-1.5">
                            <HelpCircle className="w-4 h-4" aria-hidden="true" />
                            المساعدة
                        </span>
                        {pendingHelpCount > 0 && (
                            <span className="absolute -top-1 -end-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center animate-pulse">
                                {pendingHelpCount}
                            </span>
                        )}
                    </button>
                </div>

                <div className="md:w-auto">
                    <RefreshControls />
                </div>
            </div>

            {activeTab === "available" && (
                <AvailableDonationsTab
                    donations={availableDonations}
                    volunteerZone={volunteerZone}
                    loadingAction={loadingAction}
                    runAction={runAction}
                    onClaimed={() => setActiveTab("my-orders")}
                />
            )}

            {activeTab === "my-orders" && (
                <MyOrdersTab
                    activeOrders={activeOrders}
                    loadingAction={loadingAction}
                    runAction={runAction}
                />
            )}

            {activeTab === "help" && (
                <HelpRequestsTab
                    volunteerId={volunteerId}
                    myHelpRequest={myHelpRequest}
                    otherHelpRequests={otherHelpRequests}
                    loadingAction={loadingAction}
                    runAction={runAction}
                    onValidationError={showValidationError}
                />
            )}
        </div>
    );
}
