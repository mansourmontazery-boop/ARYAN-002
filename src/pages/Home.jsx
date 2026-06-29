import { Link } from 'react-router-dom'
import {
  Building2, ShoppingBag, Coins, Users, Globe,
  Network, ArrowLeft, Zap, Shield, TrendingUp, Star
} from 'lucide-react'

const modules = [
  {
    icon: Building2,
    title: 'خدمات شرکت‌ها',
    desc: 'CRM هوشمند، مدیریت پروژه، خدمات مهندسی و حقوقی',
    path: '/enterprise',
    color: '#6366f1',
    gradient: 'from-indigo-600 to-purple-600',
    tag: 'Enterprise'
  },
  {
    icon: ShoppingBag,
    title: 'فروشگاه هوشمند',
    desc: 'خرید و فروش با هوش مصنوعی و پیشنهاد شخصی‌سازی‌شده',
    path: '/store',
    color: '#10b981',
    gradient: 'from-emerald-600 to-teal-600',
    tag: 'Shopping'
  },
  {
    icon: Coins,
    title: 'صرافی و رمزارز',
    desc: 'تبادل ارز دیجیتال و فیات با بهترین نرخ‌های روز',
    path: '/exchange',
    color: '#f59e0b',
    gradient: 'from-amber-500 to-orange-600',
    tag: 'Crypto'
  },
  {
    icon: Users,
    title: 'باشگاه مشتریان',
    desc: 'سیستم امتیازدهی، بازاریابی و پاداش‌های ویژه',
    path: '/club',
    color: '#ec4899',
    gradient: 'from-pink-600 to-rose-600',
    tag: 'Loyalty'
  },
  {
    icon: Globe,
    title: 'شبکه اجتماعی',
    desc: 'تالار گفتگو، شبکه حرفه‌ای و ارتباط با متخصصان',
    path: '/social',
    color: '#3b82f6',
    gradient: 'from-blue-600 to-cyan-600',
    tag: 'Social'
  },
  {
    icon: Network,
    title: 'هسته مرکزی',
    desc: 'مدیریت یکپارچه همه ماژول‌های پلتفرم',
    path: '/core',
    color: '#8b5cf6',
    gradient: 'from-violet-600 to-purple-600',
    tag: 'Core'
  },
]

const features = [
  { icon: Zap, title: 'هوش مصنوعی پیشرفته', desc: 'استفاده از AI در تمامی بخش‌های پلتفرم' },
  { icon: Shield, title: 'امنیت سازمانی', desc: 'رمزنگاری end-to-end و احراز هویت چندمرحله‌ای' },
  { icon: TrendingUp, title: 'تحلیل‌گر هوشمند', desc: 'داشبورد آنالیتیک و گزارش‌های جامع' },
  { icon: Star, title: 'پشتیبانی ۲۴/۷', desc: 'تیم متخصص آماده پاسخگویی' },
]

export default function Home() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-20 fade-in">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-sm text-indigo-300 mb-6">
          <Zap size={14} />
          پلتفرم یکپارچه کسب‌وکار هوشمند
        </div>
        <h1 className="text-4xl md:text-6xl font-black mb-6 leading-tight">
          <span className="gradient-text">ARYAN</span>
          <br />
          <span className="text-white">SaaS Platform</span>
        </h1>
        <p className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
          اکوسیستم جامع دیجیتال برای کسب‌وکارهای ایرانی — از خدمات سازمانی تا صرافی، فروشگاه و شبکه اجتماعی
        </p>
        <div className="flex items-center justify-center gap-4 mt-8">
          <Link
            to="/enterprise"
            className="flex items-center gap-2 px-6 py-3 rounded-xl font-medium text-white"
            style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}
          >
            شروع کنید
            <ArrowLeft size={18} />
          </Link>
          <button className="px-6 py-3 rounded-xl font-medium glass text-gray-300 hover:text-white transition-colors">
            مشاهده دمو
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-20">
        {modules.map((mod, i) => {
          const Icon = mod.icon
          return (
            <Link
              key={mod.path}
              to={mod.path}
              className="glass rounded-2xl p-6 card-hover fade-in group"
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              <div className="flex items-start justify-between mb-4">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ background: `linear-gradient(135deg, ${mod.color}33, ${mod.color}66)`, border: `1px solid ${mod.color}44` }}
                >
                  <Icon size={22} style={{ color: mod.color }} />
                </div>
                <span className="text-xs px-2 py-1 rounded-full" style={{ background: `${mod.color}22`, color: mod.color }}>
                  {mod.tag}
                </span>
              </div>
              <h3 className="text-white font-bold text-lg mb-2 group-hover:text-indigo-300 transition-colors">
                {mod.title}
              </h3>
              <p className="text-gray-400 text-sm leading-relaxed">{mod.desc}</p>
              <div className="flex items-center gap-1 mt-4 text-indigo-400 text-sm">
                <span>بیشتر بخوانید</span>
                <ArrowLeft size={14} />
              </div>
            </Link>
          )
        })}
      </div>

      <div className="glass rounded-3xl p-8 md:p-12 mb-12">
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">چرا ARYAN؟</h2>
          <p className="text-gray-400">مزایایی که ما را متمایز می‌کند</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f, i) => {
            const Icon = f.icon
            return (
              <div key={i} className="text-center p-4">
                <div className="w-12 h-12 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center mx-auto mb-4">
                  <Icon size={22} className="text-indigo-400" />
                </div>
                <h4 className="text-white font-semibold mb-2">{f.title}</h4>
                <p className="text-gray-400 text-sm">{f.desc}</p>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
