import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Quote, Search } from 'lucide-react'
import { getLive } from '../api.js'
import { COPY } from '../copy.js'
import { useApi } from '../hooks.js'
import { timeOf } from '../format.js'
import { Spinner } from '../components/Mark.jsx'
import { Stamp, StatusPill } from '../components/Status.jsx'
import { ErrorBanner, Skeleton } from '../components/ScreenState.jsx'

const L = COPY.live

export default function Live() {
  const live = useApi(getLive, [], 1000)
  const items = live.data ?? []
  const [open, setOpen] = useState(null)

  // Rows that arrive after the first load slide in from the top.
  const seen = useRef(null)
  const fresh = new Set()
  if (seen.current) items.forEach((i) => !seen.current.has(i.id) && fresh.add(i.id))
  useEffect(() => {
    if (live.data) seen.current = new Set(live.data.map((i) => i.id))
  }, [live.data])

  if (live.loading && !live.data) return <Skeleton rows={3} />

  const [top, ...rest] = items

  return (
    <div>
      <ErrorBanner error={live.error} hasData={!!live.data} onRetry={live.reload} />
      <h1 className="heading text-[40px]">{L.title}</h1>
      <p className="text-[20px] text-muted">{L.subtitle}</p>

      {!top ? (
        <div className="mt-10 rounded-[6px] border border-dashed border-line px-8 py-16">
          <Spinner size={32} label={<span className="text-[20px]">{L.empty}</span>} />
        </div>
      ) : (
        <>
          <Featured item={top} isNew={fresh.has(top.id)} />
          {rest.length > 0 && (
            <div className="mt-6" role="table" aria-label={L.title}>
              <div role="row" className="hidden grid-cols-[120px_minmax(0,1.2fr)_minmax(0,2fr)_220px] gap-4 px-4 pb-2 text-[16px] text-muted lg:grid">
                <span role="columnheader">{L.time}</span>
                <span role="columnheader">{L.from}</span>
                <span role="columnheader">{L.subject}</span>
                <span role="columnheader">{L.status}</span>
              </div>
              {rest.map((item) => (
                <Row
                  key={item.id}
                  item={item}
                  isNew={fresh.has(item.id)}
                  open={open === item.id}
                  onToggle={() => setOpen(open === item.id ? null : item.id)}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}

// The newest email: the one the "hacker" just sent. The stamp lands on it.
function Featured({ item, isNew }) {
  const a = item.answer
  const closed = item.status === 'auto_closed'
  const mentionsHidden = a && /hidden/i.test(a.rationale)
  return (
    <section
      className={`relative mt-6 overflow-hidden rounded-[6px] border-2 bg-surface p-6 ${isNew ? 'row-in' : ''} ${
        closed ? 'border-danger' : 'border-line'
      }`}
      aria-live="polite"
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-[18px]">
            <span className="mono text-muted">{timeOf(item.received_at)}</span>
            <span className="mono break-all">{item.from_address}</span>
          </div>
          <h2 className="mt-2 text-[32px] font-semibold leading-tight">{item.subject}</h2>

          {item.status === 'processing' && (
            <div className="mt-5">
              <Spinner size={28} label={<span className="text-[20px]">{COPY.status.processing}</span>} />
            </div>
          )}

          {a && item.status !== 'processing' && (
            <div className="mt-5 space-y-2">
              {closed && (
                <p className="text-[24px] font-semibold text-danger">
                  {L.closedLine} {mentionsHidden && L.hiddenLine}
                </p>
              )}
              <p className="flex gap-2 text-[20px] leading-snug">
                <Quote size={20} className="mt-1 shrink-0 text-muted" aria-label={L.agentSaid} />
                <span>{a.rationale}</span>
              </p>
              <Details answer={a} />
            </div>
          )}
        </div>

        <div className="flex min-h-[100px] items-center justify-center lg:min-h-[140px] lg:min-w-[440px]">
          {closed ? (
            <Stamp key={`${item.id}-${item.status}`} className="text-[30px] sm:text-[72px]">
              {COPY.status.auto_closed}
            </Stamp>
          ) : (
            item.status !== 'processing' && <StatusPill status={item.status} size="lg" />
          )}
        </div>
      </div>
    </section>
  )
}

function Row({ item, isNew, open, onToggle }) {
  return (
    <div role="row" className={`border-t border-line ${isNew ? 'row-in' : ''}`}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="grid min-h-[72px] w-full grid-cols-[84px_minmax(0,1fr)_auto] items-center gap-3 px-2 text-left text-[16px] hover:bg-surface lg:grid-cols-[120px_minmax(0,1.2fr)_minmax(0,2fr)_220px] lg:gap-4 lg:px-4 lg:text-[18px]"
      >
        <span role="cell" className="mono text-muted">
          {timeOf(item.received_at)}
        </span>
        <span role="cell" className="mono hidden truncate lg:block">
          {item.from_address}
        </span>
        <span role="cell" className="truncate">
          {item.subject}
        </span>
        <span role="cell" className="flex items-center justify-between gap-2">
          <StatusPill status={item.status} size="sm" fill={false} />
          <ChevronDown size={18} className={`shrink-0 text-muted ${open ? 'rotate-180' : ''}`} aria-hidden />
        </span>
      </button>
      {open && item.answer && (
        <div className="px-4 pb-4 lg:pl-[136px]">
          <p className="text-[18px]">{item.answer.rationale}</p>
          <Details answer={item.answer} />
        </div>
      )}
    </div>
  )
}

function Details({ answer }) {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-[16px] text-muted">
      <span>
        {L.confidence} <span className="mono font-semibold text-ink">{answer.confidence.toFixed(2)}</span>
      </span>
      {answer.tool_calls.map((tc, i) => (
        <span key={i} className="mono flex items-center gap-1.5">
          <Search size={15} aria-hidden />
          {tc.input} → {tc.output.found === false ? COPY.replay.lookupEmpty : String(tc.output.reputation ?? '').replace(/_/g, ' ')}
          {tc.output.age_days != null && `, ${COPY.replay.toolDomainAge(tc.output.age_days)}`}
        </span>
      ))}
    </div>
  )
}
