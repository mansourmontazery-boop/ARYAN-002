import { useState, useEffect } from 'react'
import api from '../api/client'
import { useAuth } from '../contexts/AuthContext'
import { UserPlus, Search, Edit2, Trash2, X, Check, ChevronLeft, ChevronRight } from 'lucide-react'

const planColor = { active: 'bg-emerald-500/20 text-emerald-400', inactive: 'bg-slate-700 text-slate-400' }

function Badge({ active }) {
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${active ? 'bg-emerald-500/15 text-emerald-400' : 'bg-slate-700 text-slate-400'}`}>
      {active ? 'فعال' : 'غیرفعال'}
    </span>
  )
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

export default function Users() {
  const { user: me } = useAuth()
  const [users, setUsers] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [roles, setRoles] = useState([])
  const [tenants, setTenants] = useState([])
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({})
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const limit = 10

  const load = () => {
    setLoading(true)
    api.get(`/users/?skip=${page * limit}&limit=${limit}&search=${search}`)
      .then(r => { setUsers(r.data.users); setTotal(r.data.total) })
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    Promise.all([
      api.get('/roles/'),
      me?.is_superadmin ? api.get('/tenants/') : Promise.resolve({ data: [] })
    ]).then(([r, t]) => { setRoles(r.data); setTenants(t.data) })
  }, [])

  useEffect(() => { load() }, [page, search])

  const openCreate = () => {
    setForm({ username: '', email: '', full_name: '', password: '', tenant_id: me?.tenant_id || '', role_ids: [] })
    setError('')
    setModal('create')
  }

  const openEdit = (u) => {
    setForm({ full_name: u.full_name || '', email: u.email, is_active: u.is_active, role_ids: [], tenant_id: u.tenant_id })
    setError('')
    setModal({ type: 'edit', userId: u.id })
  }

  const save = async () => {
    setSaving(true)
    setError('')
    try {
      if (modal === 'create') {
        await api.post('/users/', { ...form, role_ids: form.role_ids || [] })
      } else {
        await api.put(`/users/${modal.userId}`, form)
      }
      setModal(null)
      load()
    } catch (e) {
      setError(e.response?.data?.detail || 'خطا در ذخیره')
    } finally {
      setSaving(false)
    }
  }

  const remove = async (id) => {
    if (!confirm('آیا از حذف این کاربر اطمینان دارید؟')) return
    try { await api.delete(`/users/${id}`); load() } catch (e) { alert(e.response?.data?.detail || 'خطا') }
  }

  const totalPages = Math.ceil(total / limit)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">مدیریت کاربران</h1>
          <p className="text-slate-400 text-sm mt-1">{total} کاربر ثبت شده</p>
        </div>
        <button onClick={openCreate} className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm rounded-xl font-medium transition-all shadow-lg shadow-indigo-500/20">
          <UserPlus size={16} />
          افزودن کاربر
        </button>
      </div>

      {/* Search */}
      <div className="bg-slate-900 border border-slate-700/50 rounded-2xl p-4">
        <div className="relative max-w-sm">
          <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(0) }}
            placeholder="جستجو در کاربران..."
            className="w-full bg-slate-800 border border-slate-700 rounded-xl pr-9 pl-4 py-2.5 text-sm text-slate-300 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-slate-900 border border-slate-700/50 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700/50">
                {['کاربر', 'ایمیل', 'مستاجر', 'نقش', 'وضعیت', 'ورود اخیر', 'عملیات'].map(h => (
                  <th key={h} className="text-right text-slate-400 text-xs font-medium px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="text-center py-12 text-slate-500">در حال بارگذاری...</td></tr>
              ) : users.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-12 text-slate-500">کاربری یافت نشد</td></tr>
              ) : users.map(u => (
                <tr key={u.id} className="border-b border-slate-800 hover:bg-slate-800/30 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                        {(u.full_name || u.username)?.[0]?.toUpperCase()}
                      </div>
                      <div>
                        <div className="text-white text-sm font-medium">{u.full_name || u.username}</div>
                        <div className="text-slate-500 text-xs">@{u.username}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-300 text-sm">{u.email}</td>
                  <td className="px-4 py-3">
                    {u.tenant_name ? (
                      <span className="text-xs bg-blue-500/15 text-blue-400 px-2 py-0.5 rounded-full">{u.tenant_name}</span>
                    ) : <span className="text-slate-600 text-xs">—</span>}
                  </td>
                  <td className="px-4 py-3">
                    {u.roles?.length ? (
                      <span className="text-xs bg-violet-500/15 text-violet-400 px-2 py-0.5 rounded-full">{u.roles[0]}</span>
                    ) : <span className="text-slate-600 text-xs">—</span>}
                    {u.is_superadmin && (
                      <span className="mr-1 text-xs bg-amber-500/15 text-amber-400 px-2 py-0.5 rounded-full">سوپرادمین</span>
                    )}
                  </td>
                  <td className="px-4 py-3"><Badge active={u.is_active} /></td>
                  <td className="px-4 py-3 text-slate-500 text-xs">
                    {u.last_login ? new Date(u.last_login).toLocaleDateString('fa-IR') : 'هرگز'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(u)} className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 transition-all">
                        <Edit2 size={14} />
                      </button>
                      {u.id !== me?.id && (
                        <button onClick={() => remove(u.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all">
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-700/50">
            <span className="text-slate-400 text-sm">صفحه {page + 1} از {totalPages}</span>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}
                className="p-2 rounded-lg bg-slate-800 disabled:opacity-40 hover:bg-slate-700 text-slate-300 transition-all">
                <ChevronRight size={16} />
              </button>
              <button onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1}
                className="p-2 rounded-lg bg-slate-800 disabled:opacity-40 hover:bg-slate-700 text-slate-300 transition-all">
                <ChevronLeft size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      {modal && (
        <Modal title={modal === 'create' ? 'افزودن کاربر' : 'ویرایش کاربر'} onClose={() => setModal(null)}>
          <div className="space-y-4">
            {error && <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">{error}</div>}

            {modal === 'create' && (
              <>
                <InputField label="نام کاربری" value={form.username} onChange={v => setForm(p => ({ ...p, username: v }))} placeholder="username" />
                <InputField label="رمز عبور" type="password" value={form.password} onChange={v => setForm(p => ({ ...p, password: v }))} placeholder="حداقل ۸ کاراکتر" />
              </>
            )}
            <InputField label="نام کامل" value={form.full_name} onChange={v => setForm(p => ({ ...p, full_name: v }))} placeholder="نام و نام خانوادگی" />
            <InputField label="ایمیل" value={form.email} onChange={v => setForm(p => ({ ...p, email: v }))} placeholder="email@example.com" />

            {modal !== 'create' && (
              <div>
                <label className="block text-slate-300 text-sm mb-1.5">وضعیت</label>
                <select value={form.is_active ? 'true' : 'false'} onChange={e => setForm(p => ({ ...p, is_active: e.target.value === 'true' }))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-slate-300 text-sm focus:outline-none focus:border-indigo-500">
                  <option value="true">فعال</option>
                  <option value="false">غیرفعال</option>
                </select>
              </div>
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

function InputField({ label, value, onChange, placeholder, type = 'text' }) {
  return (
    <div>
      <label className="block text-slate-300 text-sm mb-1.5">{label}</label>
      <input type={type} value={value || ''} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-slate-300 text-sm focus:outline-none focus:border-indigo-500 transition-all placeholder-slate-600" />
    </div>
  )
}
