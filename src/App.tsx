import { Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { HomePage } from './pages/HomePage'
import { TeaDetailPage } from './pages/TeaDetailPage'
import { BrewingCockpitPage } from './pages/BrewingCockpitPage'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/tea/:slug" element={<TeaDetailPage />} />
        <Route path="/brew" element={<BrewingCockpitPage />} />
        <Route path="/brew/:slug" element={<BrewingCockpitPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}
