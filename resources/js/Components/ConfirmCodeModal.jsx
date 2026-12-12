import React, { useEffect, useRef } from "react";
import { useForm } from "@inertiajs/react";
import toast from "react-hot-toast";

/**
 * Reusable confirmation dialog for any critical action.
 * Asks for the confirmation code and submits { ...data, code }.
 * The backend validates the code (config app.confirmation_code).
 */
export default function ConfirmCodeModal({
    title,
    description,
    url,
    data = {},
    method = "post",
    confirmLabel = "تأكيد",
    onClose,
}) {
    const form = useForm({ ...data, code: "" });
    const { data: formData, setData, errors, processing } = form;
    const inputRef = useRef(null);

    useEffect(() => {
        inputRef.current?.focus();
        const onKey = (e) => e.key === "Escape" && onClose();
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [onClose]);

    const submit = (e) => {
        e.preventDefault();
        form.submit(method, url, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: onClose,
            onError: (errs) => {
                if (errs.code) toast.error(errs.code);
            },
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm"
                onClick={onClose}
                aria-hidden="true"
            />

            <form
                onSubmit={submit}
                role="dialog"
                aria-modal="true"
                aria-labelledby="confirm-title"
                className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
            >
                <h3 id="confirm-title" className="text-lg font-semibold text-slate-800">
                    {title}
                </h3>
                {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}

                <div className="mt-5">
                    <label htmlFor="code" className="mb-2 block text-sm font-medium text-slate-700">
                        رمز التأكيد
                    </label>
                    <input
                        ref={inputRef}
                        id="code"
                        type="password"
                        autoComplete="off"
                        value={formData.code}
                        onChange={(e) => {
                            setData("code", e.target.value);
                            form.clearErrors();
                        }}
                        aria-invalid={errors.code ? "true" : undefined}
                        className={`w-full rounded-xl border bg-white px-4 py-2.5 text-sm outline-none transition focus:ring-2
                            ${
                                errors.code
                                    ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                                    : "border-slate-300 focus:border-indigo-500 focus:ring-indigo-100"
                            }`}
                    />
                    {errors.code && <p className="mt-2 text-sm text-red-600">{errors.code}</p>}
                </div>

                <div className="mt-6 flex items-center gap-3">
                    <button
                        type="submit"
                        disabled={processing || !formData.code}
                        className="rounded-xl bg-green-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {processing ? "جارٍ المعالجة..." : confirmLabel}
                    </button>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-800"
                    >
                        إلغاء
                    </button>
                </div>
            </form>
        </div>
    );
}
