import { redirect } from "next/navigation";
import { Clock } from "lucide-react";
import { StatusAlert } from "@/components/form-feedback";
import { BackLink, PageHeader, PageShell } from "@/components/page-shell";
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
        <PageShell width="narrow" glow="amber">
            <BackLink />

            <div className="text-center">
                <PageHeader
                    compact
                    icon={
                        <div className="inline-flex items-center justify-center w-24 h-24 rounded-3xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 text-amber-400">
                            <Clock className="w-12 h-12" aria-hidden="true" />
                        </div>
                    }
                    title={
                        <>
                            طلبك{" "}
                            <span className="text-transparent bg-clip-text bg-gradient-to-l from-amber-300 to-amber-500">
                                قيد المراجعة
                            </span>
                        </>
                    }
                />

                <p className="text-lg text-white/75 mb-8 leading-relaxed -mt-2">
                    شكراً لك يا <span className="text-amber-400 font-medium">{user.name}</span> على
                    رغبتك في التطوع معنا!
                    <br />
                    طلبك قيد المراجعة من قبل الإدارة وسيتم إشعارك عند الموافقة.
                </p>

                <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-6 mb-6">
                    <div className="flex items-center justify-center gap-3 mb-3">
                        <div
                            className="w-3 h-3 rounded-full bg-amber-500 animate-pulse"
                            aria-hidden="true"
                        />
                        <span className="text-amber-400 font-medium">في انتظار الموافقة</span>
                    </div>
                    <p className="text-sm text-white/60">
                        يرجى الانتظار، سيتم مراجعة طلبك في أقرب وقت ممكن
                    </p>
                </div>

                <StatusAlert variant="info" className="justify-start text-right">
                    <span>
                        <strong className="font-semibold">ملاحظة:</strong> بمجرد الموافقة على طلبك،
                        ستتمكن من الوصول للوحة تحكم المتطوعين واستلام المهام.
                    </span>
                </StatusAlert>
            </div>
        </PageShell>
    );
}
