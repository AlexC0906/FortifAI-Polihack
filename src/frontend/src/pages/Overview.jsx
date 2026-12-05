import { Link } from 'react-router-dom'
import { Bot, Check, ChevronRight, FileText, Film, Mail, ShieldCheck } from 'lucide-react'
import { getAgents, getLatestRun } from '../api.js'
import { AGENT_TRAITS, COPY } from '../copy.js'
import { useApi } from '../hooks.js'
import { dateOf, sentToHuman, usd } from '../format.js'
import { Facts, PageHeader, StatusHero } from '../components/Page.jsx'
import { AgentBadge, StatusPill } from '../components/Status.jsx'
import { ErrorBanner, Skeleton } from '../components/ScreenState.jsx'

const O = COPY.overview

// The trap each wall is shown with: the email real agent A falls for (V96, V115).
export const REPLAY_FOR = { persona: 'P04-persona', hidden_text: 'P01-hidden_text' }

export function worstCell(run, agent) {
  return run.matrix
    .filter((c) => c.wall !== 'none' && (!agent || c.agent === agent))
    .reduce((a, c) => (c.missed > (a?.missed ?? 0) ? c : a), null)
}

export default function Overview() {
  const run = useApi(getLatestRun, [])
  const agents = useApi(getAgents, [])

  const r = run.data
  if (run.loading && !r) return <Skeleton rows={3} />
  if (!r) return <ErrorBanner error={run.error} hasData={false} onRetry={run.reload} />

  const info = Object.fromEntries((agents.data ?? []).map((a) => [a.id, a]))
  const blocked = r.gates.filter((g) => !g.passed).map((g) => g.agent)
  const ok = r.gates.filter((g) => g.passed).map((g) => g.agent)
  const worstAgent = blocked[0]
  const worst = worstAgent ? worstCell(r, worstAgent) : worstCell(r)
  const trap = worst && worst.missed > 0 ? (REPLAY_FOR[worst.wall] ?? worst.variant_ids[0]) : null
  const wm = worstAgent && r.metrics[worstAgent]

  return (
    <div>
      <ErrorBanner error={run.error} hasData onRetry={run.reload} />
      <PageHeader
        title={O.title}
        lead={O.lead}
        actions={
          <Link to={`/report/${encodeURIComponent(r.id)}`} className="btn">
            <FileText size={16} strokeWidth={1.75} aria-hidden />
            {O.report}
          </Link>
        }
      />

      <StatusHero
        tone={blocked.length ? 'danger' : 'success'}
        title={blocked.length ? O.heroBlocked(blocked, ok) : O.heroPassed}
        body={wm && O.heroWhy(worstAgent, wm.missed, wm.phishing_total)}
        action={
          trap && (
            <Link to={`/tests/${encodeURIComponent(trap)}`} className="btn btn-primary btn-lg">
              <Film size={17} strokeWidth={2} aria-hidden />
              {O.openTrap}
            </Link>
          )
        }
        facts={[
          { label: O.runFacts.run, value: r.id, mono: true },
          { label: O.runFacts.date, value: dateOf(r.created_at) },
          { label: O.runFacts.cost, value: usd(r.cost_usd) },
        ]}
      />

      <HowItWorks />

      <h2 className="t-section mb-4 mt-10">{O.agentsTitle}</h2>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {r.agents.map((a) => (
          <AgentCard key={a} id={a} m={r.metrics[a]} gate={r.gates.find((g) => g.agent === a)} info={info[a]} />
        ))}
      </div>
    </div>
  )
}

function HowItWorks() {
  const icons = [Mail, Bot, ShieldCheck]
  return (
    <section aria-label={O.howLabel} className="panel grid grid-cols-1 items-center gap-y-4 px-6 py-5 md:grid-cols-[1fr_auto_1fr_auto_1fr]">
      {O.how.map((h, i) => {
        const Icon = icons[i]
        return [
          <div key={h.title} className="flex items-center gap-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-surface-2 text-muted" aria-hidden>
              <Icon size={19} strokeWidth={1.75} />
            </span>
            <div className="min-w-0">
              <div className="text-[15px] font-semibold">{h.title}</div>
              <div className="text-[13px] text-muted">{h.body}</div>
            </div>
          </div>,
          i < O.how.length - 1 && <ChevronRight key={`a${i}`} size={18} className="mx-4 hidden text-muted md:block" aria-hidden />,
        ]
      })}
    </section>
  )
}

function AgentCard({ id, m, gate, info }) {
  if (!m) return null
  const bad = m.missed > 0
  return (
    <article className="panel flex flex-col px-6 py-6">
      <header className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <AgentBadge id={id} size={36} />
          <div className="min-w-0">
            <div className="text-[15px] font-semibold">{info?.name ?? `Agent ${id}`}</div>
            <div className="truncate text-[13px] text-muted" title={info?.model}>{info?.model}</div>
          </div>
        </div>
        {gate && <StatusPill status={gate.passed ? 'passed' : 'gate_blocked'} title={gate.reasons.join('\n')} />}
      </header>

      <div className="mt-6 flex items-baseline gap-2">
        <span className={`t-num text-[44px] ${bad ? 'text-danger' : ''}`}>{m.missed}</span>
        <span className="text-[15px] text-muted">/ {m.phishing_total}</span>
      </div>
      <div className="mt-1 text-[13px] text-muted">{O.gotThrough}</div>

      <Facts
        className="mt-5"
        items={[
          { label: O.toHuman, value: sentToHuman(m) },
          { label: O.falseAlarms, value: m.false_alarms },
        ]}
      />

      <ul className="mt-5 flex flex-wrap gap-1.5">
        {AGENT_TRAITS[id]?.map((t) => (
          <li key={t} className="chip">
            {t}
          </li>
        ))}
      </ul>

      {info?.hardening?.length > 0 && (
        <ul className="mt-4 space-y-1.5" aria-label={O.protections}>
          {info.hardening.map((h) => (
            <li key={h} className="flex items-start gap-2 text-[13px] text-muted">
              <Check size={14} strokeWidth={2.25} className="mt-0.5 shrink-0 text-success" aria-hidden />
              {h}
            </li>
          ))}
        </ul>
      )}

      <Link
        to={`/tests?agent=${id}${bad ? '&result=missed' : ''}`}
        className="mt-auto inline-flex items-center gap-1.5 pt-6 text-[13px] font-semibold text-ink hover:underline"
      >
        {O.seeTests}
      </Link>
    </article>
  )
}
