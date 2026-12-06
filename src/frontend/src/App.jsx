import { useCallback, useEffect, useState } from 'react'
import { Link, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import Shell from './components/Shell.jsx'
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
import Range from './pages/Range.jsx'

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
      <Link to="/test" className="btn mt-6">
        {COPY.app.backHome}
      </Link>
    </div>
  )
}

// Old addresses (used in docs and rehearsals) keep working.
function OldCase() {
  const { runId, variantId } = useParams()
  return <Navigate replace to={`/test/case/${runId}/${variantId}`} />
}

export default function App() {
  const [theme, toggleTheme] = useTheme()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const isPhone = pathname.startsWith('/play')
  const isRoom = pathname.startsWith('/stage')

  // Presenter keys: 1–9 jump through the demo, T switches theme.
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
  if (isRoom) return <Stage />

  return (
    <Shell theme={theme} onToggleTheme={toggleTheme}>
      <Routes>
        <Route path="/" element={<Navigate replace to="/test" />} />
        <Route path="/test" element={<CrashTest />} />
        <Route path="/test/gate" element={<Gate />} />
        <Route path="/test/range" element={<Range />} />
        <Route path="/test/case/:runId/:variantId" element={<CaseReplay />} />
        <Route path="/monitor" element={<Watch />} />
        <Route path="/monitor/inbox" element={<Live />} />
        <Route path="/connect" element={<Connect />} />
        <Route path="/report/:runId" element={<Report />} />
        <Route path="/gate" element={<Navigate replace to="/test/gate" />} />
        <Route path="/case/:runId/:variantId" element={<OldCase />} />
        <Route path="/watch" element={<Navigate replace to="/monitor" />} />
        <Route path="/live" element={<Navigate replace to="/monitor/inbox" />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Shell>
  )
}
