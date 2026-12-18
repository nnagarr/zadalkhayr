import { getCairoParts } from "./egypt-time.ts";

export const MAX_LENGTHS = {
    name: 100,
    address: 500,
    description: 500,
    adminNotes: 500,
    blockReason: 200,
    helpReason: 300,
    helpLocation: 200,
} as const;

export const EGYPTIAN_PHONE_REGEX = /^01[0125][0-9]{8}$/;
export const NATIONAL_ID_REGEX = /^[0-9]{14}$/;

export function normalizePhone(phone: string): string {
    return phone.replace(/\s+/g, "").trim();
}

export function isValidEgyptianPhone(phone: string): boolean {
    return EGYPTIAN_PHONE_REGEX.test(normalizePhone(phone));
}

export function calculateAge(dateOfBirth: Date, referenceDate: Date = new Date()): number {
    const ref = getCairoParts(referenceDate);
    const birthYear = dateOfBirth.getUTCFullYear();
    const birthMonth = dateOfBirth.getUTCMonth() + 1;
    const birthDay = dateOfBirth.getUTCDate();

    let age = ref.year - birthYear;
    const monthDiff = ref.month - birthMonth;
    if (monthDiff < 0 || (monthDiff === 0 && ref.day < birthDay)) {
        age--;
    }
    return age;
}
