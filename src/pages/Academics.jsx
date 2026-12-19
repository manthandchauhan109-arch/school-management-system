import { useState } from 'react'
import { Plus, Trash2, CheckCircle2, Circle, Clock, BookOpen } from 'lucide-react'
import { useSchool } from '../context/SchoolContext'
import { CLASSES, SUBJECTS } from '../data/seedData'
import { Badge, statusVariant } from '../components/ui/Badge'
import { Modal } from '../components/ui/Modal'
import { formatDate, getTodayISO } from '../utils/helpers'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const PERIODS = [
  '08:00 – 08:45',
  '08:45 – 09:30',
  '09:30 – 10:15',
  '10:35 – 11:20',
  '11:20 – 12:05',
  '12:05 – 12:50',
]

const SUBJECT_STYLES = {
  Mathematics: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Science: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  English: 'bg-sky-50 text-sky-700 border-sky-200',
  Gujarati: 'bg-amber-50 text-amber-700 border-amber-200',
  'Social Studies': 'bg-purple-50 text-purple-700 border-purple-200',
}

export function Academics() {
  const { data, addHomework, toggleHomeworkStatus, deleteHomework, role } = useSchool()
  const [selectedClass, setSelectedClass] = useState('Std 10-A')
  const [tab, setTab] = useState('timetable')
  const [hwModal, setHwModal] = useState(false)
  const [form, setForm] = useState({
    className: 'Std 10-A',
    subject: 'Mathematics',
    title: '',
    dueDate: getTodayISO(),
    teacher: data.staff[0]?.name || 'Priya Sharma',
  })

  const schedule = data.timetable[selectedClass] || {}
  const canEdit = role === 'Admin' || role === 'Teacher'

  function handleAddHomework(e) {
    e.preventDefault()
    if (!form.title.trim()) return
    addHomework(form)
    setForm({ ...form, title: '' })
    setHwModal(false)
  }

  return (
    <div className="space-y-5">
      {/* Sub-navigation tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex bg-slate-100 border border-slate-200 rounded-xl p-1 w-fit">
          <button
            onClick={() => setTab('timetable')}
            className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
              tab === 'timetable' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
            }`}
          >
            Weekly Timetable
          </button>
          <button
            onClick={() => setTab('homework')}
            className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
              tab === 'homework' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
            }`}
          >
            Homework & Assignments ({data.homework.length})
          </button>
        </div>

        {tab === 'timetable' ? (
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700"
          >
            {CLASSES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        ) : (
          canEdit && (
            <button
              onClick={() => setHwModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer w-fit"
            >
              <Plus className="w-4 h-4" /> Assign Homework
            </button>
          )
        )}
      </div>

      {tab === 'timetable' ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-600" /> {selectedClass} — Class Schedule
            </h3>
            <span className="text-xs text-slate-500">Short Recess: 10:15 – 10:35 AM</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left min-w-[760px]">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-100">
                <tr>
                  <th className="px-4 py-3 font-semibold w-28">Day</th>
                  {PERIODS.map((time, idx) => (
                    <th key={time} className="px-3 py-3 font-semibold text-center">
                      <div>Period {idx + 1}</div>
                      <div className="text-[10px] font-normal text-slate-400 tabular-nums mt-0.5">{time}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {DAYS.map((day) => (
                  <tr key={day} className="hover:bg-slate-50/50">
                    <td className="px-4 py-3 font-semibold text-slate-800">{day}</td>
                    {(schedule[day] || []).map((subj, i) => (
                      <td key={i} className="px-2 py-2.5 text-center">
                        {subj && subj !== '—' ? (
                          <div
                            className={`px-2.5 py-2 rounded-xl border text-xs font-semibold ${
                              SUBJECT_STYLES[subj] || 'bg-slate-50 text-slate-700 border-slate-200'
                            }`}
                          >
                            {subj}
                          </div>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.homework.map((hw) => {
            const done = hw.status === 'Completed'
            return (
              <div
                key={hw.id}
                className={`bg-white rounded-2xl border border-slate-200 p-5 shadow-xs transition-opacity ${
                  done ? 'opacity-75' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <button
                      onClick={() => toggleHomeworkStatus(hw.id)}
                      className="mt-0.5 text-indigo-600 hover:text-indigo-800 cursor-pointer shrink-0"
                      title="Toggle status"
                    >
                      {done ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <Circle className="w-5 h-5" />}
                    </button>
                    <div className="min-w-0">
                      <p className={`font-semibold text-slate-900 ${done ? 'line-through text-slate-500' : ''}`}>
                        {hw.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <Badge variant="indigo">{hw.className}</Badge>
                        <Badge variant="slate">{hw.subject}</Badge>
                        <Badge variant={statusVariant(hw.status)}>{hw.status}</Badge>
                      </div>
                    </div>
                  </div>
                  {canEdit && (
                    <button
                      onClick={() => deleteHomework(hw.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span className="flex items-center gap-1"><BookOpen className="w-3.5 h-3.5" /> {hw.teacher}</span>
                  <span>Due: <strong className="text-slate-700">{formatDate(hw.dueDate)}</strong></span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Modal open={hwModal} onClose={() => setHwModal(false)} title="Assign Homework" size="md">
        <form onSubmit={handleAddHomework} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Class</span>
              <select
                value={form.className}
                onChange={(e) => setForm({ ...form, className: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              >
                {CLASSES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Subject</span>
              <select
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              >
                {SUBJECTS.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          </div>
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">Assignment Title *</span>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Chapter 5 Practice Problems"
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Due Date</span>
              <input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Teacher</span>
              <input
                value={form.teacher}
                onChange={(e) => setForm({ ...form, teacher: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button type="button" onClick={() => setHwModal(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer">
              Publish Homework
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
