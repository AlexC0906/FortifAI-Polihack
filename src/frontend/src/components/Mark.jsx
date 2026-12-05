// The crash-test target (docs/design/assets/vigil-mark.svg) as inline SVG,
// so it can also be the loading spinner.
export default function Mark({ size = 32, spin = false, className = '', title }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      className={`${spin ? 'spin' : ''} ${className}`}
      role={title ? 'img' : 'presentation'}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <circle cx="16" cy="16" r="15" fill="var(--mark-bg)" />
      <path d="M16 16 L16 3 A13 13 0 0 1 29 16 Z" fill="#FFD60A" />
      <path d="M16 16 L16 29 A13 13 0 0 1 3 16 Z" fill="#FFD60A" />
      <circle cx="16" cy="16" r="14" fill="none" stroke="#FFD60A" strokeWidth="2" />
    </svg>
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
