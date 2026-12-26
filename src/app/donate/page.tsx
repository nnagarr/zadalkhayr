import { JsonLd } from "@/components/json-ld";
import { getCampaignStatus } from "@/lib/campaign";
import { getDonationWindowStatus } from "@/lib/egypt-time";
import { buildBreadcrumbJsonLd, buildPublicMetadata } from "@/lib/seo";
import { getCurrentUser } from "@/lib/session";
import { DonateForm } from "./donate-form";

export const metadata = buildPublicMetadata({
    title: "تبرع بالطعام",
    description:
        "ساهم في إفطار الصائمين في مدينة السادات عبر نموذج التبرع بالطعام، ليصلك أحد المتطوعين ويستلم الوجبات ويوصلها للمستحقين.",
    path: "/donate",
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "الرئيسية", path: "/" },
    { name: "تبرع بالطعام", path: "/donate" },
]);

export default async function DonatePage() {
    const user = await getCurrentUser();
    const userName = user?.name ?? "";
    const userPhone = user?.phone ?? "";

    const campaignStatus = getCampaignStatus();
    const { isClosed, isAfterIftar } = getDonationWindowStatus();

    return (
        <>
            <JsonLd data={breadcrumbJsonLd} />
            <DonateForm
                initialName={userName}
                initialPhone={userPhone}
                campaignStatus={campaignStatus}
                isClosed={isClosed}
                isAfterIftar={isAfterIftar}
            />
        </>
    );
}
