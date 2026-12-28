"use client";

import { useState } from "react";
import { CloudUpload, Loader2, Upload, Users } from "lucide-react";
import { StatusAlert } from "@/components/form-feedback";
import { MAX_BENEFICIARY_IMPORT_BYTES } from "@/lib/constants";
import { importBeneficiaries, type ImportBeneficiariesResult } from "../actions";

const EXAMPLE_JSON = `[
  {
    "name": "اسم المستفيد",
    "phoneNumber": 1012345678,
    "zone": "المنطقة",
    "address": "العنوان التفصيلي",
    "familyMembers": 4
  }
]`;

export function BeneficiariesTab() {
    const [isImporting, setIsImporting] = useState(false);
    const [importResult, setImportResult] = useState<ImportBeneficiariesResult | null>(null);

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > MAX_BENEFICIARY_IMPORT_BYTES) {
            setImportResult({
                success: false,
                error: "حجم الملف يتجاوز الحد الأقصى المسموح (2 ميجابايت)",
            });
            e.target.value = "";
            return;
        }

        setIsImporting(true);
        setImportResult(null);

        try {
            const text = await file.text();
            JSON.parse(text);

            const result = await importBeneficiaries(text);
            setImportResult(result);
            if (result.success) {
                e.target.value = "";
            }
        } catch {
            setImportResult({
                success: false,
                error: "فشل في قراءة الملف. تأكد من أنه ملف JSON صحيح.",
            });
        } finally {
            setIsImporting(false);
        }
    };

    return (
        <div className="space-y-6">
            <h2 className="text-h3 text-ink flex items-center gap-2">
                <Users className="size-5 text-brand" aria-hidden="true" />
                إدارة المستفيدين
            </h2>

            <div className="bg-surface rounded-[14px] border border-line p-4 sm:p-6">
                <h3 className="text-body font-semibold text-ink mb-3 flex items-center gap-2">
                    <Upload className="size-4 text-brand" aria-hidden="true" />
                    استيراد المستفيدين من ملف JSON
                </h3>

                <p className="text-small text-ink-2 mb-4">
                    قم برفع ملف JSON يحتوي على بيانات المستفيدين. الملف يجب أن يكون مصفوفة تحتوي
                    على:{" "}
                    <code className="bg-surface-2 border border-line px-2 py-0.5 rounded-[6px] text-ink break-all">
                        name, phoneNumber, zone, address, familyMembers
                    </code>
                </p>

                <label className="block cursor-pointer">
                    <input
                        type="file"
                        accept=".json"
                        onChange={handleFileUpload}
                        disabled={isImporting}
                        className="sr-only peer"
                    />
                    <div
                        className={`border-2 border-dashed rounded-[10px] p-6 text-center transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-brand peer-focus-visible:outline-offset-2 ${
                            isImporting
                                ? "border-brand bg-brand-soft"
                                : "border-line hover:border-brand hover:bg-surface-2"
                        }`}
                    >
                        {isImporting ? (
                            <div className="flex items-center justify-center gap-2 text-brand-strong text-small font-semibold">
                                <Loader2 className="animate-spin size-5" aria-hidden="true" />
                                جاري الاستيراد...
                            </div>
                        ) : (
                            <>
                                <CloudUpload className="size-8 mx-auto mb-2 text-ink-3" aria-hidden="true" />
                                <p className="text-body font-semibold text-ink">
                                    اضغط هنا لاختيار ملف JSON
                                </p>
                                <p className="text-caption text-ink-3 mt-1">
                                    يدعم ملفات .json فقط (حتى 2 ميجابايت)
                                </p>
                            </>
                        )}
                    </div>
                </label>

                {importResult && (
                    <StatusAlert
                        variant={importResult.success ? "success" : "error"}
                        className="mt-4"
                    >
                        {importResult.success
                            ? `تم استيراد ${importResult.count} مستفيد بنجاح${
                                  importResult.skipped > 0
                                      ? ` (تم تخطي ${importResult.skipped} صف غير صالح)`
                                      : ""
                              }`
                            : importResult.error}
                    </StatusAlert>
                )}
            </div>

            <div className="bg-surface-2 border border-line rounded-[14px] p-4 sm:p-6">
                <h4 className="text-body font-semibold text-ink mb-3">تنسيق الملف المطلوب:</h4>
                <pre
                    dir="ltr"
                    className="bg-surface border border-line rounded-[10px] p-4 text-caption text-ink overflow-x-auto"
                >
                    {EXAMPLE_JSON}
                </pre>
                <p className="text-small text-ink-2 mt-3">
                    <strong className="text-ink">ملاحظة:</strong> سيتم تعيين المستفيدين تلقائياً
                    للتبرعات عندما يستلم المتطوع الطلب. يتم اختيار مستفيد عشوائي لم يستلم تبرعاً
                    اليوم، مع تفضيل نفس منطقة المتطوع.
                </p>
            </div>
        </div>
    );
}
