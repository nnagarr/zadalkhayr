import { redirect } from "next/navigation";
import { Clock, MessageCircle } from "lucide-react";
import { BackLink, PageShell } from "@/components/page-shell";
import { Button } from "@/components/ui/button";
import { buildNoIndexMetadata } from "@/lib/seo";
import { getCurrentUser, getSession, isPhoneBlockedCached } from "@/lib/session";
import { SITE } from "@/lib/site-config";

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
            <BackLink />

            <div className="bg-surface rounded-[14px] border border-line p-6 md:p-8 text-center space-y-5">
                <div className="size-16 rounded-full bg-surface-2 text-brand flex items-center justify-center mx-auto">
                    <Clock className="size-8" aria-hidden="true" />
                </div>

                <div>
                    <h1 className="text-h1 font-bold text-ink mb-2">طلبك قيد المراجعة</h1>
                    <p className="text-body-lg text-ink font-semibold">{user.name}</p>
                </div>

                <p className="text-body text-ink-2 max-w-[46ch] mx-auto">
                    طلبك وصل. هنراجعه ونكلمك على واتساب.
                </p>

                <div className="pt-2">
                    <Button asChild variant="link" size="lg">
                        <a
                            href={SITE.whatsapp}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <MessageCircle className="size-5" aria-hidden="true" />
                            كلمنا على واتساب
                        </a>
                    </Button>
                </div>
            </div>
        </PageShell>
    );
}
