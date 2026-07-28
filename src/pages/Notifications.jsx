import { useState, useEffect } from 'react'
import api from '../api/client'
import { useAuth } from '../contexts/AuthContext'
import { Bell, CheckCheck, Trash2, Info, CheckCircle, AlertTriangle, XCircle, Send, X } from 'lucide-react'

const typeConfig = {
  info: { icon: Info, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
  success: { icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
  warning: { icon: AlertTriangle, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20' },
  error: { icon: XCircle, color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20' },
}

export default function Notifications() {
  const { user: me } = useAuth()
  const [data, setData] = useState({ notifications: [], total: 0, unread: 0 })
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [broadcastModal, setBroadcastModal] = useState(false)
  const [bForm, setBForm] = useState({ title: '', message: '', type: 'info' })
  const [sending, setSending] = useState(false)

  const load = () => {
    setLoading(true)
    api.get(`/notifications/?unread_only=${filter === 'unread'}`)
      .then(r => setData(r.data))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [filter])

  const markRead = async (id) => {
    await api.put(`/notifications/${id}/read`)
    setData(prev => ({
      ...prev,
      unread: Math.max(0, prev.unread - 1),
      notifications: prev.notifications.map(n => n.id === id ? { ...n, is_read: true } : n)
    }))
  }

  const markAllRead = async () => {
    await api.put('/notifications/read-all')
    setData(prev => ({
      ...prev, unread: 0,
      notifications: prev.notifications.map(n => ({ ...n, is_read: true }))
    }))
  }

  const remove = async (id) => {
    await api.delete(`/notifications/${id}`)
    setData(prev => ({
      ...prev,
      notifications: prev.notifications.filter(n => n.id !== id),
      total: prev.total - 1,
    }))
  }

  const broadcast = async () => {
    setSending(true)
    try {
      await api.post('/notifications/broadcast', bForm)
      setBroadcastModal(false)
      setBForm({ title: '', message: '', type: 'info' })
      load()
    } catch (e) {
      alert(e.response?.data?.detail || 'خطا')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">اعلان‌ها</h1>
          <p className="text-slate-400 text-sm mt-1">
            {data.unread} اعلان خوانده نشده از {data.total} اعلان
          </p>
        </div>
        <div className="flex gap-2">
          {data.unread > 0 && (
            <button onClick={markAllRead} className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-sm rounded-xl transition-all">
              <CheckCheck size={16} />
              خواندن همه
            </button>
          )}
          {me?.is_superadmin && (
            <button onClick={() => setBroadcastModal(true)} className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm rounded-xl font-medium transition-all shadow-lg shadow-indigo-500/20">
              <Send size={16} />
              پیام عمومی
            </button>
          )}
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2">
        {[
          { key: 'all', label: 'همه' },
          { key: 'unread', label: `خوانده نشده (${data.unread})` },
        ].map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              filter === f.key ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30' : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Notifications list */}
      <div className="space-y-3">
        {loading ? (
          <div className="flex items-center justify-center h-40">
            <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : data.notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-slate-500">
            <Bell size={40} className="mb-3 opacity-30" />
            <p>اعلانی وجود ندارد</p>
          </div>
        ) : data.notifications.map(n => {
          const tc = typeConfig[n.type] || typeConfig.info
          const Icon = tc.icon
          return (
            <div key={n.id} className={`flex items-start gap-4 p-4 rounded-2xl border transition-all ${n.is_read ? 'bg-slate-900/50 border-slate-700/30' : `${tc.bg} border`}`}>
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${n.is_read ? 'bg-slate-800' : 'bg-slate-900/50'}`}>
                <Icon size={18} className={tc.color} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className={`text-sm font-medium ${n.is_read ? 'text-slate-400' : 'text-white'}`}>
                    {n.title}
                    {!n.is_read && <span className="mr-2 w-2 h-2 bg-indigo-500 rounded-full inline-block align-middle" />}
                  </div>
                  <span className="text-slate-500 text-xs flex-shrink-0">
                    {n.created_at ? new Date(n.created_at).toLocaleString('fa-IR') : ''}
                  </span>
                </div>
                <p className="text-slate-400 text-sm mt-1">{n.message}</p>
              </div>
              <div className="flex gap-1.5 flex-shrink-0">
                {!n.is_read && (
                  <button onClick={() => markRead(n.id)} className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-400 hover:bg-emerald-500/10 transition-all" title="علامت‌گذاری به عنوان خوانده شده">
                    <CheckCheck size={14} />
                  </button>
                )}
                <button onClick={() => remove(n.id)} className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Broadcast Modal */}
      {broadcastModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between p-5 border-b border-slate-700">
              <h3 className="text-white font-semibold">ارسال پیام عمومی</h3>
              <button onClick={() => setBroadcastModal(false)} className="text-slate-400 hover:text-white"><X size={20} /></button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-slate-300 text-sm mb-1.5">عنوان</label>
                <input value={bForm.title} onChange={e => setBForm(p => ({ ...p, title: e.target.value }))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-slate-300 text-sm focus:outline-none focus:border-indigo-500 transition-all"
                  placeholder="عنوان پیام" />
              </div>
              <div>
                <label className="block text-slate-300 text-sm mb-1.5">متن پیام</label>
                <textarea value={bForm.message} onChange={e => setBForm(p => ({ ...p, message: e.target.value }))}
                  rows={3} placeholder="متن پیام برای همه کاربران"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-slate-300 text-sm focus:outline-none focus:border-indigo-500 transition-all resize-none" />
              </div>
              <div>
                <label className="block text-slate-300 text-sm mb-1.5">نوع</label>
                <select value={bForm.type} onChange={e => setBForm(p => ({ ...p, type: e.target.value }))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-slate-300 text-sm focus:outline-none focus:border-indigo-500 transition-all">
                  <option value="info">اطلاعات</option>
                  <option value="success">موفقیت</option>
                  <option value="warning">هشدار</option>
                  <option value="error">خطا</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={broadcast} disabled={sending || !bForm.title || !bForm.message}
                  className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2">
                  {sending ? 'در حال ارسال...' : <><Send size={14} /> ارسال</>}
                </button>
                <button onClick={() => setBroadcastModal(false)} className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm transition-all">
                  انصراف
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
