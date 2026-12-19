import { useRef, useState } from 'react'
import { Save, Download, Upload, RotateCcw, Building2, Database } from 'lucide-react'
import { useSchool } from '../context/SchoolContext'

export function Settings() {
  const { data, updateSchoolSettings, resetAllData, importBackup, showToast } = useSchool()
  const [form, setForm] = useState(data.school)
  const fileRef = useRef(null)

  function handleSave(e) {
    e.preventDefault()
    updateSchoolSettings(form)
  }

  function handleExportJSON() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `vidyasetu-backup-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    URL.revokeObjectURL(url)
    showToast('Backup JSON downloaded')
  }

  function handleImportJSON(e) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result))
        importBackup(parsed)
        if (parsed.school) setForm(parsed.school)
      } catch {
        showToast('Invalid JSON backup file', 'warning')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <div className="max-w-3xl space-y-6">
      <form onSubmit={handleSave} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Building2 className="w-5 h-5 text-indigo-600" />
          <div>
            <h3 className="text-base font-semibold text-slate-900">School Profile</h3>
            <p className="text-xs text-slate-500">Shown on ID cards, fee receipts, and digital report cards</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">School Name</span>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">Academic Year</span>
            <input value={form.academicYear} onChange={(e) => setForm({ ...form, academicYear: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">Board / Medium</span>
            <input value={form.board} onChange={(e) => setForm({ ...form, board: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">Principal Name</span>
            <input value={form.principal} onChange={(e) => setForm({ ...form, principal: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">Phone</span>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">Email</span>
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          </label>
        </div>
        <label className="block">
          <span className="text-xs font-semibold text-slate-600">Tagline</span>
          <input value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
        </label>
        <label className="block">
          <span className="text-xs font-semibold text-slate-600">Address</span>
          <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
        </label>
        <div className="pt-2 flex justify-end">
          <button type="submit" className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer">
            <Save className="w-4 h-4" /> Save Profile
          </button>
        </div>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Database className="w-5 h-5 text-indigo-600" />
          <div>
            <h3 className="text-base font-semibold text-slate-900">Data Storage & Backup</h3>
            <p className="text-xs text-slate-500">All changes persist automatically in your browser local storage</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExportJSON}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
          >
            <Download className="w-4 h-4" /> Export JSON Backup
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
          >
            <Upload className="w-4 h-4" /> Import JSON Backup
          </button>
          <input ref={fileRef} type="file" accept=".json" onChange={handleImportJSON} className="hidden" />
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Reset all data back to the default sample school dataset?')) {
                resetAllData()
              }
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-sm font-semibold hover:bg-rose-100 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Reset Sample Data
          </button>
        </div>
      </div>
    </div>
  )
}
