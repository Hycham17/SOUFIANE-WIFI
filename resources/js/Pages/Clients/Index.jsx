import React, { useEffect, useRef, useState } from 'react'
import { Link, router, usePage } from '@inertiajs/react'
import AppLayout from '../../Layouts/AppLayout'
import Pagination from '../../Components/Pagination'

const STATUS_STYLES = {
    active: { label: 'نشط', badge: 'bg-green-50 text-green-700', dot: 'bg-green-500' },
    inactive: { label: 'غير نشط', badge: 'bg-slate-100 text-slate-600', dot: 'bg-slate-400' },
    suspended: { label: 'موقوف', badge: 'bg-red-50 text-red-700', dot: 'bg-red-500' },
}

const StatusBadge = ({ status = 'active' }) => {
    const s = STATUS_STYLES[status] ?? STATUS_STYLES.active

    return (
        <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${s.badge}`}>
            <span className={`h-2 w-2 rounded-full ${s.dot}`} />
            {s.label}
        </span>
    )
}

// Arabic month wording: 1 -> "1 شهر", 2 -> "شهران", 3+ -> "n أشهر"
const monthsLabel = (n) => {
    if (n === 1) return '1 شهر'
    if (n === 2) return 'شهران'
    return `${n} أشهر`
}

// Build a wa.me link (Moroccan 06... -> 2126...), optional prefilled text
const waLink = (phone, text) => {
    const digits = String(phone ?? '').replace(/\D/g, '')
    const intl = digits.startsWith('0') ? `212${digits.slice(1)}` : digits
    return `https://wa.me/${intl}${text ? `?text=${encodeURIComponent(text)}` : ''}`
}
const telLink = (phone) => `tel:${String(phone ?? '').replace(/\s/g, '')}`

// Personalised reminder message for WhatsApp (Arabic)
const waMessage = (item) => {
    const dates = item.unpaid_dates ?? []
    if (!dates.length) return `مرحبا ${item.name} 👋`
    const total = dates.length * 100
    return `مرحبا ${item.name} 👋\n📅 المرجو أداء الأشهر غير المدفوعة: ${dates.join(' - ')}\n💰 المجموع: ${total} درهم\nشكرا 🙏`
}

const WhatsAppIcon = (props) => (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
        <path d="M.057 24l1.687-6.163a11.867 11.867 0 01-1.587-5.945C.16 5.335 5.495 0 12.05 0a11.82 11.82 0 018.413 3.488 11.82 11.82 0 013.48 8.414c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 01-5.688-1.448L.057 24zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884a9.82 9.82 0 001.599 5.321l-.999 3.648 3.9-1.768zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.372-.025-.521-.075-.149-.669-1.611-.916-2.206-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
    </svg>
)
const PhoneIcon = (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
        <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z" />
    </svg>
)

const ClientsList = ({ clients }) => {
    const { filters = {} } = usePage()?.props
    const [search, setSearch] = useState(filters?.search ?? '')
    const [status, setStatus] = useState(filters?.status ?? 'active')
    const [sort, setSort] = useState(filters?.sort ?? 'unpaid')
    const isFirstRender = useRef(true)

    const rows = clients?.data ?? []
    const total = clients?.total ?? rows.length

    // Wait until the user stops typing / changing filters before sending a request
    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false
            return
        }

        const timeout = setTimeout(() => {
            router.get(
                route('clients.index'),
                {
                    search: search || undefined,
                    status: status,
                    sort: sort || undefined,
                },
                { preserveState: true, replace: true, preserveScroll: true },
            )
        }, 300)

        return () => clearTimeout(timeout)
    }, [search, status, sort])

    const selectClass =
        'rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100'

    return (
        <div dir='rtl' className="space-y-6">
            {/* Toolbar */}
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="relative w-full sm:max-w-xs">
                        <svg
                            viewBox="0 0 24 24"
                            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            aria-hidden="true"
                        >
                            <circle cx="11" cy="11" r="7" />
                            <path d="M20 20l-3.5-3.5" />
                        </svg>

                        <input
                            type="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="ابحث بالاسم أو الهاتف أو رقم الدفع"
                            aria-label="البحث عن العملاء"
                            className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-10 pl-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        />
                    </div>

                    {/* Status filter */}
                    <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        aria-label="تصفية حسب الحالة"
                        className={selectClass}
                    >
                        <option value="active">نشط</option>
                        <option value="inactive">غير نشط</option>
                        <option value="all">كل الحالات</option>
                    </select>

                    {/* Sort */}
                    <select
                        value={sort}
                        onChange={(e) => setSort(e.target.value)}
                        aria-label="الترتيب"
                        className={selectClass}
                    >
                        <option value="">الأحدث إضافة</option>
                        <option value="subscription">تاريخ الاشتراك</option>
                        <option value="unpaid">الأكثر شهورًا غير مدفوعة</option>
                    </select>
                </div>

                <div className="flex items-center gap-2">
                    <a
                        href={route('clients.export')}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                    >
                        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M12 3v12M8 11l4 4 4-4M4 21h16" />
                        </svg>
                        تصدير Excel
                    </a>
                    <Link
                        href={route('clients.create')}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                    >
                        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                            <path d="M12 5v14M5 12h14" />
                        </svg>
                        إضافة عميل
                    </Link>
                </div>
            </div>

            {/* Table card */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 px-6 py-4">
                    <h2 className="text-lg font-semibold text-slate-800">العملاء</h2>
                    <p className="text-sm text-slate-500">
                        عدد العملاء: {total}
                        {filters?.search ? ` — نتائج البحث عن «${filters?.search}»` : ''}
                    </p>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[720px] text-right text-sm">
                        <thead className="bg-slate-50 text-slate-600">
                            <tr>
                                <th scope="col" className="px-6 py-3 font-medium">#</th>
                                <th scope="col" className="px-6 py-3 font-medium">الاسم</th>
                                <th scope="col" className="px-6 py-3 font-medium">الهاتف</th>
                                <th scope="col" className="px-6 py-3 font-medium">رقم الدفع</th>
                                <th scope="col" className="px-6 py-3 font-medium">أشهر غير مدفوعة</th>
                                <th scope="col" className="px-6 py-3 text-left font-medium">
                                    <span className="sr-only">الإجراءات</span>
                                </th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {rows.map((item, index) => (
                                <tr key={item.id} className="transition-colors hover:bg-slate-50">
                                    <td
                                        className={`px-6 py-4 text-slate-400 border-r-4 ${
                                            item.is_active ? 'border-green-500' : 'border-red-500'
                                        }`}
                                    >
                                        {((clients?.from ?? 1) + index)}
                                    </td>

                                    <td className="px-6 py-4">
                                        <Link
                                            href={route('clients.show', item.id)}
                                            className="font-medium  font-sans text-slate-800 hover:text-indigo-600"
                                        >
                                            {item.name}
                                        </Link>
                                    </td>

                                    <td className="px-6 py-4 text-slate-600">
                                        <span dir="ltr" className="inline-block font-sans">{item.phone}</span>
                                    </td>

                                    <td className="px-6 py-4">
                                        <span dir="ltr"  className="font-sans inline-block rounded-md bg-indigo-50 px-2.5 py-1 font-medium text-indigo-700">
                                            {item.code}
                                        </span>
                                    </td>

                                    <td className="px-6 py-4">
                                        {item.unpaid_months > 0 ? (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
                                                {monthsLabel(item.unpaid_months)}
                                            </span>
                                        ) : (
                                            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-green-100 text-green-700" title="لا توجد مستحقات">
                                                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                                    <path d="M5 13l4 4L19 7" />
                                                </svg>
                                            </span>
                                        )}
                                    </td>

                                    <td className="px-6 py-4">
                                        <div className="flex items-center justify-end gap-2">
                                            <a
                                                href={waLink(item.phone, waMessage(item))}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                aria-label="واتساب"
                                                title="إرسال تذكير واتساب"
                                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-green-50 text-green-600 transition hover:bg-green-100"
                                            >
                                                <WhatsAppIcon className="h-4 w-4" />
                                            </a>
                                            <a
                                                href={telLink(item.phone)}
                                                aria-label="اتصال"
                                                title="اتصال"
                                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 transition hover:bg-indigo-100"
                                            >
                                                <PhoneIcon className="h-4 w-4" />
                                            </a>
                                            <Link
                                           
                                                 href={route('clients.show', item.id)}
                                                className="font-medium text-indigo-600 hover:text-indigo-800"
                                            >
                                                عرض
                                            </Link>
                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {rows.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-6 py-14 text-center">
                                        <p className="font-medium text-slate-700">
                                            {filters?.search ? 'لا توجد نتائج مطابقة لبحثك' : 'لم تتم إضافة أي عميل بعد'}
                                        </p>
                                        <p className="mt-1 text-sm text-slate-400">
                                            {filters?.search
                                                ? 'جرّب اسمًا أو رقم هاتف أو رمزًا آخر.'
                                                : 'أضف أول عميل للبدء.'}
                                        </p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <Pagination links={clients?.links} />
            </div>
        </div>
    )
}

ClientsList.layout = (page) => <AppLayout title="العملاء">{page}</AppLayout>

export default ClientsList
