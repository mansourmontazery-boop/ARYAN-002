import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const TAGLINES = [
  'اکوسیستم کامل دیجیتال',
  'Complete Digital Ecosystem',
  'النظام الرقمي المتكامل',
]

export default function Splash() {
  const navigate = useNavigate()
  const [progress, setProgress] = useState(0)
  const [taglineIdx, setTaglineIdx] = useState(0)
  const [fade, setFade] = useState(true)

  useEffect(() => {
    // Progress bar
    const interval = setInterval(() => {
      setProgress(p => {
        if (p >= 100) { clearInterval(interval); return 100 }
        return p + 1.2
      })
    }, 38)

    // Tagline rotate
    const tagTimer = setInterval(() => {
      setFade(false)
      setTimeout(() => {
        setTaglineIdx(i => (i + 1) % TAGLINES.length)
        setFade(true)
      }, 300)
    }, 1800)

    // Redirect after ~4s
    const redirect = setTimeout(() => {
      navigate('/home')
    }, 4000)

    return () => { clearInterval(interval); clearInterval(tagTimer); clearTimeout(redirect) }
  }, [])

  return (
    <div
      className="fixed inset-0 flex flex-col items-center justify-center overflow-hidden"
      style={{ background: 'radial-gradient(ellipse at 60% 40%, #1e0a3c 0%, #060818 60%, #000 100%)' }}
      onClick={() => navigate('/home')}
    >
      {/* Ambient orbs */}
      <div className="absolute top-1/4 left-1/3 w-96 h-96 rounded-full opacity-20 blur-3xl"
        style={{ background: 'radial-gradient(circle, #7c3aed, transparent)' }} />
      <div className="absolute bottom-1/4 right-1/3 w-80 h-80 rounded-full opacity-15 blur-3xl"
        style={{ background: 'radial-gradient(circle, #4f46e5, transparent)' }} />

      {/* Grid lines */}
      <div className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: 'linear-gradient(#7c3aed 1px, transparent 1px), linear-gradient(90deg, #7c3aed 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }} />

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center gap-8 select-none">
        {/* Logo ring */}
        <div className="relative">
          <div className="absolute inset-0 rounded-full animate-ping opacity-20"
            style={{ background: 'radial-gradient(circle, #7c3aed, transparent)', transform: 'scale(1.4)' }} />
          <div className="w-28 h-28 rounded-3xl flex items-center justify-center relative"
            style={{ background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', boxShadow: '0 0 60px #7c3aed88, inset 0 1px 0 #ffffff22' }}>
            <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
          </div>
        </div>

        {/* Title */}
        <div className="text-center">
          <div className="text-5xl font-black tracking-widest mb-2"
            style={{ background: 'linear-gradient(135deg, #c4b5fd, #fff, #a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            ARYAN
          </div>
          <div className="text-slate-300 text-lg font-light tracking-[0.3em] uppercase">
            Enterprise Platform
          </div>
        </div>

        {/* Animated tagline */}
        <div className="h-7 flex items-center">
          <p className="text-slate-400 text-base text-center tracking-wide transition-opacity duration-300"
            style={{ opacity: fade ? 1 : 0 }}>
            {TAGLINES[taglineIdx]}
          </p>
        </div>

        {/* Progress bar */}
        <div className="w-64 h-0.5 bg-slate-800 rounded-full overflow-hidden">
          <div className="h-full rounded-full transition-all duration-75"
            style={{
              width: `${progress}%`,
              background: 'linear-gradient(90deg, #4f46e5, #7c3aed, #a78bfa)',
              boxShadow: '0 0 8px #7c3aed'
            }} />
        </div>

        <p className="text-slate-600 text-xs tracking-widest mt-2">
          {progress < 100 ? 'در حال بارگذاری...' : 'آماده است'}
        </p>
      </div>

      {/* Version */}
      <div className="absolute bottom-6 text-slate-700 text-xs tracking-widest">
        v1.0.0 — ARYAN.COM
      </div>
    </div>
  )
}
