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
                icon={<Package className="w-7 h-7" aria-hidden="true" />}
                title="لا توجد طلبات متاحة حالياً"
                description="سيتم تحديث القائمة تلقائياً عند إضافة تبرعات جديدة."
            />
        );
    }

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {donations.map((donation) => {
                const isInMyZone = donation.zone === volunteerZone;
                return (
                    <Card
                        key={donation.id}
                        className="overflow-hidden hover:border-teal-500/35 transition-colors flex flex-col"
                    >
                        {isInMyZone && (
                            <div className="bg-teal-500/20 border-b border-teal-500/25 text-teal-300 text-xs font-bold px-3 py-1.5 text-center">
                                في منطقتك
                            </div>
                        )}
                        <CardContent className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                            <div className="space-y-4">
                                <div className="flex justify-between items-start gap-2">
                                    <div>
                                        <h3 className="font-bold text-white text-lg">
                                            {donation.donorName || "فاعل خير"}
                                        </h3>
                                        <p className="text-white/60 text-sm mt-1 flex items-center gap-1.5">
                                            <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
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

                                <div className="bg-black/20 p-3 rounded-xl border border-white/5">
                                    <div className="flex items-center gap-2 text-sm text-white/85">
                                        <Package className="w-4 h-4 text-white/55 shrink-0" aria-hidden="true" />
                                        <span>{donation.quantity} وجبة</span>
                                    </div>
                                </div>
                            </div>

                            <Button
                                variant="teal"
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
                                    <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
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
