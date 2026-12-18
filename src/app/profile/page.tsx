import { redirect } from "next/navigation";
import { AccountBlockedCard } from "@/components/account-blocked-card";
import { BackLink, PageShell } from "@/components/page-shell";
import { db } from "@/lib/db";
import { buildNoIndexMetadata } from "@/lib/seo";
import { getCurrentUser, getSession, isPhoneBlockedCached } from "@/lib/session";
import { normalizePhone } from "@/lib/validation-helpers";
import { ProfileClient } from "./profile-client";

export const metadata = buildNoIndexMetadata({
    title: "الملف الشخصي",
});

export default async function ProfilePage() {
    const session = await getSession();
    if (!session?.user?.id) {
        redirect("/login");
    }

    // Reuses RootLayout's per-request user query (non-sensitive fields only).
    const user = await getCurrentUser();

    if (!user) {
        redirect("/login");
    }

    if (await isPhoneBlockedCached(user.phone)) {
        return (
            <AccountBlockedCard message="تم حظر حسابك من الوصول للمنصة. يرجى التواصل مع الإدارة." />
        );
    }

    const normalizedPhone = normalizePhone(user.phone);
    const [donations, totalDonationsCount] = await Promise.all([
        db.donation.findMany({
            where: { donorPhone: normalizedPhone },
            orderBy: { createdAt: "desc" },
            take: 50,
            select: {
                id: true,
                quantity: true,
                description: true,
                status: true,
                createdAt: true,
                scheduledDate: true,
            },
        }),
        db.donation.count({
            where: { donorPhone: normalizedPhone },
        }),
    ]);

    return (
        <PageShell width="wide" glow="amber" containerClassName="pb-12">
            <BackLink />

            <ProfileClient
                user={user}
                donations={donations}
                donationsCount={totalDonationsCount}
            />
        </PageShell>
    );
}
