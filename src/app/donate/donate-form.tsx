"use client";

import { useActionState, useRef, useState } from "react";
import { Loader2, Phone, User } from "lucide-react";
import { AuthInput } from "@/components/auth-shell";
import { FieldError, StatusAlert } from "@/components/form-feedback";
import { BackLink, PageHeader, PageShell } from "@/components/page-shell";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ZONE_LABELS } from "@/lib/constants";
import { isValidEgyptianPhone, MAX_LENGTHS } from "@/lib/validation-helpers";
import { submitDonation, type DonationFormState } from "./actions";

const initialState: DonationFormState = { success: false };

interface DonateFormProps {
    initialName?: string;
    initialPhone?: string;
    isClosed?: boolean;
    isAfterIftar?: boolean;
}

function StepIndicator({ currentStep, totalSteps }: { currentStep: number; totalSteps: number }) {
    return (
        <div
            className="flex items-center justify-center gap-2 mb-8"
            role="list"
            aria-label={`الخطوة ${currentStep} من ${totalSteps}`}
        >
            {Array.from({ length: totalSteps }, (_, i) => {
                const isCurrent = i + 1 === currentStep;
                const isCompleted = i + 1 < currentStep;
                return (
                    <div
                        key={i}
                        role="listitem"
                        aria-current={isCurrent ? "step" : undefined}
                        className={`h-2 rounded-full transition-all duration-300 ${
                            isCurrent
                                ? "w-8 bg-amber-500"
                                : isCompleted
                                  ? "w-2 bg-amber-500/50"
                                  : "w-2 bg-white/20"
                        }`}
                    />
                );
            })}
        </div>
    );
}

export function DonateForm({
    initialName = "",
    initialPhone = "",
    isClosed = false,
    isAfterIftar = false,
}: DonateFormProps) {
    const [state, formAction, isPending] = useActionState(submitDonation, initialState);
    const [step, setStep] = useState(1);
    const [quantity, setQuantity] = useState(1);
    const [donorName, setDonorName] = useState(initialName);
    const [donorPhone, setDonorPhone] = useState(initialPhone);
    const [zone, setZone] = useState("");
    const [addressText, setAddressText] = useState("");
    const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
    const step1HeadingRef = useRef<HTMLHeadingElement>(null);
    const step2HeadingRef = useRef<HTMLHeadingElement>(null);

    const description = "وجبة كاملة";

    const hasServerStep1Error = Boolean(
        state.fieldErrors?.donorName ||
            state.fieldErrors?.donorPhone ||
            state.fieldErrors?.zone ||
            state.fieldErrors?.addressText
    );

    // Derive visible step so server errors for step 1 automatically bring it back into view
    const visibleStep = hasServerStep1Error ? 1 : step;

    const clearClientError = (field: string) => {
        setClientErrors((prev) => {
            if (!prev[field]) return prev;
            const next = { ...prev };
            delete next[field];
            return next;
        });
    };

    const validateStep1 = (): boolean => {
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

    const nextStep = () => {
        if (validateStep1()) {
            setClientErrors({});
            setStep(2);
            window.scrollTo({ top: 0, behavior: "smooth" });
            requestAnimationFrame(() => step2HeadingRef.current?.focus());
        }
    };

    const prevStep = () => {
        setStep(1);
        window.scrollTo({ top: 0, behavior: "smooth" });
        requestAnimationFrame(() => step1HeadingRef.current?.focus());
    };

    const statusBanner = isClosed
        ? {
              wrapper: "bg-amber-500/10 border-amber-500/30",
              dot: "bg-amber-500",
              titleClass: "text-amber-400",
              title: "التبرع لإفطار اليوم مغلق",
              subtitle: (
                  <>
                      تبرعك سيُسجل لإفطار{" "}
                      <span className="text-amber-400 font-medium">الغد</span>
                  </>
              ),
          }
        : isAfterIftar
          ? {
                wrapper: "bg-teal-500/10 border-teal-500/30",
                dot: "bg-teal-400",
                titleClass: "text-teal-400",
                title: "التبرع مفتوح لإفطار الغد",
                subtitle: "تبرعك سيصل للمحتاجين غداً إن شاء الله",
            }
          : {
                wrapper: "bg-green-500/10 border-green-500/30",
                dot: "bg-green-400",
                titleClass: "text-green-400",
                title: "التبرع مفتوح لإفطار اليوم",
                subtitle: "تبرعك سيصل للمحتاجين اليوم إن شاء الله",
            };

    return (
        <PageShell width="narrow" glow="amber">
            <div className="flex justify-center">
                <BackLink className="mb-4" />
            </div>

            <PageHeader
                compact
                title={
                    <>
                        تبرع{" "}
                        <span className="text-transparent bg-clip-text bg-gradient-to-l from-amber-300 to-amber-500">
                            بالطعام
                        </span>
                    </>
                }
                subtitle="ساهم في إطعام المحتاجين في رمضان - متطوعونا يصلون لبابك"
            />

            <div
                className={`mb-6 p-4 rounded-2xl border backdrop-blur-sm ${statusBanner.wrapper}`}
            >
                <div className="flex items-center justify-center gap-3">
                    <div
                        className={`w-3 h-3 rounded-full animate-pulse shrink-0 ${statusBanner.dot}`}
                        aria-hidden="true"
                    />
                    <div className="text-center">
                        <p className={`font-bold ${statusBanner.titleClass}`}>
                            {statusBanner.title}
                        </p>
                        <p className="text-sm text-white/65 mt-1">{statusBanner.subtitle}</p>
                    </div>
                </div>
            </div>

            <div className="bg-white/5 backdrop-blur-sm rounded-3xl border border-white/10 p-6 md:p-8">
                <StepIndicator currentStep={visibleStep} totalSteps={2} />

                {state.error && (
                    <StatusAlert variant="error" className="mb-6">
                        {state.error}
                    </StatusAlert>
                )}

                <form action={formAction}>
                    <input type="hidden" name="donorName" value={donorName} />
                    <input type="hidden" name="donorPhone" value={donorPhone} />
                    <input type="hidden" name="deliveryMethod" value="PICKUP" />
                    <input type="hidden" name="zone" value={zone} />
                    <input type="hidden" name="addressText" value={addressText} />
                    <input type="hidden" name="description" value={description} />
                    <input type="hidden" name="quantity" value={quantity} />

                    {/* Step 1: Personal Info & Address */}
                    <div className={visibleStep === 1 ? "block" : "hidden"}>
                        <h2
                            ref={step1HeadingRef}
                            tabIndex={-1}
                            className="text-xl font-bold text-white mb-6 flex items-center gap-3 outline-none"
                        >
                            <span className="w-8 h-8 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center text-sm">
                                1
                            </span>
                            بياناتك وعنوان الاستلام
                        </h2>

                        <div className="space-y-5">
                            <div className="space-y-2">
                                <Label htmlFor="donor-name">
                                    الاسم <span className="text-red-400">*</span>
                                </Label>
                                <AuthInput
                                    id="donor-name"
                                    autoComplete="name"
                                    maxLength={MAX_LENGTHS.name}
                                    value={donorName}
                                    onChange={(e) => {
                                        setDonorName(e.target.value);
                                        clearClientError("donorName");
                                    }}
                                    placeholder="اسمك الكريم"
                                    aria-invalid={Boolean(clientErrors.donorName || state.fieldErrors?.donorName) || undefined}
                                    aria-describedby={clientErrors.donorName || state.fieldErrors?.donorName ? "donor-name-error" : undefined}
                                    icon={<User className="w-5 h-5" />}
                                />
                                <FieldError
                                    id="donor-name-error"
                                    message={clientErrors.donorName || state.fieldErrors?.donorName}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="donor-phone">
                                    رقم الهاتف <span className="text-red-400">*</span>
                                </Label>
                                <AuthInput
                                    id="donor-phone"
                                    type="tel"
                                    autoComplete="tel"
                                    value={donorPhone}
                                    onChange={(e) => {
                                        setDonorPhone(e.target.value);
                                        clearClientError("donorPhone");
                                    }}
                                    placeholder="01xxxxxxxxx"
                                    dir="ltr"
                                    className="text-left"
                                    aria-invalid={Boolean(clientErrors.donorPhone || state.fieldErrors?.donorPhone) || undefined}
                                    aria-describedby={clientErrors.donorPhone || state.fieldErrors?.donorPhone ? "donor-phone-error" : undefined}
                                    icon={<Phone className="w-5 h-5" />}
                                />
                                <FieldError
                                    id="donor-phone-error"
                                    message={clientErrors.donorPhone || state.fieldErrors?.donorPhone}
                                />
                            </div>

                            <div className="h-px bg-white/10 my-4" />

                            <div className="space-y-2">
                                <Label htmlFor="donor-zone">
                                    المنطقة <span className="text-red-400">*</span>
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
                                        className="w-full h-12"
                                        aria-invalid={Boolean(clientErrors.zone || state.fieldErrors?.zone) || undefined}
                                        aria-describedby={clientErrors.zone || state.fieldErrors?.zone ? "donor-zone-error" : undefined}
                                    >
                                        <SelectValue placeholder="اختر منطقتك" />
                                    </SelectTrigger>
                                    <SelectContent className="max-h-60">
                                        {Object.entries(ZONE_LABELS).map(([value, label]) => (
                                            <SelectItem key={value} value={value}>
                                                {label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FieldError
                                    id="donor-zone-error"
                                    message={clientErrors.zone || state.fieldErrors?.zone}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="donor-address">
                                    العنوان بالتفصيل <span className="text-red-400">*</span>
                                </Label>
                                <Textarea
                                    id="donor-address"
                                    autoComplete="street-address"
                                    maxLength={MAX_LENGTHS.address}
                                    value={addressText}
                                    onChange={(e) => {
                                        setAddressText(e.target.value);
                                        clearClientError("addressText");
                                    }}
                                    placeholder="اسم الشارع، رقم العمارة، علامة مميزة..."
                                    rows={3}
                                    aria-invalid={Boolean(clientErrors.addressText || state.fieldErrors?.addressText) || undefined}
                                    aria-describedby={clientErrors.addressText || state.fieldErrors?.addressText ? "donor-address-error" : undefined}
                                    className="resize-none"
                                />
                                <FieldError
                                    id="donor-address-error"
                                    message={clientErrors.addressText || state.fieldErrors?.addressText}
                                />
                            </div>
                        </div>

                        <Button type="button" size="lg" onClick={nextStep} className="w-full mt-8 text-base">
                            التالي
                        </Button>
                    </div>

                    {/* Step 2: Meal Quantity & Summary */}
                    <div className={visibleStep === 2 ? "block" : "hidden"}>
                        <h2
                            ref={step2HeadingRef}
                            tabIndex={-1}
                            className="text-xl font-bold text-white mb-6 flex items-center gap-3 outline-none"
                        >
                            <span className="w-8 h-8 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center text-sm">
                                2
                            </span>
                            تفاصيل الطعام
                        </h2>

                        <div className="space-y-8">
                            <div className="space-y-4">
                                <div className="text-center">
                                    <h3 className="text-lg font-bold text-white">
                                        كم عدد الوجبات؟
                                    </h3>
                                    <p className="text-white/60 text-sm mt-1">
                                        وجبة كاملة لإفطار صائم
                                    </p>
                                </div>

                                <div className="flex items-center justify-center gap-4">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon-lg"
                                        aria-label="إنقاص عدد الوجبات"
                                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                                        className="w-14 h-14 rounded-2xl text-2xl"
                                    >
                                        −
                                    </Button>
                                    <div className="w-24 h-16 rounded-2xl bg-amber-500/20 border-2 border-amber-500/50 flex items-center justify-center shadow-lg shadow-amber-500/15">
                                        <span className="text-3xl font-bold text-amber-400 tabular-nums">
                                            {quantity}
                                        </span>
                                    </div>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon-lg"
                                        aria-label="زيادة عدد الوجبات"
                                        onClick={() => setQuantity((q) => Math.min(100, q + 1))}
                                        className="w-14 h-14 rounded-2xl text-2xl"
                                    >
                                        +
                                    </Button>
                                </div>
                            </div>

                            <FieldError message={state.fieldErrors?.quantity} className="justify-center" />
                            <FieldError message={state.fieldErrors?.description} className="justify-center" />

                            <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3 text-sm">
                                <h4 className="font-bold text-white/85 border-b border-white/5 pb-2 mb-2">
                                    ملخص التبرع
                                </h4>
                                <div className="flex justify-between text-white/65">
                                    <span>الاسم</span>
                                    <span className="text-white">{donorName}</span>
                                </div>
                                <div className="flex justify-between text-white/65">
                                    <span>الهاتف</span>
                                    <span className="text-white font-mono" dir="ltr">
                                        {donorPhone}
                                    </span>
                                </div>
                                {zone && (
                                    <div className="flex justify-between text-white/65">
                                        <span>المنطقة</span>
                                        <span className="text-white">
                                            {ZONE_LABELS[zone as keyof typeof ZONE_LABELS]}
                                        </span>
                                    </div>
                                )}
                                <div className="flex justify-between text-amber-400/90 font-medium pt-2 border-t border-white/5">
                                    <span>إجمالي الوجبات</span>
                                    <span className="text-amber-400 font-bold">{quantity} وجبة</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-3 mt-8">
                            <Button
                                type="button"
                                variant="outline"
                                size="lg"
                                onClick={prevStep}
                                className="px-6"
                            >
                                السابق
                            </Button>
                            <Button
                                type="submit"
                                size="lg"
                                disabled={isPending}
                                className="flex-1 text-base"
                            >
                                {isPending ? (
                                    <>
                                        <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                                        جاري الإرسال...
                                    </>
                                ) : (
                                    "إرسال التبرع"
                                )}
                            </Button>
                        </div>
                    </div>
                </form>

                <p className="mt-6 text-center text-xs text-white/55">
                    بياناتك آمنة ولن يتم مشاركتها مع أي جهة خارجية
                </p>
            </div>
        </PageShell>
    );
}
