import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle, ArrowRight, Box, Building2, Check, CheckCircle2, Download, FileCode2,
  FileText, Info, Layers3, LockKeyhole, Map, Package, Ruler, UploadCloud, X, Zap
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import api from '../api/client'

const MAX_FILE_BYTES = 25 * 1024 * 1024
const ACCEPTED = ['.rvt', '.rfa', '.ifc', '.dwg', '.dxf', '.pdf']
const DISCIPLINES = [
  { key: 'architecture', label: 'معماری', en: 'Architecture', color: '#a78bfa', icon: Building2, desc: 'پلان‌ها، فضاها و مدل اولیه ساختمان' },
  { key: 'structure', label: 'سازه', en: 'Structure', color: '#f59e0b', icon: Layers3, desc: 'مدل سازه، بارگذاری و دفترچه محاسبات' },
  { key: 'electrical', label: 'تأسیسات برقی', en: 'Electrical', color: '#38bdf8', icon: Zap, desc: 'روشنایی، پریزها، تابلو و رایزر' },
  { key: 'mechanical', label: 'تأسیسات مکانیکی', en: 'Mechanical', color: '#4ade80', icon: WindIcon, desc: 'HVAC، کانال‌کشی، لوله‌کشی و رایزر' },
]

function WindIcon({ size = 18, className = '' }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={className}><path d="M3 8h11a3 3 0 1 0-3-3" /><path d="M3 12h15a3 3 0 1 1-3 3" /><path d="M3 16h8a3 3 0 1 1-3 3" /></svg>
}

function Step({ number, title, active, complete }) {
  return (
    <div className={`flex items-center gap-2 ${active ? 'text-white' : 'text-slate-600'}`}>
      <div className={`w-8 h-8 rounded-full border flex items-center justify-center text-xs font-bold ${
        complete ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300' :
          active ? 'border-indigo-400/70 bg-indigo-500/20 text-indigo-200' : 'border-slate-700 bg-slate-800'
      }`}>
        {complete ? <Check size={15} /> : number}
      </div>
      <span className="text-sm hidden sm:inline">{title}</span>
    </div>
  )
}

function BuildingPreview({ form, hasPlan }) {
  const floors = Math.max(1, Math.min(8, Number(form.floors) || 1))
  const floorHeight = 250 / floors
  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-700/60 bg-[#0b1220] min-h-[430px]">
      <div className="absolute top-4 right-4 z-10 flex items-center gap-2 text-xs text-slate-300">
        <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
        پیش‌نمایش کانسپت ساختمان
      </div>
      <div className="absolute top-4 left-4 z-10 px-2 py-1 rounded-lg bg-slate-950/80 text-[10px] font-mono text-slate-500">BIM / COORDINATION</div>
      <svg viewBox="0 0 620 450" className="w-full h-full min-h-[430px]" role="img" aria-label="پیش‌نمایش شماتیک مدل ساختمان">
        <defs>
          <linearGradient id="buildingSky" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#172a46" /><stop offset="1" stopColor="#0b1424" /></linearGradient>
          <linearGradient id="buildingGlass" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#38bdf8" stopOpacity=".55" /><stop offset="1" stopColor="#6366f1" stopOpacity=".18" /></linearGradient>
        </defs>
        <rect width="620" height="450" fill="url(#buildingSky)" />
        <g opacity=".14" stroke="#94a3b8">
          {Array.from({ length: 11 }).map((_, i) => <path key={`grid-${i}`} d={`M0 ${40 + i * 38}H620`} />)}
          {Array.from({ length: 16 }).map((_, i) => <path key={`gridv-${i}`} d={`M${20 + i * 40} 0 V450`} />)}
        </g>
        <g transform="translate(118 82)">
          <path d="M0 40 L130 0 L390 52 L260 100 Z" fill="#334155" stroke="#94a3b8" strokeWidth="2" />
          <path d="M0 40 V310 L260 370 V100 Z" fill="#17243a" stroke="#64748b" strokeWidth="2" />
          <path d="M260 100 V370 L390 322 V52 Z" fill="#203452" stroke="#64748b" strokeWidth="2" />
          {Array.from({ length: floors }).map((_, i) => {
            const y = 112 + i * floorHeight
            return (
              <g key={`floor-${i}`}>
                <path d={`M0 ${y} L260 ${y + 60} L390 ${y + 12}`} fill="none" stroke="#64748b" strokeWidth="1.5" />
                <path d={`M30 ${y + 12} L88 ${y + 25} L88 ${y + floorHeight - 5} L30 ${y + floorHeight - 18}Z`} fill="url(#buildingGlass)" stroke="#38bdf8" strokeWidth="1" />
                <path d={`M112 ${y + 31} L168 ${y + 44} L168 ${y + floorHeight + 13} L112 ${y + floorHeight}Z`} fill="url(#buildingGlass)" stroke="#a78bfa" strokeWidth="1" />
                <path d={`M287 ${y + 12} L350 ${y - 8} L350 ${y + floorHeight - 8} L287 ${y + floorHeight + 12}Z`} fill="#4ade80" fillOpacity=".18" stroke="#4ade80" strokeWidth="1" />
              </g>
            )
          })}
          <path d="M210 58 V353" stroke="#f59e0b" strokeWidth="5" opacity=".75" />
          <path d="M220 60 V355" stroke="#4ade80" strokeWidth="4" opacity=".75" />
          <path d="M230 62 V357" stroke="#38bdf8" strokeWidth="3" opacity=".75" />
        </g>
        <g transform="translate(20 414)">
          <circle cx="6" cy="0" r="4" fill="#a78bfa" /><text x="18" y="4" fill="#94a3b8" fontSize="11">مدل معماری</text>
          <circle cx="100" cy="0" r="4" fill="#f59e0b" /><text x="112" y="4" fill="#94a3b8" fontSize="11">سازه</text>
          <circle cx="162" cy="0" r="4" fill="#4ade80" /><text x="174" y="4" fill="#94a3b8" fontSize="11">MEP</text>
          {hasPlan && <text x="500" y="4" fill="#34d399" fontSize="11" textAnchor="end">نقشه معماری بارگذاری شد</text>}
        </g>
      </svg>
    </div>
  )
}

export default function DesignPackage() {
  const { user } = useAuth()
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({
    project_name: '', building_type: 'مسکونی', city: 'تهران', floors: 3,
    floor_area: 1000, floor_height: 3.2, soil_type: 'نوع ۳',
  })
  const [architectureFile, setArchitectureFile] = useState(null)
  const [hasPlan, setHasPlan] = useState(false)
  const [job, setJob] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (user) api.get('/engineering/jobs').catch(() => {})
  }, [user])

  const setField = (key, value) => setForm(current => ({ ...current, [key]: value }))
  const totalArea = useMemo(() => (Number(form.floor_area) || 0) * (Number(form.floors) || 0), [form.floor_area, form.floors])

  const selectArchitecture = (selected) => {
    setError('')
    if (!selected) return
    const extension = `.${selected.name.split('.').pop().toLowerCase()}`
    if (!ACCEPTED.includes(extension)) return setError('فرمت مجاز نقشه: RVT، RFA، IFC، DWG، DXF یا PDF')
    if (selected.size > MAX_FILE_BYTES) return setError('حجم نقشه نباید بیشتر از ۲۵ مگابایت باشد')
    setArchitectureFile(selected)
    setHasPlan(true)
    setStep(2)
  }

  const readAsBase64 = file => new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1] || '')
    reader.onerror = reject
    reader.readAsDataURL(file)
  })

  const createPackage = async () => {
    setError('')
    if (!user) return setError('برای دریافت و ذخیره پکیج، ابتدا وارد حساب کاربری شوید.')
    if (!form.project_name.trim()) return setError('نام پروژه را وارد کنید.')
    setSaving(true)
    try {
      const content = architectureFile ? await readAsBase64(architectureFile) : null
      const { data } = await api.post('/engineering/packages', {
        ...form,
        project_name: form.project_name.trim(),
        floors: Number(form.floors),
        floor_area: Number(form.floor_area),
        floor_height: Number(form.floor_height),
        has_architecture_plan: hasPlan,
        architecture_filename: architectureFile?.name || null,
        architecture_size: architectureFile?.size || 0,
        architecture_content: content,
        disciplines: DISCIPLINES.map(item => item.key),
      })
      setJob(data)
      setStep(3)
    } catch (requestError) {
      setError(requestError.response?.data?.detail || 'تولید پکیج انجام نشد. دوباره تلاش کنید.')
    } finally {
      setSaving(false)
    }
  }

  const download = async (discipline, kind) => {
    if (!job) return
    try {
      const response = await api.get(`/engineering/packages/${job.id}/outputs/${discipline}/${kind}`, { responseType: 'blob' })
      const url = URL.createObjectURL(response.data)
      const anchor = document.createElement('a')
      anchor.href = url
      const output = discipline === 'package' ? job.outputs.package : discipline === 'project' ? job.outputs[kind] : job.outputs[discipline][kind]
      anchor.download = output.name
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
          <Link to="/home" className="hover:text-indigo-300">خانه</Link><ArrowRight size={14} />
          <Link to="/enterprise" className="hover:text-indigo-300">خدمات شرکت‌ها</Link><ArrowRight size={14} />
          <span className="text-slate-300">پکیج طراحی ساختمان</span>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-11 h-11 rounded-xl bg-indigo-500/15 border border-indigo-400/25 flex items-center justify-center"><Package size={22} className="text-indigo-300" /></div>
              <span className="text-indigo-300 text-xs font-mono tracking-wider">ARYAN / BUILDING DESIGN PACKAGE</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black">پکیج کامل طراحی ساختمان</h1>
            <p className="text-slate-400 mt-2 max-w-2xl leading-relaxed">شما اطلاعات ساختمان را می‌دهید؛ ما معماری، سازه، تأسیسات برقی و مکانیکی را با خروجی‌های ۳بعدی، ۲بعدی و دفترچه محاسبات آماده می‌کنیم.</p>
          </div>
          <div className="flex items-center gap-2 p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-200 text-xs max-w-sm"><Info size={17} className="flex-shrink-0" />اگر فقط نقشه معماری دارید، همان را بارگذاری کنید تا سه بخش دیگر به آن اضافه شود.</div>
        </div>

        <div className="flex items-center max-w-3xl mb-8">
          <Step number="۱" title="اطلاعات ساختمان" active={step >= 1} complete={step > 1} />
          <div className="h-px bg-slate-800 flex-1 mx-3" />
          <Step number="۲" title="ورودی معماری و تأیید" active={step >= 2} complete={step > 2} />
          <div className="h-px bg-slate-800 flex-1 mx-3" />
          <Step number="۳" title="تحویل پکیج" active={step >= 3} complete={false} />
        </div>

        {error && <div className="mb-5 flex items-center justify-between gap-3 p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-300 text-sm"><span>{error}</span><button onClick={() => setError('')} aria-label="بستن"><X size={16} /></button></div>}

        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_420px] gap-6">
          <BuildingPreview form={form} hasPlan={hasPlan} />
          <div className="rounded-2xl bg-slate-900/80 border border-slate-700/60 p-5">
            {step < 3 ? (
              <>
                <div className="flex items-center gap-2 mb-5"><Map size={18} className="text-indigo-300" /><h2 className="font-semibold">فرم اطلاعات ساختمان</h2></div>
                <div className="space-y-4">
                  <label className="block"><span className="block text-xs text-slate-400 mb-1.5">نام پروژه</span><input value={form.project_name} onChange={e => setField('project_name', e.target.value)} placeholder="مثلاً مجتمع مسکونی آریان" className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2.5 text-sm text-white placeholder-slate-600 outline-none focus:border-indigo-500" /></label>
                  <div className="grid grid-cols-2 gap-3">
                    <label><span className="block text-xs text-slate-400 mb-1.5">کاربری</span><select value={form.building_type} onChange={e => setField('building_type', e.target.value)} className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2.5 text-sm text-white outline-none"><option>مسکونی</option><option>اداری</option><option>تجاری</option><option>صنعتی</option></select></label>
                    <label><span className="block text-xs text-slate-400 mb-1.5">شهر / موقعیت</span><input value={form.city} onChange={e => setField('city', e.target.value)} className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-500" /></label>
                    <label><span className="block text-xs text-slate-400 mb-1.5">تعداد طبقات</span><input type="number" min="1" value={form.floors} onChange={e => setField('floors', e.target.value)} className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-500" /></label>
                    <label><span className="block text-xs text-slate-400 mb-1.5">زیربنای هر طبقه (m²)</span><input type="number" min="1" value={form.floor_area} onChange={e => setField('floor_area', e.target.value)} className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-500" /></label>
                    <label><span className="block text-xs text-slate-400 mb-1.5">ارتفاع طبقه (m)</span><input type="number" min="2" step="0.1" value={form.floor_height} onChange={e => setField('floor_height', e.target.value)} className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-500" /></label>
                    <label><span className="block text-xs text-slate-400 mb-1.5">دسته خاک</span><select value={form.soil_type} onChange={e => setField('soil_type', e.target.value)} className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2.5 text-sm text-white outline-none"><option>نوع ۱</option><option>نوع ۲</option><option>نوع ۳</option><option>نوع ۴</option></select></label>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-800/60 border border-dashed border-slate-600">
                    <div className="flex items-start gap-3">
                      <UploadCloud size={20} className="text-indigo-300 mt-0.5" />
                      <div className="flex-1"><div className="text-sm text-slate-200">نقشه معماری (اختیاری)</div><div className="text-[11px] text-slate-500 mt-1">اگر نقشه دارید، RVT، IFC، DWG، DXF یا PDF تا ۲۵MB</div></div>
                      <label className="cursor-pointer px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-300 text-xs hover:bg-indigo-500/25">بارگذاری<input type="file" className="hidden" accept={ACCEPTED.join(',')} onChange={e => selectArchitecture(e.target.files?.[0])} /></label>
                    </div>
                    {architectureFile && <div className="mt-3 flex items-center gap-2 p-2 rounded-lg bg-slate-900/70"><FileText size={15} className="text-emerald-300" /><span className="text-xs text-slate-300 truncate flex-1">{architectureFile.name}</span><button type="button" onClick={() => { setArchitectureFile(null); setHasPlan(false) }} className="text-slate-500 hover:text-red-300"><X size={14} /></button></div>}
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500"><span>زیربنای کل محاسبه‌شده: <b className="text-slate-300">{totalArea.toLocaleString('fa-IR')} m²</b></span><span>۴ رشته طراحی</span></div>
                  <button onClick={() => { if (!form.project_name.trim()) setError('نام پروژه را وارد کنید.'); else { setError(''); setStep(2) } }} className="w-full rounded-xl bg-gradient-to-l from-indigo-600 to-violet-600 py-3 text-sm font-semibold hover:from-indigo-500 hover:to-violet-500">ادامه و تأیید ورودی‌ها</button>
                </div>
              </>
            ) : (
              <div>
                <div className="flex items-center gap-2 mb-2"><CheckCircle2 size={18} className="text-emerald-300" /><h2 className="font-semibold">{job ? 'پکیج آماده تحویل است' : 'رشته‌های پکیج طراحی'}</h2></div>
                <p className="text-xs text-slate-500 mb-5">{job ? 'هر خروجی را جداگانه دانلود کنید یا کل پروژه را به صورت ZIP بگیرید.' : 'بر اساس ورودی شما، این چهار بخش به صورت هماهنگ طراحی می‌شوند.'}</p>
                <div className="space-y-2.5">
                  {DISCIPLINES.map(item => {
                    const Icon = item.icon
                    return <div key={item.key} className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/60 border border-slate-700/50"><div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: `${item.color}20` }}><Icon size={17} style={{ color: item.color }} /></div><div className="flex-1 min-w-0"><div className="text-sm text-slate-200">{item.label}</div><div className="text-[10px] text-slate-500 truncate">{item.desc}</div></div>{job ? <div className="flex items-center gap-1"><button onClick={() => download(item.key, 'model_3d')} title="مدل ۳بعدی" className="p-1.5 rounded-lg text-indigo-300 hover:bg-indigo-500/20"><Box size={15} /></button><button onClick={() => download(item.key, 'plan_2d')} title="پلان ۲بعدی" className="p-1.5 rounded-lg text-cyan-300 hover:bg-cyan-500/20"><FileCode2 size={15} /></button><button onClick={() => download(item.key, 'calculations')} title="دفترچه محاسبات" className="p-1.5 rounded-lg text-amber-300 hover:bg-amber-500/20"><FileText size={15} /></button></div> : <CheckCircle2 size={16} className="text-emerald-400" />}</div>
                  })}
                </div>
                {!user && <div className="flex items-center gap-2 text-xs text-slate-500 mt-4"><LockKeyhole size={14} />برای ساخت پکیج <Link to="/login" className="text-indigo-300">وارد شوید</Link></div>}
                 {!job ? <button onClick={createPackage} disabled={saving} className="w-full mt-5 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-violet-600 py-3 text-sm font-semibold disabled:opacity-50">{saving ? <><span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" /> در حال طراحی پکیج...</> : <><Package size={17} /> شروع طراحی چهار رشته</>}</button> : <><button onClick={() => download('package', 'package')} className="w-full mt-5 flex items-center justify-center gap-2 rounded-xl bg-emerald-600/80 hover:bg-emerald-500 py-3 text-sm font-semibold"><Download size={17} /> دانلود کل پکیج ZIP</button><div className="grid grid-cols-2 gap-2 mt-2"><button onClick={() => download('project', 'clash_detection')} className="flex items-center justify-center gap-2 rounded-lg border border-amber-500/25 bg-amber-500/10 py-2 text-[11px] text-amber-200 hover:bg-amber-500/20"><AlertTriangle size={14} /> گزارش Clash</button><button onClick={() => download('project', 'quantity_takeoff')} className="flex items-center justify-center gap-2 rounded-lg border border-cyan-500/25 bg-cyan-500/10 py-2 text-[11px] text-cyan-200 hover:bg-cyan-500/20"><Ruler size={14} /> Quantity Takeoff</button></div></>}
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
           {[['۳بعدی', 'مدل هماهنگ هر رشته', Box], ['۲بعدی', 'پلان قابل استفاده در CAD', FileCode2], ['محاسبات', 'دفترچه اولیه هر بخش', FileText], ['Clash', 'ماتریس کنترل اولیه', AlertTriangle], ['متره', 'برآورد اولیه مصالح', Ruler]].map(([title, desc, Icon]) => <div key={title} className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/50 p-3"><Icon size={17} className="text-slate-500" /><div><div className="text-xs text-slate-300">{title}</div><div className="text-[10px] text-slate-600 mt-0.5">{desc}</div></div></div>)}
        </div>
      </div>
    </div>
  )
}