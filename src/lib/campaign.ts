import { getCairoParts } from "./egypt-time";

export const CAMPAIGN = { start: "2027-02-08", end: "2027-03-09" } as const;

export type CampaignStatus = "before" | "open" | "after";

export function getCampaignStatus(now = new Date()): CampaignStatus {
    const { year, month, day } = getCairoParts(now);
    const today = `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

    if (today < CAMPAIGN.start) return "before";
    if (today > CAMPAIGN.end) return "after";
    return "open";
}
