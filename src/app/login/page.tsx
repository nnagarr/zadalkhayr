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
            <form action={action} className="space-y-6">
                <div className="space-y-2">
                    <Label htmlFor="phone">رقم الهاتف</Label>
                    <AuthInput
                        id="phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        placeholder="010xxxxxxxx"
                        required
                        dir="ltr"
                        className="text-left"
                        icon={<Phone className="w-5 h-5" />}
                    />
                </div>

                <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                        <Label htmlFor="password">كلمة المرور</Label>
                        <Link
                            href="/contact"
                            className="text-xs text-amber-400 hover:text-amber-300 transition-colors"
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
                        icon={<Lock className="w-5 h-5" />}
                        rightElement={
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                onClick={() => setShowPassword((prev) => !prev)}
                                aria-pressed={showPassword}
                                aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                                className="text-white/55 hover:text-white"
                            >
                                {showPassword ? (
                                    <EyeOff className="w-5 h-5" aria-hidden="true" />
                                ) : (
                                    <Eye className="w-5 h-5" aria-hidden="true" />
                                )}
                            </Button>
                        }
                    />
                </div>

                <FormError error={formError} />

                <Button type="submit" size="lg" disabled={isPending} className="w-full text-base">
                    {isPending ? (
                        <>
                            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                            جاري تسجيل الدخول...
                        </>
                    ) : (
                        "تسجيل الدخول"
                    )}
                </Button>

                <div className="relative my-8">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-white/10" />
                    </div>
                    <div className="relative flex justify-center text-sm">
                        <span className="px-4 bg-slate-950 text-white/55">أو</span>
                    </div>
                </div>

                <p className="text-center text-white/60">
                    ليس لديك حساب؟{" "}
                    <Link
                        href="/signup"
                        className="text-amber-400 hover:text-amber-300 font-bold transition-colors"
                    >
                        إنشاء حساب جديد
                    </Link>
                </p>
            </form>
        </AuthShell>
    );
}
