import {
  LayoutDashboard,
  Users,
  UserCheck,
  CalendarCheck,
  BookOpen,
  Award,
  Wallet,
  Library,
  Bus,
  Bell,
  Settings,
  GraduationCap,
  X,
} from 'lucide-react'
import { useSchool } from '../../context/SchoolContext'

export const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [{ id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['Admin', 'Teacher', 'Parent'] }],
  },
  {
    label: 'People',
    items: [
      { id: 'students', label: 'Students', icon: Users, roles: ['Admin', 'Teacher'] },
      { id: 'staff', label: 'Teachers & Staff', icon: UserCheck, roles: ['Admin'] },
    ],
  },
  {
    label: 'Academics',
    items: [
      { id: 'attendance', label: 'Attendance', icon: CalendarCheck, roles: ['Admin', 'Teacher', 'Parent'] },
      { id: 'academics', label: 'Timetable & Homework', icon: BookOpen, roles: ['Admin', 'Teacher', 'Parent'] },
      { id: 'exams', label: 'Exams & Results', icon: Award, roles: ['Admin', 'Teacher', 'Parent'] },
    ],
  },
  {
    label: 'Finance & Campus',
    items: [
      { id: 'fees', label: 'Fees & Finance', icon: Wallet, roles: ['Admin', 'Parent'] },
      { id: 'library', label: 'Library', icon: Library, roles: ['Admin', 'Teacher', 'Parent'] },
      { id: 'transport', label: 'Transport', icon: Bus, roles: ['Admin', 'Parent'] },
      { id: 'notices', label: 'Notices & Events', icon: Bell, roles: ['Admin', 'Teacher', 'Parent'] },
    ],
  },
  {
    label: 'System',
    items: [{ id: 'settings', label: 'Settings', icon: Settings, roles: ['Admin'] }],
  },
]

export function Sidebar({ activePage, onNavigate, mobileOpen, onCloseMobile }) {
  const { data, role } = useSchool()

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 lg:z-20 h-screen w-64 shrink-0 bg-slate-900 text-slate-200 flex flex-col transition-transform duration-200 ease-out no-print ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center shrink-0 shadow-sm">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-white text-base leading-tight tracking-tight">VidyaSetu</p>
              <p className="text-[11px] text-slate-400 truncate">{data.school.academicYear}</p>
            </div>
          </div>
          <button
            onClick={onCloseMobile}
            className="lg:hidden p-1 text-slate-400 hover:text-white cursor-pointer"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {NAV_GROUPS.map((group) => {
            const visibleItems = group.items.filter((item) => item.roles.includes(role))
            if (!visibleItems.length) return null
            return (
              <div key={group.label}>
                <p className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                  {group.label}
                </p>
                <div className="space-y-0.5">
                  {visibleItems.map((item) => {
                    const Icon = item.icon
                    const active = activePage === item.id
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          onNavigate(item.id)
                          onCloseMobile()
                        }}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                          active
                            ? 'bg-indigo-600 text-white shadow-sm'
                            : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                        }`}
                      >
                        <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-slate-400'}`} />
                        <span className="truncate">{item.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="bg-slate-800/70 rounded-xl p-3">
            <p className="text-xs font-semibold text-white truncate">{data.school.name}</p>
            <p className="text-[11px] text-slate-400 truncate mt-0.5">{data.school.board}</p>
          </div>
        </div>
      </aside>
    </>
  )
}
