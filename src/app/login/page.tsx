"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Loader2, Lock, Phone } from "lucide-react";
import { AuthInput, AuthShell, FormError } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { login } from "@/lib/auth-actions";

export default function LoginPage() {
    const [state, action, isPending] = useActionState(login, undefined);
    const [showPassword, setShowPassword] = useState(false);

    const formError = typeof state?.error === "string" ? state.error : null;

    return (
        <AuthShell title="مرحباً بعودتك" subtitle="سجل الدخول إلى حسابك للمتابعة">
            <form action={action} className="space-y-5">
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
                        icon={<Phone className="size-5" />}
                    />
                </div>

                <div>
                    <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 mb-2">
                        <Label htmlFor="password" className="mb-0">كلمة المرور</Label>
                        <Link
                            href="/contact"
                            className="text-caption sm:text-small text-brand hover:text-brand-strong transition-colors rounded-[4px] focus-visible:outline-2 focus-visible:outline-brand"
                        >
                            تواجه مشكلة في الدخول؟
                        </Link>
                    </div>
                    <AuthInput
                        id="password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        placeholder="••••••••"
                        required
                        minLength={6}
                        dir="ltr"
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
                </div>

                <FormError error={formError} />

                <Button type="submit" size="lg" disabled={isPending} className="w-full">
                    {isPending ? (
                        <>
                            <Loader2 className="size-5 animate-spin" aria-hidden="true" />
                            جاري تسجيل الدخول...
                        </>
                    ) : (
                        "تسجيل الدخول"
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
                    ليس لديك حساب؟{" "}
                    <Link
                        href="/signup"
                        className="text-brand hover:text-brand-strong font-semibold transition-colors rounded-[4px] focus-visible:outline-2 focus-visible:outline-brand"
                    >
                        إنشاء حساب جديد
                    </Link>
                </p>
            </form>
        </AuthShell>
    );
}
