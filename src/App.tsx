import { Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { BrewingTimerPage } from './pages/BrewingTimerPage'
import { HomePage } from './pages/HomePage'
import { TeaDetailPage } from './pages/TeaDetailPage'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/tea/:slug" element={<TeaDetailPage />} />
        <Route path="/brew" element={<BrewingTimerPage />} />
        <Route path="/brew/:slug" element={<BrewingTimerPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}
