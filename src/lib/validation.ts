import { DeliveryMethod, DonationStatus, Gender, VehicleType, Zone } from "@prisma/client";
import { z } from "zod";
import { USER_ROLES } from "./constants.ts";
import {
    EGYPTIAN_PHONE_REGEX,
    MAX_LENGTHS,
    normalizePhone,
} from "./validation-helpers.ts";

export {
    calculateAge,
    EGYPTIAN_PHONE_REGEX,
    isValidEgyptianPhone,
    MAX_LENGTHS,
    NATIONAL_ID_REGEX,
    normalizePhone,
} from "./validation-helpers.ts";

export const BCRYPT_ROUNDS = 12;

export const phoneSchema = z
    .string()
    .transform(normalizePhone)
    .refine((value) => EGYPTIAN_PHONE_REGEX.test(value), {
        message: "يجب أن يكون رقم هاتف مصري صحيح (يبدأ بـ 01 ويتكون من 11 رقم)",
    });

export const passwordSchema = z
    .string()
    .min(6, "يجب أن تتكون كلمة المرور من 6 أحرف على الأقل")
    .max(128, "كلمة المرور طويلة جداً");

export const nameSchema = z
    .string()
    .trim()
    .min(2, "يجب أن يتكون الاسم من حرفين على الأقل")
    .max(MAX_LENGTHS.name, `الاسم طويل جداً (الحد الأقصى ${MAX_LENGTHS.name} حرف)`);

export const loginSchema = z.object({
    phone: phoneSchema,
    password: passwordSchema,
});

export const signUpSchema = z.object({
    name: nameSchema,
    phone: phoneSchema,
    password: passwordSchema,
});

export const profileUpdateSchema = z.object({
    name: nameSchema,
});

export const passwordChangeSchema = z
    .object({
        currentPassword: z.string().min(1, "كلمة المرور الحالية مطلوبة"),
        newPassword: passwordSchema,
        confirmPassword: z.string().min(1, "تأكيد كلمة المرور مطلوب"),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
        message: "كلمة المرور غير متطابقة",
        path: ["confirmPassword"],
    });

export const volunteerProfileSchema = z.object({
    vehicleType: z.enum(VehicleType, { message: "يرجى اختيار نوع المركبة" }),
    zone: z.enum(Zone, { message: "يرجى اختيار المنطقة" }),
    addressText: z
        .string()
        .trim()
        .min(5, "العنوان التفصيلي مطلوب")
        .max(MAX_LENGTHS.address, `العنوان طويل جداً (الحد الأقصى ${MAX_LENGTHS.address} حرف)`),
});

export const volunteerRegistrationSchema = z.object({
    nationalId: z
        .string()
        .trim()
        .optional(),
    vehicleType: z.enum(VehicleType, { message: "يرجى اختيار نوع المركبة" }),
    addressText: z
        .string()
        .trim()
        .min(5, "العنوان يجب أن يكون مفصلاً")
        .max(MAX_LENGTHS.address, `العنوان طويل جداً (الحد الأقصى ${MAX_LENGTHS.address} حرف)`),
    zone: z.enum(Zone, { message: "يرجى اختيار المنطقة" }),
    gender: z.enum(Gender, { message: "يرجى اختيار النوع" }),
    dateOfBirth: z
        .string()
        .refine((date) => !Number.isNaN(Date.parse(date)), {
            message: "تاريخ ميلاد غير صحيح",
        })
        .refine((date) => {
            const parsed = new Date(date);
            const now = new Date();
            return parsed <= now && parsed.getFullYear() >= 1920;
        }, {
            message: "تاريخ الميلاد غير منطقي",
        }),
});

export const donationSchema = z
    .object({
        donorName: nameSchema,
        donorPhone: phoneSchema,
        deliveryMethod: z.enum(DeliveryMethod, {
            message: "يرجى اختيار طريقة التوصيل",
        }),
        zone: z.string().optional(),
        addressText: z.string().optional(),
        description: z
            .string()
            .trim()
            .min(5, "يرجى وصف الطعام (على الأقل 5 أحرف)")
            .max(
                MAX_LENGTHS.description,
                `الوصف طويل جداً (الحد الأقصى ${MAX_LENGTHS.description} حرف)`
            ),
        quantity: z.coerce
            .number({ message: "الكمية يجب أن تكون رقماً صحيحاً" })
            .int("الكمية يجب أن تكون رقماً صحيحاً")
            .min(1, "الكمية يجب أن تكون بين 1 و 100")
            .max(100, "الكمية يجب أن تكون بين 1 و 100"),
    })
    .superRefine((data, ctx) => {
        if (data.deliveryMethod === "PICKUP") {
            const zoneParsed = z.enum(Zone).safeParse(data.zone);
            if (!zoneParsed.success) {
                ctx.addIssue({
                    code: "custom",
                    path: ["zone"],
                    message: "يرجى اختيار المنطقة",
                });
            }
            const addr = (data.addressText ?? "").trim();
            if (addr.length < 10) {
                ctx.addIssue({
                    code: "custom",
                    path: ["addressText"],
                    message: "يرجى إدخال العنوان بالتفصيل (على الأقل 10 أحرف)",
                });
            } else if (addr.length > MAX_LENGTHS.address) {
                ctx.addIssue({
                    code: "custom",
                    path: ["addressText"],
                    message: `العنوان طويل جداً (الحد الأقصى ${MAX_LENGTHS.address} حرف)`,
                });
            }
        }
    });

export const updateDonationSchema = z.object({
    id: z.string().min(1),
    status: z.enum(DonationStatus),
    volunteerId: z.string().min(1).nullable(),
    adminNotes: z.string().trim().max(MAX_LENGTHS.adminNotes).nullable(),
});

export const helpRequestSchema = z.object({
    reason: z
        .string()
        .trim()
        .min(5, "يرجى إدخال سبب طلب المساعدة (على الأقل 5 أحرف)")
        .max(
            MAX_LENGTHS.helpReason,
            `سبب طلب المساعدة طويل جداً (الحد الأقصى ${MAX_LENGTHS.helpReason} حرف)`
        ),
    location: z
        .string()
        .trim()
        .min(5, "يرجى إدخال الموقع (على الأقل 5 أحرف)")
        .max(
            MAX_LENGTHS.helpLocation,
            `الموقع طويل جداً (الحد الأقصى ${MAX_LENGTHS.helpLocation} حرف)`
        ),
    donationId: z.string().min(1).optional(),
});

export const userRoleSchema = z.enum(USER_ROLES, {
    message: "دور غير صالح",
});

export const beneficiaryImportItemSchema = z.object({
    name: z.string().trim().min(1).max(MAX_LENGTHS.name),
    phoneNumber: z.union([z.string(), z.number()]).transform((v) => normalizePhone(String(v))).refine((v) => v.length >= 5 && v.length <= 20),
    zone: z.string().trim().min(1).max(100),
    address: z.string().trim().min(1).max(MAX_LENGTHS.address),
    familyMembers: z.coerce.number().int().min(1).max(50).default(1),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type SignUpFormData = z.infer<typeof signUpSchema>;
