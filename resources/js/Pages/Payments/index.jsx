import React from "react";
import { Link } from "@inertiajs/react";
import AppLayout from "../../Layouts/AppLayout";

const pad = (n) => String(n).padStart(2, "0");

// 2027-01-28 -> 28/01/2027 (read the text directly to avoid timezone shifts)
const formatDate = (value) => {
    if (!value) return "—";

    const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match) return `${match[3]}/${match[2]}/${match[1]}`;

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);

    return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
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

const Index = ({ payments = [] }) => {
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
                    عدد المدفوعات: {payments.length}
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
                        {payments.map((payment, index) => (
                            <tr
                                key={payment.id}
                                className="transition-colors hover:bg-slate-50"
                            >
                                <td className="px-6 py-4 text-slate-400">
                                    {index + 1}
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
                                        {formatDate(payment.invoice?.date)}
                                    </Ltr>
                                </td>

                                <td className="px-6 py-4 text-slate-600">
                                    <Ltr>
                                        {formatDateTime(payment.created_at)}
                                    </Ltr>
                                </td>
                            </tr>
                        ))}

                        {payments.length === 0 && (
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
        </div>
    );
};

Index.layout = (page) => <AppLayout title="المدفوعات">{page}</AppLayout>;

export default Index;
