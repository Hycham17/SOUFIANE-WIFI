import React, { useState } from 'react'
import { Head, Link, useForm } from '@inertiajs/react'
import AuthLayout from '../../Layouts/AuthLayout'

const inputClass = (hasError) =>
    `h-12 w-full rounded-xl border bg-white pr-12 pl-4 text-sm text-slate-800 outline-none transition focus:ring-2
     ${hasError
        ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
        : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-100'}`

const Login = () => {
    const [showPassword, setShowPassword] = useState(false)

    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    })

    const submit = (e) => {
        e.preventDefault()
        post('/login')
    }

    return (
        <div dir="rtl" lang="ar" className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10 font-arabic">
            <Head title="تسجيل الدخول | Soufiane Wifi" />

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
                        <h2 className="text-2xl font-bold text-slate-900">تسجيل الدخول</h2>
                        <p className="mt-2 text-sm text-slate-500">أدخل معلوماتك للوصول إلى لوحة التحكم</p>
                    </div>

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

                        {/* Password */}
                        <div>
                            <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-700">
                                كلمة المرور
                            </label>

                            <div className="relative">
                                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                        <rect x="3" y="11" width="18" height="11" rx="2" />
                                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                                    </svg>
                                </span>

                                <input
                                    id="password"
                                    name="password"
                                    type={showPassword ? 'text' : 'password'}
                                    autoComplete="current-password"
                                    required
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    placeholder="أدخل كلمة المرور"
                                    aria-invalid={errors.password ? 'true' : undefined}
                                    aria-describedby={errors.password ? 'password-error' : undefined}
                                    className={`${inputClass(errors.password)} pl-12`}
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword((v) => !v)}
                                    aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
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

                            {errors.password && (
                                <p id="password-error" className="mt-2 text-sm text-red-600">
                                    {errors.password}
                                </p>
                            )}
                        </div>

                        {/* Remember me + forgot password */}
                        <div className="flex items-center justify-between">
                            <label className="flex cursor-pointer select-none items-center gap-2">
                                <input
                                    name="remember"
                                    type="checkbox"
                                    checked={data.remember}
                                    onChange={(e) => setData('remember', e.target.checked)}
                                    className="h-4 w-4 cursor-pointer rounded border-slate-300 accent-indigo-600"
                                />
                                <span className="text-sm text-slate-600">تذكرني</span>
                            </label>

                            <Link
                                href="/forget-password"
                                className="text-sm font-medium text-indigo-600 transition hover:text-indigo-700 hover:underline"
                            >
                                نسيت كلمة المرور؟
                            </Link>
                        </div>
                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={processing}
                            className="h-12 w-full rounded-xl bg-indigo-600 font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {processing ? 'جارٍ تسجيل الدخول...' : 'تسجيل الدخول'}
                        </button>
                    </form>
                </div>

            </div>
        </div>
    )
}

//Login.layout = (page) => <AuthLayout>{page}</AuthLayout>

export default Login