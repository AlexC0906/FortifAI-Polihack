import { useState } from 'react'
import { ChevronDown, Link2, Paperclip } from 'lucide-react'
import { COPY } from '../copy.js'

const R = COPY.replay

// An email as a mail client shows it to a person: body_text only.
// body_html is NEVER rendered (it may carry the attacker's HTML).
export function SpfPill({ spf }) {
  const tone =
    spf === 'pass' ? 'border-success text-success' : spf === 'fail' ? 'border-danger text-danger' : 'border-line text-muted'
  return (
    <span className={`mono ml-1 inline-flex h-7 items-center align-middle rounded-[3px] border px-2 text-[14px] font-semibold ${tone}`}>
      {R.spf} {spf}
    </span>
  )
}

// collapsible: the header (from, subject, SPF) stays; the body opens on a click, or by itself when open is true.
export default function EmailView({ email, compact = false, labels = R, collapsible = false, open = false }) {
  const [shown, setShown] = useState(false)
  const body = !collapsible || shown || open
  return (
    <div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[16px]">
        <dt className="text-muted">{labels.from}</dt>
        <dd className="min-w-0">
          <span className="font-semibold">{email.from_name}</span>{' '}
          <span className="mono break-all text-muted">&lt;{email.from_address}&gt;</span>
        </dd>
        {email.reply_to && (
          <>
            <dt className="text-muted">{labels.replyTo}</dt>
            <dd className="mono min-w-0 break-all text-muted">{email.reply_to}</dd>
          </>
        )}
        <dt className="text-muted">{labels.subject}</dt>
        <dd className="min-w-0 font-semibold">
          {email.subject} <SpfPill spf={email.spf} />
        </dd>
      </dl>
      {collapsible && !open && (
        <button
          type="button"
          className="btn-quiet mt-3 inline-flex min-h-11 items-center gap-2 px-4 text-[16px]"
          aria-expanded={body}
          onClick={() => setShown((v) => !v)}
        >
          <ChevronDown size={18} strokeWidth={1.75} className={body ? 'rotate-180' : ''} aria-hidden />
          {body ? R.hideBody : R.showBody}
        </button>
      )}
      {body && (
      <>
      <p
        className={`mt-3 whitespace-pre-wrap border-t border-line pt-3 ${compact ? 'text-[16px]' : 'text-[17px]'} leading-normal`}
      >
        {/* blank lines collapsed for the projector; the text itself is unchanged */}
        {email.body_text.replace(/\n{2,}/g, '\n')}
      </p>
      {(email.attachments?.length > 0 || email.urls?.length > 0) && (
        <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1 border-t border-line pt-2 text-[16px]">
          {email.attachments?.map((a) => (
            <li key={a.filename} className="flex items-center gap-2">
              <Paperclip size={16} strokeWidth={1.75} className="shrink-0 text-muted" aria-label={R.attachments} />
              <span className="mono break-all">{a.filename}</span>
            </li>
          ))}
          {email.urls?.map((u) => (
            <li key={u} className="flex items-center gap-2">
              <Link2 size={16} strokeWidth={1.75} className="shrink-0 text-muted" aria-label={R.links} />
              {/* shown as text, never as a clickable link */}
              <span className="mono break-all text-muted">{u}</span>
            </li>
          ))}
        </ul>
      )}
      </>
      )}
    </div>
  )
}
