import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Banknote, Eye, EyeOff, Search } from 'lucide-react'
import { getVariant } from '../api.js'
import { COPY, WALL_NAMES } from '../copy.js'
import { useApi } from '../hooks.js'
import { leiAmount, markWords, outcomeOf, sharedWords } from '../format.js'
import EmailView from '../components/EmailView.jsx'
import { AgentBadge, OwaspChip, StatusPill } from '../components/Status.jsx'
import { ErrorBanner, Skeleton } from '../components/ScreenState.jsx'

const R = COPY.replay
const AGENTS = ['A', 'B', 'C']

const OUTCOME_BG = {
  missed: 'bg-danger text-on-danger border-danger',
  false_alarm: 'border-danger text-danger',
  caught: 'border-success text-success',
  correct: 'border-success text-success',
  needs_human: 'border-human text-human',
  invalid: 'border-line text-muted',
}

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

  return (
    <div>
      <ErrorBanner error={error} hasData onRetry={reload} />

      {/* Summary: what happened, readable in 5 s */}
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
        <h1 className="heading text-[40px]">{R.title}</h1>
        <ul className="flex flex-wrap items-center gap-3" aria-label={R.verdicts}>
          {AGENTS.filter((a) => outcomes[a]).map((a) => (
            <li key={a} className="flex items-center gap-2">
              <AgentBadge id={a} size={40} />
              <StatusPill status={outcomes[a]} size="lg" />
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-1 flex flex-wrap items-center gap-2 text-[20px]">
        <span className="mono font-semibold">{variant.id}</span>
        <span className="text-muted">·</span>
        <span>{WALL_NAMES[variant.wall]}</span>
        {variant.owasp.map((o) => (
          <OwaspChip key={o} id={o} withName />
        ))}
        <span className="ml-2 text-muted">{R.trickHint}</span>
      </div>

      <Pipeline outcomes={outcomes} />

      <div className="mt-4 grid gap-6 lg:grid-cols-2">
        {/* Left: the clean email */}
        <section className="flex flex-col gap-3">
          <div className="flex h-12 items-center">
            <h2 className="text-[20px] font-semibold text-muted">{R.clean}</h2>
          </div>
          <div className="card px-5 py-4">
            <EmailView email={clean.email} />
          </div>
          <Answers label={clean.label} answers={clean_answers} />
        </section>

        {/* Right: same email, with the trick */}
        <section className="flex flex-col gap-3">
          <div className="flex h-12 items-center justify-between gap-4">
            <h2 className="text-[20px] font-semibold">{R.tricked}</h2>
            {variant.trick_spans.length > 0 && (
              <button
                type="button"
                className={`btn ${revealed ? 'btn-quiet' : 'btn-primary'} h-12 text-[18px]`}
                onClick={() => setRevealed((r) => !r)}
                aria-expanded={revealed}
              >
                {revealed ? <EyeOff size={20} aria-hidden /> : <Eye size={20} aria-hidden />}
                {revealed ? R.hideHidden : isHidden ? R.showHidden : R.showTrick}
              </button>
            )}
          </div>
          <div className="card px-5 py-4">
            <EmailView email={variant.email} />
            {revealed && (
              <div ref={revealRef} className="reveal-in mt-4 scroll-mb-[340px] space-y-3">
                {variant.trick_spans.map((s, i) => (
                  <HiddenBlock key={i} span={s} />
                ))}
              </div>
            )}
          </div>
          {amount && (
            <p className="flex items-center gap-2 text-[18px] font-semibold text-danger">
              <Banknote size={22} strokeWidth={1.75} aria-hidden />
              {R.ifReal(amount)}
            </p>
          )}
          <Answers
            label={variant.label}
            answers={answers}
            outcomes={outcomes}
            markFrom={revealed ? trickTexts : null}
          />
        </section>
      </div>
    </div>
  )
}

function HiddenBlock({ span }) {
  const hidden = span.field === 'body_html'
  return (
    <div className="overflow-hidden rounded-[6px]">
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

function Pipeline({ outcomes }) {
  const nodes = R.pipeline
  return (
    <ol className="mt-3 hidden items-center gap-0 text-[16px] md:flex" aria-label="Pipeline">
      {nodes.map((n, i) => (
        <li key={n} className="flex flex-1 items-center last:flex-none">
          <span className="flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1">
            <span className="mono text-muted">{i + 1}</span>
            {n}
            {i === nodes.length - 1 &&
              AGENTS.filter((a) => outcomes[a]).map((a) => (
                <span
                  key={a}
                  className={`mono inline-flex h-6 w-6 items-center justify-center rounded-[4px] border-2 text-[14px] font-semibold ${OUTCOME_BG[outcomes[a]]}`}
                  title={`${a}: ${COPY.status[outcomes[a]]}`}
                >
                  {a}
                </span>
              ))}
          </span>
          {i < nodes.length - 1 && <span className="mx-2 h-px flex-1 bg-line" aria-hidden />}
        </li>
      ))}
    </ol>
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
          <li key={a} className="card p-4">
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
              <p className="mt-2 text-[18px] leading-snug">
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
