import React from 'react'
import { Link, useForm, usePage } from '@inertiajs/react'
import AppLayout from '../../Layouts/AppLayout'

const now = new Date()
// Years: from 2 years ago to 6 years ahead
const YEARS = Array.from({ length: 1}, (_, i) => now.getFullYear()  + i)

const pad = (n) => String(n).padStart(2, '0')

const Form = () => {
    const { flash = {} } = usePage().props

    const { data, setData, post, processing, errors } = useForm({
        month: now.getMonth() + 1, // 1-12
        year: now.getFullYear(),
        // Day is always 01 — invoices are monthly
        date: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-01`,
    })

    // Keep `date` (YYYY-MM-01) in sync with the month/year selects
    const setMonth = (m) => setData((d) => ({ ...d, month: m, date: `${d.year}-${pad(m)}-01` }))
    const setYear = (y) => setData((d) => ({ ...d, year: y, date: `${y}-${pad(d.month)}-01` }))

    const submit = (e) => {
        e.preventDefault()
        post(route('invoices.store'))
    }

    return (
        <div className="mx-auto max-w-xl space-y-6">
            {flash.success && (
                <div
                    role="status"
                    className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700"
                >
                    {flash.success}
                </div>
            )}

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 px-6 py-4">
                    <h2 className="text-lg font-semibold text-slate-800">إضافة فاتورة</h2>
                    <p className="text-sm text-slate-500">أدخل بيانات الفاتورة الجديدة</p>
                </div>

                <form onSubmit={submit} className="space-y-5 px-6 py-6" noValidate>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="month" className="mb-2 block text-sm font-medium text-slate-700">
                                الشهر
                            </label>
                            <select
                                id="month"
                                value={data.month}
                                onChange={(e) => setMonth(Number(e.target.value))}
                                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                            >
                                {Array.from({ length: 12 }, (_, i) => (
                                    <option key={i + 1} value={i + 1}>{pad(i + 1)}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label htmlFor="year" className="mb-2 block text-sm font-medium text-slate-700">
                                السنة
                            </label>
                            <select
                                id="year"
                                value={data.year}
                                onChange={(e) => setYear(Number(e.target.value))}
                                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                            >
                                {YEARS.map((y) => (
                                    <option key={y} value={y}>{y}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {errors.date && (
                        <p id="date-error" className="text-sm text-red-600">
                            {errors.date}
                        </p>
                    )}

                    <div className="flex items-center gap-3 pt-2">
                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {processing ? 'جارٍ الحفظ...' : 'حفظ الفاتورة'}
                        </button>

                        <Link
                            href={route('invoices.index')}
                            className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-800"
                        >
                            إلغاء
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    )
}

Form.layout = (page) => <AppLayout title="إضافة فاتورة">{page}</AppLayout>

export default Form