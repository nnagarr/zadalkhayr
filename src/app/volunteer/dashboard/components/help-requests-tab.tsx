"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle, HelpCircle, Loader2 } from "lucide-react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { HELP_REQUEST_STATUS_LABELS } from "@/lib/constants";
import { MAX_LENGTHS } from "@/lib/validation-helpers";
import {
    acceptHelpRequest,
    cancelHelpRequest,
    createHelpRequest,
    resolveHelpRequest,
} from "../../actions";
import type { HelpRequestWithRelations, RunVolunteerAction } from "../types";

interface HelpRequestsTabProps {
    volunteerId: string;
    myHelpRequest: HelpRequestWithRelations | null;
    otherHelpRequests: HelpRequestWithRelations[];
    loadingAction: string | null;
    runAction: RunVolunteerAction;
    onValidationError: (message: string) => void;
}

export function HelpRequestsTab({
    volunteerId,
    myHelpRequest,
    otherHelpRequests,
    loadingAction,
    runAction,
    onValidationError,
}: HelpRequestsTabProps) {
    const [showHelpForm, setShowHelpForm] = useState(false);
    const [helpReason, setHelpReason] = useState("");
    const [helpLocation, setHelpLocation] = useState("");
    const [pendingCancelId, setPendingCancelId] = useState<string | null>(null);

    return (
        <div className="space-y-6">
            {myHelpRequest ? (
                <Card className="bg-amber-500/10 border-amber-500/30">
                    <CardContent className="p-6">
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex items-center gap-3">
                                <AlertTriangle className="w-6 h-6 text-amber-400 shrink-0" aria-hidden="true" />
                                <div>
                                    <h3 className="font-bold text-white text-lg">
                                        طلب المساعدة الخاص بك
                                    </h3>
                                    <Badge
                                        variant={myHelpRequest.status === "PENDING" ? "amber" : "green"}
                                        className="mt-1"
                                    >
                                        {HELP_REQUEST_STATUS_LABELS[myHelpRequest.status]}
                                    </Badge>
                                </div>
                            </div>
                        </div>
                        <div className="space-y-2 text-white/85 text-sm">
                            <p>
                                <strong>السبب:</strong> {myHelpRequest.reason}
                            </p>
                            <p>
                                <strong>الموقع:</strong> {myHelpRequest.location}
                            </p>
                            {myHelpRequest.helper && (
                                <div className="bg-green-500/10 p-3.5 rounded-xl mt-3 border border-green-500/25">
                                    <p className="text-green-300 font-bold mb-1">
                                        المتطوع القادم لمساعدتك:
                                    </p>
                                    <p className="text-white">{myHelpRequest.helper.name}</p>
                                    <a
                                        href={`tel:${myHelpRequest.helper.phone}`}
                                        className="text-green-300 hover:underline font-mono inline-block mt-1"
                                        dir="ltr"
                                    >
                                        {myHelpRequest.helper.phone}
                                    </a>
                                </div>
                            )}
                        </div>
                        <div className="flex gap-3 mt-5">
                            <Button
                                variant="success"
                                size="lg"
                                onClick={() =>
                                    runAction(
                                        `resolve-${myHelpRequest.id}`,
                                        () => resolveHelpRequest(myHelpRequest.id),
                                        "تم إغلاق طلب المساعدة"
                                    )
                                }
                                disabled={loadingAction === `resolve-${myHelpRequest.id}`}
                                className="flex-1"
                            >
                                {loadingAction === `resolve-${myHelpRequest.id}` ? (
                                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                                ) : (
                                    <>
                                        <CheckCircle className="w-4 h-4" aria-hidden="true" />
                                        تم حل المشكلة
                                    </>
                                )}
                            </Button>
                            <Button
                                variant="destructive"
                                size="lg"
                                onClick={() => setPendingCancelId(myHelpRequest.id)}
                                disabled={loadingAction === `cancel-${myHelpRequest.id}`}
                            >
                                {loadingAction === `cancel-${myHelpRequest.id}` ? (
                                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                                ) : (
                                    "إلغاء"
                                )}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            ) : (
                <Card>
                    <CardContent className="p-6">
                        <h3 className="font-bold text-white text-lg mb-4 flex items-center gap-2">
                            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" aria-hidden="true" />
                            طلب مساعدة
                        </h3>
                        {showHelpForm ? (
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="help-reason">سبب طلب المساعدة</Label>
                                    <Input
                                        id="help-reason"
                                        value={helpReason}
                                        maxLength={MAX_LENGTHS.helpReason}
                                        onChange={(e) => setHelpReason(e.target.value)}
                                        placeholder="مثال: عطل في السيارة، إطار مثقوب..."
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="help-location">موقعك الحالي</Label>
                                    <Input
                                        id="help-location"
                                        value={helpLocation}
                                        maxLength={MAX_LENGTHS.helpLocation}
                                        onChange={(e) => setHelpLocation(e.target.value)}
                                        placeholder="أدخل العنوان أو علامة مميزة..."
                                    />
                                </div>
                                <div className="flex gap-3">
                                    <Button
                                        size="lg"
                                        onClick={() => {
                                            if (!helpReason.trim() || !helpLocation.trim()) {
                                                onValidationError("يرجى إدخال سبب المساعدة والموقع");
                                                return;
                                            }
                                            runAction(
                                                "create-help",
                                                () => createHelpRequest(helpReason, helpLocation),
                                                "تم إرسال طلب المساعدة بنجاح",
                                                () => {
                                                    setShowHelpForm(false);
                                                    setHelpReason("");
                                                    setHelpLocation("");
                                                }
                                            );
                                        }}
                                        disabled={loadingAction === "create-help"}
                                        className="flex-1"
                                    >
                                        {loadingAction === "create-help" ? (
                                            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                                        ) : (
                                            "إرسال طلب المساعدة"
                                        )}
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="lg"
                                        onClick={() => setShowHelpForm(false)}
                                    >
                                        إلغاء
                                    </Button>
                                </div>
                            </div>
                        ) : (
                            <Button
                                size="lg"
                                onClick={() => setShowHelpForm(true)}
                                className="w-full"
                            >
                                <AlertTriangle className="w-5 h-5" aria-hidden="true" />
                                أحتاج مساعدة
                            </Button>
                        )}
                    </CardContent>
                </Card>
            )}

            <div>
                <h3 className="font-bold text-white text-lg mb-4">طلبات المساعدة من المتطوعين</h3>
                {otherHelpRequests.length === 0 ? (
                    <EmptyState
                        icon={<HelpCircle className="w-7 h-7" aria-hidden="true" />}
                        title="لا توجد طلبات مساعدة حالياً"
                    />
                ) : (
                    <div className="space-y-4">
                        {otherHelpRequests.map((request) => (
                            <Card
                                key={request.id}
                                className={
                                    request.status === "PENDING"
                                        ? "bg-red-500/10 border-red-500/30"
                                        : "bg-green-500/10 border-green-500/30"
                                }
                            >
                                <CardContent className="p-5">
                                    <div className="flex justify-between items-start gap-3 mb-3">
                                        <div>
                                            <h4 className="font-bold text-white">
                                                {request.requester.name}
                                            </h4>
                                            <a
                                                href={`tel:${request.requester.phone}`}
                                                className="text-sm text-white/65 hover:text-white font-mono"
                                                dir="ltr"
                                            >
                                                {request.requester.phone}
                                            </a>
                                        </div>
                                        <Badge
                                            variant={request.status === "PENDING" ? "red" : "green"}
                                            className={request.status === "PENDING" ? "animate-pulse" : undefined}
                                        >
                                            {request.status === "PENDING"
                                                ? "يحتاج مساعدة"
                                                : HELP_REQUEST_STATUS_LABELS[request.status]}
                                        </Badge>
                                    </div>
                                    <div className="space-y-2 text-white/85 text-sm mb-4">
                                        <p>
                                            <strong>السبب:</strong> {request.reason}
                                        </p>
                                        <p>
                                            <strong>الموقع:</strong> {request.location}
                                        </p>
                                    </div>
                                    {request.status === "PENDING" ? (
                                        <Button
                                            variant="success"
                                            size="lg"
                                            onClick={() =>
                                                runAction(
                                                    `accept-${request.id}`,
                                                    () => acceptHelpRequest(request.id),
                                                    "تم قبول طلب المساعدة - يمكنك الآن التواصل مع المتطوع"
                                                )
                                            }
                                            disabled={loadingAction === `accept-${request.id}`}
                                            className="w-full"
                                        >
                                            {loadingAction === `accept-${request.id}` ? (
                                                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                                            ) : (
                                                "أنا قادم للمساعدة"
                                            )}
                                        </Button>
                                    ) : (
                                        <div className="text-center text-green-300 text-sm py-2 font-medium">
                                            {request.helperId === volunteerId ? (
                                                <span className="flex items-center justify-center gap-2">
                                                    <CheckCircle className="w-4 h-4" aria-hidden="true" />
                                                    أنت تقوم بمساعدته
                                                </span>
                                            ) : (
                                                <span>يساعده: {request.helper?.name}</span>
                                            )}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>

            <ConfirmDialog
                open={Boolean(pendingCancelId)}
                title="إلغاء طلب المساعدة"
                description="هل أنت متأكد من إلغاء طلب المساعدة؟"
                confirmLabel="نعم، إلغاء الطلب"
                cancelLabel="تراجع"
                isLoading={Boolean(pendingCancelId && loadingAction === `cancel-${pendingCancelId}`)}
                onCancel={() => setPendingCancelId(null)}
                onConfirm={() => {
                    if (!pendingCancelId) return;
                    const id = pendingCancelId;
                    setPendingCancelId(null);
                    runAction(
                        `cancel-${id}`,
                        () => cancelHelpRequest(id),
                        "تم إلغاء طلب المساعدة"
                    );
                }}
            />
        </div>
    );
}
