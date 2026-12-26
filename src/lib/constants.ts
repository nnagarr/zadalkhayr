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
    // المناطق السكنية (1-36)
    RESIDENTIAL_1: "المنطقة السكنية الأولى",
    RESIDENTIAL_2: "المنطقة السكنية الثانية",
    RESIDENTIAL_3: "المنطقة السكنية الثالثة",
    RESIDENTIAL_4: "المنطقة السكنية الرابعة",
    RESIDENTIAL_5: "المنطقة السكنية الخامسة",
    RESIDENTIAL_6: "المنطقة السكنية السادسة",
    RESIDENTIAL_7: "المنطقة السكنية السابعة",
    RESIDENTIAL_8: "المنطقة السكنية الثامنة",
    RESIDENTIAL_9: "المنطقة السكنية التاسعة",
    RESIDENTIAL_10: "المنطقة السكنية العاشرة",
    RESIDENTIAL_11: "المنطقة السكنية الحادية عشرة",
    RESIDENTIAL_12: "المنطقة السكنية الثانية عشرة",
    RESIDENTIAL_13: "المنطقة السكنية الثالثة عشرة",
    RESIDENTIAL_14: "المنطقة السكنية الرابعة عشرة",
    RESIDENTIAL_15: "المنطقة السكنية الخامسة عشرة",
    RESIDENTIAL_16: "المنطقة السكنية السادسة عشرة",
    RESIDENTIAL_17: "المنطقة السكنية السابعة عشرة",
    RESIDENTIAL_18: "المنطقة السكنية الثامنة عشرة",
    RESIDENTIAL_19: "المنطقة السكنية التاسعة عشرة",
    RESIDENTIAL_20: "المنطقة السكنية العشرون",
    RESIDENTIAL_21: "المنطقة السكنية الحادية والعشرون",
    RESIDENTIAL_22: "المنطقة السكنية الثانية والعشرون",
    RESIDENTIAL_23: "المنطقة السكنية الثالثة والعشرون",
    RESIDENTIAL_24: "المنطقة السكنية الرابعة والعشرون",
    RESIDENTIAL_25: "المنطقة السكنية الخامسة والعشرون",
    RESIDENTIAL_26: "المنطقة السكنية السادسة والعشرون",
    RESIDENTIAL_27: "المنطقة السكنية السابعة والعشرون",
    RESIDENTIAL_28: "المنطقة السكنية الثامنة والعشرون",
    RESIDENTIAL_29: "المنطقة السكنية التاسعة والعشرون",
    RESIDENTIAL_30: "المنطقة السكنية الثلاثون",
    RESIDENTIAL_31: "المنطقة السكنية الحادية والثلاثون",
    RESIDENTIAL_32: "المنطقة السكنية الثانية والثلاثون",
    RESIDENTIAL_33: "المنطقة السكنية الثالثة والثلاثون",
    RESIDENTIAL_34: "المنطقة السكنية الرابعة والثلاثون",
    RESIDENTIAL_35: "المنطقة السكنية الخامسة والثلاثون",
    RESIDENTIAL_36: "المنطقة السكنية السادسة والثلاثون",

    // مناطق ابن بيتك
    IBN_BAYTIK_1: "المنطقة الأولى: ابن بيتك",
    IBN_BAYTIK_2: "المنطقة الثانية: ابن بيتك",
    IBN_BAYTIK_3: "المنطقة الثالثة: ابن بيتك",

    // المجمعات والمناطق الخاصة
    DAR_MISR: "مجمع دار مصر السكني",
    PARAMETER: "منطقة الباراميتر",
    ALFI_FADDAN: "منطقة الألفين فدان",
    QURTUBA: "مساكن قرطبة",
    AWQAF: "مساكن الأوقاف",

    // الأحياء
    HAY_ZAYTOUN: "حي الزيتون",
    HAY_NAKHIL: "حي النخيل",
    HAY_FERDOUS: "حي الفردوس",
    HAY_RAWDA: "حي الروضة",
    HAY_RAYHAN: "حي الريحان",

    // بيت الوطن
    BEIT_WATAN_3: "بيت الوطن – المنطقة الثالثة",
    BEIT_WATAN_13: "بيت الوطن – المنطقة الثالثة عشرة",
};

export const ZONE_GROUPS: { label: string; zones: Zone[] }[] = [
    {
        label: "المناطق السكنية",
        zones: Array.from(
            { length: 36 },
            (_, i) => `RESIDENTIAL_${i + 1}` as Zone
        ),
    },
    {
        label: "ابن بيتك",
        zones: ["IBN_BAYTIK_1", "IBN_BAYTIK_2", "IBN_BAYTIK_3"],
    },
    {
        label: "مجمعات ومناطق",
        zones: ["DAR_MISR", "PARAMETER", "ALFI_FADDAN", "QURTUBA", "AWQAF"],
    },
    {
        label: "أحياء",
        zones: [
            "HAY_ZAYTOUN",
            "HAY_NAKHIL",
            "HAY_FERDOUS",
            "HAY_RAWDA",
            "HAY_RAYHAN",
        ],
    },
    {
        label: "بيت الوطن",
        zones: ["BEIT_WATAN_3", "BEIT_WATAN_13"],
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
export const WHATSAPP_URL = SITE.whatsapp;

export const SOCIAL_PROFILE_URLS = {
    facebook: "https://web.facebook.com/profile.php?id=61586733778998",
    whatsapp: WHATSAPP_URL,
    instagram: "https://www.instagram.com/zadalkhayrorg/",
    youtube: "https://www.youtube.com/@zadalkhayrorg",
    tiktok: "https://www.tiktok.com/@zadalkhayr.org",
} as const;

export const MAX_ACTIVE_VOLUNTEER_DONATIONS = 5;
export const MAX_BENEFICIARY_IMPORT_ROWS = 500;
export const MAX_BENEFICIARY_IMPORT_BYTES = 2 * 1024 * 1024;
