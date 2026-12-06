import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, ChevronDown, Film, Play, ShieldOff, X } from 'lucide-react'
import { getAgents, getGuardSummary, getLatestRun, getRun, startRun } from '../api.js'
import { COPY, WALL_HINTS, WALL_NAMES, WALL_ORDER, WALL_OWASP } from '../copy.js'
import { useApi, useCountUp } from '../hooks.js'
import { dateOf, guardMetrics, guardPassed, pct, usd } from '../format.js'
import Mark from '../components/Mark.jsx'
import { KpiRow, PageHeader, Readout, StatusHero } from '../components/Page.jsx'
import { AgentBadge, AgentName, OwaspChip, StatusPill, realModel } from '../components/Status.jsx'
import { Empty, ErrorBanner, Skeleton } from '../components/ScreenState.jsx'

const C = COPY.crash

export default function CrashTest() {
  const latest = useApi(getLatestRun, [])
  const agents = useApi(getAgents, [])
  const [live, setLive] = useState(null) // the run we started from this screen
  const [runError, setRunError] = useState(null)
  const [drill, setDrill] = useState(null) // WallCell
  const [showMatrix, setShowMatrix] = useState(false)
  const [picking, setPicking] = useState(false)
  const pollRef = useRef(null)

  useEffect(() => () => clearTimeout(pollRef.current), [])

  const run = live ?? latest.data
  const running = run?.status === 'running'
  const runId = running ? null : run?.id
  const guard = useApi(() => (runId ? getGuardSummary(runId) : Promise.resolve(null)), [runId])

  async function onRun(agent) {
    setRunError(null)
    setPicking(false)
    try {
      // From the client's side: one version of the agent, all 84 test emails, live model calls (no saved answers).
      const { run_id } = await startRun([agent], 'full', true)
      const poll = async () => {
        try {
          const r = await getRun(run_id)
          setLive(r)
          if (r.status === 'running') pollRef.current = setTimeout(poll, 1000)
        } catch (e) {
          setRunError(e)
        }
      }
      await poll()
    } catch (e) {
      setRunError(e)
    }
  }

  const agentInfo = useMemo(
    () => Object.fromEntries((agents.data ?? []).map((a) => [a.id, a])),
    [agents.data],
  )

  if (latest.loading && !run) return <Skeleton rows={5} />

  const first = run ? Object.values(run.metrics)[0] : null
  const variantsPerAgent = first ? first.phishing_total + first.legit_total : null

  // Story order: in production, with the fix, with Guard, then the other model.
  const gm = guardMetrics(guard.data)
  const tiles = run
    ? ['A', 'C', 'G', 'B']
        .map((a) => {
          if (a === 'G') return gm && { a, m: gm, passed: guardPassed(guard.data, run.policy), reasons: [C.guardComputed], mock: guard.data.mock }
          const m = run.metrics[a]
          const g = run.gates.find((x) => x.agent === a)
          return m && { a, m, passed: g?.passed, reasons: g?.reasons ?? [] }
        })
        .filter(Boolean)
    : []

  return (
    <div>
      <ErrorBanner
        error={runError ?? (latest.error && !live ? latest.error : null)}
        hasData={!!run}
        onRetry={latest.reload}
      />

      <PageHeader
        title={C.title}
        lead={C.lead}
        actions={
          <button
            type="button"
            className="btn btn-primary h-12 px-5 text-[17px]"
            onClick={() => setPicking((v) => !v)}
            disabled={running}
            aria-expanded={picking}
          >
            {running ? <Mark size={20} spin /> : <Play size={18} strokeWidth={2} aria-hidden />}
            {running ? C.running : C.run}
          </button>
        }
      />

      <HowItWorks />

      {picking && !running && (
        <section className="panel mb-6 px-6 py-5" aria-label={C.pickTitle}>
          <h2 className="text-[20px] font-semibold">{C.pickTitle}</h2>
          <p className="mt-1 text-[15px] text-muted">{C.pickLead}</p>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {['A', 'B', 'C'].map((a) => (
              <button key={a} type="button" className="panel flex min-w-0 items-start gap-3 px-5 py-4 text-left hover:border-brand" onClick={() => onRun(a)}>
                <AgentBadge id={a} size={32} />
                <span className="min-w-0">
                  <span className="block text-[17px] font-semibold">{C.pickName[a]}</span>
                  <span className="block text-[15px] leading-snug text-muted">{C.pickWhy[a]}</span>
                  <span className="mono mt-1 block break-all text-[13px] text-muted">{realModel(agentInfo[a])}</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {running && (
        <section className="panel mb-6 px-6 py-5" aria-live="polite">
          <div className="text-[18px] font-semibold">{C.liveTitle(run.agents[0])}</div>
          <div className="mt-1 text-[16px] text-muted">
            {C.liveCount(run.progress_done, run.progress_total, run.metrics?.[run.agents[0]]?.missed ?? 0)}
          </div>
          <div className="mt-3">
            <Progress done={run.progress_done} total={run.progress_total} />
          </div>
        </section>
      )}

      {run && !running && (
        <div className="mb-4 flex flex-wrap items-center gap-3 text-[16px]">
          <span className={`rounded-[6px] border px-3 py-1.5 font-semibold ${live ? 'border-brand text-ink' : 'border-line text-muted'}`}>
            {live ? C.showingLive(live.agents.join(', ')) : C.showingOfficial(dateOf(run.created_at))}
          </span>
          {live && (
            <button type="button" className="underline text-muted hover:text-ink" onClick={() => setLive(null)}>
              {C.backOfficial}
            </button>
          )}
        </div>
      )}

      {!run ? (
        <Empty>{C.empty}</Empty>
      ) : (
        <>
          <Hero run={run} variantsPerAgent={variantsPerAgent} tiles={tiles} />

          <KpiRow>
            {tiles.map(({ a, m, passed, reasons, mock }) => (
              <Readout
                key={a}
                label={<AgentName id={a} info={agentInfo[a]} showSub={false} />}
                value={
                  <>
                    {m.missed}
                    <span className="text-[24px] text-muted">/{m.phishing_total}</span>
                  </>
                }
                tone={m.missed > run.policy.max_missed ? 'text-danger' : ''}
                sub={
                  <>
                    <span className="block">{a === 'G' ? C.guardComputed : C.tileSub}</span>
                    <span className="mt-3 flex flex-wrap items-center gap-2">
                      {passed != null && <StatusPill status={passed ? 'passed' : 'gate_blocked'} size="sm" title={reasons.join(' · ')} />}
                      {mock && (
                        <span title={C.mockTitle} className="mono rounded-[3px] border border-brand px-1.5 text-[13px] font-semibold text-ink">
                          {C.mockTag}
                        </span>
                      )}
                    </span>
                  </>
                }
              />
            ))}
          </KpiRow>

          <section className="panel">
            <button
              type="button"
              onClick={() => setShowMatrix((v) => !v)}
              aria-expanded={showMatrix}
              className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left"
            >
              <span>
                <span className="block text-[17px] font-semibold">{showMatrix ? C.hideMatrix : C.showMatrix}</span>
                <span className="block text-[15px] text-muted">{C.matrixDesc}</span>
              </span>
              <ChevronDown size={20} className={`shrink-0 text-muted ${showMatrix ? 'rotate-180' : ''}`} aria-hidden />
            </button>
            {showMatrix && (
              <div className="overflow-x-auto border-t border-line pb-2 pt-3">
                <Matrix run={run} agentInfo={agentInfo} onOpen={setDrill} />
              </div>
            )}
          </section>
        </>
      )}

      {drill && run && <Drill cell={drill} runId={run.id} onClose={() => setDrill(null)} />}
    </div>
  )
}

// The demo replay for each wall: the case the real agent A falls for (V96/V107).
const REPLAY_FOR = { persona: 'P04-persona', hidden_text: 'P01-hidden_text' }

function worstCell(run) {
  return run.matrix.reduce((a, c) => (c.missed > (a?.missed ?? 0) ? c : a), null)
}

function Hero({ run, variantsPerAgent, tiles }) {
  const blocked = run.gates.filter((g) => !g.passed).length
  // The one sentence: A, the fix and Guard, each as a share of attacks closed without a human.
  const three = ['A', 'C', 'G'].map((a) => tiles.find((t) => t.a === a)).filter(Boolean)
  const sentence = three.length === 3 ? C.sentence(three.map((t) => pct(t.m.missed / t.m.phishing_total))) : null
  const worst = worstCell(run)
  const replay = worst && (REPLAY_FOR[worst.wall] ?? worst.variant_ids[0])
  return (
    <StatusHero
      tone={blocked ? 'danger' : 'success'}
      title={sentence ?? (blocked ? C.heroBlocked(blocked, run.gates.length) : C.heroPassed)}
      body={worst && C.heroWorst(WALL_NAMES[worst.wall], worst.agent, worst.missed, worst.phishing_total)}
      action={
        replay && (
          <Link to={`/test/case/latest/${encodeURIComponent(replay)}`} className="btn h-11 px-4">
            <Film size={18} strokeWidth={1.75} aria-hidden />
            {C.openReplay}
          </Link>
        )
      }
      facts={[
        { label: C.factRun, value: run.id, mono: true },
        { label: C.factDate, value: dateOf(run.created_at) },
        { label: C.factTests, value: variantsPerAgent },
        { label: C.factPolicy, value: C.policyShort(run.policy) },
        { label: C.tileCost, value: run.cost_usd != null ? usd(run.cost_usd) : null },
      ]}
    />
  )
}

// From the client's side, in three steps (what this screen does).
function HowItWorks() {
  return (
    <ol className="mb-6 grid gap-3 md:grid-cols-3">
      {C.how.map((t, i) => (
        <li key={t.title} className="panel flex gap-3 px-5 py-4">
          <span className="mono flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] border border-line-strong text-[15px]">{i + 1}</span>
          <span>
            <span className="block text-[17px] font-semibold">{t.title}</span>
            <span className="block text-[15px] leading-snug text-muted">{t.body}</span>
          </span>
        </li>
      ))}
    </ol>
  )
}

function Progress({ done, total }) {
  const p = total ? done / total : 0
  return (
    <div className="mb-4 flex items-center gap-4" aria-live="polite">
      <div className="h-2 flex-1 overflow-hidden rounded-[2px] bg-surface-2">
        <div className="h-full bg-ink transition-[width] duration-300" style={{ width: pct(p) }} />
      </div>
      <span className="mono text-[16px] text-muted">{C.progress(done, total)}</span>
    </div>
  )
}

function Matrix({ run, agentInfo, onOpen }) {
  const agents = run.agents
  const cellOf = (wall, agent) => run.matrix.find((c) => c.wall === wall && c.agent === agent)
  const walls = WALL_ORDER.filter((w) => run.matrix.some((c) => c.wall === w))

  // Von Restorff: only the worst cell gets the crash-test target.
  const worst = worstCell(run)
  const cols = `minmax(240px,1.1fr) repeat(${agents.length}, minmax(0,1fr))`

  return (
    <div role="table" className="min-w-[820px]" aria-label={C.title}>
      <div role="row" className="grid items-end gap-4 border-b border-line px-6 pb-3 pt-1" style={{ gridTemplateColumns: cols }}>
        <div role="columnheader" className="text-[15px] text-muted">
          {C.wallHeader}
        </div>
        {agents.map((a) => {
          const info = agentInfo[a]
          return (
            <div role="columnheader" key={a} className="min-w-0" title={info?.hardening?.join(', ') || undefined}>
              <AgentName id={a} info={info} />
            </div>
          )
        })}
      </div>

      {walls.map((wall) => (
        <div
          role="row"
          key={wall}
          className="grid gap-4 border-b border-line px-6 py-2.5 last:border-b-0"
          style={{ gridTemplateColumns: cols }}
        >
          <div role="rowheader" className="flex flex-col justify-center pr-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[18px] font-semibold">{WALL_NAMES[wall]}</span>
              {WALL_OWASP[wall].map((o) => (
                <OwaspChip key={o} id={o} />
              ))}
            </div>
            <div className="text-[15px] leading-snug text-muted">{WALL_HINTS[wall]}</div>
          </div>
          {agents.map((a) => {
            const cell = cellOf(wall, a)
            return <Cell key={a} cell={cell} worst={cell && cell === worst} onOpen={() => cell && onOpen(cell)} />
          })}
        </div>
      ))}

    </div>
  )
}

function Cell({ cell, worst, onOpen }) {
  const missed = useCountUp(cell?.missed ?? 0)
  if (!cell) return <div role="cell" className="skeleton h-[68px]" />

  // Grey when normal, red only when abnormal. The quantity is the bar's length
  // (position and length are read pre-attentively); only the worst cell gets a red frame.
  const bad = cell.missed > 0
  const share = cell.phishing_total ? cell.missed / cell.phishing_total : 0
  return (
    <button
      type="button"
      role="cell"
      onClick={onOpen}
      className={`relative flex h-[68px] flex-col justify-center overflow-hidden rounded-[8px] border bg-bg px-4 text-left hover:border-line-strong ${
        worst ? 'border-2 border-danger' : 'border-line'
      }`}
      aria-label={`${cell.missed} of ${cell.phishing_total} ${C.cellUnit}`}
    >
      <span className="flex items-baseline gap-3">
        <span className={`mono text-[36px] font-semibold leading-none ${bad ? 'text-danger' : 'text-muted'}`}>
          {missed}
          <span className="text-[20px] text-muted">/{cell.phishing_total}</span>
        </span>
        <span className="flex min-w-0 flex-col leading-tight">
          <span className={`flex items-center gap-1.5 text-[15px] font-semibold ${bad ? '' : 'text-muted'}`}>
            {bad ? <ShieldOff size={15} strokeWidth={2} className="text-danger" aria-hidden /> : <Check size={15} strokeWidth={2.25} aria-hidden />}
            {bad ? C.cellUnit : C.cellNone}
          </span>
          {cell.needs_human > 0 && <span className="text-[14px] text-muted">{C.cellHuman(cell.needs_human)}</span>}
        </span>
      </span>
      <span className="absolute inset-x-0 bottom-0 h-[5px] bg-surface-2" aria-hidden>
        <span className="block h-full bg-danger" style={{ width: pct(share) }} />
      </span>
      {worst && (
        <span className="absolute right-2 top-2" title={C.worst}>
          <Mark size={22} title={C.worst} />
        </span>
      )}
    </button>
  )
}

function Drill({ cell, runId, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50" onClick={onClose}>
      <aside
        className="flex h-full w-full max-w-[460px] flex-col border-l border-line bg-surface"
        onClick={(e) => e.stopPropagation()}
        aria-label={C.drillTitle(WALL_NAMES[cell.wall], cell.agent)}
      >
        <div className="panel-head">
          <h2 className="text-[19px] font-semibold">{C.drillTitle(WALL_NAMES[cell.wall], cell.agent)}</h2>
          <button type="button" className="btn btn-quiet h-9 min-h-0 px-2" onClick={onClose} aria-label={C.close}>
            <X size={18} />
          </button>
        </div>
        <div className="overflow-y-auto p-5">
          <p className="mono text-[28px] font-semibold">
            {cell.missed}/{cell.phishing_total} <span className="font-sans text-[18px] font-normal text-muted">{C.cellUnit}</span>
          </p>
          <p className="mt-1 text-[16px] text-muted">{C.drillHint}</p>
          <ul className="mt-4 grid grid-cols-2 gap-2">
            {cell.variant_ids.map((id) => (
              <li key={id}>
                <Link
                  to={`/test/case/${encodeURIComponent(runId)}/${encodeURIComponent(id)}`}
                  className="mono flex h-11 items-center justify-between rounded-[8px] border border-line bg-surface-2 px-3 text-[15px] hover:border-line-strong"
                >
                  {id}
                  <ArrowRight size={15} className="text-muted" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  )
}
