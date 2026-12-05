import React, { useEffect, useRef, useState } from "react";
import { Link, router, usePage } from "@inertiajs/react";
import AppLayout from "../../Layouts/AppLayout";

const formatDate = (value) => {
    if (!value) return "—";

    // Read the YYYY-MM-DD part directly to avoid timezone shifts
    const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match) return `${match[3]}/${match[2]}/${match[1]}`;

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);

    const dd = String(date.getDate()).padStart(2, "0");
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    return `${dd}/${mm}/${date.getFullYear()}`;
};

// Numbers stay left-to-right inside Arabic text
const DateText = ({ value }) => (
    <span dir="ltr" className="inline-block">
        {formatDate(value)}
    </span>
);

const PAYMENT_CODE = "2026sfn";

const PayModal = ({ invoice, onClose, clientId }) => {
    const [code, setCode] = useState("");
    const [processing, setProcessing] = useState(false);
    const [errors, setErrors] = useState({});
    const inputRef = useRef(null);

    useEffect(() => {
        inputRef.current?.focus();
        const onKey = (e) => e.key === "Escape" && onClose();
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [onClose]);

    const submit = (e) => {
        e.preventDefault();

        if (code !== PAYMENT_CODE) {
            setErrors({ code: "رمز التأكيد غير صحيح" });
            return;
        }

        router.post(
            route("payments.store"),
            { client_id: clientId, invoice_id: invoice.id, code },
            {
                preserveScroll: true,
                onStart: () => setProcessing(true),
                onFinish: () => setProcessing(false),
                onSuccess: onClose,
                onError: (errs) => setErrors(errs),
            },
        );
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm"
                onClick={onClose}
                aria-hidden="true"
            />

            <form
                onSubmit={submit}
                role="dialog"
                aria-modal="true"
                aria-labelledby="pay-title"
                className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
            >
                <h3
                    id="pay-title"
                    className="text-lg font-semibold text-slate-800"
                >
                    تأكيد الدفع
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                    أدخل رمز التأكيد لتسجيل دفع الفاتورة بتاريخ{" "}
                    <DateText value={invoice.date} />.
                </p>

                <div className="mt-5">
                    <label
                        htmlFor="code"
                        className="mb-2 block text-sm font-medium text-slate-700"
                    >
                        رمز التأكيد
                    </label>
                    <input
                        ref={inputRef}
                        id="code"
                        type="password"
                        autoComplete="off"
                        value={code}
                        onChange={(e) => {
                            setCode(e.target.value);
                            setErrors({});
                        }}
                        aria-invalid={errors.code ? "true" : undefined}
                        className={`w-full rounded-xl border bg-white px-4 py-2.5 text-sm outline-none transition focus:ring-2
                            ${
                                errors.code
                                    ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                                    : "border-slate-300 focus:border-indigo-500 focus:ring-indigo-100"
                            }`}
                    />
                    {errors.code && (
                        <p className="mt-2 text-sm text-red-600">
                            {errors.code}
                        </p>
                    )}
                </div>

                <div className="mt-6 flex items-center gap-3">
                    <button
                        type="submit"
                        disabled={processing || !code}
                        className="rounded-xl bg-green-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {processing ? "جارٍ التسجيل..." : "تأكيد الدفع"}
                    </button>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-800"
                    >
                        إلغاء
                    </button>
                </div>
            </form>
        </div>
    );
};

const Show = ({ client, invoices = [], invoicesUnpaid = [] }) => {
    const { flash = {} } = usePage().props;
    const [payingInvoice, setPayingInvoice] = useState(null);

    return (
        <div className="mx-auto max-w-3xl space-y-6">
            <Link
                href={route("clients.index")}
                className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-indigo-600"
            >
                العودة إلى العملاء
            </Link>

            {flash.success && (
                <div
                    role="status"
                    className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700"
                >
                    {flash.success}
                </div>
            )}

            {/* Client card */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-sans font-semibold text-slate-800">
                    {client.name}
                </h2>

                <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div>
                        <dt className="text-xs text-slate-400">الهاتف</dt>
                        <dd
                            dir="ltr"
                            className="mt-1 text-right text-sm font-medium text-slate-700"
                        >
                            {client.phone}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-xs text-slate-400">رقم الدفع</dt>
                        <dd className="mt-1">
                            <span
                                dir="ltr"
                                className="inline-block rounded-md bg-indigo-50 px-2.5 py-1 text-sm font-medium text-indigo-700"
                            >
                                {client.code}
                            </span>
                        </dd>
                    </div>
                </dl>
            </section>

            {/* Unpaid invoices */}
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 px-6 py-4">
                    <h3 className="font-semibold text-slate-800">
                        فواتير غير مدفوعة
                    </h3>
                    <p className="text-sm text-slate-500">
                        عددها: {invoicesUnpaid.length}
                    </p>
                </div>

                {invoicesUnpaid.length === 0 ? (
                    <p className="px-6 py-10 text-center text-sm text-slate-400">
                        لا توجد فواتير غير مدفوعة حاليًا.
                    </p>
                ) : (
                    <ul className="divide-y divide-slate-100">
                        {invoicesUnpaid.map((item) => (
                            <li
                                key={item.id}
                                className="flex items-center justify-between gap-4 px-6 py-4"
                            >
                                <span className="text-sm text-slate-700">
                                    <DateText value={item.date} />
                                </span>
                                <button
                                    onClick={() => setPayingInvoice(item)}
                                    className="rounded-lg bg-green-600 px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-green-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2"
                                >
                                    تسديد
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            {/* Paid invoices */}
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 px-6 py-4">
                    <h3 className="font-semibold text-slate-800">
                        الفواتير المدفوعة
                    </h3>
                    <p className="text-sm text-slate-500">
                        عددها: {invoices.length}
                    </p>
                </div>

                {invoices.length === 0 ? (
                    <p className="px-6 py-10 text-center text-sm text-slate-400">
                        لا توجد فواتير مدفوعة بعد.
                    </p>
                ) : (
                    <ul className="divide-y divide-slate-100">
                        {invoices.map((item) => (
                            <li
                                key={item.id}
                                className="flex items-center justify-between gap-4 px-6 py-4"
                            >
                                <span className="text-sm text-slate-700">
                                    <DateText value={item.date} />
                                </span>
                                <span className="inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                                    <span className="h-2 w-2 rounded-full bg-green-500" />
                                    مدفوعة
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            {payingInvoice && (
                <PayModal
                    invoice={payingInvoice}
                    clientId={client.id}
                    onClose={() => setPayingInvoice(null)}
                />
            )}
        </div>
    );
};

Show.layout = (page) => <AppLayout title="تفاصيل العميل">{page}</AppLayout>;

export default Show;
