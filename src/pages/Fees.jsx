import { useMemo, useState } from 'react'
import {
  Wallet,
  CheckCircle2,
  AlertCircle,
  TrendingDown,
  Plus,
  Receipt,
  Printer,
  CreditCard,
} from 'lucide-react'
import { useSchool } from '../context/SchoolContext'
import { StatCard } from '../components/ui/StatCard'
import { Badge, statusVariant } from '../components/ui/Badge'
import { Modal } from '../components/ui/Modal'
import { formatCurrency, formatDate, getTodayISO } from '../utils/helpers'

export function Fees() {
  const { data, addFeeRecord, recordFeePayment, addExpense, role } = useSchool()
  const [tab, setTab] = useState('fees')
  const [statusFilter, setStatusFilter] = useState('All')
  const [payTarget, setPayTarget] = useState(null)
  const [payAmount, setPayAmount] = useState('')
  const [payMode, setPayMode] = useState('UPI')
  const [receiptTarget, setReceiptTarget] = useState(null)
  const [invoiceModal, setInvoiceModal] = useState(false)
  const [expenseModal, setExpenseModal] = useState(false)

  const [newInvoice, setNewInvoice] = useState({
    studentId: data.students[0]?.id || '',
    title: 'Term 2 Tuition Fee',
    totalAmount: 16000,
    paidAmount: 0,
    dueDate: getTodayISO(),
    mode: 'UPI',
  })

  const [newExpense, setNewExpense] = useState({
    category: 'Utilities',
    title: '',
    amount: '',
    date: getTodayISO(),
  })

  const studentMap = useMemo(() => {
    const map = {}
    data.students.forEach((s) => { map[s.id] = s })
    return map
  }, [data.students])

  const totalBilled = data.fees.reduce((sum, f) => sum + Number(f.totalAmount || 0), 0)
  const totalCollected = data.fees.reduce((sum, f) => sum + Number(f.paidAmount || 0), 0)
  const totalPending = Math.max(0, totalBilled - totalCollected)
  const totalExpenses = data.expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0)

  const filteredFees = data.fees.filter((f) => statusFilter === 'All' || f.status === statusFilter)
  const isAdmin = role === 'Admin'

  function openPayment(fee) {
    setPayTarget(fee)
    setPayAmount(String(fee.totalAmount - fee.paidAmount))
    setPayMode('UPI')
  }

  function handleRecordPayment(e) {
    e.preventDefault()
    if (!payTarget) return
    const amt = Number(payAmount)
    if (amt <= 0) return
    recordFeePayment(payTarget.id, amt, payMode)
    setPayTarget(null)
  }

  function handleCreateInvoice(e) {
    e.preventDefault()
    if (!newInvoice.studentId) return
    addFeeRecord(newInvoice)
    setInvoiceModal(false)
  }

  function handleAddExpense(e) {
    e.preventDefault()
    if (!newExpense.title.trim()) return
    addExpense(newExpense)
    setNewExpense({ category: 'Utilities', title: '', amount: '', date: getTodayISO() })
    setExpenseModal(false)
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Total Billed" value={formatCurrency(totalBilled)} icon={Wallet} accent="indigo" />
        <StatCard label="Fees Collected" value={formatCurrency(totalCollected)} icon={CheckCircle2} accent="emerald" />
        <StatCard label="Pending Dues" value={formatCurrency(totalPending)} icon={AlertCircle} accent="amber" />
        <StatCard label="School Expenses" value={formatCurrency(totalExpenses)} icon={TrendingDown} accent="rose" />
      </div>

      {/* Tabs & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex bg-slate-100 border border-slate-200 rounded-xl p-1 w-fit">
          <button
            onClick={() => setTab('fees')}
            className={`px-4 py-1.5 rounded-lg text-sm font-semibold cursor-pointer ${
              tab === 'fees' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
            }`}
          >
            Fee Collection
          </button>
          <button
            onClick={() => setTab('expenses')}
            className={`px-4 py-1.5 rounded-lg text-sm font-semibold cursor-pointer ${
              tab === 'expenses' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
            }`}
          >
            Expenses Log
          </button>
        </div>

        <div className="flex items-center gap-2">
          {tab === 'fees' && (
            <>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              >
                {['All', 'Paid', 'Partial', 'Pending', 'Overdue'].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              {isAdmin && (
                <button
                  onClick={() => setInvoiceModal(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> New Invoice
                </button>
              )}
            </>
          )}
          {tab === 'expenses' && isAdmin && (
            <button
              onClick={() => setExpenseModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add Expense
            </button>
          )}
        </div>
      </div>

      {tab === 'fees' ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-100">
                <tr>
                  <th className="px-5 py-3 font-semibold">Receipt / Student</th>
                  <th className="px-4 py-3 font-semibold">Fee Head</th>
                  <th className="px-4 py-3 font-semibold">Total</th>
                  <th className="px-4 py-3 font-semibold">Paid</th>
                  <th className="px-4 py-3 font-semibold">Due Date</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredFees.map((f) => {
                  const stu = studentMap[f.studentId]
                  const balance = Math.max(0, f.totalAmount - f.paidAmount)
                  return (
                    <tr key={f.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <p className="font-semibold text-slate-900">{stu?.name || 'Unknown Student'}</p>
                        <p className="text-xs text-slate-500 tabular-nums">{f.receiptNo} • {stu?.className}</p>
                      </td>
                      <td className="px-4 py-3.5 text-slate-700">{f.title}</td>
                      <td className="px-4 py-3.5 tabular-nums font-medium">{formatCurrency(f.totalAmount)}</td>
                      <td className="px-4 py-3.5 tabular-nums text-emerald-700 font-semibold">
                        {formatCurrency(f.paidAmount)}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500">{formatDate(f.dueDate)}</td>
                      <td className="px-4 py-3.5">
                        <Badge variant={statusVariant(f.status)}>{f.status}</Badge>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          {balance > 0 && isAdmin && (
                            <button
                              onClick={() => openPayment(f)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                            >
                              <CreditCard className="w-3.5 h-3.5" /> Collect
                            </button>
                          )}
                          <button
                            onClick={() => setReceiptTarget({ fee: f, student: stu })}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
                          >
                            <Receipt className="w-3.5 h-3.5" /> Receipt
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-100">
                <tr>
                  <th className="px-5 py-3 font-semibold">Description</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-5 py-3 font-semibold text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.expenses.map((ex) => (
                  <tr key={ex.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-semibold text-slate-900">{ex.title}</td>
                    <td className="px-4 py-3.5"><Badge variant="slate">{ex.category}</Badge></td>
                    <td className="px-4 py-3.5 text-slate-500">{formatDate(ex.date)}</td>
                    <td className="px-5 py-3.5 text-right font-bold text-rose-700 tabular-nums">
                      {formatCurrency(ex.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Collect Payment Modal */}
      <Modal
        open={!!payTarget}
        onClose={() => setPayTarget(null)}
        title="Collect Fee Payment"
        subtitle={payTarget ? `Receipt ${payTarget.receiptNo} • Balance ${formatCurrency(payTarget.totalAmount - payTarget.paidAmount)}` : ''}
        size="sm"
      >
        <form onSubmit={handleRecordPayment} className="space-y-4">
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">Payment Amount (₹)</span>
            <input
              required
              type="number"
              min="1"
              max={payTarget ? payTarget.totalAmount - payTarget.paidAmount : undefined}
              value={payAmount}
              onChange={(e) => setPayAmount(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm tabular-nums"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">Payment Mode</span>
            <select
              value={payMode}
              onChange={(e) => setPayMode(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            >
              <option>UPI</option>
              <option>Card</option>
              <option>Net Banking</option>
              <option>Cash</option>
            </select>
          </label>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button type="button" onClick={() => setPayTarget(null)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 cursor-pointer">
              Record Payment
            </button>
          </div>
        </form>
      </Modal>

      {/* Printable Fee Receipt */}
      <Modal
        open={!!receiptTarget}
        onClose={() => setReceiptTarget(null)}
        title="Fee Payment Receipt"
        size="md"
      >
        {receiptTarget && (
          <div className="space-y-4">
            <div className="print-area border-2 border-slate-800 rounded-xl p-6 bg-white">
              <div className="flex items-start justify-between border-b-2 border-slate-200 pb-4">
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900">{data.school.name}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{data.school.address}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold uppercase text-indigo-700">Fee Receipt</p>
                  <p className="text-sm font-bold tabular-nums mt-0.5">{receiptTarget.fee.receiptNo}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-y-2 text-xs py-4 border-b border-slate-200">
                <div><span className="text-slate-500">Student:</span> <strong>{receiptTarget.student?.name}</strong></div>
                <div><span className="text-slate-500">Class:</span> <strong>{receiptTarget.student?.className}</strong></div>
                <div><span className="text-slate-500">Guardian:</span> <strong>{receiptTarget.student?.guardianName}</strong></div>
                <div><span className="text-slate-500">Payment Mode:</span> <strong>{receiptTarget.fee.mode || '—'}</strong></div>
              </div>
              <div className="py-4 space-y-2 text-sm border-b border-slate-200">
                <div className="flex justify-between">
                  <span className="text-slate-600">{receiptTarget.fee.title}</span>
                  <span className="font-semibold tabular-nums">{formatCurrency(receiptTarget.fee.totalAmount)}</span>
                </div>
                <div className="flex justify-between text-emerald-700">
                  <span>Amount Paid ({formatDate(receiptTarget.fee.paidDate)})</span>
                  <span className="font-bold tabular-nums">{formatCurrency(receiptTarget.fee.paidAmount)}</span>
                </div>
                <div className="flex justify-between text-slate-900 font-bold pt-2 border-t border-slate-100">
                  <span>Balance Due</span>
                  <span className="tabular-nums">
                    {formatCurrency(Math.max(0, receiptTarget.fee.totalAmount - receiptTarget.fee.paidAmount))}
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-slate-500 mt-4 text-center">
                This is a computer-generated receipt issued by {data.school.name}.
              </p>
            </div>
            <div className="flex justify-end no-print">
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer"
              >
                <Printer className="w-4 h-4" /> Print Receipt
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* New Invoice Modal */}
      <Modal open={invoiceModal} onClose={() => setInvoiceModal(false)} title="Create Fee Invoice" size="sm">
        <form onSubmit={handleCreateInvoice} className="space-y-4">
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">Student</span>
            <select
              value={newInvoice.studentId}
              onChange={(e) => setNewInvoice({ ...newInvoice, studentId: e.target.value })}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            >
              {data.students.map((s) => (
                <option key={s.id} value={s.id}>{s.name} ({s.className})</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">Fee Description *</span>
            <input
              required
              value={newInvoice.title}
              onChange={(e) => setNewInvoice({ ...newInvoice, title: e.target.value })}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Total Amount (₹)</span>
              <input
                type="number"
                value={newInvoice.totalAmount}
                onChange={(e) => setNewInvoice({ ...newInvoice, totalAmount: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Due Date</span>
              <input
                type="date"
                value={newInvoice.dueDate}
                onChange={(e) => setNewInvoice({ ...newInvoice, dueDate: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button type="button" onClick={() => setInvoiceModal(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer">
              Create Invoice
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Expense Modal */}
      <Modal open={expenseModal} onClose={() => setExpenseModal(false)} title="Log School Expense" size="sm">
        <form onSubmit={handleAddExpense} className="space-y-4">
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">Expense Description *</span>
            <input
              required
              value={newExpense.title}
              onChange={(e) => setNewExpense({ ...newExpense, title: e.target.value })}
              placeholder="e.g., Sports Day Trophies"
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Category</span>
              <select
                value={newExpense.category}
                onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              >
                <option>Salaries</option>
                <option>Utilities</option>
                <option>Lab & Library</option>
                <option>Transport</option>
                <option>Maintenance</option>
                <option>Events</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Amount (₹)</span>
              <input
                required
                type="number"
                min="1"
                value={newExpense.amount}
                onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </label>
          </div>
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">Date</span>
            <input
              type="date"
              value={newExpense.date}
              onChange={(e) => setNewExpense({ ...newExpense, date: e.target.value })}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </label>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button type="button" onClick={() => setExpenseModal(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer">
              Save Expense
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
