import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle2, ClipboardList, Clock, Home, Package } from "lucide-react";
import { PageShell } from "@/components/page-shell";
import { StatCard } from "@/components/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ACTIVE_DONATION_STATUSES } from "@/lib/constants";
import { db } from "@/lib/db";
import { getCairoDayRangeUTC } from "@/lib/egypt-time";
import { buildNoIndexMetadata } from "@/lib/seo";
import { getCurrentUser, getSession, isPhoneBlockedCached } from "@/lib/session";
import { getSystemSettings } from "@/lib/settings";
import { VolunteerDashboardClient } from "./volunteer-dashboard";

export const metadata = buildNoIndexMetadata({
    title: "لوحة تحكم المتطوعين",
});

export default async function VolunteerDashboardPage() {
    const session = await getSession();
    if (!session?.user?.id) {
        redirect("/volunteer");
    }

    // Reuses RootLayout's per-request user lookup.
    const user = await getCurrentUser();

    if (!user || (await isPhoneBlockedCached(user.phone))) {
        redirect("/volunteer");
    }

    if (user.role !== "VOLUNTEER" && user.role !== "ADMIN") {
        redirect("/volunteer");
    }

    const { start: todayStart, end: todayEnd } = getCairoDayRangeUTC();

    const [
        activeOrders,
        todayDonationsCount,
        completedDonationsCount,
        totalDonationsCount,
        pendingDonations,
        helpRequests,
        systemSettings,
    ] = await Promise.all([
        // Only load active assigned orders (capped by MAX_ACTIVE_VOLUNTEER_DONATIONS)
        // instead of every historical completed donation + past beneficiary PII.
        db.donation.findMany({
            where: {
                volunteerId: user.id,
                status: { in: ACTIVE_DONATION_STATUSES },
            },
            orderBy: { updatedAt: "desc" },
            select: {
                id: true,
                donorName: true,
                donorPhone: true,
                addressText: true,
                status: true,
                updatedAt: true,
                beneficiary: {
                    select: {
                        id: true,
                        name: true,
                        phone: true,
                        zone: true,
                        address: true,
                        familyMembers: true,
                    },
                },
            },
        }),
        db.donation.count({
            where: {
                volunteerId: user.id,
                scheduledDate: { gte: todayStart, lte: todayEnd },
            },
        }),
        db.donation.count({
            where: {
                volunteerId: user.id,
                status: "COMPLETED",
            },
        }),
        db.donation.count({
            where: { volunteerId: user.id },
        }),
        db.donation.findMany({
            where: {
                status: "PENDING",
                volunteerId: null,
                deliveryMethod: "PICKUP",
                scheduledDate: { gte: todayStart, lte: todayEnd },
            },
            orderBy: { createdAt: "desc" },
            select: {
                id: true,
                donorName: true,
                zone: true,
                quantity: true,
                status: true,
            },
        }),
        db.helpRequest.findMany({
            where: { status: { in: ["PENDING", "ACCEPTED"] } },
            select: {
                id: true,
                createdAt: true,
                reason: true,
                location: true,
                status: true,
                requesterId: true,
                helperId: true,
                donationId: true,
                requester: { select: { id: true, name: true, phone: true } },
                helper: { select: { id: true, name: true, phone: true } },
            },
            orderBy: { createdAt: "desc" },
        }),
        getSystemSettings(),
    ]);

    // Strip beneficiary PII while order is still ASSIGNED (matches UI least-privilege).
    const sanitizedActiveOrders = activeOrders.map((order) => ({
        ...order,
        beneficiary: order.status === "ASSIGNED" ? null : order.beneficiary,
    }));

    pendingDonations.sort((a, b) => {
        if (a.zone === user.zone && b.zone !== user.zone) return -1;
        if (a.zone !== user.zone && b.zone === user.zone) return 1;
        return 0;
    });

    const stats = [
        {
            label: "طلبات اليوم",
            value: todayDonationsCount,
            icon: Clock,
        },
        {
            label: "الطلبات النشطة",
            value: activeOrders.length,
            icon: ClipboardList,
        },
        {
            label: "الطلبات المكتملة",
            value: completedDonationsCount,
            icon: CheckCircle2,
        },
        {
            label: "إجمالي الطلبات",
            value: totalDonationsCount,
            icon: Package,
        },
    ];

    return (
        <PageShell containerClassName="py-8 md:py-12">
            {/* Header */}
            <div className="bg-surface rounded-[14px] border border-line p-5 md:p-6 mb-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-h2 text-ink">لوحة المتطوعين</h1>
                        <p className="text-body text-ink-2 mt-1">
                            أهلاً بك <span className="text-ink font-semibold">{user.name}</span>
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Badge variant="teal">متطوع</Badge>
                        <Button asChild variant="outline" size="icon" aria-label="العودة للرئيسية">
                            <Link href="/">
                                <Home className="size-5" aria-hidden="true" />
                            </Link>
                        </Button>
                    </div>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
                {stats.map((stat) => (
                    <StatCard
                        key={stat.label}
                        label={stat.label}
                        value={stat.value}
                        icon={stat.icon}
                    />
                ))}
            </div>

            <VolunteerDashboardClient
                activeOrders={sanitizedActiveOrders}
                availableDonations={pendingDonations}
                volunteerZone={user.zone}
                volunteerId={user.id}
                helpRequests={helpRequests}
                isSystemOpen={systemSettings.volunteerDashOpen}
            />
        </PageShell>
    );
}
