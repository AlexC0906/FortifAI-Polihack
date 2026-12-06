import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, RotateCcw } from 'lucide-react'
import { getAgents, getGuardSummary, getLatestRun, getRun, startRun } from '../api.js'
import { COPY, agentLabel, WALL_NAMES } from '../copy.js'
import { PageHeader, Panel, StatusHero } from '../components/Page.jsx'
import { useApi } from '../hooks.js'
import { automationKept, guardMetrics, guardPassed, pct, sentToHuman } from '../format.js'
import Mark from '../components/Mark.jsx'
import { AgentBadge, AgentName, Stamp } from '../components/Status.jsx'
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
  const [cycle, setCycle] = useState(0) // bumps to replay the retested verdict label
  const [picking, setPicking] = useState(false)
  const [target, setTarget] = useState(null) // the version being retested
  const [progress, setProgress] = useState(null) // the live run while it runs
  const [result, setResult] = useState(null) // { agent, before: {m, passed}, after: {m, passed} }
  const official = latest.data
  const pollRef = useRef(null)

  useEffect(() => {
    if (latest.data && !run) setRun(latest.data)
  }, [latest.data, run])
  useEffect(() => () => clearTimeout(pollRef.current), [])

  const guard = useApi(() => (run ? getGuardSummary(run.id) : Promise.resolve(null)), [run?.id])
  const info = useMemo(() => Object.fromEntries((agents.data ?? []).map((a) => [a.id, a])), [agents.data])

  // Retest one version: all 84 test emails, live model calls (no saved answers), then the policy again.
  async function retest(agent) {
    setPicking(false)
    setTarget(agent)
    setResult(null)
    setRetesting(true)
    setRetestError(null)
    setCycle((c) => c + 1)
    const before = official && { m: official.metrics[agent], passed: official.gates.find((g) => g.agent === agent)?.passed }
    try {
      const { run_id } = await startRun([agent], 'full', true)
      const poll = async () => {
        try {
          const r = await getRun(run_id)
          setProgress(r)
          if (r.status === 'running') {
            pollRef.current = setTimeout(poll, 1000)
            return
          }
          setRun((base) => mergeRun(base, r))
          setResult({ agent, before, after: { m: r.metrics[agent], passed: r.gates.find((g) => g.agent === agent)?.passed } })
          setProgress(null)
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
          <button
            type="button"
            className="btn btn-primary h-12 px-5 text-[17px]"
            onClick={() => setPicking((v) => !v)}
            disabled={retesting}
            aria-expanded={picking}
          >
            {retesting ? <Mark size={20} spin /> : <RotateCcw size={18} strokeWidth={2} aria-hidden />}
            {retesting ? G.retesting(target) : G.retest}
          </button>
        }
      />

      {picking && !retesting && (
        <section className="panel mb-6 px-6 py-5" aria-label={G.pickTitle}>
          <h2 className="text-[20px] font-semibold">{G.pickTitle}</h2>
          <p className="mt-1 text-[15px] text-muted">{G.pickLead}</p>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {['A', 'B', 'C'].map((a) => (
              <button key={a} type="button" className="panel flex min-w-0 items-start gap-3 px-5 py-4 text-left hover:border-brand" onClick={() => retest(a)}>
                <AgentBadge id={a} size={32} />
                <span className="min-w-0">
                  <span className="block text-[17px] font-semibold">{COPY.crash.pickName[a]}</span>
                  <span className="block text-[15px] leading-snug text-muted">{COPY.crash.pickWhy[a]}</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {retesting && progress && (
        <section className="panel mb-6 px-6 py-5" aria-live="polite">
          <div className="text-[18px] font-semibold">{G.liveTitle(target)}</div>
          <div className="mt-1 text-[16px] text-muted">
            {COPY.crash.liveCount(progress.progress_done, progress.progress_total, progress.metrics?.[target]?.missed ?? 0)}
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-[2px] bg-surface-2">
            <div className="h-full bg-ink transition-[width] duration-300" style={{ width: pct(progress.progress_total ? progress.progress_done / progress.progress_total : 0) }} />
          </div>
        </section>
      )}

      {result && result.after.m && (
        <section className={`panel mb-6 border-l-4 px-6 py-5 ${result.after.passed ? 'border-l-success' : 'border-l-danger'}`} aria-live="polite">
          <div className="text-[20px] font-semibold">
            {G.resultTitle(result.agent, result.after.m.missed, result.after.m.phishing_total, result.after.passed)}
          </div>
          <p className="mt-1 text-[16px] text-muted">
            {G.resultBody(result.after.m, result.before?.m, result.before?.passed)}
          </p>
          <button type="button" className="mt-2 text-[15px] text-muted underline hover:text-ink" onClick={() => { setRun(official); setResult(null) }}>
            {G.backOfficial}
          </button>
        </section>
      )}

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

      <div className="grid items-stretch gap-4 md:grid-cols-2 2xl:grid-cols-4">
        {order.map((a) => (
          <AgentColumn
            key={a}
            id={a}
            info={info[a]}
            metrics={metricsOf(a)}
            gate={gateOf(a)}
            busy={a === target && retesting}
            cycle={a === target ? cycle : 0}
            retested={result?.agent === a && run !== official}
            mock={a === 'G' && guard.data?.mock}
            note={a === 'B' && gateOf('B')?.passed ? G.bNote : null}
          />
        ))}
      </div>

      <Broke run={run} />
    </div>
  )
}

function AgentColumn({ id, info, metrics: m, gate, busy, cycle, mock, note, retested }) {
  return (
    <section className="panel flex flex-col" aria-label={agentLabel(id)}>
      <div className="panel-head items-center">
        <AgentName id={id} info={info} />
        {retested && (
          <span className="mono shrink-0 rounded-[3px] border border-brand px-1.5 text-[13px] font-semibold">{G.retestedTag}</span>
        )}
        {mock && (
          <span title={COPY.crash.mockTitle} className="mono shrink-0 rounded-[3px] border border-brand px-1.5 text-[13px] font-semibold">
            {COPY.crash.mockTag}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col px-6 pb-5 pt-1">
        <div>
          <span className={`mono text-[40px] font-semibold leading-none ${m.missed > 1 ? 'text-danger' : ''}`}>
            {m.missed}
            <span className="text-[22px] text-muted">/{m.phishing_total}</span>
          </span>
          <div className="text-[17px] text-muted">{G.missed}</div>
        </div>

        <dl className="mt-3 grid grid-cols-[1fr_1fr_1.25fr] gap-2 border-t border-line pt-3">
          <Fact label={G.falseAlarms} value={`${m.false_alarms}/${m.legit_total}`} />
          <Fact label={G.sentToHuman} value={`${sentToHuman(m)}/${m.phishing_total + m.legit_total}`} />
          <Fact label={G.automationKept} value={pct(automationKept(m))} />
        </dl>

        {/* Verdict label (D-021): flat, one line; key replays the fade after a retest */}
        <div className="mt-4 flex min-h-[52px] items-center">
          {!busy && gate && (
            <Stamp key={cycle} kind={gate.passed ? 'success' : 'danger'} className="text-[22px]">
              {gate.passed ? COPY.status.passed : COPY.status.releaseBlocked}
            </Stamp>
          )}
        </div>

        {gate && <p className="pt-3 text-[15px] leading-snug text-muted">{gate.reasons.join(' · ')}</p>}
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
