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
            buttonVariant: "default" | "success";
        }
    >
> = {
    ASSIGNED: {
        nextStatus: "COLLECTED",
        message: "المطلوب: استلام الطعام من المتبرع",
        buttonLabel: "تم الاستلام من المتبرع",
        buttonVariant: "default",
    },
    COLLECTED: {
        nextStatus: "OUT_FOR_DELIVERY",
        message: "المطلوب: التوجه للمستفيد لتسليم التبرع",
        buttonLabel: "في الطريق للمستفيد",
        buttonVariant: "default",
    },
    OUT_FOR_DELIVERY: {
        nextStatus: "COMPLETED",
        message: "المطلوب: تسليم الطعام للمستفيد (نهاية الرحلة)",
        buttonLabel: "تم التوصيل بنجاح",
        buttonVariant: "success",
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
                icon={<ClipboardList className="size-6" aria-hidden="true" />}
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
                        <CardContent className="grid md:grid-cols-2 gap-5 md:gap-6">
                            <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <Badge className={STATUS_COLORS[donation.status]}>
                                        {STATUS_LABELS[donation.status]}
                                    </Badge>
                                    <span className="text-ink-3 text-caption tabular-nums" dir="ltr">
                                        #{donation.id.slice(-6).toUpperCase()}
                                    </span>
                                </div>

                                <div>
                                    <h3 className="text-h3 text-ink">
                                        {donation.donorName}
                                    </h3>
                                    <div className="flex items-center gap-2 text-ink-2 mt-1 text-small">
                                        <Phone className="size-4 shrink-0 text-ink-3" aria-hidden="true" />
                                        <a
                                            href={`tel:${donation.donorPhone}`}
                                            dir="ltr"
                                            className="hover:text-ink transition-colors tabular-nums text-start"
                                        >
                                            {donation.donorPhone}
                                        </a>
                                    </div>
                                </div>

                                {donation.addressText && (
                                    <div className="bg-surface-2 p-3 rounded-[10px] border border-line">
                                        <p className="text-caption text-ink-2 mb-1">العنوان</p>
                                        <p className="text-small text-ink leading-relaxed">
                                            {donation.addressText}
                                        </p>
                                    </div>
                                )}
                            </div>

                            <div className="flex flex-col justify-between space-y-4">
                                <div className="bg-brand-soft p-4 rounded-[10px] border border-brand/25">
                                    <div className="flex items-center gap-2 text-brand-strong font-semibold mb-1 text-small">
                                        <Truck className="size-4 shrink-0" aria-hidden="true" />
                                        <span>الخطوة الحالية</span>
                                    </div>
                                    <p className="text-small text-ink">
                                        {nextStep?.message ?? "حالة غير معروفة"}
                                    </p>
                                </div>

                                {(donation.status === "COLLECTED" ||
                                    donation.status === "OUT_FOR_DELIVERY") &&
                                    donation.beneficiary && (
                                        <div className="bg-surface-2 p-4 rounded-[10px] border border-line">
                                            <div className="flex items-center gap-2 text-ink font-semibold text-small mb-3 pb-2 border-b border-line">
                                                <MapPin className="size-4 text-brand shrink-0" aria-hidden="true" />
                                                <span>بيانات المستفيد</span>
                                            </div>

                                            <div className="space-y-3">
                                                <div>
                                                    <h4 className="text-body font-semibold text-ink">
                                                        {donation.beneficiary.name}
                                                    </h4>
                                                    <div className="flex flex-wrap items-center gap-2 mt-1.5">
                                                        <Badge variant="default">
                                                            {donation.beneficiary.zone}
                                                        </Badge>
                                                        <Badge variant="default" className="tabular-nums">
                                                            {donation.beneficiary.familyMembers} أفراد
                                                        </Badge>
                                                    </div>
                                                </div>

                                                <div className="flex items-center justify-between gap-2 bg-surface px-3 py-2 rounded-[10px] border border-line">
                                                    <a
                                                        href={`tel:${donation.beneficiary.phone}`}
                                                        dir="ltr"
                                                        className="text-small font-semibold text-ink hover:text-brand tabular-nums text-start"
                                                    >
                                                        {donation.beneficiary.phone}
                                                    </a>
                                                    <Button asChild size="icon-sm">
                                                        <a
                                                            href={`tel:${donation.beneficiary.phone}`}
                                                            aria-label="الاتصال بالمستفيد"
                                                        >
                                                            <Phone className="size-4" aria-hidden="true" />
                                                        </a>
                                                    </Button>
                                                </div>

                                                <p className="text-small text-ink-2">
                                                    {donation.beneficiary.address}
                                                </p>
                                            </div>
                                        </div>
                                    )}

                                <div className="pt-2 space-y-2">
                                    {nextStep && (
                                        <Button
                                            size="lg"
                                            variant={nextStep.buttonVariant}
                                            onClick={() =>
                                                runAction(donation.id, () =>
                                                    updateDonationStatus(
                                                        donation.id,
                                                        nextStep.nextStatus
                                                    )
                                                )
                                            }
                                            disabled={loadingAction === donation.id}
                                            className="w-full"
                                        >
                                            {loadingAction === donation.id ? (
                                                <Loader2 className="animate-spin size-5" aria-hidden="true" />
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
                                            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                                        ) : (
                                            <>
                                                <XCircle className="size-4" aria-hidden="true" />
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
