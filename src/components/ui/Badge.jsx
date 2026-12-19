const VARIANTS = {
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  amber: 'bg-amber-50 text-amber-700 border-amber-200',
  rose: 'bg-rose-50 text-rose-700 border-rose-200',
  sky: 'bg-sky-50 text-sky-700 border-sky-200',
  indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  slate: 'bg-slate-100 text-slate-700 border-slate-200',
}

export function Badge({ children, variant = 'slate', className = '' }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${VARIANTS[variant] || VARIANTS.slate} ${className}`}
    >
      {children}
    </span>
  )
}

export function statusVariant(status) {
  const s = String(status || '').toLowerCase()
  if (['active', 'paid', 'present', 'available', 'published', 'completed', 'pass'].includes(s)) return 'emerald'
  if (['partial', 'late', 'pending', 'upcoming', 'issued', 'normal'].includes(s)) return 'amber'
  if (['overdue', 'absent', 'fail', 'high', 'inactive'].includes(s)) return 'rose'
  if (['leave', 'on leave', 'scheduled', 'academic', 'exam'].includes(s)) return 'sky'
  return 'indigo'
}
