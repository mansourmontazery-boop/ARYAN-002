import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, Box, Calculator, CheckCircle2, Download, FileCode2,
  FileCog, FileText, Info, Layers3, LockKeyhole, UploadCloud, Wind, X
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import api from '../api/client'

const MAX_FILE_BYTES = 25 * 1024 * 1024
const ALLOWED_EXTENSIONS = ['.rvt', '.rfa', '.ifc', '.obj', '.dwg', '.dxf']

const initialForm = {
  project_name: '',
  system_type: 'hvac',
  floor_area: 1000,
  airflow: 12000,
  duct_velocity: 6,
  water_flow: 2.5,
}

const WORKSTREAMS = [
  { key: 'revit', title: 'Revit', subtitle: '3D Model · MEP · Equipment · Coordination', status: 'active', icon: Box },
  { key: 'autocad', title: 'AutoCAD', subtitle: 'DWG · DXF · Plans · Sections · Details', status: 'active', icon: FileCode2 },
  { key: 'calculations', title: 'Engineering Calculations', subtitle: 'پارامترها و محاسبات اولیه', status: 'active', icon: Calculator },
  { key: 'clash', title: 'Clash Detection', subtitle: 'بررسی برخورد رشته‌ها', status: 'planned', icon: Layers3 },
  { key: 'takeoff', title: 'Quantity Takeoff', subtitle: 'متره و برآورد مصالح', status: 'planned', icon: FileCog },
  { key: 'reports', title: 'Reports', subtitle: 'HTML · JSON · ZIP', status: 'active', icon: FileText },
  { key: 'collaboration', title: 'Collaboration', subtitle: 'نسخه‌بندی و بازبینی تیمی', status: 'planned', icon: LockKeyhole },
]

function formatBytes(bytes) {
  if (!bytes) return '۰ بایت'
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function WorkstreamGrid() {
  return (
    <section className="mb-8" aria-label="زیرساخت طراحی مکانیک">
      <div className="flex items-center justify-between gap-3 mb-3">
        <div>
          <p className="text-xs font-mono tracking-wider text-cyan-300">MECHANICAL DESIGN WORKSPACE</p>
          <h2 className="text-lg font-bold text-white mt-1">فضای کاری طراحی مکانیک</h2>
        </div>
        <span className="text-[11px] text-slate-500 hidden sm:block">Revit / AutoCAD / Engineering Delivery</span>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-2">
        {WORKSTREAMS.map(({ key, title, subtitle, status, icon: Icon }) => {
          const active = status === 'active'
          return (
            <div
              key={key}
              className={`rounded-xl border p-3 min-h-[112px] ${
                active
                  ? 'bg-indigo-500/10 border-indigo-400/25'
                  : 'bg-slate-900/60 border-slate-800'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                  active ? 'bg-indigo-500/15 text-indigo-300' : 'bg-slate-800 text-slate-500'
                }`}>
                  <Icon size={16} />
                </div>
                {active
                  ? <CheckCircle2 size={14} className="text-emerald-300 mt-1" aria-label="فعال" />
                  : <span className="text-[9px] text-slate-500 mt-1">به‌زودی</span>}
              </div>
              <div className={`text-xs font-semibold mt-3 ${active ? 'text-slate-200' : 'text-slate-400'}`}>{title}</div>
              <div className="text-[10px] leading-relaxed text-slate-600 mt-1">{subtitle}</div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

function MechanicalModelPreview({ form, file }) {
  const scale = Math.max(0.7, Math.min(1.5, Number(form.airflow) / 12000))
  const label = file ? 'پیش‌نمایش هماهنگی مدل' : 'نمونه مدل سه‌بعدی تأسیسات'

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-700/60 bg-[#0b1220] min-h-[390px]">
      <div className="absolute top-4 right-4 z-10 flex items-center gap-2 text-xs text-slate-300">
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        {label}
      </div>
      <div className="absolute top-4 left-4 z-10 px-2 py-1 rounded-lg bg-slate-950/80 text-[10px] font-mono text-slate-500">
        MEP / 3D
      </div>
      <svg viewBox="0 0 620 420" className="w-full h-full min-h-[390px]" role="img" aria-label="پیش‌نمایش سه‌بعدی شماتیک تاسیسات مکانیکی">
        <defs>
          <linearGradient id="mechFloor" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#18253a" />
            <stop offset="1" stopColor="#0c1423" />
          </linearGradient>
          <filter id="mechGlow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <rect width="620" height="420" fill="url(#mechFloor)" />
        <g opacity="0.18" stroke="#64748b" strokeWidth="1">
          {Array.from({ length: 12 }).map((_, i) => <path key={`h-${i}`} d={`M0 ${45 + i * 30} L620 ${45 + i * 30}`} />)}
          {Array.from({ length: 18 }).map((_, i) => <path key={`v-${i}`} d={`M${20 + i * 36} 0 L${20 + i * 36} 420`} />)}
        </g>
        <g transform={`translate(18 ${24 - (scale - 1) * 20}) scale(${scale})`} filter="url(#mechGlow)" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M-10 76 H190 L270 42 H610" stroke="#a855f7" strokeWidth="13" opacity="0.4" />
          <path d="M-10 76 H190 L270 42 H610" stroke="#d8b4fe" strokeWidth="5" />
          <path d="M10 204 H132 L180 164 H372 L420 202 H620" stroke="#22c55e" strokeWidth="11" opacity="0.35" />
          <path d="M10 204 H132 L180 164 H372 L420 202 H620" stroke="#4ade80" strokeWidth="4" />
          <path d="M74 420 V270 L126 220 V44" stroke="#facc15" strokeWidth="10" opacity="0.3" />
          <path d="M74 420 V270 L126 220 V44" stroke="#fde047" strokeWidth="4" />
          <path d="M268 420 V295 L325 245 V100" stroke="#38bdf8" strokeWidth="8" opacity="0.35" />
          <path d="M268 420 V295 L325 245 V100" stroke="#7dd3fc" strokeWidth="3" />
          <path d="M440 420 V300 L500 250 V120" stroke="#fb7185" strokeWidth="9" opacity="0.3" />
          <path d="M440 420 V300 L500 250 V120" stroke="#fb7185" strokeWidth="4" />
          <path d="M-10 130 H120 V104 H260 V130 H360 V108 H610" stroke="#f97316" strokeWidth="4" />
          <path d="M-10 260 H108 V290 H232 V264 H368 V292 H610" stroke="#ef4444" strokeWidth="4" />
          <g stroke="#94a3b8" strokeWidth="2">
            <path d="M25 34 V112 H92" /><path d="M205 34 V112 H250" />
            <path d="M368 32 V92 H420" /><path d="M552 48 V112 H610" />
          </g>
          <g fill="#253653" stroke="#64748b" strokeWidth="2">
            <rect x="108" y="98" width="70" height="44" rx="5" />
            <rect x="346" y="83" width="76" height="49" rx="5" />
            <rect x="190" y="218" width="84" height="48" rx="5" />
            <rect x="468" y="228" width="74" height="45" rx="5" />
          </g>
          <g fill="#38bdf8" opacity="0.85">
            <rect x="123" y="109" width="39" height="7" rx="3" />
            <rect x="362" y="95" width="43" height="7" rx="3" />
            <rect x="208" y="230" width="48" height="7" rx="3" />
            <rect x="483" y="240" width="42" height="7" rx="3" />
          </g>
          <g stroke="#cbd5e1" strokeWidth="2" opacity="0.9">
            <path d="M65 76 v-20 M145 76 v-28 M292 42 v-22 M520 42 v-18" />
            <path d="M92 204 v-24 M230 164 v-26 M386 202 v-29 M545 202 v-20" />
          </g>
        </g>
        <g transform="translate(18 388)">
          <circle cx="7" cy="0" r="4" fill="#4ade80" /><text x="18" y="4" fill="#94a3b8" fontSize="11">کانال هوا</text>
          <circle cx="91" cy="0" r="4" fill="#d8b4fe" /><text x="102" y="4" fill="#94a3b8" fontSize="11">لوله‌کشی</text>
          <circle cx="173" cy="0" r="4" fill="#fde047" /><text x="184" y="4" fill="#94a3b8" fontSize="11">رایزر</text>
        </g>
      </svg>
    </div>
  )
}

function Step({ number, title, active, done }) {
  return (
    <div className={`flex items-center gap-3 ${active ? 'text-white' : 'text-slate-500'}`}>
      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border ${
        done ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300' :
          active ? 'bg-indigo-500/20 border-indigo-400/60 text-indigo-300' :
            'bg-slate-800 border-slate-700'
      }`}>
        {done ? <CheckCircle2 size={16} /> : number}
      </div>
      <span className="text-sm hidden sm:inline">{title}</span>
    </div>
  )
}

export default function MechanicalEngineering() {
  const { user } = useAuth()
  const [form, setForm] = useState(initialForm)
  const [file, setFile] = useState(null)
  const [job, setJob] = useState(null)
  const [history, setHistory] = useState([])
  const [step, setStep] = useState(1)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (user) api.get('/engineering/jobs').then(({ data }) => setHistory(data)).catch(() => {})
  }, [user])

  const preview = useMemo(() => {
    const airflow = Number(form.airflow) || 0
    const velocity = Number(form.duct_velocity) || 1
    const area = airflow / 3600 / velocity
    const height = Math.sqrt(area / 1.5) * 1000
    return {
      area: area.toFixed(2),
      width: Math.round(height * 1.5),
      height: Math.round(height),
      load: ((Number(form.floor_area) || 0) * (form.system_type === 'hvac' ? 0.12 : 0.08)).toFixed(1),
    }
  }, [form])

  const setField = (name, value) => setForm(current => ({ ...current, [name]: value }))

  const selectFile = (selected) => {
    setError('')
    if (!selected) return
    const extension = `.${selected.name.split('.').pop().toLowerCase()}`
    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      setError('فرمت مجاز: RVT، RFA، IFC، OBJ، DWG یا DXF')
      return
    }
    if (selected.size > MAX_FILE_BYTES) {
      setError('حجم فایل نباید بیشتر از ۲۵ مگابایت باشد')
      return
    }
    setFile(selected)
    setStep(2)
  }

  const readAsBase64 = (selected) => new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1] || '')
    reader.onerror = reject
    reader.readAsDataURL(selected)
  })

  const submitJob = async (event) => {
    event.preventDefault()
    setError('')
    if (!user) {
      setError('برای ارسال فایل و دریافت خروجی، ابتدا وارد حساب کاربری شوید.')
      return
    }
    if (!file) {
      setError('ابتدا فایل مدل رویت یا IFC را انتخاب کنید.')
      return
    }
    if (!form.project_name.trim()) {
      setError('نام پروژه را وارد کنید.')
      return
    }

    setSaving(true)
    try {
      const modelContent = await readAsBase64(file)
      const { data } = await api.post('/engineering/jobs', {
        ...form,
        project_name: form.project_name.trim(),
        model_filename: file.name,
        model_size: file.size,
        model_content: modelContent,
        floor_area: Number(form.floor_area),
        airflow: Number(form.airflow),
        duct_velocity: Number(form.duct_velocity),
        water_flow: Number(form.water_flow),
      })
      setJob(data)
      setHistory(current => [data, ...current.filter(item => item.id !== data.id)].slice(0, 20))
      setStep(3)
    } catch (requestError) {
      setError(requestError.response?.data?.detail || 'پردازش پروژه انجام نشد. دوباره تلاش کنید.')
    } finally {
      setSaving(false)
    }
  }

  const downloadOutput = async (kind) => {
    if (!job) return
    try {
      const response = await api.get(`/engineering/jobs/${job.id}/outputs/${kind}`, { responseType: 'blob' })
      const url = URL.createObjectURL(response.data)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = job.outputs[kind].name
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      URL.revokeObjectURL(url)
    } catch {
      setError('دانلود خروجی انجام نشد.')
    }
  }

  return (
    <div className="min-h-screen bg-[#060818] text-white p-4 sm:p-6 lg:p-8" dir="rtl">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-2 text-sm text-slate-500 mb-6">
          <Link to="/home" className="hover:text-indigo-300 transition-colors">خانه</Link>
          <ArrowRight size={14} />
          <Link to="/enterprise" className="hover:text-indigo-300 transition-colors">خدمات شرکت‌ها</Link>
          <ArrowRight size={14} />
          <span className="text-slate-300">تأسیسات مکانیکی</span>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-11 h-11 rounded-xl bg-cyan-500/15 border border-cyan-400/25 flex items-center justify-center">
                <Layers3 size={22} className="text-cyan-300" />
              </div>
              <span className="text-cyan-300 text-xs font-mono tracking-wider">ENGINEERING / MEP</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black">طراحی تأسیسات مکانیکی</h1>
            <p className="text-slate-400 mt-2 max-w-2xl leading-relaxed">
              مدل رویت را بارگذاری کنید، پیش‌نمایش هماهنگی سه‌بعدی بگیرید و خروجی پلان، مدل و محاسبات اولیه را تحویل بگیرید.
            </p>
          </div>
          <div className="flex items-center gap-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-200 text-xs max-w-sm">
            <Info size={17} className="flex-shrink-0" />
            خروجی محاسباتی برای بررسی اولیه است و پیش از اجرا باید توسط مهندس ذی‌صلاح تأیید شود.
          </div>
        </div>

        <WorkstreamGrid />

        <div className="flex items-center justify-between max-w-2xl mb-8">
          <Step number="۱" title="اطلاعات پروژه" active={step >= 1} done={step > 1} />
          <div className="h-px bg-slate-800 flex-1 mx-3" />
          <Step number="۲" title="مدل رویت و هماهنگی" active={step >= 2} done={step > 2} />
          <div className="h-px bg-slate-800 flex-1 mx-3" />
          <Step number="۳" title="دریافت خروجی" active={step >= 3} done={false} />
        </div>

        {error && (
          <div className="mb-5 flex items-center justify-between gap-3 p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-300 text-sm">
            <span>{error}</span>
            <button onClick={() => setError('')} aria-label="بستن پیام"><X size={16} /></button>
          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_410px] gap-6">
          <MechanicalModelPreview form={form} file={file} />

          <form onSubmit={submitJob} className="rounded-2xl bg-slate-900/80 border border-slate-700/60 p-5 space-y-4">
            <div className="flex items-center gap-2 mb-1">
              <Calculator size={18} className="text-indigo-300" />
              <h2 className="font-semibold">پارامترهای طراحی</h2>
            </div>

            <label className="block">
              <span className="block text-xs text-slate-400 mb-1.5">نام پروژه</span>
              <input value={form.project_name} onChange={e => setField('project_name', e.target.value)}
                placeholder="مثلاً مجتمع اداری آریان"
                className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2.5 text-sm text-white placeholder-slate-600 outline-none focus:border-indigo-500" />
            </label>

            <label className="block">
              <span className="block text-xs text-slate-400 mb-1.5">نوع سیستم</span>
              <select value={form.system_type} onChange={e => setField('system_type', e.target.value)}
                className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-500">
                <option value="hvac">تهویه مطبوع و HVAC</option>
                <option value="plumbing">آبرسانی و فاضلاب</option>
                <option value="fire">اطفاء حریق</option>
              </select>
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label>
                <span className="block text-xs text-slate-400 mb-1.5">زیربنا (m²)</span>
                <input type="number" min="1" value={form.floor_area} onChange={e => setField('floor_area', e.target.value)}
                  className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-500" />
              </label>
              <label>
                <span className="block text-xs text-slate-400 mb-1.5">دبی هوا (m³/h)</span>
                <input type="number" min="1" value={form.airflow} onChange={e => setField('airflow', e.target.value)}
                  className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-500" />
              </label>
              <label>
                <span className="block text-xs text-slate-400 mb-1.5">سرعت کانال (m/s)</span>
                <input type="number" min="0.5" step="0.1" value={form.duct_velocity} onChange={e => setField('duct_velocity', e.target.value)}
                  className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-500" />
              </label>
              <label>
                <span className="block text-xs text-slate-400 mb-1.5">دبی آب (L/s)</span>
                <input type="number" min="0.1" step="0.1" value={form.water_flow} onChange={e => setField('water_flow', e.target.value)}
                  className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-500" />
              </label>
            </div>

            <div className="rounded-xl bg-slate-800/60 border border-dashed border-slate-600 p-4">
              <div className="flex items-center gap-3">
                <UploadCloud size={20} className="text-indigo-300" />
                <div className="min-w-0 flex-1">
                  <div className="text-sm text-slate-200">فایل مدل</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">RVT / RFA / IFC تا ۲۵MB</div>
                </div>
                <label className="cursor-pointer px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-300 text-xs hover:bg-indigo-500/25 transition-colors">
                  انتخاب فایل
                  <input type="file" className="hidden" accept={ALLOWED_EXTENSIONS.join(',')} onChange={e => selectFile(e.target.files?.[0])} />
                </label>
              </div>
              {file && (
                <div className="mt-3 flex items-center gap-2 p-2 rounded-lg bg-slate-900/70">
                  <FileCog size={15} className="text-emerald-300" />
                  <span className="text-xs text-slate-300 truncate flex-1">{file.name}</span>
                  <span className="text-[10px] text-slate-500">{formatBytes(file.size)}</span>
                  <button type="button" onClick={() => setFile(null)} className="text-slate-500 hover:text-red-300" aria-label="حذف فایل"><X size={14} /></button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1">
              <div className="rounded-lg bg-slate-800/70 p-2 text-center">
                <div className="text-indigo-300 font-bold text-sm">{preview.width}×{preview.height}</div>
                <div className="text-[10px] text-slate-500 mt-0.5">ابعاد کانال mm</div>
              </div>
              <div className="rounded-lg bg-slate-800/70 p-2 text-center">
                <div className="text-cyan-300 font-bold text-sm">{preview.area}</div>
                <div className="text-[10px] text-slate-500 mt-0.5">سطح مقطع m²</div>
              </div>
              <div className="rounded-lg bg-slate-800/70 p-2 text-center">
                <div className="text-amber-300 font-bold text-sm">{preview.load}</div>
                <div className="text-[10px] text-slate-500 mt-0.5">بار تقریبی kW</div>
              </div>
            </div>

            {!user && (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <LockKeyhole size={14} />
                <span>برای پردازش و ذخیره پروژه، </span>
                <Link to="/login" className="text-indigo-300 hover:text-indigo-200">وارد شوید</Link>
              </div>
            )}
            <button type="submit" disabled={saving}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-violet-600 py-3 text-sm font-semibold hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 transition-all">
              {saving ? <><span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" /> در حال تولید خروجی...</> : <><Box size={17} /> پردازش پروژه و تولید خروجی</>}
            </button>
          </form>
        </div>

        {job && (
          <section className="mt-6 rounded-2xl bg-slate-900/80 border border-emerald-500/25 p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div>
                <div className="flex items-center gap-2 text-emerald-300 text-sm font-semibold">
                  <CheckCircle2 size={18} /> پروژه با موفقیت پردازش شد
                </div>
                <p className="text-slate-500 text-xs mt-1">{job.project_name} · {job.original_filename}</p>
              </div>
              <span className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-lg px-2.5 py-1">
                خروجی اولیه — نیازمند تأیید مهندس
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                { kind: 'model_3d', icon: Box, title: 'مدل سه‌بعدی', desc: 'OBJ · مدل هماهنگی اولیه' },
                { kind: 'plan_2d', icon: FileCode2, title: 'پلان دوبعدی', desc: 'DXF · قابل باز شدن در AutoCAD' },
                { kind: 'calculations', icon: FileText, title: 'محاسبات مهندسی', desc: 'JSON · گزارش پارامترها و فرضیات' },
              ].map(output => {
                const Icon = output.icon
                return (
                  <div key={output.kind} className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/60 border border-slate-700/50">
                    <div className="w-9 h-9 rounded-lg bg-indigo-500/15 flex items-center justify-center">
                      <Icon size={17} className="text-indigo-300" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-slate-200">{output.title}</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">{output.desc}</div>
                    </div>
                    <button onClick={() => downloadOutput(output.kind)} className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-indigo-500/20 transition-colors" aria-label={`دانلود ${output.title}`}>
                      <Download size={16} />
                    </button>
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {history.length > 0 && (
          <section className="mt-8">
            <h2 className="text-white font-semibold mb-3">پروژه‌های اخیر</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {history.slice(0, 6).map(item => (
                <button key={item.id} onClick={() => { setJob(item); setStep(3) }}
                  className="text-right p-3 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-indigo-500/40 transition-colors">
                  <div className="flex items-center gap-2">
                    <FileCog size={15} className="text-slate-500" />
                    <span className="text-sm text-slate-300 truncate">{item.project_name}</span>
                  </div>
                  <div className="text-[10px] text-slate-600 mt-2">{item.original_filename}</div>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}