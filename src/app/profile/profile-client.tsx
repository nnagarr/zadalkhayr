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
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { signOutAction } from "@/lib/auth-actions";
import {
    STATUS_COLORS,
    STATUS_LABELS,
    VEHICLE_TYPE_LABELS,
    ZONE_LABELS,
} from "@/lib/constants";
import { formatCairoDate, formatScheduledDate } from "@/lib/egypt-time";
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
        <div className="space-y-8">
            {/* Header Card */}
            <div className="bg-white/5 backdrop-blur-sm rounded-3xl border border-white/10 p-6 md:p-8 flex flex-col md:flex-row items-center gap-6 md:gap-8">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center text-4xl font-bold text-slate-950 shadow-xl shadow-amber-500/20 shrink-0">
                    {user.name.charAt(0)}
                </div>
                <div className="text-center md:text-right space-y-2 flex-1">
                    <h1 className="text-3xl font-bold text-white">{user.name}</h1>
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 text-white/60">
                        <span dir="ltr" className="font-mono">
                            {user.phone}
                        </span>
                        <span>•</span>
                        <span>عضو منذ {formatCairoDate(user.createdAt, "long")}</span>
                    </div>
                </div>
                <div className="flex flex-col gap-2 w-full md:w-auto">
                    <div className="bg-white/5 rounded-xl p-4 text-center min-w-[140px] border border-white/10">
                        <p className="text-2xl font-bold text-amber-400">{donationsCount}</p>
                        <p className="text-sm text-white/60">تبرع مساهم</p>
                    </div>
                </div>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
                {/* Edit Profile Form */}
                <div className="bg-white/5 backdrop-blur-sm rounded-3xl border border-white/10 p-6 md:p-8">
                    <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                        <User className="w-5 h-5 text-amber-400" />
                        المعلومات الشخصية
                    </h2>

                    <form action={profileAction} className="space-y-4">
                        <div className="space-y-2">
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

                        <div className="space-y-2 opacity-70">
                            <Label htmlFor="profile-phone">رقم الهاتف (لا يمكن تغييره)</Label>
                            <Input
                                id="profile-phone"
                                value={user.phone}
                                disabled
                                className="text-left"
                                dir="ltr"
                            />
                        </div>

                        <FormStatus state={profileState} />

                        <Button
                            type="submit"
                            variant="secondary"
                            size="lg"
                            disabled={isProfilePending}
                            className="w-full"
                        >
                            {isProfilePending ? "جاري الحفظ..." : "حفظ التغييرات"}
                        </Button>
                    </form>
                </div>

                {/* Change Password Form */}
                <div className="bg-white/5 backdrop-blur-sm rounded-3xl border border-white/10 p-6 md:p-8">
                    <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                        <Lock className="w-5 h-5 text-amber-400" />
                        تغيير كلمة المرور
                    </h2>

                    <form action={passwordAction} className="space-y-4">
                        <div className="space-y-2">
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

                        <div className="space-y-2">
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

                        <div className="space-y-2">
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
                <div className="bg-white/5 backdrop-blur-sm rounded-3xl border border-white/10 p-6 md:p-8 md:col-span-2">
                    <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                        <IdCard className="w-5 h-5 text-amber-400" />
                        بيانات العنوان والمركبة (للمتطوعين)
                    </h2>

                    <form action={volunteerAction} className="space-y-6">
                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="space-y-2">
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

                            <div className="space-y-2">
                                <Label htmlFor="volunteer-zone">المنطقة</Label>
                                <Select name="zone" defaultValue={user.zone || undefined}>
                                    <SelectTrigger id="volunteer-zone" className="w-full">
                                        <SelectValue placeholder="اختر المنطقة" />
                                    </SelectTrigger>
                                    <SelectContent className="max-h-60">
                                        {Object.entries(ZONE_LABELS).map(([key, label]) => (
                                            <SelectItem key={key} value={key}>
                                                {label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FieldError message={volunteerErrors.zone} />
                            </div>
                        </div>

                        <div className="space-y-2">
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
            <div className="space-y-6">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                    <Clock className="w-6 h-6 text-amber-400" />
                    {donationsCount > donations.length
                        ? `سجل التبرعات (${donations.length} من ${donationsCount})`
                        : `سجل التبرعات (${donationsCount})`}
                </h2>

                {donations.length === 0 ? (
                    <EmptyState
                        icon={<Package className="w-7 h-7" aria-hidden="true" />}
                        title="لم تقم بأي تبرعات بعد"
                        description="شارك معنا في الخير وساهم في إطعام صائم"
                        action={
                            <Button asChild size="lg" className="px-8">
                                <Link href="/donate">تبرع الآن</Link>
                            </Button>
                        }
                        className="rounded-3xl p-12"
                    />
                ) : (
                    <div className="grid gap-4">
                        {donations.map((donation) => (
                            <div
                                key={donation.id}
                                className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-4 md:p-6 transition-colors hover:border-amber-500/30"
                            >
                                <div className="flex items-start gap-4">
                                    <div
                                        className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border ${STATUS_COLORS[donation.status]}`}
                                        aria-hidden="true"
                                    >
                                        {donation.status === "COMPLETED" ? (
                                            <Check className="w-6 h-6" />
                                        ) : donation.status === "CANCELLED" ? (
                                            <X className="w-6 h-6" />
                                        ) : (
                                            <Clock className="w-6 h-6" />
                                        )}
                                    </div>
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2 mb-1">
                                            <h3 className="font-bold text-white text-lg">
                                                {donation.quantity} وجبة
                                            </h3>
                                            <Badge className={STATUS_COLORS[donation.status]}>
                                                {STATUS_LABELS[donation.status]}
                                            </Badge>
                                        </div>
                                        <p className="text-white/65 text-sm mb-1">
                                            {donation.description}
                                        </p>
                                        <p className="text-white/55 text-xs">
                                            سجل بتاريخ {formatCairoDate(donation.createdAt, "long")}{" "}
                                            • موعد التسليم{" "}
                                            {formatScheduledDate(donation.scheduledDate)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Logout Button */}
            <form action={signOutAction} className="flex justify-center pt-4">
                <Button type="submit" variant="destructive" size="xl" className="w-full md:w-auto px-10">
                    تسجيل الخروج
                </Button>
            </form>
        </div>
    );
}
