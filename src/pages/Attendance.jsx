import { useEffect, useMemo, useState } from 'react'
import { CheckCheck, Save, Calendar, Users } from 'lucide-react'
import { useSchool } from '../context/SchoolContext'
import { CLASSES } from '../data/seedData'
import { Badge } from '../components/ui/Badge'
import { getInitials, getTodayISO } from '../utils/helpers'

const STATUS_OPTIONS = [
  { key: 'Present', active: 'bg-emerald-600 text-white border-emerald-600' },
  { key: 'Absent', active: 'bg-rose-600 text-white border-rose-600' },
  { key: 'Late', active: 'bg-amber-500 text-white border-amber-500' },
  { key: 'Leave', active: 'bg-sky-600 text-white border-sky-600' },
]

export function Attendance() {
  const { data, saveAttendance, role } = useSchool()
  const [date, setDate] = useState(getTodayISO())
  const [selectedClass, setSelectedClass] = useState('All')
  const [draft, setDraft] = useState({})

  useEffect(() => {
    const existing = data.attendance[date] || {}
    const next = {}
    data.students.forEach((s) => {
      next[s.id] = existing[s.id] || 'Present'
    })
    setDraft(next)
  }, [date, data.attendance, data.students])

  const students = useMemo(() => {
    return data.students.filter((s) => selectedClass === 'All' || s.className === selectedClass)
  }, [data.students, selectedClass])

  const summary = useMemo(() => {
    const counts = { Present: 0, Absent: 0, Late: 0, Leave: 0 }
    students.forEach((s) => {
      const st = draft[s.id] || 'Present'
      counts[st] = (counts[st] || 0) + 1
    })
    return counts
  }, [students, draft])

  function getCumulativePct(studentId) {
    const dates = Object.keys(data.attendance)
    if (!dates.length) return 100
    let attended = 0
    let total = 0
    dates.forEach((d) => {
      const val = data.attendance[d]?.[studentId]
      if (val) {
        total += 1
        if (val === 'Present' || val === 'Late') attended += 1
      }
    })
    return total ? Math.round((attended / total) * 100) : 100
  }

  function markAllPresent() {
    const next = { ...draft }
    students.forEach((s) => {
      next[s.id] = 'Present'
    })
    setDraft(next)
  }

  function handleSave() {
    const subset = {}
    students.forEach((s) => {
      subset[s.id] = draft[s.id] || 'Present'
    })
    saveAttendance(date, subset)
  }

  const canEdit = role === 'Admin' || role === 'Teacher'

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400" />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-slate-400" />
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            >
              <option value="All">All Classes</option>
              {CLASSES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        {canEdit && (
          <div className="flex items-center gap-2">
            <button
              onClick={markAllPresent}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 cursor-pointer"
            >
              <CheckCheck className="w-4 h-4 text-emerald-600" /> Mark All Present
            </button>
            <button
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer"
            >
              <Save className="w-4 h-4" /> Save Attendance
            </button>
          </div>
        )}
      </div>

      {/* Summary Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4">
          <p className="text-xs font-semibold text-emerald-700 uppercase">Present</p>
          <p className="text-2xl font-bold text-emerald-900 mt-1 tabular-nums">{summary.Present}</p>
        </div>
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4">
          <p className="text-xs font-semibold text-rose-700 uppercase">Absent</p>
          <p className="text-2xl font-bold text-rose-900 mt-1 tabular-nums">{summary.Absent}</p>
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
          <p className="text-xs font-semibold text-amber-700 uppercase">Late</p>
          <p className="text-2xl font-bold text-amber-900 mt-1 tabular-nums">{summary.Late}</p>
        </div>
        <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4">
          <p className="text-xs font-semibold text-sky-700 uppercase">On Leave</p>
          <p className="text-2xl font-bold text-sky-900 mt-1 tabular-nums">{summary.Leave}</p>
        </div>
      </div>

      {/* Roll Call Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-100">
              <tr>
                <th className="px-5 py-3 font-semibold">Student</th>
                <th className="px-4 py-3 font-semibold">Class</th>
                <th className="px-4 py-3 font-semibold">Overall %</th>
                <th className="px-5 py-3 font-semibold text-right">Status ({date})</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.map((s) => {
                const current = draft[s.id] || 'Present'
                const pct = getCumulativePct(s.id)
                return (
                  <tr key={s.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center shrink-0">
                          {getInitials(s.name)}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">{s.name}</p>
                          <p className="text-xs text-slate-500 tabular-nums">Roll #{s.rollNo}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{s.className}</td>
                    <td className="px-4 py-3">
                      <Badge variant={pct >= 85 ? 'emerald' : pct >= 70 ? 'amber' : 'rose'}>
                        {pct}%
                      </Badge>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-1.5 flex-wrap">
                        {STATUS_OPTIONS.map((opt) => (
                          <button
                            key={opt.key}
                            disabled={!canEdit}
                            onClick={() => setDraft((prev) => ({ ...prev, [s.id]: opt.key }))}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                              current === opt.key
                                ? opt.active
                                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                            } ${canEdit ? 'cursor-pointer' : 'opacity-70 cursor-default'}`}
                          >
                            {opt.key}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
