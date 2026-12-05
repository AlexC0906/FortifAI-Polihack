import { NavLink } from 'react-router-dom'

// One page template for the whole console: title, one sentence that answers
// the page's question, one primary action, optional tabs. Then panels.
export function PageHeader({ title, lead, meta, actions, tabs }) {
  return (
    <div className="mb-6">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h1 className="heading text-[32px]">{title}</h1>
          {lead && <div className="mt-1.5 text-[20px] leading-snug">{lead}</div>}
          {meta && <div className="mono mt-1.5 text-[14px] text-muted">{meta}</div>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
      </div>
      {tabs && <Tabs items={tabs} />}
    </div>
  )
}

export function Tabs({ items }) {
  return (
    <nav className="no-print mt-5 flex gap-1 border-b border-line" aria-label="Views">
      {items.map((t) => (
        <NavLink
          key={t.to}
          to={t.to}
          end={t.end}
          className={({ isActive }) =>
            `-mb-px border-b-2 px-4 pb-2.5 pt-1 text-[17px] ${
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

export function Panel({ title, meta, actions, children, className = '', bodyClass = 'panel-body', as: Tag = 'section', ...rest }) {
  return (
    <Tag className={`panel ${className}`} {...rest}>
      {(title || meta || actions) && (
        <div className="panel-head">
          <h2 className="text-[17px] font-semibold">{title}</h2>
          <div className="hidden min-w-0 items-center gap-3 text-right text-[15px] text-muted sm:flex">
            {meta}
            {actions}
          </div>
        </div>
      )}
      <div className={bodyClass}>{children}</div>
    </Tag>
  )
}

// Instrument readout: label, big mono value, optional context line.
export function Readout({ label, value, sub, tone = '', extra, className = '' }) {
  return (
    <div className={`panel flex justify-between gap-3 px-5 py-4 ${className}`}>
      <div className="flex min-w-0 flex-col">
        <div className="text-[15px] text-muted">{label}</div>
        <div className={`mono mt-2 text-[40px] font-semibold leading-none ${tone}`}>{value}</div>
        <div className="mt-2 min-h-[21px] text-[15px] text-muted">{sub}</div>
      </div>
      {extra && <div className="hidden self-center xl:block">{extra}</div>}
    </div>
  )
}
