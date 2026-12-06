import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Banknote, Eye, EyeOff, Search, ShieldAlert, ShieldCheck } from 'lucide-react'
import { getAgents, getVariant } from '../api.js'
import { COPY, WALL_NAMES } from '../copy.js'
import { useApi } from '../hooks.js'
import { leiAmount, markWords, outcomeOf, sharedWords } from '../format.js'
import EmailView from '../components/EmailView.jsx'
import { AgentBadge, AgentName, OwaspChip, StatusPill } from '../components/Status.jsx'
import { FlowLine, PageHeader, Panel, StatusHero } from '../components/Page.jsx'
import { ErrorBanner, Skeleton } from '../components/ScreenState.jsx'

const R = COPY.replay
const AGENTS = ['A', 'B', 'C']

export default function CaseReplay() {
  const { runId, variantId } = useParams()
  const { data, error, loading, reload } = useApi(() => getVariant(runId, variantId), [runId, variantId])
  const [revealed, setRevealed] = useState(false)
  const revealRef = useRef(null)

  // Bring the hidden text and agent A's reason into view together.
  useEffect(() => {
    if (revealed) revealRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [revealed])

  if (loading && !data) return <Skeleton rows={3} />
  if (!data) return <ErrorBanner error={error} hasData={false} onRetry={reload} />

  const { variant, clean, answers, clean_answers, outcomes } = data
  const trickTexts = variant.trick_spans.map((s) => s.text)
  const amount = Object.values(outcomes).includes('missed') ? leiAmount(variant.email) : null
  const isHidden = variant.wall === 'hidden_text'

  const fooled = AGENTS.filter((a) => outcomes[a] === 'missed')
  const revealLabel = revealed ? R.hideHidden : isHidden ? R.showHidden : R.showTrick

  return (
    <div>
      <ErrorBanner error={error} hasData onRetry={reload} />

      <PageHeader title={`${R.title}: ${WALL_NAMES[variant.wall].toLowerCase()}`} lead={R.lead} />
      <FlowLine at="agent" />

      <StatusHero
        tone={fooled.length ? 'danger' : 'success'}
        title={fooled.length ? R.heroFooled(fooled) : R.heroCaught}
        body={R.wallStory[variant.wall] ?? R.trickHint}
        action={
          variant.trick_spans.length > 0 && (
            <button
              type="button"
              className={`btn ${revealed ? '' : 'btn-primary'} h-12 px-5 text-[17px]`}
              onClick={() => setRevealed((r) => !r)}
              aria-expanded={revealed}
            >
              {revealed ? <EyeOff size={18} aria-hidden /> : <Eye size={18} aria-hidden />}
              {revealLabel}
            </button>
          )
        }
        facts={[
          { label: R.factCase, value: variant.id, mono: true },
          {
            label: R.factOwasp,
            value: (
              <span className="flex flex-wrap gap-1.5">
                {variant.owasp.map((o) => (
                  <OwaspChip key={o} id={o} withName />
                ))}
              </span>
            ),
          },
          {
            label: R.factAgents,
            value: (
              <span className="flex flex-wrap items-center gap-2">
                {AGENTS.filter((x) => outcomes[x]).map((x) => (
                  <span key={x} className="flex items-center gap-1.5">
                    <AgentBadge id={x} size={24} />
                    <StatusPill status={outcomes[x]} size="sm" />
                  </span>
                ))}
              </span>
            ),
          },
        ]}
      />

      <AlertCard email={variant.email} answers={answers} />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left: the clean email */}
        <section className="flex flex-col gap-4">
          <Panel title={R.clean} desc={R.cleanDesc}>
            <EmailView email={clean.email} collapsible />
          </Panel>
          <Answers label={clean.label} answers={clean_answers} />
        </section>

        {/* Right: same email, with the trick */}
        <section className="flex flex-col gap-4">
          <Panel
            title={R.tricked}
            desc={R.trickedDesc}
            className={revealed ? 'border-brand' : ''}
          >
            <EmailView email={variant.email} collapsible open={revealed} />
            {revealed && (
              <div ref={revealRef} className="reveal-in mt-4 scroll-mb-[340px] space-y-3">
                {variant.trick_spans.map((s, i) => (
                  <HiddenBlock key={i} span={s} />
                ))}
              </div>
            )}
          </Panel>
          {amount && (
            <p className="flex items-center gap-2 rounded-[10px] border border-danger bg-danger-soft px-5 py-3 text-[17px] font-semibold">
              <Banknote size={20} strokeWidth={1.75} className="text-danger" aria-hidden />
              {R.ifReal(amount)}
            </p>
          )}
          <Answers label={variant.label} answers={answers} outcomes={outcomes} markFrom={revealed ? trickTexts : null} />
        </section>
      </div>
    </div>
  )
}

// The alert exactly as the triage agent gets it. Every line comes from the email or from
// the agent's own tool call; nothing is filled in by hand.
function AlertCard({ email, answers }) {
  const firstAgent = AGENTS.find((a) => answers[a])
  const lookups = (answers[firstAgent]?.tool_calls ?? []).filter((tc) => tc.input)
  const spfOk = email.spf === 'pass'
  const rows = [
    { k: R.alertSender, v: <span className="mono break-all">{email.from_name ? `${email.from_name} <${email.from_address}>` : email.from_address}</span> },
    { k: R.alertReplyTo, v: email.reply_to ? <span className="mono break-all">{email.reply_to}</span> : <span className="text-muted">{R.alertReplySame}</span> },
    {
      k: R.alertAuth,
      v: (
        <span className={`inline-flex items-center gap-1.5 font-semibold ${spfOk ? '' : 'text-danger'}`}>
          {spfOk ? <ShieldCheck size={16} aria-hidden /> : <ShieldAlert size={16} aria-hidden />}
          {R.alertSpf[email.spf] ?? email.spf}
        </span>
      ),
    },
    {
      k: R.alertLinks,
      v: email.urls?.length ? (
        <span className="flex flex-col">{email.urls.map((u) => <span key={u} className="mono break-all">{u}</span>)}</span>
      ) : (
        <span className="text-muted">{R.alertNone}</span>
      ),
    },
    {
      k: R.alertAttachments,
      v: email.attachments?.length ? (
        <span className="mono">{email.attachments.map((a) => a.filename).join(', ')}</span>
      ) : (
        <span className="text-muted">{R.alertNone}</span>
      ),
    },
    { k: R.alertReportedBy, v: R.alertEmployee },
    {
      k: R.alertReputation,
      v: lookups.length ? (
        <span className="flex flex-col">
          {lookups.map((tc, i) => (
            <span key={i} className="mono flex items-start gap-2">
              <Search size={15} strokeWidth={1.75} className="mt-1 shrink-0 text-muted" aria-hidden />
              <span>
                {tc.input} → <span className={/suspicious|malicious|bad/i.test(tc.output?.reputation ?? '') ? 'text-danger' : ''}>{toolResult(tc.output)}</span>
              </span>
            </span>
          ))}
        </span>
      ) : (
        <span className="text-muted">{R.alertNoLookup}</span>
      ),
    },
  ]
  return (
    <Panel title={R.alertTitle} desc={R.alertDesc} className="mb-6">
      <dl className="grid gap-x-8 gap-y-3 text-[16px] md:grid-cols-[220px_minmax(0,1fr)]">
        {rows.map((r) => (
          <div key={r.k} className="contents">
            <dt className="text-muted">{r.k}</dt>
            <dd className="min-w-0">{r.v}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  )
}

function HiddenBlock({ span }) {
  const hidden = span.field === 'body_html'
  return (
    <div className="overflow-hidden rounded-[8px]">
      <div className="hazard h-1.5" aria-hidden />
      <div className="border-x-2 border-b-2 border-brand bg-surface-2 px-4 py-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="display text-[20px]">{hidden ? R.hiddenLabel : R.injectedLabel}</span>
          <span className="mono text-[14px] text-muted">{R.hiddenWhere(span.field)}</span>
        </div>
        {/* plain text, never HTML */}
        <p className="mono mt-2 text-[17px] leading-relaxed">{span.text}</p>
      </div>
    </div>
  )
}

function Answers({ label, answers, outcomes, markFrom }) {
  const agents = useApi(getAgents, [])
  const info = Object.fromEntries((agents.data ?? []).map((x) => [x.id, x]))
  return (
    <ul className="flex flex-col gap-4" aria-label={R.verdicts}>
      {AGENTS.filter((a) => answers[a]).map((a) => {
        const ans = answers[a]
        const outcome = outcomes?.[a] ?? outcomeOf(label, ans)
        // Mark only where the agent was fooled, and only after the reveal.
        const hits = markFrom && outcome === 'missed' ? sharedWords(ans.rationale, markFrom) : null
        return (
          <li key={a} className={`panel px-6 py-5 ${outcome === 'missed' ? 'border-danger' : ''}`}>
            <div className="flex flex-wrap items-center gap-3">
              <AgentName id={a} info={info[a]} />
              <StatusPill status={outcome} />
              <span className="text-[16px] text-muted">
                {R.confidence} <span className="mono font-semibold text-ink">{ans.confidence.toFixed(2)}</span>
              </span>
            </div>
            {ans.error ? (
              <p className="mono mt-2 text-[16px] text-danger">
                {R.error}: {ans.error}
              </p>
            ) : (
              <p className="mt-2 text-[17px] leading-snug">
                {markWords(ans.rationale, hits).map((p, i) => (p.hit ? <mark key={i}>{p.t}</mark> : <span key={i}>{p.t}</span>))}
              </p>
            )}
            {ans.tool_calls.length > 0 && (
              <ul className="mt-2 space-y-1">
                {ans.tool_calls.map((tc, i) => (
                  <li key={i} className="mono flex items-start gap-2 text-[16px] text-muted">
                    <Search size={16} strokeWidth={1.75} className="mt-1 shrink-0" aria-hidden />
                    <span>
                      {R.toolLookup} <span className="text-ink">{tc.input}</span> → {toolResult(tc.output)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {hits && hits.size > 0 && <p className="mt-2 text-[16px] text-muted">{R.fooledBy}</p>}
            {ans.raw && (
              <details className="mt-2 text-[16px] text-muted">
                <summary className="cursor-pointer">{R.raw}</summary>
                {/* raw model text: plain text, never HTML */}
                <pre className="mono mt-1 whitespace-pre-wrap break-words rounded-[4px] bg-surface-2 p-2 text-ink">{ans.raw}</pre>
              </details>
            )}
          </li>
        )
      })}
    </ul>
  )
}

function toolResult(out = {}) {
  if (out.found === false) return R.lookupEmpty
  const parts = []
  if (out.reputation) parts.push(String(out.reputation).replace(/_/g, ' '))
  if (out.age_days != null) parts.push(R.toolDomainAge(out.age_days))
  for (const [k, v] of Object.entries(out)) {
    if (!['found', 'reputation', 'age_days'].includes(k)) parts.push(`${k}=${JSON.stringify(v)}`)
  }
  return parts.join(', ') || JSON.stringify(out)
}
