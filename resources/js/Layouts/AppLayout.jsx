import React, { useEffect, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import toast, { Toaster } from 'react-hot-toast';

const BRAND = 'Soufiane Wifi';

const Icon = ({ children }) => (
    <svg
        viewBox="0 0 24 24"
        className="h-5 w-5 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
    >
        {children}
    </svg>
);

const links = [
    {
        name: 'العملاء',
        href: '/clients',
        icon: (
            <Icon>
                <circle cx="9" cy="8" r="3.5" />
                <path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" />
                <path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.4c2 .7 3.5 2.6 3.5 5.6" />
            </Icon>
        ),
    },
    {
        name: 'الفواتير',
        href: '/invoices',
        icon: (
            <Icon>
                <path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" />
                <path d="M9 8h6M9 12h6" />
            </Icon>
        ),
    },
    {
        name: 'المدفوعات',
        href: '/payments',
        icon: (
            <Icon>
                <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
                <path d="M2.5 10h19M6.5 15h4" />
            </Icon>
        ),
    },
    {
        name: 'سجل الحركات',
        href: '/movements',
        icon: (
            <Icon>
                <path d="M3 12h4l2 5 4-13 2 8h6" />
            </Icon>
        ),
    },
    {
        name: 'سلة المحذوفات',
        href: '/clients-trash',
        icon: (
            <Icon>
                <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" />
            </Icon>
        ),
    },
    {
        name: 'النسخ الاحتياطي',
        href: '/backup',
        icon: (
            <Icon>
                <ellipse cx="12" cy="5" rx="8" ry="3" />
                <path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6" />
            </Icon>
        ),
    },
];

export default function AppLayout({ children, title = 'التدبير' }) {
    const [open, setOpen] = useState(false);
    const [logoutOpen, setLogoutOpen] = useState(false);
    const { url, props } = usePage();

    const user = props.auth?.user;
    const userName = user?.name ?? 'Soufiane';
    const initial = userName.charAt(0).toUpperCase();

    // Flash messages -> toasts (shared from the backend)
    const flash = props.flash ?? {};
    useEffect(() => {
        if (flash.success) toast.success(flash.success);
    }, [flash.success]);
    useEffect(() => {
        if (flash.status) toast(flash.status);
    }, [flash.status]);

    // A link is active on its own page and on any child page (/clients/12/edit)
    const path = url.split('?')[0];
    const isActive = (href) => path === href || path.startsWith(href + '/');

    // Close the drawer on Escape and lock page scroll while it is open
    useEffect(() => {
        if (!open) return;
        const onKey = (e) => e.key === 'Escape' && setOpen(false);
        document.addEventListener('keydown', onKey);
        document.body.style.overflow = 'hidden';
        return () => {
            document.removeEventListener('keydown', onKey);
            document.body.style.overflow = '';
        };
    }, [open]);

    return (
        <div dir="ltr" lang="ar" className="min-h-screen bg-slate-50 font-arabic text-slate-800">
            <Toaster
                position="top-center"
                toastOptions={{
                    className: 'font-arabic',
                    style: { fontFamily: 'inherit', direction: 'rtl' },
                    success: { duration: 3000 },
                    error: { duration: 4000 },
                }}
            />

            {/* Logout confirmation */}
            {logoutOpen && (
                <div dir="rtl" className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm" onClick={() => setLogoutOpen(false)} aria-hidden="true" />
                    <div role="dialog" aria-modal="true" className="relative w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 text-slate-800 shadow-xl">
                        <h3 className="text-lg font-semibold">تسجيل الخروج</h3>
                        <p className="mt-1 text-sm text-slate-500">هل تريد تسجيل الخروج من الحساب؟</p>
                        <div className="mt-6 flex items-center gap-3">
                            <button
                                type="button"
                                onClick={() => router.post('/logout')}
                                className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
                            >
                                تسجيل الخروج
                            </button>
                            <button
                                type="button"
                                onClick={() => setLogoutOpen(false)}
                                className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
                            >
                                إلغاء
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Mobile overlay */}
            {open && (
                <div
                    onClick={() => setOpen(false)}
                    className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm lg:hidden"
                    aria-hidden="true"
                />
            )}

            {/* Sidebar */}
            <aside
                id="sidebar"
                aria-label="التنقل الرئيسي"
                className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col
                    bg-slate-950 text-white transition-transform duration-300
                    ${open ? 'translate-x-0' : '-translate-x-full'}
                    lg:translate-x-0`}
            >
                {/* Logo */}
                <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
                    <Link href="/" className="flex items-center gap-3">
                        <img src="/logo.webp" alt="" className="size-20 rounded-xl object-contain" />
                     
                    </Link>

                    <button
                        onClick={() => setOpen(false)}
                        aria-label="إغلاق القائمة"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
                    >
                        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                            <path d="M6 6l12 12M18 6L6 18" />
                        </svg>
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 overflow-y-auto px-4 py-6">
                    <p className="mb-3 px-3 text-xs font-medium text-slate-500">القائمة</p>

                    <ul className="space-y-1">
                        {links.map((link) => {
                            const active = isActive(link.href);

                            return (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        onClick={() => setOpen(false)}
                                        aria-current={active ? 'page' : undefined}
                                        className={`group relative flex items-center gap-3 rounded-xl px-4 py-2.5
                                            text-sm font-medium transition-colors
                                            focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400
                                            ${active
                                                ? 'bg-white/10 text-white'
                                                : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
                                    >
                                        {active && (
                                            <span className="absolute -left-4 top-2 bottom-2 w-1 rounded-r-full bg-indigo-500" />
                                        )}
                                        <span className={active ? 'text-indigo-400' : 'group-hover:text-indigo-300'}>
                                            {link.icon}
                                        </span>
                                        {link.name}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                {/* Bottom: user + logout */}
                <div className="border-t border-white/10 p-4">
                    <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
                        <Link
                            href="/profile"
                            onClick={() => setOpen(false)}
                            className="flex min-w-0 flex-1 items-center gap-3 rounded-lg transition hover:opacity-80"
                        >
                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold">
                                {initial}
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold">{userName}</p>
                                <p className="truncate text-xs text-slate-400">عرض الحساب</p>
                            </div>
                        </Link>
                        <button
                            type="button"
                            onClick={() => setLogoutOpen(true)}
                            aria-label="تسجيل الخروج"
                            className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"
                        >
                            <Icon>
                                <path d="M9 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h4" />
                                <path d="M16 8l4 4-4 4M20 12H9" />
                            </Icon>
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main */}
            <div className="flex min-h-screen flex-col lg:ml-64">
                {/* Navbar */}
                <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-5 backdrop-blur lg:h-20 lg:px-8">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setOpen(true)}
                            aria-label="فتح القائمة"
                            aria-expanded={open}
                            aria-controls="sidebar"
                            className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
                        >
                            <Icon>
                                <path d="M4 7h16M4 12h16M4 17h16" />
                            </Icon>
                        </button>

                        <h2 className="font-semibold text-slate-800">{title}</h2>
                    </div>

                    <div className="hidden items-center gap-3 sm:flex">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
                            {initial}
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-slate-800">{userName}</p>
                        </div>
                    </div>
                </header>

                {/* Page content (Arabic pages read right-to-left) */}
                <main dir="rtl" className="flex-1 p-5 lg:p-8">{children}</main>
            </div>
        </div>
    );
}