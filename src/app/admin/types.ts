import type { DeliveryMethod, DonationStatus, Gender, VehicleType, Zone } from "@prisma/client";

export interface AdminDonationDTO {
    id: string;
    createdAt: Date;
    donorName: string;
    donorPhone: string;
    addressText: string | null;
    zone: Zone | null;
    quantity: number;
    deliveryMethod: DeliveryMethod;
    scheduledDate: Date;
    status: DonationStatus;
    volunteerId: string | null;
    deliveredByName: string | null;
    adminNotes: string | null;
}

export interface AdminStats {
    usersCount: number;
    donationsCount: number;
    pendingDonations: number;
    todayDonations: number;
    pendingVolunteersCount: number;
}

export interface AdminVolunteer {
    id: string;
    name: string;
    phone: string;
}

export interface PendingVolunteer {
    id: string;
    name: string;
    phone: string;
    nationalId: string | null;
    vehicleType: VehicleType | null;
    zone: Zone | null;
    addressText: string | null;
    gender: Gender | null;
    dateOfBirth: Date | null;
    createdAt: Date;
}

export interface AdminUserData {
    id: string;
    name: string;
    phone: string;
    role: string;
    zone: Zone | null;
    vehicleType: VehicleType | null;
    createdAt: Date;
    _count: {
        assignedDonations: number;
    };
    isBlocked: boolean;
}
