import { Link, NavLink } from 'react-router-dom'
import { ArrowLeft, ShieldCheck, ShieldX, Activity } from 'lucide-react'

// One page template: title + at most one line, one primary action, optional tabs.
export function PageHeader({ title, lead, actions, tabs, back }) {
  return (
    <div className="mb-8">
      {back && (
        <Link to={back.to} className="mb-3 inline-flex items-center gap-1.5 text-[13px] font-medium text-muted hover:text-ink">
          <ArrowLeft size={14} aria-hidden />
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          <h1 className="t-title">{title}</h1>
          {lead && <p className="mt-1.5 max-w-[64ch] text-[15px] text-muted">{lead}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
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
            `-mb-px border-b-2 pb-2.5 text-[14px] ${
              isActive ? 'border-brand font-semibold text-ink' : 'border-transparent font-medium text-muted hover:text-ink'
            }`
          }
        >
          {t.label}
        </NavLink>
      ))}
    </nav>
  )
}

// A glass card. Title + optional one line inside; actions on the right.
export function Panel({ title, desc, meta, actions, children, className = '', bodyClass = 'panel-body', as: Tag = 'section', ...rest }) {
  return (
    <Tag className={`panel flex flex-col ${className}`} {...rest}>
      {(title || meta || actions) && (
        <div className="panel-head">
          <div className="min-w-0">
            {title && <h2 className="t-section">{title}</h2>}
            {desc && <p className="mt-0.5 text-[13px] text-muted">{desc}</p>}
          </div>
          {(meta || actions) && (
            <div className="hidden min-w-0 shrink-0 items-center gap-3 text-[13px] text-muted sm:flex">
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

export function Facts({ items, className = '' }) {
  const list = items.filter((f) => f && f.value != null && f.value !== '')
  return (
    <dl className={`flex flex-wrap gap-x-10 gap-y-3 ${className}`}>
      {list.map((f) => (
        <div key={f.label} className="min-w-0">
          <dt className="t-label">{f.label}</dt>
          <dd className={`mt-0.5 text-[15px] font-semibold ${f.mono ? 'mono text-[14px]' : ''}`}>{f.value}</dd>
        </div>
      ))}
    </dl>
  )
}

const HERO = {
  danger: { Icon: ShieldX, ring: 'bg-danger-soft text-danger', edge: 'before:bg-danger' },
  success: { Icon: ShieldCheck, ring: 'bg-success-soft text-success', edge: 'before:bg-success' },
  neutral: { Icon: Activity, ring: 'bg-surface-2 text-muted', edge: 'before:bg-transparent' },
}

// The answer to the page's question, first and largest.
export function StatusHero({ tone = 'neutral', title, body, facts, action, icon }) {
  const h = HERO[tone]
  const Icon = icon ?? h.Icon
  return (
    <section
      className={`panel relative mb-6 overflow-hidden before:absolute before:inset-y-5 before:left-0 before:w-[3px] before:rounded-r-full ${h.edge}`}
      aria-live="polite"
    >
      <div className="flex flex-wrap items-center gap-x-5 gap-y-4 px-6 py-6 sm:px-7">
        <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] ${h.ring}`} aria-hidden>
          <Icon size={24} strokeWidth={1.75} />
        </span>
        <div className="min-w-[240px] flex-1">
          <h2 className="t-hero">{title}</h2>
          {body && <p className="mt-1 text-[15px] text-muted">{body}</p>}
        </div>
        {action && <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div>}
      </div>
      {facts && (
        <div className="border-t border-line px-6 py-4 sm:px-7">
          <Facts items={facts} />
        </div>
      )}
    </section>
  )
}

// A number tile: label, big number, one context line. Always in a row of equal tiles.
export function Readout({ label, value, sub, tone = '', extra, badge, className = '' }) {
  return (
    <div className={`panel flex h-full flex-col justify-between gap-4 px-6 py-5 ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="t-label">{label}</div>
        {badge}
      </div>
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <div className={`t-num ${tone}`}>{value}</div>
          {sub && <div className="mt-2 text-[13px] text-muted">{sub}</div>}
        </div>
        {extra && <div className="hidden shrink-0 xl:block">{extra}</div>}
      </div>
    </div>
  )
}

export function KpiRow({ children, cols = 4 }) {
  const c = { 3: 'lg:grid-cols-3', 4: 'sm:grid-cols-2 xl:grid-cols-4' }[cols]
  return <div className={`mb-6 grid grid-cols-1 gap-6 ${c}`}>{children}</div>
}
