import { Link, useParams } from 'react-router-dom'
import { ChevronLeft, ArrowLeft, CheckCircle, Phone, Mail, MessageSquare } from 'lucide-react'

const categoryData = {
  commercial: {
    title: 'خدمات بازرگانی و اداری',
    color: '#6366f1',
    border: 'border-indigo-500/30',
    services: [
      {
        name: 'CRM AI',
        fullName: 'مدیریت هوشمند ارتباط با مشتری',
        desc: 'سیستم CRM مبتنی بر هوش مصنوعی برای پیگیری مشتریان، پیش‌بینی فروش و شخصی‌سازی تجربه مشتری',
        features: ['پیگیری خودکار leads', 'تحلیل رفتار مشتری', 'پیش‌بینی فروش با AI', 'گزارش‌گیری هوشمند', 'یکپارچگی با ایمیل و تلفن']
      },
      {
        name: 'DCC AI',
        fullName: 'کنترل هوشمند اسناد',
        desc: 'مدیریت و کنترل اسناد شرکتی با هوش مصنوعی، ورژن‌کنترل خودکار و جستجوی هوشمند',
        features: ['آرشیو دیجیتال اسناد', 'ورژن‌کنترل خودکار', 'جستجوی متنی هوشمند', 'امضای دیجیتال', 'گردش کار اسناد']
      },
      {
        name: 'Automation',
        fullName: 'اتوماسیون فرآیندها',
        desc: 'خودکارسازی فرآیندهای تکراری اداری با استفاده از RPA و هوش مصنوعی',
        features: ['اتوماسیون گردش کار', 'یکپارچگی سیستم‌ها', 'اعلان‌های خودکار', 'گزارش‌گیری زمان‌بندی‌شده', 'داشبورد مانیتورینگ']
      },
      {
        name: 'Secretariat',
        fullName: 'دبیرخانه دیجیتال',
        desc: 'مدیریت مکاتبات، جلسات، نامه‌نگاری و ارتباطات سازمانی به صورت کاملاً دیجیتال',
        features: ['مدیریت نامه‌ها', 'برنامه‌ریزی جلسات', 'ردیابی مکاتبات', 'بایگانی دیجیتال', 'امنیت سازمانی']
      }
    ]
  },
  engineering: {
    title: 'خدمات مهندسی',
    color: '#f59e0b',
    border: 'border-amber-500/30',
    services: [
      {
        name: 'Architecture',
        fullName: 'طراحی معماری',
        desc: 'خدمات طراحی معماری حرفه‌ای برای پروژه‌های مسکونی، تجاری و صنعتی',
        features: ['طراحی مفهومی', 'نقشه‌های اجرایی', 'رندرینگ سه‌بعدی', 'جانمایی و فضابندی', 'نظارت معماری']
      },
      {
        name: 'Structure',
        fullName: 'مهندسی سازه',
        desc: 'طراحی و محاسبه سازه‌های فولادی، بتنی و بنایی با نرم‌افزارهای تخصصی',
        features: ['محاسبات سازه', 'طراحی فونداسیون', 'آنالیز دینامیکی', 'نقشه‌های سازه‌ای', 'کنترل مقاومت لرزه‌ای']
      },
      {
        name: 'Electrical',
        fullName: 'مهندسی برق',
        desc: 'طراحی سیستم‌های برقی ساختمانی، صنعتی و تاسیسات الکتریکی',
        features: ['طراحی تابلوی برق', 'روشنایی داخلی و خارجی', 'سیستم اعلام حریق', 'CCTV و امنیت', 'شبکه و مخابرات']
      },
      {
        name: 'Mechanical',
        fullName: 'مهندسی مکانیک',
        desc: 'طراحی سیستم‌های تهویه مطبوع، لوله‌کشی و تاسیسات مکانیکی',
        features: ['HVAC', 'لوله‌کشی آب و فاضلاب', 'سیستم اطفاء حریق', 'گاز رسانی', 'بهینه‌سازی انرژی'],
        path: '/enterprise/engineering/mechanical'
      },
      {
        name: 'BIM',
        fullName: 'مدل‌سازی اطلاعات ساختمان',
        desc: 'پیاده‌سازی BIM برای هماهنگی رشته‌ها و مدیریت چرخه حیات ساختمان',
        features: ['مدل BIM سه‌بعدی', 'تشخیص تداخل', 'برآورد هزینه از مدل', 'مدیریت اسناد BIM', 'هماهنگی رشته‌ها']
      },
      {
        name: 'Revit',
        fullName: 'طراحی با Revit',
        desc: 'مدل‌سازی حرفه‌ای با Autodesk Revit برای معماری، سازه و تاسیسات',
        features: ['Family سازی', 'نقشه‌های اجرایی', 'برنامه‌ریزی فضاها', 'LOD 300/400', 'Clash Detection']
      },
      {
        name: 'SAFE',
        fullName: 'طراحی فونداسیون با SAFE',
        desc: 'آنالیز و طراحی فونداسیون‌ها و سیستم‌های دال با نرم‌افزار SAFE',
        features: ['طراحی فونداسیون رفت', 'آنالیز دال‌های مسطح', 'طراحی فونداسیون نواری', 'کنترل نشست', 'گزارش محاسباتی']
      },
      {
        name: 'ETABS',
        fullName: 'آنالیز سازه با ETABS',
        desc: 'تحلیل و طراحی سازه‌های ساختمانی با نرم‌افزار تخصصی ETABS',
        features: ['آنالیز استاتیکی و دینامیکی', 'طراحی لرزه‌ای', 'کنترل تغییرمکان', 'طراحی اعضا', 'گزارش خودکار']
      },
      {
        name: '3ds Max',
        fullName: 'رندرینگ با 3ds Max',
        desc: 'ویژوالایزیشن معماری و رندرینگ حرفه‌ای با 3ds Max و V-Ray',
        features: ['رندر فوتورئالیستیک', 'انیمیشن معماری', 'walkthrough', 'flythrough', 'پردازش با V-Ray']
      }
    ]
  },
  'project-management': {
    title: 'مدیریت پروژه',
    color: '#10b981',
    border: 'border-emerald-500/30',
    services: [
      {
        name: 'PMBOK',
        fullName: 'استاندارد PMBOK',
        desc: 'پیاده‌سازی استانداردهای مدیریت پروژه بر اساس راهنمای PMBOK ویرایش هفتم',
        features: ['تعریف محدوده', 'برنامه‌ریزی زمانی', 'مدیریت ریسک', 'کنترل کیفیت', 'مدیریت ذینفعان']
      },
      {
        name: 'PMO',
        fullName: 'دفتر مدیریت پروژه',
        desc: 'راه‌اندازی و مدیریت دفتر PMO برای هماهنگی پروژه‌های سازمانی',
        features: ['ساختار حاکمیتی', 'استانداردسازی فرآیند', 'پورتفولیو پروژه‌ها', 'گزارش‌گیری یکپارچه', 'آموزش تیم']
      },
      {
        name: 'Primavera P6',
        fullName: 'برنامه‌ریزی با Primavera P6',
        desc: 'برنامه‌ریزی و کنترل پروژه‌های بزرگ با نرم‌افزار Oracle Primavera P6',
        features: ['WBS تفصیلی', 'زمان‌بندی پیشرفته', 'تخصیص منابع', 'Baseline و کنترل', 'گزارش پیشرفت']
      },
      {
        name: 'MSP',
        fullName: 'Microsoft Project',
        desc: 'مدیریت پروژه با Microsoft Project برای تیم‌های متوسط',
        features: ['Gantt Chart', 'تخصیص منابع', 'تعریف وابستگی‌ها', 'گزارش‌گیری', 'یکپارچگی Office 365']
      },
      {
        name: 'EPC',
        fullName: 'پروژه‌های EPC',
        desc: 'مدیریت پروژه‌های طراحی، تامین و ساخت (Engineering, Procurement, Construction)',
        features: ['مدیریت فاز مهندسی', 'تامین تجهیزات', 'مدیریت پیمانکاران', 'کنترل هزینه', 'تحویل پروژه']
      },
      {
        name: 'Procurement',
        fullName: 'مدیریت تامین',
        desc: 'فرآیند تامین مواد، تجهیزات و خدمات پروژه با بهترین قیمت و زمان',
        features: ['مناقصه و استعلام', 'ارزیابی فروشندگان', 'قرارداد تامین', 'پیگیری تحویل', 'کنترل کیفیت کالا']
      },
      {
        name: 'Execution',
        fullName: 'مدیریت اجرا',
        desc: 'نظارت و کنترل مرحله اجرای پروژه از آغاز تا تحویل',
        features: ['کنترل پیشرفت فیزیکی', 'مدیریت تیم اجرا', 'گزارش روزانه', 'مدیریت تغییرات', 'ارزیابی عملکرد']
      }
    ]
  },
  legal: {
    title: 'خدمات حقوقی',
    color: '#ec4899',
    border: 'border-pink-500/30',
    services: [
      {
        name: 'Contracts',
        fullName: 'تنظیم قراردادها',
        desc: 'تنظیم، بررسی و مذاکره انواع قراردادهای تجاری، ساخت و پیمانکاری',
        features: ['قرارداد پیمانکاری', 'قرارداد مشارکت', 'قرارداد خرید', 'قرارداد اجاره', 'قرارداد بین‌المللی']
      },
      {
        name: 'Complaints',
        fullName: 'رسیدگی به شکایات',
        desc: 'مدیریت و پیگیری شکایات تجاری، کارگری و اداری',
        features: ['ثبت و پیگیری شکایت', 'مستندسازی دعوا', 'ارجاع به مراجع', 'واسطه‌گری', 'گزارش وضعیت']
      },
      {
        name: 'Arbitration',
        fullName: 'داوری',
        desc: 'حل اختلافات از طریق داوری سازمانی و غیرسازمانی',
        features: ['تهیه دادخواست داوری', 'انتخاب داور', 'جلسات داوری', 'اجرای رای', 'داوری بین‌المللی']
      },
      {
        name: 'Legal Affairs',
        fullName: 'امور حقوقی شرکت',
        desc: 'مدیریت جامع امور حقوقی شرکت‌ها، هیئت مدیره و ثبت شرکت',
        features: ['ثبت و تغییرات شرکت', 'مجامع عمومی', 'آیین‌نامه داخلی', 'مجوزها و پروانه‌ها', 'مشاوره حقوقی مستمر']
      }
    ]
  }
}

const labelMap = {
  commercial: 'خدمات بازرگانی و اداری',
  engineering: 'خدمات مهندسی',
  'project-management': 'مدیریت پروژه',
  legal: 'خدمات حقوقی'
}

export default function EnterpriseCategory() {
  const { category } = useParams()
  const data = categoryData[category]

  if (!data) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-white text-2xl">دسته‌بندی یافت نشد</h2>
        <Link to="/enterprise" className="text-indigo-400 mt-4 inline-block">بازگشت</Link>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-4 flex items-center gap-2 text-sm text-gray-500">
        <Link to="/home" className="hover:text-indigo-400 transition-colors">خانه</Link>
        <ChevronLeft size={14} />
        <Link to="/enterprise" className="hover:text-indigo-400 transition-colors">خدمات شرکت‌ها</Link>
        <ChevronLeft size={14} />
        <span className="text-gray-300">{data.title}</span>
      </div>

      <div className="mb-10">
        <h1 className="text-3xl md:text-4xl font-black text-white mb-2">{data.title}</h1>
        <div className="w-16 h-1 rounded-full" style={{ background: data.color }}></div>
      </div>

      {category === 'engineering' && (
        <div className="mb-8 rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
          style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.16), rgba(6,182,212,0.1))', border: '1px solid rgba(99,102,241,0.3)' }}>
          <div>
            <h2 className="text-white font-bold text-lg mb-1">پکیج کامل طراحی ساختمان</h2>
            <p className="text-gray-400 text-sm">فقط اطلاعات ساختمان یا نقشه معماری را بدهید؛ خروجی معماری، سازه، برق و مکانیک را یک‌جا دریافت کنید.</p>
          </div>
          <Link to="/enterprise/engineering/package" className="flex-shrink-0 px-5 py-2.5 rounded-xl text-sm font-medium text-white"
            style={{ background: 'linear-gradient(135deg, #6366f1, #06b6d4)' }}>
            شروع فرم طراحی
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        {data.services.map((service, i) => (
          <div
            key={service.name}
            className={`glass rounded-2xl p-6 card-hover border ${data.border} fade-in`}
            style={{ animationDelay: `${i * 0.08}s` }}
          >
            <div className="flex items-center gap-3 mb-3">
              <span
                className="text-sm font-mono font-bold px-3 py-1 rounded-lg"
                style={{ background: `${data.color}22`, color: data.color }}
              >
                {service.name}
              </span>
            </div>
            <h3 className="text-white font-bold text-lg mb-2">{service.fullName}</h3>
            <p className="text-gray-400 text-sm leading-relaxed mb-4">{service.desc}</p>

            <div className="space-y-2">
              {service.features.map(f => (
                <div key={f} className="flex items-center gap-2">
                  <CheckCircle size={14} style={{ color: data.color }} className="flex-shrink-0" />
                  <span className="text-gray-300 text-sm">{f}</span>
                </div>
              ))}
            </div>

            {service.path ? (
              <Link
                to={service.path}
                className="mt-5 w-full block text-center py-2 rounded-lg text-sm font-medium transition-all hover:opacity-90"
                style={{ background: `${data.color}22`, color: data.color, border: `1px solid ${data.color}44` }}
              >
                ورود به فضای طراحی
              </Link>
            ) : (
              <button
                className="mt-5 w-full py-2 rounded-lg text-sm font-medium transition-all hover:opacity-90"
                style={{ background: `${data.color}22`, color: data.color, border: `1px solid ${data.color}44` }}
              >
                درخواست این خدمت
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="glass rounded-2xl p-8">
        <h3 className="text-white font-bold text-xl mb-6 text-center">تماس با ما</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { icon: Phone, label: 'تلفن', value: '۰۲۱-XXXX-XXXX' },
            { icon: Mail, label: 'ایمیل', value: 'info@aryan.ir' },
            { icon: MessageSquare, label: 'چت آنلاین', value: 'پشتیبانی ۲۴/۷' }
          ].map((contact, i) => {
            const Icon = contact.icon
            return (
              <div key={i} className="text-center p-4 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
                <div className="w-10 h-10 rounded-lg flex items-center justify-center mx-auto mb-3" style={{ background: `${data.color}22` }}>
                  <Icon size={18} style={{ color: data.color }} />
                </div>
                <p className="text-gray-400 text-xs mb-1">{contact.label}</p>
                <p className="text-white text-sm font-medium">{contact.value}</p>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
