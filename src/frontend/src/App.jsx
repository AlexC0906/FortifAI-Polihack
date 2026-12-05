import { useCallback, useEffect, useState } from 'react'
import { Link, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import Header from './components/Header.jsx'
import { COPY, DEMO_STEPS } from './copy.js'
import CrashTest from './pages/CrashTest.jsx'
import CaseReplay from './pages/CaseReplay.jsx'
import Gate from './pages/Gate.jsx'
import Stage from './pages/Stage.jsx'
import Play from './pages/Play.jsx'
import Live from './pages/Live.jsx'
import Watch from './pages/Watch.jsx'
import Connect from './pages/Connect.jsx'
import Report from './pages/Report.jsx'

const THEME_KEY = 'vigil-theme'

function useTheme() {
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) ?? 'night')
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem(THEME_KEY, theme)
  }, [theme])
  const toggle = useCallback(() => setTheme((t) => (t === 'night' ? 'day' : 'night')), [])
  return [theme, toggle]
}

function isTyping(el) {
  if (!el) return false
  const tag = el.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable
}

function NotFound() {
  return (
    <div className="py-24">
      <p className="heading text-[32px]">{COPY.app.notFound}</p>
      <Link to="/" className="btn mt-6">
        {COPY.app.backHome}
      </Link>
    </div>
  )
}

export default function App() {
  const [theme, toggleTheme] = useTheme()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const isPhone = pathname.startsWith('/play')

  // Presenter keys: 1–8 jump through the demo, T switches theme.
  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target)) return
      if (e.key === 't' || e.key === 'T') {
        toggleTheme()
        return
      }
      if (isPhone) return
      const step = DEMO_STEPS.find((s) => s.key === e.key)
      if (step) navigate(step.path)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate, toggleTheme, isPhone])

  if (isPhone) return <Play />

  return (
    <>
      <Header theme={theme} onToggleTheme={toggleTheme} />
      <main className="print-flat mx-auto max-w-[1376px] px-4 pb-16 pt-[88px] sm:px-8">
        <Routes>
          <Route path="/" element={<CrashTest />} />
          <Route path="/case/:runId/:variantId" element={<CaseReplay />} />
          <Route path="/gate" element={<Gate />} />
          <Route path="/stage" element={<Stage />} />
          <Route path="/live" element={<Live />} />
          <Route path="/watch" element={<Watch />} />
          <Route path="/connect" element={<Connect />} />
          <Route path="/report/:runId" element={<Report />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  )
}
