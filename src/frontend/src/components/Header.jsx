import { Link, useLocation } from 'react-router-dom'
import { Moon, Sun } from 'lucide-react'
import Mark from './Mark.jsx'
import { COPY, DEMO_STEPS } from '../copy.js'
import { USE_MOCK } from '../api.js'

export function isStepActive(step, pathname) {
  if (step.match === '/') return pathname === '/'
  return pathname.startsWith(step.match)
}

export function MockBadge({ className = '' }) {
  if (!USE_MOCK) return null
  return (
    <span
      title={COPY.app.mockBadgeTitle}
      className={`mono inline-flex items-center rounded-[4px] border border-brand px-2 py-0.5 text-[12px] font-semibold tracking-wide text-ink ${className}`}
    >
      {COPY.app.mockBadge}
    </span>
  )
}

export default function Header({ theme, onToggleTheme }) {
  const { pathname } = useLocation()
  return (
    <header className="no-print fixed inset-x-0 top-0 z-40 h-16 border-b border-line bg-bg">
      <div className="mx-auto flex h-full max-w-[1344px] items-center gap-6 px-4 sm:px-8">
        <Link to="/" className="flex shrink-0 items-center gap-3" aria-label="VIGIL home">
          <Mark size={32} />
          <span className="display text-[20px]">{COPY.app.name}</span>
        </Link>

        <nav aria-label={COPY.app.presenterLabel} className="hidden min-w-0 flex-1 justify-center md:flex">
          <ol className="flex items-center gap-1">
            {DEMO_STEPS.map((s) => {
              const active = isStepActive(s, pathname)
              return (
                <li key={s.key}>
                  <Link
                    to={s.path}
                    aria-current={active ? 'step' : undefined}
                    className={`flex h-9 items-center gap-2 rounded-full px-3 text-[16px] ${
                      active
                        ? 'bg-brand font-semibold text-on-brand'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    <span className="mono text-[14px]">{s.key}</span>
                    <span className="hidden xl:inline">{s.label}</span>
                  </Link>
                </li>
              )
            })}
          </ol>
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-3 md:ml-0">
          <button
            type="button"
            onClick={onToggleTheme}
            className="btn btn-quiet h-9 min-h-0 px-2"
            title="T"
            aria-label={theme === 'night' ? COPY.app.themeDay : COPY.app.themeNight}
          >
            {theme === 'night' ? <Sun size={18} strokeWidth={1.75} /> : <Moon size={18} strokeWidth={1.75} />}
          </button>
          <MockBadge />
        </div>
      </div>
    </header>
  )
}
