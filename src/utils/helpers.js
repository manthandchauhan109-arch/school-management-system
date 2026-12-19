export function formatCurrency(amount) {
  const num = Number(amount) || 0
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num)
}

export function formatDate(dateStr) {
  if (!dateStr) return '—'
  const date = new Date(dateStr + (dateStr.includes('T') ? '' : 'T00:00:00'))
  if (Number.isNaN(date.getTime())) return dateStr
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function getTodayISO() {
  const d = new Date()
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function calculateGrade(percentage) {
  if (percentage >= 90) return { grade: 'A+', remark: 'Outstanding', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' }
  if (percentage >= 80) return { grade: 'A', remark: 'Excellent', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' }
  if (percentage >= 70) return { grade: 'B+', remark: 'Very Good', color: 'text-indigo-700 bg-indigo-50 border-indigo-200' }
  if (percentage >= 60) return { grade: 'B', remark: 'Good', color: 'text-sky-700 bg-sky-50 border-sky-200' }
  if (percentage >= 50) return { grade: 'C', remark: 'Average', color: 'text-amber-700 bg-amber-50 border-amber-200' }
  if (percentage >= 35) return { grade: 'D', remark: 'Pass', color: 'text-orange-700 bg-orange-50 border-orange-200' }
  return { grade: 'F', remark: 'Needs Improvement', color: 'text-rose-700 bg-rose-50 border-rose-200' }
}

export function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() || '')
    .join('')
}

export function exportToCSV(filename, rows) {
  if (!rows || !rows.length) return
  const headers = Object.keys(rows[0])
  const csv = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((field) => {
          const val = String(row[field] ?? '').replace(/"/g, '""')
          return `"${val}"`
        })
        .join(',')
    ),
  ].join('\n')

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export function generateId(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`
}

export function calculateDaysLate(dueDateStr) {
  if (!dueDateStr) return 0
  const due = new Date(dueDateStr + 'T00:00:00')
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const diff = Math.floor((today - due) / (1000 * 60 * 60 * 24))
  return Math.max(0, diff)
}
