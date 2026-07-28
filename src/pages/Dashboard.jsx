import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import api from '../api/client'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { Users, Building2, Bell, TrendingUp, UserCheck, Activity, RefreshCw } from 'lucide-react'

const COLORS = ['#6366f1', '#8b5cf6', '#a78bfa', '#c4b5fd']

function StatCard({ icon: Icon, label, value, sub, color, trend }) {
  return (
    <div className="bg-slate-900 border border-slate-700/50 rounded-2xl p-5 hover:border-indigo-500/30 transition-all duration-200">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
          <Icon size={20} className="text-white" />
        </div>
        {trend !== undefined && (
          <span className={`text-xs px-2 py-1 rounded-full font-medium ${trend >= 0 ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'}`}>
            {trend >= 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <div className="text-3xl font-bold text-white mb-1">{value?.toLocaleString('fa-IR') ?? '—'}</div>
      <div className="text-slate-400 text-sm">{label}</div>
      {sub && <div className="text-slate-500 text-xs mt-1">{sub}</div>}
    </div>
  )
}

const actionLabels = {
  login: 'ورود به سیستم', logout: 'خروج از سیستم',
  create: 'ایجاد', update: 'بروزرسانی', delete: 'حذف',
}

export default function Dashboard() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [byTenant, setByTenant] = useState([])

  const loadData = () => {
    setLoading(true)
    Promise.all([
      api.get('/analytics/dashboard'),
      user?.is_superadmin ? api.get('/analytics/users-by-tenant') : Promise.resolve({ data: [] }),
    ]).then(([dashRes, tenantRes]) => {
      setData(dashRes.data)
      setByTenant(tenantRes.data)
    }).catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(() => { loadData() }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const stats = data?.stats || {}

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">داشبورد</h1>
          <p className="text-slate-400 text-sm mt-1">
            خوش آمدید، {user?.full_name || user?.username}
          </p>
        </div>
        <button onClick={loadData} className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-sm rounded-xl transition-all">
          <RefreshCw size={14} />
          بروزرسانی
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard icon={Users} label="کل کاربران" value={stats.total_users} color="bg-indigo-600" trend={12} />
        <StatCard icon={UserCheck} label="کاربران فعال" value={stats.active_users} color="bg-emerald-600" />
        <StatCard icon={TrendingUp} label="کاربران جدید" value={stats.new_users_this_month} sub="این ماه" color="bg-violet-600" trend={5} />
        <StatCard icon={Building2} label="مستاجرین" value={stats.total_tenants} color="bg-blue-600" />
        <StatCard icon={Activity} label="مستاجران فعال" value={stats.active_tenants} color="bg-teal-600" />
        <StatCard icon={Bell} label="اعلان‌های خوانده نشده" value={stats.unread_notifications} color="bg-orange-600" />
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Area chart */}
        <div className="xl:col-span-2 bg-slate-900 border border-slate-700/50 rounded-2xl p-5">
          <h3 className="text-white font-semibold mb-4">رشد کاربران (۶ ماه اخیر)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={data?.monthly_growth || []}>
              <defs>
                <linearGradient id="gradUsers" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <Tooltip
                contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '12px', color: '#f1f5f9' }}
              />
              <Area type="monotone" dataKey="users" stroke="#6366f1" strokeWidth={2} fill="url(#gradUsers)" name="کل کاربران" />
              <Area type="monotone" dataKey="active" stroke="#10b981" strokeWidth={2} fill="none" name="فعال" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart */}
        <div className="bg-slate-900 border border-slate-700/50 rounded-2xl p-5">
          <h3 className="text-white font-semibold mb-4">توزیع پلن‌ها</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={data?.plans_distribution || []} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={75} innerRadius={45}>
                {(data?.plans_distribution || []).map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '12px', color: '#f1f5f9' }} />
              <Legend formatter={(v) => ({ starter: 'پایه', professional: 'حرفه‌ای', enterprise: 'اینترپرایز' }[v] || v)} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Activity log */}
        <div className="bg-slate-900 border border-slate-700/50 rounded-2xl p-5">
          <h3 className="text-white font-semibold mb-4">فعالیت‌های اخیر</h3>
          <div className="space-y-3">
            {(data?.recent_activity || []).length === 0 ? (
              <p className="text-slate-500 text-sm text-center py-6">فعالیتی ثبت نشده</p>
            ) : (data?.recent_activity || []).slice(0, 7).map(log => (
              <div key={log.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/50 hover:bg-slate-800 transition-colors">
                <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center flex-shrink-0">
                  <Activity size={14} className="text-indigo-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-slate-300 text-sm">{actionLabels[log.action] || log.action}</div>
                  <div className="text-slate-500 text-xs">{log.user}</div>
                </div>
                <div className="text-slate-500 text-xs flex-shrink-0">
                  {log.created_at ? new Date(log.created_at).toLocaleTimeString('fa-IR') : ''}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Users by tenant bar chart */}
        <div className="bg-slate-900 border border-slate-700/50 rounded-2xl p-5">
          <h3 className="text-white font-semibold mb-4">
            {user?.is_superadmin ? 'کاربران به تفکیک مستاجر' : 'آمار کاربران'}
          </h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={byTenant.length ? byTenant : (data?.monthly_growth || [])}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey={byTenant.length ? "tenant" : "month"} tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '12px', color: '#f1f5f9' }} />
              <Bar dataKey={byTenant.length ? "users" : "users"} fill="#6366f1" radius={[6, 6, 0, 0]} name="کاربران" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
