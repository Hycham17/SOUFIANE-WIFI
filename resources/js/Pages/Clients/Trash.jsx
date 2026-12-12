import React, { useEffect, useRef, useState } from "react";
import { Link, router, usePage } from "@inertiajs/react";
import AppLayout from "../../Layouts/AppLayout";
import Pagination from "../../Components/Pagination";
import ConfirmCodeModal from "../../Components/ConfirmCodeModal";

const formatDate = (value) => {
    if (!value) return "—";
    const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match) return `${match[3]}/${match[2]}/${match[1]}`;
    return String(value);
};

const Trash = ({ clients }) => {
    const { filters = {} } = usePage()?.props ?? {};
    const [search, setSearch] = useState(filters?.search ?? "");
    const [confirm, setConfirm] = useState(null);
    const isFirstRender = useRef(true);

    const rows = clients?.data ?? [];
    const total = clients?.total ?? rows.length;

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        const timeout = setTimeout(() => {
            router.get(
                route("clients.trash"),
                { search: search || undefined },
                { preserveState: true, replace: true, preserveScroll: true },
            );
        }, 300);
        return () => clearTimeout(timeout);
    }, [search]);

    const restore = (item) => {
        router.post(route("clients.restore", item.id), {}, { preserveScroll: true });
    };

    const askForceDelete = (item) => {
        setConfirm({
            title: "حذف نهائي",
            description: `سيُحذف «${item.name}» نهائيًا ولا يمكن استرجاعه. أدخل رمز التأكيد.`,
            url: route("clients.forceDelete", item.id),
            method: "delete",
            confirmLabel: "حذف نهائي",
        });
    };

    return (
        <div dir="rtl" className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <Link
                    href={route("clients.index")}
                    className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-indigo-600"
                >
                    العودة إلى العملاء
                </Link>

                <div className="relative w-full sm:max-w-xs">
                    <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="ابحث في المحذوفات"
                        className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-4 pl-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 px-6 py-4">
                    <h2 className="text-lg font-semibold text-slate-800">سلة المحذوفات</h2>
                    <p className="text-sm text-slate-500">عدد المحذوفين: {total}</p>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[640px] text-right text-sm">
                        <thead className="bg-slate-50 text-slate-600">
                            <tr>
                                <th className="px-6 py-3 font-medium">#</th>
                                <th className="px-6 py-3 font-medium">الاسم</th>
                                <th className="px-6 py-3 font-medium">الهاتف</th>
                                <th className="px-6 py-3 font-medium">تاريخ الحذف</th>
                                <th className="px-6 py-3 text-left font-medium">
                                    <span className="sr-only">الإجراءات</span>
                                </th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {rows.map((item, index) => (
                                <tr key={item.id} className="transition-colors hover:bg-slate-50">
                                    <td className="px-6 py-4 text-slate-400">
                                        {(clients?.from ?? 1) + index}
                                    </td>
                                    <td className="px-6 py-4 font-medium text-slate-800">{item.name}</td>
                                    <td className="px-6 py-4 text-slate-600">
                                        <span dir="ltr" className="inline-block">{item.phone}</span>
                                    </td>
                                    <td className="px-6 py-4 text-slate-500">
                                        <span dir="ltr" className="inline-block">{formatDate(item.deleted_at)}</span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center justify-end gap-2">
                                            <button
                                                onClick={() => restore(item)}
                                                className="rounded-lg bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700 transition hover:bg-green-100"
                                            >
                                                استعادة
                                            </button>
                                            <button
                                                onClick={() => askForceDelete(item)}
                                                className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                                            >
                                                حذف نهائي
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {rows.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-6 py-14 text-center">
                                        <p className="font-medium text-slate-700">سلة المحذوفات فارغة</p>
                                        <p className="mt-1 text-sm text-slate-400">
                                            لا يوجد مشتركون محذوفون.
                                        </p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <Pagination links={clients?.links} />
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

Trash.layout = (page) => <AppLayout title="سلة المحذوفات">{page}</AppLayout>;

export default Trash;
