import React from 'react'
import { Link } from '@inertiajs/react'

// Renders Laravel paginator `links` ([{ url, label, active }]).
export default function Pagination({ links = [], className = '' }) {
    // Hide when there is only one page (prev + 1 + next = 3 entries)
    if (!links || links.length <= 3) return null

    return (
        <nav
            dir="ltr"
            className={`flex flex-wrap items-center justify-center gap-1 py-4 ${className}`}
            aria-label="التنقل بين الصفحات"
        >
            {links.map((link, i) =>
                link.url ? (
                    <Link
                        key={i}
                        href={link.url}
                        preserveScroll
                        preserveState
                        className={`min-w-9 rounded-lg px-3 py-1.5 text-center text-sm transition ${
                            link.active
                                ? 'bg-indigo-600 font-semibold text-white'
                                : 'text-slate-600 hover:bg-slate-100'
                        }`}
                        dangerouslySetInnerHTML={{ __html: link.label }}
                    />
                ) : (
                    <span
                        key={i}
                        className="min-w-9 rounded-lg px-3 py-1.5 text-center text-sm text-slate-300"
                        dangerouslySetInnerHTML={{ __html: link.label }}
                    />
                ),
            )}
        </nav>
    )
}
