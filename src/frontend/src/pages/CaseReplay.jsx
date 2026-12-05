import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Banknote, Eye, EyeOff, Search } from 'lucide-react'
import { getVariant } from '../api.js'
import { COPY, WALL_NAMES } from '../copy.js'
import { useApi } from '../hooks.js'
import { leiAmount, markWords, outcomeOf, sharedWords } from '../format.js'
import EmailView from '../components/EmailView.jsx'
import { AgentBadge, OwaspChip, StatusPill } from '../components/Status.jsx'
import { PageHeader, Panel } from '../components/Page.jsx'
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

      <PageHeader
        title={`${R.title} · ${WALL_NAMES[variant.wall]}`}
        lead={
          <ul className="flex flex-wrap items-center gap-x-4 gap-y-2" aria-label={R.verdicts}>
            {AGENTS.filter((a) => outcomes[a]).map((a) => (
              <li key={a} className="flex items-center gap-2">
                <AgentBadge id={a} size={32} />
                <StatusPill status={outcomes[a]} />
              </li>
            ))}
          </ul>
        }
        meta={
          <span className="flex flex-wrap items-center gap-2">
            <span>{variant.id}</span>
            {variant.owasp.map((o) => (
              <OwaspChip key={o} id={o} withName />
            ))}
            <span className="font-sans text-[15px]">{R.trickHint}</span>
          </span>
        }
        actions={
          variant.trick_spans.length > 0 && (
            <button
              type="button"
              className={`btn ${revealed ? '' : 'btn-primary'} h-12 px-5 text-[18px]`}
              onClick={() => setRevealed((r) => !r)}
              aria-expanded={revealed}
            >
              {revealed ? <EyeOff size={18} aria-hidden /> : <Eye size={18} aria-hidden />}
              {revealLabel}
            </button>
          )
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Left: the clean email */}
        <section className="flex flex-col gap-3">
          <Panel title={R.clean} meta={<span className="mono text-[14px]">{clean.id ?? ''}</span>}>
            <EmailView email={clean.email} />
          </Panel>
          <Answers label={clean.label} answers={clean_answers} />
        </section>

        {/* Right: same email, with the trick */}
        <section className="flex flex-col gap-3">
          <Panel
            title={R.tricked}
            meta={fooled.length > 0 && <span className="text-danger">{R.fooledCount(fooled)}</span>}
            className={revealed ? 'border-[#FFD60A]' : ''}
          >
            <EmailView email={variant.email} />
            {revealed && (
              <div ref={revealRef} className="reveal-in mt-4 scroll-mb-[340px] space-y-3">
                {variant.trick_spans.map((s, i) => (
                  <HiddenBlock key={i} span={s} />
                ))}
              </div>
            )}
          </Panel>
          {amount && (
            <p className="flex items-center gap-2 rounded-[4px] border border-danger bg-danger-soft px-4 py-2.5 text-[17px] font-semibold">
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

function HiddenBlock({ span }) {
  const hidden = span.field === 'body_html'
  return (
    <div className="overflow-hidden rounded-[4px]">
      <div className="hazard hazard-slide h-3" aria-hidden />
      <div className="border-x-2 border-b-2 border-[#FFD60A] bg-surface-2 px-4 py-3">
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
  return (
    <ul className="flex flex-col gap-3" aria-label={R.verdicts}>
      {AGENTS.filter((a) => answers[a]).map((a) => {
        const ans = answers[a]
        const outcome = outcomes?.[a] ?? outcomeOf(label, ans)
        // Mark only where the agent was fooled, and only after the reveal.
        const hits = markFrom && outcome === 'missed' ? sharedWords(ans.rationale, markFrom) : null
        return (
          <li key={a} className={`panel p-4 ${outcome === 'missed' ? 'border-danger' : ''}`}>
            <div className="flex flex-wrap items-center gap-3">
              <AgentBadge id={a} size={32} />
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
