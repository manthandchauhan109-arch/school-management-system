import { createContext, useContext, useEffect, useState } from 'react'
import { MAX_STUDENTS, seedData } from '../data/seedData'
import { generateId, getTodayISO } from '../utils/helpers'

const STORAGE_KEY = 'vidyasetu_sms_v1'
const SchoolContext = createContext(null)

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return seedData
    const parsed = JSON.parse(raw)
    const merged = { ...seedData, ...parsed }
    if (Array.isArray(merged.students) && merged.students.length > MAX_STUDENTS) {
      merged.students = merged.students.slice(0, MAX_STUDENTS)
    }
    return merged
  } catch {
    return seedData
  }
}

export function SchoolProvider({ children }) {
  const [data, setData] = useState(loadInitialState)
  const [role, setRole] = useState('Admin')
  const [toast, setToast] = useState(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch {
      // ignore quota errors
    }
  }, [data])

  function showToast(message, type = 'success') {
    setToast({ id: Date.now(), message, type })
    window.clearTimeout(window.__smsToastTimer)
    window.__smsToastTimer = window.setTimeout(() => setToast(null), 3200)
  }

  // Students CRUD
  function addStudent(student) {
    if (data.students.length >= MAX_STUDENTS) {
      showToast(`Maximum limit of ${MAX_STUDENTS} students reached!`, 'warning')
      return null
    }
    const id = generateId('stu')
    const count = data.students.length + 1
    const admissionNo = student.admissionNo || `SVM-2026-${String(count).padStart(3, '0')}`
    const newStu = { ...student, id, admissionNo, status: student.status || 'Active' }
    setData((prev) => {
      if (prev.students.length >= MAX_STUDENTS) return prev
      return { ...prev, students: [newStu, ...prev.students] }
    })
    showToast(`Added student ${newStu.name} (${count}/${MAX_STUDENTS})`)
    return newStu
  }

  function updateStudent(id, updates) {
    setData((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.id === id ? { ...s, ...updates } : s)),
    }))
    showToast('Student record updated')
  }

  function deleteStudent(id) {
    setData((prev) => ({
      ...prev,
      students: prev.students.filter((s) => s.id !== id),
      fees: prev.fees.filter((f) => f.studentId !== id),
    }))
    showToast('Student removed', 'info')
  }

  // Staff CRUD
  function addStaff(member) {
    const id = generateId('stf')
    const employeeId = member.employeeId || `EMP-${101 + data.staff.length}`
    const newMember = { ...member, id, employeeId, status: member.status || 'Present' }
    setData((prev) => ({ ...prev, staff: [newMember, ...prev.staff] }))
    showToast(`Added staff member ${newMember.name}`)
  }

  function updateStaff(id, updates) {
    setData((prev) => ({
      ...prev,
      staff: prev.staff.map((s) => (s.id === id ? { ...s, ...updates } : s)),
    }))
    showToast('Staff record updated')
  }

  function deleteStaff(id) {
    setData((prev) => ({
      ...prev,
      staff: prev.staff.filter((s) => s.id !== id),
    }))
    showToast('Staff member removed', 'info')
  }

  // Attendance
  function saveAttendance(date, recordsMap) {
    setData((prev) => ({
      ...prev,
      attendance: {
        ...prev.attendance,
        [date]: { ...(prev.attendance[date] || {}), ...recordsMap },
      },
    }))
    showToast(`Attendance saved for ${date}`)
  }

  // Homework
  function addHomework(hw) {
    const newHw = { ...hw, id: generateId('hw'), status: 'Active' }
    setData((prev) => ({ ...prev, homework: [newHw, ...prev.homework] }))
    showToast('Homework assigned')
  }

  function toggleHomeworkStatus(id) {
    setData((prev) => ({
      ...prev,
      homework: prev.homework.map((h) =>
        h.id === id ? { ...h, status: h.status === 'Completed' ? 'Active' : 'Completed' } : h
      ),
    }))
  }

  function deleteHomework(id) {
    setData((prev) => ({ ...prev, homework: prev.homework.filter((h) => h.id !== id) }))
    showToast('Homework deleted', 'info')
  }

  // Exams & Marks
  function addExam(exam) {
    const newExam = { ...exam, id: generateId('ex') }
    setData((prev) => ({ ...prev, exams: [newExam, ...prev.exams] }))
    showToast('Exam scheduled')
  }

  function saveMarks(examId, studentId, subjectMarks) {
    setData((prev) => ({
      ...prev,
      marks: {
        ...prev.marks,
        [examId]: {
          ...(prev.marks[examId] || {}),
          [studentId]: { ...(prev.marks[examId]?.[studentId] || {}), ...subjectMarks },
        },
      },
    }))
    showToast('Marks saved successfully')
  }

  // Fees & Finance
  function addFeeRecord(fee) {
    const id = generateId('fee')
    const receiptNo = `RCP-${2601 + data.fees.length}`
    const paid = Number(fee.paidAmount) || 0
    const total = Number(fee.totalAmount) || 0
    const status = paid >= total ? 'Paid' : paid > 0 ? 'Partial' : 'Pending'
    const record = {
      ...fee,
      id,
      receiptNo,
      totalAmount: total,
      paidAmount: paid,
      paidDate: paid > 0 ? fee.paidDate || getTodayISO() : '',
      status,
    }
    setData((prev) => ({ ...prev, fees: [record, ...prev.fees] }))
    showToast('Fee invoice created')
  }

  function recordFeePayment(feeId, addAmount, mode) {
    setData((prev) => ({
      ...prev,
      fees: prev.fees.map((f) => {
        if (f.id !== feeId) return f
        const nextPaid = Math.min(f.totalAmount, Number(f.paidAmount) + Number(addAmount))
        const status = nextPaid >= f.totalAmount ? 'Paid' : 'Partial'
        return { ...f, paidAmount: nextPaid, mode, paidDate: getTodayISO(), status }
      }),
    }))
    showToast('Payment recorded successfully')
  }

  function addExpense(expense) {
    const newExp = { ...expense, id: generateId('exp'), amount: Number(expense.amount) || 0 }
    setData((prev) => ({ ...prev, expenses: [newExp, ...prev.expenses] }))
    showToast('Expense logged')
  }

  // Notices & Events
  function addNotice(notice) {
    const newNotice = { ...notice, id: generateId('nt'), date: getTodayISO() }
    setData((prev) => ({ ...prev, notices: [newNotice, ...prev.notices] }))
    showToast('Notice published')
  }

  function deleteNotice(id) {
    setData((prev) => ({ ...prev, notices: prev.notices.filter((n) => n.id !== id) }))
    showToast('Notice removed', 'info')
  }

  function addEvent(ev) {
    const newEv = { ...ev, id: generateId('ev') }
    setData((prev) => ({
      ...prev,
      events: [...prev.events, newEv].sort((a, b) => a.date.localeCompare(b.date)),
    }))
    showToast('Event added to calendar')
  }

  // Library
  function addBook(book) {
    const newBook = {
      ...book,
      id: generateId('bk'),
      totalCopies: Number(book.totalCopies) || 1,
      issuedTo: '',
      dueDate: '',
      status: 'Available',
    }
    setData((prev) => ({ ...prev, books: [newBook, ...prev.books] }))
    showToast('Book added to catalog')
  }

  function issueBook(bookId, studentName, dueDate) {
    setData((prev) => ({
      ...prev,
      books: prev.books.map((b) =>
        b.id === bookId ? { ...b, issuedTo: studentName, dueDate, status: 'Issued' } : b
      ),
    }))
    showToast(`Book issued to ${studentName}`)
  }

  function returnBook(bookId) {
    setData((prev) => ({
      ...prev,
      books: prev.books.map((b) =>
        b.id === bookId ? { ...b, issuedTo: '', dueDate: '', status: 'Available' } : b
      ),
    }))
    showToast('Book returned to library')
  }

  // Transport
  function addRoute(route) {
    const newRoute = {
      ...route,
      id: generateId('rt'),
      capacity: Number(route.capacity) || 40,
      assigned: Number(route.assigned) || 0,
      monthlyFee: Number(route.monthlyFee) || 1200,
    }
    setData((prev) => ({ ...prev, routes: [...prev.routes, newRoute] }))
    showToast('Bus route added')
  }

  // Settings
  function updateSchoolSettings(updates) {
    setData((prev) => ({ ...prev, school: { ...prev.school, ...updates } }))
    showToast('School profile saved')
  }

  function resetAllData() {
    localStorage.removeItem(STORAGE_KEY)
    setData(seedData)
    showToast('Sample data restored', 'info')
  }

  function importBackup(jsonData) {
    const merged = { ...seedData, ...jsonData }
    if (Array.isArray(merged.students) && merged.students.length > MAX_STUDENTS) {
      merged.students = merged.students.slice(0, MAX_STUDENTS)
      setData(merged)
      showToast(`Backup restored (capped at max ${MAX_STUDENTS} students)`, 'warning')
      return
    }
    setData(merged)
    showToast('Backup restored successfully')
  }

  return (
    <SchoolContext.Provider
      value={{
        data,
        role,
        setRole,
        toast,
        showToast,
        addStudent,
        updateStudent,
        deleteStudent,
        addStaff,
        updateStaff,
        deleteStaff,
        saveAttendance,
        addHomework,
        toggleHomeworkStatus,
        deleteHomework,
        addExam,
        saveMarks,
        addFeeRecord,
        recordFeePayment,
        addExpense,
        addNotice,
        deleteNotice,
        addEvent,
        addBook,
        issueBook,
        returnBook,
        addRoute,
        updateSchoolSettings,
        resetAllData,
        importBackup,
      }}
    >
      {children}
    </SchoolContext.Provider>
  )
}

export function useSchool() {
  const ctx = useContext(SchoolContext)
  if (!ctx) throw new Error('useSchool must be used inside SchoolProvider')
  return ctx
}
