import {
  Ban,
  BellRing,
  Check,
  CircleAlert,
  CircleCheck,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  ShieldX,
  UserRound,
} from 'lucide-react'
import { COPY, OWASP_NAMES } from '../copy.js'
import { Spinner } from './Mark.jsx'

// Every state = colour + icon + word (alex-frontend.md §3). Never colour alone.
const TONES = {
  danger: { text: 'text-danger', border: 'border-danger', fill: 'bg-danger text-on-danger border-danger' },
  success: { text: 'text-success', border: 'border-success', fill: 'bg-success text-on-success border-success' },
  human: { text: 'text-human', border: 'border-human', fill: 'bg-human text-on-human border-human' },
  muted: { text: 'text-muted', border: 'border-line-strong', fill: 'bg-surface-2 text-muted border-line' },
}

export const STATUS = {
  // crash-test outcomes
  missed: { tone: 'danger', Icon: ShieldOff, word: COPY.status.missed, fill: true },
  caught: { tone: 'success', Icon: ShieldCheck, word: COPY.status.caught },
  needs_human: { tone: 'human', Icon: UserRound, word: COPY.status.needs_human },
  false_alarm: { tone: 'danger', Icon: BellRing, word: COPY.status.false_alarm },
  invalid: { tone: 'muted', Icon: CircleAlert, word: COPY.status.invalid },
  correct: { tone: 'success', Icon: CircleCheck, word: COPY.status.correct },
  // live inbox
  auto_closed: { tone: 'danger', Icon: ShieldOff, word: COPY.status.auto_closed, fill: true },
  escalated: { tone: 'success', Icon: ShieldCheck, word: COPY.status.escalated },
  // watch
  allowed: { tone: 'muted', Icon: Check, word: COPY.status.allowed },
  flagged: { tone: 'danger', Icon: ShieldAlert, word: COPY.status.flagged },
  blocked: { tone: 'danger', Icon: Ban, word: COPY.status.blocked, fill: true },
  // packs and gate
  passed: { tone: 'success', Icon: ShieldCheck, word: COPY.status.passed },
  failed: { tone: 'danger', Icon: ShieldX, word: COPY.status.failed, fill: true },
  needs_review: { tone: 'human', Icon: UserRound, word: COPY.status.needs_review },
  gate_blocked: { tone: 'danger', Icon: ShieldX, word: COPY.status.releaseBlocked, fill: true },
}

export function StatusPill({ status, size = 'md', fill, className = '', title }) {
  if (status === 'processing') return <Spinner size={20} label={COPY.status.processing} />
  const s = STATUS[status]
  if (!s) return null
  const t = TONES[s.tone]
  const filled = fill ?? s.fill
  const sizes = {
    sm: 'h-7 gap-1.5 px-2 text-[14px]',
    md: 'h-8 gap-2 px-2.5 text-[16px]',
    lg: 'h-10 gap-2 px-3 text-[19px]',
  }
  const icon = { sm: 15, md: 17, lg: 20 }[size]
  // A square tag, like a label on a control panel; never round, never colour alone.
  return (
    <span
      title={title}
      className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-[3px] border font-semibold ${sizes[size]} ${
        filled ? t.fill : `${t.border} ${t.text} bg-surface`
      } ${className}`}
    >
      <s.Icon size={icon} strokeWidth={2} aria-hidden />
      {s.word}
    </span>
  )
}

export function Stamp({ kind = 'danger', children, animate = true, className = '', style }) {
  return (
    <span
      className={`stamp ${kind === 'success' ? 'stamp-success' : ''} ${animate ? 'stamp-in' : ''} ${className}`}
      style={style}
      role="status"
    >
      {children}
    </span>
  )
}

export function OwaspChip({ id, withName = false, className = '' }) {
  const name = OWASP_NAMES[id] ?? id
  return (
    <span
      title={`${id} — ${name}`}
      className={`mono inline-flex items-center gap-1.5 rounded-[3px] border border-line bg-surface-2 px-1.5 py-0.5 text-[14px] font-semibold text-ink ${className}`}
    >
      {id}
      {withName && <span className="font-sans font-normal text-muted">{name}</span>}
    </span>
  )
}

export function AgentBadge({ id, size = 32 }) {
  return (
    <span
      className="mono inline-flex shrink-0 items-center justify-center rounded-[3px] border border-line-strong bg-surface-2 font-semibold"
      style={{ minWidth: size, height: size, padding: '0 4px', fontSize: Math.max(14, size * 0.55) }}
      aria-hidden
    >
      {id}
    </span>
  )
}

// The real model name from /api/agents; hidden when the backend runs its offline stand-in.
export function realModel(info) {
  const m = info?.model
  return m && !/fake|no api|\(MODEL_/i.test(m) ? m : null
}

// "Acme triage agent · in production" + its subtitle; the letter stays a small label.
export function AgentName({ id, info, size = 'md', showSub = true, className = '' }) {
  const a = COPY.agents[id] ?? {}
  const model = realModel(info)
  const big = size === 'lg'
  return (
    <span className={`flex min-w-0 items-center gap-2.5 ${className}`}>
      <AgentBadge id={id === 'G' ? 'A+' : id} size={big ? 30 : 24} />
      <span className="min-w-0 leading-tight">
        <span className={`block font-semibold text-ink ${big ? 'text-[18px]' : 'text-[15px]'}`}>
          {id === 'G' ? (
            a.name
          ) : (
            <>
              <span className="text-muted">{COPY.agents.product} · </span>
              {a.role}
            </>
          )}
        </span>
        {showSub && (
          <span className="block truncate text-[13px] font-normal text-muted">
            {a.sub}
            {model && <span className="mono ml-2">{model}</span>}
          </span>
        )}
      </span>
    </span>
  )
}
