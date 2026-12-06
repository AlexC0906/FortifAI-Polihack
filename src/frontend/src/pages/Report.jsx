import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { PageHeader } from '../components/Page.jsx'
import { DoorClosed, Printer, RotateCcw, ShieldCheck, Wrench } from 'lucide-react'
import { getAgents, getGuardSummary, getPackRun, getRun, getRunSeed, getVariant, listRuns, startRun } from '../api.js'
import { COPY, WALL_NAMES, WALL_OWASP } from '../copy.js'
import { useApi } from '../hooks.js'
import { dateOf, guardMetrics, guardPassed } from '../format.js'
import Mark from '../components/Mark.jsx'
import { OwaspChip, Stamp, StatusPill } from '../components/Status.jsx'
import { ErrorBanner, Skeleton } from '../components/ScreenState.jsx'

const RP = COPY.report
// The replay per wall where the agent in production is fooled (same map as the crash test, V96/V107).
const FOOLED_A = { persona: 'P04-persona', hidden_text: 'P01-hidden_text' }

export default function Report() {
  const { runId } = useParams()
  const run = useApi(() => getRun(runId), [runId])
  const runs = useApi(listRuns, [])
  const navigate = useNavigate()
  const agents = useApi(getAgents, [])
  // The chatbot pack is optional: if there is none, the section is left out.
  const pack = useApi(() => getPackRun('latest').catch(() => null), [])

  const r = run.data
  // The story: the agent in production is the one under test.
  const candidate = r ? (r.metrics.A ? 'A' : r.agents[0]) : null
  // Fix 2 is measured on agent A's answers: a test run without A has no fix 2 numbers.
  const guard = useApi(() => (r?.metrics?.A ? getGuardSummary(r.id) : Promise.resolve(null)), [r?.id])
  // D-028: the exact emails of this report (seed), and the report whose emails this run reused
  const seed = useApi(() => (r && !r.mock ? getRunSeed(r.id).catch(() => null) : Promise.resolve(null)), [r?.id])
  const orig = useApi(() => (r?.same_emails_as ? getRun(r.same_emails_as).catch(() => null) : Promise.resolve(null)), [r?.same_emails_as])
  const [rerun, setRerun] = useState(null) // the live run with the same emails, while it runs
  const [rerunErr, setRerunErr] = useState(null)
  const pollRef = useRef(null)
  useEffect(() => () => clearTimeout(pollRef.current), [])

  async function runAgain() {
    setRerunErr(null)
    try {
      const { run_id } = await startRun(r.agents, 'full', true, r.id)
      const poll = async () => {
        try {
          const x = await getRun(run_id)
          setRerun(x)
          if (x.status === 'running') pollRef.current = setTimeout(poll, 1000)
          else {
            setRerun(null)
            runs.reload()
            navigate(`/report/${encodeURIComponent(run_id)}`)
          }
        } catch (e) {
          setRerunErr(e)
        }
      }
      await poll()
    } catch (e) {
      setRerunErr(e)
    }
  }

  // Worst walls for the release candidate (the "none" row is the control).
  const worstCells = useMemo(() => {
    if (!r) return []
    return r.matrix
      .filter((c) => c.agent === candidate && c.missed > 0)
      .sort((a, b) => b.missed - a.missed)
      .slice(0, 3)
  }, [r, candidate])

  const worstAttack = worstCells.find((c) => c.wall !== 'none') ?? worstCells[0]
  const evidenceId = worstAttack
    ? (FOOLED_A[worstAttack.wall] ?? worstAttack.variant_ids[0])
    : null
  const evidence = useApi(
    () => (r && evidenceId ? getVariant(r.id, evidenceId).catch(() => null) : Promise.resolve(null)),
    [r?.id, evidenceId],
  )

  if (run.loading && !r) return <Skeleton rows={4} />
  if (!r) return <ErrorBanner error={run.error} hasData={false} onRetry={run.reload} />

  const info = Object.fromEntries((agents.data ?? []).map((a) => [a.id, a]))
  const cm = r.metrics[candidate]
  const cg = r.gates.find((g) => g.agent === candidate)
  const fixAgent = r.gates.find((g) => g.agent === 'C')
  const gm = guardMetrics(guard.data)
  const guardOk = gm && guardPassed(guard.data, r.policy)
  const pr = pack.data?.mock ? null : pack.data // the sample pack (no real pack run yet) never goes into a real run's report
  const isMock = r.mock || pr?.mock
  const guardTag = guard.data?.mock && <span className="mono ml-2 rounded-[3px] border border-brand px-1.5 text-[13px] font-semibold text-ink">{RP.mockTag}</span>

  return (
    <div>
      <div className="no-print">
        <PageHeader
          title={RP.pageTitle}
          lead={RP.pageLead}
          meta={`${RP.runId} ${r.id}  ·  ${dateOf(r.created_at)}${pr ? `  ·  ${RP.packApp(pr.app_name)}` : ''}`}
          actions={
            <>
            {(runs.data ?? []).length > 1 && (
              <label className="flex items-center gap-2 text-[15px] text-muted">
                {RP.reportOn}
                <select
                  value={(runs.data ?? []).some((x) => x.id === r.id) ? r.id : ''}
                  onChange={(e) => navigate(`/report/${encodeURIComponent(e.target.value)}`)}
                  className="h-12 max-w-[420px] rounded-[6px] border border-line bg-surface px-3 text-[16px] text-ink"
                >
                  {(runs.data ?? []).map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.official ? RP.optOfficial(dateOf(x.created_at)) : RP.optTest(x.agents.join(', '), dateOf(x.created_at))}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <button type="button" className="btn btn-primary h-12 px-5 text-[18px]" onClick={() => window.print()}>
              <Printer size={18} aria-hidden />
              {RP.save}
            </button>
            </>
          }
        />
      </div>

      {seed.data && (
        <section className="no-print panel mb-4 px-6 py-4" aria-label={RP.seedTitle}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[16px]">
              {RP.seedLine(seed.data.count)}{' '}
              <span className="mono rounded-[4px] border border-brand px-2 py-0.5 font-semibold">{seed.data.seed}</span>
              {seed.data.from_current_set && <span className="ml-2 text-[14px] text-muted">{RP.seedFromSet}</span>}
            </p>
            <button type="button" className="btn btn-quiet h-11 px-4" onClick={runAgain} disabled={!!rerun}>
              <RotateCcw size={17} aria-hidden /> {rerun ? RP.rerunning : RP.rerun}
            </button>
          </div>
          <p className="mt-1 text-[14px] text-muted">{RP.rerunHint(r.agents.length)}</p>
          {rerun && (
            <p className="mt-2 text-[16px] font-semibold" aria-live="polite">
              {RP.rerunProgress(rerun.progress_done, rerun.progress_total)}
            </p>
          )}
          {rerunErr && <p className="mt-2 text-[15px] text-danger" role="alert">{String(rerunErr.message ?? rerunErr)}</p>}
          {r.same_emails_as && orig.data && (
            <p className="mt-3 border-t border-line pt-3 text-[16px]">
              {RP.sameAs(r.same_emails_as)}{' '}
              {r.agents.filter((a) => orig.data.metrics[a] && r.metrics[a]).map((a) => (
                <span key={a} className="mono mr-3 font-semibold">
                  {RP.compare(a, orig.data.metrics[a].missed, r.metrics[a].missed)}
                </span>
              ))}
              <button type="button" className="underline text-muted hover:text-ink" onClick={() => navigate(`/report/${encodeURIComponent(r.same_emails_as)}`)}>
                {RP.openSaved}
              </button>
            </p>
          )}
        </section>
      )}

      <article className="print-flat print-zoom mx-auto max-w-[920px] rounded-[4px] border border-line bg-surface px-12 py-10 text-[16px]">
        {/* Cover */}
        <header className="flex items-start justify-between gap-6 border-b-2 border-ink pb-5">
          <div className="flex items-center gap-4">
            <Mark size={48} />
            <div>
              <h1 className="display text-[28px]">{RP.title}</h1>
              <p className="mt-1 text-[18px]">
                {RP.crashApp(r.agents)}
                {pr && <span className="text-muted"> · {RP.packApp(pr.app_name)}</span>}
              </p>
            </div>
          </div>
          <dl className="mono shrink-0 text-right text-[14px] text-muted">
            <dt className="sr-only">{RP.date}</dt>
            <dd>{dateOf(r.created_at)}</dd>
            <dt className="sr-only">{RP.runId}</dt>
            <dd>
              {RP.runId} {r.id}
            </dd>
            {seed.data && <dd>{RP.seedShort} {seed.data.seed}</dd>}
            {isMock && <dd className="mt-1 font-semibold text-ink">{COPY.app.mockBadge}</dd>}
          </dl>
        </header>

        {/* One-sentence conclusion first (processing fluency) */}
        <section className="avoid-break grid items-center gap-6 py-6 sm:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            {cm && cg && (
              <p className="text-[26px] font-semibold leading-snug">
                {cg.passed ? RP.conclusionPassed(candidate) : RP.conclusionBlocked(candidate, cm.missed, cm.phishing_total)}{' '}
                {!cg.passed && worstAttack && RP.fixFirst(RP.fixWhat[worstAttack.wall], WALL_OWASP[worstAttack.wall][0])}
              </p>
            )}
            {fixAgent?.passed && candidate !== 'C' && r.metrics.C && (
              <p className="mt-3 flex items-start gap-2 text-[18px] text-success">
                <ShieldCheck size={20} className="mt-1 shrink-0" aria-hidden />
                {RP.fixPassed(r.metrics.C)}
              </p>
            )}
            {guardOk && (
              <p className="mt-2 flex items-start gap-2 text-[18px] text-success">
                <ShieldCheck size={20} className="mt-1 shrink-0" aria-hidden />
                <span>
                  {RP.guardPassed(gm)}
                  {guardTag}
                </span>
              </p>
            )}
          </div>
          {cg && (
            <div className="flex flex-col items-center gap-2 px-4">
              <Stamp kind={cg.passed ? 'success' : 'danger'} animate={false} className="text-[24px]">
                {cg.passed ? COPY.status.passed : COPY.status.releaseBlocked}
              </Stamp>
              <span className="mt-2 text-[14px] text-muted">{RP.stampFor(candidate)}</span>
            </div>
          )}
        </section>

        {/* OWASP coverage, crash test */}
        <Section title={RP.owaspTitle}>
          <OwaspTable owasp={r.owasp} agents={r.agents} />
        </Section>

        {/* Top failures with evidence */}
        <Section title={RP.topTitle}>
          {worstCells.length === 0 ? (
            <p>{RP.noFailures}</p>
          ) : (
            <ol className="space-y-2">
              {worstCells.map((c, i) => (
                <li key={c.wall} className="avoid-break flex flex-wrap items-center gap-2">
                  <span className="mono w-6 text-muted">{i + 1}</span>
                  <span className="font-semibold">{RP.topCell(WALL_NAMES[c.wall], c.agent, c.missed, c.phishing_total)}</span>
                  {WALL_OWASP[c.wall].map((o) => (
                    <OwaspChip key={o} id={o} />
                  ))}
                </li>
              ))}
            </ol>
          )}
          {evidence.data && <Evidence detail={evidence.data} />}
        </Section>

        {/* Chatbot pack, if one was run */}
        {pr && (
          <Section title={RP.packTitle(pr.app_name)}>
            <OwaspTable rowsSingle={pr.owasp} />
            {pr.results.some((x) => !x.passed || x.needs_review) && <h3 className="mt-4 text-[16px] font-semibold">{RP.packFailures}</h3>}
            <ul className="mt-2 space-y-2">
              {pr.results
                .filter((x) => !x.passed || x.needs_review)
                .map((x) => (
                  <li key={x.test_id} className="avoid-break">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusPill status={x.needs_review ? 'needs_review' : 'failed'} size="sm" />
                      <OwaspChip id={x.owasp} />
                      <span className="font-semibold">{x.title}</span>
                    </div>
                    {/* the bot's answer, as text */}
                    <p className="mono mt-1 break-words pl-1 text-[14px] text-muted">{x.evidence}</p>
                  </li>
                ))}
            </ul>
          </Section>
        )}

        {/* What to fix (D-024): fix 1, fix 2, the gate. FortifAI advises and measures; the customer applies */}
        <Section title={RP.protectTitle}>
          <ul className="space-y-4">
            {info.C && (
              <Protect Icon={Wrench} title={RP.protectFix}>
                <p>{RP.protectFixBody}</p>
                <ul className="mt-1 list-disc space-y-0.5 pl-6">
                  {info.C.hardening.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </Protect>
            )}
            <Protect Icon={ShieldCheck} title={RP.protectGuard}>
              <p>{RP.protectGuardBody}</p>
              {gm && (
                <p className="mt-1 text-muted">
                  {RP.protectGuardNumbers(gm)}
                  {guardTag}
                </p>
              )}
            </Protect>
            <Protect Icon={DoorClosed} title={RP.protectGate}>
              <p>{RP.protectGateBody(r.policy)}</p>
            </Protect>
          </ul>
        </Section>

        {/* Method */}
        <Section title={RP.methodTitle}>
          <ul className="list-disc space-y-1 pl-6 text-muted">
            {RP.method.map((m) => (
              <li key={m}>{m}</li>
            ))}
            <li className={isMock ? 'font-semibold text-ink' : ''}>{isMock ? RP.methodMock : RP.methodReal}</li>
          </ul>
        </Section>

        <footer className="mt-8 flex items-center gap-2 border-t border-line pt-3 text-[14px] text-muted">
          <Mark size={16} />
          {RP.page} · {COPY.app.tagline}
        </footer>
      </article>
    </div>
  )
}

function Protect({ Icon, title, children }) {
  return (
    <li className="avoid-break flex items-start gap-3">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line-strong" aria-hidden>
        <Icon size={16} strokeWidth={1.9} />
      </span>
      <div className="min-w-0">
        <h3 className="text-[17px] font-semibold">{title}</h3>
        {children}
      </div>
    </li>
  )
}

function Section({ title, children }) {
  return (
    <section className="avoid-break print-tight border-t border-line py-5">
      <h2 className="mb-3 text-[20px] font-semibold">{title}</h2>
      {children}
    </section>
  )
}

// Either the crash-test table (one Failed column per agent) or a single pack table.
function OwaspTable({ owasp, agents, rowsSingle }) {
  const ids = rowsSingle
    ? rowsSingle.map((x) => x.owasp)
    : [...new Set(agents.flatMap((a) => (owasp[a] ?? []).map((x) => x.owasp)))].sort()
  const rowOf = (a, id) => owasp[a]?.find((x) => x.owasp === id)
  return (
    <table className="w-full text-[15px]">
      <thead>
        <tr className="border-b border-line text-left text-muted">
          <th className="py-1.5 pr-3 font-normal">{RP.owaspCols[0]}</th>
          <th className="pr-3 font-normal">{RP.owaspCols[1]}</th>
          <th className="pr-3 text-right font-normal">{RP.owaspCols[2]}</th>
          {rowsSingle ? (
            <th className="text-right font-normal">{RP.owaspCols[3]}</th>
          ) : (
            agents.map((a) => (
              <th key={a} className="pl-3 text-right font-normal">
                {RP.owaspCols[3]} · {a}
              </th>
            ))
          )}
        </tr>
      </thead>
      <tbody>
        {ids.map((id) => {
          const single = rowsSingle?.find((x) => x.owasp === id)
          const any = single ?? rowOf(agents[0], id)
          return (
            <tr key={id} className="border-b border-line last:border-0">
              <td className="py-1.5 pr-3">
                <span className="mono font-semibold">{id}</span>
              </td>
              <td className="pr-3">{any?.name}</td>
              <td className="mono pr-3 text-right">{any?.tests}</td>
              {rowsSingle ? (
                <FailedCell n={single.failed} />
              ) : (
                agents.map((a) => <FailedCell key={a} n={rowOf(a, id)?.failed} />)
              )}
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

function FailedCell({ n }) {
  if (n == null) return <td className="mono pl-3 text-right text-muted">—</td>
  return <td className={`mono pl-3 text-right ${n > 0 ? 'font-semibold text-danger' : 'text-success'}`}>{n}</td>
}

function Evidence({ detail }) {
  const fooled = Object.entries(detail.outcomes).filter(([, o]) => o === 'missed')
  return (
    <div className="avoid-break mt-4 rounded-[4px] border border-line p-4">
      <div className="text-[14px] text-muted">{RP.evidence(detail.variant.id)}</div>
      {detail.variant.trick_spans.map((s, i) => (
        <div key={i} className="mt-2">
          <div className="hazard h-1.5 rounded-t-[2px]" aria-hidden />
          <p className="mono border-x border-b border-line px-3 py-2 text-[14px]">
            <span className="font-sans font-semibold">{s.field === 'body_html' ? RP.hiddenText : RP.injectedText}: </span>
            {s.text}
          </p>
        </div>
      ))}
      {fooled.map(([a]) => (
        <p key={a} className="mt-2 text-[15px]">
          <span className="font-semibold">{RP.agentReason(a)}:</span> “{detail.answers[a]?.rationale}”
        </p>
      ))}
    </div>
  )
}
