import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AccountBlockedCardProps {
    message: string;
}

export function AccountBlockedCard({ message }: AccountBlockedCardProps) {
    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-red-950/30 border border-red-500/20 rounded-3xl p-8 text-center backdrop-blur-sm">
                <div className="w-20 h-20 rounded-full bg-red-500/10 text-red-400 flex items-center justify-center mx-auto mb-6">
                    <AlertTriangle className="w-10 h-10" aria-hidden="true" />
                </div>
                <h1 className="text-2xl font-bold text-red-400 mb-2">حساب محظور</h1>
                <p className="text-white/65 mb-6">{message}</p>
                <Button asChild variant="outline" size="lg">
                    <Link href="/">العودة للرئيسية</Link>
                </Button>
            </div>
        </div>
    );
}
