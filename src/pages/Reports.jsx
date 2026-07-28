import { useState, useEffect } from 'react'
import api from '../api/client'
import { useAuth } from '../contexts/AuthContext'
import { FileBarChart, Plus, Eye, X, Users, Activity, Building2 } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts'

const COLORS = ['#6366f1', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444']

const reportTypes = [
  { value: 'users', label: 'گزارش کاربران', icon: Users, desc: 'آمار ثبت‌نام و فعالیت کاربران' },
  { value: 'activity', label: 'گزارش فعالیت', icon: Activity, desc: 'لاگ‌های سیستم و فعالیت‌ها' },
  { value: 'tenants', label: 'گزارش مستاجرین', icon: Building2, desc: 'آمار مستاجرین و پلن‌ها' },
]

function ReportViewer({ report, onClose }) {
  const d = report.data || {}
  
  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 overflow-y-auto p-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl">
          <div className="flex items-center justify-between p-5 border-b border-slate-700">
            <div>
              <h3 className="text-white font-semibold">{report.title}</h3>
              <p className="text-slate-400 text-sm mt-0.5">
                {report.created_at ? new Date(report.created_at).toLocaleString('fa-IR') : ''}
              </p>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-white"><X size={20} /></button>
          </div>
          <div className="p-5 space-y-6">
            {/* Summary */}
            {d.summary && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {Object.entries(d.summary).map(([key, val]) => (
                  <div key={key} className="bg-slate-800 rounded-xl p-4 text-center">
                    <div className="text-2xl font-bold text-white">{typeof val === 'number' ? val.toLocaleString('fa-IR') : val}</div>
                    <div className="text-slate-400 text-xs mt-1">{
                      { total: 'کل', active: 'فعال', inactive: 'غیرفعال', new_this_month: 'جدید این ماه',
                        total_events: 'کل رویدادها' }[key] || key
                    }</div>
                  </div>
                ))}
              </div>
            )}

            {/* Charts */}
            {d.daily_registrations && (
              <div className="bg-slate-800 rounded-xl p-4">
                <h4 className="text-white text-sm font-medium mb-3">ثبت‌نام روزانه</h4>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={d.daily_registrations}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="day" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                    <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '12px', color: '#f1f5f9' }} />
                    <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} name="ثبت‌نام" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {d.actions_breakdown && (
              <div className="bg-slate-800 rounded-xl p-4">
                <h4 className="text-white text-sm font-medium mb-3">توزیع رویدادها</h4>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={d.actions_breakdown} dataKey="count" nameKey="action" cx="50%" cy="50%" outerRadius={70} innerRadius={40}>
                      {d.actions_breakdown.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '12px', color: '#f1f5f9' }} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}

            {d.by_plan && (
              <div className="bg-slate-800 rounded-xl p-4">
                <h4 className="text-white text-sm font-medium mb-3">توزیع پلن‌ها</h4>
                <div className="space-y-2">
                  {d.by_plan.map(p => (
                    <div key={p.plan} className="flex items-center gap-3">
                      <div className="w-20 text-slate-400 text-sm">
                        {{ starter: 'پایه', professional: 'حرفه‌ای', enterprise: 'اینترپرایز' }[p.plan] || p.plan}
                      </div>
                      <div className="flex-1 bg-slate-700 rounded-full h-2">
                        <div className="bg-indigo-500 h-2 rounded-full" style={{ width: `${Math.min(100, (p.count / Math.max(...d.by_plan.map(x => x.count), 1)) * 100)}%` }} />
                      </div>
                      <div className="text-slate-300 text-sm w-6">{p.count}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Reports() {
  const { user: me } = useAuth()
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [modal, setModal] = useState(false)
  const [viewing, setViewing] = useState(null)
  const [form, setForm] = useState({ title: '', type: 'users', description: '' })

  const load = () => {
    setLoading(true)
    api.get('/reports/').then(r => setReports(r.data)).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const generate = async () => {
    setGenerating(true)
    try {
      const r = await api.post('/reports/generate', form)
      setModal(false)
      setReports(prev => [r.data, ...prev])
      setViewing(r.data)
    } catch (e) {
      alert(e.response?.data?.detail || 'خطا')
    } finally {
      setGenerating(false)
    }
  }

  const viewReport = async (id) => {
    try {
      const r = await api.get(`/reports/${id}`)
      setViewing(r.data)
    } catch {}
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">گزارش‌گیری</h1>
          <p className="text-slate-400 text-sm mt-1">تولید و مدیریت گزارش‌های سیستم</p>
        </div>
        <button onClick={() => setModal(true)} className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm rounded-xl font-medium transition-all shadow-lg shadow-indigo-500/20">
          <Plus size={16} />
          گزارش جدید
        </button>
      </div>

      {/* Report type cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {reportTypes.map(t => {
          const Icon = t.icon
          return (
            <button key={t.value} onClick={() => { setForm(p => ({ ...p, type: t.value, title: t.label })); setModal(true) }}
              className="bg-slate-900 border border-slate-700/50 hover:border-indigo-500/30 rounded-2xl p-5 text-right transition-all group">
              <div className="w-11 h-11 rounded-xl bg-indigo-500/10 group-hover:bg-indigo-500/20 flex items-center justify-center mb-3 transition-all">
                <Icon size={20} className="text-indigo-400" />
              </div>
              <div className="text-white font-medium">{t.label}</div>
              <div className="text-slate-400 text-sm mt-1">{t.desc}</div>
            </button>
          )
        })}
      </div>

      {/* Reports history */}
      <div className="bg-slate-900 border border-slate-700/50 rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-slate-700/50">
          <h3 className="text-white font-medium">تاریخچه گزارش‌ها</h3>
        </div>
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="w-7 h-7 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : reports.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-slate-500">
            <FileBarChart size={32} className="mb-2 opacity-30" />
            <p className="text-sm">هیچ گزارشی وجود ندارد</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800">
            {reports.map(r => (
              <div key={r.id} className="flex items-center justify-between px-5 py-3.5 hover:bg-slate-800/30 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center">
                    <FileBarChart size={14} className="text-indigo-400" />
                  </div>
                  <div>
                    <div className="text-white text-sm font-medium">{r.title}</div>
                    <div className="text-slate-500 text-xs">
                      {r.created_at ? new Date(r.created_at).toLocaleString('fa-IR') : ''}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${r.status === 'completed' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-amber-500/15 text-amber-400'}`}>
                    {r.status === 'completed' ? 'تکمیل شده' : 'در حال پردازش'}
                  </span>
                  <button onClick={() => viewReport(r.id)} className="p-2 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 transition-all">
                    <Eye size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Generate modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between p-5 border-b border-slate-700">
              <h3 className="text-white font-semibold">تولید گزارش جدید</h3>
              <button onClick={() => setModal(false)} className="text-slate-400 hover:text-white"><X size={20} /></button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-slate-300 text-sm mb-1.5">عنوان گزارش</label>
                <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-slate-300 text-sm focus:outline-none focus:border-indigo-500 transition-all"
                  placeholder="عنوان گزارش" />
              </div>
              <div>
                <label className="block text-slate-300 text-sm mb-1.5">نوع گزارش</label>
                <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-slate-300 text-sm focus:outline-none focus:border-indigo-500 transition-all">
                  {reportTypes.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-slate-300 text-sm mb-1.5">توضیحات (اختیاری)</label>
                <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                  rows={2} className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-slate-300 text-sm focus:outline-none focus:border-indigo-500 transition-all resize-none" />
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={generate} disabled={generating || !form.title}
                  className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-sm font-medium transition-all">
                  {generating ? 'در حال تولید...' : 'تولید گزارش'}
                </button>
                <button onClick={() => setModal(false)} className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm transition-all">
                  انصراف
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Report viewer */}
      {viewing && <ReportViewer report={viewing} onClose={() => setViewing(null)} />}
    </div>
  )
}
