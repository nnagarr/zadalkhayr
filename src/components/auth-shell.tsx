"use client";

import { forwardRef, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { FieldError, StatusAlert } from "@/components/form-feedback";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export { FieldError };

interface AuthInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    icon?: ReactNode;
    rightElement?: ReactNode;
}

export const AuthInput = forwardRef<HTMLInputElement, AuthInputProps>(
    ({ icon, rightElement, className, ...props }, ref) => (
        <div className="relative">
            {icon && (
                <div
                    className="absolute start-4 top-1/2 -translate-y-1/2 text-white/50 pointer-events-none"
                    aria-hidden="true"
                >
                    {icon}
                </div>
            )}
            <Input
                ref={ref}
                className={cn(
                    "h-12",
                    icon ? "ps-12" : "ps-4",
                    rightElement ? "pe-12" : "pe-4",
                    className
                )}
                {...props}
            />
            {rightElement && (
                <div className="absolute end-3 top-1/2 -translate-y-1/2">
                    {rightElement}
                </div>
            )}
        </div>
    )
);
AuthInput.displayName = "AuthInput";

export function FormError({ error }: { error?: string | null }) {
    if (!error) return null;
    return <StatusAlert variant="error">{error}</StatusAlert>;
}

interface AuthShellProps {
    title: string;
    subtitle: string;
    children: ReactNode;
}

export function AuthShell({ title, subtitle, children }: AuthShellProps) {
    return (
        <div className="min-h-screen bg-slate-950 flex -mt-16 md:-mt-20 pt-16 md:pt-20">
            {/* Decorative Side Panel */}
            <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
                <div className="absolute inset-0">
                    <Image
                        src="/bgs/bg1.png"
                        alt=""
                        fill
                        className="object-cover"
                        sizes="(min-width: 1024px) 50vw, 1px"
                    />
                    <div className="absolute inset-0 bg-gradient-to-br from-slate-950/90 via-slate-950/70 to-amber-900/50" />
                </div>

                <div className="relative z-10 flex flex-col items-center justify-center p-12 text-center w-full">
                    <Link href="/" className="mb-8 group rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                        <div className="relative w-24 h-24 transition-transform duration-300 group-hover:scale-110">
                            <Image
                                src="/logo/logo.png"
                                alt="زاد الخير"
                                fill
                                className="object-contain drop-shadow-2xl"
                                sizes="96px"
                            />
                        </div>
                    </Link>

                    <p className="text-4xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-l from-amber-300 to-amber-500">
                        زاد الخير
                    </p>

                    <p className="text-xl text-white/80 mb-8 max-w-md">
                        مساهمتك هي إفطارهم
                    </p>

                    <div className="space-y-4 text-right max-w-sm w-full">
                        {[
                            { icon: "🍽️", text: "تبرع بالطعام للمحتاجين" },
                            { icon: "🤝", text: "انضم لفريق التطوع" },
                        ].map((item) => (
                            <div
                                key={item.text}
                                className="flex items-center gap-3 p-4 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10"
                            >
                                <span className="text-2xl" aria-hidden="true">
                                    {item.icon}
                                </span>
                                <span className="text-white/90 font-medium">{item.text}</span>
                            </div>
                        ))}
                    </div>

                    <div className="absolute top-20 right-20 w-32 h-32 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute bottom-32 left-16 w-48 h-48 bg-teal-500/20 rounded-full blur-3xl pointer-events-none" />
                </div>
            </div>

            {/* Form Panel */}
            <div className="w-full lg:w-1/2 flex flex-col">
                <div className="lg:hidden flex items-center justify-center gap-3 p-6 border-b border-white/10">
                    <Link href="/" className="flex items-center gap-3">
                        <div className="relative w-10 h-10">
                            <Image
                                src="/logo/logo.png"
                                alt="زاد الخير"
                                fill
                                className="object-contain"
                                sizes="40px"
                            />
                        </div>
                        <span className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-l from-amber-300 to-amber-500">
                            زاد الخير
                        </span>
                    </Link>
                </div>

                <div className="flex-1 flex items-center justify-center p-6 sm:p-8 lg:p-12">
                    <div className="w-full max-w-md">
                        <div className="text-center mb-8">
                            <h1 className="text-3xl font-bold text-white mb-2">{title}</h1>
                            <p className="text-white/60">{subtitle}</p>
                        </div>
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
}
