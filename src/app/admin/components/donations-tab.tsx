"use client";

import { Fragment, memo, useCallback, useMemo, useState } from "react";
import type { DonationStatus } from "@prisma/client";
import { Check, CheckCircle2, ChevronDown, Clock, Loader2, Lock, Package, X } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { STATUS_COLORS, STATUS_LABELS, ZONE_LABELS } from "@/lib/constants";
import {
    formatCairoDate,
    formatCairoTime,
    getCairoDateMidnightUTC,
    getDayDifferenceFromCairoMidnight,
} from "@/lib/egypt-time";
import { toWesternDigits } from "@/lib/utils";
import { MAX_LENGTHS } from "@/lib/validation-helpers";
import { updateDonation, type ActionResult } from "../actions";
import type { AdminDonationDTO, AdminVolunteer } from "../types";

interface DonationsTabProps {
    donations: AdminDonationDTO[];
    totalDonationsCount: number;
    volunteers: AdminVolunteer[];
    isBlocking: string | null;
    onBlockPhone: (phone: string) => void;
    onFeedback: (type: "success" | "error", text: string) => void;
}

function getScheduleLabel(date: Date, todayMidnightMs: number) {
    const dayDiff = getDayDifferenceFromCairoMidnight(new Date(date), todayMidnightMs);
    if (dayDiff === 0) return "اليوم";
    if (dayDiff === 1) return "غداً";
    return toWesternDigits(formatCairoDate(date));
}

export function DonationsTab({
    donations,
    totalDonationsCount,
    volunteers,
    isBlocking,
    onBlockPhone,
    onFeedback,
}: DonationsTabProps) {
    const [statusFilter, setStatusFilter] = useState("all");
    const [dateFilter, setDateFilter] = useState("today");
    const [expandedDonations, setExpandedDonations] = useState<Set<string>>(new Set());

    const todayMidnightMs = useMemo(() => getCairoDateMidnightUTC().getTime(), []);

    const volunteersById = useMemo(
        () => new Map(volunteers.map((v) => [v.id, v])),
        [volunteers]
    );

    const filteredDonations = useMemo(
        () =>
            donations.filter((donation) => {
                if (statusFilter !== "all" && donation.status !== statusFilter) {
                    return false;
                }
                if (dateFilter !== "all") {
                    const diff = getDayDifferenceFromCairoMidnight(
                        new Date(donation.scheduledDate),
                        todayMidnightMs
                    );
                    if (dateFilter === "today" && diff !== 0) return false;
                    if (dateFilter === "tomorrow" && diff !== 1) return false;
                }
                return true;
            }),
        [donations, statusFilter, dateFilter, todayMidnightMs]
    );

    const toggleExpanded = useCallback((id: string) => {
        setExpandedDonations((prev) => {
            const next = new Set(prev);
            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }
            return next;
        });
    }, []);

    return (
        <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 bg-surface rounded-[14px] border border-line p-4">
                <div className="flex items-center justify-between sm:justify-start gap-2.5">
                    <Label htmlFor="donations-status-filter" className="mb-0 text-small text-ink-2 shrink-0">
                        الحالة:
                    </Label>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger id="donations-status-filter" size="sm" className="flex-1 sm:flex-none w-full sm:w-40">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">الكل</SelectItem>
                            {Object.entries(STATUS_LABELS).map(([value, label]) => (
                                <SelectItem key={value} value={value}>
                                    {label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="flex items-center justify-between sm:justify-start gap-2.5">
                    <Label htmlFor="donations-date-filter" className="mb-0 text-small text-ink-2 shrink-0">
                        التاريخ:
                    </Label>
                    <Select value={dateFilter} onValueChange={setDateFilter}>
                        <SelectTrigger id="donations-date-filter" size="sm" className="flex-1 sm:flex-none w-full sm:w-36">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">الكل</SelectItem>
                            <SelectItem value="today">اليوم</SelectItem>
                            <SelectItem value="tomorrow">الغد</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-h3 text-ink tabular-nums">
                    التبرعات ({filteredDonations.length})
                </h2>
                {totalDonationsCount > donations.length && (
                    <span className="text-caption text-ink-3 tabular-nums">
                        عرض أحدث {donations.length} من أصل {totalDonationsCount} تبرع
                    </span>
                )}
            </div>

            {filteredDonations.length === 0 ? (
                <EmptyState
                    icon={<Package className="size-6" aria-hidden="true" />}
                    title="لا توجد تبرعات مطابقة للفلتر"
                />
            ) : (
                <>
                    {/* Desktop Table */}
                    <div className="hidden lg:block bg-surface rounded-[14px] border border-line overflow-x-auto">
                        <table className="w-full text-small text-start border-collapse">
                            <thead className="sticky top-0 bg-surface-2 border-b border-line text-ink-2">
                                <tr>
                                    <th className="py-3 px-4 font-semibold text-start">المتبرع</th>
                                    <th className="py-3 px-4 font-semibold text-start">المنطقة</th>
                                    <th className="py-3 px-4 font-semibold text-start">الوجبات</th>
                                    <th className="py-3 px-4 font-semibold text-start">الموعد</th>
                                    <th className="py-3 px-4 font-semibold text-start">الحالة</th>
                                    <th className="py-3 px-4 font-semibold text-end">إدارة</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-line">
                                {filteredDonations.map((donation) => {
                                    const isExpanded = expandedDonations.has(donation.id);
                                    const assignedVolunteer = donation.volunteerId
                                        ? volunteersById.get(donation.volunteerId)
                                        : undefined;
                                    return (
                                        <Fragment key={donation.id}>
                                            <tr className="hover:bg-surface-2/40 transition-colors">
                                                <td className="py-3 px-4">
                                                    <p className="font-semibold text-ink">
                                                        {donation.donorName}
                                                    </p>
                                                    <p className="text-caption text-ink-2 tabular-nums text-start">
                                                        <span dir="ltr" className="inline-block">
                                                            {donation.donorPhone}
                                                        </span>
                                                    </p>
                                                </td>
                                                <td className="py-3 px-4 text-ink-2">
                                                    {donation.zone ? ZONE_LABELS[donation.zone] : "غير محدد"}
                                                </td>
                                                <td className="py-3 px-4 font-semibold text-ink tabular-nums">
                                                    {donation.quantity} وجبة
                                                </td>
                                                <td className="py-3 px-4 text-ink-2 whitespace-nowrap tabular-nums">
                                                    {getScheduleLabel(donation.scheduledDate, todayMidnightMs)}
                                                </td>
                                                <td className="py-3 px-4">
                                                    <Badge className={STATUS_COLORS[donation.status]}>
                                                        {STATUS_LABELS[donation.status]}
                                                    </Badge>
                                                </td>
                                                <td className="py-3 px-4 text-end whitespace-nowrap">
                                                    <button
                                                        type="button"
                                                        aria-expanded={isExpanded}
                                                        onClick={() => toggleExpanded(donation.id)}
                                                        className="inline-flex items-center gap-1 text-small font-semibold text-brand hover:text-brand-strong cursor-pointer rounded-[4px] focus-visible:outline-2 focus-visible:outline-brand"
                                                    >
                                                        {isExpanded ? "إغلاق" : "إدارة"}
                                                        <ChevronDown
                                                            className={`size-4 transition-transform ${
                                                                isExpanded ? "rotate-180" : ""
                                                            }`}
                                                            aria-hidden="true"
                                                        />
                                                    </button>
                                                </td>
                                            </tr>
                                            {isExpanded && (
                                                <tr className="bg-surface-2/50">
                                                    <td colSpan={6} className="p-5">
                                                        <DonationDetailsPanel
                                                            donation={donation}
                                                            assignedVolunteer={assignedVolunteer}
                                                            isBlocking={isBlocking === donation.donorPhone}
                                                            onBlockPhone={onBlockPhone}
                                                            onFeedback={onFeedback}
                                                        />
                                                    </td>
                                                </tr>
                                            )}
                                        </Fragment>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile & Tablet Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:hidden gap-3">
                        {filteredDonations.map((donation) => {
                            const isExpanded = expandedDonations.has(donation.id);
                            const assignedVolunteer = donation.volunteerId
                                ? volunteersById.get(donation.volunteerId)
                                : undefined;
                            return (
                                <div
                                    key={donation.id}
                                    className="bg-surface rounded-[14px] border border-line overflow-hidden"
                                >
                                    <div className="p-4 space-y-3">
                                        <div className="flex items-start justify-between gap-2">
                                            <p className="text-body font-semibold text-ink">
                                                {donation.donorName}
                                            </p>
                                            <Badge className={STATUS_COLORS[donation.status]}>
                                                {STATUS_LABELS[donation.status]}
                                            </Badge>
                                        </div>

                                        <dl className="space-y-1.5 text-small">
                                            <div className="flex justify-between gap-3">
                                                <dt className="text-ink-2">الهاتف</dt>
                                                <dd dir="ltr" className="text-ink tabular-nums text-start">
                                                    {donation.donorPhone}
                                                </dd>
                                            </div>
                                            <div className="flex justify-between gap-3">
                                                <dt className="text-ink-2">المنطقة</dt>
                                                <dd className="text-ink text-end">
                                                    {donation.zone ? ZONE_LABELS[donation.zone] : "غير محدد"}
                                                </dd>
                                            </div>
                                            <div className="flex justify-between gap-3">
                                                <dt className="text-ink-2">الكمية</dt>
                                                <dd className="text-ink font-semibold tabular-nums">
                                                    {donation.quantity} وجبة
                                                </dd>
                                            </div>
                                            <div className="flex justify-between gap-3">
                                                <dt className="text-ink-2">الموعد</dt>
                                                <dd className="text-ink tabular-nums">
                                                    {getScheduleLabel(donation.scheduledDate, todayMidnightMs)}
                                                </dd>
                                            </div>
                                        </dl>

                                        <button
                                            type="button"
                                            aria-expanded={isExpanded}
                                            onClick={() => toggleExpanded(donation.id)}
                                            className="w-full pt-3 border-t border-line flex items-center justify-center gap-1.5 text-small font-semibold text-brand hover:text-brand-strong cursor-pointer"
                                        >
                                            {isExpanded ? "إغلاق التفاصيل" : "إدارة التبرع"}
                                            <ChevronDown
                                                className={`size-4 transition-transform ${
                                                    isExpanded ? "rotate-180" : ""
                                                }`}
                                                aria-hidden="true"
                                            />
                                        </button>
                                    </div>

                                    {isExpanded && (
                                        <div className="border-t border-line p-4 bg-surface-2/50">
                                            <DonationDetailsPanel
                                                donation={donation}
                                                assignedVolunteer={assignedVolunteer}
                                                isBlocking={isBlocking === donation.donorPhone}
                                                onBlockPhone={onBlockPhone}
                                                onFeedback={onFeedback}
                                            />
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </>
            )}
        </div>
    );
}

interface DonationDetailsPanelProps {
    donation: AdminDonationDTO;
    assignedVolunteer: AdminVolunteer | undefined;
    isBlocking: boolean;
    onBlockPhone: (phone: string) => void;
    onFeedback: (type: "success" | "error", text: string) => void;
}

const DonationDetailsPanel = memo(function DonationDetailsPanel({
    donation,
    assignedVolunteer,
    isBlocking,
    onBlockPhone,
    onFeedback,
}: DonationDetailsPanelProps) {
    const [isUpdating, setIsUpdating] = useState(false);
    const [statusDraft, setStatusDraft] = useState<DonationStatus | null>(null);
    const [volunteerIdDraft, setVolunteerIdDraft] = useState<string | null>(null);
    const [adminNotesDraft, setAdminNotesDraft] = useState<string | null>(null);

    const status = statusDraft ?? donation.status;
    const volunteerId = volunteerIdDraft ?? (donation.volunteerId || "none");
    const adminNotes = adminNotesDraft ?? (donation.adminNotes || "");

    const saveUpdate = async (
        nextStatus: DonationStatus,
        nextVolunteerId: string | null,
        successText: string
    ) => {
        setIsUpdating(true);
        try {
            const result: ActionResult = await updateDonation(donation.id, {
                status: nextStatus,
                volunteerId: nextVolunteerId,
                adminNotes: adminNotes || null,
            });
            if (result.success) {
                setStatusDraft(null);
                setVolunteerIdDraft(null);
                setAdminNotesDraft(null);
                onFeedback("success", successText);
            } else {
                onFeedback("error", result.error);
            }
        } catch {
            onFeedback("error", "حدث خطأ أثناء حفظ التغييرات");
        } finally {
            setIsUpdating(false);
        }
    };

    return (
        <div className="space-y-4">
            {donation.addressText && (
                <div className="p-3.5 rounded-[10px] bg-surface border border-line">
                    <p className="text-caption text-ink-3 mb-1">العنوان التفصيلي</p>
                    <p className="text-small text-ink">{donation.addressText}</p>
                </div>
            )}

            <div className="grid gap-4 md:grid-cols-3">
                <div>
                    <Label htmlFor={`status-${donation.id}`} className="text-small">
                        حالة التبرع
                    </Label>
                    <Select
                        value={status}
                        onValueChange={(v) => setStatusDraft(v as DonationStatus)}
                    >
                        <SelectTrigger id={`status-${donation.id}`} className="w-full">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {Object.entries(STATUS_LABELS).map(([value, label]) => (
                                <SelectItem key={value} value={value}>
                                    {label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div>
                    <p className="mb-2 text-small font-semibold text-ink">تعيين متطوع</p>
                    {donation.status === "COMPLETED" ? (
                        <div className="bg-success/10 border border-success/25 rounded-[10px] px-3 flex items-center gap-2 h-12 text-success text-small">
                            <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
                            <span>
                                {donation.deliveredByName
                                    ? `وصّل بواسطة: ${donation.deliveredByName}`
                                    : "تم التوصيل"}
                            </span>
                        </div>
                    ) : donation.status === "CANCELLED" ? (
                        <div className="bg-danger/10 border border-danger/25 rounded-[10px] px-3 flex items-center gap-2 h-12 text-danger text-small">
                            <X className="size-4 shrink-0" aria-hidden="true" />
                            <span>الطلب ملغي</span>
                        </div>
                    ) : donation.deliveryMethod === "SELF_DELIVERY" &&
                      donation.status !== "OUT_FOR_DELIVERY" ? (
                        <div className="bg-surface border border-line rounded-[10px] px-3 flex items-center gap-2 h-12 text-ink-2 text-small">
                            <Check className="size-4 shrink-0" aria-hidden="true" />
                            <span>توصيل شخصي</span>
                        </div>
                    ) : donation.volunteerId ? (
                        <div className="space-y-2">
                            <div className="bg-surface border border-line rounded-[10px] px-3 py-2 flex items-center justify-between gap-2">
                                <div className="min-w-0">
                                    <p className="font-semibold text-ink text-small truncate">
                                        {assignedVolunteer?.name || "متطوع غير معرف"}
                                    </p>
                                    {assignedVolunteer?.phone && (
                                        <a
                                            href={`tel:${assignedVolunteer.phone}`}
                                            className="text-caption text-ink-2 hover:text-brand tabular-nums inline-block text-start"
                                            dir="ltr"
                                        >
                                            {assignedVolunteer.phone}
                                        </a>
                                    )}
                                </div>
                                <Badge variant="default" size="sm">
                                    <Lock className="size-3" aria-hidden="true" />
                                    مُسند
                                </Badge>
                            </div>
                            <Button
                                type="button"
                                onClick={() =>
                                    saveUpdate("PENDING", null, "تم إلغاء تعيين المتطوع")
                                }
                                variant="destructive"
                                size="sm"
                                disabled={isUpdating}
                                className="w-full"
                            >
                                {isUpdating ? (
                                    <Loader2 className="animate-spin size-4" aria-hidden="true" />
                                ) : (
                                    <X className="size-4" aria-hidden="true" />
                                )}
                                {isUpdating ? "جاري الإلغاء..." : "إلغاء تعيين المتطوع"}
                            </Button>
                        </div>
                    ) : (
                        <div className="bg-surface border border-line rounded-[10px] px-3 flex items-center gap-2 h-12 text-ink-2 text-small">
                            <Clock className="size-4 shrink-0" aria-hidden="true" />
                            <span>في انتظار متطوع</span>
                        </div>
                    )}
                </div>

                <div>
                    <Label htmlFor={`notes-${donation.id}`} className="text-small">
                        ملاحظات الإدارة
                    </Label>
                    <Input
                        id={`notes-${donation.id}`}
                        value={adminNotes}
                        maxLength={MAX_LENGTHS.adminNotes}
                        onChange={(e) => setAdminNotesDraft(e.target.value)}
                        placeholder="أضف ملاحظات داخلية..."
                    />
                </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-line">
                <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 sm:gap-3">
                    <Button
                        size="default"
                        onClick={() =>
                            saveUpdate(
                                status,
                                volunteerId === "none" ? null : volunteerId,
                                "تم حفظ تغييرات التبرع"
                            )
                        }
                        disabled={isUpdating}
                        className="w-full sm:w-auto"
                    >
                        {isUpdating ? (
                            <>
                                <Loader2 className="animate-spin size-4" aria-hidden="true" />
                                جاري الحفظ...
                            </>
                        ) : (
                            "حفظ التغييرات"
                        )}
                    </Button>
                    <button
                        type="button"
                        onClick={() => onBlockPhone(donation.donorPhone)}
                        disabled={isBlocking}
                        className="min-h-10 text-small font-semibold text-danger hover:underline cursor-pointer disabled:opacity-45"
                    >
                        {isBlocking ? "جاري الحظر..." : "حظر المتبرع"}
                    </button>
                </div>

                <span className="text-caption text-ink-2 tabular-nums" dir="ltr">
                    {toWesternDigits(formatCairoDate(donation.createdAt))} ·{" "}
                    {toWesternDigits(formatCairoTime(donation.createdAt))}
                </span>
            </div>
        </div>
    );
});
