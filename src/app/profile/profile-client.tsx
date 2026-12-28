"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Check, Clock, IdCard, Lock, Package, User, X } from "lucide-react";
import type { DonationStatus, VehicleType, Zone } from "@prisma/client";
import { EmptyState } from "@/components/empty-state";
import { FieldError, StatusAlert } from "@/components/form-feedback";
import { Badge } from "@/components/ui/badge";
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
import { signOutAction } from "@/lib/auth-actions";
import {
    STATUS_COLORS,
    STATUS_LABELS,
    VEHICLE_TYPE_LABELS,
    ZONE_GROUPS,
    ZONE_LABELS,
} from "@/lib/constants";
import { formatCairoDate, formatScheduledDate } from "@/lib/egypt-time";
import { toWesternDigits } from "@/lib/utils";
import { MAX_LENGTHS } from "@/lib/validation-helpers";
import {
    changePassword,
    updateProfile,
    updateVolunteerProfile,
    type ProfileFormState,
} from "./actions";

export interface ProfileUserDTO {
    id: string;
    name: string;
    phone: string;
    role: string;
    vehicleType: VehicleType | null;
    zone: Zone | null;
    addressText: string | null;
    createdAt: Date;
}

export interface ProfileDonationDTO {
    id: string;
    quantity: number;
    description: string;
    status: DonationStatus;
    createdAt: Date;
    scheduledDate: Date;
}

interface ProfileClientProps {
    user: ProfileUserDTO;
    donations: ProfileDonationDTO[];
    donationsCount: number;
}

const initialState: ProfileFormState = {
    error: undefined,
    success: undefined,
};

function getFieldErrors(error: ProfileFormState["error"]) {
    return typeof error === "object" && error !== null ? error : {};
}

function FormStatus({ state }: { state: ProfileFormState }) {
    return (
        <>
            {state.success && <StatusAlert variant="success">{state.success}</StatusAlert>}
            {typeof state.error === "string" && (
                <StatusAlert variant="error">{state.error}</StatusAlert>
            )}
        </>
    );
}

export function ProfileClient({ user, donations, donationsCount }: ProfileClientProps) {
    const [profileState, profileAction, isProfilePending] = useActionState(
        updateProfile,
        initialState
    );
    const [passwordState, passwordAction, isPasswordPending] = useActionState(
        changePassword,
        initialState
    );
    const [volunteerState, volunteerAction, isVolunteerPending] = useActionState(
        updateVolunteerProfile,
        initialState
    );

    const profileErrors = getFieldErrors(profileState.error);
    const passwordErrors = getFieldErrors(passwordState.error);
    const volunteerErrors = getFieldErrors(volunteerState.error);

    return (
        <div className="space-y-6">
            {/* Header Card */}
            <div className="bg-surface rounded-[12px] border border-line p-4 sm:p-5 flex flex-col md:flex-row items-center gap-4">
                <div className="size-14 rounded-full bg-brand-soft text-brand-strong flex items-center justify-center text-h2 font-bold shrink-0">
                    {user.name.charAt(0)}
                </div>
                <div className="text-center md:text-start space-y-1 flex-1">
                    <h1 className="text-h2 text-ink">{user.name}</h1>
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 text-caption text-ink-2">
                        <span dir="ltr" className="tabular-nums text-start">
                            {user.phone}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>عضو منذ {toWesternDigits(formatCairoDate(user.createdAt, "long"))}</span>
                    </div>
                </div>
                <div className="bg-surface-2 rounded-[10px] border border-line px-4 py-2.5 text-center min-w-[110px]">
                    <p className="text-h2 font-bold text-brand tabular-nums">{donationsCount}</p>
                    <p className="text-caption text-ink-2">تبرع مساهم</p>
                </div>
            </div>

            <div className="grid md:grid-cols-2 gap-5">
                {/* Edit Profile Form */}
                <div className="bg-surface rounded-[12px] border border-line p-4 sm:p-5">
                    <h2 className="text-h3 text-ink mb-5 flex items-center gap-2">
                        <User className="size-5 text-brand" aria-hidden="true" />
                        بياناتك
                    </h2>

                    <form action={profileAction} className="space-y-4">
                        <div>
                            <Label htmlFor="profile-name">الاسم</Label>
                            <Input
                                id="profile-name"
                                name="name"
                                maxLength={MAX_LENGTHS.name}
                                defaultValue={user.name}
                                aria-invalid={Boolean(profileErrors.name?.[0]) || undefined}
                                aria-describedby={profileErrors.name?.[0] ? "profile-name-error" : undefined}
                            />
                            <FieldError id="profile-name-error" message={profileErrors.name} />
                        </div>

                        <div>
                            <Label htmlFor="profile-phone">رقم الهاتف (لا يمكن تغييره)</Label>
                            <Input
                                id="profile-phone"
                                value={user.phone}
                                disabled
                                className="text-start tabular-nums bg-surface-2"
                                dir="ltr"
                            />
                        </div>

                        <FormStatus state={profileState} />

                        <Button
                            type="submit"
                            size="lg"
                            disabled={isProfilePending}
                            className="w-full"
                        >
                            {isProfilePending ? "جاري الحفظ..." : "حفظ التغييرات"}
                        </Button>
                    </form>
                </div>

                {/* Change Password Form */}
                <div className="bg-surface rounded-[12px] border border-line p-4 sm:p-5">
                    <h2 className="text-h3 text-ink mb-5 flex items-center gap-2">
                        <Lock className="size-5 text-brand" aria-hidden="true" />
                        كلمة المرور
                    </h2>

                    <form action={passwordAction} className="space-y-4">
                        <div>
                            <Label htmlFor="current-password">كلمة المرور الحالية</Label>
                            <Input
                                id="current-password"
                                name="currentPassword"
                                type="password"
                                autoComplete="current-password"
                                aria-invalid={Boolean(passwordErrors.currentPassword?.[0]) || undefined}
                            />
                            <FieldError message={passwordErrors.currentPassword} />
                        </div>

                        <div>
                            <Label htmlFor="new-password">كلمة المرور الجديدة</Label>
                            <Input
                                id="new-password"
                                name="newPassword"
                                type="password"
                                autoComplete="new-password"
                                aria-invalid={Boolean(passwordErrors.newPassword?.[0]) || undefined}
                            />
                            <FieldError message={passwordErrors.newPassword} />
                        </div>

                        <div>
                            <Label htmlFor="confirm-password">تأكيد كلمة المرور الجديدة</Label>
                            <Input
                                id="confirm-password"
                                name="confirmPassword"
                                type="password"
                                autoComplete="new-password"
                                aria-invalid={Boolean(passwordErrors.confirmPassword?.[0]) || undefined}
                            />
                            <FieldError message={passwordErrors.confirmPassword} />
                        </div>

                        <FormStatus state={passwordState} />

                        <Button
                            type="submit"
                            variant="secondary"
                            size="lg"
                            disabled={isPasswordPending}
                            className="w-full"
                        >
                            {isPasswordPending ? "جاري التغيير..." : "تغيير كلمة المرور"}
                        </Button>
                    </form>
                </div>

                {/* Address and Vehicle Information Form */}
                <div className="bg-surface rounded-[12px] border border-line p-4 sm:p-5 md:col-span-2">
                    <h2 className="text-h3 text-ink mb-5 flex items-center gap-2">
                        <IdCard className="size-5 text-brand" aria-hidden="true" />
                        بيانات العنوان والمركبة (للمتطوعين)
                    </h2>

                    <form action={volunteerAction} className="space-y-5">
                        <div className="grid md:grid-cols-2 gap-5">
                            <div>
                                <Label htmlFor="volunteer-vehicle">نوع المركبة</Label>
                                <Select
                                    name="vehicleType"
                                    defaultValue={user.vehicleType || undefined}
                                >
                                    <SelectTrigger id="volunteer-vehicle" className="w-full">
                                        <SelectValue placeholder="اختر نوع المركبة" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {Object.entries(VEHICLE_TYPE_LABELS).map(([key, label]) => (
                                            <SelectItem key={key} value={key}>
                                                {label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FieldError message={volunteerErrors.vehicleType} />
                            </div>

                            <div>
                                <Label htmlFor="volunteer-zone">المنطقة</Label>
                                <Select name="zone" defaultValue={user.zone || undefined}>
                                    <SelectTrigger id="volunteer-zone" className="w-full">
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
                                <FieldError message={volunteerErrors.zone} />
                            </div>
                        </div>

                        <div>
                            <Label htmlFor="volunteer-address">العنوان التفصيلي</Label>
                            <Textarea
                                id="volunteer-address"
                                name="addressText"
                                maxLength={MAX_LENGTHS.address}
                                defaultValue={user.addressText || ""}
                                className="min-h-[100px]"
                            />
                            <FieldError message={volunteerErrors.addressText} />
                        </div>

                        <FormStatus state={volunteerState} />

                        <Button
                            type="submit"
                            variant="secondary"
                            size="lg"
                            disabled={isVolunteerPending}
                            className="w-full"
                        >
                            {isVolunteerPending ? "جاري الحفظ..." : "حفظ البيانات"}
                        </Button>
                    </form>
                </div>
            </div>

            {/* Donation History */}
            <div className="space-y-5">
                <h2 className="text-h2 text-ink flex items-center gap-2">
                    <Clock className="size-5 text-brand" aria-hidden="true" />
                    {donationsCount > donations.length
                        ? `تبرعاتك (${donations.length} من ${donationsCount})`
                        : `تبرعاتك (${donationsCount})`}
                </h2>

                {donations.length === 0 ? (
                    <EmptyState
                        icon={<Package className="size-6" aria-hidden="true" />}
                        title="لم تقم بأي تبرعات بعد"
                        description="شارك معنا في الخير وساهم في إطعام صائم"
                        action={
                            <Button asChild size="lg" className="px-8">
                                <Link href="/donate">تبرع الآن</Link>
                            </Button>
                        }
                    />
                ) : (
                    <div className="grid gap-3">
                        {donations.map((donation) => (
                            <div
                                key={donation.id}
                                className="bg-surface rounded-[14px] border border-line p-4 md:p-5"
                            >
                                <div className="flex items-start gap-4">
                                    <div
                                        className={`size-10 rounded-[10px] flex items-center justify-center shrink-0 border ${STATUS_COLORS[donation.status]}`}
                                        aria-hidden="true"
                                    >
                                        {donation.status === "COMPLETED" ? (
                                            <Check className="size-5" />
                                        ) : donation.status === "CANCELLED" ? (
                                            <X className="size-5" />
                                        ) : (
                                            <Clock className="size-5" />
                                        )}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2 mb-1">
                                            <h3 className="text-body font-semibold text-ink tabular-nums">
                                                {donation.quantity} وجبة
                                            </h3>
                                            <Badge className={STATUS_COLORS[donation.status]}>
                                                {STATUS_LABELS[donation.status]}
                                            </Badge>
                                        </div>
                                        <p className="text-small text-ink-2 mb-1">
                                            {donation.description}
                                        </p>
                                        <p className="text-caption text-ink-3 tabular-nums">
                                            سجل بتاريخ {toWesternDigits(formatCairoDate(donation.createdAt, "long"))} · موعد التسليم{" "}
                                            {toWesternDigits(formatScheduledDate(donation.scheduledDate))}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Logout Button */}
            <form action={signOutAction} className="flex justify-center pt-2">
                <Button type="submit" variant="destructive" size="lg" className="w-full sm:w-auto px-10">
                    تسجيل الخروج
                </Button>
            </form>
        </div>
    );
}
