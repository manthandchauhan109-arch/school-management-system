import { useState } from 'react'
import { Plus, Search, BookOpen, RotateCcw, ArrowUpRight } from 'lucide-react'
import { useSchool } from '../context/SchoolContext'
import { Badge, statusVariant } from '../components/ui/Badge'
import { Modal } from '../components/ui/Modal'
import { calculateDaysLate, formatCurrency, formatDate, getTodayISO } from '../utils/helpers'

export function Library() {
  const { data, addBook, issueBook, returnBook, role } = useSchool()
  const [search, setSearch] = useState('')
  const [addModal, setAddModal] = useState(false)
  const [issueTarget, setIssueTarget] = useState(null)
  const [borrower, setBorrower] = useState(data.students[0]?.name || '')
  const [dueDate, setDueDate] = useState(getTodayISO())
  const [form, setForm] = useState({
    isbn: '',
    title: '',
    author: '',
    category: 'Reference',
    totalCopies: 5,
  })

  const canEdit = role === 'Admin' || role === 'Teacher'
  const filtered = data.books.filter((b) => {
    const q = search.trim().toLowerCase()
    return !q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || b.category.toLowerCase().includes(q)
  })

  function handleAddBook(e) {
    e.preventDefault()
    if (!form.title.trim()) return
    addBook(form)
    setForm({ isbn: '', title: '', author: '', category: 'Reference', totalCopies: 5 })
    setAddModal(false)
  }

  function handleIssue(e) {
    e.preventDefault()
    if (!issueTarget || !borrower) return
    issueBook(issueTarget.id, borrower, dueDate)
    setIssueTarget(null)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search books by title, author, or category..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
          />
        </div>
        {canEdit && (
          <button
            onClick={() => setAddModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer w-fit"
          >
            <Plus className="w-4 h-4" /> Add Book
          </button>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-100">
              <tr>
                <th className="px-5 py-3 font-semibold">Book Details</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Copies</th>
                <th className="px-4 py-3 font-semibold">Issued To / Due</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                {canEdit && <th className="px-5 py-3 font-semibold text-right">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((b) => {
                const daysLate = b.status === 'Issued' ? calculateDaysLate(b.dueDate) : 0
                const fine = daysLate * 10
                return (
                  <tr key={b.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <div className="flex items-start gap-2.5">
                        <BookOpen className="w-4 h-4 text-indigo-600 mt-0.5 shrink-0" />
                        <div>
                          <p className="font-semibold text-slate-900">{b.title}</p>
                          <p className="text-xs text-slate-500">{b.author} • {b.isbn || 'N/A'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5"><Badge variant="slate">{b.category}</Badge></td>
                    <td className="px-4 py-3.5 tabular-nums text-slate-700">{b.totalCopies}</td>
                    <td className="px-4 py-3.5 text-xs">
                      {b.issuedTo ? (
                        <div>
                          <p className="font-semibold text-slate-800">{b.issuedTo}</p>
                          <p className={daysLate > 0 ? 'text-rose-600 font-medium' : 'text-slate-500'}>
                            Due {formatDate(b.dueDate)}
                            {daysLate > 0 && ` (${daysLate}d late • Fine ${formatCurrency(fine)})`}
                          </p>
                        </div>
                      ) : (
                        <span className="text-slate-400">On shelf</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge variant={daysLate > 0 ? 'rose' : statusVariant(b.status)}>
                        {daysLate > 0 ? 'Overdue' : b.status}
                      </Badge>
                    </td>
                    {canEdit && (
                      <td className="px-5 py-3.5 text-right">
                        {b.status === 'Available' ? (
                          <button
                            onClick={() => {
                              setIssueTarget(b)
                              setBorrower(data.students[0]?.name || '')
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 cursor-pointer"
                          >
                            <ArrowUpRight className="w-3.5 h-3.5" /> Issue
                          </button>
                        ) : (
                          <button
                            onClick={() => returnBook(b.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" /> Return
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Book Modal */}
      <Modal open={addModal} onClose={() => setAddModal(false)} title="Add Book to Library" size="sm">
        <form onSubmit={handleAddBook} className="space-y-4">
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">Title *</span>
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">Author *</span>
            <input required value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Category</span>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm">
                <option>Textbook</option>
                <option>Reference</option>
                <option>Science</option>
                <option>Literature</option>
                <option>Biography</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Copies</span>
              <input type="number" min="1" value={form.totalCopies} onChange={(e) => setForm({ ...form, totalCopies: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
            </label>
          </div>
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">ISBN</span>
            <input value={form.isbn} onChange={(e) => setForm({ ...form, isbn: e.target.value })} placeholder="978-..." className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          </label>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button type="button" onClick={() => setAddModal(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm cursor-pointer">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold cursor-pointer">Add Book</button>
          </div>
        </form>
      </Modal>

      {/* Issue Book Modal */}
      <Modal open={!!issueTarget} onClose={() => setIssueTarget(null)} title="Issue Book" subtitle={issueTarget?.title} size="sm">
        <form onSubmit={handleIssue} className="space-y-4">
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">Select Student</span>
            <select value={borrower} onChange={(e) => setBorrower(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm">
              {data.students.map((s) => (
                <option key={s.id} value={s.name}>{s.name} ({s.className})</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">Return Due Date</span>
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          </label>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button type="button" onClick={() => setIssueTarget(null)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm cursor-pointer">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold cursor-pointer">Confirm Issue</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
