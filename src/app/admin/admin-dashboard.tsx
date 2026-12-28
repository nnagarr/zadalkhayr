"use client";

import { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import {
    Ban,
    CheckCircle2,
    Clock,
    Package,
    Users,
} from "lucide-react";
import { FeedbackBanner, type FeedbackMessage } from "@/components/feedback-banner";
import { PageShell } from "@/components/page-shell";
import { RefreshControls } from "@/components/refresh-controls";
import { StatCard } from "@/components/stat-card";
import { Badge } from "@/components/ui/badge";
import { blockPhone, toggleVolunteerDashboard } from "./actions";
import { DonationsTab } from "./components/donations-tab";
import type {
    AdminDonationDTO,
    AdminStats,
    AdminUserData,
    AdminVolunteer,
    PendingVolunteer,
} from "./types";

const UsersTab = dynamic(() =>
    import("./components/users-tab").then((mod) => mod.UsersTab)
);
const VolunteersTab = dynamic(() =>
    import("./components/volunteers-tab").then((mod) => mod.VolunteersTab)
);
const BeneficiariesTab = dynamic(() =>
    import("./components/beneficiaries-tab").then((mod) => mod.BeneficiariesTab)
);

type AdminTab = "donations" | "volunteers" | "users" | "beneficiaries";

interface AdminDashboardProps {
    userName: string;
    stats: AdminStats;
    donations: AdminDonationDTO[];
    blockedPhonesCount: number;
    volunteers: AdminVolunteer[];
    pendingVolunteers: PendingVolunteer[];
    allUsers: AdminUserData[];
    systemSettings: {
        volunteerDashOpen: boolean;
        updatedAt: Date;
        updatedBy: string | null;
    };
}

export function AdminDashboard({
    userName,
    stats,
    donations,
    blockedPhonesCount,
    volunteers,
    pendingVolunteers,
    allUsers,
    systemSettings,
}: AdminDashboardProps) {
    const [activeTab, setActiveTab] = useState<AdminTab>("donations");
    const [isBlocking, setIsBlocking] = useState<string | null>(null);
    const [isVolunteerDashOpen, setIsVolunteerDashOpen] = useState(
        systemSettings.volunteerDashOpen
    );
    const [isTogglingSystem, setIsTogglingSystem] = useState(false);
    const [feedback, setFeedback] = useState<FeedbackMessage | null>(null);

    const dismissFeedback = useCallback(() => setFeedback(null), []);
    const showFeedback = useCallback((type: "success" | "error", text: string) => {
        setFeedback({ type, text });
    }, []);

    const handleBlock = useCallback(
        async (phone: string) => {
            setIsBlocking(phone);
            try {
                const result = await blockPhone(phone);
                if (result.success) {
                    showFeedback("success", "تم حظر الرقم بنجاح");
                } else {
                    showFeedback("error", result.error);
                }
            } catch {
                showFeedback("error", "حدث خطأ أثناء حظر الرقم");
            } finally {
                setIsBlocking(null);
            }
        },
        [showFeedback]
    );

    const handleToggleSystem = async () => {
        const nextValue = !isVolunteerDashOpen;
        setIsTogglingSystem(true);
        try {
            const result = await toggleVolunteerDashboard(nextValue);
            if (result.success) {
                setIsVolunteerDashOpen(nextValue);
                showFeedback(
                    "success",
                    nextValue ? "تم فتح لوحة المتطوعين" : "تم إغلاق لوحة المتطوعين"
                );
            } else {
                showFeedback("error", result.error);
            }
        } catch {
            showFeedback("error", "حدث خطأ أثناء تغيير حالة النظام");
        } finally {
            setIsTogglingSystem(false);
        }
    };

    const statCards = [
        {
            label: "إجمالي التبرعات",
            value: stats.donationsCount,
            valueClass: "text-ink",
            icon: Package,
        },
        {
            label: "قيد الانتظار",
            value: stats.pendingDonations,
            valueClass: "text-brand-strong",
            icon: Clock,
        },
        {
            label: "تبرعات اليوم",
            value: stats.todayDonations,
            valueClass: "text-success",
            icon: CheckCircle2,
        },
        {
            label: "طلبات التطوع",
            value: stats.pendingVolunteersCount,
            valueClass: "text-ink",
            icon: Users,
        },
        {
            label: "مستخدمون محظورون",
            value: blockedPhonesCount,
            valueClass: "text-danger",
            icon: Ban,
            spanClass: "col-span-2 lg:col-span-1",
        },
    ];

    const tabs: {
        id: AdminTab;
        label: string;
        count?: number;
    }[] = [
        { id: "donations", label: "التبرعات", count: stats.donationsCount },
        { id: "volunteers", label: "طلبات التطوع", count: pendingVolunteers.length },
        { id: "users", label: "المستخدمين", count: stats.usersCount },
        { id: "beneficiaries", label: "المستفيدين" },
    ];

    return (
        <PageShell containerClassName="py-8 md:py-12">
            {/* Header */}
            <div className="bg-surface rounded-[14px] border border-line p-5 md:p-6 mb-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <h1 className="text-h2 text-ink">لوحة التحكم</h1>
                        <p className="text-body text-ink-2 mt-1">
                            أهلاً بك <span className="text-ink font-semibold">{userName}</span>
                        </p>
                    </div>
                    <Badge variant="amber" className="self-start sm:self-auto">
                        مدير النظام
                    </Badge>
                </div>

                {/* System Toggle Control */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-5 pt-5 border-t border-line">
                    <div className="flex items-center justify-between sm:justify-start gap-4 w-full sm:w-auto">
                        <label
                            htmlFor="volunteer-dash-switch"
                            className="text-small font-semibold text-ink cursor-pointer"
                        >
                            لوحة المتطوعين
                        </label>
                        <div className="flex items-center gap-3">
                            <button
                                id="volunteer-dash-switch"
                                type="button"
                                role="switch"
                                aria-checked={isVolunteerDashOpen}
                                onClick={handleToggleSystem}
                                disabled={isTogglingSystem}
                                dir="ltr"
                                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border border-transparent transition-colors focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2 disabled:opacity-45 ${
                                    isVolunteerDashOpen ? "bg-success" : "bg-ink-3"
                                }`}
                            >
                                <span
                                    className={`pointer-events-none inline-block size-5 transform rounded-full bg-surface transition-transform ${
                                        isVolunteerDashOpen ? "translate-x-6" : "translate-x-1"
                                    }`}
                                />
                            </button>
                            <span
                                className={`text-small font-semibold min-w-12 ${
                                    isVolunteerDashOpen ? "text-success" : "text-ink-2"
                                }`}
                            >
                                {isTogglingSystem
                                    ? "جاري..."
                                    : isVolunteerDashOpen
                                      ? "مفتوحة"
                                      : "مغلقة"}
                            </span>
                        </div>
                    </div>
                    {systemSettings.updatedBy && (
                        <span className="text-caption text-ink-3">
                            آخر تحديث: {systemSettings.updatedBy}
                        </span>
                    )}
                </div>

                {/* Refresh Controls */}
                <div className="mt-4 pt-4 border-t border-line">
                    <RefreshControls showIntervalLabel />
                </div>
            </div>

            <FeedbackBanner feedback={feedback} onDismiss={dismissFeedback} />

            {/* Stats Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 md:gap-4 mb-6">
                {statCards.map((card) => (
                    <StatCard
                        key={card.label}
                        label={card.label}
                        value={card.value}
                        icon={card.icon}
                        valueClass={card.valueClass}
                        className={card.spanClass}
                    />
                ))}
            </div>

            {/* Underline Tabs */}
            <div
                role="tablist"
                aria-label="أقسام لوحة التحكم"
                className="flex gap-4 sm:gap-6 overflow-x-auto border-b border-line mb-6 -mx-4 px-4 sm:mx-0 sm:px-0"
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
                            <span>{tab.label}</span>
                            {tab.count !== undefined && (
                                <span className="inline-flex min-w-5 h-5 px-1.5 items-center justify-center rounded-full bg-surface-2 text-ink-2 text-caption tabular-nums">
                                    {tab.count}
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>

            {activeTab === "donations" && (
                <DonationsTab
                    donations={donations}
                    totalDonationsCount={stats.donationsCount}
                    volunteers={volunteers}
                    isBlocking={isBlocking}
                    onBlockPhone={handleBlock}
                    onFeedback={showFeedback}
                />
            )}

            {activeTab === "users" && (
                <UsersTab users={allUsers} onFeedback={showFeedback} />
            )}

            {activeTab === "volunteers" && (
                <VolunteersTab
                    pendingVolunteers={pendingVolunteers}
                    onFeedback={showFeedback}
                />
            )}

            {activeTab === "beneficiaries" && <BeneficiariesTab />}
        </PageShell>
    );
}
