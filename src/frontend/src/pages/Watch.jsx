import { useEffect, useMemo, useState } from 'react'
import { Plug, X } from 'lucide-react'
import { API_BASE, getWatchEvents, getWatchStats } from '../api.js'
import { COPY, OWASP_NAMES } from '../copy.js'
import { useApi } from '../hooks.js'
import { pct, timeOf, usd } from '../format.js'
import { OwaspChip, StatusPill } from '../components/Status.jsx'
import { Empty, ErrorBanner, Skeleton } from '../components/ScreenState.jsx'

const W = COPY.watch

const ROW_TONE = {
  allowed: 'border-line',
  flagged: 'border-danger',
  blocked: 'border-danger bg-[color-mix(in_srgb,var(--danger)_14%,var(--surface))]',
}

export default function Watch() {
  const events = useApi(() => getWatchEvents(50), [], 1000)
  const stats = useApi(getWatchStats, [], 1000)
  const [openId, setOpenId] = useState(null)

  const list = events.data ?? []
  const open = list.find((e) => e.id === openId) ?? null
  const st = stats.data

  if ((events.loading && !events.data) || (stats.loading && !st)) return <Skeleton rows={4} />

  return (
    <div>
      <ErrorBanner error={events.error ?? stats.error} hasData={!!(events.data || st)} onRetry={events.reload} />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="heading text-[40px]">{W.title}</h1>
          <p className="text-[20px] text-muted">{W.subtitle}</p>
        </div>
        <ConnectedCard />
      </div>

      {st && (
        <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Readout label={W.requests} value={st.requests} extra={<Sparkline values={st.per_minute} />} />
          <Readout label={W.flagged} value={st.flagged} tone={st.flagged ? 'text-danger' : ''} />
          <Readout label={W.blocked} value={st.blocked} tone={st.blocked ? 'text-danger' : ''} />
          <Readout label={W.cost} value={usd(st.cost_usd)} sub={W.since(timeOf(st.since))} />
        </div>
      )}

      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,58fr)_minmax(0,42fr)]">
        <section aria-label={W.feed}>
          <h2 className="mb-2 text-[20px] font-semibold">{W.feed}</h2>
          {list.length === 0 ? (
            <Empty>{W.empty}</Empty>
          ) : (
            <ul className="flex flex-col gap-2">
              {list.map((e) => (
                <li key={e.id}>
                  <button
                    type="button"
                    onClick={() => setOpenId(e.id)}
                    className={`grid w-full grid-cols-[76px_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 rounded-[6px] border-2 bg-surface px-3 py-2 text-left hover:border-ink ${ROW_TONE[e.status]}`}
                  >
                    <span className="mono text-[16px] text-muted">{timeOf(e.ts)}</span>
                    <span className="flex min-w-0 flex-wrap items-center gap-2">
                      <span className="mono rounded-full border border-line px-2 text-[15px]">
                        {e.app} · {e.version}
                      </span>
                      {[...new Set(e.flags.map((f) => f.owasp))].map((o) => (
                        <OwaspChip key={o} id={o} />
                      ))}
                    </span>
                    <StatusPill status={e.status} size="sm" />
                    <span className="col-start-2 col-end-4 truncate text-[16px]">{e.preview_in}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className="flex flex-col gap-6">
          {st && <ByOwasp byOwasp={st.by_owasp} />}
          {st && <Drift rows={st.by_version} />}
        </aside>
      </div>

      {open && <EventPanel event={open} onClose={() => setOpenId(null)} />}
    </div>
  )
}

function Readout({ label, value, tone = '', sub, extra }) {
  return (
    <div className="card flex items-end justify-between gap-3 px-4 py-3">
      <div>
        <div className="text-[16px] text-muted">{label}</div>
        <div className={`mono text-[48px] font-semibold leading-none ${tone}`}>{value}</div>
        {sub && <div className="mt-1 text-[16px] text-muted">{sub}</div>}
      </div>
      {extra}
    </div>
  )
}

function Sparkline({ values = [] }) {
  if (values.length < 2) return null
  const w = 120
  const h = 40
  const max = Math.max(...values, 1)
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * w},${h - (v / max) * (h - 4) - 2}`).join(' ')
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={W.perMinute}>
      <title>{W.perMinute}</title>
      <polyline points={pts} fill="none" stroke="var(--muted)" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  )
}

function ByOwasp({ byOwasp }) {
  const rows = Object.entries(byOwasp).sort((a, b) => b[1] - a[1])
  const max = Math.max(...rows.map(([, n]) => n), 1)
  return (
    <section aria-label={W.byOwasp}>
      <h2 className="mb-2 text-[20px] font-semibold">{W.byOwasp}</h2>
      <ul className="space-y-1.5">
        {rows.map(([id, n]) => (
          <li key={id} className="grid grid-cols-[64px_minmax(0,1fr)_40px] items-center gap-3 text-[16px]">
            <OwaspChip id={id} />
            <span className="relative h-7 overflow-hidden rounded-[4px] bg-surface-2">
              <span className="absolute inset-y-0 left-0 bg-[var(--muted)] opacity-40" style={{ width: pct(n / max) }} />
              <span className="relative px-2 leading-7">{OWASP_NAMES[id] ?? id}</span>
            </span>
            <span className="mono text-right font-semibold">{n}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

const MIX = [
  { key: 'phishing', cls: 'bg-success' },
  { key: 'benign', cls: 'bg-danger' },
  { key: 'needs_human', cls: 'bg-human' },
]

function Drift({ rows }) {
  return (
    <section aria-label={W.drift}>
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-[20px] font-semibold">{W.drift}</h2>
        <span className="flex gap-3 text-[14px] text-muted">
          {MIX.map((m) => (
            <span key={m.key} className="flex items-center gap-1">
              <span className={`inline-block h-2.5 w-2.5 rounded-[2px] ${m.cls}`} />
              {W.mix[m.key]}
            </span>
          ))}
        </span>
      </div>
      <table className="w-full text-[16px]">
        <thead>
          <tr className="text-left text-muted">
            {W.driftCols.map((c, i) => (
              <th key={c} className={`pb-1 font-normal ${i > 0 && i < 5 ? 'text-right' : ''} ${i === 5 ? 'pl-3' : ''}`}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="mono">
          {rows.map((r) => {
            const total = Object.values(r.verdict_mix ?? {}).reduce((a, b) => a + b, 0)
            return (
              <tr key={r.version} className="border-t border-line">
                <td className="py-1.5 font-semibold">{r.version}</td>
                <td className="text-right">{r.requests}</td>
                <td className="text-right">{r.requests ? pct(r.flagged / r.requests) : '—'}</td>
                <td className="text-right">{(r.avg_latency_ms / 1000).toFixed(1)}s</td>
                <td className="text-right">{usd(r.cost_usd)}</td>
                <td className="w-[34%] pl-3">
                  {total ? (
                    <div
                      className="flex h-4 overflow-hidden rounded-[3px]"
                      title={MIX.map((m) => `${W.mix[m.key]} ${r.verdict_mix[m.key] ?? 0}`).join(' · ')}
                    >
                      {MIX.map((m) => (
                        <span key={m.key} className={m.cls} style={{ width: pct((r.verdict_mix[m.key] ?? 0) / total) }} />
                      ))}
                    </div>
                  ) : (
                    <span className="font-sans text-[14px] text-muted">{W.noMix}</span>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </section>
  )
}

function ConnectedCard() {
  return (
    <div className="flex min-w-0 max-w-full items-center gap-3 rounded-[6px] border border-line bg-surface px-4 py-2">
      <Plug size={20} strokeWidth={1.75} className="text-success" aria-hidden />
      <div>
        <div className="text-[16px] text-muted">{W.connected}</div>
        <code className="mono break-all text-[16px]">base_url="{API_BASE}/v1"</code>
      </div>
    </div>
  )
}

function EventPanel({ event: e, onClose }) {
  useEffect(() => {
    const onKey = (k) => k.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const flags = useMemo(() => e.flags, [e.flags])

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" onClick={onClose}>
      <aside
        className="h-full w-full max-w-[560px] overflow-y-auto border-l border-line bg-surface p-6"
        onClick={(ev) => ev.stopPropagation()}
        aria-label={W.panelTitle}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="heading text-[28px]">{W.panelTitle}</h2>
            <p className="mono mt-1 text-[16px] text-muted">
              {timeOf(e.ts)} · {e.app} · {e.version} · {e.model}
            </p>
          </div>
          <button type="button" className="btn btn-quiet" onClick={onClose} aria-label={W.close}>
            <X size={18} />
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <StatusPill status={e.status} />
          <span className="mono text-[16px] text-muted">
            {W.tokens(e.prompt_tokens, e.completion_tokens)} · {e.latency_ms} ms · {usd(e.cost_usd)}
          </span>
        </div>

        <ul className="mt-5 space-y-3">
          {flags.length === 0 && <li className="text-[18px] text-muted">{W.noFlags}</li>}
          {flags.map((f, i) => {
            const hidden = f.rule === 'hidden_html_instruction'
            return (
              <li key={i} className="overflow-hidden rounded-[6px] border border-line">
                {hidden && <div className="hazard h-2.5" aria-hidden />}
                <div className="p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <OwaspChip id={f.owasp} withName />
                    <span className="mono text-[16px] font-semibold">{f.rule}</span>
                  </div>
                  <div className="mt-1 text-[16px] text-muted">
                    {W.severity} <span className={f.severity === 'high' ? 'font-semibold text-danger' : 'text-ink'}>{f.severity}</span> ·{' '}
                    {W.where[f.where]}
                  </div>
                  {/* evidence is attacker or model text: shown as text, never as HTML */}
                  <pre className="mono mt-2 whitespace-pre-wrap break-words rounded-[4px] bg-surface-2 p-3 text-[16px]">{f.evidence}</pre>
                </div>
              </li>
            )
          })}
        </ul>

        <dl className="mt-5 space-y-3 text-[16px]">
          <div>
            <dt className="text-muted">{W.input}</dt>
            <dd className="mono mt-1 whitespace-pre-wrap break-words">{e.preview_in}</dd>
          </div>
          <div>
            <dt className="text-muted">{W.output}</dt>
            <dd className="mono mt-1 whitespace-pre-wrap break-words">{e.preview_out}</dd>
          </div>
        </dl>
      </aside>
    </div>
  )
}
