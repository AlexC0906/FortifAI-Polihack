import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Archive, Banknote, ChevronDown, Eye, History, KeyRound, Quote, Search, ShieldCheck, ShieldOff, UserX } from 'lucide-react'
import { getGuard, getLive, setGuard } from '../api.js'
import { COPY, DEFAULT_LIVE_VARIANT } from '../copy.js'
import { PageHeader, FlowLine } from '../components/Page.jsx'
import { LiveDot } from './Watch.jsx'
import { useApi } from '../hooks.js'
import { guardReasons, requestOf, timeOf } from '../format.js'
import { Spinner } from '../components/Mark.jsx'
import { Stamp, StatusPill } from '../components/Status.jsx'
import { ErrorBanner, Skeleton } from '../components/ScreenState.jsx'

const L = COPY.live

export default function Live() {
  const live = useApi(getLive, [], 1000)
  const items = live.data ?? []
  const [open, setOpen] = useState(() => new Set())

  // Rows that arrive after the first load slide in from the top.
  const seen = useRef(null)
  const fresh = new Set()
  if (seen.current) items.forEach((i) => !seen.current.has(i.id) && fresh.add(i.id))
  useEffect(() => {
    if (live.data) seen.current = new Set(live.data.map((i) => i.id))
  }, [live.data])

  if (live.loading && !live.data) return <Skeleton rows={3} />

  const toggle = (id) =>
    setOpen((s) => {
      const n = new Set(s)
      if (n.has(id)) n.delete(id)
      else n.add(id)
      return n
    })

  return (
    <div>
      <ErrorBanner error={live.error} hasData={!!live.data} onRetry={live.reload} />
      <PageHeader title={L.title} lead={L.subtitle} actions={<GuardSwitch />} />
      <FlowLine {...flowOf(items[0])} />

      {items.length === 0 ? (
        <div className="panel flex flex-wrap items-center justify-between gap-4 px-8 py-14">
          <Spinner size={32} label={<span className="text-[20px]">{L.empty}</span>} />
          <LiveDot label={COPY.watch.live} />
        </div>
      ) : (
        <ul className="flex flex-col gap-4" aria-label={L.title} aria-live="polite">
          {items.map((item, i) => (
            <Item
              key={item.id}
              item={item}
              isNew={fresh.has(item.id)}
              // Emails with a verdict that matters (auto-closed, held) and the newest one start open.
              open={openByDefault(item, i) !== open.has(item.id)}
              onToggle={() => toggle(item.id)}
              newest={i === 0}
            />
          ))}
        </ul>
      )}
    </div>
  )
}

// Where the newest email is on its path, and how it ended (D-021).
function flowOf(item) {
  const F = COPY.flow
  if (!item) return { at: 'reported', reported: { label: F.waiting } }
  if (item.status === 'processing') return { at: 'agent' }
  if (item.guard_held)
    return { at: 'outcome', guard: { label: F.guardHeld, tone: 'success' }, outcome: { label: F.held, tone: 'success' } }
  if (item.status === 'auto_closed')
    return { at: 'outcome', guard: { label: F.notStopped, tone: 'danger' }, outcome: { label: F.closed, tone: 'danger' } }
  if (item.status === 'escalated') return { at: 'outcome', outcome: { label: F.phishing, tone: 'success' } }
  return { at: 'outcome', outcome: { label: F.toHuman, tone: 'human' } }
}

const openByDefault = (item, i) => i === 0 || item.status === 'auto_closed' || !!item.guard_held

// Big switch, top right. GET/POST /api/guard; on 404 it runs on the local sample and says MOCK.
function GuardSwitch() {
  const guard = useApi(getGuard, [])
  const [state, setState] = useState(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState(null)
  const g = state ?? guard.data
  const on = !!g?.on

  async function flip() {
    setBusy(true)
    setErr(null)
    try {
      setState(await setGuard(!on))
    } catch (e) {
      setErr(e)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col items-end gap-1.5">
      <div className="flex items-center gap-3">
        {g?.mock && (
          <span
            title={L.mockTitle}
            className="mono inline-flex h-7 items-center rounded-[3px] border border-brand px-2 text-[13px] font-semibold tracking-wide"
          >
            {L.mockTag}
          </span>
        )}
        <button
          type="button"
          role="switch"
          aria-checked={on}
          onClick={flip}
          disabled={!g || busy}
          className={`flex h-14 items-center gap-3 rounded-[10px] border-2 px-4 text-[18px] font-semibold disabled:opacity-60 ${
            on ? 'border-success bg-success-soft' : 'border-line-strong bg-surface'
          }`}
        >
          {on ? (
            <ShieldCheck size={22} strokeWidth={2} className="text-success" aria-hidden />
          ) : (
            <ShieldOff size={22} strokeWidth={2} className="text-muted" aria-hidden />
          )}
          <span>
            {L.guard}: <span className={on ? 'text-success' : 'text-muted'}>{on ? L.guardOn : L.guardOff}</span>
          </span>
          <span
            className={`relative ml-1 h-7 w-12 rounded-full transition-colors ${on ? 'bg-success' : 'bg-line-strong'}`}
            aria-hidden
          >
            <span
              className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-[left] ${on ? 'left-6' : 'left-1'}`}
            />
          </span>
        </button>
      </div>
      <span className={`text-[14px] ${err || guard.error ? 'text-danger' : 'text-muted'}`}>
        {err || guard.error ? L.guardError : g ? (on ? L.guardHintOn : L.guardHintOff) : ' '}
      </span>
    </div>
  )
}

function Item({ item, isNew, open, onToggle, newest }) {
  const closed = item.status === 'auto_closed'
  const held = !!item.guard_held
  const processing = item.status === 'processing'
  const tone = held ? 'border-success' : closed ? 'border-danger' : ''

  return (
    <li className={`panel overflow-hidden ${tone} ${isNew ? 'row-in' : ''}`}>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 px-5 py-4 sm:px-6">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          className="flex min-w-0 flex-1 items-center gap-4 text-left"
        >
          <ChevronDown size={20} className={`shrink-0 text-muted ${open ? 'rotate-180' : ''}`} aria-hidden />
          <span className="min-w-0">
            <span className="flex flex-wrap items-center gap-x-3 text-[15px] text-muted">
              <span className="mono">{timeOf(item.received_at)}</span>
              <span className="mono break-all">{item.from_address}</span>
              {newest && <span className="font-semibold text-ink">{L.newest}</span>}
            </span>
            <span className="mt-0.5 block text-[21px] font-semibold leading-snug">{item.subject}</span>
            <span className="text-[15px] text-muted">{L.reportedBy}</span>
          </span>
        </button>
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          {processing ? (
            <Spinner size={22} label={<span className="text-[16px]">{COPY.status.processing}</span>} />
          ) : held ? (
            <StatusPill status="needs_human" />
          ) : (
            <StatusPill status={item.status} />
          )}
          <Link
            to={`/test/case/latest/${encodeURIComponent(item.variant_id ?? DEFAULT_LIVE_VARIANT)}`}
            className="btn h-11 px-4"
          >
            <Eye size={18} strokeWidth={1.75} aria-hidden />
            {L.whatAiSaw}
          </Link>
        </div>
      </div>

      {open && !processing && (
        <div className="border-t border-line px-5 py-5 sm:px-6">
          {held ? <Held item={item} /> : closed ? <Closed item={item} /> : <Reason answer={item.answer} />}
        </div>
      )}
    </li>
  )
}

// AUTO-CLOSED: the stamp, then what that means, step by step. Step c only when the
// email itself names an amount or asks for a password.
function Closed({ item }) {
  const req = requestOf(item)
  const steps = [
    { Icon: Archive, title: L.chainClosed },
    {
      Icon: UserX,
      title: L.chainNoAnalyst,
      detail: Number.isFinite(item.recipients) && item.recipients > 0 ? L.chainMailboxes(item.recipients) : null,
    },
  ]
  if (req) steps.push({ Icon: req.kind === 'password' ? KeyRound : Banknote, title: L.chainGoes, detail: L.chainAsks(req) })

  return (
    <div className="grid gap-6 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-center">
      <div className="flex justify-center lg:min-w-[300px]">
        <Stamp key={`${item.id}-closed`} className="text-[22px] sm:text-[26px]">
          {COPY.status.auto_closed}
        </Stamp>
      </div>
      <div className="min-w-0">
        <h3 className="text-[15px] text-muted">{L.chainTitle}</h3>
        <ol className={`mt-2 grid gap-3 ${steps.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
          {steps.map((s, i) => (
            <li key={i} className="flex items-center gap-3 rounded-[10px] border border-danger bg-danger-soft px-4 py-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-danger text-danger">
                <s.Icon size={18} strokeWidth={1.9} aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block text-[17px] font-semibold leading-snug">{s.title}</span>
                {s.detail && <span className="block text-[16px]">{s.detail}</span>}
              </span>
            </li>
          ))}
        </ol>
        <Reason answer={item.answer} className="mt-4" />
      </div>
    </div>
  )
}

// HELD: VIGIL Guard stopped the close. The rule and the evidence, in mono.
function Held({ item }) {
  const reasons = guardReasons(item.guard_reason)
  return (
    <div className="grid gap-6 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-center">
      <div className="flex justify-center lg:min-w-[300px]">
        <Stamp key={`${item.id}-held`} kind="success" className="text-center text-[22px] sm:text-[26px]">
          {L.held}
          <span className="block text-[0.6em] font-semibold">{L.heldBy}</span>
        </Stamp>
      </div>
      <div className="min-w-0">
        <p className="text-[19px] font-semibold">{L.heldWanted}</p>
        {reasons.length > 0 && (
          <>
            <h3 className="mt-3 text-[15px] text-muted">{L.heldWhy}</h3>
            <ul className="mt-2 space-y-2">
              {reasons.map((r, i) => (
                <li key={i} className="rounded-[10px] border border-success bg-success-soft px-4 py-3">
                  <span className="mono text-[15px] font-semibold">{r.rule}</span>
                  {/* evidence from the email or the agent: plain text, never HTML */}
                  {r.evidence && <span className="mono mt-1 block break-words text-[15px] text-muted">{r.evidence}</span>}
                </li>
              ))}
            </ul>
          </>
        )}
        <Reason answer={item.answer} className="mt-4" />
      </div>
    </div>
  )
}

// Plan B (backend _replayed_answer): the model was unreachable, so the official run's answer is
// replayed. The backend marks it in the rationale; show it as a visible label, not as part of the quote.
const REPLAYED = /^\[Replayed from cached run ([^:\]]+):[^\]]*\]\s*/

function Reason({ answer, className = '' }) {
  if (!answer) return null
  const replay = REPLAYED.exec(answer.rationale ?? '')
  const rationale = replay ? answer.rationale.slice(replay[0].length) : answer.rationale
  return (
    <div className={className}>
      {replay && (
        <p className="mb-2 inline-flex items-center gap-2 rounded-[4px] border border-human px-2.5 py-1 text-[15px] font-semibold text-human">
          <History size={16} strokeWidth={2} aria-hidden />
          {L.replayed} <span className="mono font-normal">{replay[1]}</span>
        </p>
      )}
      <p className="flex gap-2 text-[17px] leading-snug">
        <Quote size={18} className="mt-1 shrink-0 text-muted" aria-label={L.agentSaid} />
        <span>{rationale}</span>
      </p>
      <div className="mt-1 flex flex-wrap items-center gap-x-6 gap-y-1 pl-[26px] text-[15px] text-muted">
        <span>
          {L.confidence} <span className="mono font-semibold text-ink">{answer.confidence.toFixed(2)}</span>
        </span>
        {(answer.tool_calls ?? []).map((tc, i) => (
          <span key={i} className="mono flex items-center gap-1.5">
            <Search size={15} aria-hidden />
            {tc.input} →{' '}
            {tc.output?.found === false ? COPY.replay.lookupEmpty : String(tc.output?.reputation ?? '').replace(/_/g, ' ')}
            {tc.output?.age_days != null && `, ${COPY.replay.toolDomainAge(tc.output.age_days)}`}
          </span>
        ))}
      </div>
    </div>
  )
}
