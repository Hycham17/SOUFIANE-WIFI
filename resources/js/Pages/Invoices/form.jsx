import React from 'react'
import { Link, useForm, usePage } from '@inertiajs/react'
import AppLayout from '../../Layouts/AppLayout'

// Today's date in the user's own timezone, formatted as YYYY-MM-DD
const today = () => {
    const d = new Date()
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
    return d.toISOString().slice(0, 10)
}

const Form = () => {
    const { flash = {} } = usePage().props

    const { data, setData, post, processing, errors } = useForm({
        date: today(),
    })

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
                    <div>
                        <label htmlFor="date" className="mb-2 block text-sm font-medium text-slate-700">
                            تاريخ الفاتورة
                        </label>

                        <input
                            id="date"
                            type="date"
                            value={data.date}
                            onChange={(e) => setData('date', e.target.value)}
                            required
                            aria-invalid={errors.date ? 'true' : undefined}
                            aria-describedby={errors.date ? 'date-error' : undefined}
                            className={`w-full rounded-xl border bg-white px-4 py-2.5 text-sm outline-none transition focus:ring-2
                                ${errors.date
                                    ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
                                    : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-100'}`}
                        />

                        {errors.date && (
                            <p id="date-error" className="mt-2 text-sm text-red-600">
                                {errors.date}
                            </p>
                        )}
                    </div>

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