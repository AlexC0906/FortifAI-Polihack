import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Activity, ChevronRight, FileText, FlaskConical, Menu, Moon, Plug, Presentation, Sun, X } from 'lucide-react'
import Mark from './Mark.jsx'
import { COPY, NAV, TABS } from '../copy.js'
import { USE_MOCK } from '../api.js'

const ICONS = { test: FlaskConical, monitor: Activity, connect: Plug, report: FileText }

export function MockBadge({ className = '' }) {
  if (!USE_MOCK) return null
  return (
    <span
      title={COPY.app.mockBadgeTitle}
      className={`mono inline-flex h-7 items-center gap-1.5 rounded-[3px] border border-brand px-2 text-[13px] font-semibold tracking-wide text-ink ${className}`}
    >
      <span className="h-2 w-2 rounded-[1px] bg-brand" aria-hidden />
      {COPY.app.mockBadge}
    </span>
  )
}

// Where am I: section › view › item. Derived from the route only.
function crumbsOf(pathname) {
  const parts = pathname.split('/').filter(Boolean)
  const [section, sub, ...rest] = parts
  if (section === 'test') {
    const root = { label: COPY.nav.test, to: '/test' }
    if (sub === 'gate') return [root, { label: TABS.test[1].label }]
    if (sub === 'case') return [root, { label: COPY.replay.title }, { label: decodeURIComponent(rest[1] ?? ''), mono: true }]
    return [root, { label: TABS.test[0].label }]
  }
  if (section === 'monitor')
    return [{ label: COPY.nav.monitor, to: '/monitor' }, { label: sub === 'inbox' ? TABS.monitor[1].label : TABS.monitor[0].label }]
  if (section === 'connect') return [{ label: COPY.nav.connect }]
  if (section === 'report') return [{ label: COPY.nav.report }, { label: decodeURIComponent(sub ?? ''), mono: true }]
  return []
}

function NavList({ onNavigate }) {
  const { pathname } = useLocation()
  return (
    <nav aria-label={COPY.app.navLabel} className="flex flex-col gap-1">
      {NAV.map((n) => {
        const Icon = ICONS[n.icon]
        const active = pathname.startsWith(n.match ?? n.to)
        return (
          <Link
            key={n.to}
            to={n.to}
            onClick={onNavigate}
            aria-current={active ? 'page' : undefined}
            className={`group relative flex items-center gap-3 rounded-[4px] px-3 py-2.5 ${
              active ? 'bg-surface-2 text-ink' : 'text-muted hover:bg-surface hover:text-ink'
            }`}
          >
            {active && <span className="absolute inset-y-2 left-0 w-[3px] rounded-r-[2px] bg-brand" aria-hidden />}
            <Icon size={20} strokeWidth={1.75} aria-hidden className="shrink-0" />
            <span className="min-w-0">
              <span className={`block text-[17px] leading-tight ${active ? 'font-semibold' : 'font-medium'}`}>{n.label}</span>
              <span className="block text-[14px] leading-tight text-muted">{n.hint}</span>
            </span>
          </Link>
        )
      })}
    </nav>
  )
}

function RailFooter({ theme, onToggleTheme, onNavigate }) {
  return (
    <div className="mt-auto flex flex-col gap-3 border-t border-line pt-4">
      <Link
        to="/stage"
        onClick={onNavigate}
        className="flex items-center gap-3 rounded-[4px] px-3 py-2 text-muted hover:bg-surface hover:text-ink"
      >
        <Presentation size={20} strokeWidth={1.75} aria-hidden />
        <span>
          <span className="block text-[16px] font-medium leading-tight">{COPY.app.room}</span>
          <span className="block text-[14px] leading-tight">{COPY.app.roomHint}</span>
        </span>
      </Link>
      <div className="flex items-center justify-between gap-2 px-3">
        <span className="text-[13px] text-muted">{COPY.app.keysHint}</span>
        <button
          type="button"
          onClick={onToggleTheme}
          className="btn btn-quiet h-8 min-h-0 px-2"
          title="T"
          aria-label={theme === 'night' ? COPY.app.themeDay : COPY.app.themeNight}
        >
          {theme === 'night' ? <Sun size={16} strokeWidth={1.75} /> : <Moon size={16} strokeWidth={1.75} />}
        </button>
      </div>
    </div>
  )
}

function Brand() {
  return (
    <Link to="/test" className="flex items-center gap-3 px-3" aria-label="VIGIL home">
      <Mark size={30} />
      <span className="display text-[19px]">{COPY.app.name}</span>
    </Link>
  )
}

export default function Shell({ theme, onToggleTheme, children }) {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const crumbs = crumbsOf(pathname)

  useEffect(() => setOpen(false), [pathname])

  return (
    <div className="min-h-[100dvh] lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      {/* Rail: desktop */}
      <aside className="no-print sticky top-0 hidden h-[100dvh] flex-col gap-6 border-r border-line bg-rail px-3 py-5 lg:flex">
        <Brand />
        <NavList />
        <RailFooter theme={theme} onToggleTheme={onToggleTheme} />
      </aside>

      <div className="min-w-0">
        {/* Top bar: location + data provenance */}
        <header className="no-print sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-bg/95 px-4 backdrop-blur-[2px] sm:px-8">
          <button
            type="button"
            className="btn btn-quiet h-9 min-h-0 px-2 lg:hidden"
            onClick={() => setOpen(true)}
            aria-label={COPY.app.menu}
          >
            <Menu size={18} />
          </button>
          <span className="lg:hidden">
            <Mark size={24} />
          </span>
          <ol className="flex min-w-0 items-center gap-1.5 text-[15px]" aria-label="Breadcrumb">
            {crumbs.map((c, i) => (
              <li key={i} className="flex min-w-0 items-center gap-1.5">
                {i > 0 && <ChevronRight size={14} className="shrink-0 text-muted" aria-hidden />}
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
          <div className="ml-auto flex shrink-0 items-center gap-3">
            <span className="hidden text-[14px] text-muted sm:inline">{COPY.app.source}</span>
            {USE_MOCK ? (
              <MockBadge />
            ) : (
              <span className="mono inline-flex h-7 items-center gap-1.5 rounded-[3px] border border-line px-2 text-[13px]">
                <span className="pulse h-2 w-2 rounded-full bg-success" aria-hidden />
                {COPY.app.liveSource}
              </span>
            )}
          </div>
        </header>

        <main className="print-flat mx-auto max-w-[1240px] px-4 pb-16 pt-6 sm:px-8">{children}</main>
      </div>

      {/* Rail: phones and narrow windows */}
      {open && (
        <div className="no-print fixed inset-0 z-50 bg-black/50 lg:hidden" onClick={() => setOpen(false)}>
          <aside
            className="flex h-full w-[280px] flex-col gap-6 border-r border-line bg-rail px-3 py-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <Brand />
              <button type="button" className="btn btn-quiet h-9 min-h-0 px-2" onClick={() => setOpen(false)} aria-label={COPY.crash.close}>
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
