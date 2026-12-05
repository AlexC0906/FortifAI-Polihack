import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Activity, ChevronRight, LayoutDashboard, ListChecks, Menu, Moon, Plug, Presentation, Sun, X } from 'lucide-react'
import Mark from './Mark.jsx'
import { COPY, NAV, TABS } from '../copy.js'
import { USE_MOCK } from '../api.js'

const ICONS = { overview: LayoutDashboard, tests: ListChecks, monitor: Activity, connect: Plug }

// Used by /play and /stage, whose data is still the sample files.
export function MockBadge({ className = '' }) {
  if (!USE_MOCK) return null
  return (
    <span title={COPY.app.sampleTitle} className={`chip h-7 px-2.5 text-[12px] ${className}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden />
      <span className="text-ink">{COPY.app.sample}</span>
    </span>
  )
}

// Where the numbers on this page come from: the recorded official run, or sample files.
function sourceOf(pathname) {
  if (!USE_MOCK) return 'live'
  if (pathname.startsWith('/monitor') || pathname.startsWith('/connect')) return 'sample'
  return 'recorded'
}

export function SourceChip({ pathname }) {
  const src = sourceOf(pathname)
  const map = {
    live: { dot: 'bg-success pulse', label: COPY.app.liveSource, title: '' },
    recorded: { dot: 'bg-success', label: COPY.app.recorded, title: COPY.app.recordedTitle },
    sample: { dot: 'bg-brand', label: COPY.app.sample, title: COPY.app.sampleTitle },
  }[src]
  return (
    <span title={map.title} className="chip h-7 px-2.5 text-[12px]">
      <span className={`h-1.5 w-1.5 rounded-full ${map.dot}`} aria-hidden />
      <span className="text-ink">{map.label}</span>
    </span>
  )
}

// Where am I: section › item. Derived from the route only.
function crumbsOf(pathname) {
  const [section, sub, ...rest] = pathname.split('/').filter(Boolean)
  if (!section) return [{ label: COPY.nav.overview }]
  if (section === 'tests') {
    const root = { label: COPY.nav.tests, to: '/tests' }
    return sub ? [root, { label: decodeURIComponent(sub), mono: true }] : [root]
  }
  if (section === 'monitor')
    return [{ label: COPY.nav.monitor, to: '/monitor' }, { label: sub === 'inbox' ? TABS.monitor[1].label : TABS.monitor[0].label }]
  if (section === 'connect') return [{ label: COPY.nav.connect }]
  if (section === 'report') return [{ label: COPY.nav.report }, { label: decodeURIComponent(sub ?? ''), mono: true }]
  return [{ label: [section, sub, ...rest].join('/') }]
}

function NavList({ onNavigate }) {
  return (
    <nav aria-label={COPY.app.navLabel} className="flex flex-col gap-1">
      {NAV.map((n) => {
        const Icon = ICONS[n.icon]
        return (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.end}
            onClick={onNavigate}
            title={n.hint}
            className={({ isActive }) =>
              `relative flex h-10 items-center gap-3 rounded-[10px] px-3 text-[14px] ${
                isActive ? 'bg-surface-2 font-semibold text-ink' : 'font-medium text-muted hover:bg-surface-2 hover:text-ink'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && <span className="absolute inset-y-2.5 left-0 w-[3px] rounded-r-full bg-brand" aria-hidden />}
                <Icon size={18} strokeWidth={1.75} aria-hidden className="shrink-0" />
                {n.label}
              </>
            )}
          </NavLink>
        )
      })}
    </nav>
  )
}

function RailFooter({ theme, onToggleTheme, onNavigate }) {
  return (
    <div className="mt-auto flex flex-col gap-1 border-t border-line pt-3">
      <Link
        to="/stage"
        onClick={onNavigate}
        title={COPY.app.roomHint}
        className="flex h-10 items-center gap-3 rounded-[10px] px-3 text-[14px] font-medium text-muted hover:bg-surface-2 hover:text-ink"
      >
        <Presentation size={18} strokeWidth={1.75} aria-hidden />
        {COPY.app.room}
      </Link>
      <button
        type="button"
        onClick={onToggleTheme}
        title="T"
        className="flex h-10 items-center gap-3 rounded-[10px] px-3 text-left text-[14px] font-medium text-muted hover:bg-surface-2 hover:text-ink"
      >
        {theme === 'night' ? <Sun size={18} strokeWidth={1.75} aria-hidden /> : <Moon size={18} strokeWidth={1.75} aria-hidden />}
        {theme === 'night' ? COPY.app.themeDay : COPY.app.themeNight}
      </button>
      <p className="px-3 pt-2 text-[12px] text-muted">{COPY.app.keysHint}</p>
    </div>
  )
}

function Brand() {
  return (
    <Link to="/" className="flex h-10 items-center gap-2.5 px-3" aria-label="VIGIL home">
      <Mark size={26} />
      <span className="display text-[17px]">{COPY.app.name}</span>
    </Link>
  )
}

export default function Shell({ theme, onToggleTheme, children }) {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const crumbs = crumbsOf(pathname)

  useEffect(() => setOpen(false), [pathname])

  return (
    <div className="min-h-[100dvh] lg:grid lg:grid-cols-[232px_minmax(0,1fr)]">
      <aside className="no-print sticky top-0 hidden h-[100dvh] flex-col gap-8 border-r border-line bg-rail px-3 py-5 backdrop-blur-xl lg:flex">
        <Brand />
        <NavList />
        <RailFooter theme={theme} onToggleTheme={onToggleTheme} />
      </aside>

      <div className="min-w-0">
        <header className="no-print sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-rail px-4 backdrop-blur-xl sm:px-10">
          <button type="button" className="btn btn-quiet h-9 px-2 lg:hidden" onClick={() => setOpen(true)} aria-label={COPY.app.menu}>
            <Menu size={18} />
          </button>
          <ol className="flex min-w-0 items-center gap-1.5 text-[13px]" aria-label="Breadcrumb">
            {crumbs.map((c, i) => (
              <li key={i} className="flex min-w-0 items-center gap-1.5">
                {i > 0 && <ChevronRight size={13} className="shrink-0 text-muted" aria-hidden />}
                {c.to && i < crumbs.length - 1 ? (
                  <Link to={c.to} className="truncate text-muted hover:text-ink">
                    {c.label}
                  </Link>
                ) : (
                  <span className={`truncate ${i === crumbs.length - 1 ? 'font-semibold text-ink' : 'text-muted'} ${c.mono ? 'mono' : ''}`}>
                    {c.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
          <div className="ml-auto shrink-0">
            <SourceChip pathname={pathname} />
          </div>
        </header>

        <main className="print-flat mx-auto max-w-[1280px] px-4 pb-20 pt-10 sm:px-10">{children}</main>
      </div>

      {open && (
        <div className="no-print fixed inset-0 z-50 bg-black/50 lg:hidden" onClick={() => setOpen(false)}>
          <aside
            className="glass-strong flex h-full w-[264px] flex-col gap-6 border-r border-line px-3 py-5"
            style={{ background: 'var(--glass-solid)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <Brand />
              <button type="button" className="btn btn-quiet h-9 px-2" onClick={() => setOpen(false)} aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <NavList onNavigate={() => setOpen(false)} />
            <RailFooter theme={theme} onToggleTheme={onToggleTheme} onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}
    </div>
  )
}
