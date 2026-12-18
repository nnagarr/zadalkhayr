import type { DonationStatus, HelpRequestStatus, Zone } from "@prisma/client";

export interface BeneficiarySummary {
    id: string;
    name: string;
    phone: string;
    zone: string;
    address: string;
    familyMembers: number;
}

export interface DonationWithBeneficiary {
    id: string;
    donorName: string;
    donorPhone: string;
    addressText: string | null;
    status: DonationStatus;
    updatedAt: Date;
    beneficiary: BeneficiarySummary | null;
}

export interface AvailableDonation {
    id: string;
    donorName: string;
    zone: Zone | null;
    quantity: number;
    status: DonationStatus;
}

export interface HelpRequestWithRelations {
    id: string;
    createdAt: Date;
    reason: string;
    location: string;
    status: HelpRequestStatus;
    requesterId: string;
    helperId: string | null;
    donationId: string | null;
    requester: { id: string; name: string; phone: string };
    helper: { id: string; name: string; phone: string } | null;
}

export interface VolunteerStats {
    todayDonationsCount: number;
    activeDonationsCount: number;
    completedDonationsCount: number;
    totalDonationsCount: number;
}

export type RunVolunteerAction = (
    actionKey: string,
    fn: () => Promise<{ success: boolean; error?: string }>,
    successMessage?: string,
    onSuccess?: () => void
) => Promise<void>;
