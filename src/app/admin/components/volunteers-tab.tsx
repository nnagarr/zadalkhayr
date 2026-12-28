"use client";

import { useState } from "react";
import { Users } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GENDER_LABELS, VEHICLE_TYPE_LABELS, ZONE_LABELS } from "@/lib/constants";
import { formatCairoDate } from "@/lib/egypt-time";
import { toWesternDigits } from "@/lib/utils";
import { calculateAge } from "@/lib/validation-helpers";
import { approveVolunteer, rejectVolunteer } from "../actions";
import type { PendingVolunteer } from "../types";

interface VolunteersTabProps {
    pendingVolunteers: PendingVolunteer[];
    onFeedback: (type: "success" | "error", text: string) => void;
}

export function VolunteersTab({ pendingVolunteers, onFeedback }: VolunteersTabProps) {
    const [processingId, setProcessingId] = useState<string | null>(null);

    const handleDecision = async (volunteer: PendingVolunteer, approve: boolean) => {
        setProcessingId(volunteer.id);
        try {
            const result = approve
                ? await approveVolunteer(volunteer.id)
                : await rejectVolunteer(volunteer.id);
            if (result.success) {
                onFeedback(
                    "success",
                    approve ? `تم قبول ${volunteer.name} كمتطوع` : `تم رفض طلب ${volunteer.name}`
                );
            } else {
                onFeedback("error", result.error);
            }
        } catch {
            onFeedback("error", "حدث خطأ أثناء تنفيذ العملية");
        } finally {
            setProcessingId(null);
        }
    };

    return (
        <div className="space-y-4">
            <h2 className="text-h3 text-ink tabular-nums">
                طلبات التطوع ({pendingVolunteers.length})
            </h2>

            {pendingVolunteers.length === 0 ? (
                <EmptyState
                    icon={<Users className="size-6" aria-hidden="true" />}
                    title="لا توجد طلبات تطوع جديدة"
                />
            ) : (
                <div className="grid gap-4">
                    {pendingVolunteers.map((volunteer) => (
                        <div
                            key={volunteer.id}
                            className="bg-surface rounded-[14px] border border-line p-5"
                        >
                            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                                <div className="space-y-4 flex-1">
                                    <div className="flex flex-wrap items-center gap-3">
                                        <h3 className="text-h3 text-ink">{volunteer.name}</h3>
                                        <Badge variant="amber">قيد المراجعة</Badge>
                                    </div>

                                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-y-2.5 gap-x-8 text-small">
                                        <div className="flex items-center gap-3">
                                            <dt className="text-ink-2 shrink-0 w-20 sm:w-24">الهاتف</dt>
                                            <dd dir="ltr" className="tabular-nums text-ink text-start min-w-0 break-all">
                                                {volunteer.phone}
                                            </dd>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <dt className="text-ink-2 shrink-0 w-20 sm:w-24">الرقم القومي</dt>
                                            <dd dir="ltr" className="tabular-nums text-ink text-start min-w-0 break-all">
                                                {volunteer.nationalId || "—"}
                                            </dd>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <dt className="text-ink-2 shrink-0 w-20 sm:w-24">نوع المركبة</dt>
                                            <dd className="text-ink min-w-0">
                                                {volunteer.vehicleType
                                                    ? VEHICLE_TYPE_LABELS[volunteer.vehicleType]
                                                    : "—"}
                                            </dd>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <dt className="text-ink-2 shrink-0 w-20 sm:w-24">المنطقة</dt>
                                            <dd className="text-ink min-w-0">
                                                {volunteer.zone ? ZONE_LABELS[volunteer.zone] : "—"}
                                            </dd>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <dt className="text-ink-2 shrink-0 w-20 sm:w-24">النوع</dt>
                                            <dd className="text-ink min-w-0">
                                                {volunteer.gender
                                                    ? GENDER_LABELS[volunteer.gender]
                                                    : "—"}
                                            </dd>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <dt className="text-ink-2 shrink-0 w-20 sm:w-24">العمر</dt>
                                            <dd className="text-ink tabular-nums min-w-0">
                                                {volunteer.dateOfBirth
                                                    ? `${calculateAge(new Date(volunteer.dateOfBirth))} سنة`
                                                    : "—"}
                                            </dd>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <dt className="text-ink-2 shrink-0 w-20 sm:w-24">تاريخ الطلب</dt>
                                            <dd className="text-ink tabular-nums min-w-0">
                                                {toWesternDigits(formatCairoDate(volunteer.createdAt))}
                                            </dd>
                                        </div>
                                    </dl>

                                    {volunteer.addressText && (
                                        <div className="bg-surface-2 rounded-[10px] p-3 text-small border border-line">
                                            <span className="text-caption text-ink-2 block mb-1">
                                                العنوان
                                            </span>
                                            <span className="text-ink">{volunteer.addressText}</span>
                                        </div>
                                    )}
                                </div>

                                <div className="flex flex-col min-[360px]:flex-row md:flex-col gap-2.5 pt-4 md:pt-0 border-t border-line md:border-none md:w-36 shrink-0">
                                    <Button
                                        variant="success"
                                        onClick={() => handleDecision(volunteer, true)}
                                        disabled={processingId === volunteer.id}
                                        className="flex-1 md:flex-none w-full"
                                    >
                                        {processingId === volunteer.id ? "جاري..." : "قبول الطلب"}
                                    </Button>
                                    <Button
                                        variant="destructive"
                                        onClick={() => handleDecision(volunteer, false)}
                                        disabled={processingId === volunteer.id}
                                        className="flex-1 md:flex-none w-full"
                                    >
                                        {processingId === volunteer.id ? "جاري..." : "رفض"}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
