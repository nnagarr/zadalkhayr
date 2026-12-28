"use client";

import { forwardRef, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { FieldError, StatusAlert } from "@/components/form-feedback";
import { Input } from "@/components/ui/input";
import { SITE } from "@/lib/site-config";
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
                    className="absolute start-3.5 top-1/2 -translate-y-1/2 text-ink-3 pointer-events-none"
                    aria-hidden="true"
                >
                    {icon}
                </div>
            )}
            <Input
                ref={ref}
                className={cn(
                    "h-12",
                    icon ? "ps-11" : "ps-4",
                    rightElement ? "pe-12" : "pe-4",
                    className
                )}
                {...props}
            />
            {rightElement && (
                <div className="absolute end-1.5 top-1/2 -translate-y-1/2">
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
        <div className="bg-canvas py-8 md:py-12 px-4 sm:px-5">
            <div className="hero-enter mx-auto w-full max-w-[380px] rounded-[12px] border border-line bg-surface p-5 sm:p-6">
                <div className="text-center mb-6">
                    <Link
                        href="/"
                        className="inline-flex size-11 items-center justify-center mb-3 rounded-[8px] focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2"
                        aria-label={SITE.name}
                    >
                        <Image
                            src="/logo/logo.png"
                            alt={SITE.name}
                            width={36}
                            height={36}
                            className="size-9 object-contain"
                        />
                    </Link>
                    <h1 className="text-h2 font-bold text-ink mb-1.5">
                        {title}
                    </h1>
                    <p className="text-small text-ink-2">{subtitle}</p>
                </div>
                {children}
            </div>
        </div>
    );
}
