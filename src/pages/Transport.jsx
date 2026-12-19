import { useState } from 'react'
import { Bus, Plus, Phone, Clock, MapPin, Users } from 'lucide-react'
import { useSchool } from '../context/SchoolContext'
import { Badge } from '../components/ui/Badge'
import { Modal } from '../components/ui/Modal'
import { formatCurrency } from '../utils/helpers'

export function Transport() {
  const { data, addRoute, role } = useSchool()
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({
    name: '',
    busNo: '',
    driver: '',
    phone: '',
    stopsText: '',
    departure: '07:15 AM',
    capacity: 40,
    assigned: 0,
    monthlyFee: 1300,
  })

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.name.trim()) return
    addRoute({
      ...form,
      stops: form.stopsText.split(',').map((s) => s.trim()).filter(Boolean),
    })
    setForm({ name: '', busNo: '', driver: '', phone: '', stopsText: '', departure: '07:15 AM', capacity: 40, assigned: 0, monthlyFee: 1300 })
    setModalOpen(false)
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900">School Bus Routes</h3>
          <p className="text-xs text-slate-500">Live route allocation, stops, and driver contact details</p>
        </div>
        {role === 'Admin' && (
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Route
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {data.routes.map((rt) => {
          const pct = Math.min(100, Math.round((rt.assigned / Math.max(1, rt.capacity)) * 100))
          return (
            <div key={rt.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                    <Bus className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">{rt.name}</p>
                    <p className="text-xs text-slate-500 tabular-nums">{rt.busNo}</p>
                  </div>
                </div>
                <Badge variant="indigo">{formatCurrency(rt.monthlyFee)}/mo</Badge>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {(rt.stops || []).map((stop, idx) => (
                  <span key={idx} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700">
                    <MapPin className="w-3 h-3 text-slate-400" /> {stop}
                  </span>
                ))}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-slate-500 flex items-center gap-1"><Users className="w-3.5 h-3.5" /> Seat Occupancy</span>
                  <span className="font-semibold text-slate-800 tabular-nums">{rt.assigned} / {rt.capacity} ({pct}%)</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${pct >= 90 ? 'bg-rose-500' : 'bg-indigo-600'}`} style={{ width: `${pct}%` }} />
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                <div>
                  <p className="font-semibold text-slate-800">{rt.driver}</p>
                  <p className="text-slate-500 flex items-center gap-1 mt-0.5 tabular-nums"><Phone className="w-3 h-3" /> {rt.phone}</p>
                </div>
                <div className="flex items-center gap-1 text-slate-700 font-medium tabular-nums">
                  <Clock className="w-3.5 h-3.5 text-slate-400" /> {rt.departure}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Bus Route" size="sm">
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">Route Name *</span>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Route 5 — Bopal" className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Bus Number</span>
              <input required value={form.busNo} onChange={(e) => setForm({ ...form, busNo: e.target.value })} placeholder="GJ-01-BX-XXXX" className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Departure</span>
              <input value={form.departure} onChange={(e) => setForm({ ...form, departure: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Driver Name</span>
              <input required value={form.driver} onChange={(e) => setForm({ ...form, driver: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Driver Phone</span>
              <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
            </label>
          </div>
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">Stops (comma separated)</span>
            <input value={form.stopsText} onChange={(e) => setForm({ ...form, stopsText: e.target.value })} placeholder="Bopal, Ambli, Iskcon, School" className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Capacity</span>
              <input type="number" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Monthly Fee (₹)</span>
              <input type="number" value={form.monthlyFee} onChange={(e) => setForm({ ...form, monthlyFee: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm cursor-pointer">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold cursor-pointer">Save Route</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
