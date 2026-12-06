import { Link, NavLink } from 'react-router-dom'
import { ChevronRight, ShieldCheck, ShieldX, Activity } from 'lucide-react'
import { COPY } from '../copy.js'

// One page template for the whole console: title, one sentence that answers
// the page's question, one primary action, optional tabs. Then cards on a 12-column grid.
export function PageHeader({ title, lead, actions, tabs }) {
  return (
    <div className="mb-6">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 md:flex-nowrap">
        <div className="min-w-0 flex-1">
          <h1 className="heading text-[34px] sm:text-[40px]">{title}</h1>
          {lead && <div className="mt-2 max-w-[70ch] text-[17px] leading-snug text-muted">{lead}</div>}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-3">{actions}</div>}
      </div>
      {tabs && <Tabs items={tabs} />}
    </div>
  )
}

export function Tabs({ items }) {
  return (
    <nav className="no-print mt-6 flex gap-6 border-b border-line" aria-label="Views">
      {items.map((t) => (
        <NavLink
          key={t.to}
          to={t.to}
          end={t.end}
          className={({ isActive }) =>
            `-mb-px border-b-2 pb-3 pt-1 text-[16px] ${
              isActive ? 'border-brand font-semibold text-ink' : 'border-transparent text-muted hover:text-ink'
            }`
          }
        >
          {t.label}
        </NavLink>
      ))}
    </nav>
  )
}

// A card. Title + optional one-line description inside, actions on the right.
export function Panel({ title, desc, meta, actions, children, className = '', bodyClass = 'panel-body', as: Tag = 'section', ...rest }) {
  return (
    <Tag className={`panel flex flex-col ${className}`} {...rest}>
      {(title || meta || actions) && (
        <div className="panel-head">
          <div className="min-w-0">
            <h2 className="text-[17px] font-semibold leading-tight">{title}</h2>
            {desc && <p className="mt-1 text-[15px] leading-snug text-muted">{desc}</p>}
          </div>
          {(meta || actions) && (
            <div className="hidden min-w-0 shrink-0 items-center gap-3 text-right text-[15px] text-muted sm:flex">
              {meta}
              {actions}
            </div>
          )}
        </div>
      )}
      <div className={`flex-1 ${bodyClass}`}>{children}</div>
    </Tag>
  )
}

// Labelled values instead of "a · b · c" strings: the label says what the number is.
export function Facts({ items, className = '' }) {
  const list = items.filter((f) => f && f.value != null && f.value !== '')
  return (
    <dl className={`flex flex-wrap gap-x-8 gap-y-3 ${className}`}>
      {list.map((f) => (
        <div key={f.label} className="min-w-0">
          <dt className="text-[14px] text-muted">{f.label}</dt>
          <dd className={`mt-0.5 text-[16px] font-semibold ${f.mono ? 'mono' : ''}`}>{f.value}</dd>
        </div>
      ))}
    </dl>
  )
}

const HERO = {
  danger: { Icon: ShieldX, ring: 'border-danger text-danger', bar: 'bg-danger' },
  success: { Icon: ShieldCheck, ring: 'border-success text-success', bar: 'bg-success' },
  neutral: { Icon: Activity, ring: 'border-line-strong text-muted', bar: 'bg-line-strong' },
}

// The answer to the page's question, first and largest (overview before detail).
export function StatusHero({ tone = 'neutral', title, body, facts, action }) {
  const h = HERO[tone]
  return (
    <section className="panel relative mb-6 overflow-hidden" aria-live="polite">
      <span className={`absolute inset-y-0 left-0 w-1 ${h.bar}`} aria-hidden />
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4 px-6 py-5 sm:px-7">
        <span className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 ${h.ring}`} aria-hidden>
          <h.Icon size={32} strokeWidth={1.75} />
        </span>
        <div className="min-w-[240px] flex-1">
          <h2 className="heading text-[24px] sm:text-[28px]">{title}</h2>
          {body && <p className="mt-1 text-[16px] leading-snug text-muted">{body}</p>}
        </div>
        {action && <div className="flex shrink-0 items-center gap-3">{action}</div>}
      </div>
      {facts && (
        <div className="border-t border-line px-6 py-4 sm:px-7">
          <Facts items={facts} />
        </div>
      )}
    </section>
  )
}

// Instrument readout: label, big mono value, one context line. Always in a row of equal tiles.
export function Readout({ label, value, sub, tone = '', extra, badge, className = '' }) {
  return (
    <div className={`panel flex h-full flex-col justify-between gap-3 px-6 py-5 ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="text-[15px] text-muted">{label}</div>
        {badge}
      </div>
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <div className={`mono text-[40px] font-semibold leading-none ${tone}`}>{value}</div>
          <div className="mt-2 min-h-[20px] text-[14px] text-muted">{sub}</div>
        </div>
        {extra && <div className="hidden shrink-0 xl:block">{extra}</div>}
      </div>
    </div>
  )
}

export function KpiRow({ children }) {
  return <div className="mb-6 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">{children}</div>
}

// The path of one reported email (D-021): where it is now and how it ended.
// at: the current stage; guard / outcome: { label, tone } once known. The last stage links to the report.
const FLOW = ['reported', 'agent', 'guard', 'outcome', 'report']
const FLOW_TONE = {
  danger: 'border-danger bg-danger-soft text-danger',
  success: 'border-success bg-surface text-success',
  human: 'border-human text-human',
}

export function FlowLine({ at, reported, guard, outcome }) {
  const F = COPY.flow
  const now = FLOW.indexOf(at)
  return (
    <nav aria-label={F.label} className="mb-6 -mt-2">
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-2 text-[15px]">
        {FLOW.map((id, i) => {
          const custom = { reported, guard, outcome }[id] ?? null
          const label = custom?.label ?? F[id]
          const state = i < now ? 'done' : i === now ? 'current' : 'todo'
          const look =
            custom?.tone && state !== 'todo'
              ? `${FLOW_TONE[custom.tone]} font-semibold`
              : state === 'current'
                ? 'border-brand text-ink font-semibold'
                : state === 'done'
                  ? 'border-line-strong text-ink'
                  : 'border-line text-muted'
          const pill = `inline-flex h-9 items-center rounded-[8px] border px-3 ${look}`
          return (
            <li key={id} className="flex items-center gap-1.5" aria-current={state === 'current' ? 'step' : undefined}>
              {i > 0 && <ChevronRight size={16} className="shrink-0 text-muted" aria-hidden />}
              {id === 'report' ? (
                <Link to="/report/latest" className={`${pill} hover:border-line-strong hover:text-ink`}>
                  {label}
                  <span className="mono ml-2 text-[12px] text-muted">6</span>
                </Link>
              ) : (
                <span className={pill}>{label}</span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
