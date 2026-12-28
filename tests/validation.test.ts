import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
    beneficiaryImportItemSchema,
    calculateAge,
    donationSchema,
    helpRequestSchema,
    isValidEgyptianPhone,
    NATIONAL_ID_REGEX,
    normalizePhone,
    passwordChangeSchema,
    updateDonationSchema,
    volunteerProfileSchema,
    volunteerRegistrationSchema,
} from "../src/lib/validation.ts";

describe("validation helpers", () => {
    it("normalizes and validates Egyptian mobile numbers", () => {
        assert.equal(normalizePhone(" 010 1234 5678 "), "01012345678");
        assert.equal(isValidEgyptianPhone("01012345678"), true);
        assert.equal(isValidEgyptianPhone("011 1234 5678"), true);
        assert.equal(isValidEgyptianPhone("01212345678"), true);
        assert.equal(isValidEgyptianPhone("01512345678"), true);

        assert.equal(isValidEgyptianPhone("01312345678"), false);
        assert.equal(isValidEgyptianPhone("0101234567"), false);
        assert.equal(isValidEgyptianPhone("010123456789"), false);
        assert.equal(isValidEgyptianPhone("abc"), false);
    });

    it("enforces 14-digit national ID format", () => {
        assert.equal(NATIONAL_ID_REGEX.test("29901011234567"), true);
        assert.equal(NATIONAL_ID_REGEX.test("2990101123456a"), false);
        assert.equal(NATIONAL_ID_REGEX.test("2990101123456"), false);
    });

    it("calculates age accurately around birthdays in Cairo time", () => {
        const ref = new Date("2026-06-15T10:00:00Z");
        assert.equal(calculateAge(new Date("2008-06-15"), ref), 18);
        assert.equal(calculateAge(new Date("2008-06-16"), ref), 17);
        assert.equal(calculateAge(new Date("2008-06-14"), ref), 18);

        // 22:30 UTC on June 14 is already 01:30 June 15 in Cairo (UTC+3 summer DST)
        const cairoMidnightCrossing = new Date("2026-06-14T22:30:00Z");
        assert.equal(calculateAge(new Date("2008-06-15"), cairoMidnightCrossing), 18);
    });
});

describe("zod schemas", () => {
    it("requires valid zone and detailed address for PICKUP donations", () => {
        const missingLocation = donationSchema.safeParse({
            donorName: "أحمد محمد",
            donorPhone: "01012345678",
            deliveryMethod: "PICKUP",
            description: "وجبة كاملة",
            quantity: "3",
        });
        assert.equal(missingLocation.success, false);

        const validPickup = donationSchema.safeParse({
            donorName: "أحمد محمد",
            donorPhone: "010 1234 5678",
            deliveryMethod: "PICKUP",
            zone: "RESIDENTIAL_1",
            addressText: "شارع النصر، عمارة 12، الدور الثالث",
            description: "وجبة كاملة",
            quantity: "3",
        });
        assert.equal(validPickup.success, true);
        if (validPickup.success) {
            assert.equal(validPickup.data.donorPhone, "01012345678");
            assert.equal(validPickup.data.quantity, 3);
        }
    });

    it("rejects out-of-range or non-numeric donation quantities", () => {
        const base = {
            donorName: "أحمد",
            donorPhone: "01012345678",
            deliveryMethod: "SELF_DELIVERY",
            description: "وجبة كاملة",
        };
        assert.equal(donationSchema.safeParse({ ...base, quantity: 0 }).success, false);
        assert.equal(donationSchema.safeParse({ ...base, quantity: 101 }).success, false);
        assert.equal(donationSchema.safeParse({ ...base, quantity: "abc" }).success, false);
        assert.equal(donationSchema.safeParse({ ...base, quantity: "5" }).success, true);
    });

    it("rejects invalid zone and WALKING vehicleType in volunteerProfileSchema", () => {
        assert.equal(
            volunteerProfileSchema.safeParse({
                vehicleType: "WALKING",
                zone: "RESIDENTIAL_7",
                addressText: "شارع الجامعة، مبنى 4",
            }).success,
            false
        );

        assert.equal(
            volunteerProfileSchema.safeParse({
                vehicleType: "CAR",
                zone: "INVALID_ZONE",
                addressText: "شارع الجامعة",
            }).success,
            false
        );

        assert.equal(
            volunteerProfileSchema.safeParse({
                vehicleType: "BICYCLE",
                zone: "RESIDENTIAL_7",
                addressText: "شارع الجامعة، مبنى 4",
            }).success,
            true
        );
    });

    it("rejects future date of birth in volunteerRegistrationSchema", () => {
        const result = volunteerRegistrationSchema.safeParse({
            vehicleType: "CAR",
            zone: "RESIDENTIAL_1",
            gender: "MALE",
            addressText: "شارع النصر، مبنى 5",
            dateOfBirth: "2999-01-01",
        });
        assert.equal(result.success, false);
    });

    it("normalizes beneficiary import items and rejects invalid rows", () => {
        const valid = beneficiaryImportItemSchema.safeParse({
            name: "أسرة محمود",
            phoneNumber: 1012345678,
            zone: "السابعة",
            address: "بجوار المسجد",
            familyMembers: "4",
        });
        assert.equal(valid.success, true);
        if (valid.success) {
            assert.equal(valid.data.phoneNumber, "1012345678");
            assert.equal(valid.data.familyMembers, 4);
        }

        const invalid = beneficiaryImportItemSchema.safeParse({
            name: "   ",
            phoneNumber: "123",
            zone: "الأولى",
            address: "عنوان",
        });
        assert.equal(invalid.success, false);
    });

    it("validates password change matching and help request lengths", () => {
        assert.equal(
            passwordChangeSchema.safeParse({
                currentPassword: "oldpassword",
                newPassword: "newpassword",
                confirmPassword: "mismatch",
            }).success,
            false
        );
        assert.equal(
            passwordChangeSchema.safeParse({
                currentPassword: "oldpassword",
                newPassword: "newpassword",
                confirmPassword: "newpassword",
            }).success,
            true
        );

        assert.equal(
            helpRequestSchema.safeParse({ reason: "hi", location: "here" }).success,
            false
        );
        assert.equal(
            helpRequestSchema.safeParse({
                reason: "عطل في الدراجة",
                location: "بجوار مسجد النور",
            }).success,
            true
        );

        assert.equal(
            updateDonationSchema.safeParse({
                id: "don_1",
                status: "PENDING",
                volunteerId: null,
                adminNotes: "ملاحظة",
            }).success,
            true
        );
        assert.equal(
            updateDonationSchema.safeParse({
                id: "",
                status: "INVALID",
                volunteerId: null,
                adminNotes: null,
            }).success,
            false
        );
    });
});
