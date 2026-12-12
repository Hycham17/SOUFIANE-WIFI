import React from 'react'
import { Head, Link, useForm, usePage } from '@inertiajs/react'

const inputClass = (hasError) =>
    `h-12 w-full rounded-xl border bg-white pr-12 pl-4 text-sm text-slate-800 outline-none transition focus:ring-2
     ${hasError
        ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
        : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-100'}`

const ForgetPassword = () => {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
    })

    const { flash } = usePage().props

    const submit = (e) => {
        e.preventDefault()
        post(route('auth.forget'))
    }

    return (
        <div dir="rtl" lang="ar" className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10 font-arabic">
            <Head title="نسيت كلمة المرور | Soufiane Wifi" />

            <div className="w-full max-w-md">
                {/* Brand */}
                <div className="mb-8 flex flex-col items-center gap-4">
                    <img
                        src="/logo.webp"
                        alt="Soufiane Wifi"
                        className="h-20 w-auto max-w-[200px] object-contain"
                    />
                </div>

                {/* Card */}
                <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
                    <div className="mb-7">
                        <h2 className="text-2xl font-bold text-slate-900">نسيت كلمة المرور</h2>
                        <p className="mt-2 text-sm text-slate-500">
                            أدخل بريدك الإلكتروني وسنرسل لك رابطاً لإعادة تعيين كلمة المرور
                        </p>
                    </div>

                    {/* Success message */}
                    {flash?.status && (
                        <div className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                            {flash.status}
                        </div>
                    )}

                    <form onSubmit={submit} className="space-y-5">
                        {/* Email */}
                        <div>
                            <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700">
                                البريد الإلكتروني
                            </label>

                            <div className="relative">
                                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                        <rect x="3" y="5" width="18" height="14" rx="2" />
                                        <path d="m3 7 9 6 9-6" />
                                    </svg>
                                </span>

                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    dir="ltr"
                                    autoComplete="email"
                                    autoFocus
                                    required
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    placeholder="example@email.com"
                                    aria-invalid={errors.email ? 'true' : undefined}
                                    aria-describedby={errors.email ? 'email-error' : undefined}
                                    className={`${inputClass(errors.email)} text-right`}
                                />
                            </div>

                            {errors.email && (
                                <p id="email-error" className="mt-2 text-sm text-red-600">
                                    {errors.email}
                                </p>
                            )}
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={processing}
                            className="h-12 w-full rounded-xl bg-indigo-600 font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {processing ? 'جارٍ الإرسال...' : 'إرسال رابط إعادة التعيين'}
                        </button>

                        {/* Back to login */}
                        <div className="text-center">
                            <Link href="/login" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
                                العودة إلى تسجيل الدخول
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    )
}

export default ForgetPassword
