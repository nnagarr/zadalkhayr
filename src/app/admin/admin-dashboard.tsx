"use client";

import { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import {
    Ban,
    CheckCircle2,
    Clock,
    Heart,
    Package,
    ShieldCheck,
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
            valueClass: "text-white",
            icon: Package,
            iconClass: "bg-blue-500/20 text-blue-400",
        },
        {
            label: "قيد الانتظار",
            value: stats.pendingDonations,
            valueClass: "text-yellow-400",
            icon: Clock,
            iconClass: "bg-yellow-500/20 text-yellow-400",
        },
        {
            label: "تبرعات اليوم",
            value: stats.todayDonations,
            valueClass: "text-green-400",
            icon: CheckCircle2,
            iconClass: "bg-green-500/20 text-green-400",
        },
        {
            label: "طلبات التطوع",
            value: stats.pendingVolunteersCount,
            valueClass: "text-teal-400",
            icon: Users,
            iconClass: "bg-teal-500/20 text-teal-400",
        },
        {
            label: "مستخدمون محظورون",
            value: blockedPhonesCount,
            valueClass: "text-red-400",
            icon: Ban,
            iconClass: "bg-red-500/20 text-red-400",
            spanClass: "col-span-2 md:col-span-1",
        },
    ];

    const tabs: {
        id: AdminTab;
        desktopLabel: string;
        mobileLabel: string;
        icon: React.ComponentType<{ className?: string }>;
        activeClass: string;
    }[] = [
        {
            id: "donations",
            desktopLabel: `التبرعات (${stats.donationsCount})`,
            mobileLabel: "التبرعات",
            icon: Package,
            activeClass: "bg-amber-500 text-slate-950 font-bold shadow-lg shadow-amber-500/20 border-b-2 border-slate-950/30",
        },
        {
            id: "volunteers",
            desktopLabel: `طلبات التطوع (${pendingVolunteers.length})`,
            mobileLabel: "التطوع",
            icon: CheckCircle2,
            activeClass: "bg-amber-500 text-slate-950 font-bold shadow-lg shadow-amber-500/20 border-b-2 border-slate-950/30",
        },
        {
            id: "users",
            desktopLabel: `المستخدمين (${stats.usersCount})`,
            mobileLabel: "المستخدمين",
            icon: Users,
            activeClass: "bg-amber-500 text-slate-950 font-bold shadow-lg shadow-amber-500/20 border-b-2 border-slate-950/30",
        },
        {
            id: "beneficiaries",
            desktopLabel: "المستفيدين",
            mobileLabel: "المستفيدين",
            icon: Heart,
            activeClass: "bg-pink-600 text-white font-bold shadow-lg shadow-pink-500/20 border-b-2 border-white/60",
        },
    ];

    return (
        <PageShell glow="amber" containerClassName="py-6 md:py-8 pb-24 md:pb-8">
            {/* Header */}
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl md:rounded-3xl border border-white/10 p-4 md:p-6 mb-4 md:mb-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="flex items-center gap-3 md:gap-4">
                        <div className="w-12 h-12 md:w-14 md:h-14 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl md:rounded-2xl flex items-center justify-center shadow-lg shadow-amber-500/20 shrink-0">
                            <ShieldCheck className="w-6 h-6 md:w-7 md:h-7 text-white" aria-hidden="true" />
                        </div>
                        <div>
                            <h1 className="text-xl md:text-2xl font-bold text-white">
                                لوحة التحكم
                            </h1>
                            <p className="text-sm md:text-base text-white/60">
                                أهلاً بك{" "}
                                <span className="text-amber-400 font-medium">{userName}</span>
                            </p>
                        </div>
                    </div>
                    <Badge variant="amber" size="lg" className="self-start md:self-auto">
                        <span className="w-2 h-2 bg-amber-400 rounded-full animate-pulse" aria-hidden="true" />
                        مدير النظام
                    </Badge>
                </div>

                {/* System Toggle Control */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mt-4 pt-4 border-t border-white/10">
                    <div className="flex items-center gap-4">
                        <span className="text-sm text-white/75">لوحة المتطوعين:</span>
                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                role="switch"
                                aria-checked={isVolunteerDashOpen}
                                aria-label="تبديل حالة لوحة المتطوعين"
                                onClick={handleToggleSystem}
                                disabled={isTogglingSystem}
                                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60 ${
                                    isVolunteerDashOpen ? "bg-green-500" : "bg-red-500"
                                }`}
                                dir="ltr"
                            >
                                <span
                                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg transition duration-200 ease-in-out ${
                                        isVolunteerDashOpen
                                            ? "translate-x-5"
                                            : "translate-x-0.5"
                                    }`}
                                />
                            </button>
                            <span
                                className={`text-sm font-semibold ${
                                    isVolunteerDashOpen ? "text-green-400" : "text-red-400"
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
                        <span className="text-xs text-white/55">
                            آخر تحديث: {systemSettings.updatedBy}
                        </span>
                    )}
                </div>

                {/* Refresh Controls */}
                <div className="mt-4 pt-4 border-t border-white/10">
                    <RefreshControls showIntervalLabel />
                </div>
            </div>

            <FeedbackBanner feedback={feedback} onDismiss={dismissFeedback} />

            {/* Stats Cards */}
            <div className="grid grid-cols-2 gap-3 md:grid-cols-5 md:gap-4 mb-4 md:mb-6">
                {statCards.map((card) => (
                    <StatCard
                        key={card.label}
                        label={card.label}
                        value={card.value}
                        icon={card.icon}
                        iconClass={card.iconClass}
                        valueClass={card.valueClass}
                        className={card.spanClass}
                    />
                ))}
            </div>

            {/* Desktop Tabs */}
            <div
                role="tablist"
                aria-label="أقسام لوحة التحكم"
                className="hidden md:flex gap-2 mb-6 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-1.5"
            >
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={activeTab === tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex-1 py-2.5 px-4 text-center rounded-xl text-sm transition-all font-medium cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                            activeTab === tab.id
                                ? tab.activeClass
                                : "text-white/65 hover:text-white hover:bg-white/5"
                        }`}
                    >
                        {tab.desktopLabel}
                    </button>
                ))}
            </div>

            {/* Mobile Bottom Navigation */}
            <nav
                aria-label="أقسام لوحة التحكم للجوال"
                className="fixed md:hidden bottom-0 inset-x-0 bg-slate-900/95 backdrop-blur-md border-t border-white/10 px-2 py-2 z-50"
            >
                <div className="flex gap-1">
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                aria-pressed={isActive}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex-1 flex flex-col items-center gap-1 py-2 px-1 rounded-xl transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                    isActive ? tab.activeClass : "text-white/65"
                                }`}
                            >
                                <Icon className="w-5 h-5" aria-hidden="true" />
                                <span className="text-[11px] font-medium">
                                    {tab.mobileLabel}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </nav>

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
