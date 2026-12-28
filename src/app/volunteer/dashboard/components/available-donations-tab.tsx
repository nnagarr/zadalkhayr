"use client";

import type { Zone } from "@prisma/client";
import { Loader2, MapPin, Package } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { STATUS_COLORS, STATUS_LABELS, ZONE_LABELS } from "@/lib/constants";
import { assignDonationToSelf } from "../../actions";
import type { AvailableDonation, RunVolunteerAction } from "../types";

interface AvailableDonationsTabProps {
    donations: AvailableDonation[];
    volunteerZone: Zone | null;
    loadingAction: string | null;
    runAction: RunVolunteerAction;
    onClaimed: () => void;
}

export function AvailableDonationsTab({
    donations,
    volunteerZone,
    loadingAction,
    runAction,
    onClaimed,
}: AvailableDonationsTabProps) {
    if (donations.length === 0) {
        return (
            <EmptyState
                icon={<Package className="size-6" aria-hidden="true" />}
                title="لا توجد طلبات متاحة حالياً"
                description="سيتم تحديث القائمة تلقائياً عند إضافة تبرعات جديدة."
            />
        );
    }

    return (
        <div className="grid gap-3.5 sm:gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {donations.map((donation) => {
                const isInMyZone = donation.zone === volunteerZone;
                return (
                    <Card key={donation.id} className="overflow-hidden flex flex-col">
                        {isInMyZone && (
                            <div className="bg-brand-soft border-b border-line text-brand-strong text-caption font-semibold px-4 py-1.5 text-center">
                                في منطقتك
                            </div>
                        )}
                        <CardContent className="space-y-4 flex-1 flex flex-col justify-between">
                            <div className="space-y-3">
                                <div className="flex justify-between items-start gap-2">
                                    <div>
                                        <h3 className="text-h3 text-ink">
                                            {donation.donorName || "فاعل خير"}
                                        </h3>
                                        <p className="text-small text-ink-2 mt-1 flex items-center gap-1.5">
                                            <MapPin className="size-4 shrink-0 text-ink-3" aria-hidden="true" />
                                            <span>
                                                {donation.zone
                                                    ? ZONE_LABELS[donation.zone]
                                                    : "منطقة غير محددة"}
                                            </span>
                                        </p>
                                    </div>
                                    <Badge className={STATUS_COLORS[donation.status]}>
                                        {STATUS_LABELS[donation.status]}
                                    </Badge>
                                </div>

                                <div className="bg-surface-2 px-3 py-2.5 rounded-[10px] border border-line">
                                    <div className="flex items-center gap-2 text-small font-semibold text-ink tabular-nums">
                                        <Package className="size-4 text-ink-3 shrink-0" aria-hidden="true" />
                                        <span>{donation.quantity} وجبة</span>
                                    </div>
                                </div>
                            </div>

                            <Button
                                size="lg"
                                onClick={() =>
                                    runAction(
                                        donation.id,
                                        () => assignDonationToSelf(donation.id),
                                        "تم استلام الطلب بنجاح",
                                        onClaimed
                                    )
                                }
                                disabled={loadingAction === donation.id}
                                className="w-full"
                            >
                                {loadingAction === donation.id ? (
                                    <Loader2 className="size-5 animate-spin" aria-hidden="true" />
                                ) : (
                                    "استلام من المتبرع"
                                )}
                            </Button>
                        </CardContent>
                    </Card>
                );
            })}
        </div>
    );
}
