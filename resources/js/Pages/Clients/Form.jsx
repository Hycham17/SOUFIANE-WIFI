import React, { useRef } from 'react'
import { Head, Link, useForm, usePage } from '@inertiajs/react'
import AppLayout from '../../Layouts/AppLayout'

// Today as YYYY-MM-DD (local, no timezone shift)
const todayISO = () => {
    const d = new Date()
    const mm = String(d.getMonth() + 1).padStart(2, '0')
    const dd = String(d.getDate()).padStart(2, '0')
    return `${d.getFullYear()}-${mm}-${dd}`
}

const inputClass = (hasError) =>
    `h-12 w-full rounded-xl border bg-white px-4 text-sm outline-none transition focus:ring-2
     disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500
     ${hasError
        ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
        : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-100'}`

const Field = ({ id, label, error, hint, required, children }) => (
    <div>
        <label htmlFor={id} className="mb-2 block text-sm font-medium text-slate-700">
            {label} {required && <span className="text-red-500" aria-hidden="true">*</span>}
        </label>

        {children}

        {error && (
            <p id={`${id}-error`} className="mt-2 text-sm text-red-600">
                {error}
            </p>
        )}
        {hint && !error && <p className="mt-2 text-xs text-slate-400">{hint}</p>}
    </div>
)

export default function CreateClient() {
    const { flash = {}, client } = usePage().props
    const isEditing = !!client

    // Main form: add or edit one client
    const form = useForm({
        name: client?.name ?? '',
        phone: client?.phone ?? '',
        code: client?.code ?? '',
        started_at: todayISO(),
    })

    // Separate form for the Excel import, so the two never share data or errors
    const importForm = useForm({ file: null })
    const fileInput = useRef(null)

    const submit = (e) => {
        e.preventDefault()

        if (isEditing) {
            form.put(route('clients.update',client.id))
        } else {
            form.post(route('clients.store'))
        }
    }

    const submitImport = (e) => {
        e.preventDefault()

        importForm.post('/clients/import', {
            forceFormData: true,
            onSuccess: () => {
                importForm.reset()
                if (fileInput.current) fileInput.current.value = ''
            },
        })
    }

    return (
        <div className="mx-auto max-w-3xl space-y-6">
            <Head title={isEditing ? 'تعديل مشترك | Soufiane Wifi' : 'إضافة مشترك | Soufiane Wifi'} />

            <Link
                href={route('clients.index')}
                className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-indigo-600"
            >
                العودة إلى العملاء
            </Link>

            {flash.success && (
                <div role="status" className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
                    {flash.success}
                </div>
            )}

            {/* Add / edit form */}
            <form onSubmit={submit} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-6 py-5">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-800">
                            {isEditing ? 'تعديل بيانات المشترك' : 'إضافة مشترك جديد'}
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            {isEditing
                                ? 'حدّث معلومات المشترك ثم احفظ التعديلات.'
                                : 'أدخل المعلومات الأساسية للمشترك. الحقول المميزة بعلامة * إجبارية.'}
                        </p>
                    </div>
                </div>

                <div className="space-y-5 px-6 py-6">
                    <Field id="name" label="الاسم الكامل" required error={form.errors.name}>
                        <input
                            id="name"
                            type="text"
                            value={form.data.name}
                            onChange={(e) => form.setData('name', e.target.value)}
                            placeholder=""
                            required
                            aria-invalid={form.errors.name ? 'true' : undefined}
                            aria-describedby={form.errors.name ? 'name-error' : undefined}
                            className={inputClass(form.errors.name)}
                        />
                    </Field>

                    <Field id="phone" label="رقم الهاتف" required error={form.errors.phone}>
                        <input
                            id="phone"
                            type="tel"
                            dir="ltr"
                            value={form.data.phone}
                            onChange={(e) => form.setData('phone', e.target.value)}
                            placeholder="06XXXXXXXX"
                            required
                            aria-invalid={form.errors.phone ? 'true' : undefined}
                            aria-describedby={form.errors.phone ? 'phone-error' : undefined}
                            className={`${inputClass(form.errors.phone)} text-right`}
                        />
                    </Field>

                    <Field
                        id="code"
                        label="رقم الدفع"
                        required={isEditing}
                        error={form.errors.code}
                        hint={
                            isEditing
                                ? 'رقم فقط. يجب أن يكون فريدًا.'
                                : 'اتركه فارغًا ليُنشأ تلقائيًا (رقم تسلسلي).'
                        }
                    >
                        <input
                            id="code"
                            type="number"
                            min="1"
                            dir="ltr"
                            value={form.data.code}
                            onChange={(e) => form.setData('code', e.target.value)}
                            placeholder={isEditing ? '' : 'تلقائي'}
                            aria-invalid={form.errors.code ? 'true' : undefined}
                            aria-describedby={form.errors.code ? 'code-error' : undefined}
                            className={`${inputClass(form.errors.code)} text-right`}
                        />
                    </Field>

                    {!isEditing && (
                        <Field
                            id="started_at"
                            label="تاريخ بداية الاشتراك"
                            required
                            error={form.errors.started_at}
                            hint="الشهر الذي يبدأ منه المشترك في الدفع ."
                        >
                            <input
                                id="started_at"
                                type="date"
                                dir="ltr"
                                value={form.data.started_at}
                                onChange={(e) => form.setData('started_at', e.target.value)}
                                required
                                aria-invalid={form.errors.started_at ? 'true' : undefined}
                                aria-describedby={form.errors.started_at ? 'started_at-error' : undefined}
                                className={`${inputClass(form.errors.started_at)} text-right`}
                            />
                        </Field>
                    )}
                </div>

                <div className="flex flex-col-reverse items-stretch gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <Link
                        href={route('clients.index')}
                        className="rounded-xl px-4 py-2.5 text-center text-sm font-medium text-slate-600 hover:bg-slate-200 hover:text-slate-800"
                    >
                        إلغاء
                    </Link>

                    <button
                        type="submit"
                        disabled={form.processing}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-7 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {form.processing ? 'جارٍ الحفظ...' : isEditing ? 'حفظ التعديلات' : 'إضافة المشترك'}
                    </button>
                </div>
            </form>

            {/* Excel import (only when adding) */}
            {!isEditing && (
                <form onSubmit={submitImport} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex items-center gap-4 border-b border-slate-200 px-6 py-5">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-600">
                            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M12 16V4M7 9l5-5 5 5M4 20h16" />
                            </svg>
                        </div>

                        <div>
                            <h2 className="text-lg font-semibold text-slate-800">استيراد المشتركين</h2>
                            <p className="mt-1 text-sm text-slate-500">أضف مجموعة من المشتركين دفعة واحدة باستعمال ملف Excel.</p>
                        </div>
                    </div>

                    <div className="space-y-3 px-6 py-6">
                        <Field
                            id="file"
                            label="ملف Excel"
                            error={importForm.errors.file}
                            hint="الصيغة المدعومة: XLSX"
                        >
                            <input
                                ref={fileInput}
                                id="file"
                                type="file"
                                accept=".xlsx"
                                onChange={(e) => importForm.setData('file', e.target.files[0] ?? null)}
                                aria-invalid={importForm.errors.file ? 'true' : undefined}
                                aria-describedby={importForm.errors.file ? 'file-error' : undefined}
                                className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm file:ml-4 file:rounded-lg file:border-0 file:bg-green-100 file:px-4 file:py-2 file:font-semibold file:text-green-700"
                            />
                        </Field>

                        <button
                            type="submit"
                            disabled={!importForm.data.file || importForm.processing}
                            className="rounded-xl bg-green-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {importForm.processing ? 'جارٍ الاستيراد...' : 'استيراد الملف'}
                        </button>
                    </div>
                </form>
            )}
        </div>
    )
}

// usePage() works inside a layout component, unlike reading page.props directly
const ClientLayout = ({ children }) => {
    const { client } = usePage().props

    return (
        <AppLayout title={client ? 'تعديل مشترك' : 'إضافة مشترك'}>
            {children}
        </AppLayout>
    )
}

CreateClient.layout = (page) => <ClientLayout>{page}</ClientLayout>