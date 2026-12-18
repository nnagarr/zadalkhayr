import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
    formatCairoDate,
    formatCairoTime,
    formatScheduledDate,
    getCairoDateMidnightUTC,
    getCairoDayRangeUTC,
    getCairoHijriYear,
    getDayDifferenceFromCairoMidnight,
    getDayDifferenceFromCairoToday,
    getDonationWindowStatus,
    getScheduledDate,
    isSameCairoDate,
} from "../src/lib/egypt-time.ts";

describe("egypt-time", () => {
    // Winter (UTC+2): 03:05 UTC = 05:05 Cairo, 13:00 UTC = 15:00 Cairo, 16:10 UTC = 18:10 Cairo
    it("opens for today at 05:05 Cairo and closes at 15:00 Cairo in winter (UTC+2)", () => {
        const beforeOpen = new Date("2026-01-15T03:04:00Z"); // 05:04 Cairo
        assert.deepEqual(getDonationWindowStatus(beforeOpen), {
            isOpenForToday: false,
            isClosed: false,
            isAfterIftar: true,
            isForTomorrow: true,
        });

        const atOpen = new Date("2026-01-15T03:05:00Z"); // 05:05 Cairo
        assert.deepEqual(getDonationWindowStatus(atOpen), {
            isOpenForToday: true,
            isClosed: false,
            isAfterIftar: false,
            isForTomorrow: false,
        });

        const beforeCutoff = new Date("2026-01-15T12:59:00Z"); // 14:59 Cairo
        assert.equal(getDonationWindowStatus(beforeCutoff).isOpenForToday, true);

        const atCutoff = new Date("2026-01-15T13:00:00Z"); // 15:00 Cairo
        assert.deepEqual(getDonationWindowStatus(atCutoff), {
            isOpenForToday: false,
            isClosed: true,
            isAfterIftar: false,
            isForTomorrow: true,
        });

        const beforeReopen = new Date("2026-01-15T16:09:00Z"); // 18:09 Cairo
        assert.equal(getDonationWindowStatus(beforeReopen).isClosed, true);

        const atReopen = new Date("2026-01-15T16:10:00Z"); // 18:10 Cairo
        assert.deepEqual(getDonationWindowStatus(atReopen), {
            isOpenForToday: false,
            isClosed: false,
            isAfterIftar: true,
            isForTomorrow: true,
        });
    });

    it("handles Cairo daylight saving time (UTC+3) correctly", () => {
        // July in Cairo is UTC+3, so 02:05 UTC = 05:05 Cairo
        const atOpenSummer = new Date("2026-07-15T02:05:00Z");
        assert.equal(getDonationWindowStatus(atOpenSummer).isOpenForToday, true);

        const atCutoffSummer = new Date("2026-07-15T12:00:00Z"); // 15:00 Cairo
        assert.equal(getDonationWindowStatus(atCutoffSummer).isClosed, true);
    });

    it("schedules donations at UTC midnight matching the Cairo calendar date", () => {
        // 23:00 UTC on Jan 15 is 01:00 Jan 16 in Cairo (before 05:05 -> schedules for tomorrow Jan 17)
        const lateNight = new Date("2026-01-15T23:00:00Z");
        const scheduledLate = getScheduledDate(lateNight);
        assert.equal(scheduledLate.isForTomorrow, true);
        assert.equal(scheduledLate.date.toISOString(), "2026-01-17T00:00:00.000Z");

        const daytime = new Date("2026-01-15T10:00:00Z"); // 12:00 Cairo
        const scheduledDay = getScheduledDate(daytime);
        assert.equal(scheduledDay.isForTomorrow, false);
        assert.equal(scheduledDay.date.toISOString(), "2026-01-15T00:00:00.000Z");
    });

    it("computes full Cairo day range in UTC and day differences accurately", () => {
        const ref = new Date("2026-01-15T22:30:00Z"); // 00:30 Jan 16 in Cairo
        assert.equal(
            getCairoDateMidnightUTC(ref).toISOString(),
            "2026-01-16T00:00:00.000Z"
        );

        const range = getCairoDayRangeUTC(ref);
        assert.equal(range.start.toISOString(), "2026-01-16T00:00:00.000Z");
        assert.equal(range.end.toISOString(), "2026-01-16T23:59:59.999Z");

        assert.equal(
            getDayDifferenceFromCairoToday(new Date("2026-01-16T00:00:00.000Z"), ref),
            0
        );
        assert.equal(
            getDayDifferenceFromCairoToday(new Date("2026-01-17T00:00:00.000Z"), ref),
            1
        );
        const todayMidnightMs = getCairoDateMidnightUTC(ref).getTime();
        assert.equal(
            getDayDifferenceFromCairoMidnight(new Date("2026-01-16T00:00:00.000Z"), todayMidnightMs),
            0
        );
        assert.equal(
            getDayDifferenceFromCairoMidnight(new Date("2026-01-15T00:00:00.000Z"), todayMidnightMs),
            -1
        );
        assert.equal(isSameCairoDate(new Date("2026-01-15T23:59:00Z"), ref), true);
        assert.equal(isSameCairoDate(new Date("2026-01-15T20:00:00Z"), ref), false);
        assert.equal(isSameCairoDate(ref, ref), true);
        assert.equal(
            isSameCairoDate(new Date("2026-01-14T20:00:00Z"), ref),
            false
        );
    });

    it("formats scheduledDate in UTC so calendar dates never shift across timezones", () => {
        const scheduled = new Date("2026-03-10T00:00:00.000Z");
        const formatted = formatScheduledDate(scheduled);
        // Arabic-Indic numerals for 10 ("١٠") in ar-EG locale
        assert.ok(formatted.includes("١٠"), `expected day 10 in "${formatted}"`);
        assert.ok(formatted.includes("مارس"), `expected March in "${formatted}"`);

        // Verify Cairo date/time formatters return non-empty localized strings for ISO strings and Dates
        assert.ok(formatCairoDate("2026-01-15T23:00:00Z", "long").includes("١٦"));
        assert.ok(formatCairoTime(new Date("2026-01-15T13:00:00Z")).length > 0);
    });

    it("returns the Cairo Hijri year using the Umm al-Qura calendar", () => {
        assert.equal(getCairoHijriYear(new Date("2026-03-01T10:00:00Z")), "١٤٤٧");
        assert.equal(getCairoHijriYear(new Date("2026-12-18T19:51:38Z")), "١٤٤٨");
    });
});
