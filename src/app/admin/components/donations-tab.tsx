"use client";

import { memo, useCallback, useMemo, useState } from "react";
import type { DonationStatus } from "@prisma/client";
import { Check, CheckCircle2, Clock, Loader2, Lock, Package, X } from "lucide-react";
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
    return formatCairoDate(date);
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
        <>
            <div className="flex gap-4 flex-wrap bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-4 mb-4">
                <div className="flex items-center gap-2">
                    <Label htmlFor="donations-status-filter" className="text-white/75">
                        الحالة:
                    </Label>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger id="donations-status-filter" className="w-40">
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

                <div className="flex items-center gap-2">
                    <Label htmlFor="donations-date-filter" className="text-white/75">
                        التاريخ:
                    </Label>
                    <Select value={dateFilter} onValueChange={setDateFilter}>
                        <SelectTrigger id="donations-date-filter" className="w-40">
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

            <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-xl font-bold text-white">
                        التبرعات ({filteredDonations.length})
                    </h2>
                    {totalDonationsCount > donations.length && (
                        <span className="text-xs text-white/55">
                            عرض أحدث {donations.length} من أصل {totalDonationsCount} تبرع
                        </span>
                    )}
                </div>

                {filteredDonations.length === 0 ? (
                    <EmptyState
                        icon={<Package className="w-7 h-7" aria-hidden="true" />}
                        title="لا توجد تبرعات مطابقة للفلتر"
                    />
                ) : (
                    filteredDonations.map((donation) => (
                        <DonationCard
                            key={donation.id}
                            donation={donation}
                            isExpanded={expandedDonations.has(donation.id)}
                            onToggle={toggleExpanded}
                            onBlockPhone={onBlockPhone}
                            isBlocking={isBlocking === donation.donorPhone}
                            assignedVolunteer={
                                donation.volunteerId
                                    ? volunteersById.get(donation.volunteerId)
                                    : undefined
                            }
                            todayMidnightMs={todayMidnightMs}
                            onFeedback={onFeedback}
                        />
                    ))
                )}
            </div>
        </>
    );
}

interface DonationCardProps {
    donation: AdminDonationDTO;
    isExpanded: boolean;
    onToggle: (id: string) => void;
    onBlockPhone: (phone: string) => void;
    isBlocking: boolean;
    assignedVolunteer: AdminVolunteer | undefined;
    todayMidnightMs: number;
    onFeedback: (type: "success" | "error", text: string) => void;
}

const DonationCard = memo(function DonationCard({
    donation,
    isExpanded,
    onToggle,
    onBlockPhone,
    isBlocking,
    assignedVolunteer,
    todayMidnightMs,
    onFeedback,
}: DonationCardProps) {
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
        <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 overflow-hidden">
            <button
                type="button"
                aria-expanded={isExpanded}
                onClick={() => onToggle(donation.id)}
                className="w-full text-right p-4 cursor-pointer hover:bg-white/5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
            >
                <div className="flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                            <Badge className={STATUS_COLORS[donation.status]}>
                                {STATUS_LABELS[donation.status]}
                            </Badge>
                            {donation.status === "COMPLETED" && donation.deliveredByName && (
                                <Badge variant="teal">
                                    وصّل بواسطة: {donation.deliveredByName}
                                </Badge>
                            )}
                        </div>

                        <span className="text-xs font-medium text-white/60 bg-white/5 px-2.5 py-1 rounded-lg whitespace-nowrap">
                            {getScheduleLabel(donation.scheduledDate, todayMidnightMs)}
                        </span>
                    </div>

                    <div>
                        <div className="flex items-center justify-between gap-4">
                            <h3 className="font-bold text-white text-base md:text-lg leading-tight">
                                {donation.donorName}
                            </h3>
                            <span className="text-xs text-white/55 whitespace-nowrap bg-white/5 px-2 py-1 rounded-lg hidden md:inline-block">
                                {donation.zone ? ZONE_LABELS[donation.zone] : "غير محدد"}
                            </span>
                        </div>
                        <p
                            dir="ltr"
                            className="text-sm text-white/65 font-mono mt-0.5 text-right w-full flex justify-end md:justify-start md:w-auto"
                        >
                            {donation.donorPhone}
                        </p>
                    </div>

                    <div className="flex items-start justify-between gap-4 pt-1 border-t border-white/5 md:border-none md:pt-0">
                        <span className="text-white/90 font-bold">{donation.quantity} وجبة</span>
                        <span className="text-xs text-white/55 whitespace-nowrap bg-white/5 px-2 py-1 rounded-lg md:hidden">
                            {donation.zone ? ZONE_LABELS[donation.zone] : "غير محدد"}
                        </span>
                    </div>
                </div>
            </button>

            {isExpanded && (
                <div className="border-t border-white/10 p-4 md:p-5 bg-black/20 space-y-5 md:space-y-6">
                    {donation.addressText && (
                        <div className="p-3 md:p-4 rounded-xl bg-orange-500/10 border border-orange-500/20">
                            <p className="text-xs font-semibold text-orange-300 mb-1.5">
                                العنوان التفصيلي
                            </p>
                            <p className="text-sm text-white/90 leading-relaxed">
                                {donation.addressText}
                            </p>
                        </div>
                    )}

                    <div className="grid gap-4 md:gap-5 md:grid-cols-3">
                        <div className="space-y-2">
                            <Label htmlFor={`status-${donation.id}`}>حالة التبرع</Label>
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

                        <div className="space-y-2">
                            <span className="block text-sm font-medium text-white/85 leading-normal">
                                تعيين متطوع
                            </span>
                            {donation.status === "COMPLETED" ? (
                                <div className="bg-green-500/10 border border-green-500/20 rounded-xl px-3 flex items-center gap-2 h-11 text-green-300 text-sm">
                                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                                    {donation.deliveredByName
                                        ? `وصّل بواسطة: ${donation.deliveredByName}`
                                        : "تم التوصيل"}
                                </div>
                            ) : donation.status === "CANCELLED" ? (
                                <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-3 flex items-center gap-2 h-11 text-red-300 text-sm">
                                    <X className="w-4 h-4 shrink-0" aria-hidden="true" />
                                    الطلب ملغي
                                </div>
                            ) : donation.deliveryMethod === "SELF_DELIVERY" &&
                              donation.status !== "OUT_FOR_DELIVERY" ? (
                                <div className="bg-white/5 border border-white/10 rounded-xl px-3 flex items-center gap-2 h-11 text-white/60 text-sm">
                                    <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                                    توصيل شخصي
                                </div>
                            ) : donation.volunteerId ? (
                                <div className="space-y-2">
                                    <div className="bg-teal-500/10 border border-teal-500/20 rounded-xl px-3 py-2 flex items-center justify-between gap-2">
                                        <div className="flex flex-col">
                                            <span className="font-bold text-teal-300 text-sm">
                                                {assignedVolunteer?.name || "متطوع غير معرف"}
                                            </span>
                                            {assignedVolunteer?.phone && (
                                                <a
                                                    href={`tel:${assignedVolunteer.phone}`}
                                                    className="text-xs text-teal-300/80 hover:text-teal-200 font-mono"
                                                    dir="ltr"
                                                >
                                                    {assignedVolunteer.phone}
                                                </a>
                                            )}
                                        </div>
                                        <Badge variant="teal" size="sm">
                                            <Lock className="w-3 h-3" aria-hidden="true" />
                                            تم الاستلام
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
                                            <Loader2 className="animate-spin w-4 h-4" aria-hidden="true" />
                                        ) : (
                                            <X className="w-4 h-4" aria-hidden="true" />
                                        )}
                                        {isUpdating ? "جاري الإلغاء..." : "إلغاء تعيين المتطوع"}
                                    </Button>
                                </div>
                            ) : (
                                <div className="bg-white/5 border border-white/10 rounded-xl px-3 flex items-center gap-2 h-11 text-white/60 text-sm">
                                    <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                                    في انتظار متطوع
                                </div>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor={`notes-${donation.id}`}>ملاحظات الإدارة</Label>
                            <Input
                                id={`notes-${donation.id}`}
                                value={adminNotes}
                                maxLength={MAX_LENGTHS.adminNotes}
                                onChange={(e) => setAdminNotesDraft(e.target.value)}
                                placeholder="أضف ملاحظات داخلية..."
                            />
                        </div>
                    </div>

                    <div className="flex flex-col gap-4 pt-3 border-t border-white/5">
                        <Button
                            size="lg"
                            onClick={() =>
                                saveUpdate(
                                    status,
                                    volunteerId === "none" ? null : volunteerId,
                                    "تم حفظ تغييرات التبرع"
                                )
                            }
                            disabled={isUpdating}
                            className="w-full text-base"
                        >
                            {isUpdating ? (
                                <>
                                    <Loader2 className="animate-spin h-5 w-5" aria-hidden="true" />
                                    جاري الحفظ...
                                </>
                            ) : (
                                "حفظ التغييرات"
                            )}
                        </Button>

                        <div className="flex items-center justify-between gap-2">
                            <Button
                                size="sm"
                                variant="destructive"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onBlockPhone(donation.donorPhone);
                                }}
                                disabled={isBlocking}
                            >
                                {isBlocking ? "جاري..." : "حظر المتبرع"}
                            </Button>

                            <span className="text-[11px] text-white/55 font-mono" dir="ltr">
                                {formatCairoDate(donation.createdAt)} •{" "}
                                {formatCairoTime(donation.createdAt)}
                            </span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
});
