"use client";

import { useState } from "react";
import type { DonationStatus } from "@prisma/client";
import { ClipboardList, Loader2, MapPin, Phone, Truck, XCircle } from "lucide-react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { STATUS_BAR_COLORS, STATUS_COLORS, STATUS_LABELS } from "@/lib/constants";
import { releaseDonation, updateDonationStatus } from "../../actions";
import type { DonationWithBeneficiary, RunVolunteerAction } from "../types";

const NEXT_STEP_CONFIG: Partial<
    Record<
        DonationStatus,
        {
            nextStatus: DonationStatus;
            message: string;
            buttonLabel: string;
            buttonClass: string;
        }
    >
> = {
    ASSIGNED: {
        nextStatus: "COLLECTED",
        message: "المطلوب: استلام الطعام من المتبرع",
        buttonLabel: "تم الاستلام من المتبرع",
        buttonClass: "w-full bg-purple-600 hover:bg-purple-500 text-white font-bold",
    },
    COLLECTED: {
        nextStatus: "OUT_FOR_DELIVERY",
        message: "المطلوب: التوجه للمستفيد لتسليم التبرع",
        buttonLabel: "في الطريق للمستفيد",
        buttonClass: "w-full bg-orange-600 hover:bg-orange-500 text-white font-bold",
    },
    OUT_FOR_DELIVERY: {
        nextStatus: "COMPLETED",
        message: "المطلوب: تسليم الطعام للمستفيد (نهاية الرحلة)",
        buttonLabel: "تم التوصيل بنجاح",
        buttonClass: "w-full bg-green-600 hover:bg-green-500 text-white font-bold",
    },
};

interface MyOrdersTabProps {
    activeOrders: DonationWithBeneficiary[];
    loadingAction: string | null;
    runAction: RunVolunteerAction;
}

export function MyOrdersTab({ activeOrders, loadingAction, runAction }: MyOrdersTabProps) {
    const [pendingReleaseId, setPendingReleaseId] = useState<string | null>(null);

    if (activeOrders.length === 0) {
        return (
            <EmptyState
                icon={<ClipboardList className="w-7 h-7" aria-hidden="true" />}
                title="ليس لديك طلبات نشطة حالياً"
                description='اذهب لتبويب "الطلبات المتاحة" لاستلام طلب جديد.'
            />
        );
    }

    return (
        <div className="space-y-4">
            {activeOrders.map((donation) => {
                const nextStep = NEXT_STEP_CONFIG[donation.status];
                return (
                    <Card key={donation.id} className="relative overflow-hidden">
                        <div
                            className={`absolute top-0 inset-x-0 h-1 ${STATUS_BAR_COLORS[donation.status]}`}
                            aria-hidden="true"
                        />
                        <CardContent className="p-5 md:p-6 grid md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <Badge className={STATUS_COLORS[donation.status]}>
                                        {STATUS_LABELS[donation.status]}
                                    </Badge>
                                    <span className="text-white/55 text-xs font-mono" dir="ltr">
                                        #{donation.id.slice(-6)}
                                    </span>
                                </div>

                                <div>
                                    <h3 className="font-bold text-white text-xl">
                                        {donation.donorName}
                                    </h3>
                                    <div
                                        className="flex items-center gap-2 text-white/65 mt-1 w-fit"
                                        dir="ltr"
                                    >
                                        <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                                        <a
                                            href={`tel:${donation.donorPhone}`}
                                            className="hover:text-white transition-colors font-mono"
                                        >
                                            {donation.donorPhone}
                                        </a>
                                    </div>
                                </div>

                                {donation.addressText && (
                                    <div className="bg-white/5 p-3 rounded-xl border border-white/10">
                                        <p className="text-xs text-white/55 mb-1">العنوان</p>
                                        <p className="text-white/85 text-sm leading-relaxed">
                                            {donation.addressText}
                                        </p>
                                    </div>
                                )}
                            </div>

                            <div className="flex flex-col justify-between space-y-4">
                                <div className="bg-black/20 p-4 rounded-xl border border-white/10">
                                    <div className="flex items-center gap-2 text-amber-400 font-bold mb-2">
                                        <Truck className="w-5 h-5 shrink-0" aria-hidden="true" />
                                        <span>الخطوة الحالية</span>
                                    </div>
                                    <p className="text-white/90 text-sm">
                                        {nextStep?.message ?? "حالة غير معروفة"}
                                    </p>
                                </div>

                                {(donation.status === "COLLECTED" ||
                                    donation.status === "OUT_FOR_DELIVERY") &&
                                    donation.beneficiary && (
                                        <div className="bg-pink-500/10 p-4 rounded-xl border border-pink-500/20">
                                            <div className="flex items-center gap-2 text-pink-300 font-bold mb-3 border-b border-pink-500/20 pb-2">
                                                <div className="p-1 bg-pink-500/20 rounded-full">
                                                    <MapPin className="w-4 h-4 text-pink-400" aria-hidden="true" />
                                                </div>
                                                <span>بيانات المستفيد</span>
                                            </div>

                                            <div className="space-y-3">
                                                <div>
                                                    <h4 className="font-bold text-white text-lg">
                                                        {donation.beneficiary.name}
                                                    </h4>
                                                    <div className="flex flex-wrap items-center gap-2 mt-1.5">
                                                        <Badge variant="muted">
                                                            {donation.beneficiary.zone}
                                                        </Badge>
                                                        <Badge variant="muted">
                                                            {donation.beneficiary.familyMembers} أفراد
                                                        </Badge>
                                                    </div>
                                                </div>

                                                <div className="flex items-center justify-between bg-black/20 p-2.5 rounded-xl">
                                                    <div
                                                        className="flex items-center gap-2 text-white/85"
                                                        dir="ltr"
                                                    >
                                                        <Phone className="w-4 h-4 text-pink-400 shrink-0" aria-hidden="true" />
                                                        <a
                                                            href={`tel:${donation.beneficiary.phone}`}
                                                            className="hover:text-pink-300 transition-colors font-mono"
                                                        >
                                                            {donation.beneficiary.phone}
                                                        </a>
                                                    </div>
                                                    <a
                                                        href={`tel:${donation.beneficiary.phone}`}
                                                        aria-label="الاتصال بالمستفيد"
                                                        className="p-2 bg-pink-600 hover:bg-pink-500 rounded-full text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                                    >
                                                        <Phone className="w-4 h-4" aria-hidden="true" />
                                                    </a>
                                                </div>

                                                <div className="text-sm text-white/75 bg-white/5 p-2.5 rounded-xl border border-white/5">
                                                    {donation.beneficiary.address}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                <div className="pt-2 space-y-2">
                                    {nextStep && (
                                        <Button
                                            size="lg"
                                            onClick={() =>
                                                runAction(donation.id, () =>
                                                    updateDonationStatus(
                                                        donation.id,
                                                        nextStep.nextStatus
                                                    )
                                                )
                                            }
                                            disabled={loadingAction === donation.id}
                                            className={nextStep.buttonClass}
                                        >
                                            {loadingAction === donation.id ? (
                                                <Loader2 className="animate-spin" aria-hidden="true" />
                                            ) : (
                                                nextStep.buttonLabel
                                            )}
                                        </Button>
                                    )}
                                    <Button
                                        variant="destructive"
                                        onClick={() => setPendingReleaseId(donation.id)}
                                        disabled={loadingAction === `release-${donation.id}`}
                                        className="w-full"
                                    >
                                        {loadingAction === `release-${donation.id}` ? (
                                            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                                        ) : (
                                            <>
                                                <XCircle className="w-4 h-4" aria-hidden="true" />
                                                إلغاء استلام الطلب
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                );
            })}

            <ConfirmDialog
                open={Boolean(pendingReleaseId)}
                title="إلغاء استلام الطلب"
                description="هل أنت متأكد من إلغاء استلام هذا الطلب؟ سيصبح متاحاً لمتطوع آخر."
                confirmLabel="نعم، إلغاء الاستلام"
                cancelLabel="تراجع"
                isLoading={Boolean(pendingReleaseId && loadingAction === `release-${pendingReleaseId}`)}
                onCancel={() => setPendingReleaseId(null)}
                onConfirm={() => {
                    if (!pendingReleaseId) return;
                    const id = pendingReleaseId;
                    setPendingReleaseId(null);
                    runAction(
                        `release-${id}`,
                        () => releaseDonation(id),
                        "تم إلغاء استلام الطلب بنجاح"
                    );
                }}
            />
        </div>
    );
}
