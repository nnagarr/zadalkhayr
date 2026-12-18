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
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Users className="w-6 h-6 text-pink-400" />
                إدارة المستفيدين
            </h2>

            <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-6">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                    <Upload className="w-5 h-5 text-pink-400" />
                    استيراد المستفيدين من ملف JSON
                </h3>

                <p className="text-white/60 text-sm mb-4">
                    قم برفع ملف JSON يحتوي على بيانات المستفيدين. الملف يجب أن يكون مصفوفة تحتوي
                    على:
                    <code className="bg-black/30 px-2 py-1 rounded mx-1 text-pink-400">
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
                        className={`border-2 border-dashed rounded-xl p-6 text-center transition-all peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:border-pink-400 ${
                            isImporting
                                ? "border-pink-500/50 bg-pink-500/10"
                                : "border-white/20 hover:border-pink-500/50 hover:bg-white/5"
                        }`}
                    >
                        {isImporting ? (
                            <div className="flex items-center justify-center gap-2 text-pink-300">
                                <Loader2 className="animate-spin h-5 w-5" aria-hidden="true" />
                                جاري الاستيراد...
                            </div>
                        ) : (
                            <>
                                <CloudUpload className="w-10 h-10 mx-auto mb-2 text-white/50" aria-hidden="true" />
                                <p className="text-white/80">اضغط هنا لاختيار ملف JSON</p>
                                <p className="text-white/55 text-xs mt-1">يدعم ملفات .json فقط (حتى 2 ميجابايت)</p>
                            </>
                        )}
                    </div>
                </label>

                {importResult && (
                    <StatusAlert
                        variant={importResult.success ? "success" : "error"}
                        className="mt-4 justify-start"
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

            <div className="bg-pink-500/10 border border-pink-500/20 rounded-2xl p-6">
                <h4 className="font-bold text-pink-400 mb-3">تنسيق الملف المطلوب:</h4>
                <pre
                    dir="ltr"
                    className="bg-black/30 rounded-lg p-4 text-xs text-white/80 overflow-x-auto"
                >
                    {EXAMPLE_JSON}
                </pre>
                <p className="text-white/60 text-sm mt-3">
                    <strong>ملاحظة:</strong> سيتم تعيين المستفيدين تلقائياً للتبرعات عندما يستلم
                    المتطوع الطلب. يتم اختيار مستفيد عشوائي لم يستلم تبرعاً اليوم، مع تفضيل نفس منطقة
                    المتطوع.
                </p>
            </div>
        </div>
    );
}
