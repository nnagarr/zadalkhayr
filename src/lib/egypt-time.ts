const CAIRO_TIME_ZONE = "Africa/Cairo";
const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Donation window boundaries in Egypt local time (minutes since midnight).
 * - 05:05 - 15:00: open for today's iftar
 * - 15:00 - 18:10: closed window (new donations schedule for tomorrow)
 * - 18:10 - 05:05: open for tomorrow's iftar
 */
export const DONATION_WINDOW = {
    openTodayMinutes: 5 * 60 + 5, // 05:05
    cutoffStartMinutes: 15 * 60, // 15:00
    cutoffEndMinutes: 18 * 60 + 10, // 18:10
} as const;

interface CairoParts {
    year: number;
    month: number; // 1-12
    day: number; // 1-31
    hour: number; // 0-23
    minute: number; // 0-59
}

const cairoFormatter = new Intl.DateTimeFormat("en-US", {
    timeZone: CAIRO_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
});

export function getCairoParts(date: Date = new Date()): CairoParts {
    const parts = cairoFormatter.formatToParts(date);
    let year = 0;
    let month = 0;
    let day = 0;
    let hour = 0;
    let minute = 0;

    for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        switch (part.type) {
            case "year":
                year = Number.parseInt(part.value, 10);
                break;
            case "month":
                month = Number.parseInt(part.value, 10);
                break;
            case "day":
                day = Number.parseInt(part.value, 10);
                break;
            case "hour":
                hour = Number.parseInt(part.value, 10);
                break;
            case "minute":
                minute = Number.parseInt(part.value, 10);
                break;
        }
    }

    return {
        year,
        month,
        day,
        // Guard against environments formatting midnight as 24
        hour: hour === 24 ? 0 : hour,
        minute,
    };
}

/**
 * Returns UTC midnight representing the Cairo calendar date of `date`.
 * Storing and querying scheduledDate at UTC midnight keeps date comparisons
 * identical across hosts regardless of server timezone (e.g. UTC vs UTC+2).
 */
export function getCairoDateMidnightUTC(date: Date = new Date()): Date {
    const { year, month, day } = getCairoParts(date);
    return new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
}

export function getCairoDayRangeUTC(date: Date = new Date()): {
    start: Date;
    end: Date;
} {
    const start = getCairoDateMidnightUTC(date);
    const end = new Date(start.getTime() + MS_PER_DAY - 1);
    return { start, end };
}

export function isSameCairoDate(a: Date, b: Date): boolean {
    const diff = Math.abs(a.getTime() - b.getTime());
    if (diff === 0) return true;
    // Two instants more than 26h apart can never share a calendar date in Africa/Cairo
    if (diff >= 26 * 60 * 60 * 1000) return false;

    const left = getCairoParts(a);
    const right = getCairoParts(b);
    return (
        left.year === right.year &&
        left.month === right.month &&
        left.day === right.day
    );
}

export interface DonationWindowStatus {
    isOpenForToday: boolean;
    isClosed: boolean;
    isAfterIftar: boolean;
    isForTomorrow: boolean;
}

export function getDonationWindowStatus(now: Date = new Date()): DonationWindowStatus {
    const { hour, minute } = getCairoParts(now);
    const minutes = hour * 60 + minute;

    const isOpenForToday =
        minutes >= DONATION_WINDOW.openTodayMinutes &&
        minutes < DONATION_WINDOW.cutoffStartMinutes;
    const isClosed =
        minutes >= DONATION_WINDOW.cutoffStartMinutes &&
        minutes < DONATION_WINDOW.cutoffEndMinutes;
    const isAfterIftar =
        minutes >= DONATION_WINDOW.cutoffEndMinutes ||
        minutes < DONATION_WINDOW.openTodayMinutes;

    return {
        isOpenForToday,
        isClosed,
        isAfterIftar,
        isForTomorrow: !isOpenForToday,
    };
}

export function getScheduledDate(now: Date = new Date()): {
    date: Date;
    isForTomorrow: boolean;
} {
    const { isForTomorrow } = getDonationWindowStatus(now);
    const base = getCairoDateMidnightUTC(now);

    if (isForTomorrow) {
        return {
            date: new Date(base.getTime() + MS_PER_DAY),
            isForTomorrow: true,
        };
    }

    return { date: base, isForTomorrow: false };
}

export function getDayDifferenceFromCairoMidnight(
    targetDate: Date,
    todayMidnightMs: number
): number {
    const targetMidnight = getCairoDateMidnightUTC(targetDate).getTime();
    return Math.round((targetMidnight - todayMidnightMs) / MS_PER_DAY);
}

export function getDayDifferenceFromCairoToday(
    targetDate: Date,
    now: Date = new Date()
): number {
    return getDayDifferenceFromCairoMidnight(
        targetDate,
        getCairoDateMidnightUTC(now).getTime()
    );
}

const cairoDateFormatter = new Intl.DateTimeFormat("ar-EG", {
    timeZone: CAIRO_TIME_ZONE,
    weekday: "short",
    month: "short",
    day: "numeric",
});

const cairoLongDateFormatter = new Intl.DateTimeFormat("ar-EG", {
    timeZone: CAIRO_TIME_ZONE,
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
});

const cairoTimeFormatter = new Intl.DateTimeFormat("ar-EG", {
    timeZone: CAIRO_TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
});

const cairoHijriYearFormatter = new Intl.DateTimeFormat(
    "ar-EG-u-ca-islamic-umalqura",
    {
        timeZone: CAIRO_TIME_ZONE,
        year: "numeric",
    }
);

/**
 * Returns the current Hijri year in Arabic-Indic digits (e.g. `١٤٤٨`)
 * based on the `Africa/Cairo` calendar date using the Umm al-Qura calendar.
 */
export function getCairoHijriYear(now: Date = new Date()): string {
    const yearPart = cairoHijriYearFormatter
        .formatToParts(now)
        .find((part) => part.type === "year");
    return yearPart?.value ?? "١٤٤٨";
}

const utcLongDateFormatter = new Intl.DateTimeFormat("ar-EG", {
    timeZone: "UTC",
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
});

export function formatCairoDate(
    date: Date | string,
    style: "short" | "long" = "short"
): string {
    const parsed = typeof date === "string" ? new Date(date) : date;
    return style === "long"
        ? cairoLongDateFormatter.format(parsed)
        : cairoDateFormatter.format(parsed);
}

export function formatCairoTime(date: Date | string): string {
    const parsed = typeof date === "string" ? new Date(date) : date;
    return cairoTimeFormatter.format(parsed);
}

/**
 * Formats `scheduledDate` values stored as UTC midnight representing a Cairo
 * calendar date, preventing off-by-one shifts in negative visitor timezones.
 */
export function formatScheduledDate(date: Date | string): string {
    const parsed = typeof date === "string" ? new Date(date) : date;
    return utcLongDateFormatter.format(parsed);
}
