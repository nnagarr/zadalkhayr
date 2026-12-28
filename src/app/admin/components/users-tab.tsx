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
import { toWesternDigits } from "@/lib/utils";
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
            <div className="flex flex-col md:flex-row gap-4 bg-surface rounded-[14px] border border-line p-4">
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
                <div className="flex items-center justify-between sm:justify-start gap-2.5">
                    <Label htmlFor="users-role-filter" className="mb-0 text-small text-ink-2 shrink-0">
                        الدور:
                    </Label>
                    <Select value={roleFilter} onValueChange={setRoleFilter}>
                        <SelectTrigger id="users-role-filter" size="sm" className="flex-1 sm:flex-none w-full sm:w-44">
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

            <h2 className="text-h3 text-ink tabular-nums">
                المستخدمين ({filteredUsers.length})
            </h2>

            {filteredUsers.length === 0 ? (
                <EmptyState
                    icon={<Users className="size-6" aria-hidden="true" />}
                    title="لا يوجد مستخدمين مطابقين للبحث"
                />
            ) : (
                <>
                    {/* Desktop Table */}
                    <div className="hidden lg:block bg-surface rounded-[14px] border border-line overflow-x-auto">
                        <table className="w-full text-small text-start border-collapse">
                            <thead className="sticky top-0 bg-surface-2 border-b border-line text-ink-2">
                                <tr>
                                    <th className="py-3 px-4 font-semibold text-start">الاسم</th>
                                    <th className="py-3 px-4 font-semibold text-start">الهاتف</th>
                                    <th className="py-3 px-4 font-semibold text-start">المنطقة / المركبة</th>
                                    <th className="py-3 px-4 font-semibold text-start">تاريخ التسجيل</th>
                                    <th className="py-3 px-4 font-semibold text-start">الدور</th>
                                    <th className="py-3 px-4 font-semibold text-end">إجراء</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-line">
                                {visibleUsers.map((user) => (
                                        <tr key={user.id} className="hover:bg-surface-2/40 transition-colors">
                                            <td className="py-3 px-4">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="font-semibold text-ink">
                                                        {user.name}
                                                    </span>
                                                    {user.isBlocked && (
                                                        <Badge variant="red" size="sm">محظور</Badge>
                                                    )}
                                                </div>
                                                {user._count.assignedDonations > 0 && (
                                                    <p className="text-caption text-ink-3 tabular-nums">
                                                        {user._count.assignedDonations} تبرعات مسندة
                                                    </p>
                                                )}
                                            </td>
                                            <td className="py-3 px-4">
                                                <span dir="ltr" className="tabular-nums text-ink text-start inline-block">
                                                    {user.phone}
                                                </span>
                                            </td>
                                            <td className="py-3 px-4 text-ink-2">
                                                {user.zone ? ZONE_LABELS[user.zone] : "—"}
                                                {user.vehicleType && (
                                                    <span className="block text-caption text-ink-3">
                                                        {VEHICLE_TYPE_LABELS[user.vehicleType]}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="py-3 px-4 text-ink-2 tabular-nums whitespace-nowrap">
                                                {toWesternDigits(formatCairoDate(user.createdAt))}
                                            </td>
                                            <td className="py-3 px-4">
                                                <Select
                                                    value={user.role}
                                                    onValueChange={(newRole) =>
                                                        handleRoleChange(user.id, newRole)
                                                    }
                                                    disabled={processingUser === user.id}
                                                >
                                                    <SelectTrigger
                                                        size="sm"
                                                        className="w-40"
                                                        aria-label={`دور ${user.name}`}
                                                    >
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
                                            </td>
                                            <td className="py-3 px-4 text-end whitespace-nowrap">
                                                <button
                                                    type="button"
                                                    onClick={() => setPendingBlockUser(user)}
                                                    disabled={processingUser === user.id}
                                                    className={`text-small font-semibold cursor-pointer hover:underline disabled:opacity-45 ${
                                                        user.isBlocked ? "text-ink" : "text-danger"
                                                    }`}
                                                >
                                                    {processingUser === user.id
                                                        ? "جاري..."
                                                        : user.isBlocked
                                                          ? "إلغاء الحظر"
                                                          : "حظر"}
                                                </button>
                                            </td>
                                        </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile & Tablet Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:hidden gap-3">
                        {visibleUsers.map((user) => {
                            const roleKey = user.role as UserRole;
                            return (
                                <div
                                    key={user.id}
                                    className="bg-surface rounded-[14px] border border-line p-4 space-y-3"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <h3 className="text-body font-semibold text-ink">
                                            {user.name}
                                        </h3>
                                        <div className="flex items-center gap-1.5">
                                            <Badge className={ROLE_COLORS[roleKey] ?? ROLE_COLORS.USER}>
                                                {ROLE_LABELS[roleKey] ?? user.role}
                                            </Badge>
                                            {user.isBlocked && (
                                                <Badge variant="red">محظور</Badge>
                                            )}
                                        </div>
                                    </div>

                                    <dl className="space-y-1.5 text-small">
                                        <div className="flex justify-between gap-3">
                                            <dt className="text-ink-2">الهاتف</dt>
                                            <dd dir="ltr" className="tabular-nums text-ink text-start">
                                                {user.phone}
                                            </dd>
                                        </div>
                                        {user.zone && (
                                            <div className="flex justify-between gap-3">
                                                <dt className="text-ink-2">المنطقة</dt>
                                                <dd className="text-ink text-end">{ZONE_LABELS[user.zone]}</dd>
                                            </div>
                                        )}
                                        {user.vehicleType && (
                                            <div className="flex justify-between gap-3">
                                                <dt className="text-ink-2">المركبة</dt>
                                                <dd className="text-ink">{VEHICLE_TYPE_LABELS[user.vehicleType]}</dd>
                                            </div>
                                        )}
                                        <div className="flex justify-between gap-3">
                                            <dt className="text-ink-2">تاريخ التسجيل</dt>
                                            <dd className="text-ink tabular-nums">
                                                {toWesternDigits(formatCairoDate(user.createdAt))}
                                            </dd>
                                        </div>
                                    </dl>

                                    <div className="flex flex-col min-[380px]:flex-row items-stretch min-[380px]:items-center gap-2.5 pt-3 border-t border-line">
                                        <Select
                                            value={user.role}
                                            onValueChange={(newRole) =>
                                                handleRoleChange(user.id, newRole)
                                            }
                                            disabled={processingUser === user.id}
                                        >
                                            <SelectTrigger
                                                size="sm"
                                                className="w-full min-[380px]:flex-1"
                                                aria-label={`دور ${user.name}`}
                                            >
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {Object.entries(ROLE_LABELS).map(([value, label]) => (
                                                    <SelectItem key={value} value={value}>
                                                        {label}
                                                    </SelectItem>
                                                ))}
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
                            );
                        })}
                    </div>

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
                </>
            )}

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
