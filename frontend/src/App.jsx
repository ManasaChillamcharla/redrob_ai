import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Landing from './pages/Landing'
import UploadPage from './pages/Upload'
import Rankings from './pages/Rankings'
import CandidateDetail from './pages/CandidateDetail'
import Analytics from './pages/Analytics'

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/upload" element={<UploadPage />} />
        <Route path="/rankings" element={<Rankings />} />
        <Route path="/candidate/:id" element={<CandidateDetail />} />
        <Route path="/analytics" element={<Analytics />} />
      </Routes>
    </BrowserRouter>
  )
}
