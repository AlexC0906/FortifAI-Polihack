import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Activity, ChevronDown, ChevronRight, Crosshair, DoorClosed, Eye, FileText, FlaskConical, Inbox, Menu, Moon, Plug, Presentation, RotateCcw, Sun, X } from 'lucide-react'
import Mark, { Wordmark } from './Mark.jsx'
import { COPY, DEMO_STEPS, MORE, PHASES } from '../copy.js'
import { USE_MOCK, resetDemo } from '../api.js'

const ICONS = { inbox: Inbox, eye: Eye, monitor: Activity, test: FlaskConical, gate: DoorClosed, report: FileText, connect: Plug, room: Presentation, range: Crosshair }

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

// Where am I: demo step › item. Derived from the route only.
function crumbsOf(pathname) {
  const [section, sub, ...rest] = pathname.split('/').filter(Boolean)
  if (section === 'test') {
    if (sub === 'gate') return [{ label: COPY.nav.gate }]
    if (sub === 'case') return [{ label: DEMO_STEPS[1].label }, { label: decodeURIComponent(rest[1] ?? ''), mono: true }]
    if (sub === 'range') return [{ label: COPY.nav.range }]
    return [{ label: COPY.nav.test }]
  }
  if (section === 'monitor') return [{ label: sub === 'inbox' ? COPY.nav.inbox : COPY.nav.monitor }]
  if (section === 'connect') return [{ label: COPY.nav.more }, { label: sub === 'apps' ? COPY.apps.title : COPY.nav.connect }]
  if (section === 'report') return [{ label: COPY.nav.report }, { label: decodeURIComponent(sub ?? ''), mono: true }]
  return []
}

function isActive(pathname, n) {
  const m = n.match ?? n.path ?? n.to
  return n.end ? pathname === m : pathname.startsWith(m)
}

function NavList({ onNavigate }) {
  const { pathname } = useLocation()
  return (
    <nav aria-label={COPY.app.navLabel} className="flex flex-col gap-4">
      {PHASES.map((ph) => (
        <div key={ph.id} className="flex flex-col gap-1">
          <div className="px-3 pb-0.5 text-[12px] font-semibold uppercase tracking-[0.08em] text-muted">
            {ph.label} <span className="font-normal normal-case tracking-normal">· {ph.hint}</span>
          </div>
          {DEMO_STEPS.filter((n) => n.phase === ph.id).map((n) => {
              const Icon = ICONS[n.icon]
              const active = isActive(pathname, n)
              return (
                <Link
                  key={n.key}
                  to={n.path}
                  onClick={onNavigate}
                  aria-current={active ? 'page' : undefined}
                  title={`${n.hint} (key ${n.key})`}
                  className={`group relative flex h-12 items-center gap-3 rounded-[8px] px-3 ${
                    active ? 'bg-surface-2 text-ink' : 'text-muted hover:bg-surface hover:text-ink'
                  }`}
                >
                  {active && <span className="absolute inset-y-3 left-0 w-[3px] rounded-r-[2px] bg-brand" aria-hidden />}
                  <span
                    className={`mono flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] border text-[13px] font-semibold ${
                      active ? 'border-brand bg-brand text-on-brand' : 'border-line-strong'
                    }`}
                    aria-hidden
                  >
                    {n.key}
                  </span>
                  <Icon size={18} strokeWidth={1.75} aria-hidden className="shrink-0" />
                  <span className={`text-[15px] ${active ? 'font-semibold' : 'font-medium'}`}>{n.label}</span>
                </Link>
              )
          })}
        </div>
      ))}
    </nav>
  )
}

function MoreMenu({ onNavigate }) {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(() => MORE.some((m) => pathname.startsWith(m.to)))
  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex h-10 w-full items-center justify-between rounded-[8px] px-3 text-[15px] font-medium text-muted hover:bg-surface hover:text-ink"
      >
        {COPY.nav.more}
        <ChevronDown size={16} className={open ? 'rotate-180' : ''} aria-hidden />
      </button>
      {open && (
        <ul className="mt-1 flex flex-col gap-1">
          {MORE.map((m) => {
            const Icon = ICONS[m.icon]
            const active = pathname === m.to || pathname.startsWith(`${m.to}/`) && !MORE.some((o) => o.to !== m.to && pathname.startsWith(o.to) && o.to.length > m.to.length)
            return (
              <li key={m.to}>
                <Link
                  to={m.to}
                  onClick={onNavigate}
                  title={m.hint}
                  aria-current={active ? 'page' : undefined}
                  className={`flex h-10 items-center gap-3 rounded-[8px] px-3 text-[15px] ${
                    active ? 'bg-surface-2 font-semibold text-ink' : 'text-muted hover:bg-surface hover:text-ink'
                  }`}
                >
                  <Icon size={18} strokeWidth={1.75} aria-hidden />
                  {m.label}
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

function RailFooter({ theme, onToggleTheme, onNavigate }) {
  return (
    <div className="mt-auto flex flex-col gap-3 border-t border-line pt-4">
      <MoreMenu onNavigate={onNavigate} />
      <ResetDemo />
      <div className="flex items-center justify-between gap-2 px-4">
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

// D-023: what reset_demo.py does, from a button. Shows READY or what to fix.
function ResetDemo() {
  const T = COPY.reset
  const [busy, setBusy] = useState(false)
  const [res, setRes] = useState(null) // { ready, problems } | { error }
  async function go() {
    if (!window.confirm(T.confirm)) return
    setBusy(true)
    setRes(null)
    try {
      setRes(await resetDemo())
    } catch (e) {
      const m = String(e.message ?? e)
      setRes({ error: m.startsWith('403') ? T.forbidden : m })
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="px-4">
      <button type="button" className="btn btn-quiet h-10 w-full justify-start px-3" onClick={go} disabled={busy}>
        <RotateCcw size={16} strokeWidth={2} aria-hidden /> {busy ? T.working : T.button}
      </button>
      {res && (
        <div role="status" className="mt-2 text-[13px]">
          {res.error ? (
            <span className="text-danger">{res.error}</span>
          ) : res.ready ? (
            <span className="mono font-semibold text-success">{T.ready}</span>
          ) : (
            <>
              <span className="font-semibold text-danger">{T.notReady}</span>
              <ul className="mt-1 list-disc pl-4 text-muted">
                {res.problems.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  )
}

function Brand() {
  return (
    <Link to="/test" className="flex h-12 items-center gap-3 px-4" aria-label={`${COPY.app.name} home`}>
      <Mark size={30} />
      <Wordmark className="text-[22px]" />
    </Link>
  )
}

export default function Shell({ theme, onToggleTheme, children }) {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const crumbs = crumbsOf(pathname)

  useEffect(() => setOpen(false), [pathname])

  return (
    <div className="min-h-[100dvh] lg:grid lg:grid-cols-[256px_minmax(0,1fr)]">
      {/* Rail: desktop */}
      <aside className="no-print sticky top-0 hidden h-[100dvh] flex-col gap-8 border-r border-line bg-rail px-3 py-5 lg:flex">
        <Brand />
        <NavList />
        <RailFooter theme={theme} onToggleTheme={onToggleTheme} />
      </aside>

      <div className="min-w-0">
        {/* Top bar: location + data provenance */}
        <header className="no-print sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-bg/95 px-4 backdrop-blur-[2px] sm:px-10">
          <button
            type="button"
            className="btn btn-quiet h-9 min-h-0 px-2 lg:hidden"
            onClick={() => setOpen(true)}
            aria-label={COPY.app.menu}
          >
            <Menu size={18} />
          </button>
          <span className="flex items-center gap-2 lg:hidden">
            <Mark size={24} />
            <Wordmark className="text-[17px]" />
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

        <main className="print-flat mx-auto max-w-[1320px] px-4 pb-16 pt-8 sm:px-10">{children}</main>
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
