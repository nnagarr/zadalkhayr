"use client";

import { useState } from "react";
import { Users } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GENDER_LABELS, VEHICLE_TYPE_LABELS, ZONE_LABELS } from "@/lib/constants";
import { formatCairoDate } from "@/lib/egypt-time";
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
            <h2 className="text-xl font-bold text-white">
                طلبات التطوع ({pendingVolunteers.length})
            </h2>

            {pendingVolunteers.length === 0 ? (
                <EmptyState
                    icon={<Users className="w-7 h-7" aria-hidden="true" />}
                    title="لا توجد طلبات تطوع جديدة"
                />
            ) : (
                <div className="grid gap-4">
                    {pendingVolunteers.map((volunteer) => (
                        <div
                            key={volunteer.id}
                            className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-5 hover:border-teal-500/30 transition-colors"
                        >
                            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                                <div className="space-y-4 flex-1">
                                    <div className="flex flex-wrap items-center justify-between md:justify-start gap-3">
                                        <h3 className="text-xl font-bold text-white">
                                            {volunteer.name}
                                        </h3>
                                        <Badge variant="teal">قيد المراجعة</Badge>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-y-3 gap-x-8 text-sm">
                                        <div className="flex items-center gap-3">
                                            <span className="text-white/55 shrink-0 w-24">الهاتف:</span>
                                            <span dir="ltr" className="font-mono text-white/90">
                                                {volunteer.phone}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-white/55 shrink-0 w-24">
                                                الرقم القومي:
                                            </span>
                                            <span dir="ltr" className="font-mono text-white/90">
                                                {volunteer.nationalId || "—"}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-white/55 shrink-0 w-24">نوع المركبة:</span>
                                            <span className="text-white/90">
                                                {volunteer.vehicleType
                                                    ? VEHICLE_TYPE_LABELS[volunteer.vehicleType]
                                                    : "—"}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-white/55 shrink-0 w-24">المنطقة:</span>
                                            <span className="text-white/90">
                                                {volunteer.zone ? ZONE_LABELS[volunteer.zone] : "—"}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-white/55 shrink-0 w-24">النوع:</span>
                                            <span className="text-white/90">
                                                {volunteer.gender
                                                    ? GENDER_LABELS[volunteer.gender]
                                                    : "—"}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-white/55 shrink-0 w-24">العمر:</span>
                                            <span className="text-white/90">
                                                {volunteer.dateOfBirth
                                                    ? `${calculateAge(new Date(volunteer.dateOfBirth))} سنة`
                                                    : "—"}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-white/55 shrink-0 w-24">تاريخ الطلب:</span>
                                            <span className="text-white/90">
                                                {formatCairoDate(volunteer.createdAt)}
                                            </span>
                                        </div>
                                    </div>

                                    {volunteer.addressText && (
                                        <div className="bg-black/20 rounded-xl p-3 text-sm border border-white/5 mt-2">
                                            <span className="text-white/55 block mb-1 text-xs">
                                                العنوان:
                                            </span>
                                            <span className="text-white/90 leading-relaxed">
                                                {volunteer.addressText}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                <div className="flex md:flex-col gap-3 pt-4 md:pt-0 border-t border-white/10 md:border-none md:w-36 shrink-0">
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
