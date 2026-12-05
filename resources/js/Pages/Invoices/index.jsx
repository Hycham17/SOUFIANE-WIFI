import React from 'react'
import { Link } from '@inertiajs/react'
import AppLayout from '../../Layouts/AppLayout'

const STATUS_STYLES = {
    paid: { label: 'مدفوعة', badge: 'bg-green-50 text-green-700', dot: 'bg-green-500' },
    unpaid: { label: 'غير مدفوعة', badge: 'bg-amber-50 text-amber-700', dot: 'bg-amber-500' },
    overdue: { label: 'متأخرة', badge: 'bg-red-50 text-red-700', dot: 'bg-red-500' },
}

const StatusBadge = ({ status }) => {
    const s = STATUS_STYLES[status]
    if (!s) return <span className="text-slate-400">—</span>

    return (
        <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${s.badge}`}>
            <span className={`h-2 w-2 rounded-full ${s.dot}`} />
            {s.label}
        </span>
    )
}

const formatDate = (value) => {
    if (!value) return '—'

    // Read the YYYY-MM-DD part directly to avoid timezone shifts
    const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/)
    if (match) return `${match[3]}/${match[2]}/${match[1]}`

    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return String(value)

    const dd = String(date.getDate()).padStart(2, '0')
    const mm = String(date.getMonth() + 1).padStart(2, '0')
    return `${dd}/${mm}/${date.getFullYear()}`
}

// Numbers stay left-to-right inside Arabic text
const DateText = ({ value }) => (
    <span dir="ltr" className="inline-block">{formatDate(value)}</span>
)

const formatAmount = (value) =>
    new Intl.NumberFormat('ar-MA-u-nu-latn', { style: 'currency', currency: 'MAD' }).format(value)

const Index = ({ invoices = [] }) => {
    // Optional columns appear only when the controller sends the data
    const hasClient = invoices.some((i) => i.client_name)
    const hasAmount = invoices.some((i) => i.amount != null)
    const hasStatus = invoices.some((i) => i.status)

    const columns = 2 + hasClient + hasAmount + hasStatus

    return (
        <div className="space-y-6">
        {/* Toolbar */}
        <div className="flex justify-start">
            <Link
                href={route('invoices.create')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
            >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                    <path d="M12 5v14M5 12h14" />
                </svg>
                إضافة فاتورة
            </Link>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-6 py-4">
                <h2 className="text-lg font-semibold text-slate-800">الفواتير</h2>
                <p className="text-sm text-slate-500">عدد الفواتير: {invoices.length}</p>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full min-w-[480px] text-right text-sm">
                    <thead className="bg-slate-50 text-slate-600">
                        <tr>
                            <th scope="col" className="px-6 py-3 font-medium">رقم الفاتورة</th>
                            <th scope="col" className="px-6 py-3 font-medium">التاريخ</th>
                            {hasClient && <th scope="col" className="px-6 py-3 font-medium">العميل</th>}
                            {hasAmount && <th scope="col" className="px-6 py-3 font-medium">المبلغ</th>}
                            {hasStatus && <th scope="col" className="px-6 py-3 font-medium">الحالة</th>}
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                        {invoices.map((invoice) => (
                            <tr key={invoice.id} className="transition-colors hover:bg-slate-50">
                                <td className="px-6 py-4 font-medium text-slate-800">
                                    <span dir="ltr" className="inline-block">#{invoice.id}</span>
                                </td>

                                <td className="px-6 py-4 text-slate-600"><DateText value={invoice.date} /></td>

                                {hasClient && (
                                    <td className="px-6 py-4 text-slate-700">{invoice.client_name ?? '—'}</td>
                                )}

                                {hasAmount && (
                                    <td className="px-6 py-4 font-medium text-slate-800">
                                        {invoice.amount != null ? formatAmount(invoice.amount) : '—'}
                                    </td>
                                )}

                                {hasStatus && (
                                    <td className="px-6 py-4">
                                        <StatusBadge status={invoice.status} />
                                    </td>
                                )}
                            </tr>
                        ))}

                        {invoices.length === 0 && (
                            <tr>
                                <td colSpan={columns} className="px-6 py-14 text-center">
                                    <p className="font-medium text-slate-700">لا توجد فواتير بعد</p>
                                    <p className="mt-1 text-sm text-slate-400">
                                        اضغط على «إضافة فاتورة» لإنشاء أول فاتورة.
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

Index.layout = (page) => <AppLayout title="الفواتير">{page}</AppLayout>

export default Index