import Link from "next/link";
import { AlertTriangle, Heart, Scale, ShieldCheck, Truck } from "lucide-react";
import { JsonLd } from "@/components/json-ld";
import { BackLink, PageHeader, PageShell } from "@/components/page-shell";
import { buildBreadcrumbJsonLd, buildPublicMetadata } from "@/lib/seo";

export const metadata = buildPublicMetadata({
    title: "الشروط والأحكام",
    description:
        "شروط التبرع بالطعام والتطوع للتوصيل وسياسة الخصوصية وحماية البيانات في منصة زاد الخير الخيرية بمدينة السادات.",
    path: "/terms",
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "الرئيسية", path: "/" },
    { name: "الشروط والأحكام", path: "/terms" },
]);

const termsSections = [
    {
        icon: Scale,
        title: "مقدمة عامة",
        color: "amber",
        content: [
            'مرحباً بكم في منصة "زاد الخير". باستخدامك لهذه المنصة سواء كنت متبرعاً أو متطوعاً، فإنك توافق على الالتزام بالشروط والأحكام التالية.',
            "تهدف هذه الشروط لضمان سلامة وجودة العملية الخيرية وتنظيم العلاقة بين جميع الأطراف.",
            "هذه المبادرة هي عمل تطوعي خيري غير هادف للربح، وجميع المشاركين فيها يساهمون بدافع المسؤولية المجتمعية وحب الخير.",
        ],
    },
    {
        icon: Heart,
        title: "شروط التبرع بالطعام",
        color: "red",
        items: [
            "يجب أن يكون الطعام طازجاً وصالحاً للاستهلاك الآدمي وصحياً تماماً",
            "يجب تغليف الطعام بشكل نظيف وآمن لضمان عدم تعرضه للتلوث أثناء النقل",
            "يفضل تحديد مكونات الوجبة وتاريخ إعدادها إذا لزم الأمر",
            "المتبرع يتحمل المسؤولية الأخلاقية عن جودة الطعام المقدم",
        ],
    },
    {
        icon: Truck,
        title: "مجال التوصيل والتطوع",
        color: "teal",
        items: [
            "التطوع للتوصيل هو مسؤولية وأمانة، يلتزم المتطوع بالحفاظ على الطعام وتوصيله في الوقت المحدد",
            "التعامل مع المستفيدين يجب أن يكون بقمة الاحترام وحفظ الكرامة والخصوصية",
            "جميع البيانات الخاصة بالمتبرعين أو المستفيدين هي سرية ولا يجوز مشاركتها",
        ],
    },
    {
        icon: ShieldCheck,
        title: "الخصوصية وحماية البيانات",
        color: "blue",
        items: [
            "نحن نحترم خصوصيتك ونلتزم بحماية بياناتك الشخصية",
            "لن يتم مشاركة بياناتك مع أي جهة خارجية دون موافقتك",
            "تُستخدم بياناتك فقط لغرض تنظيم وتسهيل عملية التبرع والتوصيل",
            "يمكنك طلب حذف بياناتك في أي وقت عبر التواصل معنا",
        ],
    },
    {
        icon: AlertTriangle,
        title: "إخلاء المسؤولية",
        color: "orange",
        content: [
            "تعمل منصة زاد الخير كوسيط تقني بين المتبرعين والمتطوعين والمحتاجين.",
            "نحن نبذل قصارى جهدنا للتحقق وضمان سير العملية بسلاسة، ولكننا لا نتحمل المسؤولية القانونية المباشرة عن جودة الطعام أو تصرفات الأفراد الشخصية خارج إطار المبادرة المنظم.",
        ],
    },
] as const;

const colorClasses = {
    amber: {
        bg: "bg-amber-500/10",
        border: "border-amber-500/20",
        text: "text-amber-400",
        dot: "bg-amber-400",
        iconBg: "bg-amber-500/20",
    },
    red: {
        bg: "bg-red-500/10",
        border: "border-red-500/20",
        text: "text-red-400",
        dot: "bg-red-400",
        iconBg: "bg-red-500/20",
    },
    teal: {
        bg: "bg-teal-500/10",
        border: "border-teal-500/20",
        text: "text-teal-400",
        dot: "bg-teal-400",
        iconBg: "bg-teal-500/20",
    },
    blue: {
        bg: "bg-blue-500/10",
        border: "border-blue-500/20",
        text: "text-blue-400",
        dot: "bg-blue-400",
        iconBg: "bg-blue-500/20",
    },
    orange: {
        bg: "bg-orange-500/10",
        border: "border-orange-500/20",
        text: "text-orange-400",
        dot: "bg-orange-400",
        iconBg: "bg-orange-500/20",
    },
} as const;

export default function TermsPage() {
    return (
        <PageShell width="medium" glow="amber">
            <JsonLd data={breadcrumbJsonLd} />
            <BackLink />

            <PageHeader
                eyebrow="القانونية"
                title={
                    <>
                        الشروط{" "}
                        <span className="text-transparent bg-clip-text bg-gradient-to-l from-amber-300 to-amber-500">
                            والأحكام
                        </span>
                    </>
                }
                subtitle="سياسة الاستخدام والمشاركة في مبادرة زاد الخير"
            />

            <div className="space-y-6">
                {termsSections.map((section) => {
                    const colors = colorClasses[section.color];
                    const Icon = section.icon;
                    return (
                        <div
                            key={section.title}
                            className={`rounded-2xl ${colors.bg} border ${colors.border} overflow-hidden`}
                        >
                            <div className="p-6 flex items-center gap-4 border-b border-white/5">
                                <div
                                    className={`w-12 h-12 rounded-xl ${colors.iconBg} ${colors.text} flex items-center justify-center shrink-0`}
                                >
                                    <Icon className="w-6 h-6" aria-hidden="true" />
                                </div>
                                <h2 className="text-xl font-bold text-white">{section.title}</h2>
                            </div>

                            <div className="p-6 pt-4">
                                {"content" in section ? (
                                    <div className="space-y-4">
                                        {section.content.map((paragraph) => (
                                            <p
                                                key={paragraph}
                                                className="text-white/75 leading-relaxed"
                                            >
                                                {paragraph}
                                            </p>
                                        ))}
                                    </div>
                                ) : (
                                    <ul className="space-y-3">
                                        {section.items.map((item) => (
                                            <li key={item} className="flex items-start gap-3">
                                                <span
                                                    className={`w-2 h-2 mt-2 rounded-full ${colors.dot} shrink-0`}
                                                    aria-hidden="true"
                                                />
                                                <span className="text-white/75">{item}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="mt-12">
                <div className="p-6 rounded-2xl bg-white/5 border border-white/10 text-center">
                    <p className="text-white/65 text-sm">
                        باستخدامك للمنصة، فإنك توافق على هذه الشروط والأحكام
                    </p>
                </div>
            </div>

            <div className="mt-8 text-center">
                <p className="text-white/60 text-sm">
                    لديك استفسار؟{" "}
                    <Link
                        href="/contact"
                        className="text-amber-400 hover:text-amber-300 transition-colors"
                    >
                        تواصل معنا
                    </Link>
                </p>
            </div>
        </PageShell>
    );
}
