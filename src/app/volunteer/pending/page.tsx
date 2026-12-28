import Link from "next/link";
import { redirect } from "next/navigation";
import { Clock } from "lucide-react";
import { PageShell } from "@/components/page-shell";
import { Button } from "@/components/ui/button";
import { buildNoIndexMetadata } from "@/lib/seo";
import { getCurrentUser, getSession, isPhoneBlockedCached } from "@/lib/session";

export const metadata = buildNoIndexMetadata({
    title: "طلب التطوع قيد المراجعة",
});

export default async function VolunteerPendingPage() {
    const session = await getSession();
    if (!session?.user?.id) {
        redirect("/login");
    }

    const user = await getCurrentUser();

    if (!user) {
        redirect("/login");
    }

    if (await isPhoneBlockedCached(user.phone)) {
        redirect("/volunteer");
    }

    if (user.role === "VOLUNTEER" || user.role === "ADMIN") {
        redirect("/volunteer/dashboard");
    }

    if (user.role !== "PENDING_VOLUNTEER") {
        redirect("/volunteer");
    }

    return (
        <PageShell width="narrow">
            <div className="bg-surface rounded-[12px] border border-line p-6 text-center space-y-4">
                <div className="size-12 rounded-full bg-surface-2 text-brand flex items-center justify-center mx-auto">
                    <Clock className="size-6" aria-hidden="true" />
                </div>

                <div>
                    <h1 className="text-h2 font-bold text-ink mb-1.5">طلبك قيد المراجعة</h1>
                    <p className="text-body text-ink font-semibold">{user.name}</p>
                </div>

                <p className="text-small text-ink-2 max-w-[44ch] mx-auto">
                    طلبك وصل. هنراجعه ونتواصل معاك على رقمك.
                </p>

                <div className="pt-1">
                    <Button asChild variant="link" size="default">
                        <Link href="/contact">تواصل معنا</Link>
                    </Button>
                </div>
            </div>
        </PageShell>
    );
}
