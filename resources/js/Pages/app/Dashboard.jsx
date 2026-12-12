import React from 'react'
import { Link, router } from '@inertiajs/react'
import { Users, FileText, CreditCard, ChevronLeft, Wallet, TrendingUp, AlertCircle, UserCheck } from 'lucide-react'
import {
    AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts'
import AppLayout from '../../Layouts/AppLayout'

const DH = (v) => `${Number(v ?? 0).toLocaleString('fr-FR')} درهم`

// KPI tile
const Kpi = ({ icon: Icon, label, value, tone }) => (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
            <span className="text-sm text-slate-500">{label}</span>
            <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${tone}`}>
                <Icon size={18} aria-hidden="true" />
            </span>
        </div>
        <p className="mt-3 text-2xl font-bold text-slate-800">{value}</p>
    </div>
)

const ChartTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null
    return (
        <div dir="rtl" className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-md">
            <p className="font-semibold text-slate-700">{label}</p>
            <p className="mt-0.5 text-indigo-600">{DH(payload[0].value)}</p>
        </div>
    )
}

const Dashboard = ({ stats = {}, revenueByMonth = [], topUnpaid = [], months = 12 }) => {
    const changePeriod = (m) => {
        router.get(route('dashboard'), { months: m }, { preserveState: true, preserveScroll: true, replace: true })
    }

    const menuItems = [
        { title: 'العملاء', description: 'إدارة المشتركين وبياناتهم', icon: Users, href: '/clients', color: 'bg-indigo-50 text-indigo-600' },
        { title: 'الفواتير', description: 'إدارة الفواتير الشهرية', icon: FileText, href: '/invoices', color: 'bg-purple-50 text-purple-600' },
        { title: 'المدفوعات', description: 'تتبع مدفوعات العملاء', icon: CreditCard, href: '/payments', color: 'bg-green-50 text-green-600' },
    ]

    return (
        <div className="mx-auto max-w-6xl space-y-8">
            {/* KPI row */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Kpi icon={Wallet} label="إجمالي المحصّل" value={DH(stats.total_collected)} tone="bg-indigo-50 text-indigo-600" />
                <Kpi icon={TrendingUp} label="محصّل هذا الشهر" value={DH(stats.this_month_collected)} tone="bg-emerald-50 text-emerald-600" />
                <Kpi icon={AlertCircle} label="مستحقّ غير مدفوع" value={DH(stats.outstanding)} tone="bg-red-50 text-red-600" />
                <Kpi icon={UserCheck} label="المشتركون النشطون" value={stats.active_count ?? 0} tone="bg-sky-50 text-sky-600" />
            </div>

            {/* Revenue area chart */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-4 flex items-center justify-between gap-3">
                    <div>
                        <h3 className="font-semibold text-slate-800">المداخيل</h3>
                        <p className="text-sm text-slate-500">المبالغ المحصّلة شهريًا</p>
                    </div>
                    <select
                        value={months}
                        onChange={(e) => changePeriod(Number(e.target.value))}
                        className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        aria-label="المدة"
                    >
                        <option value={6}>آخر 6 أشهر</option>
                        <option value={12}>آخر 12 شهر</option>
                        <option value={24}>آخر 24 شهر</option>
                    </select>
                </div>
                <div className="h-72 w-full" dir="ltr">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={revenueByMonth} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                            <defs>
                                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" vertical={false} />
                            <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                            <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} width={56} />
                            <Tooltip content={<ChartTooltip />} />
                            <Area type="monotone" dataKey="amount" stroke="#6366f1" strokeWidth={2.5} fill="url(#rev)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Unpaid + nav */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
                {/* Top unpaid clients */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-3">
                    <div className="mb-4">
                        <h3 className="font-semibold text-slate-800">الأكثر تأخّرًا في الدفع</h3>
                        <p className="text-sm text-slate-500">المشتركون الذين عليهم دفع أكبر عدد من الأشهر</p>
                    </div>

                    {topUnpaid.length === 0 ? (
                        <p className="py-14 text-center text-sm text-slate-400">لا توجد مستحقات غير مدفوعة </p>
                    ) : (
                        <div className="h-72 w-full" dir="ltr">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={topUnpaid} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" horizontal={false} />
                                    <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                                    <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 11, fill: '#475569' }} tickLine={false} axisLine={false} />
                                    <Tooltip content={<ChartTooltip />} cursor={{ fill: '#fef2f2' }} />
                                    <Bar dataKey="amount" radius={[0, 6, 6, 0]} barSize={18}>
                                        {topUnpaid.map((row) => (
                                            <Cell key={row.id} fill={row.months >= 3 ? '#ef4444' : '#f59e0b'} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </div>

                {/* Quick nav */}
                <div className="space-y-4 lg:col-span-2">
                    {menuItems.map((item) => {
                        const Icon = item.icon
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-200 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                            >
                                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.color}`}>
                                    <Icon size={22} aria-hidden="true" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <h3 className="font-semibold text-slate-800">{item.title}</h3>
                                    <p className="truncate text-sm text-slate-500">{item.description}</p>
                                </div>
                                <ChevronLeft size={18} className="text-slate-300 group-hover:text-indigo-500" aria-hidden="true" />
                            </Link>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}

Dashboard.layout = (page) => <AppLayout title="لوحة التحكم">{page}</AppLayout>

export default Dashboard
