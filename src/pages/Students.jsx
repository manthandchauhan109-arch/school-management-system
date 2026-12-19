import { useMemo, useState } from 'react'
import {
  Plus,
  Search,
  Download,
  Edit2,
  Trash2,
  IdCard,
  Printer,
  Phone,
  Bus,
} from 'lucide-react'
import { useSchool } from '../context/SchoolContext'
import { CLASSES, MAX_STUDENTS } from '../data/seedData'
import { Badge, statusVariant } from '../components/ui/Badge'
import { Modal } from '../components/ui/Modal'
import { exportToCSV, formatDate, getInitials, getTodayISO } from '../utils/helpers'

const EMPTY_STUDENT = {
  name: '',
  className: 'Std 10-A',
  rollNo: '',
  gender: 'Male',
  dob: '2012-05-15',
  bloodGroup: 'B+',
  guardianName: '',
  phone: '',
  email: '',
  address: '',
  admissionDate: getTodayISO(),
  busRoute: 'Self / Walk',
  status: 'Active',
}

export function Students() {
  const { data, addStudent, updateStudent, deleteStudent, role } = useSchool()
  const [search, setSearch] = useState('')
  const [classFilter, setClassFilter] = useState('All')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_STUDENT)
  const [idCardStudent, setIdCardStudent] = useState(null)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return data.students.filter((s) => {
      const matchClass = classFilter === 'All' || s.className === classFilter
      const matchSearch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.admissionNo.toLowerCase().includes(q) ||
        s.guardianName.toLowerCase().includes(q) ||
        s.phone.toLowerCase().includes(q)
      return matchClass && matchSearch
    })
  }, [data.students, search, classFilter])

  const isAtLimit = data.students.length >= MAX_STUDENTS
  const seatsLeft = Math.max(0, MAX_STUDENTS - data.students.length)

  function openAdd() {
    if (isAtLimit) return
    setEditing(null)
    setForm({ ...EMPTY_STUDENT, rollNo: data.students.length + 1 })
    setModalOpen(true)
  }

  function openEdit(student) {
    setEditing(student)
    setForm(student)
    setModalOpen(true)
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.name.trim()) return
    const payload = { ...form, rollNo: Number(form.rollNo) || 1 }
    if (editing) {
      updateStudent(editing.id, payload)
      setModalOpen(false)
    } else {
      const added = addStudent(payload)
      if (added) setModalOpen(false)
    }
  }

  function handleExport() {
    exportToCSV(
      'students-list.csv',
      filtered.map((s) => ({
        AdmissionNo: s.admissionNo,
        Name: s.name,
        Class: s.className,
        RollNo: s.rollNo,
        Gender: s.gender,
        Guardian: s.guardianName,
        Phone: s.phone,
        BusRoute: s.busRoute,
        Status: s.status,
      }))
    )
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row gap-2.5 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student, admission no, parent, or phone..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
            />
          </div>
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
          >
            <option value="All">All Classes</option>
            {CLASSES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 cursor-pointer"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
          {role === 'Admin' && (
            <button
              onClick={openAdd}
              disabled={isAtLimit}
              title={isAtLimit ? `Maximum capacity of ${MAX_STUDENTS} students reached` : `Add new student (${seatsLeft} seats left)`}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold shadow-xs transition-colors ${
                isAtLimit
                  ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer'
              }`}
            >
              <Plus className="w-4 h-4" /> {isAtLimit ? `Limit Full (${MAX_STUDENTS}/${MAX_STUDENTS})` : 'Add Student'}
            </button>
          )}
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-slate-800">
            Student Directory{' '}
            <span className="text-slate-400 font-normal">({filtered.length} shown)</span>
          </p>
          <div className="flex items-center gap-2.5">
            <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden hidden sm:block">
              <div
                className={`h-full rounded-full transition-all ${isAtLimit ? 'bg-rose-500' : seatsLeft <= 10 ? 'bg-amber-500' : 'bg-indigo-600'}`}
                style={{ width: `${Math.min(100, (data.students.length / MAX_STUDENTS) * 100)}%` }}
              />
            </div>
            <Badge variant={isAtLimit ? 'rose' : seatsLeft <= 10 ? 'amber' : 'indigo'}>
              {data.students.length} / {MAX_STUDENTS} Max Students
            </Badge>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-100">
              <tr>
                <th className="px-5 py-3 font-semibold">Student</th>
                <th className="px-4 py-3 font-semibold">Class & Roll</th>
                <th className="px-4 py-3 font-semibold">Guardian Contact</th>
                <th className="px-4 py-3 font-semibold">Transport</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center shrink-0">
                        {getInitials(s.name)}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">{s.name}</p>
                        <p className="text-xs text-slate-500 tabular-nums">{s.admissionNo}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-slate-800">{s.className}</p>
                    <p className="text-xs text-slate-500 tabular-nums">Roll #{s.rollNo}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-slate-800">{s.guardianName}</p>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5 tabular-nums">
                      <Phone className="w-3 h-3" /> {s.phone}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <Bus className="w-3.5 h-3.5 text-slate-400" /> {s.busRoute}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge variant={statusVariant(s.status)}>{s.status}</Badge>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => setIdCardStudent(s)}
                        title="View ID Card"
                        className="p-2 rounded-lg text-slate-500 hover:text-indigo-700 hover:bg-indigo-50 cursor-pointer"
                      >
                        <IdCard className="w-4 h-4" />
                      </button>
                      {role === 'Admin' && (
                        <>
                          <button
                            onClick={() => openEdit(s)}
                            title="Edit student"
                            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm(`Remove ${s.name} from the student directory?`)) {
                                deleteStudent(s.id)
                              }
                            }}
                            title="Delete student"
                            className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {!filtered.length && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-500 text-sm">
                    No students match your search filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Student Record' : 'New Student Admission'}
        subtitle="Fill in personal, class, and guardian details"
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Full Name *</span>
              <input
                required
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Class / Section</span>
              <select
                value={form.className}
                onChange={(e) => setForm({ ...form, className: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              >
                {CLASSES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Roll Number</span>
              <input
                type="number"
                min="1"
                value={form.rollNo}
                onChange={(e) => setForm({ ...form, rollNo: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Gender</span>
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              >
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Date of Birth</span>
              <input
                type="date"
                value={form.dob}
                onChange={(e) => setForm({ ...form, dob: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Blood Group</span>
              <select
                value={form.bloodGroup}
                onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              >
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Parent / Guardian Name *</span>
              <input
                required
                type="text"
                value={form.guardianName}
                onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Phone Number *</span>
              <input
                required
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="98250 XXXXX"
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Bus Route</span>
              <select
                value={form.busRoute}
                onChange={(e) => setForm({ ...form, busRoute: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              >
                <option>Self / Walk</option>
                {data.routes.map((r) => (
                  <option key={r.id} value={r.name}>{r.name}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Status</span>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              >
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </label>
          </div>
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">Address</span>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
          </label>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer"
            >
              {editing ? 'Save Changes' : 'Admit Student'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Printable Student ID Card */}
      <Modal
        open={!!idCardStudent}
        onClose={() => setIdCardStudent(null)}
        title="Student Identity Card"
        subtitle="Print-ready school ID card preview"
        size="sm"
      >
        {idCardStudent && (
          <div className="space-y-4">
            <div className="print-area rounded-2xl border-2 border-indigo-700 overflow-hidden bg-white shadow-md">
              <div className="bg-indigo-700 text-white px-5 py-4 text-center">
                <p className="text-xs uppercase tracking-widest text-indigo-200 font-semibold">
                  Student ID Card • {data.school.academicYear}
                </p>
                <h4 className="text-lg font-bold mt-0.5">{data.school.name}</h4>
              </div>
              <div className="p-5 flex flex-col items-center text-center">
                <div className="w-20 h-20 rounded-2xl bg-indigo-100 text-indigo-700 text-2xl font-extrabold flex items-center justify-center border-2 border-indigo-200">
                  {getInitials(idCardStudent.name)}
                </div>
                <h3 className="text-xl font-bold text-slate-900 mt-3">{idCardStudent.name}</h3>
                <p className="text-xs font-semibold text-indigo-600 mt-0.5 tabular-nums">
                  {idCardStudent.admissionNo}
                </p>
                <div className="w-full mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-y-2.5 text-left text-xs">
                  <span className="text-slate-500">Class / Roll</span>
                  <span className="font-semibold text-slate-800">{idCardStudent.className} (#{idCardStudent.rollNo})</span>
                  <span className="text-slate-500">Date of Birth</span>
                  <span className="font-semibold text-slate-800">{formatDate(idCardStudent.dob)}</span>
                  <span className="text-slate-500">Blood Group</span>
                  <span className="font-semibold text-rose-600">{idCardStudent.bloodGroup}</span>
                  <span className="text-slate-500">Guardian</span>
                  <span className="font-semibold text-slate-800">{idCardStudent.guardianName}</span>
                  <span className="text-slate-500">Contact</span>
                  <span className="font-semibold text-slate-800 tabular-nums">{idCardStudent.phone}</span>
                  <span className="text-slate-500">Bus Route</span>
                  <span className="font-semibold text-slate-800">{idCardStudent.busRoute}</span>
                </div>
              </div>
              <div className="bg-slate-50 px-5 py-2.5 text-center border-t border-slate-100">
                <p className="text-[11px] text-slate-500">{data.school.phone} • {data.school.email}</p>
              </div>
            </div>
            <div className="flex justify-end gap-2 no-print">
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer"
              >
                <Printer className="w-4 h-4" /> Print ID Card
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
