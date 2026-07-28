import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Menu, Bell, Search, ChevronDown } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import api from '../api/client'

export default function Header({ onMenuClick }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [unread, setUnread] = useState(0)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    api.get('/notifications/?unread_only=true').then(res => {
      setUnread(res.data.unread || 0)
    }).catch(() => {})
  }, [])

  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <header className="sticky top-0 z-10 bg-slate-900/80 backdrop-blur-md border-b border-slate-700/50 px-4 sm:px-6 py-3">
      <div className="flex items-center gap-4">
        {/* Mobile menu button */}
        <button
          onClick={onMenuClick}
          className="lg:hidden text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
        >
          <Menu size={22} />
        </button>

        {/* Search */}
        <div className="flex-1 max-w-sm hidden sm:block">
          <div className="relative">
            <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="جستجو..."
              className="w-full bg-slate-800 border border-slate-700 rounded-xl pr-9 pl-4 py-2 text-sm text-slate-300 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 transition-all"
            />
          </div>
        </div>

        <div className="mr-auto flex items-center gap-3">
          {/* Notifications */}
          <button
            onClick={() => navigate('/notifications')}
            className="relative p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
          >
            <Bell size={20} />
            {unread > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-indigo-500 rounded-full text-white text-xs flex items-center justify-center font-bold">
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </button>

          {/* User dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-800 transition-all"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-sm font-bold">
                {user?.full_name?.[0] || user?.username?.[0]?.toUpperCase() || 'U'}
              </div>
              <div className="hidden sm:block text-right">
                <div className="text-white text-sm font-medium leading-tight">
                  {user?.full_name || user?.username}
                </div>
                <div className="text-slate-400 text-xs">
                  {user?.is_superadmin ? 'سوپرادمین' : user?.roles?.[0] || 'کاربر'}
                </div>
              </div>
              <ChevronDown size={16} className="text-slate-400 hidden sm:block" />
            </button>

            {dropdownOpen && (
              <div className="absolute left-0 mt-2 w-52 bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl shadow-black/50 overflow-hidden z-50">
                <div className="p-3 border-b border-slate-700">
                  <div className="text-white text-sm font-medium">{user?.full_name || user?.username}</div>
                  <div className="text-slate-400 text-xs mt-0.5">{user?.email}</div>
                  {user?.tenant_name && (
                    <div className="mt-1 inline-block text-xs bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-full">
                      {user.tenant_name}
                    </div>
                  )}
                </div>
                <div className="p-1.5">
                  <button
                    onClick={() => { logout(); setDropdownOpen(false) }}
                    className="w-full text-right px-3 py-2 rounded-xl text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                  >
                    خروج از حساب
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
