import React, { useEffect, useRef, useState } from 'react'
import { Link, router, usePage } from '@inertiajs/react'
import AppLayout from '../../Layouts/AppLayout'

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

const ClientsList = ({ clients = [] }) => {
    const { filters = {} } = usePage().props
    const [search, setSearch] = useState(filters.search ?? '')
    const isFirstRender = useRef(true)

    // Wait until the user stops typing instead of sending a request on every key
    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false
            return
        }

        const timeout = setTimeout(() => {
            router.get(
                route('clients.index'),
                { search: search || undefined },
                { preserveState: true, replace: true, preserveScroll: true }
            )
        }, 300)

        return () => clearTimeout(timeout)
    }, [search])

    return (
        <div dir='rtl' className="space-y-6">
            {/* Toolbar */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative w-full sm:max-w-sm">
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

            {/* Table card */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 px-6 py-4">
                    <h2 className="text-lg font-semibold text-slate-800">العملاء</h2>
                    <p className="text-sm text-slate-500">
                        عدد العملاء: {clients.length}
                        {filters.search ? ` — نتائج البحث عن «${filters.search}»` : ''}
                    </p>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[640px] text-right text-sm">
                        <thead className="bg-slate-50 text-slate-600">
                            <tr>
                                <th scope="col" className="px-6 py-3 font-medium">#</th>
                                <th scope="col" className="px-6 py-3 font-medium">الاسم</th>
                                <th scope="col" className="px-6 py-3 font-medium">الهاتف</th>
                                <th scope="col" className="px-6 py-3 font-medium">رقم الدفع</th>
                                <th scope="col" className="px-6 py-3 font-medium">الحالة</th>
                                <th scope="col" className="px-6 py-3 text-left font-medium">
                                    <span className="sr-only">الإجراءات</span>
                                </th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {clients.map((item, index) => (
                                <tr key={item.id} className="transition-colors hover:bg-slate-50">
                                    <td className="px-6 py-4 text-slate-400">{index + 1}</td>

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
                                        <StatusBadge status={item.status} />
                                    </td>

                                    <td className="px-6 py-4 text-left">
                                        <Link
                                            href={route('clients.show', item.id)}
                                            className="font-medium text-indigo-600 hover:text-indigo-800"
                                        >
                                            عرض التفاصيل
                                        </Link>      <Link
                                            href={route('clients.edit', item.id)}
                                            className="font-medium text-green-600 hover:text-indigo-800"
                                        >
edit                                        </Link>
                                    </td>
                                </tr>
                            ))}

                            {clients.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-6 py-14 text-center">
                                        <p className="font-medium text-slate-700">
                                            {filters.search ? 'لا توجد نتائج مطابقة لبحثك' : 'لم تتم إضافة أي عميل بعد'}
                                        </p>
                                        <p className="mt-1 text-sm text-slate-400">
                                            {filters.search
                                                ? 'جرّب اسمًا أو رقم هاتف أو رمزًا آخر.'
                                                : 'أضف أول عميل للبدء.'}
                                        </p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}

ClientsList.layout = (page) => <AppLayout title="العملاء">{page}</AppLayout>

export default ClientsList