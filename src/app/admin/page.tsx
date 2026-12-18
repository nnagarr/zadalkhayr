import { redirect } from "next/navigation";
import { AccountBlockedCard } from "@/components/account-blocked-card";
import { db } from "@/lib/db";
import { getCairoDayRangeUTC } from "@/lib/egypt-time";
import { buildNoIndexMetadata } from "@/lib/seo";
import { getCurrentUser, getSession, isPhoneBlockedCached } from "@/lib/session";
import { getSystemSettings } from "@/lib/settings";
import { AdminDashboard } from "./admin-dashboard";

export const metadata = buildNoIndexMetadata({
    title: "لوحة تحكم الإدارة",
});

const MAX_ADMIN_DONATIONS = 500;
const MAX_ADMIN_USERS = 1000;

export default async function AdminPage() {
    const session = await getSession();
    if (!session?.user?.id) {
        redirect("/");
    }

    // Reuses RootLayout's per-request DB user lookup so role demotions apply
    // immediately without running a duplicate User query.
    const dbUser = await getCurrentUser();

    if (!dbUser || dbUser.role !== "ADMIN") {
        redirect("/");
    }

    if (await isPhoneBlockedCached(dbUser.phone)) {
        return (
            <AccountBlockedCard message="تم حظر حسابك من الوصول للوحة التحكم. يرجى التواصل مع الدعم الفني." />
        );
    }

    const { start: todayStart, end: todayEnd } = getCairoDayRangeUTC();

    const [
        donations,
        donationsCount,
        pendingDonations,
        todayDonations,
        blockedPhones,
        pendingVolunteers,
        allUsers,
        usersCount,
        volunteers,
        systemSettings,
    ] = await Promise.all([
        db.donation.findMany({
            orderBy: [{ scheduledDate: "desc" }, { createdAt: "desc" }],
            take: MAX_ADMIN_DONATIONS,
            select: {
                id: true,
                createdAt: true,
                donorName: true,
                donorPhone: true,
                addressText: true,
                zone: true,
                quantity: true,
                deliveryMethod: true,
                scheduledDate: true,
                status: true,
                volunteerId: true,
                deliveredByName: true,
                adminNotes: true,
            },
        }),
        db.donation.count(),
        db.donation.count({ where: { status: "PENDING" } }),
        db.donation.count({
            where: { scheduledDate: { gte: todayStart, lte: todayEnd } },
        }),
        db.blockedPhone.findMany({
            select: { phone: true },
        }),
        db.user.findMany({
            where: { role: "PENDING_VOLUNTEER" },
            select: {
                id: true,
                name: true,
                phone: true,
                nationalId: true,
                vehicleType: true,
                zone: true,
                addressText: true,
                gender: true,
                dateOfBirth: true,
                createdAt: true,
            },
            orderBy: { createdAt: "desc" },
        }),
        db.user.findMany({
            take: MAX_ADMIN_USERS,
            select: {
                id: true,
                name: true,
                phone: true,
                role: true,
                zone: true,
                vehicleType: true,
                createdAt: true,
                _count: { select: { assignedDonations: true } },
            },
            orderBy: { createdAt: "desc" },
        }),
        db.user.count(),
        db.user.findMany({
            where: { role: { in: ["VOLUNTEER", "ADMIN"] } },
            select: { id: true, name: true, phone: true },
            orderBy: { createdAt: "desc" },
        }),
        getSystemSettings(),
    ]);

    const blockedPhonesSet = new Set(blockedPhones.map((b) => b.phone));
    const usersWithStatus = allUsers.map((u) => ({
        ...u,
        isBlocked: blockedPhonesSet.has(u.phone),
    }));

    return (
        <AdminDashboard
            userName={dbUser.name}
            stats={{
                usersCount,
                donationsCount,
                pendingDonations,
                todayDonations,
                pendingVolunteersCount: pendingVolunteers.length,
            }}
            donations={donations}
            blockedPhonesCount={blockedPhones.length}
            volunteers={volunteers}
            pendingVolunteers={pendingVolunteers}
            allUsers={usersWithStatus}
            systemSettings={{
                volunteerDashOpen: systemSettings.volunteerDashOpen,
                updatedAt: systemSettings.updatedAt,
                updatedBy: systemSettings.updatedBy,
            }}
        />
    );
}
