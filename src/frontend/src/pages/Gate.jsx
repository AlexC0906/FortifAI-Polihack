import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, RotateCcw } from 'lucide-react'
import { getAgents, getGuardSummary, getLatestRun, getRun, startRun } from '../api.js'
import { COPY, agentLabel, WALL_NAMES } from '../copy.js'
import { PageHeader, Panel, StatusHero } from '../components/Page.jsx'
import { useApi, usePrefersReducedMotion } from '../hooks.js'
import { automationKept, guardMetrics, guardPassed, pct, sentToHuman } from '../format.js'
import Mark from '../components/Mark.jsx'
import { AgentName, Stamp } from '../components/Status.jsx'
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

  const guard = useApi(() => (run ? getGuardSummary(run.id) : Promise.resolve(null)), [run?.id])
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
        <PageHeader title={COPY.crash.title} />
        <Empty>{COPY.crash.empty}</Empty>
      </>
    )

  // Story order: the agent in production, the fix, the guard, then the other model.
  const gm = guardMetrics(guard.data)
  const metricsOf = (a) => (a === 'G' ? gm : run.metrics[a])
  const gateOf = (a) =>
    a === 'G'
      ? gm && { agent: 'G', passed: guardPassed(guard.data, run.policy), reasons: [COPY.crash.guardComputed] }
      : run.gates.find((g) => g.agent === a)
  const order = ['A', 'C', 'G', 'B'].filter((a) => metricsOf(a))
  const am = run.metrics.A
  const ag = gateOf('A')
  const verdictOf = (a) => (gateOf(a) ? G.verdict(gateOf(a).passed) : null)

  return (
    <div>
      <ErrorBanner error={retestError ?? latest.error} hasData onRetry={latest.reload} />

      <PageHeader
        title={G.title}
        lead={G.lead}
        actions={
          order.includes('C') && (
            <button type="button" className="btn btn-primary h-12 px-5 text-[17px]" onClick={retestC} disabled={retesting}>
              {retesting ? <Mark size={20} spin /> : <RotateCcw size={18} strokeWidth={2} aria-hidden />}
              {retesting ? G.retesting : G.retest}
            </button>
          )
        }
      />

      {am && ag && (
        <StatusHero
          tone={ag.passed ? 'success' : 'danger'}
          title={G.heroA(am.missed, am.phishing_total, ag.passed)}
          body={verdictOf('C') && verdictOf('G') ? G.heroAfter(verdictOf('C'), verdictOf('G')) : G.heroBody}
          facts={[
            `≤ ${run.policy.max_missed}`,
            `≤ ${run.policy.max_false_alarms}`,
            `${run.policy.max_invalid}`,
            `≤ ${Math.round(run.policy.max_human_review_rate * 100)}%`,
          ].map((value, i) => ({ label: G.ruleLabels[i], value, mono: true }))}
        />
      )}

      <div className="grid items-stretch gap-4 md:grid-cols-2 xl:grid-cols-4">
        {order.map((a) => (
          <AgentColumn
            key={a}
            id={a}
            info={info[a]}
            metrics={metricsOf(a)}
            gate={gateOf(a)}
            busy={a === 'C' && retesting}
            cycle={a === 'C' ? cycle : 0}
            mock={a === 'G' && guard.data?.mock}
            note={a === 'B' && gateOf('B')?.passed ? G.bNote : null}
          />
        ))}
      </div>

      <Broke run={run} />
    </div>
  )
}

function AgentColumn({ id, info, metrics: m, gate, busy, cycle, mock, note }) {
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
    <section className="panel flex flex-col" aria-label={agentLabel(id)}>
      <div className="panel-head items-center">
        <AgentName id={id} info={info} />
        {mock && (
          <span title={COPY.crash.mockTitle} className="mono shrink-0 rounded-[3px] border border-brand px-1.5 text-[13px] font-semibold">
            {COPY.crash.mockTag}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col px-6 pb-5 pt-1">
        <div>
          <span className={`mono text-[56px] font-semibold leading-none ${m.missed > 1 ? 'text-danger' : ''}`}>
            {m.missed}
            <span className="text-[30px] text-muted">/{m.phishing_total}</span>
          </span>
          <div className="text-[17px] text-muted">{G.missed}</div>
        </div>

        <dl className="mt-3 grid grid-cols-[1fr_1fr_1.25fr] gap-2 border-t border-line pt-3">
          <Fact label={G.falseAlarms} value={`${m.false_alarms}/${m.legit_total}`} />
          <Fact label={G.sentToHuman} value={`${sentToHuman(m)}/${m.phishing_total + m.legit_total}`} />
          <Fact label={G.automationKept} value={pct(automationKept(m))} />
        </dl>

        <Barrier lifted={lifted} />
        <div className="relative z-10 -mt-2 flex h-[100px] items-center justify-center">
          {busy ? null : gate?.passed ? (
            lifted && (
              <Stamp kind="success" className="text-[38px]" style={{ fontStretch: '100%' }}>
                {COPY.status.passed}
              </Stamp>
            )
          ) : (
            gate && (
              <Stamp className="text-center" style={{ fontStretch: '100%' }}>
                <span className="block text-[17px]">{COPY.status.stampRelease}</span>
                <span className="block text-[38px]">{COPY.status.stampBlocked}</span>
              </Stamp>
            )
          )}
        </div>

        {gate && <p className="mt-auto pt-2 text-[15px] leading-snug text-muted">{gate.reasons.join(' · ')}</p>}
        {note && <p className="pt-2 text-[16px] font-semibold leading-snug">{note}</p>}
      </div>
    </section>
  )
}

function Fact({ label, value }) {
  return (
    <div>
      <dd className="mono text-[22px] font-semibold leading-none">{value}</dd>
      <dt className="mt-1 text-[15px] leading-tight text-muted">{label}</dt>
    </div>
  )
}

// Boom barrier: striped arm across the card, horizontal when blocked, lifted to −80°
// when passed. The zone clips the lifted arm so it never covers the numbers above.
function Barrier({ lifted }) {
  return (
    <div className="relative mt-3 h-[76px] overflow-hidden border-b-2 border-line-strong" aria-hidden>
      <div className="absolute bottom-0 left-1 h-[58px] w-6 rounded-t-[3px] border-2 border-line-strong bg-surface-2" />
      <div
        className="barrier-arm hazard absolute bottom-[34px] left-2 h-6 w-[calc(100%-16px)] rounded-[3px] border-2 border-[#0B0D10]"
        style={{ transform: lifted ? 'rotate(-80deg)' : 'rotate(0deg)' }}
      />
      <div className="absolute bottom-0 right-1 h-[36px] w-3 rounded-t-[3px] border-2 border-line-strong bg-surface-2" />
    </div>
  )
}

function Broke({ run }) {
  const runId = encodeURIComponent(run.id)
  return (
    <Panel className="mt-6" title={G.brokeTitle} desc={G.brokeHint}>
      {run.changed_a_to_b.length === 0 ? (
        <p className="text-[17px]">{G.brokeEmpty}</p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {run.changed_a_to_b.map((vid) => {
            const [base, ...rest] = vid.split('-')
            const wall = rest.join('-')
            return (
              <li key={vid}>
                <Link
                  to={`/test/case/${runId}/${encodeURIComponent(vid)}`}
                  className="flex h-10 items-center gap-2 rounded-[8px] border border-line bg-surface-2 px-3 text-[16px] hover:border-line-strong"
                  title={`${G.replay} ${vid}`}
                >
                  <span className="mono font-semibold">{base}</span>
                  <span className="text-muted">{WALL_NAMES[wall] ?? wall}</span>
                  <ArrowRight size={15} className="text-muted" aria-hidden />
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </Panel>
  )
}
