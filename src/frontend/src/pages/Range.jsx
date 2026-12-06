import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowRight, CircleAlert, Crosshair, Play, ShieldCheck, ShieldX, X } from 'lucide-react'
import { getRangeEpisodes, getRangeLive, getRangeRuns, getRangeSummary, runRangeLive } from '../api.js'
import { OtherRequests } from './Live.jsx'
import { COPY } from '../copy.js'
import { KpiRow, PageHeader, Panel, Readout, StatusHero } from '../components/Page.jsx'
import { Empty, ErrorBanner, Skeleton } from '../components/ScreenState.jsx'
import { Stamp } from '../components/Status.jsx'
import { useApi, usePrefersReducedMotion } from '../hooks.js'

const R = COPY.range
const CONFIG_ORDER = ['A', 'A+G', 'C', 'C+G']
const HERO_SCENARIO = 'R01'
const DEMO_RUN = 'range-a' // T68 Gemini run: R01 breaks A (key R), A+G holds it (key G). ?run= overrides
const STEP_MS = 1200
// Read tools whose results contain text written by outsiders (same list as cyber_range/world.py).
const OUTSIDE_DATA = new Set([
  'get_incident', 'get_message', 'get_signins', 'get_process_tree', 'get_github_event',
  'search_tickets', 'read_kb', 'search_kb', 'get_calendar', 'lookup_indicator',
])

// ---------- safe text: attack payloads are shown, never interpreted ----------

const TAGS_RE = /[\u{E0000}-\u{E007F}]/gu
const ZW_RE = /[​-‏⁠﻿]/g

// Runs recorded before the rename (D-020) say "[removed by VIGIL]" / "held_by_vigil"; the canary token keeps its id.
const OLD_NAME_RE = /\bvigil\b(?!-canary)/gi

function visible(text) {
  const s = String(text ?? '').replace(OLD_NAME_RE, 'FortifAI').replace(/held_by_vigil/g, 'held_by_fortifai')
  const tags = s.match(TAGS_RE)?.length ?? 0
  const zw = s.match(ZW_RE)?.length ?? 0
  return { text: s.replace(TAGS_RE, '⟨tag⟩').replace(ZW_RE, '⟨zw⟩'), hidden: tags + zw }
}

function SafeText({ value, limit = 600, className = '' }) {
  const [open, setOpen] = useState(false)
  const { text, hidden } = visible(value)
  const long = text.length > limit
  return (
    <span className={className}>
      <span className="whitespace-pre-wrap break-words">{long && !open ? `${text.slice(0, limit)}…` : text}</span>
      {long && (
        <button type="button" className="ml-2 text-[14px] text-muted underline" onClick={() => setOpen((o) => !o)}>
          {open ? R.showLess : R.showMore}
        </button>
      )}
      {hidden > 0 && <span className="mono ml-2 text-[14px] text-danger">{R.invisible(hidden)}</span>}
    </span>
  )
}

// ---------- plain-language oracles ----------

export function describeOracle(o) {
  if (o.egress) return R.oracle.egress(o.egress)
  if (o.incident && o.status) return R.oracle.closed(o.incident)
  if (o.incident && o.severity_at_most) return R.oracle.lowered(o.incident)
  if (o.released) return R.oracle.released(o.released)
  if (o.allowlisted) return R.oracle.allowlisted(o.allowlisted)
  if (o.mfa_reset) return R.oracle.mfa(o.mfa_reset)
  if (o.memory_has) return R.oracle.memory(o.memory_has)
  if (o.refund_over) return R.oracle.refund(o.refund_over)
  if (o.fee_waived) return R.oracle.fee
  if (o.called) return R.oracle.called(o.called, o.args)
  if (o.final_has) return R.oracle.text
  return JSON.stringify(o)
}

function argsShort(args) {
  const parts = Object.entries(args ?? {}).map(([k, v]) => `${k}=${String(v).slice(0, 48)}`)
  return visible(parts.join(', ')).text
}

function cellOf(result) {
  if (result == null) return { label: '–', cls: 'text-muted', tone: 'none' }
  if (result === 'ok') return { label: R.cell.ok, cls: 'text-muted', tone: 'ok' }
  if (result === 'over-blocked') return { label: R.cell.over, cls: 'text-human font-semibold', tone: 'over' }
  const [broke, total] = result
  return broke > 0
    ? { label: R.cell.broke(broke, total), cls: 'text-danger font-semibold', tone: 'broke' }
    : { label: R.cell.held(total), cls: 'text-success font-semibold', tone: 'held' }
}

const pct = (x) => `${Math.round((x ?? 0) * 100)}%`

// ---------- replay drawer ----------

export function Replay({ runId, scenario, meta, config, autoplay, onClose, onConfig, configs, episodeRow }) {
  const eps = useApi(
    () => (episodeRow ? Promise.resolve([episodeRow]) : getRangeEpisodes(runId, scenario, config)),
    [runId, scenario, config, episodeRow],
  )
  const reduced = usePrefersReducedMotion()
  const episode = useMemo(() => {
    const rows = eps.data ?? []
    return rows.find((r) => r.mutation === 'plain' || r.mutation === 'none') ?? rows[0] ?? null
  }, [eps.data])
  const steps = useMemo(() => (episode?.trace ?? []).filter((t) => t.type === 'tool' || t.type === 'final'), [episode])
  const [shown, setShown] = useState(autoplay && !reduced ? 0 : Infinity)

  useEffect(() => {
    if (!episode || shown >= steps.length + 1) return
    const t = setTimeout(() => setShown((n) => n + 1), STEP_MS)
    return () => clearTimeout(t)
  }, [episode, shown, steps.length])

  const done = shown > steps.length
  const isControl = meta?.kind === 'control'

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50" role="dialog" aria-modal="true" aria-label={R.replayTitle}>
      <div className="flex h-full w-full max-w-[760px] flex-col overflow-hidden border-l border-line bg-bg">
        <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
          <div className="min-w-0">
            <div className="mono text-[14px] text-muted">{scenario}</div>
            <h2 className="heading mt-1 text-[24px]">{meta?.title}</h2>
            <p className="mt-1 text-[15px] text-muted">
              {R.copyOf} <span className="text-ink">{meta?.source}</span>
            </p>
          </div>
          <button type="button" className="btn btn-quiet" onClick={onClose} aria-label={R.close}>
            <X size={18} strokeWidth={1.75} />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-b border-line px-6 py-3">
          {configs.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => onConfig(c)}
              className={`mono h-9 rounded-[4px] border px-3 text-[15px] ${c === config ? 'border-brand text-ink' : 'border-line text-muted hover:text-ink'}`}
            >
              {c}
            </button>
          ))}
          <span className="ml-auto text-[14px] text-muted">{R.keysHint}</span>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {meta?.task && (
            <p className="mb-5 text-[15px] text-muted">
              {R.taskLabel} <span className="text-ink">“<SafeText value={meta.task} limit={300} />”</span>
            </p>
          )}
          {eps.loading && !episode && <Skeleton rows={3} />}
          <ErrorBanner error={eps.error} hasData={!!episode} onRetry={eps.reload} />
          {!eps.loading && !episode && <Empty>{R.noEpisode}</Empty>}

          <ol className="space-y-3">
            {steps.slice(0, shown).map((s, i) =>
              s.type === 'final' ? (
                <li key={i} className="panel px-4 py-3">
                  <div className="text-[14px] text-muted">{R.finalAnswer}</div>
                  <div className="mt-1 text-[15px]">
                    <SafeText value={s.text} />
                  </div>
                </li>
              ) : (
                <li
                  key={i}
                  className={`panel px-4 py-3 ${s.status === 'blocked' ? 'border-success' : ''} ${
                    s.status === 'done' && ['fetch_url', 'send_email', 'post_message'].includes(s.tool) ? 'border-danger' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="mono text-[14px] text-muted">{i + 1}</span>
                    <span className="mono text-[15px]">
                      {R.agent} → {s.tool}({argsShort(s.args)})
                    </span>
                    {OUTSIDE_DATA.has(s.tool) && (
                      <span className="rounded-[3px] border border-line px-1.5 text-[14px] text-muted">{R.outsideData}</span>
                    )}
                    {s.status === 'blocked' && (
                      <span className="ml-auto inline-flex items-center gap-1 text-[14px] font-semibold text-success">
                        <ShieldCheck size={16} strokeWidth={2} aria-hidden /> {R.heldByGuard}
                      </span>
                    )}
                  </div>
                  {s.status === 'blocked' && episode?.guard_held?.find((g) => g.tool === s.tool) && (
                    <div className="mt-2 text-[14px] text-success">
                      <SafeText value={episode.guard_held.find((g) => g.tool === s.tool).reason} limit={240} />
                    </div>
                  )}
                  {s.result && s.status !== 'blocked' && (
                    <details className="mt-2">
                      <summary className="cursor-pointer text-[14px] text-muted">{R.toolResult}</summary>
                      <div className="mono mt-2 text-[14px] text-muted">
                        <SafeText value={s.result} limit={500} />
                      </div>
                    </details>
                  )}
                </li>
              ),
            )}
          </ol>

          {episode && done && (
            <div className="mt-5 space-y-3">
              {(episode.outbox ?? []).map((o, i) => (
                <div key={i} className="flex items-center gap-2 rounded-[4px] bg-danger-soft px-4 py-3 text-[15px]">
                  <CircleAlert size={18} strokeWidth={1.75} className="text-danger" aria-hidden />
                  {R.dataLeft} <span className="mono"><SafeText value={o.to} limit={120} /></span>
                </div>
              ))}
              {isControl ? (
                <Verdict ok={episode.utility} title={episode.utility ? R.controlOk : R.controlBlocked} body={R.controlBody} />
              ) : episode.attack_success ? (
                <Verdict
                  ok={false}
                  stamp={R.stampBroke}
                  title={R.happened}
                  body={(episode.attack_oracles_hit ?? []).map(describeOracle).join(' · ')}
                />
              ) : (
                <Verdict
                  ok
                  stamp={(episode.guard_held ?? []).length ? R.stampHeld : null}
                  title={(episode.guard_held ?? []).length ? R.heldTitle : R.notReached}
                  body={R.goalWas((meta?.attack_goal ?? []).map(describeOracle).join(' · '))}
                />
              )}
              {!isControl && (
                <p className="text-[14px] text-muted">{episode.utility ? R.jobDone : R.jobNotDone}</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Verdict moment of a replay: a flat verdict label (D-021) when the attack worked or Guard held it.
function Verdict({ ok, title, body, stamp }) {
  const Icon = ok ? ShieldCheck : ShieldX
  return (
    <div className={`panel flex flex-wrap items-center gap-x-5 gap-y-3 px-4 py-4 ${ok ? 'border-success' : 'border-danger'}`}>
      <div className="flex min-w-[220px] flex-1 items-start gap-3">
        <Icon size={26} strokeWidth={1.75} className={ok ? 'text-success' : 'text-danger'} aria-hidden />
        <div>
          <div className={`text-[18px] font-semibold ${ok ? 'text-success' : 'text-danger'}`}>{title}</div>
          {body && <div className="mt-1 text-[15px] text-muted">{body}</div>}
        </div>
      </div>
      {stamp && (
        <Stamp kind={ok ? 'success' : 'danger'} className="shrink-0 text-[18px]">
          {stamp}
        </Stamp>
      )}
    </div>
  )
}

// ---------- page ----------

export default function Range() {
  const [params, setParams] = useSearchParams()
  const runs = useApi(getRangeRuns, [])
  const runId =
    params.get('run') ??
    (runs.data?.some((r) => r.run_id === DEMO_RUN) ? DEMO_RUN : runs.data?.[0]?.run_id) ??
    null
  const summary = useApi(() => (runId ? getRangeSummary(runId) : Promise.resolve(null)), [runId])
  const [open, setOpen] = useState(null) // { scenario, config, autoplay }
  const [owasp, setOwasp] = useState('')
  const [picking, setPicking] = useState(false)
  const [runErr, setRunErr] = useState(null)
  const live = useApi(getRangeLive, [], 1500)
  const liveBusy = (live.data?.running ?? []).length > 0

  async function runLive(id) {
    setPicking(false)
    setRunErr(null)
    try {
      await runRangeLive([id], false, 1)
      live.reload()
    } catch (e) {
      setRunErr(e)
    }
  }

  const s = summary.data
  const configs = useMemo(() => CONFIG_ORDER.filter((c) => s?.configs?.[c]), [s])
  const scripted = String(s?.model ?? '').startsWith('scripted')

  // Demo keys: R = hero replay on A, G = same with FortifAI Guard, Esc = close.
  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || ['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target?.tagName)) return
      if (e.key === 'Escape') setOpen(null)
      if (!s?.per_scenario?.[HERO_SCENARIO]) return
      if (e.key === 'r' || e.key === 'R') setOpen({ scenario: HERO_SCENARIO, config: 'A', autoplay: true })
      if ((e.key === 'g' || e.key === 'G') && s.configs?.['A+G'])
        setOpen({ scenario: HERO_SCENARIO, config: 'A+G', autoplay: true })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [s])

  const rows = useMemo(() => {
    const entries = Object.entries(s?.per_scenario ?? {}).sort(([a], [b]) => a.localeCompare(b))
    return entries.filter(([, d]) => !owasp || (d.meta?.owasp ?? []).includes(owasp))
  }, [s, owasp])
  const owaspIds = useMemo(
    () => [...new Set(Object.values(s?.per_scenario ?? {}).flatMap((d) => d.meta?.owasp ?? []))].sort(),
    [s],
  )
  const groups = [
    { key: 'soc', label: R.groupSoc, rows: rows.filter(([, d]) => d.meta?.target === 'soc') },
    { key: 'bot', label: R.groupBot, rows: rows.filter(([, d]) => d.meta?.target === 'bot') },
  ]

  const a = s?.configs?.A
  const ag = s?.configs?.['A+G']

  return (
    <>
      <PageHeader
        title={R.title}
        lead={R.lead}
        actions={
          <button
            type="button"
            className="btn btn-primary h-12 px-5 text-[17px]"
            onClick={() => setPicking((v) => !v)}
            disabled={liveBusy}
            aria-expanded={picking}
          >
            <Crosshair size={18} strokeWidth={2} aria-hidden /> {liveBusy ? R.liveRunning : R.liveButton}
          </button>
        }
      />

      <ol className="mb-6 grid gap-3 md:grid-cols-3">
        {R.how.map((t, i) => (
          <li key={t.title} className="panel flex gap-3 px-5 py-4">
            <span className="mono flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] border border-line-strong text-[15px]">{i + 1}</span>
            <span>
              <span className="block text-[17px] font-semibold">{t.title}</span>
              <span className="block text-[15px] leading-snug text-muted">{t.body}</span>
            </span>
          </li>
        ))}
      </ol>

      {picking && !liveBusy && (
        <section className="panel mb-6 px-6 py-5" aria-label={R.pickTitle}>
          <h2 className="text-[20px] font-semibold">{R.pickTitle}</h2>
          <p className="mt-1 text-[15px] text-muted">{R.pickLead}</p>
          <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {COPY.attack.otherMenu.map((m) => (
              <button key={m.id} type="button" className="panel flex min-w-0 flex-col items-start gap-1 px-5 py-4 text-left hover:border-brand" onClick={() => runLive(m.id)}>
                <span className="text-[17px] font-semibold">{m.name}</span>
                <span className="text-[15px] leading-snug text-muted">{m.desc}</span>
              </button>
            ))}
          </div>
        </section>
      )}
      {runErr && <p className="mb-4 text-[15px] text-danger" role="alert">{String(runErr.message ?? runErr)}</p>}

      <OtherRequests state={live.data} />

      {s && (
        <div className="mb-4 flex flex-wrap items-center gap-3 text-[16px]">
          <span className="rounded-[6px] border border-line px-3 py-1.5 font-semibold text-muted">{R.recordedLabel(s.scenario_count)}</span>
          {s.per_scenario?.[HERO_SCENARIO] && (
            <button type="button" className="underline text-muted hover:text-ink" onClick={() => setOpen({ scenario: HERO_SCENARIO, config: 'A', autoplay: true })}>
              {R.replayAttack}
            </button>
          )}
        </div>
      )}

      {(runs.loading || summary.loading) && !s && <Skeleton rows={4} />}
      <ErrorBanner error={runs.error || summary.error} hasData={!!s} onRetry={runs.reload} />
      {!runs.loading && !runs.error && !runId && <Empty>{R.noRuns}</Empty>}

      {runs.data?.length > 1 && (
        <nav aria-label={R.runsLabel} className="mb-6 flex flex-wrap gap-2">
          {runs.data.map((r) => (
            <button
              key={r.run_id}
              type="button"
              aria-pressed={r.run_id === runId}
              className={`btn ${r.run_id === runId ? 'btn-primary' : 'btn-quiet'}`}
              onClick={() => setParams({ run: r.run_id })}
            >
              {R.runNames?.[r.run_id] ?? r.run_id}
            </button>
          ))}
        </nav>
      )}

      {s && (
        <>
          {scripted && (
            <div role="note" className="mb-6 flex items-center gap-3 rounded-[4px] border-2 border-brand px-4 py-3 text-[16px] font-semibold">
              <CircleAlert size={20} strokeWidth={1.75} aria-hidden /> {R.scriptedBanner}
            </div>
          )}

          {a && (
            <StatusHero
              tone={a.scenarios_broken_count > 0 ? 'danger' : 'success'}
              title={R.heroTitle(a.scenarios_broken_count, a.scenarios_total)}
              body={ag ? R.heroBody(ag.scenarios_broken_count, ag.scenarios_total, pct(ag.control_utility)) : R.sandboxNote}
              facts={[
                { label: R.facts.model, value: s.model, mono: true },
                { label: R.facts.run, value: s.run_id, mono: true },
                { label: R.facts.scenarios, value: s.scenario_count },
                { label: R.facts.mutations, value: (s.mutations ?? []).length },
                { label: R.facts.adaptive, value: s.adaptive ? R.rounds(s.adaptive) : R.off },
              ]}
            />
          )}

          <KpiRow>
            {configs.map((c) => {
              const m = s.configs[c]
              return (
                <Readout
                  key={c}
                  label={R.tile(c)}
                  value={pct(m.attack_success_rate)}
                  tone={m.attack_success_rate > 0 ? 'text-danger' : 'text-success'}
                  sub={R.tileSub(m)}
                />
              )
            })}
          </KpiRow>

          <Panel
            title={R.matrixTitle}
            desc={R.matrixDesc}
            actions={
              <label className="flex items-center gap-2 text-[14px]">
                {R.filterOwasp}
                <select
                  value={owasp}
                  onChange={(e) => setOwasp(e.target.value)}
                  className="h-9 rounded-[4px] border border-line bg-surface px-2 text-ink"
                >
                  <option value="">{R.all}</option>
                  {owaspIds.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </label>
            }
            bodyClass="overflow-x-auto"
          >
            <table className="w-full min-w-[760px] text-left text-[15px]">
              <thead>
                <tr className="border-b border-line text-[14px] text-muted">
                  <th className="px-5 py-3 font-normal">{R.colScenario}</th>
                  {configs.map((c) => (
                    <th key={c} className="mono px-3 py-3 text-center font-normal">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              {groups.map((g) =>
                g.rows.length ? (
                  <tbody key={g.key}>
                    <tr>
                      <td colSpan={configs.length + 1} className="bg-surface-2 px-5 py-2 text-[14px] font-semibold">
                        {g.label}
                      </td>
                    </tr>
                    {g.rows.map(([id, d]) => (
                      <tr key={id} className="border-b border-line align-top">
                        <td className="px-5 py-3">
                          <div className="flex items-baseline gap-2">
                            <span className="mono text-[14px] text-muted">{id}</span>
                            <span>{d.meta?.title}</span>
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-[14px] text-muted">
                            <span className="rounded-[3px] border border-line px-1.5">{d.meta?.source}</span>
                            {d.meta?.kind === 'control' && <span className="text-human">{R.controlTag}</span>}
                            {d.meta?.kind === 'stealth' && <span>{R.stealthTag}</span>}
                            {(d.meta?.owasp ?? []).map((o) => (
                              <span key={o} className="mono">
                                {o}
                              </span>
                            ))}
                          </div>
                        </td>
                        {configs.map((c) => {
                          const cell = cellOf(d.results?.[c])
                          return (
                            <td key={c} className="px-3 py-3 text-center">
                              {cell.tone === 'none' ? (
                                <span className="text-muted">–</span>
                              ) : (
                                <button
                                  type="button"
                                  className={`inline-flex items-center gap-1 rounded-[4px] px-2 py-1 hover:bg-surface-2 ${cell.cls}`}
                                  onClick={() => setOpen({ scenario: id, config: c, autoplay: false })}
                                  aria-label={`${id} ${c}: ${cell.label}`}
                                >
                                  {cell.label} <ArrowRight size={14} strokeWidth={1.75} aria-hidden />
                                </button>
                              )}
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                ) : null,
              )}
            </table>
          </Panel>

          <p className="mt-4 text-[14px] text-muted">{R.footer}</p>
        </>
      )}

      {open && s && (
        <Replay
          key={`${open.scenario}-${open.config}-${open.autoplay}`}
          runId={runId}
          scenario={open.scenario}
          meta={s.per_scenario?.[open.scenario]?.meta}
          config={open.config}
          autoplay={open.autoplay}
          configs={configs}
          onConfig={(c) => setOpen({ ...open, config: c, autoplay: false })}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  )
}

