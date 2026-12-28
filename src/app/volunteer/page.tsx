import Link from "next/link";
import { redirect } from "next/navigation";
import { User } from "lucide-react";
import { AccountBlockedCard } from "@/components/account-blocked-card";
import { StatusAlert } from "@/components/form-feedback";
import { JsonLd } from "@/components/json-ld";
import { PageHeader, PageShell } from "@/components/page-shell";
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
        number: "01",
        title: "عمل جماعي",
        subtitle: "انضم لفريق متعاون",
    },
    {
        number: "02",
        title: "بركة الوقت",
        subtitle: "استثمر وقتك في الخير",
    },
    {
        number: "03",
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

            <PageHeader
                compact
                eyebrow="التطوع"
                title="انضم لفريق التطوع"
                subtitle="سجل بياناتك، وهنراجع الطلب ونكلمك."
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 md:gap-8 mb-8 max-w-2xl mx-auto">
                {benefits.map(({ number, title, subtitle }) => (
                    <div key={title} className="border-t border-line pt-4">
                        <span className="block text-caption font-semibold text-brand tabular-nums mb-1.5">
                            {number}
                        </span>
                        <h2 className="text-body font-semibold text-ink mb-0.5">
                            {title}
                        </h2>
                        <p className="text-small text-ink-2">{subtitle}</p>
                    </div>
                ))}
            </div>

            <div className="max-w-xl mx-auto">
                {!session?.user ? (
                    <div className="bg-surface rounded-[12px] border border-line p-6 text-center">
                        <User className="size-6 text-brand mx-auto mb-3" aria-hidden="true" />
                        <h2 className="text-h3 text-ink mb-1.5">سجّل دخولك أولاً</h2>
                        <p className="text-small text-ink-2 mb-5">
                            للتسجيل كمتطوع، يجب أن يكون لديك حساب على المنصة
                        </p>
                        <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
                            <Button asChild variant="secondary" size="default" className="w-full sm:w-auto px-6">
                                <Link href="/login">تسجيل الدخول</Link>
                            </Button>
                            <Button asChild size="default" className="w-full sm:w-auto px-6">
                                <Link href="/signup">إنشاء حساب جديد</Link>
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div className="bg-surface rounded-[12px] border border-line p-4 sm:p-5 md:p-6">
                        <StatusAlert variant="info" className="mb-5">
                            <strong className="font-semibold">ملاحظة مهمة:</strong> سيتم مراجعة طلبك من قبل الإدارة.
                        </StatusAlert>

                        <div className="mb-5">
                            <h2 className="text-h3 text-ink mb-1">نموذج التسجيل</h2>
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
