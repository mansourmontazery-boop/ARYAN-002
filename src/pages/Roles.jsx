import { useState, useEffect } from 'react'
import api from '../api/client'
import { Shield, Plus, Edit2, Trash2, X, Check } from 'lucide-react'

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-slate-700 sticky top-0 bg-slate-900 z-10">
          <h3 className="text-white font-semibold">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white"><X size={20} /></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

const permissionGroups = {
  'کاربران': ['users:read', 'users:create', 'users:update', 'users:delete'],
  'نقش‌ها': ['roles:read', 'roles:create', 'roles:update', 'roles:delete'],
  'مستاجرین': ['tenants:read', 'tenants:create', 'tenants:update', 'tenants:delete'],
  'گزارش‌ها': ['reports:read', 'reports:create'],
  'اعلان‌ها': ['notifications:read', 'notifications:manage'],
  'آنالیتیکس': ['analytics:read'],
  'تنظیمات': ['settings:manage'],
}

const permLabels = {
  'users:read': 'مشاهده', 'users:create': 'ایجاد', 'users:update': 'ویرایش', 'users:delete': 'حذف',
  'roles:read': 'مشاهده', 'roles:create': 'ایجاد', 'roles:update': 'ویرایش', 'roles:delete': 'حذف',
  'tenants:read': 'مشاهده', 'tenants:create': 'ایجاد', 'tenants:update': 'ویرایش', 'tenants:delete': 'حذف',
  'reports:read': 'مشاهده', 'reports:create': 'ایجاد',
  'notifications:read': 'مشاهده', 'notifications:manage': 'مدیریت',
  'analytics:read': 'مشاهده',
  'settings:manage': 'مدیریت',
}

export default function Roles() {
  const [roles, setRoles] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({ name: '', description: '', permissions: [] })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const load = () => {
    setLoading(true)
    api.get('/roles/').then(r => setRoles(r.data)).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const openCreate = () => {
    setForm({ name: '', description: '', permissions: [] })
    setError('')
    setModal('create')
  }

  const openEdit = (role) => {
    setForm({ name: role.name, description: role.description || '', permissions: [...(role.permissions || [])] })
    setError('')
    setModal({ type: 'edit', roleId: role.id })
  }

  const togglePerm = (perm) => {
    setForm(p => ({
      ...p,
      permissions: p.permissions.includes(perm)
        ? p.permissions.filter(x => x !== perm)
        : [...p.permissions, perm]
    }))
  }

  const toggleGroup = (perms) => {
    const allSelected = perms.every(p => form.permissions.includes(p))
    setForm(prev => ({
      ...prev,
      permissions: allSelected
        ? prev.permissions.filter(p => !perms.includes(p))
        : [...new Set([...prev.permissions, ...perms])]
    }))
  }

  const save = async () => {
    setSaving(true)
    setError('')
    try {
      if (modal === 'create') {
        await api.post('/roles/', form)
      } else {
        await api.put(`/roles/${modal.roleId}`, form)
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
    if (!confirm('حذف این نقش؟')) return
    try { await api.delete(`/roles/${id}`); load() } catch (e) { alert(e.response?.data?.detail || 'خطا') }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">نقش‌ها و دسترسی‌ها</h1>
          <p className="text-slate-400 text-sm mt-1">مدیریت سطوح دسترسی کاربران</p>
        </div>
        <button onClick={openCreate} className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm rounded-xl font-medium transition-all shadow-lg shadow-indigo-500/20">
          <Plus size={16} />
          نقش جدید
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {roles.map(role => (
            <div key={role.id} className="bg-slate-900 border border-slate-700/50 rounded-2xl p-5 hover:border-indigo-500/30 transition-all">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center">
                    <Shield size={18} className="text-indigo-400" />
                  </div>
                  <div>
                    <div className="text-white font-medium">{role.name}</div>
                    <div className="text-slate-500 text-xs">{role.user_count} کاربر</div>
                  </div>
                </div>
                <div className="flex gap-1.5">
                  {!role.is_system && (
                    <>
                      <button onClick={() => openEdit(role)} className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-400 hover:bg-indigo-500/10 transition-all">
                        <Edit2 size={14} />
                      </button>
                      <button onClick={() => remove(role.id)} className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all">
                        <Trash2 size={14} />
                      </button>
                    </>
                  )}
                  {role.is_system && (
                    <span className="text-xs bg-amber-500/15 text-amber-400 px-2 py-0.5 rounded-full">سیستم</span>
                  )}
                </div>
              </div>

              {role.description && (
                <p className="text-slate-400 text-xs mb-3">{role.description}</p>
              )}

              <div className="flex flex-wrap gap-1">
                {(role.permissions || []).slice(0, 5).map(p => (
                  <span key={p} className="text-xs bg-slate-800 text-slate-400 px-2 py-0.5 rounded-lg">{p}</span>
                ))}
                {(role.permissions || []).length > 5 && (
                  <span className="text-xs bg-slate-800 text-slate-500 px-2 py-0.5 rounded-lg">
                    +{role.permissions.length - 5}
                  </span>
                )}
                {(role.permissions || []).length === 0 && (
                  <span className="text-slate-600 text-xs">بدون دسترسی</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <Modal title={modal === 'create' ? 'نقش جدید' : 'ویرایش نقش'} onClose={() => setModal(null)}>
          <div className="space-y-4">
            {error && <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">{error}</div>}

            <div>
              <label className="block text-slate-300 text-sm mb-1.5">نام نقش</label>
              <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                placeholder="مثال: مدیر فروش"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-slate-300 text-sm focus:outline-none focus:border-indigo-500 transition-all" />
            </div>

            <div>
              <label className="block text-slate-300 text-sm mb-1.5">توضیحات</label>
              <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                rows={2} placeholder="توضیحات اختیاری"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-slate-300 text-sm focus:outline-none focus:border-indigo-500 transition-all resize-none" />
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="text-slate-300 text-sm">دسترسی‌ها</label>
                <span className="text-indigo-400 text-xs">{form.permissions.length} انتخاب شده</span>
              </div>
              <div className="space-y-3">
                {Object.entries(permissionGroups).map(([group, perms]) => {
                  const allSelected = perms.every(p => form.permissions.includes(p))
                  const someSelected = perms.some(p => form.permissions.includes(p))
                  return (
                    <div key={group} className="bg-slate-800/50 rounded-xl p-3">
                      <div className="flex items-center gap-2 mb-2">
                        <button onClick={() => toggleGroup(perms)}
                          className={`w-4 h-4 rounded flex items-center justify-center border transition-all ${allSelected ? 'bg-indigo-500 border-indigo-500' : someSelected ? 'bg-indigo-500/50 border-indigo-400' : 'border-slate-600'}`}>
                          {allSelected && <Check size={10} className="text-white" />}
                        </button>
                        <span className="text-slate-300 text-sm font-medium">{group}</span>
                      </div>
                      <div className="flex flex-wrap gap-2 mr-6">
                        {perms.map(p => (
                          <button key={p} onClick={() => togglePerm(p)}
                            className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg border transition-all ${
                              form.permissions.includes(p)
                                ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-300'
                                : 'bg-slate-700/50 border-slate-600 text-slate-400 hover:border-slate-500'
                            }`}>
                            {form.permissions.includes(p) && <Check size={10} />}
                            {permLabels[p] || p.split(':')[1]}
                          </button>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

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
