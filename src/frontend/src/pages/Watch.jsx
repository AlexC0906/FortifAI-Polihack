import { useEffect, useMemo, useState } from 'react'
import { Crosshair, Minus, Plus, Radar, X } from 'lucide-react'
import { AttackPanel } from './Live.jsx'
import { API_BASE, getWatchEvents, getWatchStats } from '../api.js'
import { COPY, OWASP_NAMES } from '../copy.js'
import { FlowLine, KpiRow, PageHeader, Panel, Readout, StatusHero } from '../components/Page.jsx'
import { useApi } from '../hooks.js'
import { pct, timeOf, usd } from '../format.js'
import { OwaspChip, StatusPill } from '../components/Status.jsx'
import { ErrorBanner, Skeleton } from '../components/ScreenState.jsx'

const W = COPY.watch

// Grey when normal; a red edge when a detector fired; red tint when blocked.
const ROW_TONE = {
  allowed: 'border-l-transparent',
  flagged: 'border-l-danger',
  blocked: 'border-l-danger bg-danger-soft',
}

export default function Watch() {
  const events = useApi(() => getWatchEvents(50), [], 1000)
  const stats = useApi(getWatchStats, [], 1000)
  const [openId, setOpenId] = useState(null)
  const [sentNote, setSentNote] = useState(false)
  const [attackOpen, setAttackOpen] = useState(false)

  const list = events.data ?? []
  const open = list.find((e) => e.id === openId) ?? null
  const st = stats.data
  const apps = [...new Set(list.map((e) => e.app))]

  if ((events.loading && !events.data) || (stats.loading && !st)) return <Skeleton rows={4} />

  // No traffic yet: say what this screen is for instead of showing a row of zeros.
  const idle = list.length === 0 && !st?.requests

  return (
    <div>
      <ErrorBanner error={events.error ?? stats.error} hasData={!!(events.data || st)} onRetry={events.reload} />

      <PageHeader
        title={COPY.nav.monitor}
        lead={W.subtitle}
        actions={
          <>
            <button
              type="button"
              className="btn btn-primary h-14 px-5 text-[18px]"
              onClick={() => setAttackOpen((o) => !o)}
              aria-expanded={attackOpen}
            >
              <Crosshair size={20} strokeWidth={2} aria-hidden />
              {COPY.attack.button}
            </button>
            <LiveDot label={W.live} />
          </>
        }
      />
      {attackOpen && (
        <AttackPanel
          onClose={() => setAttackOpen(false)}
          onSent={(seed) => {
            // Close the panel so the live feed below is in view as the requests arrive.
            setAttackOpen(false)
            setSentNote(seed || true)
            events.reload()
            stats.reload()
          }}
          onRanOther={() => {
            setAttackOpen(false)
            setSentNote(true)
          }}
        />
      )}
      {sentNote && !attackOpen && (
        <div role="status" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-brand px-4 py-3 text-[16px]">
          <span>
            {W.sentNote}
            {typeof sentNote === 'string' && <span className="mono ml-2 rounded-[4px] border border-line px-2 py-0.5 text-[14px]">seed {sentNote}</span>}
          </span>
          <button type="button" className="text-muted underline hover:text-ink" onClick={() => setSentNote(false)}>{W.close}</button>
        </div>
      )}
      <FlowLine at="guard" />

      {idle && (
        <div className="grid-12">
          <section className="panel col-span-12 flex flex-col items-start gap-3 px-7 py-10 xl:col-span-7">
            <span className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-line-strong text-muted" aria-hidden>
              <Radar size={28} strokeWidth={1.75} />
            </span>
            <h2 className="heading text-[26px]">{W.emptyTitle}</h2>
            <p className="max-w-[52ch] text-[17px] leading-snug text-muted">{W.emptyBody}</p>
            <ol className="mt-2 flex flex-col gap-2 text-[17px]">
              {W.howSteps.map((t, i) => (
                <li key={t} className="flex gap-3">
                  <span className="mono flex h-7 w-7 shrink-0 items-center justify-center rounded-[3px] border border-line-strong text-[14px]">{i + 1}</span>
                  <span>{t}</span>
                </li>
              ))}
            </ol>
            <button type="button" className="btn btn-primary mt-3 h-12 px-5 text-[17px]" onClick={() => setAttackOpen(true)}>
              <Crosshair size={18} strokeWidth={2} aria-hidden /> {COPY.attack.button}
            </button>
          </section>
          <div className="col-span-12 xl:col-span-5">
            <OneLine />
          </div>
        </div>
      )}

      {!idle && st && (
        <StatusHero
          tone={st.flagged ? 'danger' : 'success'}
          title={st.flagged ? W.heroFlagged(st.flagged, st.requests) : W.heroClean(st.requests)}
          body={W.heroBody}
          facts={[
            { label: W.factEndpoint, value: `${API_BASE}/v1`, mono: true },
            { label: W.factApps, value: apps.join(', ') || '—' },
            { label: W.factLast, value: list[0] ? timeOf(list[0].ts) : '—', mono: true },
          ]}
        />
      )}

      {!idle && st && (
        <KpiRow>
          <Readout label={W.requests} value={st.requests} sub={W.since(timeOf(st.since))} extra={<Sparkline values={st.per_minute} />} />
          <Readout label={W.flagged} value={st.flagged} tone={st.flagged ? 'text-danger' : ''} sub={st.requests ? `${pct(st.flagged / st.requests)} ${W.ofRequests}` : null} />
          <Readout label={W.blocked} value={st.blocked} tone={st.blocked ? 'text-danger' : ''} sub={W.blockedSub} />
          <Readout label={W.cost} value={usd(st.cost_usd)} sub={W.costSub} />
        </KpiRow>
      )}

      {!idle && (
      <div className="grid-12">
        <Panel className="col-span-12 xl:col-span-8" title={W.feed} desc={W.feedHint} bodyClass="pb-2">
          {list.length === 0 ? (
            <p className="px-6 pb-4 text-[16px] text-muted">{W.emptyBody}</p>
          ) : (
            <ul className="divide-y divide-[var(--border)] border-t border-line">
              {list.map((e) => (
                <li key={e.id}>
                  <button
                    type="button"
                    onClick={() => setOpenId(e.id)}
                    className={`grid w-full grid-cols-[72px_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 border-l-4 px-5 py-3 text-left hover:bg-surface-2 ${ROW_TONE[e.status]}`}
                  >
                    <span className="mono text-[15px] text-muted">{timeOf(e.ts)}</span>
                    <span className="flex min-w-0 flex-wrap items-center gap-2">
                      <span className="text-[15px] font-semibold">{e.app}</span>
                      <span className="mono text-[14px] text-muted">{e.version}</span>
                      {[...new Set(e.flags.map((f) => f.owasp))].map((o) => (
                        <OwaspChip key={o} id={o} />
                      ))}
                    </span>
                    <StatusPill status={e.status} size="sm" />
                    <span className="col-start-2 col-end-4 truncate text-[15px] text-muted">{e.preview_in}</span>
                    {e.flags.slice(0, 2).map((f, i) => (
                      // the rule that fired and its evidence: plain text, never HTML
                      <span key={i} className="mono col-start-2 col-end-4 flex min-w-0 items-baseline gap-2 text-[14px]">
                        <span className="shrink-0 font-semibold text-danger">{f.rule}</span>
                        <span className="truncate text-muted">{f.evidence}</span>
                      </span>
                    ))}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <div className="col-span-12 flex flex-col gap-6 xl:col-span-4">
          <OneLine />
          {st && <ByOwasp byOwasp={st.by_owasp} />}
        </div>
        <div className="col-span-12">{st && <Drift rows={st.by_version} />}</div>
      </div>
      )}

      {open && <EventPanel event={open} onClose={() => setOpenId(null)} />}
    </div>
  )
}

// The whole integration: one changed line in the agent's code.
function OneLine() {
  return (
    <Panel title={W.connected}>
      <pre className="mono overflow-x-auto rounded-[8px] border border-line text-[14px] leading-relaxed">
        <span className="flex items-start gap-2 bg-danger-soft px-3 py-1.5">
          <Minus size={14} className="mt-1 shrink-0 text-danger" aria-label="removed" />
          <span className="whitespace-pre-wrap break-words">{W.connectedBefore}</span>
        </span>
        <span className="flex items-start gap-2 bg-success-soft px-3 py-1.5">
          <Plus size={14} className="mt-1 shrink-0 text-success" aria-label="added" />
          <span className="whitespace-pre-wrap break-all">{W.connectedAfter}</span>
        </span>
      </pre>
      <p className="mt-3 text-[16px] font-semibold">{W.connectedNote}</p>
    </Panel>
  )
}

export function LiveDot({ label }) {
  return (
    <span className="inline-flex h-10 items-center gap-2 rounded-[8px] border border-line px-3.5 text-[15px] text-muted">
      <span className="pulse h-2.5 w-2.5 rounded-full bg-success" aria-hidden />
      {label}
    </span>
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
    <Panel className="h-full" title={W.byOwasp} desc={W.byOwaspHint}>
      <ul className="space-y-2">
        {rows.map(([id, n]) => (
          <li key={id} className="grid grid-cols-[64px_minmax(0,1fr)_40px] items-center gap-3 text-[16px]">
            <OwaspChip id={id} />
            <span className="relative h-8 overflow-hidden rounded-[6px] bg-surface-2">
              <span className="absolute inset-y-0 left-0 bg-danger opacity-25" style={{ width: pct(n / max) }} />
              <span className="relative block truncate px-2.5 text-[15px] leading-8">{OWASP_NAMES[id] ?? id}</span>
            </span>
            <span className="mono text-right font-semibold">{n}</span>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

const MIX = [
  { key: 'phishing', cls: 'bg-success' },
  { key: 'benign', cls: 'bg-danger' },
  { key: 'needs_human', cls: 'bg-human' },
]

function Drift({ rows }) {
  return (
    <Panel
      title={W.drift}
      desc={W.driftHint}
      meta={
        <span className="flex gap-3 text-[14px] text-muted">
          {MIX.map((m) => (
            <span key={m.key} className="flex items-center gap-1">
              <span className={`inline-block h-2.5 w-2.5 rounded-[2px] ${m.cls}`} />
              {W.mix[m.key]}
            </span>
          ))}
        </span>
      }
    >
      <table className="dtable -mx-3 w-[calc(100%+24px)] text-[15px]">
        <thead>
          <tr>
            {W.driftCols.map((c, i) => (
              <th key={c} className={i > 0 && i < 5 ? 'text-right' : ''}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="mono">
          {rows.map((r) => {
            const total = Object.values(r.verdict_mix ?? {}).reduce((a, b) => a + b, 0)
            return (
              <tr key={r.version}>
                <td className="font-semibold">{r.version}</td>
                <td className="text-right">{r.requests}</td>
                <td className="text-right">{r.requests ? pct(r.flagged / r.requests) : '—'}</td>
                <td className="text-right">{(r.avg_latency_ms / 1000).toFixed(1)}s</td>
                <td className="text-right">{usd(r.cost_usd)}</td>
                <td className="w-[30%]">
                  {total ? (
                    <div
                      className="flex h-3.5 overflow-hidden rounded-[2px]"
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
    </Panel>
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
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50" onClick={onClose}>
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
              <li key={i} className="overflow-hidden rounded-[4px] border border-line">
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
