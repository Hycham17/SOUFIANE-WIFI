import React, { useState } from 'react'
import { Head, useForm } from '@inertiajs/react'

const inputClass = (hasError) =>
    `h-12 w-full rounded-xl border bg-white pr-12 pl-4 text-sm text-slate-800 outline-none transition focus:ring-2
     ${hasError
        ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
        : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-100'}`

const ResetPassword = ({ email, token }) => {
    const [showPassword, setShowPassword] = useState(false)

    const { data, setData, post, processing, errors } = useForm({
        token: token,
        email: email,
        password: '',
        password_confirmation: '',
    })

    const submit = (e) => {
        e.preventDefault()
        post(route('password.update'))
    }

    return (
        <div dir="rtl" lang="ar" className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10 font-arabic">
            <Head title="إعادة تعيين كلمة المرور | Soufiane Wifi" />

            <div className="w-full max-w-md">
                {/* Brand */}
                <div className="mb-8 flex flex-col items-center gap-4">
                    <img src="/logo.webp" alt="Soufiane Wifi" className="h-20 w-auto max-w-[200px] object-contain" />
                </div>

                {/* Card */}
                <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
                    <div className="mb-7">
                        <h2 className="text-2xl font-bold text-slate-900">إعادة تعيين كلمة المرور</h2>
                        <p className="mt-2 text-sm text-slate-500">أدخل كلمة المرور الجديدة الخاصة بك</p>
                    </div>

                    <form onSubmit={submit} className="space-y-5">
                        {/* Email (read only) */}
                        <div>
                            <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700">
                                البريد الإلكتروني
                            </label>
                            <input
                                id="email"
                                type="email"
                                dir="ltr"
                                value={data.email}
                                readOnly
                                className={`${inputClass(errors.email)} cursor-not-allowed bg-slate-50 text-right`}
                            />
                            {errors.email && <p className="mt-2 text-sm text-red-600">{errors.email}</p>}
                        </div>

                        {/* New password */}
                        <div>
                            <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-700">
                                كلمة المرور الجديدة
                            </label>
                            <div className="relative">
                                <input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    autoComplete="new-password"
                                    required
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    placeholder="أدخل كلمة المرور الجديدة"
                                    className={`${inputClass(errors.password)} pl-12`}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((v) => !v)}
                                    aria-label={showPassword ? 'إخفاء' : 'إظهار'}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                        {showPassword ? (
                                            <>
                                                <path d="M3 3l18 18" />
                                                <path d="M10.6 6.1A10.9 10.9 0 0 1 12 6c6 0 9.5 6 9.5 6a17 17 0 0 1-3.2 3.9M6.6 6.6A17 17 0 0 0 2.5 12S6 18 12 18a10.7 10.7 0 0 0 4.4-.9" />
                                            </>
                                        ) : (
                                            <>
                                                <path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z" />
                                                <circle cx="12" cy="12" r="3" />
                                            </>
                                        )}
                                    </svg>
                                </button>
                            </div>
                            {errors.password && <p className="mt-2 text-sm text-red-600">{errors.password}</p>}
                        </div>

                        {/* Confirm password */}
                        <div>
                            <label htmlFor="password_confirmation" className="mb-2 block text-sm font-medium text-slate-700">
                                تأكيد كلمة المرور
                            </label>
                            <input
                                id="password_confirmation"
                                type={showPassword ? 'text' : 'password'}
                                autoComplete="new-password"
                                required
                                value={data.password_confirmation}
                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                placeholder="أعد إدخال كلمة المرور"
                                className={inputClass(false)}
                            />
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={processing}
                            className="h-12 w-full rounded-xl bg-indigo-600 font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {processing ? 'جارٍ الحفظ...' : 'حفظ كلمة المرور'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    )
}

export default ResetPassword
