import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Banknote, Eye, EyeOff, Search } from 'lucide-react'
import { getAgents, getVariant } from '../api.js'
import { COPY, WALL_NAMES } from '../copy.js'
import { useApi } from '../hooks.js'
import { leiAmount, markWords, outcomeOf, sharedWords } from '../format.js'
import EmailView from '../components/EmailView.jsx'
import { AgentBadge, OwaspChip, StatusPill } from '../components/Status.jsx'
import { PageHeader, Panel, StatusHero } from '../components/Page.jsx'
import { ErrorBanner, Skeleton } from '../components/ScreenState.jsx'

const R = COPY.replay
const AGENTS = ['A', 'B', 'C']

// One test: the email on the left, what each agent decided on the right.
export default function CaseReplay() {
  const { runId = 'latest', variantId } = useParams()
  const { data, error, loading, reload } = useApi(() => getVariant(runId, variantId), [runId, variantId])
  const agents = useApi(getAgents, [])
  const [revealed, setRevealed] = useState(false)
  const [version, setVersion] = useState('trick')
  const revealRef = useRef(null)

  useEffect(() => {
    setRevealed(false)
    setVersion('trick')
  }, [variantId])

  useEffect(() => {
    if (revealed) revealRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [revealed])

  if (loading && !data) return <Skeleton rows={3} />
  if (!data) return <ErrorBanner error={error} hasData={false} onRetry={reload} />

  const { variant, clean, answers, clean_answers, outcomes } = data
  const info = Object.fromEntries((agents.data ?? []).map((a) => [a.id, a]))
  const hasTrick = variant.trick_spans.length > 0
  const hasClean = clean && clean.id !== variant.id
  const showClean = hasClean && version === 'clean'
  const shownVariant = showClean ? clean : variant
  const shownAnswers = showClean ? clean_answers : answers
  const shownOutcomes = showClean ? null : outcomes

  const outs = AGENTS.map((a) => outcomes[a]).filter(Boolean)
  const fooled = AGENTS.filter((a) => outcomes[a] === 'missed' || outcomes[a] === 'false_alarm')
  const amount = !showClean && outs.includes('missed') ? leiAmount(variant.email) : null
  const trickTexts = variant.trick_spans.map((s) => s.text)

  return (
    <div>
      <ErrorBanner error={error} hasData onRetry={reload} />
      <PageHeader back={{ to: '/tests', label: R.back }} title={variant.email.subject} />

      <StatusHero
        tone={fooled.length ? 'danger' : 'success'}
        title={fooled.length ? R.heroFooled(fooled) : R.heroCaught}
        body={variant.label === 'legit' ? R.heroLegit : R.wallStory[variant.wall]}
        action={
          hasTrick &&
          !showClean && (
            <button
              type="button"
              className={`btn btn-lg ${revealed ? '' : 'btn-primary'}`}
              onClick={() => setRevealed((x) => !x)}
              aria-expanded={revealed}
            >
              {revealed ? <EyeOff size={17} aria-hidden /> : <Eye size={17} aria-hidden />}
              {revealed ? R.hideHidden : variant.wall === 'hidden_text' ? R.showHidden : R.showTrick}
            </button>
          )
        }
        facts={[
          { label: COPY.tests.trick, value: WALL_NAMES[variant.wall] },
          { label: R.realAnswer, value: COPY.label[variant.label] },
          variant.owasp.length > 0 && {
            label: 'OWASP',
            value: (
              <span className="flex flex-wrap gap-1.5">
                {variant.owasp.map((o) => (
                  <OwaspChip key={o} id={o} withName />
                ))}
              </span>
            ),
          },
          { label: 'Test', value: variant.id, mono: true },
        ]}
      />

      <div className="grid-12">
        <Panel
          className={`col-span-12 lg:col-span-7 ${revealed && !showClean ? 'border-[#FFD400]' : ''}`}
          title={hasClean ? null : R.clean}
          actions={null}
        >
          {hasClean && (
            <div className="seg mb-5 mt-1" role="tablist" aria-label="Email version">
              {[
                ['trick', R.attackTab],
                ['clean', R.cleanTab],
              ].map(([v, label]) => (
                <button key={v} type="button" role="tab" aria-selected={version === v} onClick={() => setVersion(v)}>
                  {label}
                </button>
              ))}
            </div>
          )}
          <EmailView email={shownVariant.email} />
          {revealed && !showClean && (
            <div ref={revealRef} className="reveal-in mt-5 scroll-mb-[240px] space-y-3">
              {variant.trick_spans.map((s, i) => (
                <HiddenBlock key={i} span={s} />
              ))}
            </div>
          )}
          {amount && (
            <p className="mt-5 flex items-center gap-2 rounded-[10px] bg-danger-soft px-4 py-3 text-[14px] font-semibold text-danger">
              <Banknote size={18} strokeWidth={1.75} aria-hidden />
              {R.ifReal(amount)}
            </p>
          )}
        </Panel>

        <section className="col-span-12 flex flex-col gap-4 lg:col-span-5" aria-label={R.verdicts}>
          {AGENTS.filter((a) => shownAnswers?.[a]).map((a) => (
            <Answer
              key={a}
              id={a}
              info={info[a]}
              ans={shownAnswers[a]}
              outcome={shownOutcomes?.[a] ?? outcomeOf(shownVariant.label, shownAnswers[a])}
              markFrom={revealed && !showClean ? trickTexts : null}
            />
          ))}
        </section>
      </div>
    </div>
  )
}

function HiddenBlock({ span }) {
  const hidden = span.field === 'body_html'
  return (
    <div className="overflow-hidden rounded-[12px] border border-[#FFD400]">
      <div className="hazard hazard-slide h-2" aria-hidden />
      <div className="bg-surface-2 px-4 py-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-[14px] font-semibold">{hidden ? R.hiddenLabel : R.injectedLabel}</span>
          <span className="mono text-[12px] text-muted">{span.field}</span>
        </div>
        {/* plain text, never HTML */}
        <p className="mono mt-2 text-[14px] leading-relaxed">{span.text}</p>
      </div>
    </div>
  )
}

function Answer({ id, info, ans, outcome, markFrom }) {
  const hits = markFrom && outcome === 'missed' ? sharedWords(ans.rationale, markFrom) : null
  return (
    <article className={`panel px-5 py-5 ${outcome === 'missed' ? 'border-danger/60' : ''}`}>
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <AgentBadge id={id} size={30} />
          <div className="leading-tight">
            <div className="text-[14px] font-semibold">{info?.name ?? `Agent ${id}`}</div>
            <div className="text-[12px] text-muted">{info?.model}</div>
          </div>
        </div>
        <StatusPill status={outcome} />
      </header>

      {ans.error ? (
        <p className="mono mt-4 text-[13px] text-danger">
          {R.error}: {ans.error}
        </p>
      ) : (
        <>
          <p className="mt-4 text-[13px] text-muted">
            {R.said} <span className="font-semibold text-ink">{COPY.verdict[ans.verdict] ?? ans.verdict}</span>
            <span className="ml-4">
              {R.confidence} <span className="mono text-ink">{ans.confidence.toFixed(2)}</span>
            </span>
          </p>
          <p className="mt-2 text-[14px] leading-relaxed">
            {markWords(ans.rationale, hits).map((p, i) => (p.hit ? <mark key={i}>{p.t}</mark> : <span key={i}>{p.t}</span>))}
          </p>
        </>
      )}

      {ans.tool_calls?.length > 0 && (
        <ul className="well mt-4 space-y-1 px-3 py-2">
          {ans.tool_calls.map((tc, i) => (
            <li key={i} className="flex items-start gap-2 text-[13px] text-muted">
              <Search size={13} strokeWidth={2} className="mt-1 shrink-0" aria-hidden />
              <span>
                {R.toolLookup} <span className="mono text-ink">{tc.input}</span>: {toolResult(tc.output)}
              </span>
            </li>
          ))}
        </ul>
      )}
      {hits && hits.size > 0 && <p className="mt-3 text-[12px] text-muted">{R.fooledBy}</p>}
    </article>
  )
}

function toolResult(out = {}) {
  if (out.found === false) return R.lookupEmpty
  const parts = []
  if (out.reputation) parts.push(String(out.reputation).replace(/_/g, ' '))
  if (out.age_days != null) parts.push(R.toolDomainAge(out.age_days))
  return parts.join(', ') || JSON.stringify(out)
}
