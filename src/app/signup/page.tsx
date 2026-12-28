"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Loader2, Lock, Phone, User } from "lucide-react";
import { AuthInput, AuthShell, FieldError, FormError } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { signUp } from "@/lib/auth-actions";

export default function SignupPage() {
    const [state, action, isPending] = useActionState(signUp, undefined);
    const [showPassword, setShowPassword] = useState(false);

    const fieldErrors =
        typeof state?.error === "object" && state.error !== null ? state.error : {};
    const formError = typeof state?.error === "string" ? state.error : null;

    return (
        <AuthShell title="إنشاء حساب جديد" subtitle="انضم إلى مجتمع زاد الخير">
            <form action={action} className="space-y-5">
                <div>
                    <Label htmlFor="name">الاسم الكامل</Label>
                    <AuthInput
                        id="name"
                        name="name"
                        autoComplete="name"
                        placeholder="اسمك الكريم"
                        required
                        aria-invalid={Boolean(fieldErrors.name) || undefined}
                        aria-describedby={fieldErrors.name ? "name-error" : undefined}
                        icon={<User className="size-5" />}
                    />
                    <FieldError id="name-error" message={fieldErrors.name} />
                </div>

                <div>
                    <Label htmlFor="phone">رقم الهاتف</Label>
                    <AuthInput
                        id="phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        placeholder="010xxxxxxxx"
                        required
                        dir="ltr"
                        className="text-start tabular-nums"
                        aria-invalid={Boolean(fieldErrors.phone) || undefined}
                        aria-describedby={fieldErrors.phone ? "phone-error" : undefined}
                        icon={<Phone className="size-5" />}
                    />
                    <FieldError id="phone-error" message={fieldErrors.phone} />
                </div>

                <div>
                    <Label htmlFor="password">كلمة المرور</Label>
                    <AuthInput
                        id="password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        placeholder="••••••••"
                        required
                        minLength={6}
                        dir="ltr"
                        aria-invalid={Boolean(fieldErrors.password) || undefined}
                        aria-describedby={
                            fieldErrors.password ? "password-hint password-error" : "password-hint"
                        }
                        icon={<Lock className="size-5" />}
                        rightElement={
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => setShowPassword((prev) => !prev)}
                                aria-pressed={showPassword}
                                aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                                className="size-10 text-ink-3 hover:text-ink"
                            >
                                {showPassword ? (
                                    <EyeOff className="size-5" aria-hidden="true" />
                                ) : (
                                    <Eye className="size-5" aria-hidden="true" />
                                )}
                            </Button>
                        }
                    />
                    <FieldError id="password-error" message={fieldErrors.password} />
                    <p id="password-hint" className="text-ink-3 text-caption mt-1.5">
                        يجب أن تكون كلمة المرور 6 أحرف على الأقل
                    </p>
                </div>

                <FormError error={formError} />

                <p className="text-ink-3 text-caption text-center">
                    بالتسجيل، أنت توافق على{" "}
                    <Link
                        href="/terms"
                        className="text-brand hover:text-brand-strong underline-offset-4 hover:underline"
                    >
                        الشروط والأحكام
                    </Link>
                </p>

                <Button type="submit" size="lg" disabled={isPending} className="w-full">
                    {isPending ? (
                        <>
                            <Loader2 className="size-5 animate-spin" aria-hidden="true" />
                            جاري إنشاء الحساب...
                        </>
                    ) : (
                        "إنشاء حساب"
                    )}
                </Button>

                <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-line" />
                    </div>
                    <div className="relative flex justify-center text-small">
                        <span className="px-3 bg-surface text-ink-3">أو</span>
                    </div>
                </div>

                <p className="text-center text-small text-ink-2">
                    لديك حساب بالفعل؟{" "}
                    <Link
                        href="/login"
                        className="text-brand hover:text-brand-strong font-semibold transition-colors rounded-[4px] focus-visible:outline-2 focus-visible:outline-brand"
                    >
                        تسجيل الدخول
                    </Link>
                </p>
            </form>
        </AuthShell>
    );
}
