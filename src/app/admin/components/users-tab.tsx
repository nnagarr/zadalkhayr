"use client";

import { useMemo, useState } from "react";
import { Users } from "lucide-react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    ROLE_COLORS,
    ROLE_LABELS,
    VEHICLE_TYPE_LABELS,
    ZONE_LABELS,
    type UserRole,
} from "@/lib/constants";
import { formatCairoDate } from "@/lib/egypt-time";
import { blockPhone, changeUserRole, unblockPhone } from "../actions";
import type { AdminUserData } from "../types";

interface UsersTabProps {
    users: AdminUserData[];
    onFeedback: (type: "success" | "error", text: string) => void;
}

const USERS_PAGE_SIZE = 50;

export function UsersTab({ users, onFeedback }: UsersTabProps) {
    const [userSearch, setUserSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("all");
    const [visibleLimit, setVisibleLimit] = useState(USERS_PAGE_SIZE);
    const [processingUser, setProcessingUser] = useState<string | null>(null);
    const [pendingBlockUser, setPendingBlockUser] = useState<AdminUserData | null>(null);

    const filteredUsers = useMemo(() => {
        const normalizedQuery = userSearch.trim().toLowerCase();
        return users.filter((user) => {
            if (roleFilter !== "all" && user.role !== roleFilter) return false;
            if (
                normalizedQuery &&
                !user.name.toLowerCase().includes(normalizedQuery) &&
                !user.phone.includes(normalizedQuery)
            ) {
                return false;
            }
            return true;
        });
    }, [users, roleFilter, userSearch]);

    const visibleUsers = useMemo(
        () => filteredUsers.slice(0, visibleLimit),
        [filteredUsers, visibleLimit]
    );

    const handleRoleChange = async (userId: string, newRole: string) => {
        setProcessingUser(userId);
        try {
            const result = await changeUserRole(userId, newRole);
            if (result.success) {
                onFeedback("success", "تم تحديث دور المستخدم");
            } else {
                onFeedback("error", result.error);
            }
        } catch {
            onFeedback("error", "حدث خطأ أثناء تغيير الدور");
        } finally {
            setProcessingUser(null);
        }
    };

    const executeToggleBlock = async (user: AdminUserData) => {
        setPendingBlockUser(null);
        setProcessingUser(user.id);
        try {
            const result = user.isBlocked
                ? await unblockPhone(user.phone)
                : await blockPhone(user.phone);
            if (result.success) {
                onFeedback(
                    "success",
                    user.isBlocked ? "تم إلغاء حظر المستخدم" : "تم حظر المستخدم"
                );
            } else {
                onFeedback("error", result.error);
            }
        } catch {
            onFeedback("error", "حدث خطأ أثناء تنفيذ العملية");
        } finally {
            setProcessingUser(null);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-col md:flex-row gap-4 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-4">
                <div className="flex-1">
                    <Label htmlFor="users-search" className="sr-only">
                        بحث بالاسم أو رقم الهاتف
                    </Label>
                    <Input
                        id="users-search"
                        type="search"
                        placeholder="بحث بالاسم أو رقم الهاتف..."
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                    />
                </div>
                <div className="flex items-center gap-2">
                    <Label htmlFor="users-role-filter" className="text-white/75">
                        الدور:
                    </Label>
                    <Select value={roleFilter} onValueChange={setRoleFilter}>
                        <SelectTrigger id="users-role-filter" className="w-40">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">الكل</SelectItem>
                            {Object.entries(ROLE_LABELS).map(([value, label]) => (
                                <SelectItem key={value} value={value}>
                                    {label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="space-y-3">
                <h2 className="text-xl font-bold text-white">
                    المستخدمين ({filteredUsers.length})
                </h2>

                {filteredUsers.length === 0 ? (
                    <EmptyState
                        icon={<Users className="w-7 h-7" aria-hidden="true" />}
                        title="لا يوجد مستخدمين مطابقين للبحث"
                    />
                ) : (
                    <div className="grid gap-3">
                        {visibleUsers.map((user) => {
                            const roleKey = user.role as UserRole;
                            return (
                                <div
                                    key={user.id}
                                    className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-4 md:p-5"
                                >
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                        <div className="space-y-2">
                                            <div className="flex flex-wrap items-center gap-2.5">
                                                <h3 className="text-lg font-bold text-white">
                                                    {user.name}
                                                </h3>
                                                <Badge className={ROLE_COLORS[roleKey] ?? ROLE_COLORS.USER}>
                                                    {ROLE_LABELS[roleKey] ?? user.role}
                                                </Badge>
                                                {user.isBlocked && (
                                                    <Badge variant="red">محظور</Badge>
                                                )}
                                            </div>
                                            <div className="grid gap-1 text-sm">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-white/60">الهاتف:</span>
                                                    <span dir="ltr" className="font-mono text-white">
                                                        {user.phone}
                                                    </span>
                                                </div>
                                                {user.zone && (
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-white/60">المنطقة:</span>
                                                        <span className="text-white">
                                                            {ZONE_LABELS[user.zone]}
                                                        </span>
                                                    </div>
                                                )}
                                                {user.vehicleType && (
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-white/60">المركبة:</span>
                                                        <span className="text-white">
                                                            {VEHICLE_TYPE_LABELS[user.vehicleType]}
                                                        </span>
                                                    </div>
                                                )}
                                                <div className="flex items-center gap-2">
                                                    <span className="text-white/60">تاريخ التسجيل:</span>
                                                    <span className="text-white">
                                                        {formatCairoDate(user.createdAt)}
                                                    </span>
                                                </div>
                                                {user._count.assignedDonations > 0 && (
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-white/60">التبرعات المسندة:</span>
                                                        <span className="text-teal-400 font-bold">
                                                            {user._count.assignedDonations}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex flex-col gap-2 md:w-44 shrink-0">
                                            <Select
                                                value={user.role}
                                                onValueChange={(newRole) =>
                                                    handleRoleChange(user.id, newRole)
                                                }
                                                disabled={processingUser === user.id}
                                            >
                                                <SelectTrigger className="w-full" aria-label={`دور ${user.name}`}>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {Object.entries(ROLE_LABELS).map(
                                                        ([value, label]) => (
                                                            <SelectItem key={value} value={value}>
                                                                {label}
                                                            </SelectItem>
                                                        )
                                                    )}
                                                </SelectContent>
                                            </Select>
                                            <Button
                                                variant={user.isBlocked ? "outline" : "destructive"}
                                                size="sm"
                                                onClick={() => setPendingBlockUser(user)}
                                                disabled={processingUser === user.id}
                                            >
                                                {processingUser === user.id
                                                    ? "جاري..."
                                                    : user.isBlocked
                                                      ? "إلغاء الحظر"
                                                      : "حظر"}
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                        {filteredUsers.length > visibleLimit && (
                            <Button
                                type="button"
                                variant="outline"
                                size="lg"
                                onClick={() => setVisibleLimit((prev) => prev + USERS_PAGE_SIZE)}
                                className="w-full"
                            >
                                عرض المزيد ({filteredUsers.length - visibleLimit} متبقي)
                            </Button>
                        )}
                    </div>
                )}
            </div>

            <ConfirmDialog
                open={Boolean(pendingBlockUser)}
                title={pendingBlockUser?.isBlocked ? "إلغاء حظر المستخدم" : "حظر المستخدم"}
                description={
                    pendingBlockUser?.isBlocked
                        ? `هل أنت متأكد من إلغاء حظر المستخدم "${pendingBlockUser.name}"؟`
                        : `هل أنت متأكد من حظر المستخدم "${pendingBlockUser?.name ?? ""}"؟ سيتم منع هذا الرقم من التبرع.`
                }
                confirmLabel={pendingBlockUser?.isBlocked ? "إلغاء الحظر" : "نعم، حظر"}
                cancelLabel="تراجع"
                variant={pendingBlockUser?.isBlocked ? "default" : "destructive"}
                onCancel={() => setPendingBlockUser(null)}
                onConfirm={() => {
                    if (pendingBlockUser) {
                        executeToggleBlock(pendingBlockUser);
                    }
                }}
            />
        </div>
    );
}
