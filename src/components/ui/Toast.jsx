import { CheckCircle2, Info, AlertTriangle } from 'lucide-react'
import { useSchool } from '../../context/SchoolContext'

export function Toast() {
  const { toast } = useSchool()
  if (!toast) return null

  const styles = {
    success: 'bg-slate-900 text-white border-slate-700',
    info: 'bg-indigo-900 text-white border-indigo-700',
    warning: 'bg-amber-600 text-white border-amber-500',
  }

  const Icon = toast.type === 'info' ? Info : toast.type === 'warning' ? AlertTriangle : CheckCircle2

  return (
    <div className="fixed bottom-5 right-5 z-[60] no-print">
      <div
        className={`flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium ${styles[toast.type] || styles.success}`}
      >
        <Icon className="w-4 h-4 shrink-0" />
        <span>{toast.message}</span>
      </div>
    </div>
  )
}
