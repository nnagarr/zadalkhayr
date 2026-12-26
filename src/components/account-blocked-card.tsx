import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AccountBlockedCardProps {
    message: string;
}

export function AccountBlockedCard({ message }: AccountBlockedCardProps) {
    return (
        <div className="bg-canvas py-16 md:py-24 px-5 flex items-center justify-center">
            <div className="max-w-md w-full bg-surface border border-danger/25 rounded-[14px] p-8 text-center">
                <div className="size-16 rounded-full bg-danger/10 text-danger flex items-center justify-center mx-auto mb-6">
                    <AlertTriangle className="size-8" aria-hidden="true" />
                </div>
                <h1 className="text-h2 text-danger mb-2">حساب محظور</h1>
                <p className="text-body text-ink-2 mb-6">{message}</p>
                <Button asChild variant="outline" size="lg">
                    <Link href="/">العودة للرئيسية</Link>
                </Button>
            </div>
        </div>
    );
}
