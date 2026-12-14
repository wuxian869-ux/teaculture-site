import { Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { ScrollToTop } from './components/ScrollToTop'
import { BrewPage } from './pages/BrewPage'
import { HomePage } from './pages/HomePage'
import { TeaDetailPage } from './pages/TeaDetailPage'

export default function App() {
  return (
    <Layout>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/tea/:slug" element={<TeaDetailPage />} />
        <Route path="/brew" element={<BrewPage />} />
        <Route path="/brew/:slug" element={<BrewPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}
