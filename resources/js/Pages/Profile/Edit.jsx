import React from "react";
import { useForm, usePage } from "@inertiajs/react";
import AppLayout from "../../Layouts/AppLayout";

const inputClass =
    "w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

const Edit = ({ user }) => {
    const { flash = {} } = usePage().props;

    const form = useForm({
        name: user?.name ?? "",
        email: user?.email ?? "",
        password: "",
        password_confirmation: "",
    });

    const submit = (e) => {
        e.preventDefault();
        form.put(route("profile.update"), {
            preserveScroll: true,
            onSuccess: () => form.reset("password", "password_confirmation"),
        });
    };

    return (
        <div className="mx-auto max-w-2xl space-y-6">
            {flash.success && (
                <div
                    role="status"
                    className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700"
                >
                    {flash.success}
                </div>
            )}

            <form
                onSubmit={submit}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
                <div className="border-b border-slate-200 px-6 py-5">
                    <h2 className="text-lg font-semibold text-slate-800">
                        معلومات الحساب
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        حدّث اسمك وبريدك الإلكتروني أو كلمة المرور.
                    </p>
                </div>

                <div className="space-y-5 px-6 py-6">
                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            الاسم
                        </label>
                        <input
                            value={form.data.name}
                            onChange={(e) => form.setData("name", e.target.value)}
                            className={inputClass}
                        />
                        {form.errors.name && (
                            <p className="mt-2 text-sm text-red-600">{form.errors.name}</p>
                        )}
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            البريد الإلكتروني
                        </label>
                        <input
                            type="email"
                            dir="ltr"
                            value={form.data.email}
                            onChange={(e) => form.setData("email", e.target.value)}
                            className={`${inputClass} text-right`}
                        />
                        {form.errors.email && (
                            <p className="mt-2 text-sm text-red-600">{form.errors.email}</p>
                        )}
                    </div>

                    <hr className="border-slate-100" />
                    <p className="text-sm text-slate-500">
                        اترك حقلي كلمة المرور فارغين إذا لم ترد تغييرها.
                    </p>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            كلمة المرور الجديدة
                        </label>
                        <input
                            type="password"
                            dir="ltr"
                            autoComplete="new-password"
                            value={form.data.password}
                            onChange={(e) => form.setData("password", e.target.value)}
                            className={`${inputClass} text-right`}
                        />
                        {form.errors.password && (
                            <p className="mt-2 text-sm text-red-600">{form.errors.password}</p>
                        )}
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            تأكيد كلمة المرور
                        </label>
                        <input
                            type="password"
                            dir="ltr"
                            autoComplete="new-password"
                            value={form.data.password_confirmation}
                            onChange={(e) => form.setData("password_confirmation", e.target.value)}
                            className={`${inputClass} text-right`}
                        />
                    </div>
                </div>

                <div className="flex justify-end border-t border-slate-200 bg-slate-50 px-6 py-4">
                    <button
                        type="submit"
                        disabled={form.processing}
                        className="rounded-xl bg-indigo-600 px-7 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {form.processing ? "جارٍ الحفظ..." : "حفظ التعديلات"}
                    </button>
                </div>
            </form>
        </div>
    );
};

Edit.layout = (page) => <AppLayout title="الحساب">{page}</AppLayout>;

export default Edit;
