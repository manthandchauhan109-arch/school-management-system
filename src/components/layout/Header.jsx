import { Menu, ShieldCheck } from 'lucide-react'
import { useSchool } from '../../context/SchoolContext'

const PAGE_TITLES = {
  dashboard: { title: 'Dashboard', subtitle: 'Daily snapshot of academics, attendance, and finance' },
  students: { title: 'Students', subtitle: 'Admissions, profiles, class allocation, and ID cards' },
  staff: { title: 'Teachers & Staff', subtitle: 'Faculty records, subject assignment, and payroll' },
  attendance: { title: 'Attendance', subtitle: 'Mark daily student attendance and view summaries' },
  academics: { title: 'Timetable & Homework', subtitle: 'Weekly schedules and class assignments' },
  exams: { title: 'Exams & Results', subtitle: 'Schedules, marks entry, ranks, and digital marksheets' },
  fees: { title: 'Fees & Finance', subtitle: 'Fee collection, receipts, pending dues, and expenses' },
  library: { title: 'Library', subtitle: 'Catalog, book issue/return workflow, and overdue fines' },
  transport: { title: 'Transport', subtitle: 'Bus routes, stops, drivers, and seat occupancy' },
  notices: { title: 'Notices & Events', subtitle: 'School circulars, announcements, and academic calendar' },
  settings: { title: 'Settings', subtitle: 'School profile, academic session, and data backup' },
}

export function Header({ activePage, onOpenMobile, onNavigate }) {
  const { role, setRole } = useSchool()
  const info = PAGE_TITLES[activePage] || PAGE_TITLES.dashboard

  function handleRoleChange(nextRole) {
    setRole(nextRole)
    if (nextRole === 'Parent' && ['students', 'staff', 'settings'].includes(activePage)) {
      onNavigate('dashboard')
    }
    if (nextRole === 'Teacher' && ['staff', 'fees', 'settings'].includes(activePage)) {
      onNavigate('dashboard')
    }
  }

  return (
    <header className="sticky top-0 z-10 bg-white/90 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-3.5 no-print">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onOpenMobile}
            className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 cursor-pointer"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight truncate">
              {info.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 truncate hidden sm:block">
              {info.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1.5 bg-slate-100 border border-slate-200 rounded-xl p-1">
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-600 ml-1.5 hidden sm:block" />
            {['Admin', 'Teacher', 'Parent'].map((r) => (
              <button
                key={r}
                onClick={() => handleRoleChange(r)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  role === r
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  )
}
