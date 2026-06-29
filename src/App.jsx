import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import EnterpriseServices from './pages/EnterpriseServices'
import EnterpriseCategory from './pages/EnterpriseCategory'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="enterprise" element={<EnterpriseServices />} />
        <Route path="enterprise/:category" element={<EnterpriseCategory />} />
      </Route>
    </Routes>
  )
}
