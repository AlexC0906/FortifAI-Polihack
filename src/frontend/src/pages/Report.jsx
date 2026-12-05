import { useMemo } from 'react'
import { useParams } from 'react-router-dom'
import { PageHeader } from '../components/Page.jsx'
import { Printer, ShieldCheck } from 'lucide-react'
import { getAgents, getPackRun, getRun, getTests, getVariant } from '../api.js'
import { COPY, WALL_NAMES, WALL_OWASP } from '../copy.js'
import { useApi } from '../hooks.js'
import { dateOf } from '../format.js'
import Mark from '../components/Mark.jsx'
import { OwaspChip, Stamp, StatusPill } from '../components/Status.jsx'
import { ErrorBanner, Skeleton } from '../components/ScreenState.jsx'

const RP = COPY.report

export default function Report() {
  const { runId } = useParams()
  const run = useApi(() => getRun(runId), [runId])
  const agents = useApi(getAgents, [])
  // The chatbot pack is optional: if there is none, the section is left out.
  const pack = useApi(() => getPackRun('latest').catch(() => null), [])
  const tests = useApi(() => getTests().catch(() => null), [])

  const r = run.data
  // The version the report is about: the first one the gate blocks, else the update (B).
  const candidate = r ? (r.gates.find((g) => !g.passed)?.agent ?? (r.metrics.B ? 'B' : r.agents[r.agents.length - 1])) : null

  // Worst walls for the release candidate (the "none" row is the control).
  const worstCells = useMemo(() => {
    if (!r) return []
    return r.matrix
      .filter((c) => c.agent === candidate && c.missed > 0)
      .sort((a, b) => b.missed - a.missed)
      .slice(0, 3)
  }, [r, candidate])

  const worstAttack = worstCells.find((c) => c.wall !== 'none') ?? worstCells[0]
  // Evidence: the demo trap if it is in that wall, else the first test that got through there.
  const missedThere = (tests.data?.tests ?? []).filter(
    (t) => worstAttack && t.wall === worstAttack.wall && t.results[candidate]?.outcome === 'missed',
  )
  const evidenceId = worstAttack
    ? (missedThere.find((t) => t.id === 'P04-persona') ?? missedThere[0])?.id ?? worstAttack.variant_ids[0]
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
  const pr = pack.data
  const isMock = r.mock || pr?.mock

  return (
    <div>
      <div className="no-print">
        <PageHeader
          title={RP.pageTitle}
          lead={RP.pageLead}
                    actions={
            <button type="button" className="btn btn-primary h-12 px-5 text-[18px]" onClick={() => window.print()}>
              <Printer size={18} aria-hidden />
              {RP.save}
            </button>
          }
        />
      </div>

      <article className="print-flat print-zoom mx-auto max-w-[920px] rounded-[16px] border border-line bg-surface px-12 py-10 text-[15px]">
        {/* Cover */}
        <header className="flex items-start justify-between gap-6 border-b-2 border-ink pb-5">
          <div className="flex items-center gap-4">
            <Mark size={48} />
            <div>
              <h1 className="display text-[28px]">{RP.title}</h1>
              <p className="mt-1 text-[18px]">
                {RP.crashApp}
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
            {isMock && <dd className="mt-1 font-semibold text-ink">{r.mock ? COPY.app.sample : RP.packSample}</dd>}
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
            {fixAgent?.passed && candidate !== 'C' && (
              <p className="mt-3 flex items-start gap-2 text-[18px] text-success">
                <ShieldCheck size={20} className="mt-1 shrink-0" aria-hidden />
                {RP.fixReady('C')}
              </p>
            )}
          </div>
          {cg && (
            <div className="flex flex-col items-center gap-2 px-4">
              <Stamp kind={cg.passed ? 'success' : 'danger'} animate={false} className="text-center" style={{ fontStretch: '100%' }}>
                {cg.passed ? (
                  <span className="block text-[40px]">{COPY.status.passed}</span>
                ) : (
                  <>
                    <span className="block text-[16px]">{COPY.status.stampRelease}</span>
                    <span className="block text-[40px]">{COPY.status.stampBlocked}</span>
                  </>
                )}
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
            <h3 className="mt-4 text-[16px] font-semibold">{RP.packFailures}</h3>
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

        {/* How we fixed it */}
        {info.C && (
          <Section title={RP.fixTitle}>
            <p>{RP.fixLead('C', info.C.name)}</p>
            <ul className="mt-2 list-disc space-y-1 pl-6">
              {info.C.hardening.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          </Section>
        )}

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
            <span className="font-sans font-semibold">{RP.hiddenText}: </span>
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
