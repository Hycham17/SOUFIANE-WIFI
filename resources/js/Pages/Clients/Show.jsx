import React, { useEffect, useState } from "react";
import { Link, router, useForm, usePage } from "@inertiajs/react";
import AppLayout from "../../Layouts/AppLayout";
import ConfirmCodeModal from "../../Components/ConfirmCodeModal";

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

// Today as YYYY-MM-DD (local, no timezone shift)
const todayISO = () => {
    const d = new Date();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${d.getFullYear()}-${mm}-${dd}`;
};

// Build a wa.me link (Moroccan 06... -> 2126...), optional prefilled text
const waLink = (phone, text) => {
    const digits = String(phone ?? "").replace(/\D/g, "");
    const intl = digits.startsWith("0") ? `212${digits.slice(1)}` : digits;
    return `https://wa.me/${intl}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
};
const telLink = (phone) => `tel:${String(phone ?? "").replace(/\s/g, "")}`;

// "2026-12-05 14:05" -> 05/12/2026 14:05 (local time)
const formatDateTime = (value) => {
    const d = new Date(value);
    if (!value || Number.isNaN(d.getTime())) return "—";
    const p = (n) => String(n).padStart(2, "0");
    return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
};

// Month label MM/YYYY from an invoice date
const monthLabel = (value) => {
    const m = String(value).match(/^(\d{4})-(\d{2})/);
    return m ? `${m[2]}/${m[1]}` : String(value);
};

const WhatsAppIcon = (props) => (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
        <path d="M.057 24l1.687-6.163a11.867 11.867 0 01-1.587-5.945C.16 5.335 5.495 0 12.05 0a11.82 11.82 0 018.413 3.488 11.82 11.82 0 013.48 8.414c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 01-5.688-1.448L.057 24zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884a9.82 9.82 0 001.599 5.321l-.999 3.648 3.9-1.768zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.372-.025-.521-.075-.149-.669-1.611-.916-2.206-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
    </svg>
);
const PhoneIcon = (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
        <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z" />
    </svg>
);

const TABS = [
    { key: "info", label: "المعلومات" },
    { key: "invoices", label: "الفواتير" },
    { key: "subscription", label: "الاشتراك" },
];

// Read the active tab from the URL (?tab=...) so a reload stays in place
const tabFromUrl = () => {
    if (typeof window === "undefined") return "info";
    const t = new URLSearchParams(window.location.search).get("tab");
    return TABS.some((x) => x.key === t) ? t : "info";
};

const Show = ({ client, invoices = [], invoicesUnpaid = [] }) => {
    const { flash = {} } = usePage().props;
    const [tab, setTab] = useState(tabFromUrl);

    // Keep the URL in sync with the active tab (no server round-trip)
    const changeTab = (key) => {
        setTab(key);
        if (typeof window !== "undefined") {
            const url = new URL(window.location.href);
            url.searchParams.set("tab", key);
            window.history.replaceState({}, "", url);
        }
    };
    const [confirm, setConfirm] = useState(null);
    const [subProcessing, setSubProcessing] = useState(false);
    const [editing, setEditing] = useState(false);
    const [receiptSize, setReceiptSize] = useState("a5");

    // Multi-month pay
    const [selected, setSelected] = useState([]); // selected unpaid invoice ids
    const [merge, setMerge] = useState(true); // one combined receipt?
    const [lastMerge, setLastMerge] = useState(true); // merge choice of the last payment

    const unpaidIds = invoicesUnpaid.map((i) => i.id);
    const allSelected = selected.length > 0 && selected.length === unpaidIds.length;

    const toggleOne = (id) =>
        setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
    const toggleAll = () => setSelected(allSelected ? [] : unpaidIds);

    // After a successful payment the unpaid list changes -> clear selection
    useEffect(() => {
        if (flash.paidPaymentIds?.length) setSelected([]);
    }, [flash.paidPaymentIds]);

    const subscriptions = client.subscriptions ?? [];
    const activeSub = subscriptions.find((s) => !s.ended_at);

    // "All paid" = has at least one invoice and none is unpaid
    const allPaid = invoices.length > 0 && invoicesUnpaid.length === 0;

    // Personalised WhatsApp reminder listing the unpaid months
    const waReminder = () => {
        const dates = invoicesUnpaid.map((i) => monthLabel(i.date));
        if (!dates.length) return `مرحبا ${client.name} 👋`;
        return `مرحبا ${client.name} \n📅 المرجو أداء الأشهر غير المدفوعة: ${dates.join(" - ")}\n المجموع: ${dates.length * 100} درهم\nشكرا 🙏`;
    };

    // Inline edit form for client information
    const editForm = useForm({
        name: client.name ?? "",
        phone: client.phone ?? "",
        code: client.code ?? "",
    });

    const saveInfo = (e) => {
        e.preventDefault();
        editForm.put(route("clients.update", client.id), {
            preserveScroll: true,
            onSuccess: () => setEditing(false),
        });
    };

    // Resume is additive (not destructive) -> no confirmation code needed
    const resumeSubscription = () => {
        router.post(
            route("subscriptions.resume", client.id),
            { started_at: todayISO() },
            {
                preserveScroll: true,
                onStart: () => setSubProcessing(true),
                onFinish: () => setSubProcessing(false),
            },
        );
    };

    const askCancelSubscription = () => {
        if (!activeSub) return;
        setConfirm({
            title: "إيقاف الاشتراك",
            description: "أدخل رمز التأكيد لإيقاف اشتراك المشترك.",
            url: route("subscriptions.cancel", activeSub.id),
            data: { ended_at: todayISO() },
            confirmLabel: "إيقاف الاشتراك",
        });
    };

    const askDelete = () => {
        setConfirm({
            title: "حذف المشترك",
            description: "أدخل رمز التأكيد لحذف هذا المشترك.",
            url: route("clients.destroy", client.id),
            method: "delete",
            data: {},
            confirmLabel: "حذف",
        });
    };

    const askPay = (invoice) => {
        setConfirm({
            title: "تأكيد الدفع",
            description: `أدخل رمز التأكيد لتسجيل دفع الفاتورة بتاريخ ${formatDate(invoice.date)}.`,
            url: route("payments.store"),
            data: { client_id: client.id, invoice_id: invoice.id },
            confirmLabel: "تأكيد الدفع",
        });
    };

    const askPayMany = () => {
        if (selected.length === 0) return;
        setLastMerge(merge);
        setConfirm({
            title: "تأكيد الدفع",
            description: `أدخل رمز التأكيد لتسجيل دفع ${selected.length} فاتورة.`,
            url: route("payments.batch"),
            data: { client_id: client.id, invoice_ids: selected, merge: merge ? 1 : 0 },
            confirmLabel: "تأكيد الدفع",
        });
    };

    return (
        <div className="mx-auto max-w-3xl space-y-6">
            <Link
                href={route("clients.index")}
                className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-indigo-600"
            >
                العودة إلى العملاء
            </Link>

            {/* Header: name + badges */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-100 text-lg font-bold text-indigo-700">
                        {String(client.name ?? "?").charAt(0).toUpperCase()}
                    </div>
                    <h2 className="text-xl font-semibold text-slate-800">
                        {client.name}
                    </h2>
                    {activeSub ? (
                        <span className="inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                            <span className="h-2 w-2 rounded-full bg-green-500" />
                            نشط
                        </span>
                    ) : (
                        <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                            <span className="h-2 w-2 rounded-full bg-slate-400" />
                            متوقف
                        </span>
                    )}
                    {allPaid && (
                        <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                            ✓ دفع كل الفواتير
                        </span>
                    )}
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 border-b border-slate-200">
                {TABS.map((t) => (
                    <button
                        key={t.key}
                        onClick={() => changeTab(t.key)}
                        className={`-mb-px rounded-t-lg px-4 py-2.5 text-sm font-semibold transition ${
                            tab === t.key
                                ? "border-b-2 border-indigo-600 text-indigo-600"
                                : "text-slate-500 hover:text-slate-700"
                        }`}
                    >
                        {t.label}
                        {t.key === "invoices" && invoicesUnpaid.length > 0 && (
                            <span className="mr-2 inline-block rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-700">
                                {invoicesUnpaid.length}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {/* === Information tab === */}
            {tab === "info" && (
                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="mb-4 flex items-center justify-between">
                        <h3 className="font-semibold text-slate-800">معلومات المشترك</h3>
                        {!editing && (
                            <button
                                onClick={() => setEditing(true)}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-indigo-600"
                                aria-label="تعديل"
                            >
                                ✎ تعديل
                            </button>
                        )}
                    </div>

                    {editing ? (
                        <form onSubmit={saveInfo} className="space-y-4">
                            <div>
                                <label className="mb-1 block text-xs text-slate-500">الاسم</label>
                                <input
                                    value={editForm.data.name}
                                    onChange={(e) => editForm.setData("name", e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                />
                                {editForm.errors.name && (
                                    <p className="mt-1 text-sm text-red-600">{editForm.errors.name}</p>
                                )}
                            </div>
                            <div>
                                <label className="mb-1 block text-xs text-slate-500">الهاتف</label>
                                <input
                                    dir="ltr"
                                    value={editForm.data.phone}
                                    onChange={(e) => editForm.setData("phone", e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-right text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                />
                                {editForm.errors.phone && (
                                    <p className="mt-1 text-sm text-red-600">{editForm.errors.phone}</p>
                                )}
                            </div>
                            <div>
                                <label className="mb-1 block text-xs text-slate-500">رقم الدفع</label>
                                <input
                                    type="number"
                                    min="1"
                                    dir="ltr"
                                    value={editForm.data.code}
                                    onChange={(e) => editForm.setData("code", e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-right text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                />
                                {editForm.errors.code && (
                                    <p className="mt-1 text-sm text-red-600">{editForm.errors.code}</p>
                                )}
                            </div>
                            <div className="flex items-center gap-3">
                                <button
                                    type="submit"
                                    disabled={editForm.processing}
                                    className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
                                >
                                    {editForm.processing ? "جارٍ الحفظ..." : "حفظ"}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        editForm.reset();
                                        editForm.clearErrors();
                                        setEditing(false);
                                    }}
                                    className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
                                >
                                    إلغاء
                                </button>
                            </div>
                        </form>
                    ) : (
                        <>
                            <dl className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <dt className="text-xs text-slate-400">الهاتف</dt>
                                    <dd dir="ltr" className="mt-1 text-right text-sm font-medium text-slate-700">
                                        {client.phone}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-xs text-slate-400">رقم الدفع</dt>
                                    <dd className="mt-1">
                                        <span dir="ltr" className="inline-block rounded-md bg-indigo-50 px-2.5 py-1 text-sm font-medium text-indigo-700">
                                            {client.code}
                                        </span>
                                    </dd>
                                </div>
                            </dl>

                            {/* Contact actions */}
                            <div className="mt-5 flex flex-wrap items-center gap-3">
                                <a
                                    href={waLink(client.phone, waReminder())}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 rounded-xl bg-green-50 px-4 py-2 text-sm font-semibold text-green-700 transition hover:bg-green-100"
                                >
                                    <WhatsAppIcon className="h-4 w-4" />
                                    واتساب
                                </a>
                                <a
                                    href={telLink(client.phone)}
                                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"
                                >
                                    <PhoneIcon className="h-4 w-4" />
                                    اتصال
                                </a>
                            </div>

                        </>
                    )}
                </section>
            )}

            {/* === Invoices tab === */}
            {tab === "invoices" && (
                <div className="space-y-6">
                    {/* Print banner after a payment */}
                    {flash.paidPaymentIds?.length > 0 && (
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50 px-5 py-4">
                            <p className="text-sm font-medium text-indigo-700">
                                تم الدفع. يمكنك طباعة الوصل:
                            </p>
                            <div className="flex flex-wrap items-center gap-2">
                                {lastMerge ? (
                                    <a
                                        href={`${route("payments.receiptBatch")}?ids=${flash.paidPaymentIds.join(",")}&size=${receiptSize}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="rounded-lg bg-indigo-600 px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                                    >
                                        طباعة وصل واحد
                                    </a>
                                ) : (
                                    flash.paidPaymentIds.map((id, n) => (
                                        <a
                                            key={id}
                                            href={`${route("payments.receipt", id)}?size=${receiptSize}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
                                        >
                                            وصل {n + 1}
                                        </a>
                                    ))
                                )}
                            </div>
                        </div>
                    )}

                    {/* Unpaid */}
                    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
                            <div>
                                <h3 className="font-semibold text-slate-800">فواتير غير مدفوعة</h3>
                                <p className="text-sm text-slate-500">عددها: {invoicesUnpaid.length}</p>
                            </div>

                            {invoicesUnpaid.length > 0 && (
                                <div className="flex flex-wrap items-center gap-3">
                                    <label className="flex items-center gap-2 text-sm text-slate-600">
                                        <input
                                            type="checkbox"
                                            checked={allSelected}
                                            onChange={toggleAll}
                                            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                        />
                                        تحديد الكل
                                    </label>
                                    <label className="flex items-center gap-2 text-sm text-slate-600">
                                        <input
                                            type="checkbox"
                                            checked={merge}
                                            onChange={(e) => setMerge(e.target.checked)}
                                            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                        />
                                        دمج في وصل واحد
                                    </label>
                                    <button
                                        onClick={askPayMany}
                                        disabled={selected.length === 0}
                                        className="rounded-lg bg-green-600 px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-green-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        تسديد المحدد ({selected.length})
                                    </button>
                                </div>
                            )}
                        </div>

                        {invoicesUnpaid.length === 0 ? (
                            <p className="px-6 py-10 text-center text-sm text-slate-400">
                                لا توجد فواتير غير مدفوعة حاليًا.
                            </p>
                        ) : (
                            <ul className="divide-y divide-slate-100">
                                {invoicesUnpaid.map((item) => (
                                    <li key={item.id} className="flex items-center justify-between gap-4 px-6 py-4">
                                        <label className="flex items-center gap-3 text-sm text-slate-700">
                                            <input
                                                type="checkbox"
                                                checked={selected.includes(item.id)}
                                                onChange={() => toggleOne(item.id)}
                                                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                            />
                                            <span dir="ltr" className="inline-block">{monthLabel(item.date)} · #{item.id}</span>
                                        </label>
                                        <button
                                            onClick={() => askPay(item)}
                                            className="rounded-lg bg-green-600 px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-green-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2"
                                        >
                                            تسديد
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>

                    {/* Paid */}
                    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
                            <div>
                                <h3 className="font-semibold text-slate-800">الفواتير المدفوعة</h3>
                                <p className="text-sm text-slate-500">عددها: {invoices.length}</p>
                            </div>
                            <label className="flex items-center gap-2 text-xs text-slate-500">
                                حجم الوصل
                                <select
                                    value={receiptSize}
                                    onChange={(e) => setReceiptSize(e.target.value)}
                                    className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                >
                                    <option value="a5">A5</option>
                                    <option value="a6">A6</option>
                                </select>
                            </label>
                        </div>

                        {invoices.length === 0 ? (
                            <p className="px-6 py-10 text-center text-sm text-slate-400">
                                لا توجد فواتير مدفوعة بعد.
                            </p>
                        ) : (
                            <ul className="divide-y divide-slate-100">
                                {invoices.map((item) => (
                                    <li key={item.id} className="flex items-center justify-between gap-4 px-6 py-4">
                                        <div className="text-sm text-slate-700">
                                            <span dir="ltr" className="inline-block">{monthLabel(item.date)} · #{item.id}</span>
                                            {item.payments?.[0]?.created_at && (
                                                <span className="mt-0.5 block text-xs text-slate-400">
                                                    تاريخ الدفع:{" "}
                                                    <span dir="ltr" className="inline-block">
                                                        {formatDateTime(item.payments[0].created_at)}
                                                    </span>
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                                                <span className="h-2 w-2 rounded-full bg-green-500" />
                                                مدفوعة
                                            </span>
                                            {item.payments?.[0] && (
                                                <a
                                                    href={`${route("payments.receipt", item.payments[0].id)}?size=${receiptSize}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
                                                >
                                                    طباعة الوصل
                                                </a>
                                            )}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </div>
            )}

            {/* === Subscription (critic) tab === */}
            {tab === "subscription" && (
                <div className="space-y-6">
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
                        <div>
                            <h3 className="font-semibold text-slate-800">الاشتراك</h3>
                            <p className="text-sm text-slate-500">
                                {activeSub ? "الاشتراك نشط حاليًا" : "الاشتراك متوقف"}
                            </p>
                        </div>

                        {activeSub ? (
                            <button
                                onClick={askCancelSubscription}
                                disabled={subProcessing}
                                className="rounded-lg bg-red-600 px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                إيقاف الاشتراك
                            </button>
                        ) : (
                            <button
                                onClick={resumeSubscription}
                                disabled={subProcessing}
                                className="rounded-lg bg-indigo-600 px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                استئناف الاشتراك
                            </button>
                        )}
                    </div>

                    {subscriptions.length === 0 ? (
                        <p className="px-6 py-10 text-center text-sm text-slate-400">لا يوجد اشتراك بعد.</p>
                    ) : (
                        <ul className="divide-y divide-slate-100">
                            {subscriptions.map((sub) => (
                                <li key={sub.id} className="flex items-center justify-between gap-4 px-6 py-3 text-sm text-slate-700">
                                    <span>
                                        من <DateText value={sub.started_at} /> إلى{" "}
                                        {sub.ended_at ? (
                                            <DateText value={sub.ended_at} />
                                        ) : (
                                            <span className="text-green-600">الآن</span>
                                        )}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                {/* Danger zone: delete the client */}
                <section className="flex items-center justify-between gap-4 rounded-2xl border border-red-200 bg-red-50 px-6 py-4">
                    <p className="text-sm text-red-700">حذف المشترك نهائيًا من القائمة.</p>
                    <button
                        onClick={askDelete}
                        className="rounded-lg bg-red-600 px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-red-700"
                    >
                        حذف المشترك
                    </button>
                </section>
                </div>
            )}

            {confirm && (
                <ConfirmCodeModal
                    title={confirm.title}
                    description={confirm.description}
                    url={confirm.url}
                    data={confirm.data}
                    method={confirm.method}
                    confirmLabel={confirm.confirmLabel}
                    onClose={() => setConfirm(null)}
                />
            )}
        </div>
    );
};

Show.layout = (page) => <AppLayout title="تفاصيل العميل">{page}</AppLayout>;

export default Show;
