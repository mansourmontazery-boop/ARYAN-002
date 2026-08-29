import { Link } from 'react-router-dom'
import {
  Briefcase, HardHat, ClipboardList, Scale,
  ArrowLeft, ChevronLeft, Building2
} from 'lucide-react'

const categories = [
  {
    id: 'commercial',
    icon: Briefcase,
    title: 'خدمات بازرگانی و اداری',
    titleEn: 'Commercial & Admin Services',
    color: '#6366f1',
    bg: 'from-indigo-900/40 to-purple-900/40',
    border: 'border-indigo-500/30',
    services: ['CRM AI', 'DCC AI', 'Automation', 'Secretariat'],
    desc: 'مدیریت هوشمند روابط مشتری، اتوماسیون اداری و دبیرخانه دیجیتال'
  },
  {
    id: 'engineering',
    icon: HardHat,
    title: 'خدمات مهندسی',
    titleEn: 'Engineering Services',
    color: '#f59e0b',
    bg: 'from-amber-900/40 to-orange-900/40',
    border: 'border-amber-500/30',
    services: ['Architecture', 'Structure', 'Electrical', 'Mechanical', 'BIM', 'Revit', 'SAFE', 'ETABS', '3ds Max'],
    desc: 'طراحی معماری، سازه، تاسیسات و مدل‌سازی اطلاعات ساختمان (BIM)'
  },
  {
    id: 'project-management',
    icon: ClipboardList,
    title: 'مدیریت پروژه',
    titleEn: 'Project Management',
    color: '#10b981',
    bg: 'from-emerald-900/40 to-teal-900/40',
    border: 'border-emerald-500/30',
    services: ['PMBOK', 'PMO', 'Primavera P6', 'MSP', 'EPC', 'Procurement', 'Execution'],
    desc: 'برنامه‌ریزی، کنترل و اجرای پروژه با استانداردهای بین‌المللی'
  },
  {
    id: 'legal',
    icon: Scale,
    title: 'خدمات حقوقی',
    titleEn: 'Legal Services',
    color: '#ec4899',
    bg: 'from-pink-900/40 to-rose-900/40',
    border: 'border-pink-500/30',
    services: ['Contracts', 'Complaints', 'Arbitration', 'Legal Affairs'],
    desc: 'تنظیم قراردادها، رسیدگی به شکایات، داوری و امور حقوقی'
  },
]

export default function EnterpriseServices() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-4 flex items-center gap-2 text-sm text-gray-500">
          <Link to="/home" className="hover:text-indigo-400 transition-colors">خانه</Link>
        <ChevronLeft size={14} />
        <span className="text-gray-300">خدمات شرکت‌ها</span>
      </div>

      <div className="flex items-center gap-4 mb-12">
        <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #6366f133, #a855f733)', border: '1px solid #6366f144' }}>
          <Building2 size={28} className="text-indigo-400" />
        </div>
        <div>
          <h1 className="text-3xl md:text-4xl font-black text-white">خدمات شرکت‌ها</h1>
          <p className="text-gray-400 mt-1">Enterprise Services — راهکارهای جامع سازمانی</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {categories.map((cat, i) => {
          const Icon = cat.icon
          return (
            <Link
              key={cat.id}
              to={`/enterprise/${cat.id}`}
              className={`relative overflow-hidden rounded-2xl p-6 card-hover fade-in border ${cat.border} bg-gradient-to-br ${cat.bg}`}
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              <div className="absolute top-0 left-0 w-full h-full opacity-5"
                style={{ background: `radial-gradient(circle at 80% 20%, ${cat.color}, transparent 60%)` }}
              />

              <div className="relative z-10">
                <div className="flex items-start justify-between mb-4">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{ background: `${cat.color}22`, border: `1px solid ${cat.color}44` }}
                  >
                    <Icon size={24} style={{ color: cat.color }} />
                  </div>
                  <span className="text-xs font-mono px-2 py-1 rounded glass text-gray-400">
                    {cat.titleEn}
                  </span>
                </div>

                <h2 className="text-white font-bold text-xl mb-2">{cat.title}</h2>
                <p className="text-gray-400 text-sm mb-5 leading-relaxed">{cat.desc}</p>

                <div className="flex flex-wrap gap-2 mb-5">
                  {cat.services.map(s => (
                    <span key={s} className="text-xs px-2.5 py-1 rounded-full glass" style={{ color: cat.color }}>
                      {s}
                    </span>
                  ))}
                  {cat.services.length > 8 && (
                    <span className="text-xs px-2.5 py-1 rounded-full glass text-gray-400">+more</span>
                  )}
                </div>

                <div className="flex items-center gap-1" style={{ color: cat.color }}>
                  <span className="text-sm font-medium">مشاهده خدمات</span>
                  <ArrowLeft size={15} />
                </div>
              </div>
            </Link>
          )
        })}
      </div>

      <div className="mt-12 glass rounded-2xl p-6 text-center">
        <h3 className="text-white font-bold text-lg mb-2">نیاز به مشاوره دارید؟</h3>
        <p className="text-gray-400 text-sm mb-4">تیم متخصص ما آماده ارائه بهترین راهکار برای کسب‌وکار شماست</p>
        <button className="px-6 py-2.5 rounded-xl text-sm font-medium text-white" style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}>
          درخواست مشاوره رایگان
        </button>
      </div>
    </div>
  )
}
