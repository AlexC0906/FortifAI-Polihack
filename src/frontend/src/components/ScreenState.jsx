import { CircleAlert } from 'lucide-react'
import { COPY } from '../copy.js'

// Grey skeleton blocks while loading (alex-frontend.md §3).
export function Skeleton({ rows = 4, className = '' }) {
  return (
    <div className={`space-y-4 ${className}`} aria-busy="true" aria-label={COPY.states.loading}>
      <div className="skeleton h-12 w-1/3" />
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="skeleton h-20 w-full" />
      ))}
    </div>
  )
}

// Shown above the screen when a poll failed but older data is still on screen,
// or instead of the screen when there is nothing to show.
export function ErrorBanner({ error, hasData, onRetry }) {
  if (!error) return null
  return (
    <div
      role="alert"
      className="mb-4 flex items-center gap-3 rounded-[4px] border border-danger bg-danger-soft px-4 py-3 text-[16px]"
    >
      <CircleAlert size={20} strokeWidth={1.75} className="shrink-0 text-danger" aria-hidden />
      <span className="flex-1">
        {hasData ? COPY.states.unreachable : COPY.states.unreachableNoData}
        <span className="mono ml-2 text-muted">{String(error.message ?? error)}</span>
      </span>
      {onRetry && (
        <button type="button" className="btn btn-quiet" onClick={onRetry}>
          {COPY.states.retry}
        </button>
      )}
    </div>
  )
}

export function Empty({ children, action }) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-[4px] border border-dashed border-line-strong px-8 py-12 text-[20px] text-muted">
      <p>{children}</p>
      {action}
    </div>
  )
}
