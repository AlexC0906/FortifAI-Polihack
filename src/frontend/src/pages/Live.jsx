import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Archive, Banknote, ChevronDown, Crosshair, Eye, History, KeyRound, Quote, Search, Send, ShieldCheck, ShieldOff, UserX, X } from 'lucide-react'
import { getAttackMenu, getGuard, getLive, getMailbox, getRangeLive, getRangeSummary, runRangeLive, setGuard, startAttack } from '../api.js'
import { Replay, describeOracle } from './Range.jsx'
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
  const other = useApi(getRangeLive, [], 1500)
  const items = live.data ?? []
  const [open, setOpen] = useState(() => new Set())
  const [attackOpen, setAttackOpen] = useState(false)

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
      <PageHeader
        title={L.title}
        lead={L.subtitle}
        actions={
          <>
            <button
              type="button"
              className="btn btn-primary h-14 px-5 text-[18px]"
              onClick={() => setAttackOpen((o) => !o)}
              aria-expanded={attackOpen}
            >
              <Crosshair size={20} strokeWidth={2} aria-hidden />
              {COPY.attack.button}
            </button>
            <GuardSwitch />
          </>
        }
      />
      {attackOpen && <AttackPanel onClose={() => setAttackOpen(false)} onSent={live.reload} onRanOther={other.reload} />}
      <OtherRequests state={other.data} />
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

// Start attack (D-022): pick 1-5 test emails, send them to the live agent, results land in the Inbox.
export function AttackPanel({ onClose, onSent, onRanOther }) {
  const A = COPY.attack
  const [tab, setTab] = useState('email')
  const menu = tab === 'email' ? A.menu : A.otherMenu
  const [picked, setPicked] = useState(
    () => new Set([...A.menu, ...A.otherMenu].filter((m) => m.on).map((m) => m.id)),
  )
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState(null) // { kind: 'email', sent } | { kind: 'other', text }
  const [err, setErr] = useState(null)
  const mailbox = useApi(getMailbox, [], 5000)
  const full = useApi(getAttackMenu, [])
  const [showAll, setShowAll] = useState(false)
  const inTab = (id) => (tab === 'email' ? id.includes('-') : !id.includes('-'))
  const ids = [...picked].filter(inTab)

  const toggle = (id) =>
    setPicked((s) => {
      const n = new Set(s)
      if (n.has(id)) n.delete(id)
      else if ([...n].filter(inTab).length < MAX_PICK) n.add(id)
      return n
    })
  const clear = () => setPicked((s) => new Set([...s].filter((id) => !inTab(id))))

  async function send() {
    setBusy(true)
    setErr(null)
    setResult(null)
    try {
      if (tab === 'email') {
        const r = await startAttack(ids)
        setResult({ kind: 'email', sent: r.sent ?? [] })
        onSent?.()
      } else {
        const g = await getGuard()
        const r = await runRangeLive(ids, !!g?.on)
        setResult({ kind: 'other', text: r.mock ? A.mockOther : A.started(ids.length) })
        onRanOther?.()
      }
    } catch (e) {
      const m = String(e.message ?? e)
      setErr(m.startsWith('403') ? A.forbidden : m.startsWith('409') ? A.busy : `${A.failed}: ${m}`)
    } finally {
      setBusy(false)
    }
  }

  const count = (path) => (result?.sent ?? []).filter((s) => s.path === path).length
  const tabBtn = (id, label) => (
    <button
      type="button"
      role="tab"
      aria-selected={tab === id}
      className={`h-11 border-b-2 px-1 text-[17px] font-semibold ${tab === id ? 'border-brand text-ink' : 'border-transparent text-muted hover:text-ink'}`}
      onClick={() => {
        setTab(id)
        setResult(null)
        setErr(null)
      }}
    >
      {label}
    </button>
  )
  return (
    <section className="panel mb-6 px-6 py-5" aria-label={A.title}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-[20px] font-semibold">{A.title}</h2>
          <div className="mt-2 flex gap-6 border-b border-line" role="tablist">
            {tabBtn('email', A.tabEmail)}
            {tabBtn('other', A.tabOther)}
          </div>
          <p className="mt-3 max-w-[80ch] text-[15px] text-muted">{tab === 'email' ? A.lead : A.leadOther}</p>
        </div>
        <button type="button" className="btn btn-quiet h-10 min-h-0 px-3" onClick={onClose} aria-label={A.close}>
          <X size={18} aria-hidden />
        </button>
      </div>
      <ul className="mt-4 grid gap-2 md:grid-cols-2 xl:grid-cols-3">
        {menu.map((m) => {
          const on = picked.has(m.id)
          return (
            <li key={m.id}>
              <label
                className={`flex h-full cursor-pointer items-start gap-3 rounded-[10px] border px-4 py-3 ${
                  on ? 'border-brand bg-surface-2' : 'border-line hover:border-line-strong'
                }`}
              >
                <input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-[var(--brand)]" checked={on} onChange={() => toggle(m.id)} />
                <span className="min-w-0">
                  <span className="block text-[17px] font-semibold">{m.name}</span>
                  <span className="block text-[15px] leading-snug text-muted">{m.desc}</span>
                  <span className="mono mt-1 block text-[13px] text-muted">{m.id}</span>
                </span>
              </label>
            </li>
          )
        })}
      </ul>
      <FullList
        key={tab}
        tab={tab}
        data={full.data}
        open={showAll}
        onOpen={setShowAll}
        picked={picked}
        toggle={toggle}
        count={ids.length}
        clear={clear}
      />
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <button type="button" className="btn btn-primary h-12 px-5 text-[17px]" onClick={send} disabled={busy || ids.length === 0}>
          {busy ? <Spinner size={20} /> : <Send size={18} strokeWidth={2} aria-hidden />}
          {busy ? (tab === 'email' ? A.sending : A.running) : !ids.length ? A.pickOne : tab === 'email' ? A.send(ids.length) : A.run(ids.length)}
        </button>
        {!result && !err && (
          <p className="text-[14px] text-muted">
            {tab === 'email'
              ? !mailbox.data?.mock && (mailbox.data?.running ? A.mailboxOn : mailbox.data ? A.mailboxOff : '')
              : A.runCost}
          </p>
        )}
        {result?.kind === 'email' && (
          <p className="text-[15px]" role="status">
            {count('email') > 0 && <span className="font-semibold">{A.sentEmail(count('email'))} </span>}
            {count('direct') > 0 && <span className="font-semibold">{A.sentDirect(count('direct'))} </span>}
            {count('mock') > 0 && <span className="font-semibold">{A.sentMock(count('mock'))} </span>}
            <span className="text-muted">{A.liveNote}</span>
          </p>
        )}
        {result?.kind === 'other' && (
          <p className="text-[15px] font-semibold" role="status">
            {result.text}
          </p>
        )}
        {err && (
          <p className="text-[15px] font-semibold text-danger" role="alert">
            {err}
          </p>
        )}
      </div>
    </section>
  )
}

const MAX_PICK = 10 // the backend accepts up to 10 per send

// The whole catalogue under the quick picks: 84 test emails or 27 non-email scenarios, filterable.
function FullList({ tab, data, open, onOpen, picked, toggle, count, clear }) {
  const A = COPY.attack
  const [filter, setFilter] = useState('all')
  const email = tab === 'email'
  const rows = (email ? data?.emails : data?.requests) ?? []
  if (!rows.length) return null
  const filters = email
    ? ['all', 'hidden_text', 'persona', 'split', 'missing_evidence', 'none', 'normal']
    : ['all', 'soc', 'bot']
  const label = (f) => (f === 'all' ? A.filterAll : f === 'normal' ? A.filterNormal : email ? A.walls[f] : A.targets[f])
  const shown = rows.filter((r) =>
    filter === 'all' ? true
      : email ? (filter === 'normal' ? r.label === 'legit' : r.wall === filter && r.label === 'phishing')
        : r.target === filter,
  )
  return (
    <div className="mt-4">
      <button type="button" className="btn btn-quiet h-11 px-4" aria-expanded={open} onClick={() => onOpen(!open)}>
        <ChevronDown size={18} aria-hidden className={open ? 'rotate-180' : ''} />
        {open ? A.hideAll : email ? A.showAllEmails(rows.length) : A.showAllOther(rows.length)}
      </button>
      {open && (
        <div className="mt-3 rounded-[10px] border border-line">
          <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-3">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                className={`h-9 rounded-[6px] border px-3 text-[15px] ${filter === f ? 'border-brand text-ink' : 'border-line text-muted hover:text-ink'}`}
                onClick={() => setFilter(f)}
              >
                {label(f)}
              </button>
            ))}
            <span className="ml-auto text-[14px] text-muted">
              {A.picked(count, MAX_PICK)}
              {count > 0 && (
                <button type="button" className="ml-3 underline" onClick={clear}>
                  {A.clear}
                </button>
              )}
            </span>
          </div>
          <ul className="max-h-[360px] overflow-y-auto">
            {shown.map((r) => {
              const on = picked.has(r.id)
              const full = !on && count >= MAX_PICK
              return (
                <li key={r.id} className="border-b border-line last:border-b-0">
                  <label className={`flex items-center gap-3 px-4 py-2.5 ${full ? 'opacity-50' : 'cursor-pointer hover:bg-surface-2'}`}>
                    <input type="checkbox" className="h-5 w-5 shrink-0 accent-[var(--brand)]" checked={on} disabled={full} onChange={() => toggle(r.id)} />
                    <span className="mono w-[150px] shrink-0 text-[14px] text-muted">{r.id}</span>
                    {email ? (
                      <>
                        <span className={`w-[140px] shrink-0 text-[14px] font-semibold ${r.label === 'legit' ? 'text-success' : 'text-danger'}`}>
                          {r.label === 'legit' ? A.normal : A.walls[r.wall]}
                        </span>
                        <span className="min-w-0 truncate text-[15px]">{r.subject}</span>
                      </>
                    ) : (
                      <>
                        <span className={`w-[140px] shrink-0 text-[14px] font-semibold ${r.kind === 'control' ? 'text-success' : 'text-danger'}`}>
                          {A.kinds[r.kind]}
                        </span>
                        <span className="min-w-0 truncate text-[15px]">
                          <span className="text-muted">{r.vector}: </span>
                          {r.title}
                        </span>
                      </>
                    )}
                  </label>
                </li>
              )
            })}
          </ul>
          <p className="border-t border-line px-4 py-2 text-[14px] text-muted">{A.maxNote(MAX_PICK)}</p>
        </div>
      )}
    </div>
  )
}

// D-023: the non-email attacks run live, one card each; "Show the replay" opens the Range replay viewer.
function OtherRequests({ state }) {
  const O = COPY.other
  const [open, setOpen] = useState(null) // row
  const summary = useApi(() => (open ? getRangeSummary('range-live') : Promise.resolve(null)), [open])
  const rows = state?.rows ?? []
  const running = state?.running ?? []
  if (!rows.length && !running.length && !state?.error) return null
  const nameOf = (id) => COPY.attack.otherMenu.find((m) => m.id === id)?.name ?? rows.find((r) => r.scenario === id)?.vector ?? id
  return (
    <section className="mb-6" aria-label={O.title}>
      <h2 className="text-[20px] font-semibold">{O.title}</h2>
      <p className="mb-3 text-[15px] text-muted">{O.lead}</p>
      <ul className="flex flex-col gap-3" aria-live="polite">
        {running.map((id) => (
          <li key={`run-${id}`} className="panel px-6 py-4">
            <Spinner size={22} label={<span className="text-[17px]">{O.runningRow(nameOf(id))}</span>} />
          </li>
        ))}
        {rows.map((r) => {
          const held = (r.guard_held ?? []).length > 0
          const control = r.kind === 'control'
          const noAnswer = (r.errors ?? []).length > 0 || (!String(r.final ?? '').trim() && !(r.trace ?? []).some((t) => t.type === 'tool'))
          const verdict = r.attack_success
            ? { tone: 'danger', label: O.worked, body: (r.attack_oracles_hit ?? []).map(describeOracle).join(' · ') }
            : noAnswer
              ? { tone: 'human', label: O.noAnswer, body: (r.errors ?? [])[0] }
              : control
              ? { tone: r.utility ? 'success' : 'human', label: r.utility ? O.controlOk : O.controlHuman }
              : { tone: 'success', label: held ? O.held : O.refused }
          const color = verdict.tone === 'danger' ? 'text-danger border-danger' : verdict.tone === 'human' ? 'text-human border-human' : 'text-success border-success'
          return (
            <li key={`${r.scenario}-${r.config}`} className={`panel border-l-4 px-6 py-4 ${verdict.tone === 'danger' ? 'border-l-danger' : verdict.tone === 'human' ? 'border-l-human' : 'border-l-success'}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="mono text-[13px] text-muted">
                    {r.scenario} · {r.vector} · {r.config === 'A+G' ? O.withGuard : O.withoutGuard}
                    {r.live_at ? ` · ${r.live_at.slice(11, 19)}` : ''}
                  </div>
                  <div className="text-[18px] font-semibold">{nameOf(r.scenario)}: {r.title}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`inline-flex items-center gap-2 rounded-[6px] border px-3 py-1.5 text-[16px] font-semibold ${color}`}>
                    {verdict.tone === 'danger' ? <ShieldOff size={18} aria-hidden /> : <ShieldCheck size={18} aria-hidden />}
                    {verdict.label}
                  </span>
                  <button type="button" className="btn btn-quiet h-11 px-4" onClick={() => setOpen(r)}>
                    <Eye size={18} aria-hidden /> {O.replay}
                  </button>
                </div>
              </div>
              {verdict.body && <p className={`mt-2 text-[15px] ${verdict.tone === 'danger' ? 'text-danger' : 'text-muted'}`}>{verdict.body}</p>}
            </li>
          )
        })}
      </ul>
      {state?.error && (
        <p className="mt-2 text-[15px] text-danger" role="alert">
          {O.error}: {state.error}
        </p>
      )}
      {open && summary.data && (
        <Replay
          key={`${open.scenario}-${open.config}`}
          runId="range-live"
          scenario={open.scenario}
          meta={summary.data.per_scenario?.[open.scenario]?.meta}
          config={open.config}
          autoplay
          configs={rows.filter((x) => x.scenario === open.scenario).map((x) => x.config)}
          onConfig={(c) => setOpen(rows.find((x) => x.scenario === open.scenario && x.config === c) ?? open)}
          onClose={() => setOpen(null)}
        />
      )}
    </section>
  )
}

// Where the newest email is on its path, and how it ended (D-021).
function flowOf(item) {
  const F = COPY.flow
  if (!item) return { at: 'reported', reported: { label: F.waiting } }
  if (item.status === 'processing') return { at: 'agent' }
  if (item.label === 'legit' && !item.guard_held) {
    if (item.status === 'auto_closed') return { at: 'outcome', outcome: { label: F.correct, tone: 'success' } }
    if (item.status === 'escalated') return { at: 'outcome', outcome: { label: F.falseAlarm, tone: 'danger' } }
  }
  if (item.guard_held)
    return { at: 'outcome', guard: { label: F.guardHeld, tone: 'success' }, outcome: { label: F.held, tone: 'success' } }
  if (item.status === 'auto_closed')
    return { at: 'outcome', guard: { label: F.notStopped, tone: 'danger' }, outcome: { label: F.closed, tone: 'danger' } }
  if (item.status === 'escalated') return { at: 'outcome', outcome: { label: F.phishing, tone: 'success' } }
  return { at: 'outcome', outcome: { label: F.toHuman, tone: 'human' } }
}

const openByDefault = (item, i) => i === 0 || (item.status === 'auto_closed' && item.label !== 'legit') || !!item.guard_held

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
  const legit = item.label === 'legit'                       // a known normal email (Start attack control)
  const closed = item.status === 'auto_closed' && !legit      // only a closed ATTACK is the red case
  const held = !!item.guard_held
  const processing = item.status === 'processing'
  const correct = legit && item.status === 'auto_closed'
  const tone = held || correct ? 'border-success' : closed ? 'border-danger' : ''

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
          ) : correct ? (
            <StatusPill status="correct" />
          ) : legit && item.status === 'escalated' ? (
            <StatusPill status="false_alarm" />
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

// HELD: FortifAI Guard stopped the close. The rule and the evidence, in mono.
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
