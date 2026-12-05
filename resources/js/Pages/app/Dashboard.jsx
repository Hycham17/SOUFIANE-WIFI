import React from 'react'
import { Link } from '@inertiajs/react'
import { Users, FileText, CreditCard, ChevronLeft } from 'lucide-react'
import AppLayout from '../../Layouts/AppLayout'

const Dashboard = ({ stats = {} }) => {
    const menuItems = [
        {
            title: 'العملاء',
            description: 'إدارة المشتركين وبياناتهم',
            icon: Users,
            href: '/clients',
            color: 'bg-indigo-50 text-indigo-600',
            count: stats.clients_count,
            countLabel: 'عميل',
        },
        {
            title: 'الفواتير',
            description: 'إدارة الفواتير الشهرية',
            icon: FileText,
            href: '/invoices',
            color: 'bg-purple-50 text-purple-600',
            count: stats.unpaid_invoices_count,
            countLabel: 'فاتورة غير مدفوعة',
        },
        {
            title: 'المدفوعات',
            description: 'تتبع مدفوعات العملاء',
            icon: CreditCard,
            href: '/payments',
            color: 'bg-green-50 text-green-600',
            count: stats.payments_count,
            countLabel: 'دفعة مسجلة',
        },
    ]

    return (
        <div className="mx-auto max-w-5xl space-y-8">
         
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {menuItems.map((item) => {
                    const Icon = item.icon

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-indigo-200 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                        >
                            <div className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl ${item.color}`}>
                                <Icon size={24} aria-hidden="true" />
                            </div>

                            <h3 className="text-lg font-semibold text-slate-800">{item.title}</h3>
                            <p className="mt-1 text-sm text-slate-500">{item.description}</p>

                            {item.count !== undefined && (
                                <p className="mt-5 text-sm text-slate-500">
                                    <span className="text-2xl font-bold text-slate-800">{item.count}</span>{' '}
                                    {item.countLabel}
                                </p>
                            )}

                            <span className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-indigo-600 group-hover:text-indigo-800">
                                فتح
                                <ChevronLeft size={16} aria-hidden="true" />
                            </span>
                        </Link>
                    )
                })}
            </div>
        </div>
    )
}

Dashboard.layout = (page) => <AppLayout title="لوحة التحكم">{page}</AppLayout>

export default Dashboard