import {
  Users,
  UserCheck,
  CalendarCheck,
  Wallet,
  ArrowRight,
  Plus,
  Bell,
  Calendar,
  BookOpen,
} from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import { useSchool } from '../context/SchoolContext'
import { MAX_STUDENTS } from '../data/seedData'
import { StatCard } from '../components/ui/StatCard'
import { Badge, statusVariant } from '../components/ui/Badge'
import { formatCurrency, formatDate, getTodayISO } from '../utils/helpers'

export function Dashboard({ onNavigate }) {
  const { data, role } = useSchool()
  const today = getTodayISO()

  const totalStudents = data.students.length
  const totalStaff = data.staff.length
  const presentStaff = data.staff.filter((s) => s.status === 'Present').length

  const todayAtt = data.attendance[today] || {}
  const attValues = Object.values(todayAtt)
  const presentToday = attValues.filter((v) => v === 'Present' || v === 'Late').length
  const attendancePct = totalStudents ? Math.round((presentToday / totalStudents) * 100) : 0

  const totalFeeBilled = data.fees.reduce((sum, f) => sum + Number(f.totalAmount || 0), 0)
  const totalFeeCollected = data.fees.reduce((sum, f) => sum + Number(f.paidAmount || 0), 0)
  const totalFeePending = Math.max(0, totalFeeBilled - totalFeeCollected)

  // Class-wise enrollment chart data
  const classCounts = data.students.reduce((acc, s) => {
    acc[s.className] = (acc[s.className] || 0) + 1
    return acc
  }, {})
  const enrollmentData = Object.entries(classCounts).map(([name, students]) => ({ name, students }))

  // Recent 5 days attendance trend
  const attendanceTrend = Object.keys(data.attendance)
    .sort()
    .slice(-5)
    .map((dateStr) => {
      const rec = data.attendance[dateStr] || {}
      const vals = Object.values(rec)
      const present = vals.filter((v) => v === 'Present' || v === 'Late').length
      const absent = vals.filter((v) => v === 'Absent').length
      return {
        date: formatDate(dateStr).slice(0, 6),
        Present: present,
        Absent: absent,
      }
    })

  // Fee status pie data
  const feePie = [
    { name: 'Collected', value: totalFeeCollected, color: '#059669' },
    { name: 'Pending', value: totalFeePending, color: '#f59e0b' },
  ]

  const upcomingEvents = data.events.slice(0, 4)
  const recentNotices = data.notices.slice(0, 3)

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-indigo-700 via-indigo-600 to-slate-900 rounded-2xl p-6 text-white shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-200">
              {role} Portal • Academic Year {data.school.academicYear}
            </p>
            <h2 className="text-2xl font-bold mt-1">{data.school.name}</h2>
            <p className="text-sm text-indigo-100 mt-1">{data.school.tagline}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {role === 'Admin' && (
              <button
                onClick={() => onNavigate('students')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-indigo-700 text-xs font-semibold hover:bg-indigo-50 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Student
              </button>
            )}
            <button
              onClick={() => onNavigate('attendance')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-500/40 text-white border border-white/20 text-xs font-semibold hover:bg-indigo-500/60 transition-colors cursor-pointer"
            >
              <CalendarCheck className="w-3.5 h-3.5" /> {role === 'Parent' ? 'View Attendance' : 'Mark Attendance'}
            </button>
            <button
              onClick={() => onNavigate('exams')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-500/40 text-white border border-white/20 text-xs font-semibold hover:bg-indigo-500/60 transition-colors cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" /> Results
            </button>
          </div>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Total Students"
          value={`${totalStudents} / ${MAX_STUDENTS}`}
          subtext={`${Math.max(0, MAX_STUDENTS - totalStudents)} seats left • ${Object.keys(classCounts).length} classes`}
          icon={Users}
          accent="indigo"
          onClick={role !== 'Parent' ? () => onNavigate('students') : undefined}
        />
        <StatCard
          label="Teachers & Staff"
          value={`${presentStaff} / ${totalStaff}`}
          subtext="Present on campus today"
          icon={UserCheck}
          accent="sky"
          onClick={role === 'Admin' ? () => onNavigate('staff') : undefined}
        />
        <StatCard
          label="Today's Attendance"
          value={`${attendancePct}%`}
          subtext={`${presentToday} of ${totalStudents} students marked present`}
          icon={CalendarCheck}
          accent="emerald"
          onClick={() => onNavigate('attendance')}
        />
        <StatCard
          label="Fees Collected"
          value={formatCurrency(totalFeeCollected)}
          subtext={`${formatCurrency(totalFeePending)} pending dues`}
          icon={Wallet}
          accent="amber"
          onClick={role !== 'Teacher' ? () => onNavigate('fees') : undefined}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Attendance Trend</h3>
              <p className="text-xs text-slate-500">Present vs absent students over recent school days</p>
            </div>
            <button
              onClick={() => onNavigate('attendance')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 inline-flex items-center gap-1 cursor-pointer"
            >
              View Sheet <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attendanceTrend} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 4px 12px rgba(15,23,42,0.08)',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="Present" fill="#4f46e5" radius={[6, 6, 0, 0]} maxBarSize={36} isAnimationActive={false} />
                <Bar dataKey="Absent" fill="#f43f5e" radius={[6, 6, 0, 0]} maxBarSize={36} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Fee Summary</h3>
              <p className="text-xs text-slate-500">Total billed: {formatCurrency(totalFeeBilled)}</p>
            </div>
          </div>
          <div className="h-52 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={feePie}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={72}
                  paddingAngle={3}
                  isAnimationActive={false}
                >
                  {feePie.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatCurrency(value)}
                  contentStyle={{ borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100">
            <div>
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                Collected
              </div>
              <p className="text-sm font-bold text-slate-900 mt-0.5 tabular-nums">
                {formatCurrency(totalFeeCollected)}
              </p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                Pending
              </div>
              <p className="text-sm font-bold text-slate-900 mt-0.5 tabular-nums">
                {formatCurrency(totalFeePending)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Class Enrollment, Notices, Events */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <h3 className="text-base font-semibold text-slate-900 mb-4">Class Enrollment</h3>
          <div className="space-y-3">
            {enrollmentData.map((row) => {
              const pct = Math.round((row.students / Math.max(1, totalStudents)) * 100)
              return (
                <div key={row.name}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="font-medium text-slate-700">{row.name}</span>
                    <span className="text-slate-500 tabular-nums">{row.students} students</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 rounded-full transition-all"
                      style={{ width: `${Math.max(10, pct)}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <Bell className="w-4 h-4 text-indigo-600" /> Recent Notices
            </h3>
            <button
              onClick={() => onNavigate('notices')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer"
            >
              View All
            </button>
          </div>
          <div className="space-y-3">
            {recentNotices.map((nt) => (
              <div key={nt.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-800 leading-snug">{nt.title}</p>
                  <Badge variant={statusVariant(nt.priority)}>{nt.audience}</Badge>
                </div>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">{nt.content}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-600" /> Upcoming Events
            </h3>
            <button
              onClick={() => onNavigate('notices')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer"
            >
              Calendar
            </button>
          </div>
          <div className="space-y-3">
            {upcomingEvents.map((ev) => (
              <div key={ev.id} className="flex items-center gap-3 p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50">
                <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-700 flex flex-col items-center justify-center shrink-0">
                  <span className="text-[10px] font-bold uppercase leading-none">
                    {formatDate(ev.date).split(' ')[1]}
                  </span>
                  <span className="text-base font-bold leading-tight tabular-nums">
                    {formatDate(ev.date).split(' ')[0]}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-800 leading-snug line-clamp-2">{ev.title}</p>
                  <Badge variant={statusVariant(ev.type)} className="mt-1">{ev.type}</Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
