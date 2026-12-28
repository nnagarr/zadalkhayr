import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { PageHeader, PageShell } from "@/components/page-shell";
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
        id: "general",
        title: "مقدمة عامة",
        content: [
            'مرحباً بكم في منصة "زاد الخير". باستخدامك لهذه المنصة سواء كنت متبرعاً أو متطوعاً، فإنك توافق على الالتزام بالشروط والأحكام التالية.',
            "تهدف هذه الشروط لضمان سلامة وجودة العملية الخيرية وتنظيم العلاقة بين جميع الأطراف.",
            "هذه المبادرة هي عمل تطوعي خيري غير هادف للربح، وجميع المشاركين فيها يساهمون بدافع المسؤولية المجتمعية وحب الخير.",
        ],
    },
    {
        id: "donations",
        title: "شروط التبرع بالطعام",
        items: [
            "يجب أن يكون الطعام طازجاً وصالحاً للاستهلاك الآدمي وصحياً تماماً",
            "يجب تغليف الطعام بشكل نظيف وآمن لضمان عدم تعرضه للتلوث أثناء النقل",
            "يفضل تحديد مكونات الوجبة وتاريخ إعدادها إذا لزم الأمر",
            "المتبرع يتحمل المسؤولية الأخلاقية عن جودة الطعام المقدم",
        ],
    },
    {
        id: "volunteering",
        title: "مجال التوصيل والتطوع",
        items: [
            "التطوع للتوصيل هو مسؤولية وأمانة، يلتزم المتطوع بالحفاظ على الطعام وتوصيله في الوقت المحدد",
            "التعامل مع المستفيدين يجب أن يكون بقمة الاحترام وحفظ الكرامة والخصوصية",
            "جميع البيانات الخاصة بالمتبرعين أو المستفيدين هي سرية ولا يجوز مشاركتها",
        ],
    },
    {
        id: "privacy",
        title: "الخصوصية وحماية البيانات",
        items: [
            "نحن نحترم خصوصيتك ونلتزم بحماية بياناتك الشخصية",
            "لن يتم مشاركة بياناتك مع أي جهة خارجية دون موافقتك",
            "تُستخدم بياناتك فقط لغرض تنظيم وتسهيل عملية التبرع والتوصيل",
            "يمكنك طلب حذف بياناتك في أي وقت عبر التواصل معنا",
        ],
    },
    {
        id: "disclaimer",
        title: "إخلاء المسؤولية",
        content: [
            "تعمل منصة زاد الخير كوسيط تقني بين المتبرعين والمتطوعين والمحتاجين.",
            "نحن نبذل قصارى جهدنا للتحقق وضمان سير العملية بسلاسة، ولكننا لا نتحمل المسؤولية القانونية المباشرة عن جودة الطعام أو تصرفات الأفراد الشخصية خارج إطار المبادرة المنظم.",
        ],
    },
] as const;

export default function TermsPage() {
    return (
        <PageShell width="medium">
            <JsonLd data={breadcrumbJsonLd} />

            <PageHeader
                compact
                eyebrow="القانونية"
                title="الشروط والأحكام"
                subtitle="سياسة الاستخدام والمشاركة في مبادرة زاد الخير"
            />

            <article className="bg-surface rounded-[12px] border border-line p-5 md:p-6 divide-y divide-line">
                {termsSections.map((section) => (
                    <section
                        key={section.id}
                        id={section.id}
                        className="py-5 first:pt-0 last:pb-0 scroll-mt-20"
                    >
                        <h2 className="text-body font-semibold text-ink mb-2">
                            {section.title}
                        </h2>

                        {"content" in section ? (
                            <div className="space-y-2">
                                {section.content.map((paragraph) => (
                                    <p
                                        key={paragraph}
                                        className="text-small leading-[1.8] text-ink-2 max-w-[68ch]"
                                    >
                                        {paragraph}
                                    </p>
                                ))}
                            </div>
                        ) : (
                            <ul className="list-disc list-inside space-y-1.5 text-small leading-[1.8] text-ink-2">
                                {section.items.map((item) => (
                                    <li key={item}>{item}</li>
                                ))}
                            </ul>
                        )}
                    </section>
                ))}
            </article>

            <div className="mt-6 text-center space-y-1">
                <p className="text-caption text-ink-2">
                    باستخدامك للمنصة، فإنك توافق على هذه الشروط والأحكام
                </p>
                <p className="text-caption text-ink-2">
                    لديك استفسار؟{" "}
                    <Link
                        href="/contact"
                        className="text-brand font-semibold hover:text-brand-strong underline-offset-4 hover:underline"
                    >
                        تواصل معنا
                    </Link>
                </p>
            </div>
        </PageShell>
    );
}
