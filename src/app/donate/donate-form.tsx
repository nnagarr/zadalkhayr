"use client";

import { useActionState, useRef, useState } from "react";
import { Loader2, Minus, Phone, Plus, User } from "lucide-react";
import { AuthInput } from "@/components/auth-shell";
import { FieldError, StatusAlert } from "@/components/form-feedback";
import { BackLink, PageHeader, PageShell } from "@/components/page-shell";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { CampaignStatus } from "@/lib/campaign";
import { ZONE_GROUPS, ZONE_LABELS } from "@/lib/constants";
import { SITE } from "@/lib/site-config";
import { isValidEgyptianPhone, MAX_LENGTHS } from "@/lib/validation-helpers";
import { submitDonation, type DonationFormState } from "./actions";

const initialState: DonationFormState = { success: false };

interface DonateFormProps {
    initialName?: string;
    initialPhone?: string;
    campaignStatus?: CampaignStatus;
    isClosed?: boolean;
    isAfterIftar?: boolean;
}

export function DonateForm({
    initialName = "",
    initialPhone = "",
    campaignStatus = "open",
    isClosed = false,
    isAfterIftar = false,
}: DonateFormProps) {
    const [state, formAction, isPending] = useActionState(submitDonation, initialState);
    const [quantity, setQuantity] = useState(1);
    const [donorName, setDonorName] = useState(initialName);
    const [donorPhone, setDonorPhone] = useState(initialPhone);
    const [zone, setZone] = useState("");
    const [addressText, setAddressText] = useState("");
    const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
    const nameInputRef = useRef<HTMLInputElement>(null);

    const description = "وجبة كاملة";
    const isCampaignClosed = campaignStatus !== "open";

    const clearClientError = (field: string) => {
        setClientErrors((prev) => {
            if (!prev[field]) return prev;
            const next = { ...prev };
            delete next[field];
            return next;
        });
    };

    const validate = (): boolean => {
        const errors: Record<string, string> = {};

        if (donorName.trim().length < 2) {
            errors.donorName = "يرجى إدخال اسمك (على الأقل حرفين)";
        }
        if (!donorPhone.trim()) {
            errors.donorPhone = "يرجى إدخال رقم الهاتف";
        } else if (!isValidEgyptianPhone(donorPhone)) {
            errors.donorPhone = "يرجى إدخال رقم هاتف مصري صحيح (مثال: 01012345678)";
        }
        if (!zone) {
            errors.zone = "يرجى اختيار المنطقة";
        }
        if (addressText.trim().length < 10) {
            errors.addressText = "يرجى إدخال العنوان بالتفصيل (على الأقل 10 أحرف)";
        }

        setClientErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        if (isCampaignClosed || !validate()) {
            event.preventDefault();
        }
    };

    const renderStatusBanner = () => {
        if (campaignStatus === "before") {
            return (
                <StatusAlert variant="info" className="mb-6">
                    <p className="font-semibold">
                        التبرع بيفتح مع {SITE.campaignLabel}. سيب رقمك وهنكلمك.
                    </p>
                    <a
                        href={SITE.whatsapp}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-block font-semibold underline underline-offset-4 hover:opacity-80"
                    >
                        كلمنا على واتساب
                    </a>
                </StatusAlert>
            );
        }

        if (campaignStatus === "after") {
            return (
                <StatusAlert variant="warning" className="mb-6">
                    <p className="font-semibold">حملة رمضان خلصت. شكراً لكل اللي شارك.</p>
                    <a
                        href={SITE.whatsapp}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-block font-semibold underline underline-offset-4 hover:opacity-80"
                    >
                        كلمنا على واتساب
                    </a>
                </StatusAlert>
            );
        }

        if (isClosed) {
            return (
                <StatusAlert variant="warning" className="mb-6">
                    <p className="font-semibold">التبرع لإفطار اليوم مغلق</p>
                    <p className="mt-0.5 text-ink-2">تبرعك سيُسجل لإفطار الغد.</p>
                </StatusAlert>
            );
        }

        if (isAfterIftar) {
            return (
                <StatusAlert variant="info" className="mb-6">
                    <p className="font-semibold">التبرع مفتوح لإفطار الغد</p>
                    <p className="mt-0.5 text-ink-2">تبرعك سيصل للمحتاجين غداً إن شاء الله.</p>
                </StatusAlert>
            );
        }

        return (
            <StatusAlert variant="success" className="mb-6">
                <p className="font-semibold">التبرع مفتوح لإفطار اليوم</p>
                <p className="mt-0.5 text-ink-2">تبرعك سيصل للمحتاجين اليوم إن شاء الله.</p>
            </StatusAlert>
        );
    };

    const selectedZoneLabel = zone
        ? ZONE_LABELS[zone as keyof typeof ZONE_LABELS]
        : "—";

    return (
        <PageShell width="narrow">
            <BackLink className="mb-4" />

            <PageHeader
                compact
                title="تبرع بالطعام"
                subtitle="املأ البيانات ومتطوع هيوصلك."
            />

            {renderStatusBanner()}

            <div className="bg-surface rounded-[14px] border border-line p-5 md:p-8">
                {state.error && (
                    <StatusAlert variant="error" className="mb-6">
                        {state.error}
                    </StatusAlert>
                )}

                <form action={formAction} onSubmit={handleSubmit} noValidate className="space-y-6">
                    <input type="hidden" name="deliveryMethod" value="PICKUP" />
                    <input type="hidden" name="zone" value={zone} />
                    <input type="hidden" name="description" value={description} />
                    <input type="hidden" name="quantity" value={quantity} />

                    {/* Group 1: Donor Info */}
                    <fieldset className="space-y-5">
                        <legend className="text-h3 text-ink mb-4">بياناتك</legend>

                        <div>
                            <Label htmlFor="donor-name">
                                الاسم <span className="text-danger">*</span>
                            </Label>
                            <AuthInput
                                ref={nameInputRef}
                                id="donor-name"
                                name="donorName"
                                autoComplete="name"
                                maxLength={MAX_LENGTHS.name}
                                value={donorName}
                                onChange={(e) => {
                                    setDonorName(e.target.value);
                                    clearClientError("donorName");
                                }}
                                placeholder="اسمك الكريم"
                                aria-invalid={
                                    Boolean(clientErrors.donorName || state.fieldErrors?.donorName) ||
                                    undefined
                                }
                                aria-describedby={
                                    clientErrors.donorName || state.fieldErrors?.donorName
                                        ? "donor-name-error"
                                        : undefined
                                }
                                icon={<User className="size-5" />}
                            />
                            <FieldError
                                id="donor-name-error"
                                message={clientErrors.donorName || state.fieldErrors?.donorName}
                            />
                        </div>

                        <div>
                            <Label htmlFor="donor-phone">
                                رقم الموبايل <span className="text-danger">*</span>
                            </Label>
                            <AuthInput
                                id="donor-phone"
                                name="donorPhone"
                                type="tel"
                                inputMode="tel"
                                autoComplete="tel"
                                value={donorPhone}
                                onChange={(e) => {
                                    setDonorPhone(e.target.value);
                                    clearClientError("donorPhone");
                                }}
                                placeholder="01xxxxxxxxx"
                                dir="ltr"
                                className="text-start tabular-nums"
                                aria-invalid={
                                    Boolean(
                                        clientErrors.donorPhone || state.fieldErrors?.donorPhone
                                    ) || undefined
                                }
                                aria-describedby={
                                    clientErrors.donorPhone || state.fieldErrors?.donorPhone
                                        ? "donor-phone-error"
                                        : undefined
                                }
                                icon={<Phone className="size-5" />}
                            />
                            <FieldError
                                id="donor-phone-error"
                                message={clientErrors.donorPhone || state.fieldErrors?.donorPhone}
                            />
                        </div>
                    </fieldset>

                    {/* Group 2: Address */}
                    <div className="border-t border-line pt-6">
                        <fieldset className="space-y-5">
                            <legend className="text-h3 text-ink mb-4">العنوان</legend>

                            <div>
                                <Label htmlFor="donor-zone">
                                    المنطقة <span className="text-danger">*</span>
                                </Label>
                                <Select
                                    value={zone}
                                    onValueChange={(value) => {
                                        setZone(value);
                                        clearClientError("zone");
                                    }}
                                >
                                    <SelectTrigger
                                        id="donor-zone"
                                        className="w-full"
                                        aria-invalid={
                                            Boolean(clientErrors.zone || state.fieldErrors?.zone) ||
                                            undefined
                                        }
                                        aria-describedby={
                                            clientErrors.zone || state.fieldErrors?.zone
                                                ? "donor-zone-error"
                                                : undefined
                                        }
                                    >
                                        <SelectValue placeholder="اختر منطقتك" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {ZONE_GROUPS.map((group) => (
                                            <SelectGroup key={group.label}>
                                                <SelectLabel>{group.label}</SelectLabel>
                                                {group.zones.map((zoneKey) => (
                                                    <SelectItem key={zoneKey} value={zoneKey}>
                                                        {ZONE_LABELS[zoneKey]}
                                                    </SelectItem>
                                                ))}
                                            </SelectGroup>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FieldError
                                    id="donor-zone-error"
                                    message={clientErrors.zone || state.fieldErrors?.zone}
                                />
                            </div>

                            <div>
                                <Label htmlFor="donor-address">
                                    العنوان بالتفصيل <span className="text-danger">*</span>
                                </Label>
                                <Textarea
                                    id="donor-address"
                                    name="addressText"
                                    autoComplete="street-address"
                                    maxLength={MAX_LENGTHS.address}
                                    value={addressText}
                                    onChange={(e) => {
                                        setAddressText(e.target.value);
                                        clearClientError("addressText");
                                    }}
                                    placeholder="اسم الشارع، رقم العمارة، علامة مميزة..."
                                    rows={3}
                                    aria-invalid={
                                        Boolean(
                                            clientErrors.addressText || state.fieldErrors?.addressText
                                        ) || undefined
                                    }
                                    aria-describedby={
                                        clientErrors.addressText || state.fieldErrors?.addressText
                                            ? "donor-address-error"
                                            : undefined
                                    }
                                    className="resize-none"
                                />
                                <FieldError
                                    id="donor-address-error"
                                    message={clientErrors.addressText || state.fieldErrors?.addressText}
                                />
                            </div>
                        </fieldset>
                    </div>

                    {/* Group 3: Food */}
                    <div className="border-t border-line pt-6">
                        <fieldset className="space-y-4">
                            <legend className="text-h3 text-ink mb-4">الطعام</legend>

                            <div>
                                <Label htmlFor="meal-quantity">عدد الوجبات</Label>
                                <p className="text-small text-ink-2 mb-3">
                                    وجبة كاملة لإفطار صائم
                                </p>
                                <div className="flex items-center gap-3">
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        size="icon"
                                        aria-label="إنقاص عدد الوجبات"
                                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                                        className="size-12"
                                    >
                                        <Minus className="size-5" aria-hidden="true" />
                                    </Button>
                                    <output
                                        id="meal-quantity"
                                        aria-live="polite"
                                        className="w-16 h-12 rounded-[10px] bg-surface-2 border border-line flex items-center justify-center text-h3 font-bold text-ink tabular-nums"
                                    >
                                        {quantity}
                                    </output>
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        size="icon"
                                        aria-label="زيادة عدد الوجبات"
                                        onClick={() => setQuantity((q) => Math.min(100, q + 1))}
                                        className="size-12"
                                    >
                                        <Plus className="size-5" aria-hidden="true" />
                                    </Button>
                                </div>
                            </div>

                            <FieldError message={state.fieldErrors?.quantity} />
                            <FieldError message={state.fieldErrors?.description} />
                        </fieldset>
                    </div>

                    {/* Review Block */}
                    <div className="rounded-[10px] bg-surface-2 border border-line p-4 space-y-2.5">
                        <div className="flex items-center justify-between gap-2 pb-2 border-b border-line">
                            <h2 className="text-body font-semibold text-ink">راجع تبرعك</h2>
                            <button
                                type="button"
                                onClick={() => nameInputRef.current?.focus()}
                                className="text-small font-semibold text-brand-strong hover:text-brand underline-offset-4 hover:underline cursor-pointer rounded-[4px] focus-visible:outline-2 focus-visible:outline-brand"
                            >
                                تعديل
                            </button>
                        </div>
                        <dl className="space-y-2 text-small">
                            <div className="flex items-center justify-between gap-4">
                                <dt className="text-ink-2">الاسم</dt>
                                <dd className="text-ink font-semibold text-end">
                                    {donorName.trim() || "—"}
                                </dd>
                            </div>
                            <div className="flex items-center justify-between gap-4">
                                <dt className="text-ink-2">رقم الموبايل</dt>
                                <dd className="text-ink font-semibold tabular-nums" dir="ltr">
                                    {donorPhone.trim() || "—"}
                                </dd>
                            </div>
                            <div className="flex items-center justify-between gap-4">
                                <dt className="text-ink-2">المنطقة</dt>
                                <dd className="text-ink font-semibold text-end">
                                    {selectedZoneLabel}
                                </dd>
                            </div>
                            <div className="flex items-center justify-between gap-4 pt-2 border-t border-line">
                                <dt className="text-ink-2">عدد الوجبات</dt>
                                <dd className="text-brand-strong font-bold tabular-nums">
                                    {quantity} وجبة
                                </dd>
                            </div>
                        </dl>
                    </div>

                    <Button
                        type="submit"
                        size="xl"
                        disabled={isPending || isCampaignClosed}
                        className="w-full"
                    >
                        {isPending ? (
                            <>
                                <Loader2 className="size-5 animate-spin" aria-hidden="true" />
                                جاري الإرسال...
                            </>
                        ) : (
                            "إرسال التبرع"
                        )}
                    </Button>
                </form>

                <p className="mt-5 text-center text-caption text-ink-3">
                    بياناتك آمنة ولن يتم مشاركتها مع أي جهة خارجية
                </p>
            </div>
        </PageShell>
    );
}
