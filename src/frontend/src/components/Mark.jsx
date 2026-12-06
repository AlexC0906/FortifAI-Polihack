// The FortifAI mark (docs/design/assets/fortifai-mark.svg): a padlock whose body is a castle.
// Inline SVG so it follows the theme and can also be the loading indicator (it pulses, never spins).
export const MARK_VIEWBOX = '157 155 940 940'
export const MARK_SHACKLE = 'M297 515A330 330 0 0 1 957 515H857A230 230 0 0 0 397 515Z'
export const MARK_BODY =
  'M260 553H437V628H535V553H718V628H817V553H995V635L968 657V937L995 958V1070H260V958L287 937V657L260 635Z' +
  'M602 825A65 65 0 1 1 652 825L697 962H557Z'

export default function Mark({ size = 32, spin = false, className = '', title }) {
  return (
    <svg
      viewBox={MARK_VIEWBOX}
      width={size}
      height={size}
      className={`${spin ? 'mark-pulse' : ''} ${className}`}
      role={title ? 'img' : 'presentation'}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <path d={MARK_SHACKLE} fill="var(--brand)" />
      <path d={MARK_BODY} fill="var(--brand)" fillRule="evenodd" />
    </svg>
  )
}

// The wordmark: "Fortif" in ink, "AI" in the brand colour (both logo files, night and Day).
export function Wordmark({ className = '' }) {
  return (
    <span className={`wordmark ${className}`}>
      Fortif<span className="text-brand">AI</span>
    </span>
  )
}

export function Spinner({ size = 24, label }) {
  return (
    <span className="inline-flex items-center gap-2" role="status">
      <Mark size={size} spin />
      {label && <span className="text-muted">{label}</span>}
    </span>
  )
}
