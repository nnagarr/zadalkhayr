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

const benefits = [
    {
        icon: Users,
        title: "عمل جماعي",
        subtitle: "انضم لفريق متعاون",
    },
    {
        icon: Clock,
        title: "بركة الوقت",
        subtitle: "استثمر وقتك في الخير",
    },
    {
        icon: Star,
        title: "أجر عظيم",
        subtitle: "ثواب إفطار الصائمين",
    },
];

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

    return (
        <PageShell width="wide">
            <JsonLd data={breadcrumbJsonLd} />
            <BackLink />

            <PageHeader
                title="انضم لفريق التطوع"
                subtitle="سجل بياناتك، وهنراجع الطلب ونكلمك."
            />

            <div className="mb-8 md:mb-10">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {benefits.map(({ icon: Icon, title, subtitle }) => (
                        <div
                            key={title}
                            className="p-5 rounded-[14px] bg-surface border border-line text-center"
                        >
                            <div className="size-10 rounded-[10px] bg-brand-soft text-brand flex items-center justify-center mx-auto mb-3">
                                <Icon className="size-5" aria-hidden="true" />
                            </div>
                            <h2 className="text-body font-semibold text-ink mb-1">
                                {title}
                            </h2>
                            <p className="text-small text-ink-2">
                                {subtitle}
                            </p>
                        </div>
                    ))}
                </div>
            </div>

            <div className="max-w-2xl mx-auto">
                {!session?.user ? (
                    <div className="bg-surface rounded-[14px] border border-line p-6 md:p-8 text-center">
                        <div className="size-14 rounded-[10px] bg-brand-soft text-brand flex items-center justify-center mx-auto mb-5">
                            <User className="size-7" aria-hidden="true" />
                        </div>
                        <h2 className="text-h2 text-ink mb-2">سجّل دخولك أولاً</h2>
                        <p className="text-body text-ink-2 mb-6">
                            للتسجيل كمتطوع، يجب أن يكون لديك حساب على المنصة
                        </p>
                        <div className="flex flex-col sm:flex-row gap-3 justify-center">
                            <Button asChild variant="secondary" size="lg" className="w-full sm:w-auto px-8">
                                <Link href="/login">تسجيل الدخول</Link>
                            </Button>
                            <Button asChild size="lg" className="w-full sm:w-auto px-8">
                                <Link href="/signup">إنشاء حساب جديد</Link>
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div className="bg-surface rounded-[14px] border border-line p-5 md:p-8">
                        <StatusAlert variant="info" className="mb-6">
                            <strong className="font-semibold">ملاحظة مهمة:</strong> سيتم مراجعة طلبك من قبل الإدارة.
                        </StatusAlert>

                        <div className="mb-6">
                            <h2 className="text-h2 text-ink mb-1">نموذج التسجيل</h2>
                            <p className="text-small text-ink-2">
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
