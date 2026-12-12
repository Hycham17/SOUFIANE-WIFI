import React, { useState } from "react";
import { router, usePage } from "@inertiajs/react";
import AppLayout from "../../Layouts/AppLayout";
import ConfirmCodeModal from "../../Components/ConfirmCodeModal";

const formatSize = (bytes) => {
    if (!bytes) return "0 KB";
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(1)} KB`;
    return `${(kb / 1024).toFixed(2)} MB`;
};

const Index = ({ backups = [] }) => {
    const [running, setRunning] = useState(false);
    const [confirm, setConfirm] = useState(null);

    const createBackup = () => {
        router.post(
            route("backup.run"),
            {},
            {
                preserveScroll: true,
                onStart: () => setRunning(true),
                onFinish: () => setRunning(false),
            },
        );
    };

    const askDelete = (file) => {
        setConfirm({
            title: "حذف نسخة احتياطية",
            description: `سيُحذف الملف «${file}» نهائيًا. أدخل رمز التأكيد.`,
            url: route("backup.destroy"),
            method: "delete",
            data: { file },
            confirmLabel: "حذف",
        });
    };

    return (
        <div dir="rtl" className="space-y-6">
            {/* Header + create */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div>
                    <h1 className="text-lg font-semibold text-slate-800">النسخ الاحتياطي</h1>
                    <p className="text-sm text-slate-500">
                        نسخة من قاعدة البيانات (العملاء، المدفوعات، الفواتير...). احتفظ بنسخة خارج الخادم للأمان.
                    </p>
                </div>
                <button
                    onClick={createBackup}
                    disabled={running}
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {running ? "جارٍ الإنشاء..." : "إنشاء نسخة الآن"}
                </button>
            </div>

            {/* List */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 px-6 py-4">
                    <h2 className="font-semibold text-slate-800">النسخ المتوفرة</h2>
                    <p className="text-sm text-slate-500">عددها: {backups.length}</p>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[560px] text-right text-sm">
                        <thead className="bg-slate-50 text-slate-600">
                            <tr>
                                <th className="px-6 py-3 font-medium">الملف</th>
                                <th className="px-6 py-3 font-medium">الحجم</th>
                                <th className="px-6 py-3 font-medium">التاريخ</th>
                                <th className="px-6 py-3 text-left font-medium">
                                    <span className="sr-only">الإجراءات</span>
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {backups.map((b) => (
                                <tr key={b.name} className="transition-colors hover:bg-slate-50">
                                    <td className="px-6 py-4 font-medium text-slate-800">
                                        <span dir="ltr" className="inline-block">{b.name}</span>
                                    </td>
                                    <td className="px-6 py-4 text-slate-600">
                                        <span dir="ltr" className="inline-block">{formatSize(b.size)}</span>
                                    </td>
                                    <td className="px-6 py-4 text-slate-500">
                                        <span dir="ltr" className="inline-block">{b.date}</span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center justify-end gap-2">
                                            <a
                                                href={`${route("backup.download")}?file=${encodeURIComponent(b.name)}`}
                                                className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
                                            >
                                                تنزيل
                                            </a>
                                            <button
                                                onClick={() => askDelete(b.name)}
                                                className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                                            >
                                                حذف
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {backups.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="px-6 py-14 text-center">
                                        <p className="font-medium text-slate-700">لا توجد نسخ احتياطية بعد</p>
                                        <p className="mt-1 text-sm text-slate-400">اضغط «إنشاء نسخة الآن».</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {confirm && (
                <ConfirmCodeModal
                    title={confirm.title}
                    description={confirm.description}
                    url={confirm.url}
                    method={confirm.method}
                    data={confirm.data}
                    confirmLabel={confirm.confirmLabel}
                    onClose={() => setConfirm(null)}
                />
            )}
        </div>
    );
};

Index.layout = (page) => <AppLayout title="النسخ الاحتياطي">{page}</AppLayout>;

export default Index;
