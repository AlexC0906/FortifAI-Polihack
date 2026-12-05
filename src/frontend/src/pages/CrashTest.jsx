import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, Film, Play, ShieldOff, X } from 'lucide-react'
import { getAgents, getLatestRun, getRun, startRun } from '../api.js'
import { COPY, TABS, WALL_HINTS, WALL_NAMES, WALL_ORDER, WALL_OWASP } from '../copy.js'
import { useApi, useCountUp } from '../hooks.js'
import { dateOf, pct, usd } from '../format.js'
import Mark from '../components/Mark.jsx'
import { KpiRow, PageHeader, Panel, Readout, StatusHero } from '../components/Page.jsx'
import { AgentBadge, OwaspChip, StatusPill } from '../components/Status.jsx'
import { Empty, ErrorBanner, Skeleton } from '../components/ScreenState.jsx'

const C = COPY.crash

export default function CrashTest() {
  const latest = useApi(getLatestRun, [])
  const agents = useApi(getAgents, [])
  const [live, setLive] = useState(null) // the run we started from this screen
  const [runError, setRunError] = useState(null)
  const [drill, setDrill] = useState(null) // WallCell
  const pollRef = useRef(null)

  useEffect(() => () => clearTimeout(pollRef.current), [])

  const run = live ?? latest.data
  const running = run?.status === 'running'

  async function onRun() {
    setRunError(null)
    try {
      const { run_id } = await startRun(['A', 'B', 'C'], 'demo')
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
          <button type="button" className="btn btn-primary h-12 px-5 text-[17px]" onClick={onRun} disabled={running}>
            {running ? <Mark size={20} spin /> : <Play size={18} strokeWidth={2} aria-hidden />}
            {running ? C.running : C.run}
          </button>
        }
        tabs={TABS.test}
      />

      {running && <Progress done={run.progress_done} total={run.progress_total} />}

      {!run ? (
        <Empty>{C.empty}</Empty>
      ) : (
        <>
          <Hero run={run} variantsPerAgent={variantsPerAgent} />

          <KpiRow>
            {run.agents.map((a) => {
              const m = run.metrics[a]
              const g = run.gates.find((x) => x.agent === a)
              if (!m) return null
              return (
                <Readout
                  key={a}
                  label={
                    <span className="flex items-center gap-2.5" title={COPY.agentRole[a]}>
                      <AgentBadge id={a} size={26} />
                      <span className="font-semibold text-ink">{agentInfo[a]?.name ?? `Agent ${a}`}</span>
                    </span>
                  }
                  badge={g && <StatusPill status={g.passed ? 'passed' : 'gate_blocked'} size="sm" title={g.reasons.join('\n')} />}
                  value={
                    <>
                      {m.missed}
                      <span className="text-[24px] text-muted">/{m.phishing_total}</span>
                    </>
                  }
                  tone={m.missed > run.policy.max_missed ? 'text-danger' : ''}
                  sub={C.tileSub}
                />
              )
            })}
            {run.agents.length < 4 && (
              <Readout
                label={C.tileCost}
                value={run.cost_usd != null ? usd(run.cost_usd) : '—'}
                sub={variantsPerAgent ? C.tileCostSub(variantsPerAgent * run.agents.length) : null}
              />
            )}
          </KpiRow>

          <Panel title={C.matrixTitle} desc={C.matrixDesc} bodyClass="overflow-x-auto pb-2">
            <Matrix run={run} agentInfo={agentInfo} onOpen={setDrill} />
          </Panel>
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

function Hero({ run, variantsPerAgent }) {
  const blocked = run.gates.filter((g) => !g.passed).length
  const worst = worstCell(run)
  const replay = worst && (REPLAY_FOR[worst.wall] ?? worst.variant_ids[0])
  return (
    <StatusHero
      tone={blocked ? 'danger' : 'success'}
      title={blocked ? C.heroBlocked(blocked, run.gates.length) : C.heroPassed}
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
      ]}
    />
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
            <div role="columnheader" key={a} className="flex min-w-0 items-center gap-3">
              <AgentBadge id={a} size={34} />
              <div className="min-w-0">
                <div className="flex items-baseline gap-2 text-[18px] font-semibold leading-tight">
                  {info?.name ?? a}
                  <span className="text-[15px] font-normal text-muted">{COPY.agentRole[a]}</span>
                </div>
                {info && (
                  <div className="mono truncate text-[14px] text-muted" title={info.description}>
                    {info.model}
                    {info.hardening.length > 0 && (
                      <span title={info.hardening.join('\n')}> · {C.hardening(info.hardening.length)}</span>
                    )}
                  </div>
                )}
              </div>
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
