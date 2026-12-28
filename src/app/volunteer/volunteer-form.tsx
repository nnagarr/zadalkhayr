"use client";

import { useActionState, useMemo, useState } from "react";
import { Bike, Car, IdCard, Loader2, UserPlus } from "lucide-react";
import type { VehicleType } from "@prisma/client";
import { AuthInput } from "@/components/auth-shell";
import { FieldError, StatusAlert } from "@/components/form-feedback";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import {
    GENDER_LABELS,
    VEHICLE_TYPE_LABELS,
    ZONE_GROUPS,
    ZONE_LABELS,
} from "@/lib/constants";
import { calculateAge, MAX_LENGTHS } from "@/lib/validation-helpers";
import { registerAsVolunteer, type VolunteerRegistrationState } from "./actions";

const VEHICLE_ICONS: Record<VehicleType, React.ComponentType<{ className?: string }>> = {
    CAR: Car,
    MOTORCYCLE: Bike,
    BICYCLE: Bike,
};

export function VolunteerRegistrationForm() {
    const [state, formAction, isPending] = useActionState<VolunteerRegistrationState, FormData>(
        registerAsVolunteer,
        null
    );
    const [vehicleType, setVehicleType] = useState("");
    const [gender, setGender] = useState("");
    const [zone, setZone] = useState("");
    const [dateOfBirth, setDateOfBirth] = useState("");
    const [consentAccepted, setConsentAccepted] = useState(false);
    const [consentError, setConsentError] = useState<string | null>(null);

    const age = useMemo(() => {
        if (!dateOfBirth) return null;
        const parsed = new Date(dateOfBirth);
        if (Number.isNaN(parsed.getTime())) return null;
        return calculateAge(parsed);
    }, [dateOfBirth]);

    const isAdult = age !== null && age >= 18;
    const isUnderAge = age !== null && age >= 0 && age < 18;
    const fieldErrors = typeof state?.error === "object" && state.error !== null ? state.error : {};

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        if (!consentAccepted) {
            event.preventDefault();
            setConsentError("يرجى الموافقة على استخدام بياناتك لأغراض التطوع للمتابعة.");
            return;
        }
        setConsentError(null);
    };

    return (
        <form action={formAction} onSubmit={handleSubmit} className="space-y-6">
            {/* Group 1: Personal Info */}
            <fieldset className="space-y-5">
                <legend className="text-h3 text-ink mb-4">بياناتك</legend>

                <div>
                    <Label htmlFor="dateOfBirth">
                        تاريخ الميلاد <span className="text-danger">*</span>
                    </Label>
                    <Input
                        type="date"
                        id="dateOfBirth"
                        name="dateOfBirth"
                        dir="ltr"
                        value={dateOfBirth}
                        onChange={(e) => setDateOfBirth(e.target.value)}
                        required
                        aria-invalid={Boolean(fieldErrors.dateOfBirth?.[0]) || undefined}
                        className="text-start tabular-nums"
                    />
                    {age !== null && age >= 0 && (
                        <p className="mt-1.5 text-small text-ink-2 tabular-nums">
                            العمر: {age} سنة
                        </p>
                    )}
                    <FieldError message={fieldErrors.dateOfBirth} />
                </div>

                {/* National ID slot (reserved to avoid layout jump when toggling age) */}
                <div className="min-h-[92px]">
                    {isAdult ? (
                        <div>
                            <Label htmlFor="nationalId">
                                رقم البطاقة القومية <span className="text-danger">*</span>
                            </Label>
                            <AuthInput
                                type="text"
                                id="nationalId"
                                name="nationalId"
                                inputMode="numeric"
                                pattern="[0-9]{14}"
                                maxLength={14}
                                required
                                placeholder="أدخل رقم البطاقة المكون من 14 رقم"
                                dir="ltr"
                                className="text-start tabular-nums"
                                aria-invalid={Boolean(fieldErrors.nationalId?.[0]) || undefined}
                                aria-describedby="nationalId-hint"
                                icon={<IdCard className="size-5" />}
                            />
                            <p id="nationalId-hint" className="mt-1.5 text-small text-ink-2">
                                بنحتاجه للتأكد من الهوية قبل التوصيل، ومش بيظهر لأي متطوع تاني.
                            </p>
                            <FieldError message={fieldErrors.nationalId} />
                        </div>
                    ) : isUnderAge ? (
                        <StatusAlert variant="warning">
                            محتاجينك تكمل 18 سنة قبل التطوع.
                        </StatusAlert>
                    ) : (
                        <div className="rounded-[10px] border border-dashed border-line bg-surface-2/60 p-4 text-small text-ink-2">
                            سيظهر حقل رقم البطاقة القومية تلقائياً للمتطوعين بعمر 18 سنة فأكثر.
                        </div>
                    )}
                </div>

                <div>
                    <Label htmlFor="gender">
                        النوع <span className="text-danger">*</span>
                    </Label>
                    <input type="hidden" name="gender" value={gender} />
                    <Select value={gender} onValueChange={setGender} required>
                        <SelectTrigger
                            id="gender"
                            className="w-full"
                            aria-invalid={Boolean(fieldErrors.gender?.[0]) || undefined}
                        >
                            <SelectValue placeholder="اختر النوع" />
                        </SelectTrigger>
                        <SelectContent>
                            {Object.entries(GENDER_LABELS).map(([value, label]) => (
                                <SelectItem key={value} value={value}>
                                    {label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <FieldError message={fieldErrors.gender} />
                </div>
            </fieldset>

            {/* Group 2: Delivery */}
            <div className="border-t border-line pt-6">
                <fieldset className="space-y-5">
                    <legend className="text-h3 text-ink mb-4">التوصيل</legend>

                    <div className="space-y-2">
                        <p className="text-body font-semibold text-ink">
                            نوع المركبة <span className="text-danger">*</span>
                        </p>
                        <div className="grid grid-cols-3 gap-2 sm:gap-3" role="radiogroup" aria-label="نوع المركبة">
                            {(Object.entries(VEHICLE_TYPE_LABELS) as [VehicleType, string][]).map(
                                ([value, label]) => {
                                    const Icon = VEHICLE_ICONS[value];
                                    const selected = vehicleType === value;
                                    return (
                                        <label
                                            key={value}
                                            className={`p-2.5 sm:p-4 rounded-[10px] border-2 text-center transition-colors cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand has-[:focus-visible]:outline-offset-2 ${
                                                selected
                                                    ? "border-brand bg-brand-soft"
                                                    : "border-line bg-surface hover:bg-surface-2"
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                name="vehicleType"
                                                value={value}
                                                checked={selected}
                                                onChange={() => setVehicleType(value)}
                                                className="sr-only"
                                                required
                                            />
                                            <span
                                                className={`size-9 sm:size-10 mx-auto rounded-[10px] flex items-center justify-center mb-1.5 sm:mb-2 ${
                                                    selected
                                                        ? "bg-surface text-brand"
                                                        : "bg-surface-2 text-ink-2"
                                                }`}
                                                aria-hidden="true"
                                            >
                                                <Icon className="size-4 sm:size-5" />
                                            </span>
                                            <span
                                                className={`block text-[13px] sm:text-small font-semibold leading-tight ${
                                                    selected ? "text-brand-strong" : "text-ink"
                                                }`}
                                            >
                                                {label}
                                            </span>
                                        </label>
                                    );
                                }
                            )}
                        </div>
                        <FieldError message={fieldErrors.vehicleType} />
                    </div>

                    <div>
                        <Label htmlFor="zone">
                            المنطقة <span className="text-danger">*</span>
                        </Label>
                        <input type="hidden" name="zone" value={zone} />
                        <Select value={zone} onValueChange={setZone} required>
                            <SelectTrigger
                                id="zone"
                                className="w-full"
                                aria-invalid={Boolean(fieldErrors.zone?.[0]) || undefined}
                            >
                                <SelectValue placeholder="اختر المنطقة" />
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
                        <FieldError message={fieldErrors.zone} />
                    </div>
                </fieldset>
            </div>

            {/* Group 3: Address */}
            <div className="border-t border-line pt-6">
                <fieldset className="space-y-4">
                    <legend className="text-h3 text-ink mb-4">العنوان</legend>

                    <div>
                        <Label htmlFor="addressText">
                            العنوان التفصيلي <span className="text-danger">*</span>
                        </Label>
                        <Textarea
                            id="addressText"
                            name="addressText"
                            autoComplete="street-address"
                            rows={3}
                            maxLength={MAX_LENGTHS.address}
                            required
                            placeholder="أدخل عنوانك التفصيلي (الشارع، العمارة، الشقة...)"
                            aria-invalid={Boolean(fieldErrors.addressText?.[0]) || undefined}
                            className="resize-none"
                        />
                        <FieldError message={fieldErrors.addressText} />
                    </div>
                </fieldset>
            </div>

            {/* Client-side consent */}
            <div className="border-t border-line pt-5">
                <label className="flex items-start gap-3 py-1 min-h-11 cursor-pointer">
                    <input
                        type="checkbox"
                        checked={consentAccepted}
                        onChange={(e) => {
                            setConsentAccepted(e.target.checked);
                            if (e.target.checked) setConsentError(null);
                        }}
                        className="mt-1 size-5 rounded-[4px] border-line accent-brand focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2 shrink-0"
                    />
                    <span className="text-small text-ink">
                        أوافق على استخدام بياناتي لأغراض التطوع فقط.
                    </span>
                </label>
                <FieldError message={consentError ?? undefined} />
            </div>

            {typeof state?.error === "string" && (
                <StatusAlert variant="error">{state.error}</StatusAlert>
            )}

            <Button type="submit" size="xl" disabled={isPending} className="w-full">
                {isPending ? (
                    <>
                        <Loader2 className="size-5 animate-spin" aria-hidden="true" />
                        جاري التسجيل...
                    </>
                ) : (
                    <>
                        <UserPlus className="size-5" aria-hidden="true" />
                        التسجيل كمتطوع
                    </>
                )}
            </Button>
        </form>
    );
}
