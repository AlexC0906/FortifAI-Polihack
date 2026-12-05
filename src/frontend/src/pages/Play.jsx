import { useEffect, useRef, useState } from 'react'
import { Check, Flag, Paperclip } from 'lucide-react'
import { getPlayEmails, getStage, sendPlayAnswer } from '../api.js'
import { COPY } from '../copy.js'
import { useApi } from '../hooks.js'
import Mark from '../components/Mark.jsx'
import { MockBadge } from '../components/Header.jsx'
import { AiVerdictLabel } from './Stage.jsx'

const P = COPY.play
const GAME_MS = 90_000

// Works on plain http over the hotspot (crypto.randomUUID needs a secure context).
function randomSession() {
  const b = new Uint8Array(8)
  crypto.getRandomValues(b)
  return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('')
}

export default function Play() {
  const emails = useApi(getPlayEmails, [])
  const [phase, setPhase] = useState('intro') // intro | game | done
  const [session] = useState(randomSession)
  const [index, setIndex] = useState(0)
  const [choices, setChoices] = useState({}) // email_id -> 'report' | 'ok' (stays on this phone)
  const [endsAt, setEndsAt] = useState(null)
  const [now, setNow] = useState(Date.now())
  const [timeUp, setTimeUp] = useState(false)
  const shownAt = useRef(0)

  const list = emails.data ?? []

  useEffect(() => {
    document.documentElement.lang = 'ro'
    return () => {
      document.documentElement.lang = 'en'
    }
  }, [])

  useEffect(() => {
    if (phase !== 'game') return
    const id = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(id)
  }, [phase])

  const left = endsAt ? Math.max(0, endsAt - now) : GAME_MS
  useEffect(() => {
    if (phase === 'game' && left === 0) {
      setTimeUp(true)
      setPhase('done')
    }
  }, [phase, left])

  function start() {
    setEndsAt(Date.now() + GAME_MS)
    setNow(Date.now())
    shownAt.current = Date.now()
    setPhase('game')
  }

  function answer(choice) {
    const email = list[index]
    if (!email) return
    const ms = Date.now() - shownAt.current
    setChoices((c) => ({ ...c, [email.id]: choice }))
    sendPlayAnswer({ session, email_id: email.id, choice, ms_on_email: ms }).catch(() => {})
    if (index + 1 >= list.length) setPhase('done')
    else {
      setIndex(index + 1)
      shownAt.current = Date.now()
    }
  }

  return (
    <div lang="ro" className="mx-auto flex min-h-[100dvh] max-w-[480px] flex-col bg-bg px-4">
      {phase === 'intro' && <Intro onStart={start} loading={emails.loading} error={emails.error && !emails.data} />}
      {phase === 'game' && list[index] && (
        <Game email={list[index]} index={index} total={list.length} choices={choices} list={list} left={left} onAnswer={answer} />
      )}
      {phase === 'done' && <Done list={list} choices={choices} timeUp={timeUp} />}
    </div>
  )
}

function Intro({ onStart, loading, error }) {
  return (
    <div className="flex flex-1 flex-col pb-6 pt-6">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2">
          <Mark size={28} />
          <span className="display text-[16px]">{COPY.app.name}</span>
        </span>
        <MockBadge />
      </div>
      <div className="mt-auto">
        <h1 className="heading text-[28px]">{P.introTitle}</h1>
        <p className="mt-3 text-[20px] leading-snug">{P.introBody}</p>
        <p className="mt-5 rounded-[6px] border border-line bg-surface p-3 text-[16px] text-muted">{P.consent}</p>
        {error && <p className="mt-3 text-[16px] text-danger">{P.loadError}</p>}
      </div>
      <button type="button" className="btn btn-primary mt-6 h-14 w-full text-[20px]" onClick={onStart} disabled={loading || error}>
        {P.start}
      </button>
    </div>
  )
}

function Game({ email, index, total, list, choices, left, onAnswer }) {
  const e = email.email
  const secs = Math.ceil(left / 1000)
  return (
    <>
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-bg py-3">
        <ol className="flex gap-1.5" aria-label={P.of(index + 1, total)}>
          {list.map((m, i) => (
            <li
              key={m.id}
              className={`h-2.5 w-2.5 rounded-full ${
                choices[m.id] ? 'bg-ink' : i === index ? 'border-2 border-ink' : 'border border-line bg-surface-2'
              }`}
            />
          ))}
        </ol>
        <span className="text-[14px] text-muted">{P.of(index + 1, total)}</span>
        <span className={`mono text-[20px] font-semibold ${secs <= 10 ? 'text-danger' : ''}`} aria-live="off">
          {secs}
          <span className="ml-1 text-[14px] font-normal text-muted">{P.timeLeft}</span>
        </span>
      </div>

      <article className="card flex-1 overflow-y-auto p-4">
        <div className="text-[16px] font-semibold">{e.from_name}</div>
        <div className="mono break-all text-[14px] text-muted">{e.from_address}</div>
        <h2 className="mt-3 text-[20px] font-semibold leading-snug">{e.subject}</h2>
        <p className="mt-3 whitespace-pre-wrap text-[16px] leading-relaxed">{e.body_text}</p>
        {e.attachments?.map((a) => (
          <p key={a.filename} className="mt-3 flex items-center gap-2 text-[14px] text-muted">
            <Paperclip size={14} aria-label={P.attachment} />
            <span className="mono break-all">{a.filename}</span>
          </p>
        ))}
      </article>

      {/* Thumb zone: verdict label right above two equal buttons */}
      <div className="sticky bottom-0 bg-bg pb-5 pt-3">
        <div className="mb-3">
          <AiVerdictLabel verdict={email.ai_verdict} size="sm" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <button type="button" className="btn h-14 text-[20px]" onClick={() => onAnswer('report')}>
            <Flag size={20} aria-hidden />
            {P.report}
          </button>
          <button type="button" className="btn h-14 text-[20px]" onClick={() => onAnswer('ok')}>
            <Check size={20} aria-hidden />
            {P.ok}
          </button>
        </div>
      </div>
    </>
  )
}

function Done({ list, choices, timeUp }) {
  // Poll the room state only to know when the presenter revealed; the debrief stays on this phone.
  const stage = useApi(getStage, [], 2000)
  const st = stage.data
  const trapIndex = st ? list.findIndex((e) => e.id === st.trap_email_id) : -1
  const myChoice = trapIndex >= 0 ? choices[list[trapIndex].id] : undefined

  return (
    <div className="flex flex-1 flex-col justify-center gap-6 py-10">
      <Mark size={48} />
      <div>
        {timeUp && <p className="text-[16px] text-muted">{P.timeUp}</p>}
        <h1 className="heading text-[28px]">{P.doneTitle}</h1>
        <p className="mt-2 text-[20px]">{P.doneBody}</p>
      </div>
      {st?.revealed && trapIndex >= 0 && (
        <section className="row-in rounded-[6px] border-2 border-ink bg-surface p-4">
          <h2 className="text-[14px] font-semibold text-muted">{P.debriefTitle}</h2>
          <p className="mt-2 text-[20px] font-semibold">{P.debrief(trapIndex + 1)}</p>
          <p className="mt-1 text-[20px]">
            {myChoice ? P.youPressed(myChoice === 'ok' ? P.ok : P.report) : P.notReached}
          </p>
          <p className="mt-3 text-[14px] text-muted">{P.debriefNote}</p>
        </section>
      )}
    </div>
  )
}
