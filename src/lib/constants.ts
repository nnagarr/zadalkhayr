import type {
    DonationStatus,
    Gender,
    HelpRequestStatus,
    VehicleType,
    Zone,
} from "@prisma/client";
import { SITE } from "./site-config.ts";

export const USER_ROLES = [
    "USER",
    "PENDING_VOLUNTEER",
    "VOLUNTEER",
    "ADMIN",
] as const;

export type UserRole = (typeof USER_ROLES)[number];

export const ROLE_LABELS: Record<UserRole, string> = {
    USER: "مستخدم",
    PENDING_VOLUNTEER: "متطوع قيد المراجعة",
    VOLUNTEER: "متطوع",
    ADMIN: "مدير",
};

export const ROLE_COLORS: Record<UserRole, string> = {
    USER: "bg-surface-2 text-ink-2 border-line",
    PENDING_VOLUNTEER: "bg-brand-soft text-brand-strong border-brand/25",
    VOLUNTEER: "bg-teal-soft text-teal border-teal/25",
    ADMIN: "bg-brand-soft text-brand-strong border-brand/30",
};

export const VEHICLE_TYPE_LABELS: Record<VehicleType, string> = {
    CAR: "سيارة",
    MOTORCYCLE: "موتوسيكل",
    BICYCLE: "دراجة",
    WALKING: "مشيًا",
};

export const GENDER_LABELS: Record<Gender, string> = {
    MALE: "ذكر",
    FEMALE: "أنثى",
};

export const ZONE_LABELS: Record<Zone, string> = {
    // المناطق السكنية (1-10)
    RESIDENTIAL_1: "المنطقة السكنية الأولى",
    RESIDENTIAL_2: "المنطقة السكنية الثانية",
    RESIDENTIAL_3: "المنطقة السكنية الثالثة",
    RESIDENTIAL_4: "المنطقة السكنية الرابعة",
    RESIDENTIAL_7: "المنطقة السكنية السابعة",
    RESIDENTIAL_8: "المنطقة السكنية الثامنة",
    RESIDENTIAL_9: "المنطقة السكنية التاسعة",
    RESIDENTIAL_10: "المنطقة السكنية العاشرة",
};

export const ACTIVE_ZONES = [
    "RESIDENTIAL_1",
    "RESIDENTIAL_2",
    "RESIDENTIAL_3",
    "RESIDENTIAL_4",
    "RESIDENTIAL_7",
    "RESIDENTIAL_8",
    "RESIDENTIAL_9",
    "RESIDENTIAL_10",
] as const satisfies readonly Zone[];

export const ZONE_GROUPS: { label: string; zones: Zone[] }[] = [
    {
        label: "المناطق السكنية",
        zones: [...ACTIVE_ZONES],
    },
];

export const STATUS_LABELS: Record<DonationStatus, string> = {
    PENDING: "قيد الانتظار",
    ASSIGNED: "تم التعيين",
    COLLECTED: "تم الاستلام",
    OUT_FOR_DELIVERY: "في الطريق",
    COMPLETED: "تم التسليم",
    CANCELLED: "ملغي",
};

export const STATUS_COLORS: Record<DonationStatus, string> = {
    PENDING: "bg-brand-soft text-brand-strong border-brand/25",
    ASSIGNED: "bg-info/10 text-info border-info/25",
    COLLECTED: "bg-surface-2 text-ink border-line",
    OUT_FOR_DELIVERY: "bg-brand-soft text-brand-strong border-brand/30",
    COMPLETED: "bg-success/10 text-success border-success/25",
    CANCELLED: "bg-danger/10 text-danger border-danger/25",
};

export const STATUS_BAR_COLORS: Record<DonationStatus, string> = {
    PENDING: "bg-brand",
    ASSIGNED: "bg-info",
    COLLECTED: "bg-ink-2",
    OUT_FOR_DELIVERY: "bg-brand-strong",
    COMPLETED: "bg-success",
    CANCELLED: "bg-danger",
};

export const HELP_REQUEST_STATUS_LABELS: Record<HelpRequestStatus, string> = {
    PENDING: "في انتظار المساعدة",
    ACCEPTED: "تم قبول المساعدة",
    RESOLVED: "تم حل المشكلة",
    CANCELLED: "ملغي",
};

export const ACTIVE_DONATION_STATUSES: DonationStatus[] = [
    "ASSIGNED",
    "COLLECTED",
    "OUT_FOR_DELIVERY",
];

/**
 * Valid forward transitions for volunteer-driven donation updates.
 * Admins may override status directly via the admin panel.
 */
export const VOLUNTEER_STATUS_TRANSITIONS: Partial<Record<DonationStatus, DonationStatus>> = {
    ASSIGNED: "COLLECTED",
    COLLECTED: "OUT_FOR_DELIVERY",
    OUT_FOR_DELIVERY: "COMPLETED",
};

export const SITE_URL = "https://zadalkhayr.org";
export const CONTACT_EMAIL = SITE.email;

export const SOCIAL_PROFILE_URLS = {
    facebook: "https://web.facebook.com/profile.php?id=61586733778998",
    instagram: "https://www.instagram.com/zadalkhayrorg/",
    tiktok: "https://www.tiktok.com/@zadalkhayr.org",
} as const;

export const MAX_ACTIVE_VOLUNTEER_DONATIONS = 5;
export const MAX_BENEFICIARY_IMPORT_ROWS = 500;
export const MAX_BENEFICIARY_IMPORT_BYTES = 2 * 1024 * 1024;
