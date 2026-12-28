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
            <div className="bg-surface rounded-[14px] border border-line p-8 md:p-10 text-center space-y-6">
                <div className="size-16 bg-surface-2 text-brand rounded-full flex items-center justify-center mx-auto">
                    <Clock className="size-8" aria-hidden="true" />
                </div>
                <h2 className="text-h2 text-ink">النظام مغلق حالياً</h2>
                <div className="bg-surface-2 p-6 rounded-[10px] border border-line max-w-md mx-auto text-start text-small text-ink-2 space-y-2">
                    <p className="font-semibold text-ink mb-2">تعليمات العمل:</p>
                    <ul className="list-disc list-inside space-y-1.5">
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

    const tabs = [
        { id: "available" as const, label: "الطلبات المتاحة", count: availableDonations.length },
        { id: "my-orders" as const, label: "طلباتي", count: activeOrders.length },
        { id: "help" as const, label: "المساعدة", count: pendingHelpCount, isAlert: true },
    ];

    return (
        <div className="space-y-6">
            <FeedbackBanner feedback={feedback} onDismiss={dismissFeedback} />

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-line">
                <div
                    role="tablist"
                    aria-label="أقسام لوحة المتطوعين"
                    className="flex gap-4 sm:gap-6 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0"
                >
                    {tabs.map((tab) => {
                        const isActive = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                role="tab"
                                aria-selected={isActive}
                                onClick={() => setActiveTab(tab.id)}
                                className={`inline-flex items-center gap-2 min-h-11 pb-2.5 text-small sm:text-body border-b-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2 ${
                                    isActive
                                        ? "border-brand text-ink font-semibold"
                                        : "border-transparent text-ink-2 hover:text-ink"
                                }`}
                            >
                                {tab.id === "help" && (
                                    <HelpCircle className="size-4" aria-hidden="true" />
                                )}
                                <span>{tab.label}</span>
                                <span
                                    className={`inline-flex min-w-5 h-5 px-1.5 items-center justify-center rounded-full text-caption tabular-nums ${
                                        tab.isAlert && tab.count > 0
                                            ? "bg-danger text-brand-ink"
                                            : "bg-surface-2 text-ink-2"
                                    }`}
                                >
                                    {tab.count}
                                </span>
                            </button>
                        );
                    })}
                </div>

                <div className="pb-2">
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
