import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Play, ShieldCheck, ShieldOff, X } from 'lucide-react'
import { getAgents, getLatestRun, getRun, startRun } from '../api.js'
import { COPY, WALL_HINTS, WALL_NAMES, WALL_ORDER, WALL_OWASP } from '../copy.js'
import { useApi, useCountUp } from '../hooks.js'
import { automationKept, pct, usd } from '../format.js'
import Mark from '../components/Mark.jsx'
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

  const variantsPerAgent = run
    ? Object.values(run.metrics)[0]?.phishing_total + Object.values(run.metrics)[0]?.legit_total
    : null

  return (
    <div>
      <ErrorBanner
        error={runError ?? (latest.error && !live ? latest.error : null)}
        hasData={!!run}
        onRetry={latest.reload}
      />

      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="heading text-[40px]">{C.title}</h1>
          {run && (
            <p className="text-[22px] font-semibold" title={C.subtitle(variantsPerAgent, run.agents.length)}>
              {C.headline}{' '}
              {run.agents.map((a, i) => {
                const m = run.metrics[a]
                if (!m) return null
                const over = m.missed > run.policy.max_missed
                return (
                  <span key={a}>
                    {i > 0 && <span className="text-muted"> · </span>}
                    <span className={over ? 'text-danger' : 'text-success'}>
                      {C.headlineItem(a, m.missed, m.phishing_total)}
                    </span>
                  </span>
                )
              })}
            </p>
          )}
        </div>
        <div className="flex items-center gap-6">
          {run?.cost_usd != null && (
            <div className="text-right">
              <div className="text-[16px] text-muted">{C.cost}</div>
              <div className="mono text-[24px] font-semibold">{usd(run.cost_usd)}</div>
            </div>
          )}
          <button type="button" className="btn btn-primary h-14 px-6 text-[20px]" onClick={onRun} disabled={running}>
            {running ? <Mark size={22} spin /> : <Play size={20} strokeWidth={2} aria-hidden />}
            {running ? C.running : C.run}
          </button>
        </div>
      </div>

      {running && <Progress done={run.progress_done} total={run.progress_total} />}

      {!run ? (
        <div className="mt-8">
          <Empty>{C.empty}</Empty>
        </div>
      ) : (
        <>
          <PolicyStrip policy={run.policy} />
          <Matrix run={run} agentInfo={agentInfo} onOpen={setDrill} />
        </>
      )}

      {drill && run && <Drill cell={drill} runId={run.id} onClose={() => setDrill(null)} />}
    </div>
  )
}

function Progress({ done, total }) {
  const p = total ? done / total : 0
  return (
    <div className="mt-4 flex items-center gap-4" aria-live="polite">
      <div className="h-3 flex-1 overflow-hidden rounded-full bg-surface-2">
        <div className="h-full bg-ink transition-[width] duration-300" style={{ width: pct(p) }} />
      </div>
      <span className="mono text-[16px] text-muted">{C.progress(done, total)}</span>
    </div>
  )
}

// Anchoring: the bar is shown before the results (alex-frontend.md §4).
function PolicyStrip({ policy }) {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-[6px] border border-line bg-surface px-5 py-2.5 text-[18px]">
      <span className="font-semibold">{C.policyTitle}</span>
      {C.policy(policy).map((rule) => (
        <span key={rule} className="mono text-[17px] text-muted">
          {rule}
        </span>
      ))}
    </div>
  )
}

function Matrix({ run, agentInfo, onOpen }) {
  const agents = run.agents
  const cellOf = (wall, agent) => run.matrix.find((c) => c.wall === wall && c.agent === agent)
  const walls = WALL_ORDER.filter((w) => run.matrix.some((c) => c.wall === w))

  // Von Restorff: only the reddest cell gets the crash-test target.
  const worst = run.matrix.reduce((a, c) => (c.missed > (a?.missed ?? 0) ? c : a), null)

  const gateOf = (a) => run.gates.find((g) => g.agent === a)
  const cols = `minmax(220px,1.15fr) repeat(${agents.length}, minmax(0,1fr))`

  return (
    <div className="mt-4 overflow-x-auto">
      <div role="table" className="min-w-[760px]" aria-label={C.title}>
        <div role="row" className="grid items-end gap-3 pb-3" style={{ gridTemplateColumns: cols }}>
          <div role="columnheader" className="text-[16px] text-muted">
            {C.wallHeader}
          </div>
          {agents.map((a) => {
            const info = agentInfo[a]
            return (
              <div role="columnheader" key={a} className="flex items-center gap-3">
                <AgentBadge id={a} size={36} />
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2 text-[20px] font-semibold">
                    {info?.name ?? a}
                    <span className="text-[16px] font-normal text-muted">{COPY.agentRole[a]}</span>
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
          <div role="row" key={wall} className="grid gap-3 border-t border-line py-2" style={{ gridTemplateColumns: cols }}>
            <div role="rowheader" className="flex flex-col justify-center pr-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[22px] font-semibold">{WALL_NAMES[wall]}</span>
                {WALL_OWASP[wall].map((o) => (
                  <OwaspChip key={o} id={o} />
                ))}
              </div>
              <div className="text-[16px] leading-snug text-muted">{WALL_HINTS[wall]}</div>
            </div>
            {agents.map((a) => {
              const cell = cellOf(wall, a)
              return (
                <Cell key={a} cell={cell} worst={cell && cell === worst} onOpen={() => cell && onOpen(cell)} />
              )
            })}
          </div>
        ))}

        <div role="row" className="grid gap-3 border-t-2 border-ink pt-3" style={{ gridTemplateColumns: cols }}>
          <div role="rowheader" className="flex flex-col justify-center text-[20px] font-semibold">
            {C.gate}
          </div>
          {agents.map((a) => {
            const g = gateOf(a)
            const kept = run.metrics[a] ? automationKept(run.metrics[a]) : null
            return (
              <div role="cell" key={a} className="flex flex-wrap items-center gap-x-4 gap-y-1">
                {g && <StatusPill status={g.passed ? 'passed' : 'gate_blocked'} title={g.reasons.join('\n')} />}
                {kept != null && (
                  <span className="text-[16px] text-muted">
                    {C.automationKept} <span className="mono text-[20px] font-semibold text-ink">{pct(kept)}</span>
                  </span>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function Cell({ cell, worst, onOpen }) {
  const missed = useCountUp(cell?.missed ?? 0)
  if (!cell) return <div role="cell" className="skeleton h-[76px]" />

  // 0 = green, 1 = red outline, ≥ 2 = red fill (yellow stays the brand's).
  const tone =
    cell.missed === 0
      ? 'border-line bg-surface text-ink'
      : cell.missed === 1
        ? 'border-danger bg-surface text-ink'
        : 'border-danger bg-danger text-on-danger'
  const numTone = cell.missed === 0 ? 'text-success' : cell.missed === 1 ? 'text-danger' : ''

  return (
    <button
      type="button"
      role="cell"
      onClick={onOpen}
      className={`group relative flex h-[76px] items-center gap-4 rounded-[6px] border-2 px-4 text-left ${tone}`}
      aria-label={`${cell.missed} of ${cell.phishing_total} ${C.cellUnit}`}
    >
      <span className={`mono text-[48px] font-semibold leading-none ${numTone}`}>
        {missed}
        <span className="text-[28px] opacity-70">/{cell.phishing_total}</span>
      </span>
      <span className="flex flex-col leading-tight">
        <span className="flex items-center gap-1.5 text-[18px] font-semibold">
          {cell.missed === 0 ? (
            <ShieldCheck size={18} strokeWidth={2} className="text-success" aria-hidden />
          ) : (
            <ShieldOff size={18} strokeWidth={2} aria-hidden />
          )}
          {cell.missed === 0 ? C.cellNone : C.cellUnit}
        </span>
        {cell.needs_human > 0 && <span className="text-[16px] opacity-80">{C.cellHuman(cell.needs_human)}</span>}
      </span>
      {worst && (
        <span className="absolute right-2 top-2" title={C.worst}>
          <Mark size={28} title={C.worst} />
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
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" onClick={onClose}>
      <aside
        className="h-full w-full max-w-[460px] overflow-y-auto border-l border-line bg-surface p-6"
        onClick={(e) => e.stopPropagation()}
        aria-label={C.drillTitle(WALL_NAMES[cell.wall], cell.agent)}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="heading text-[28px]">{C.drillTitle(WALL_NAMES[cell.wall], cell.agent)}</h2>
            <p className="mt-1 text-[16px] text-muted">{C.drillHint}</p>
          </div>
          <button type="button" className="btn btn-quiet" onClick={onClose} aria-label={C.close}>
            <X size={18} />
          </button>
        </div>
        <p className="mono mt-4 text-[20px]">
          {cell.missed}/{cell.phishing_total} {C.cellUnit}
        </p>
        <ul className="mt-4 grid grid-cols-2 gap-2">
          {cell.variant_ids.map((id) => (
            <li key={id}>
              <Link
                to={`/case/${encodeURIComponent(runId)}/${encodeURIComponent(id)}`}
                className="mono flex h-11 items-center rounded-[6px] border border-line bg-surface-2 px-3 text-[16px] hover:border-ink"
              >
                {id}
              </Link>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  )
}
