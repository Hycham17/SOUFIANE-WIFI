import React from "react";
import { Link } from "@inertiajs/react";
import AppLayout from "../../Layouts/AppLayout";
import Pagination from "../../Components/Pagination";

const pad = (n) => String(n).padStart(2, "0");

// 2027-01-28 -> 01/2027 (invoices are monthly, show month/year only)
const monthLabel = (value) => {
    const m = String(value).match(/^(\d{4})-(\d{2})/);
    return m ? `${m[2]}/${m[1]}` : String(value ?? "—");
};

// 28/01/2027 14:05 in the user's local time
const formatDateTime = (value) => {
    const date = new Date(value);
    if (!value || Number.isNaN(date.getTime())) return "—";

    return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

// Numbers stay left-to-right inside Arabic text
const Ltr = ({ children }) => (
    <span dir="ltr" className="inline-block">
        {children}
    </span>
);

const Index = ({ payments }) => {
    const rows = payments?.data ?? [];
    const total = payments?.total ?? rows.length;
    const from = payments?.from ?? 1;

    return (
        <div
            dir="rtl"
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
            <div className="border-b border-slate-200 px-6 py-4">
                <h2 className="text-lg font-semibold text-slate-800">
                    سجل المدفوعات
                </h2>
                <p className="text-sm text-slate-500">
                    عدد المدفوعات: {total}
                </p>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-right text-sm">
                    <thead className="bg-slate-50 text-slate-600">
                        <tr>
                            <th scope="col" className="px-6 py-3 font-medium">
                                #
                            </th>
                            <th scope="col" className="px-6 py-3 font-medium">
                                العميل
                            </th>
                            <th scope="col" className="px-6 py-3 font-medium">
                                الهاتف
                            </th>
                            <th scope="col" className="px-6 py-3 font-medium">
                                رقم الدفع
                            </th>
                            <th scope="col" className="px-6 py-3 font-medium">
                                الشهر المدفوع
                            </th>
                            <th scope="col" className="px-6 py-3 font-medium">
                                تاريخ الدفع
                            </th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                        {rows.map((payment, index) => (
                            <tr
                                key={payment.id}
                                className="transition-colors hover:bg-slate-50"
                            >
                                <td className="px-6 py-4 text-slate-400">
                                    {from + index}
                                </td>

                                <td className="px-6 py-4">
                                    {payment.client ? (
                                        <Link
                                            href={route(
                                                "clients.show",
                                                payment.client.id,
                                            )}
                                            className="font-medium font-sans text-slate-800 hover:text-indigo-600"
                                        >
                                            {payment.client.name}
                                        </Link>
                                    ) : (
                                        <span className="text-slate-400">
                                            —
                                        </span>
                                    )}
                                </td>

                                <td className="px-6 py-4 text-slate-600">
                                    {payment.client?.phone ? (
                                        <Ltr>{payment.client.phone}</Ltr>
                                    ) : (
                                        "—"
                                    )}
                                </td>

                                <td className="px-6 py-4">
                                    {payment.client?.code ? (
                                        <span
                                            dir="ltr"
                                            className="inline-block rounded-md bg-indigo-50 px-2.5 py-1 font-medium text-indigo-700"
                                        >
                                            {payment.client.code}
                                        </span>
                                    ) : (
                                        "—"
                                    )}
                                </td>

                                <td className="px-6 py-4 text-slate-700">
                                    <Ltr>
                                        {monthLabel(payment.invoice?.date)}
                                    </Ltr>
                                </td>

                                <td className="px-6 py-4 text-slate-600">
                                    <Ltr>
                                        {formatDateTime(payment.created_at)}
                                    </Ltr>
                                </td>
                            </tr>
                        ))}

                        {rows.length === 0 && (
                            <tr>
                                <td
                                    colSpan={6}
                                    className="px-6 py-14 text-center"
                                >
                                    <p className="font-medium text-slate-700">
                                        لا توجد مدفوعات بعد
                                    </p>
                                    <p className="mt-1 text-sm text-slate-400">
                                        ستظهر المدفوعات هنا بعد تسديد أول
                                        فاتورة.
                                    </p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <Pagination links={payments?.links} />
        </div>
    );
};

Index.layout = (page) => <AppLayout title="المدفوعات">{page}</AppLayout>;

export default Index;
