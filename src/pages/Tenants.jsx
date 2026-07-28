import { useState, useEffect } from 'react'
import api from '../api/client'
import { useAuth } from '../contexts/AuthContext'
import { Building2, Plus, Edit2, Trash2, X, Users } from 'lucide-react'

const planConfig = {
  starter: { label: 'پایه', color: 'bg-slate-700 text-slate-300' },
  professional: { label: 'حرفه‌ای', color: 'bg-blue-500/20 text-blue-400' },
  enterprise: { label: 'اینترپرایز', color: 'bg-indigo-500/20 text-indigo-400' },
}

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b border-slate-700">
          <h3 className="text-white font-semibold">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white"><X size={20} /></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

export default function Tenants() {
  const { user: me } = useAuth()
  const [tenants, setTenants] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({})
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const load = () => {
    setLoading(true)
    api.get('/tenants/').then(r => setTenants(r.data)).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const openCreate = () => {
    setForm({ name: '', slug: '', domain: '', plan: 'starter', max_users: 10 })
    setError('')
    setModal('create')
  }

  const openEdit = (t) => {
    setForm({ name: t.name, domain: t.domain || '', plan: t.plan, is_active: t.is_active, max_users: t.max_users })
    setError('')
    setModal({ type: 'edit', tenantId: t.id })
  }

  const save = async () => {
    setSaving(true)
    setError('')
    try {
      if (modal === 'create') {
        await api.post('/tenants/', form)
      } else {
        await api.put(`/tenants/${modal.tenantId}`, form)
      }
      setModal(null)
      load()
    } catch (e) {
      setError(e.response?.data?.detail || 'خطا')
    } finally {
      setSaving(false)
    }
  }

  const remove = async (id) => {
    if (!confirm('حذف این مستاجر؟')) return
    try { await api.delete(`/tenants/${id}`); load() } catch (e) { alert(e.response?.data?.detail || 'خطا') }
  }

  const F = ({ label, name, type = 'text', placeholder, options }) => (
    <div>
      <label className="block text-slate-300 text-sm mb-1.5">{label}</label>
      {options ? (
        <select value={form[name] || ''} onChange={e => setForm(p => ({ ...p, [name]: e.target.value }))}
          className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-slate-300 text-sm focus:outline-none focus:border-indigo-500 transition-all">
          {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      ) : (
        <input type={type} value={form[name] || ''} onChange={e => setForm(p => ({ ...p, [name]: type === 'number' ? +e.target.value : e.target.value }))}
          placeholder={placeholder}
          className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-slate-300 text-sm focus:outline-none focus:border-indigo-500 transition-all placeholder-slate-600" />
      )}
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">مدیریت مستاجرین</h1>
          <p className="text-slate-400 text-sm mt-1">پلتفرم چند مستاجری (Multi-tenant)</p>
        </div>
        {me?.is_superadmin && (
          <button onClick={openCreate} className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm rounded-xl font-medium transition-all shadow-lg shadow-indigo-500/20">
            <Plus size={16} />
            مستاجر جدید
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {tenants.map(t => {
            const pc = planConfig[t.plan] || planConfig.starter
            const usagePercent = Math.min(100, Math.round((t.user_count / t.max_users) * 100))
            return (
              <div key={t.id} className={`bg-slate-900 border rounded-2xl p-5 transition-all hover:border-indigo-500/30 ${t.is_active ? 'border-slate-700/50' : 'border-slate-700/30 opacity-60'}`}>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500/20 to-violet-500/20 border border-indigo-500/20 flex items-center justify-center">
                      <Building2 size={20} className="text-indigo-400" />
                    </div>
                    <div>
                      <div className="text-white font-semibold">{t.name}</div>
                      <div className="text-slate-500 text-xs font-mono">{t.slug}</div>
                    </div>
                  </div>
                  {me?.is_superadmin && (
                    <div className="flex gap-1.5">
                      <button onClick={() => openEdit(t)} className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-400 hover:bg-indigo-500/10 transition-all">
                        <Edit2 size={14} />
                      </button>
                      <button onClick={() => remove(t.id)} className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 mb-4">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${pc.color}`}>{pc.label}</span>
                  <span className={`text-xs px-2.5 py-1 rounded-full ${t.is_active ? 'bg-emerald-500/15 text-emerald-400' : 'bg-slate-700 text-slate-500'}`}>
                    {t.is_active ? 'فعال' : 'غیرفعال'}
                  </span>
                </div>

                {t.domain && (
                  <div className="text-slate-400 text-xs mb-3">{t.domain}</div>
                )}

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400 flex items-center gap-1"><Users size={12} /> کاربران</span>
                    <span className="text-slate-300">{t.user_count} / {t.max_users}</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-1.5">
                    <div
                      className={`h-1.5 rounded-full transition-all ${usagePercent > 80 ? 'bg-red-500' : usagePercent > 60 ? 'bg-amber-500' : 'bg-indigo-500'}`}
                      style={{ width: `${usagePercent}%` }}
                    />
                  </div>
                </div>

                <div className="mt-3 text-slate-500 text-xs">
                  ایجاد: {t.created_at ? new Date(t.created_at).toLocaleDateString('fa-IR') : '—'}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {modal && (
        <Modal title={modal === 'create' ? 'مستاجر جدید' : 'ویرایش مستاجر'} onClose={() => setModal(null)}>
          <div className="space-y-4">
            {error && <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">{error}</div>}
            <F label="نام سازمان" name="name" placeholder="نام شرکت یا سازمان" />
            {modal === 'create' && <F label="شناسه (Slug)" name="slug" placeholder="company-slug" />}
            <F label="دامنه (اختیاری)" name="domain" placeholder="example.com" />
            <F label="پلن" name="plan" options={[
              { value: 'starter', label: 'پایه' },
              { value: 'professional', label: 'حرفه‌ای' },
              { value: 'enterprise', label: 'اینترپرایز' },
            ]} />
            <F label="حداکثر کاربر" name="max_users" type="number" placeholder="10" />
            {modal !== 'create' && (
              <F label="وضعیت" name="is_active" options={[{ value: 'true', label: 'فعال' }, { value: 'false', label: 'غیرفعال' }]} />
            )}
            <div className="flex gap-3 pt-2">
              <button onClick={save} disabled={saving}
                className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-sm font-medium transition-all">
                {saving ? 'در حال ذخیره...' : 'ذخیره'}
              </button>
              <button onClick={() => setModal(null)} className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm transition-all">
                انصراف
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
