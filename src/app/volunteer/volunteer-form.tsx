"use client";

import { useActionState, useMemo, useState } from "react";
import { Bike, Car, Footprints, IdCard, Loader2, UserPlus } from "lucide-react";
import type { VehicleType } from "@prisma/client";
import { AuthInput } from "@/components/auth-shell";
import { FieldError, StatusAlert } from "@/components/form-feedback";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { GENDER_LABELS, VEHICLE_TYPE_LABELS, ZONE_LABELS } from "@/lib/constants";
import { calculateAge, MAX_LENGTHS } from "@/lib/validation-helpers";
import { registerAsVolunteer, type VolunteerRegistrationState } from "./actions";

const VEHICLE_ICONS: Record<VehicleType, React.ComponentType<{ className?: string }>> = {
    CAR: Car,
    MOTORCYCLE: Bike,
    BICYCLE: Bike,
    WALKING: Footprints,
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

    const age = useMemo(() => {
        if (!dateOfBirth) return null;
        const parsed = new Date(dateOfBirth);
        if (Number.isNaN(parsed.getTime())) return null;
        return calculateAge(parsed);
    }, [dateOfBirth]);

    const isAdult = age !== null && age >= 18;
    const fieldErrors = typeof state?.error === "object" && state.error !== null ? state.error : {};

    return (
        <form action={formAction} className="space-y-6">
            {/* Date of Birth */}
            <div className="space-y-2">
                <Label htmlFor="dateOfBirth">
                    تاريخ الميلاد <span className="text-red-400">*</span>
                </Label>
                <Input
                    type="date"
                    id="dateOfBirth"
                    name="dateOfBirth"
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    required
                    aria-invalid={Boolean(fieldErrors.dateOfBirth?.[0]) || undefined}
                    className="h-12"
                />
                {age !== null && age >= 0 && (
                    <p className="text-sm text-white/60">العمر: {age} سنة</p>
                )}
                <FieldError message={fieldErrors.dateOfBirth} />
            </div>

            {/* National ID (18+ only) */}
            {isAdult && (
                <div className="space-y-2">
                    <Label htmlFor="nationalId">
                        رقم البطاقة القومية <span className="text-red-400">*</span>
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
                        className="text-left"
                        aria-invalid={Boolean(fieldErrors.nationalId?.[0]) || undefined}
                        icon={<IdCard className="w-5 h-5" />}
                    />
                    <FieldError message={fieldErrors.nationalId} />
                </div>
            )}

            {/* Vehicle Type */}
            <fieldset className="space-y-3">
                <legend className="text-sm font-medium text-white/85">
                    نوع المركبة <span className="text-red-400">*</span>
                </legend>
                <div className="grid grid-cols-2 gap-3">
                    {(Object.entries(VEHICLE_TYPE_LABELS) as [VehicleType, string][]).map(
                        ([value, label]) => {
                            const Icon = VEHICLE_ICONS[value];
                            const selected = vehicleType === value;
                            return (
                                <button
                                    key={value}
                                    type="button"
                                    aria-pressed={selected}
                                    onClick={() => setVehicleType(value)}
                                    className={`p-4 rounded-xl border-2 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                                        selected
                                            ? "border-teal-500 bg-teal-500/15"
                                            : "border-white/10 hover:border-teal-500/50 bg-white/5"
                                    }`}
                                >
                                    <div
                                        className={`w-10 h-10 mx-auto rounded-xl flex items-center justify-center mb-2 ${
                                            selected
                                                ? "bg-teal-500/20 text-teal-400"
                                                : "bg-white/10 text-white/60"
                                        }`}
                                        aria-hidden="true"
                                    >
                                        <Icon className="w-6 h-6" />
                                    </div>
                                    <p
                                        className={`text-sm font-medium ${
                                            selected ? "text-white" : "text-white/75"
                                        }`}
                                    >
                                        {label}
                                    </p>
                                </button>
                            );
                        }
                    )}
                </div>
                <input type="hidden" name="vehicleType" value={vehicleType} />
                <FieldError message={fieldErrors.vehicleType} />
            </fieldset>

            {/* Gender */}
            <div className="space-y-2">
                <Label htmlFor="gender">
                    النوع <span className="text-red-400">*</span>
                </Label>
                <input type="hidden" name="gender" value={gender} />
                <Select value={gender} onValueChange={setGender} required>
                    <SelectTrigger
                        id="gender"
                        className="w-full h-12"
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

            {/* Zone */}
            <div className="space-y-2">
                <Label htmlFor="zone">
                    المنطقة <span className="text-red-400">*</span>
                </Label>
                <input type="hidden" name="zone" value={zone} />
                <Select value={zone} onValueChange={setZone} required>
                    <SelectTrigger
                        id="zone"
                        className="w-full h-12"
                        aria-invalid={Boolean(fieldErrors.zone?.[0]) || undefined}
                    >
                        <SelectValue placeholder="اختر المنطقة" />
                    </SelectTrigger>
                    <SelectContent className="max-h-60">
                        {Object.entries(ZONE_LABELS).map(([value, label]) => (
                            <SelectItem key={value} value={value}>
                                {label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <FieldError message={fieldErrors.zone} />
            </div>

            {/* Address */}
            <div className="space-y-2">
                <Label htmlFor="addressText">
                    العنوان التفصيلي <span className="text-red-400">*</span>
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

            {typeof state?.error === "string" && (
                <StatusAlert variant="error">{state.error}</StatusAlert>
            )}

            <Button type="submit" variant="teal" size="xl" disabled={isPending} className="w-full">
                {isPending ? (
                    <>
                        <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                        جاري التسجيل...
                    </>
                ) : (
                    <>
                        <UserPlus className="w-5 h-5" aria-hidden="true" />
                        التسجيل كمتطوع
                    </>
                )}
            </Button>
        </form>
    );
}
