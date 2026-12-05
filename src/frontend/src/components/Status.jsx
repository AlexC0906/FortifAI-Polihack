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

// Every state = colour + icon + word. Never colour alone.
const TONES = {
  danger: { soft: 'bg-danger-soft text-danger', fill: 'bg-danger text-on-danger' },
  success: { soft: 'bg-success-soft text-success', fill: 'bg-success text-on-success' },
  human: { soft: 'bg-human-soft text-human', fill: 'bg-human text-on-human' },
  muted: { soft: 'bg-surface-2 text-muted', fill: 'bg-surface-2 text-muted' },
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

export function StatusPill({ status, size = 'md', fill = false, className = '', title }) {
  if (status === 'processing') return <Spinner size={18} label={COPY.status.processing} />
  const s = STATUS[status]
  if (!s) return null
  const t = TONES[s.tone]
  const sizes = {
    sm: 'h-6 gap-1 px-2 text-[12px]',
    md: 'h-7 gap-1.5 px-2.5 text-[13px]',
    lg: 'h-9 gap-2 px-3 text-[15px]',
  }
  const icon = { sm: 13, md: 15, lg: 18 }[size]
  return (
    <span
      title={title}
      className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-[7px] font-semibold ${sizes[size]} ${fill ? t.fill : t.soft} ${className}`}
    >
      <s.Icon size={icon} strokeWidth={2.25} aria-hidden />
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
    <span title={`${id}: ${name}`} className={`chip ${className}`}>
      <span className="font-semibold text-ink">{id}</span>
      {withName && <span>{name}</span>}
    </span>
  )
}

export function AgentBadge({ id, size = 32 }) {
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-[9px] border border-line-strong bg-surface-2 font-semibold"
      style={{ width: size, height: size, fontSize: size * 0.48 }}
      aria-label={`Agent ${id}`}
    >
      {id}
    </span>
  )
}
