import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGeo } from '../contexts/GeoContext'
import api from '../api/client'
import HomeHeader from '../components/HomeHeader'
import {
  Zap, ShoppingBag, TrendingUp, Users, Building2, MessageSquare,
  Newspaper, FlaskConical, Info, Mail, Trophy, Briefcase, Radio,
  ArrowLeft, ArrowRight, Star, Shield, Globe2, Lock
} from 'lucide-react'

const MODULES = [
  {
    id: 'store', title: 'فروشگاه ARYAN', titleEn: 'ARYAN Store',
    icon: ShoppingBag, color: '#10b981', glow: '#10b98133',
    desc: 'خرید و فروش محصولات صنعتی، ساختمانی و کالاهای متنوع',
    status: 'coming', path: '/store', chapter: 'فصل پنجم'
  },
  {
    id: 'exchange', title: 'صرافی ARYAN', titleEn: 'ARYAN Exchange',
    icon: TrendingUp, color: '#f59e0b', glow: '#f59e0b33',
    desc: 'معاملات رمزارز، طلا، نفت و ارزهای بین‌المللی با نمودار زنده',
    status: 'coming', path: '/exchange', chapter: 'فصل یازدهم'
  },
  {
    id: 'crypto', title: 'رمزارز ARYAN', titleEn: 'ARYAN Crypto',
    icon: Zap, color: '#8b5cf6', glow: '#8b5cf633',
    desc: 'کوین بومی پلتفرم — پاداش، تسویه B2B و معاملات جهانی',
    status: 'coming', path: '/crypto', chapter: 'فصل سوم'
  },
  {
    id: 'social', title: 'شبکه اجتماعی', titleEn: 'Social Network',
    icon: Users, color: '#ec4899', glow: '#ec489933',
    desc: 'ترکیب اینستاگرام، واتساپ و تلگرام با پاداش رمزارزی',
    status: 'coming', path: '/social', chapter: 'فصل نهم'
  },
  {
    id: 'company', title: 'خدمات شرکت‌ها', titleEn: 'Company Services',
    icon: Building2, color: '#3b82f6', glow: '#3b82f633',
    desc: 'DCC AI، CRM، مدیریت پروژه، مهندسی و خدمات حقوقی',
    status: 'active', path: '/enterprise', chapter: 'فصل هشتم'
  },
  {
    id: 'customer_club', title: 'باشگاه مشتریان', titleEn: 'Customer Club',
    icon: Trophy, color: '#f97316', glow: '#f9731633',
    desc: 'سطوح VIP، طلایی، نقره‌ای — رقابت فصلی و جوایز رمزارزی',
    status: 'coming', path: '/club/customers', chapter: 'فصل ششم'
  },
  {
    id: 'marketer_club', title: 'باشگاه بازاریابان', titleEn: 'Marketer Club',
    icon: Star, color: '#eab308', glow: '#eab30833',
    desc: 'سیستم پاداش بازاریابان بر اساس حجم و تکرار فروش',
    status: 'coming', path: '/club/marketers', chapter: 'فصل هفتم'
  },
  {
    id: 'forum', title: 'تالار گفتگو', titleEn: 'Forum',
    icon: MessageSquare, color: '#06b6d4', glow: '#06b6d433',
    desc: 'تبادل نظر تخصصی، سوال و جواب و محتوای جامعه',
    status: 'coming', path: '/forum', chapter: 'فصل دهم'
  },
  {
    id: 'email', title: 'ایمیل', titleEn: 'Email',
    icon: Mail, color: '#64748b', glow: '#64748b33',
    desc: 'سیستم ایمیل داخلی امن پلتفرم',
    status: 'coming', path: '/email', chapter: 'فصل چهارم'
  },
  {
    id: 'news', title: 'اخبار', titleEn: 'News',
    icon: Newspaper, color: '#84cc16', glow: '#84cc1633',
    desc: 'آخرین اخبار بازارهای مالی، صنعتی و تکنولوژی',
    status: 'coming', path: '/news', chapter: 'ماژول ۱۲'
  },
  {
    id: 'research', title: 'پژوهش', titleEn: 'Research',
    icon: FlaskConical, color: '#a78bfa', glow: '#a78bfa33',
    desc: 'مقالات تحقیقاتی، تحلیل‌های عمیق و گزارش‌های تخصصی',
    status: 'coming', path: '/research', chapter: 'ماژول ۱۳'
  },
  {
    id: 'about', title: 'درباره ما', titleEn: 'About',
    icon: Info, color: '#94a3b8', glow: '#94a3b833',
    desc: 'معرفی پلتفرم اینترپرایز ARYAN و تیم توسعه',
    status: 'coming', path: '/about', chapter: 'ماژول ۱۴'
  },
]

const STATS = [
  { value: '۱۴', label: 'ماژول کلان', icon: Briefcase },
  { value: '۱۰۰T', label: 'واحد رمزارز ARYAN', icon: Zap },
  { value: '۳', label: 'زبان پشتیبانی', icon: Globe2 },
  { value: '۱۰۰٪', label: 'امنیت داده', icon: Shield },
]

export default function Home() {
  const navigate = useNavigate()
  const { lang } = useGeo()
  const [menuOpen, setMenuOpen] = useState(false)
  const [moduleStatus, setModuleStatus] = useState({})
  const isRTL = lang.dir === 'rtl'
  const Arrow = isRTL ? ArrowLeft : ArrowRight

  useEffect(() => {
    api.get('/modules/')
      .then(({ data }) => {
        setModuleStatus(Object.fromEntries(data.map(module => [module.key, module.is_active])))
      })
      .catch(() => {
        // The static defaults keep HOME usable while the API is unavailable.
      })
  }, [])

  return (
    <div className="min-h-screen" dir={lang.dir}
      style={{ background: 'linear-gradient(160deg, #06081800 0%, #060818 40%, #000 100%)', backgroundColor: '#060818' }}>

      <HomeHeader onMenuToggle={() => setMenuOpen(!menuOpen)} menuOpen={menuOpen} />

      {/* Mobile nav */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 pt-16" style={{ background: 'rgba(6,8,24,0.98)' }}>
          <div className="p-6 space-y-2">
            {[
              { label: 'فروشگاه', path: '/store' },
              { label: 'صرافی', path: '/exchange' },
              { label: 'شبکه اجتماعی', path: '/social' },
              { label: 'خدمات شرکت‌ها', path: '/enterprise' },
              { label: 'اخبار', path: '/news' },
              { label: 'درباره ما', path: '/about' },
            ].map((item) => (
              <button key={item.path} onClick={() => { setMenuOpen(false); navigate(item.path) }}
                className="w-full text-right px-4 py-3 text-slate-300 hover:text-white hover:bg-white/5 rounded-xl transition-all text-base">
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Hero */}
      <section className="relative pt-32 pb-20 px-4 sm:px-6 overflow-hidden">
        {/* Glows */}
        <div className="absolute top-16 left-1/2 -translate-x-1/2 w-[600px] h-[400px] opacity-20 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse, #7c3aed, transparent 70%)', filter: 'blur(40px)' }} />

        <div className="relative z-10 max-w-5xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium mb-6"
            style={{ background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.3)', color: '#c4b5fd' }}>
            <Radio size={12} className="animate-pulse" />
            پلتفرم جهانی اینترپرایز ARYAN
          </div>

          <h1 className="text-4xl sm:text-6xl font-black mb-6 leading-tight">
            <span style={{ background: 'linear-gradient(135deg,#fff 0%,#c4b5fd 50%,#a78bfa 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              اکوسیستم کامل
            </span>
            <br />
            <span className="text-white">دیجیتال آریان</span>
          </h1>

          <p className="text-slate-400 text-lg sm:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            یکپارچه‌سازی ابعاد مالی، تجاری و اجتماعی در یک پلتفرم — از صرافی رمزارز تا مدیریت پروژه مهندسی
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button onClick={() => navigate('/login')}
              className="flex items-center gap-2 px-8 py-3.5 rounded-2xl text-base font-semibold text-white transition-all hover:scale-105"
              style={{ background: 'linear-gradient(135deg,#4f46e5,#7c3aed)', boxShadow: '0 8px 32px #7c3aed44' }}>
              شروع رایگان
              <Arrow size={18} />
            </button>
            <button className="flex items-center gap-2 px-8 py-3.5 rounded-2xl text-base font-medium text-slate-300 hover:text-white transition-all"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
              مشاهده معماری
            </button>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-16">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {STATS.map(({ value, label, icon: Icon }) => (
            <div key={label} className="rounded-2xl p-5 text-center"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(124,58,237,0.12)' }}>
              <Icon size={22} className="text-violet-400 mx-auto mb-2" />
              <div className="text-2xl font-black text-white mb-1">{value}</div>
              <div className="text-slate-500 text-xs">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Modules grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-24">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-white mb-3">ماژول‌های پلتفرم</h2>
          <p className="text-slate-500">هر ماژول یک اکوسیستم مستقل — متصل از طریق هسته ARYAN</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {MODULES.map((mod) => {
            const Icon = mod.icon
            const isActive = moduleStatus[mod.id] ?? (mod.status === 'active')
            return (
              <div
                key={mod.id}
                onClick={() => isActive ? navigate(mod.path) : null}
                className={`group relative rounded-2xl p-5 transition-all duration-300 ${isActive ? 'cursor-pointer' : 'cursor-default'}`}
                style={{
                  background: 'rgba(255,255,255,0.02)',
                  border: `1px solid rgba(255,255,255,0.07)`,
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = `${mod.glow}`
                  e.currentTarget.style.borderColor = `${mod.color}44`
                  e.currentTarget.style.transform = 'translateY(-2px)'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.02)'
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'
                  e.currentTarget.style.transform = 'translateY(0)'
                }}
              >
                {/* Chapter badge */}
                <div className="absolute top-3 left-3 text-xs px-2 py-0.5 rounded-full"
                  style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.3)' }}>
                  {mod.chapter}
                </div>

                {/* Status */}
                <div className="absolute top-3 right-3">
                  {isActive ? (
                    <span className="flex items-center gap-1 text-xs text-emerald-400">
                      <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                      فعال
                    </span>
                  ) : (
                    <span className="text-xs text-slate-600 flex items-center gap-1">
                      <Lock size={10} />
                      به‌زودی
                    </span>
                  )}
                </div>

                <div className="mt-6 mb-4">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-all"
                    style={{ background: `${mod.color}18`, border: `1px solid ${mod.color}30` }}>
                    <Icon size={22} style={{ color: mod.color }} />
                  </div>
                  <h3 className="text-white font-semibold text-base mb-1">{mod.title}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{mod.titleEn}</p>
                </div>

                <p className="text-slate-400 text-xs leading-relaxed line-clamp-2">{mod.desc}</p>

                {isActive && (
                  <div className="mt-4 flex items-center gap-1 text-xs font-medium" style={{ color: mod.color }}>
                    ورود به ماژول <Arrow size={12} />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </section>

      {/* Architecture banner */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-24">
        <div className="rounded-3xl p-8 sm:p-12 relative overflow-hidden text-center"
          style={{ background: 'linear-gradient(135deg, rgba(79,70,229,0.15), rgba(124,58,237,0.15))', border: '1px solid rgba(124,58,237,0.25)' }}>
          <div className="absolute inset-0 opacity-5"
            style={{ backgroundImage: 'linear-gradient(#7c3aed 1px,transparent 1px),linear-gradient(90deg,#7c3aed 1px,transparent 1px)', backgroundSize: '40px 40px' }} />
          <div className="relative z-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4">
              معماری Hub-and-Spoke
            </h2>
            <p className="text-slate-400 max-w-xl mx-auto mb-8 text-sm leading-relaxed">
              هسته مرکزی ARYAN از طریق API Gateway امن به تمام ۱۴ ماژول متصل است.
              هر ماژول مستقل عمل می‌کند و از طریق رمزارز ARYAN تسویه می‌شود.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3">
              {['AI GeoIP', 'Blockchain', 'WebSocket', 'gRPC', 'PostgreSQL', 'Redis', 'MinIO'].map(tech => (
                <span key={tech} className="px-3 py-1.5 rounded-lg text-xs font-mono"
                  style={{ background: 'rgba(124,58,237,0.2)', color: '#c4b5fd', border: '1px solid rgba(124,58,237,0.3)' }}>
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t px-4 sm:px-6 py-8" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg,#4f46e5,#7c3aed)' }}>
              <Zap size={12} className="text-white" />
            </div>
            <span className="text-slate-500 text-sm">ARYAN Enterprise Platform</span>
          </div>
          <div className="text-slate-600 text-xs">
            ARYAN.COM — MYSAIFCITY.IR
          </div>
        </div>
      </footer>
    </div>
  )
}
