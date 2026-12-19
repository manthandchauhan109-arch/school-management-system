import { useMemo, useState } from 'react'
import { Plus, FileText, Printer, Edit3, Award } from 'lucide-react'
import { useSchool } from '../context/SchoolContext'
import { CLASSES, SUBJECTS } from '../data/seedData'
import { Badge, statusVariant } from '../components/ui/Badge'
import { Modal } from '../components/ui/Modal'
import { calculateGrade, formatDate, getTodayISO } from '../utils/helpers'

export function Exams() {
  const { data, addExam, saveMarks, role } = useSchool()
  const [selectedExamId, setSelectedExamId] = useState(data.exams[0]?.id || '')
  const [classFilter, setClassFilter] = useState('All')
  const [examModal, setExamModal] = useState(false)
  const [marksStudent, setMarksStudent] = useState(null)
  const [marksDraft, setMarksDraft] = useState({})
  const [marksheetStudent, setMarksheetStudent] = useState(null)
  const [newExam, setNewExam] = useState({
    title: '',
    className: 'All Classes',
    startDate: getTodayISO(),
    endDate: getTodayISO(),
    maxMarks: 100,
    status: 'Scheduled',
  })

  const activeExam = data.exams.find((e) => e.id === selectedExamId) || data.exams[0]
  const examMarks = data.marks[activeExam?.id] || {}
  const canEdit = role === 'Admin' || role === 'Teacher'

  const rankedRows = useMemo(() => {
    const filtered = data.students.filter((s) => classFilter === 'All' || s.className === classFilter)
    const rows = filtered.map((student) => {
      const subjScores = examMarks[student.id] || {}
      const total = SUBJECTS.reduce((sum, subj) => sum + (Number(subjScores[subj]) || 0), 0)
      const maxTotal = SUBJECTS.length * (Number(activeExam?.maxMarks) || 100)
      const pct = maxTotal ? Math.round((total / maxTotal) * 1000) / 10 : 0
      const hasMarks = Object.keys(subjScores).length > 0
      return {
        student,
        subjScores,
        total,
        maxTotal,
        pct,
        hasMarks,
        gradeInfo: calculateGrade(pct),
      }
    })
    rows.sort((a, b) => b.total - a.total)
    return rows.map((row, idx) => ({ ...row, rank: row.hasMarks ? idx + 1 : '—' }))
  }, [data.students, classFilter, examMarks, activeExam])

  function openMarksEditor(row) {
    setMarksStudent(row.student)
    const init = {}
    SUBJECTS.forEach((subj) => {
      init[subj] = row.subjScores[subj] ?? ''
    })
    setMarksDraft(init)
  }

  function handleSaveMarks(e) {
    e.preventDefault()
    if (!activeExam || !marksStudent) return
    const cleaned = {}
    SUBJECTS.forEach((subj) => {
      cleaned[subj] = Math.min(activeExam.maxMarks, Math.max(0, Number(marksDraft[subj]) || 0))
    })
    saveMarks(activeExam.id, marksStudent.id, cleaned)
    setMarksStudent(null)
  }

  function handleCreateExam(e) {
    e.preventDefault()
    if (!newExam.title.trim()) return
    addExam({ ...newExam, maxMarks: Number(newExam.maxMarks) || 100 })
    setNewExam({ ...newExam, title: '' })
    setExamModal(false)
  }

  return (
    <div className="space-y-5">
      {/* Exam Cards */}
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-slate-800">Examinations</h3>
        {canEdit && (
          <button
            onClick={() => setExamModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Schedule Exam
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {data.exams.map((ex) => {
          const selected = activeExam?.id === ex.id
          return (
            <button
              key={ex.id}
              onClick={() => setSelectedExamId(ex.id)}
              className={`text-left p-5 rounded-2xl border transition-all cursor-pointer ${
                selected
                  ? 'bg-indigo-50/60 border-indigo-500 ring-2 ring-indigo-500/20'
                  : 'bg-white border-slate-200 hover:border-indigo-300'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="font-semibold text-slate-900">{ex.title}</p>
                <Badge variant={statusVariant(ex.status)}>{ex.status}</Badge>
              </div>
              <p className="text-xs text-slate-500 mt-2">{ex.className} • Max {ex.maxMarks} / subject</p>
              <p className="text-xs text-slate-600 mt-1 tabular-nums">
                {formatDate(ex.startDate)} – {formatDate(ex.endDate)}
              </p>
            </button>
          )
        })}
      </div>

      {/* Results Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <Award className="w-4 h-4 text-indigo-600" /> Result Sheet: {activeExam?.title}
            </h3>
            <p className="text-xs text-slate-500">Auto-calculated total, percentage, grade, and rank</p>
          </div>
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-sm"
          >
            <option value="All">All Classes</option>
            {CLASSES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-100">
              <tr>
                <th className="px-4 py-3 font-semibold">Rank</th>
                <th className="px-4 py-3 font-semibold">Student</th>
                <th className="px-4 py-3 font-semibold">Class</th>
                <th className="px-4 py-3 font-semibold">Total</th>
                <th className="px-4 py-3 font-semibold">Percent</th>
                <th className="px-4 py-3 font-semibold">Grade</th>
                <th className="px-5 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rankedRows.map((row) => (
                <tr key={row.student.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-bold text-slate-700 tabular-nums">
                    {row.rank === 1 ? '🥇 1' : row.rank === 2 ? '🥈 2' : row.rank === 3 ? '🥉 3' : row.rank}
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-900">{row.student.name}</td>
                  <td className="px-4 py-3 text-slate-600">{row.student.className}</td>
                  <td className="px-4 py-3 tabular-nums font-medium">
                    {row.hasMarks ? `${row.total} / ${row.maxTotal}` : '—'}
                  </td>
                  <td className="px-4 py-3 tabular-nums font-semibold">
                    {row.hasMarks ? `${row.pct}%` : '—'}
                  </td>
                  <td className="px-4 py-3">
                    {row.hasMarks ? (
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold border ${row.gradeInfo.color}`}>
                        {row.gradeInfo.grade}
                      </span>
                    ) : (
                      <Badge variant="slate">Pending</Badge>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      {canEdit && (
                        <button
                          onClick={() => openMarksEditor(row)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" /> Marks
                        </button>
                      )}
                      {row.hasMarks && (
                        <button
                          onClick={() => setMarksheetStudent(row)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" /> Report
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Marks Entry Modal */}
      <Modal
        open={!!marksStudent}
        onClose={() => setMarksStudent(null)}
        title={`Enter Marks — ${marksStudent?.name || ''}`}
        subtitle={`${activeExam?.title} (Max ${activeExam?.maxMarks} per subject)`}
        size="sm"
      >
        <form onSubmit={handleSaveMarks} className="space-y-3">
          {SUBJECTS.map((subj) => (
            <label key={subj} className="flex items-center justify-between gap-4">
              <span className="text-sm font-medium text-slate-700">{subj}</span>
              <input
                type="number"
                min="0"
                max={activeExam?.maxMarks || 100}
                value={marksDraft[subj] ?? ''}
                onChange={(e) => setMarksDraft({ ...marksDraft, [subj]: e.target.value })}
                className="w-24 px-3 py-1.5 rounded-xl border border-slate-200 text-sm text-right tabular-nums"
              />
            </label>
          ))}
          <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
            <button type="button" onClick={() => setMarksStudent(null)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer">
              Save Marks
            </button>
          </div>
        </form>
      </Modal>

      {/* Printable Digital Marksheet */}
      <Modal
        open={!!marksheetStudent}
        onClose={() => setMarksheetStudent(null)}
        title="Digital Report Card"
        subtitle="Official exam marksheet preview"
        size="md"
      >
        {marksheetStudent && (
          <div className="space-y-4">
            <div className="print-area border-2 border-slate-800 rounded-xl p-6 bg-white">
              <div className="text-center border-b-2 border-slate-200 pb-4">
                <h2 className="text-xl font-extrabold text-slate-900 uppercase tracking-wide">
                  {data.school.name}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">{data.school.address}</p>
                <p className="text-sm font-bold text-indigo-700 mt-2 uppercase">{activeExam?.title}</p>
              </div>
              <div className="grid grid-cols-2 gap-y-2 text-xs py-4 border-b border-slate-200">
                <div><span className="text-slate-500">Student Name:</span> <strong className="text-slate-900">{marksheetStudent.student.name}</strong></div>
                <div><span className="text-slate-500">Admission No:</span> <strong className="tabular-nums">{marksheetStudent.student.admissionNo}</strong></div>
                <div><span className="text-slate-500">Class / Roll:</span> <strong>{marksheetStudent.student.className} / #{marksheetStudent.student.rollNo}</strong></div>
                <div><span className="text-slate-500">Class Rank:</span> <strong>#{marksheetStudent.rank}</strong></div>
              </div>
              <table className="w-full text-sm mt-4 border border-slate-200">
                <thead className="bg-slate-100 text-xs uppercase text-slate-600">
                  <tr>
                    <th className="px-3 py-2 text-left border-b border-slate-200">Subject</th>
                    <th className="px-3 py-2 text-right border-b border-slate-200">Max</th>
                    <th className="px-3 py-2 text-right border-b border-slate-200">Obtained</th>
                    <th className="px-3 py-2 text-center border-b border-slate-200">Grade</th>
                  </tr>
                </thead>
                <tbody>
                  {SUBJECTS.map((subj) => {
                    const score = Number(marksheetStudent.subjScores[subj]) || 0
                    const g = calculateGrade((score / (activeExam?.maxMarks || 100)) * 100)
                    return (
                      <tr key={subj} className="border-b border-slate-100">
                        <td className="px-3 py-2 font-medium">{subj}</td>
                        <td className="px-3 py-2 text-right tabular-nums text-slate-500">{activeExam?.maxMarks}</td>
                        <td className="px-3 py-2 text-right tabular-nums font-semibold">{score}</td>
                        <td className="px-3 py-2 text-center font-bold">{g.grade}</td>
                      </tr>
                    )
                  })}
                  <tr className="bg-slate-50 font-bold">
                    <td className="px-3 py-2.5">Grand Total</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{marksheetStudent.maxTotal}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{marksheetStudent.total}</td>
                    <td className="px-3 py-2.5 text-center text-indigo-700">{marksheetStudent.gradeInfo.grade}</td>
                  </tr>
                </tbody>
              </table>
              <div className="flex items-center justify-between mt-5 pt-4 border-t border-slate-200 text-xs">
                <div>
                  <p className="font-bold text-slate-900">Percentage: {marksheetStudent.pct}%</p>
                  <p className="text-slate-500">Remark: {marksheetStudent.gradeInfo.remark}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-slate-800">{data.school.principal}</p>
                  <p className="text-slate-500">Principal Signature</p>
                </div>
              </div>
            </div>
            <div className="flex justify-end no-print">
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer"
              >
                <Printer className="w-4 h-4" /> Print Report Card
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Schedule Exam Modal */}
      <Modal open={examModal} onClose={() => setExamModal(false)} title="Schedule New Examination" size="sm">
        <form onSubmit={handleCreateExam} className="space-y-4">
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">Exam Title *</span>
            <input
              required
              value={newExam.title}
              onChange={(e) => setNewExam({ ...newExam, title: e.target.value })}
              placeholder="e.g., Unit Test 2 — 2026"
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Start Date</span>
              <input
                type="date"
                value={newExam.startDate}
                onChange={(e) => setNewExam({ ...newExam, startDate: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">End Date</span>
              <input
                type="date"
                value={newExam.endDate}
                onChange={(e) => setNewExam({ ...newExam, endDate: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Max Marks / Subject</span>
              <input
                type="number"
                value={newExam.maxMarks}
                onChange={(e) => setNewExam({ ...newExam, maxMarks: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Status</span>
              <select
                value={newExam.status}
                onChange={(e) => setNewExam({ ...newExam, status: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              >
                <option>Scheduled</option>
                <option>Upcoming</option>
                <option>Published</option>
              </select>
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button type="button" onClick={() => setExamModal(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer">
              Save Exam
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
