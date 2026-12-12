import React, { useEffect, useRef, useState } from "react";
import { router, usePage } from "@inertiajs/react";
import AppLayout from "../../Layouts/AppLayout";
import Pagination from "../../Components/Pagination";
import ConfirmCodeModal from "../../Components/ConfirmCodeModal";

const pad = (n) => String(n).padStart(2, "0");
const formatDateTime = (value) => {
    const d = new Date(value);
    if (!value || Number.isNaN(d.getTime())) return "—";
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

// action -> badge style + Arabic label
const ACTION = {
    create: { label: "إضافة", cls: "bg-green-50 text-green-700" },
    update: { label: "تعديل", cls: "bg-amber-50 text-amber-700" },
    delete: { label: "حذف", cls: "bg-red-50 text-red-700" },
    restore: { label: "استعادة", cls: "bg-sky-50 text-sky-700" },
    force_delete: { label: "حذف نهائي", cls: "bg-red-100 text-red-800" },
    pay: { label: "دفع", cls: "bg-indigo-50 text-indigo-700" },
};

const SUBJECT = {
    client: "مشترك",
    invoice: "فاتورة",
    payment: "دفعة",
    backup: "نسخة احتياطية",
    all: "الكل",
};

const Index = ({ movements }) => {
    const { filters = {} } = usePage()?.props ?? {};
    const [subject, setSubject] = useState(filters?.subject ?? "");
    const [action, setAction] = useState(filters?.action ?? "");
    const [confirm, setConfirm] = useState(null);
    const isFirstRender = useRef(true);

    const askClear = () => {
        setConfirm({
            title: "حذف جميع الحركات",
            description: "سيتم حذف كل سجل الحركات نهائيًا. أدخل رمز التأكيد.",
            url: route("movements.clear"),
            method: "delete",
            confirmLabel: "حذف الكل",
        });
    };

    const rows = movements?.data ?? [];
    const total = movements?.total ?? rows.length;
    const from = movements?.from ?? 1;

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        const timeout = setTimeout(() => {
            router.get(
                route("movements.index"),
                { subject: subject || undefined, action: action || undefined },
                { preserveState: true, replace: true, preserveScroll: true },
            );
        }, 200);
        return () => clearTimeout(timeout);
    }, [subject, action]);

    const selectClass =
        "rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

    return (
        <div dir="rtl" className="space-y-6">
            {/* Filters */}
            <div className="flex flex-wrap items-center gap-3">
                <select value={subject} onChange={(e) => setSubject(e.target.value)} className={selectClass} aria-label="النوع">
                    <option value="">كل الأنواع</option>
                    <option value="client">المشتركون</option>
                    <option value="invoice">الفواتير</option>
                    <option value="payment">المدفوعات</option>
                </select>
                <select value={action} onChange={(e) => setAction(e.target.value)} className={selectClass} aria-label="الإجراء">
                    <option value="">كل الإجراءات</option>
                    <option value="create">إضافة</option>
                    <option value="update">تعديل</option>
                    <option value="delete">حذف</option>
                    <option value="restore">استعادة</option>
                    <option value="force_delete">حذف نهائي</option>
                    <option value="pay">دفع</option>
                </select>

                <button
                    onClick={askClear}
                    className="mr-auto rounded-xl bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100"
                >
                    حذف الكل
                </button>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 px-6 py-4">
                    <h2 className="text-lg font-semibold text-slate-800">سجل الحركات</h2>
                    <p className="text-sm text-slate-500">عدد الحركات: {total}</p>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[640px] text-right text-sm">
                        <thead className="bg-slate-50 text-slate-600">
                            <tr>
                                <th className="px-6 py-3 font-medium">#</th>
                                <th className="px-6 py-3 font-medium">الإجراء</th>
                                <th className="px-6 py-3 font-medium">النوع</th>
                                <th className="px-6 py-3 font-medium">الوصف</th>
                                <th className="px-6 py-3 font-medium">التاريخ</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {rows.map((m, index) => {
                                const a = ACTION[m.action] ?? { label: m.action, cls: "bg-slate-100 text-slate-600" };
                                return (
                                    <tr key={m.id} className="transition-colors hover:bg-slate-50">
                                        <td className="px-6 py-4 text-slate-400">{from + index}</td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${a.cls}`}>
                                                {a.label}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-600">{SUBJECT[m.subject] ?? m.subject}</td>
                                        <td className="px-6 py-4 text-slate-700">{m.description}</td>
                                        <td className="px-6 py-4 text-slate-500">
                                            <span dir="ltr" className="inline-block">{formatDateTime(m.created_at)}</span>
                                        </td>
                                    </tr>
                                );
                            })}

                            {rows.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-6 py-14 text-center">
                                        <p className="font-medium text-slate-700">لا توجد حركات بعد</p>
                                        <p className="mt-1 text-sm text-slate-400">ستظهر كل العمليات هنا.</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <Pagination links={movements?.links} />
            </div>

            {confirm && (
                <ConfirmCodeModal
                    title={confirm.title}
                    description={confirm.description}
                    url={confirm.url}
                    method={confirm.method}
                    confirmLabel={confirm.confirmLabel}
                    onClose={() => setConfirm(null)}
                />
            )}
        </div>
    );
};

Index.layout = (page) => <AppLayout title="سجل الحركات">{page}</AppLayout>;

export default Index;
