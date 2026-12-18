import Link from "next/link";
import { redirect } from "next/navigation";
import { Clock, Star, User, Users } from "lucide-react";
import { AccountBlockedCard } from "@/components/account-blocked-card";
import { StatusAlert } from "@/components/form-feedback";
import { JsonLd } from "@/components/json-ld";
import { BackLink, PageHeader, PageShell } from "@/components/page-shell";
import { Button } from "@/components/ui/button";
import { buildBreadcrumbJsonLd, buildPublicMetadata } from "@/lib/seo";
import { getCurrentUser, getSession, isPhoneBlockedCached } from "@/lib/session";
import { VolunteerRegistrationForm } from "./volunteer-form";

export const metadata = buildPublicMetadata({
    title: "تطوع معنا",
    description:
        "انضم إلى فريق متطوعي زاد الخير في مدينة السادات للمساهمة في جمع الطعام وتوصيل وجبات الإفطار للمحتاجين في رمضان.",
    path: "/volunteer",
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "الرئيسية", path: "/" },
    { name: "تطوع معنا", path: "/volunteer" },
]);

export default async function VolunteerPage() {
    const session = await getSession();

    if (session?.user?.id) {
        const user = await getCurrentUser();

        if (!user) {
            redirect("/login");
        }

        if (await isPhoneBlockedCached(user.phone)) {
            return (
                <AccountBlockedCard message="تم حظر حسابك من الوصول لصفحة التطوع. يرجى التواصل مع الإدارة للمراجعة." />
            );
        }

        if (user.role === "ADMIN" || user.role === "VOLUNTEER") {
            redirect("/volunteer/dashboard");
        }
        if (user.role === "PENDING_VOLUNTEER") {
            redirect("/volunteer/pending");
        }
    }

    const benefits = [
        {
            icon: Users,
            title: "عمل جماعي",
            subtitle: "انضم لفريق متعاون",
            className: "bg-teal-500/20 text-teal-400",
        },
        {
            icon: Clock,
            title: "بركة الوقت",
            subtitle: "استثمر وقتك في الخير",
            className: "bg-amber-500/20 text-amber-400",
        },
        {
            icon: Star,
            title: "أجر عظيم",
            subtitle: "ثواب إفطار الصائمين",
            className: "bg-green-500/20 text-green-400",
        },
    ];

    return (
        <PageShell width="wide" glow="teal">
            <JsonLd data={breadcrumbJsonLd} />
            <BackLink />

            <PageHeader
                icon={
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-teal-500/20 to-blue-500/20 text-teal-400">
                        <Users className="w-10 h-10" aria-hidden="true" />
                    </div>
                }
                title={
                    <>
                        انضم لفريق{" "}
                        <span className="text-transparent bg-clip-text bg-gradient-to-l from-teal-300 to-teal-500">
                            التطوع
                        </span>
                    </>
                }
                subtitle="ساهم معنا في توصيل الطعام للمحتاجين وكن جزءاً من هذا العمل الخيري المبارك"
            />

            <div className="mb-6 md:mb-10">
                <div className="grid grid-cols-3 gap-2 md:gap-4">
                    {benefits.map((benefit) => {
                        const Icon = benefit.icon;
                        return (
                            <div
                                key={benefit.title}
                                className="p-3 md:p-5 rounded-xl md:rounded-2xl bg-white/5 border border-white/10 text-center"
                            >
                                <div
                                    className={`w-9 h-9 md:w-12 md:h-12 rounded-xl flex items-center justify-center mx-auto mb-2 md:mb-3 ${benefit.className}`}
                                >
                                    <Icon className="w-4 h-4 md:w-6 md:h-6" aria-hidden="true" />
                                </div>
                                <h2 className="font-bold text-white text-xs md:text-base mb-0 md:mb-1">
                                    {benefit.title}
                                </h2>
                                <p className="text-xs md:text-sm text-white/60 hidden md:block">
                                    {benefit.subtitle}
                                </p>
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="max-w-2xl mx-auto">
                {!session?.user ? (
                    <div className="bg-white/5 backdrop-blur-sm rounded-3xl border border-white/10 p-8 text-center">
                        <div className="w-16 h-16 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto mb-6">
                            <User className="w-8 h-8" aria-hidden="true" />
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-3">سجّل دخولك أولاً</h2>
                        <p className="text-white/60 mb-6">
                            للتسجيل كمتطوع، يجب أن يكون لديك حساب على المنصة
                        </p>
                        <div className="flex flex-col sm:flex-row gap-3 justify-center">
                            <Button asChild variant="outline" size="lg" className="w-full sm:w-auto px-8">
                                <Link href="/login">تسجيل الدخول</Link>
                            </Button>
                            <Button asChild size="lg" className="w-full sm:w-auto px-8">
                                <Link href="/signup">إنشاء حساب جديد</Link>
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div className="bg-white/5 backdrop-blur-sm rounded-3xl border border-white/10 p-6 md:p-8">
                        <StatusAlert variant="info" className="mb-6 justify-start text-right">
                            <span>
                                <strong className="font-semibold">ملاحظة مهمة:</strong> سيتم مراجعة طلبك من قبل الإدارة.
                            </span>
                        </StatusAlert>

                        <div className="mb-8">
                            <h2 className="text-2xl font-bold text-white mb-2">نموذج التسجيل</h2>
                            <p className="text-white/60">
                                أكمل البيانات التالية للانضمام لفريق التطوع
                            </p>
                        </div>
                        <VolunteerRegistrationForm />
                    </div>
                )}
            </div>
        </PageShell>
    );
}
