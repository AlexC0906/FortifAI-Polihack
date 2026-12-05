import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, RotateCcw } from 'lucide-react'
import { getAgents, getLatestRun, getRun, startRun } from '../api.js'
import { COPY, WALL_NAMES } from '../copy.js'
import { useApi, usePrefersReducedMotion } from '../hooks.js'
import { automationKept, pct, sentToHuman } from '../format.js'
import Mark from '../components/Mark.jsx'
import { AgentBadge, Stamp } from '../components/Status.jsx'
import { Empty, ErrorBanner, Skeleton } from '../components/ScreenState.jsx'

const G = COPY.gate

// Merge a fresh run of some agents (e.g. only C) into the run on screen.
function mergeRun(base, fresh) {
  if (!base) return fresh
  const agents = fresh.agents
  return {
    ...base,
    metrics: { ...base.metrics, ...Object.fromEntries(agents.map((a) => [a, fresh.metrics[a]]).filter(([, m]) => m)) },
    gates: [...base.gates.filter((g) => !agents.includes(g.agent)), ...fresh.gates.filter((g) => agents.includes(g.agent))],
  }
}

export default function Gate() {
  const latest = useApi(getLatestRun, [])
  const agents = useApi(getAgents, [])
  const [run, setRun] = useState(null)
  const [retesting, setRetesting] = useState(false)
  const [retestError, setRetestError] = useState(null)
  const [cycle, setCycle] = useState(0) // bumps to replay C's barrier
  const pollRef = useRef(null)

  useEffect(() => {
    if (latest.data && !run) setRun(latest.data)
  }, [latest.data, run])
  useEffect(() => () => clearTimeout(pollRef.current), [])

  const info = useMemo(() => Object.fromEntries((agents.data ?? []).map((a) => [a.id, a])), [agents.data])

  async function retestC() {
    setRetesting(true)
    setRetestError(null)
    setCycle((c) => c + 1) // arm goes down while C is retested
    try {
      const { run_id } = await startRun(['C'], 'demo')
      const poll = async () => {
        try {
          const r = await getRun(run_id)
          if (r.status === 'running') {
            pollRef.current = setTimeout(poll, 1000)
            return
          }
          setRun((base) => mergeRun(base, r))
          setRetesting(false)
          setCycle((c) => c + 1)
        } catch (e) {
          setRetestError(e)
          setRetesting(false)
        }
      }
      await poll()
    } catch (e) {
      setRetestError(e)
      setRetesting(false)
    }
  }

  if (latest.loading && !run) return <Skeleton rows={3} />
  if (!run)
    return (
      <>
        <ErrorBanner error={latest.error} hasData={false} onRetry={latest.reload} />
        <Empty>{COPY.crash.empty}</Empty>
      </>
    )

  const order = ['A', 'B', 'C'].filter((a) => run.metrics[a])
  const gateOf = (a) => run.gates.find((g) => g.agent === a)
  const candidate = order.includes('B') ? 'B' : order[order.length - 1]
  const cm = run.metrics[candidate]
  const cg = gateOf(candidate)

  return (
    <div>
      <ErrorBanner error={retestError ?? latest.error} hasData onRetry={latest.reload} />

      <h1 className="heading text-[40px]">{G.title}</h1>
      {cm && cg && (
        <p className="mt-1 text-[28px] font-semibold leading-tight">
          {G.headline(candidate, cm.missed, cm.phishing_total)}{' '}
          <span className={cg.passed ? 'text-success' : 'text-danger'}>
            {cg.passed ? G.headlinePassed : G.headlineBlocked}
          </span>
        </p>
      )}
      <p className="mono mt-2 text-[16px] text-muted">
        {COPY.crash.policyTitle}: {COPY.crash.policy(run.policy).join(' · ')}
      </p>

      <div className="mt-5 grid items-stretch gap-3 lg:grid-cols-[minmax(0,1fr)_32px_minmax(0,1fr)_32px_minmax(0,1fr)]">
        {order.map((a, i) => (
          <FragmentWithArrow key={a} last={i === order.length - 1}>
            <AgentColumn
              id={a}
              info={info[a]}
              metrics={run.metrics[a]}
              gate={gateOf(a)}
              busy={a === 'C' && retesting}
              cycle={a === 'C' ? cycle : 0}
            />
          </FragmentWithArrow>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-6">
        <Broke run={run} />
        {order.includes('C') && (
          <button type="button" className="btn btn-primary h-14 px-6 text-[20px]" onClick={retestC} disabled={retesting}>
            {retesting ? <Mark size={22} spin /> : <RotateCcw size={20} strokeWidth={2} aria-hidden />}
            {retesting ? G.retesting : G.retest}
          </button>
        )}
      </div>
    </div>
  )
}

function FragmentWithArrow({ children, last }) {
  return (
    <>
      {children}
      {!last && (
        <div className="hidden items-center justify-center lg:flex" aria-hidden>
          <ArrowRight size={28} strokeWidth={1.75} className="text-muted" />
        </div>
      )}
    </>
  )
}

function AgentColumn({ id, info, metrics: m, gate, busy, cycle }) {
  const reduced = usePrefersReducedMotion()
  const passed = gate?.passed && !busy
  // The arm starts down and lifts once on screen (peak-end: C's barrier rises).
  const [lifted, setLifted] = useState(false)
  useEffect(() => {
    setLifted(false)
    if (!passed) return
    const t = setTimeout(() => setLifted(true), reduced ? 0 : 700)
    return () => clearTimeout(t)
  }, [passed, cycle, reduced])

  return (
    <section className="card flex flex-col px-5 pb-4 pt-4" aria-label={`Agent ${id}`}>
      <div className="flex items-center gap-3">
        <AgentBadge id={id} size={40} />
        <div>
          <div className="text-[22px] font-semibold leading-tight">{info?.name ?? id}</div>
          <div className="text-[16px] text-muted">{COPY.agentRole[id]}</div>
        </div>
      </div>

      <div className="mt-3">
        <span className={`mono text-[64px] font-semibold leading-none ${m.missed > 1 ? 'text-danger' : ''}`}>
          {m.missed}
          <span className="text-[36px] text-muted">/{m.phishing_total}</span>
        </span>
        <div className="text-[20px]">{G.missed}</div>
      </div>

      <dl className="mt-3 grid grid-cols-[1fr_1fr_1.25fr] gap-2 border-t border-line pt-3">
        <Fact label={G.falseAlarms} value={`${m.false_alarms}/${m.legit_total}`} />
        <Fact label={G.sentToHuman} value={`${sentToHuman(m)}/${m.phishing_total + m.legit_total}`} />
        <Fact label={G.automationKept} value={pct(automationKept(m))} />
      </dl>

      <Barrier lifted={lifted} />
      <div className="relative z-10 -mt-2 flex h-[112px] items-center justify-center">
        {busy ? null : gate?.passed ? (
          lifted && (
            <Stamp kind="success" className="text-[60px]" style={{ fontStretch: '112%' }}>
              {COPY.status.passed}
            </Stamp>
          )
        ) : (
          gate && (
            <Stamp className="text-center" style={{ fontStretch: '100%' }}>
              <span className="block text-[22px]">{COPY.status.stampRelease}</span>
              <span className="block text-[56px]">{COPY.status.stampBlocked}</span>
            </Stamp>
          )
        )}
      </div>

      {gate && <p className="mt-3 text-[16px] leading-snug text-muted">{gate.reasons.join(' ')}</p>}
    </section>
  )
}

function Fact({ label, value }) {
  return (
    <div>
      <dd className="mono text-[24px] font-semibold leading-none">{value}</dd>
      <dt className="mt-1 text-[16px] leading-tight text-muted">{label}</dt>
    </div>
  )
}

// Boom barrier: striped arm across the card, horizontal when blocked, lifted to −80°
// when passed. The zone clips the lifted arm so it never covers the numbers above.
function Barrier({ lifted }) {
  return (
    <div className="relative mt-3 h-[84px] overflow-hidden border-b-2 border-line" aria-hidden>
      <div className="absolute bottom-0 left-1 h-[64px] w-6 rounded-t-[3px] border-2 border-ink bg-surface-2" />
      <div
        className="barrier-arm hazard absolute bottom-[40px] left-2 h-6 w-[calc(100%-16px)] rounded-[3px] border-2 border-[#0B0D10]"
        style={{ transform: lifted ? 'rotate(-80deg)' : 'rotate(0deg)' }}
      />
      <div className="absolute bottom-0 right-1 h-[40px] w-3 rounded-t-[3px] border-2 border-ink bg-surface-2" />
    </div>
  )
}

function Broke({ run }) {
  const runId = encodeURIComponent(run.id)
  return (
    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-6 gap-y-3">
      <div>
        <h2 className="text-[22px] font-semibold leading-tight">{G.brokeTitle}</h2>
        <p className="text-[16px] text-muted">{G.brokeHint}</p>
      </div>
      {run.changed_a_to_b.length === 0 ? (
        <p className="text-[18px]">{G.brokeEmpty}</p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {run.changed_a_to_b.map((vid) => {
            const [base, ...rest] = vid.split('-')
            const wall = rest.join('-')
            return (
              <li key={vid}>
                <Link
                  to={`/case/${runId}/${encodeURIComponent(vid)}`}
                  className="flex h-11 items-center gap-2 rounded-[6px] border border-line bg-surface px-3 text-[16px] hover:border-ink"
                  title={`${G.replay} ${vid}`}
                >
                  <span className="mono font-semibold">{base}</span>
                  <span className="text-muted">{WALL_NAMES[wall] ?? wall}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
