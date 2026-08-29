import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useGeo } from '../contexts/GeoContext'
import { Zap, Globe, ChevronDown, LogIn, LayoutDashboard, Menu, X } from 'lucide-react'

const NAV_ITEMS = [
  { label: 'فروشگاه', path: '/store' },
  { label: 'صرافی', path: '/exchange' },
  { label: 'شبکه اجتماعی', path: '/social' },
  { label: 'خدمات شرکت‌ها', path: '/enterprise' },
  { label: 'اخبار', path: '/news' },
]

export default function HomeHeader({ onMenuToggle, menuOpen }) {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { lang, switchLang, LANGUAGES } = useGeo()
  const [langOpen, setLangOpen] = useState(false)

  return (
    <header className="fixed top-0 inset-x-0 z-50"
      style={{ background: 'rgba(6,8,24,0.85)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(124,58,237,0.15)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">

        {/* Logo */}
        <button onClick={() => navigate('/home')} className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg,#4f46e5,#7c3aed)', boxShadow: '0 0 20px #7c3aed44' }}>
            <Zap size={17} className="text-white" />
          </div>
          <div>
            <span className="text-white font-black text-lg tracking-wider">ARYAN</span>
            <span className="text-violet-400 text-xs block leading-none -mt-0.5 font-light">Enterprise</span>
          </div>
        </button>

        {/* Center nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {NAV_ITEMS.map((item) => (
            <button key={item.path} onClick={() => navigate(item.path)}
              className="px-4 py-2 text-slate-400 hover:text-white text-sm rounded-xl hover:bg-white/5 transition-all">
              {item.label}
            </button>
          ))}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          {/* Language selector */}
          <div className="relative">
            <button onClick={() => setLangOpen(!langOpen)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 text-sm transition-all">
              <Globe size={15} />
              <span className="hidden sm:inline">{lang.flag} {lang.label}</span>
              <ChevronDown size={12} />
            </button>
            {langOpen && (
              <div className="absolute left-0 mt-1 w-44 rounded-2xl shadow-2xl overflow-hidden z-50"
                style={{ background: '#0f0f1f', border: '1px solid rgba(124,58,237,0.25)' }}>
                {LANGUAGES.map(l => (
                  <button key={l.code} onClick={() => { switchLang(l.code); setLangOpen(false) }}
                    className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-right transition-colors hover:bg-white/5
                      ${lang.code === l.code ? 'text-violet-400' : 'text-slate-300'}`}>
                    <span>{l.flag}</span>
                    <span>{l.label}</span>
                    <span className="mr-auto text-slate-600 text-xs">{l.currency}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Auth button */}
          {user ? (
            <button onClick={() => navigate('/dashboard')}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white transition-all"
              style={{ background: 'linear-gradient(135deg,#4f46e5,#7c3aed)', boxShadow: '0 0 20px #7c3aed33' }}>
              <LayoutDashboard size={15} />
              <span className="hidden sm:inline">داشبورد</span>
            </button>
          ) : (
            <button onClick={() => navigate('/login')}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white transition-all"
              style={{ background: 'linear-gradient(135deg,#4f46e5,#7c3aed)', boxShadow: '0 0 20px #7c3aed33' }}>
              <LogIn size={15} />
              <span>ورود</span>
            </button>
          )}

          {/* Mobile menu */}
          <button onClick={onMenuToggle} className="lg:hidden p-2 text-slate-400 hover:text-white">
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </header>
  )
}
