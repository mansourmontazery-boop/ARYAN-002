import { Routes, Route, Navigate, Link } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { GeoProvider } from './contexts/GeoContext'
import PrivateRoute from './components/PrivateRoute'
import Layout from './components/Layout'

// Public pages
import Splash from './pages/Splash'
import Home from './pages/Home'
import Login from './pages/Login'

// Admin/Dashboard pages
import Dashboard from './pages/Dashboard'
import Users from './pages/Users'
import Roles from './pages/Roles'
import Tenants from './pages/Tenants'
import Notifications from './pages/Notifications'
import Reports from './pages/Reports'
import EnterpriseServices from './pages/EnterpriseServices'
import EnterpriseCategory from './pages/EnterpriseCategory'
import MechanicalEngineering from './pages/MechanicalEngineering'
import DesignPackage from './pages/DesignPackage'

export default function App() {
  return (
    <GeoProvider>
      <AuthProvider>
        <Routes>
          {/* Public */}
          <Route path="/" element={<Splash />} />
          <Route path="/home" element={<Home />} />
          <Route path="/login" element={<Login />} />

          {/* Admin panel */}
          <Route element={<PrivateRoute><Layout /></PrivateRoute>}>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="users" element={<Users />} />
            <Route path="roles" element={<Roles />} />
            <Route path="tenants" element={<Tenants />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="reports" element={<Reports />} />
          </Route>

          {/* Existing enterprise module */}
          <Route path="/enterprise" element={<EnterpriseServices />} />
          <Route path="/enterprise/engineering/package" element={<DesignPackage />} />
          <Route path="/enterprise/:category" element={<EnterpriseCategory />} />
          <Route path="/enterprise/engineering/mechanical" element={<MechanicalEngineering />} />

          {/* Module placeholders — به‌زودی */}
          <Route path="/store" element={<ComingSoon title="فروشگاه ARYAN" />} />
          <Route path="/exchange" element={<ComingSoon title="صرافی ARYAN" />} />
          <Route path="/crypto" element={<ComingSoon title="رمزارز ARYAN" />} />
          <Route path="/social" element={<ComingSoon title="شبکه اجتماعی" />} />
          <Route path="/club/customers" element={<ComingSoon title="باشگاه مشتریان" />} />
          <Route path="/club/marketers" element={<ComingSoon title="باشگاه بازاریابان" />} />
          <Route path="/forum" element={<ComingSoon title="تالار گفتگو" />} />
          <Route path="/news" element={<ComingSoon title="اخبار" />} />
          <Route path="/research" element={<ComingSoon title="پژوهش" />} />
          <Route path="/about" element={<ComingSoon title="درباره ما" />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </GeoProvider>
  )
}

function ComingSoon({ title }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6"
      style={{ background: '#060818' }}>
      <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
        style={{ background: 'linear-gradient(135deg,#4f46e5,#7c3aed)', boxShadow: '0 0 40px #7c3aed44' }}>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </svg>
      </div>
      <div className="text-center">
        <h1 className="text-2xl font-bold text-white mb-2">{title}</h1>
        <p className="text-slate-500">این ماژول در حال توسعه است — به‌زودی</p>
      </div>
      <Link to="/home" className="text-violet-400 text-sm hover:text-violet-300 transition-colors">
        ← بازگشت به صفحه اصلی
      </Link>
    </div>
  )
}
