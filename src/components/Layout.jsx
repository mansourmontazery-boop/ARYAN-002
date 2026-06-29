import { Outlet, Link, useLocation } from 'react-router-dom'
import { useState } from 'react'
import {
  Home, Building2, ShoppingBag, Coins, Users, Globe,
  Network, Menu, X, ChevronDown
} from 'lucide-react'

const navItems = [
  { label: 'خانه', path: '/', icon: Home },
  { label: 'خدمات شرکت‌ها', path: '/enterprise', icon: Building2 },
  { label: 'فروشگاه', path: '/store', icon: ShoppingBag },
  { label: 'صرافی', path: '/exchange', icon: Coins },
  { label: 'باشگاه', path: '/club', icon: Users },
  { label: 'شبکه اجتماعی', path: '/social', icon: Globe },
]

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 50%, #0f0f1a 100%)' }}>
      <nav className="glass sticky top-0 z-50 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}>
                <span className="text-white font-bold text-sm">AR</span>
              </div>
              <span className="gradient-text text-xl font-bold">ARYAN Platform</span>
            </Link>

            <div className="hidden md:flex items-center gap-1">
              {navItems.map(item => {
                const Icon = item.icon
                const active = location.pathname === item.path ||
                  (item.path !== '/' && location.pathname.startsWith(item.path))
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      active
                        ? 'bg-indigo-600/30 text-indigo-300'
                        : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Icon size={15} />
                    {item.label}
                  </Link>
                )
              })}
            </div>

            <div className="hidden md:flex items-center gap-3">
              <button className="text-sm text-gray-400 hover:text-white transition-colors">ورود</button>
              <button className="px-4 py-2 rounded-lg text-sm font-medium text-white" style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}>
                ثبت‌نام رایگان
              </button>
            </div>

            <button className="md:hidden text-gray-400" onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden glass border-t border-white/10 px-4 pb-4">
            {navItems.map(item => {
              const Icon = item.icon
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-3 text-gray-300 hover:text-white border-b border-white/5"
                >
                  <Icon size={18} />
                  {item.label}
                </Link>
              )
            })}
          </div>
        )}
      </nav>

      <main>
        <Outlet />
      </main>

      <footer className="border-t border-white/10 mt-20 py-10">
        <div className="max-w-7xl mx-auto px-4 text-center text-gray-500 text-sm">
          <p className="gradient-text font-bold text-lg mb-2">ARYAN Platform</p>
          <p>© ۱۴۰۴ - تمامی حقوق محفوظ است</p>
        </div>
      </footer>
    </div>
  )
}
