import { useState } from 'react'
import { Plus, Edit2, Trash2, Phone, Mail, Wallet, Users, UserCheck } from 'lucide-react'
import { useSchool } from '../context/SchoolContext'
import { CLASSES, SUBJECTS } from '../data/seedData'
import { Badge, statusVariant } from '../components/ui/Badge'
import { Modal } from '../components/ui/Modal'
import { StatCard } from '../components/ui/StatCard'
import { formatCurrency, getInitials, getTodayISO } from '../utils/helpers'

const EMPTY_STAFF = {
  name: '',
  role: 'Teacher',
  department: 'Mathematics',
  classAssigned: 'Std 10-A',
  phone: '',
  email: '',
  salary: 38000,
  joiningDate: getTodayISO(),
  qualification: '',
  status: 'Present',
}

export function Staff() {
  const { data, addStaff, updateStaff, deleteStaff } = useSchool()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_STAFF)

  const totalPayroll = data.staff.reduce((sum, s) => sum + Number(s.salary || 0), 0)
  const presentCount = data.staff.filter((s) => s.status === 'Present').length

  function openAdd() {
    setEditing(null)
    setForm(EMPTY_STAFF)
    setModalOpen(true)
  }

  function openEdit(member) {
    setEditing(member)
    setForm(member)
    setModalOpen(true)
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.name.trim()) return
    const payload = { ...form, salary: Number(form.salary) || 0 }
    if (editing) {
      updateStaff(editing.id, payload)
    } else {
      addStaff(payload)
    }
    setModalOpen(false)
  }

  function toggleStatus(member) {
    const next = member.status === 'Present' ? 'On Leave' : 'Present'
    updateStaff(member.id, { status: next })
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Total Faculty & Staff" value={data.staff.length} icon={Users} accent="indigo" />
        <StatCard label="Present Today" value={`${presentCount} / ${data.staff.length}`} icon={UserCheck} accent="emerald" />
        <StatCard label="Monthly Payroll" value={formatCurrency(totalPayroll)} subtext="Total base salaries" icon={Wallet} accent="amber" />
      </div>

      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-slate-800">Faculty & Administration Directory</h3>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Staff Member
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {data.staff.map((m) => (
          <div key={m.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-slate-900 text-white font-bold text-sm flex items-center justify-center shrink-0">
                  {getInitials(m.name)}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900 truncate">{m.name}</p>
                  <p className="text-xs text-slate-500 truncate">{m.role} • {m.department}</p>
                </div>
              </div>
              <button onClick={() => toggleStatus(m)} title="Toggle attendance status" className="cursor-pointer">
                <Badge variant={statusVariant(m.status)}>{m.status}</Badge>
              </button>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span className="text-slate-400">Employee ID</span>
                <span className="font-medium tabular-nums">{m.employeeId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Qualification</span>
                <span className="font-medium">{m.qualification || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Assigned Class</span>
                <span className="font-medium">{m.classAssigned}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Monthly Salary</span>
                <span className="font-semibold text-slate-900 tabular-nums">{formatCurrency(m.salary)}</span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <div className="space-y-1 min-w-0">
                <p className="flex items-center gap-1.5 tabular-nums"><Phone className="w-3 h-3" /> {m.phone}</p>
                <p className="flex items-center gap-1.5 truncate"><Mail className="w-3 h-3" /> {m.email}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => openEdit(m)}
                  className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    if (window.confirm(`Remove ${m.name}?`)) deleteStaff(m.id)
                  }}
                  className="p-2 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Staff Member' : 'Add Faculty / Staff'}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Full Name *</span>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Role / Designation</span>
              <input
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Department</span>
              <select
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              >
                {[...SUBJECTS, 'Administration', 'Library', 'Sports'].map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Assigned Class</span>
              <select
                value={form.classAssigned}
                onChange={(e) => setForm({ ...form, classAssigned: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              >
                {[...CLASSES, 'All Secondary', 'Office'].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Monthly Salary (₹)</span>
              <input
                type="number"
                value={form.salary}
                onChange={(e) => setForm({ ...form, salary: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Qualification</span>
              <input
                value={form.qualification}
                onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                placeholder="M.Sc, B.Ed"
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Phone *</span>
              <input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Email</span>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer"
            >
              {editing ? 'Update Staff' : 'Add Staff'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
