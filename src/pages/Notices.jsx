import { useState } from 'react'
import { Plus, Trash2, Bell, Calendar } from 'lucide-react'
import { useSchool } from '../context/SchoolContext'
import { Badge, statusVariant } from '../components/ui/Badge'
import { Modal } from '../components/ui/Modal'
import { formatDate, getTodayISO } from '../utils/helpers'

export function Notices() {
  const { data, addNotice, deleteNotice, addEvent, role } = useSchool()
  const [noticeModal, setNoticeModal] = useState(false)
  const [eventModal, setEventModal] = useState(false)
  const [audienceFilter, setAudienceFilter] = useState('All')

  const [noticeForm, setNoticeForm] = useState({
    title: '',
    content: '',
    audience: 'All',
    priority: 'Normal',
    author: 'Principal Office',
  })
  const [eventForm, setEventForm] = useState({
    title: '',
    date: getTodayISO(),
    type: 'Academic',
  })

  const canEdit = role === 'Admin' || role === 'Teacher'
  const filteredNotices = data.notices.filter(
    (n) => audienceFilter === 'All' || n.audience === 'All' || n.audience === audienceFilter
  )

  function handleAddNotice(e) {
    e.preventDefault()
    if (!noticeForm.title.trim()) return
    addNotice(noticeForm)
    setNoticeForm({ title: '', content: '', audience: 'All', priority: 'Normal', author: 'Principal Office' })
    setNoticeModal(false)
  }

  function handleAddEvent(e) {
    e.preventDefault()
    if (!eventForm.title.trim()) return
    addEvent(eventForm)
    setEventForm({ title: '', date: getTodayISO(), type: 'Academic' })
    setEventModal(false)
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Notices Column */}
      <div className="lg:col-span-2 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-indigo-600" />
            <h3 className="text-base font-semibold text-slate-900">Notice Board & Circulars</h3>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={audienceFilter}
              onChange={(e) => setAudienceFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-sm"
            >
              {['All', 'Students', 'Parents', 'Teachers'].map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
            {canEdit && (
              <button
                onClick={() => setNoticeModal(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Post Notice
              </button>
            )}
          </div>
        </div>

        <div className="space-y-3">
          {filteredNotices.map((nt) => (
            <div key={nt.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <Badge variant={statusVariant(nt.priority)}>{nt.priority}</Badge>
                    <Badge variant="indigo">{nt.audience}</Badge>
                    <span className="text-xs text-slate-400">{formatDate(nt.date)}</span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-base">{nt.title}</h4>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{nt.content}</p>
                  <p className="text-xs text-slate-400 mt-3">Published by: {nt.author}</p>
                </div>
                {role === 'Admin' && (
                  <button
                    onClick={() => deleteNotice(nt.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Events Calendar Column */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-indigo-600" /> Event Calendar
          </h3>
          {role === 'Admin' && (
            <button
              onClick={() => setEventModal(true)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
          {data.events.map((ev) => (
            <div key={ev.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
              <div className="w-12 h-12 rounded-xl bg-indigo-600 text-white flex flex-col items-center justify-center shrink-0">
                <span className="text-[10px] font-semibold uppercase leading-none">
                  {formatDate(ev.date).split(' ')[1]}
                </span>
                <span className="text-base font-bold leading-tight tabular-nums">
                  {formatDate(ev.date).split(' ')[0]}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900 truncate">{ev.title}</p>
                <Badge variant={statusVariant(ev.type)} className="mt-1">{ev.type}</Badge>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Post Notice Modal */}
      <Modal open={noticeModal} onClose={() => setNoticeModal(false)} title="Publish New Notice" size="md">
        <form onSubmit={handleAddNotice} className="space-y-4">
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">Headline *</span>
            <input required value={noticeForm.title} onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">Message *</span>
            <textarea required rows={3} value={noticeForm.content} onChange={(e) => setNoticeForm({ ...noticeForm, content: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Audience</span>
              <select value={noticeForm.audience} onChange={(e) => setNoticeForm({ ...noticeForm, audience: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm">
                <option>All</option>
                <option>Students</option>
                <option>Parents</option>
                <option>Teachers</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Priority</span>
              <select value={noticeForm.priority} onChange={(e) => setNoticeForm({ ...noticeForm, priority: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm">
                <option>Normal</option>
                <option>High</option>
              </select>
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button type="button" onClick={() => setNoticeModal(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm cursor-pointer">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold cursor-pointer">Publish</button>
          </div>
        </form>
      </Modal>

      {/* Add Event Modal */}
      <Modal open={eventModal} onClose={() => setEventModal(false)} title="Add Calendar Event" size="sm">
        <form onSubmit={handleAddEvent} className="space-y-4">
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">Event Name *</span>
            <input required value={eventForm.title} onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">Date</span>
            <input type="date" value={eventForm.date} onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">Type</span>
            <select value={eventForm.type} onChange={(e) => setEventForm({ ...eventForm, type: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm">
              <option>Academic</option>
              <option>Sports</option>
              <option>Exam</option>
              <option>Festival</option>
              <option>Holiday</option>
            </select>
          </label>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button type="button" onClick={() => setEventModal(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm cursor-pointer">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold cursor-pointer">Add Event</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
