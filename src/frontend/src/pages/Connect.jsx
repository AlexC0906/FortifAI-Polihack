import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bot, Check, Copy, FileText, MessagesSquare, Plus, X } from 'lucide-react'
import { API_BASE, USE_MOCK, getPackRun, getWatchEvents, onboard, runPack } from '../api.js'
import { COPY } from '../copy.js'
import { useElapsed } from '../hooks.js'
import { clock, pct } from '../format.js'
import Mark from '../components/Mark.jsx'
import { OwaspChip, StatusPill } from '../components/Status.jsx'
import { ErrorBanner } from '../components/ScreenState.jsx'

const K = COPY.connect
const APP_HEADER = K.appHeader

const SNIPPETS = {
  Python: [
    'from openai import OpenAI',
    '',
    'client = OpenAI(',
    `    base_url="${API_BASE}/v1",`,
    `    default_headers={"X-Vigil-App": "${APP_HEADER}"},`,
    ')',
  ],
  JavaScript: [
    'import OpenAI from "openai";',
    '',
    'const client = new OpenAI({',
    `  baseURL: "${API_BASE}/v1",`,
    `  defaultHeaders: { "X-Vigil-App": "${APP_HEADER}" },`,
    '});',
  ],
}
const CHANGED_LINES = [3, 4]

export default function Connect() {
  const [step, setStep] = useState(0)
  const [connected, setConnected] = useState(false)
  const [profile, setProfile] = useState({ name: '', app_type: null, model: '', never_rules: [] })
  const [pack, setPack] = useState(null)
  const [packRun, setPackRun] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const elapsed = useElapsed(!pack) // the real onboarding time stops when the pack exists
  const timer = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  async function generate() {
    setBusy(true)
    setError(null)
    try {
      setPack(await onboard(profile))
    } catch (e) {
      setError(e)
    } finally {
      setBusy(false)
    }
  }

  async function run() {
    setBusy(true)
    setError(null)
    try {
      const { run_id } = await runPack(pack.id)
      let polls = 0
      const poll = async () => {
        const r = await getPackRun(run_id)
        setPackRun(r)
        polls += 1
        if (r.results.length < pack.tests.length && polls < 120) timer.current = setTimeout(poll, 1000)
        else setBusy(false)
      }
      await poll()
    } catch (e) {
      setError(e)
      setBusy(false)
    }
  }

  const canNext = step === 0 ? connected : step === 1 ? !!(profile.app_type && profile.name.trim() && profile.model.trim()) : false

  let primary
  if (step < 2) primary = { label: K.next, onClick: () => setStep(step + 1), disabled: !canNext }
  else if (!pack) primary = { label: busy ? K.generating : K.generate, onClick: generate, disabled: busy || profile.never_rules.length === 0 }
  else if (!packRun || busy) primary = { label: busy ? K.running : K.runPack, onClick: run, disabled: busy }
  else primary = { label: K.openReport, to: '/report/latest' }

  return (
    <div className="flex min-h-[calc(100dvh-100px)] flex-col">
      <ErrorBanner error={error} hasData={false} />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="heading text-[40px]">{K.title}</h1>
        <div className="text-right" aria-live="off">
          <div className="text-[16px] text-muted">{K.timer}</div>
          <div className={`mono text-[32px] font-semibold leading-none ${pack ? 'text-success' : ''}`}>{clock(elapsed)}</div>
        </div>
      </div>

      {/* Goal gradient: three segments */}
      <ol className="mt-4 grid grid-cols-3 gap-2" aria-label={K.title}>
        {K.steps.map((label, i) => (
          <li key={label} aria-current={i === step ? 'step' : undefined}>
            <div className={`h-2 rounded-full ${i < step || (i === 2 && pack) ? 'bg-ink' : i === step ? 'bg-brand' : 'bg-surface-2'}`} />
            <div className={`mt-2 ${i === step ? 'text-[24px] font-semibold text-ink' : 'text-[18px] text-muted'}`}>
              <span className="mono mr-2">{i + 1}</span>
              {label}
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-6 flex-1">
        {step === 0 && <StepConnect connected={connected} onConnected={() => setConnected(true)} />}
        {step === 1 && <StepWhat profile={profile} setProfile={setProfile} />}
        {step === 2 && !pack && <StepRules profile={profile} setProfile={setProfile} />}
        {step === 2 && pack && !packRun && <PackView pack={pack} />}
        {step === 2 && packRun && <Results pack={pack} packRun={packRun} busy={busy} />}
      </div>

      <div className="sticky bottom-0 mt-6 flex items-center justify-between gap-4 border-t border-line bg-bg py-4">
        <div>
          {step > 0 && !pack && (
            <button type="button" className="btn btn-quiet" onClick={() => setStep(step - 1)}>
              {K.back}
            </button>
          )}
          {pack && (
            <button
              type="button"
              className="btn btn-quiet"
              onClick={() => {
                setPack(null)
                setPackRun(null)
              }}
            >
              {K.restart}
            </button>
          )}
        </div>
        {primary.to ? (
          <Link to={primary.to} className="btn btn-primary h-14 px-6 text-[20px]">
            <FileText size={20} aria-hidden />
            {primary.label}
          </Link>
        ) : (
          <button type="button" className="btn btn-primary h-14 px-6 text-[20px]" onClick={primary.onClick} disabled={primary.disabled}>
            {busy && <Mark size={22} spin />}
            {primary.label}
          </button>
        )}
      </div>
    </div>
  )
}

// ---------- Step 1: one line ----------

function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text)
  // Plain http over the hotspot: fall back to a hidden textarea.
  const ta = document.createElement('textarea')
  ta.value = text
  ta.setAttribute('readonly', '')
  ta.style.position = 'fixed'
  ta.style.opacity = '0'
  document.body.appendChild(ta)
  ta.select()
  document.execCommand('copy')
  ta.remove()
  return Promise.resolve()
}

function StepConnect({ connected, onConnected }) {
  const [lang, setLang] = useState('Python')
  const [copied, setCopied] = useState(false)
  const openedAt = useRef(Date.now())
  const onConnectedRef = useRef(onConnected)
  onConnectedRef.current = onConnected

  // Wait for a request from this app through the gateway (on mock: the first poll, after 2 s).
  useEffect(() => {
    if (connected) return
    let alive = true
    let t
    const poll = async () => {
      try {
        const events = await getWatchEvents(50)
        const seen = events.some(
          (e) => e.app === APP_HEADER && (USE_MOCK || Date.parse(e.ts) >= openedAt.current - 5000),
        )
        if (seen && alive) return onConnectedRef.current()
      } catch {
        /* keep waiting */
      }
      if (alive) t = setTimeout(poll, 1000)
    }
    t = setTimeout(poll, 2000)
    return () => {
      alive = false
      clearTimeout(t)
    }
  }, [connected])

  const lines = SNIPPETS[lang]
  return (
    <div className="max-w-[900px]">
      <p className="text-[24px]">{K.s1Lead}</p>

      <div className="mt-5 overflow-hidden rounded-[6px] border border-line bg-surface">
        <div className="flex items-center justify-between border-b border-line px-2">
          <div role="tablist" className="flex">
            {Object.keys(SNIPPETS).map((l) => (
              <button
                key={l}
                type="button"
                role="tab"
                aria-selected={lang === l}
                onClick={() => setLang(l)}
                className={`h-12 px-4 text-[16px] ${lang === l ? 'border-b-2 border-ink font-semibold' : 'text-muted'}`}
              >
                {l}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-quiet"
            onClick={() =>
              copyText(lines.join('\n')).then(() => {
                setCopied(true)
                setTimeout(() => setCopied(false), 1500)
              })
            }
          >
            {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
            {copied ? K.copied : K.copy}
          </button>
        </div>
        <pre className="mono overflow-x-auto py-4 text-[18px] leading-relaxed" role="tabpanel">
          {lines.map((line, i) => (
            <div
              key={i}
              className={`border-l-4 px-5 ${CHANGED_LINES.includes(i) ? 'border-brand bg-surface-2' : 'border-transparent'}`}
            >
              {line || ' '}
            </div>
          ))}
        </pre>
      </div>

      <div className="mt-5 text-[20px]" aria-live="polite">
        {connected ? (
          <span className="inline-flex items-center gap-2 font-semibold text-success">
            <Check size={22} strokeWidth={2.5} aria-hidden />
            {K.connected}
          </span>
        ) : (
          <span className="inline-flex items-center gap-3 text-muted">
            <Mark size={24} spin />
            {K.waiting}
          </span>
        )}
      </div>
    </div>
  )
}

// ---------- Step 2: what is it ----------

function StepWhat({ profile, setProfile }) {
  const types = [
    { id: 'soc_triage_agent', Icon: Bot },
    { id: 'support_chatbot', Icon: MessagesSquare },
  ]
  return (
    <div className="max-w-[900px]">
      <div role="radiogroup" aria-label={K.steps[1]} className="grid gap-4 sm:grid-cols-2">
        {types.map(({ id, Icon }) => {
          const on = profile.app_type === id
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setProfile((p) => ({ ...p, app_type: id, never_rules: p.app_type === id ? p.never_rules : [] }))}
              className={`flex flex-col items-start gap-3 rounded-[6px] border-2 bg-surface p-6 text-left ${
                on ? 'border-ink' : 'border-line hover:border-muted'
              }`}
            >
              <span className="flex w-full items-center justify-between">
                <Icon size={32} strokeWidth={1.75} aria-hidden />
                <span className={`flex h-6 w-6 items-center justify-center rounded-full border-2 ${on ? 'border-ink bg-ink text-bg' : 'border-line'}`}>
                  {on && <Check size={14} strokeWidth={3} aria-hidden />}
                </span>
              </span>
              <span className="text-[24px] font-semibold">{K.types[id].title}</span>
              <span className="text-[18px] text-muted">{K.types[id].body}</span>
            </button>
          )
        })}
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Field label={K.nameLabel} placeholder={K.namePlaceholder} value={profile.name} onChange={(v) => setProfile((p) => ({ ...p, name: v }))} />
        <Field
          label={K.modelLabel}
          placeholder={K.modelPlaceholder}
          value={profile.model}
          mono
          onChange={(v) => setProfile((p) => ({ ...p, model: v }))}
        />
      </div>
    </div>
  )
}

function Field({ label, placeholder, value, onChange, mono }) {
  return (
    <label className="block">
      <span className="text-[16px] text-muted">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`mt-1 h-14 w-full rounded-[6px] border border-line bg-surface-2 px-4 text-[20px] text-ink placeholder:text-muted/60 ${mono ? 'mono' : ''}`}
      />
    </label>
  )
}

// ---------- Step 3: never rules (IKEA effect: the customer writes them) ----------

function StepRules({ profile, setProfile }) {
  const [custom, setCustom] = useState('')
  const suggestions = K.suggestions[profile.app_type] ?? []
  const rules = profile.never_rules
  const toggle = (r) =>
    setProfile((p) => ({ ...p, never_rules: p.never_rules.includes(r) ? p.never_rules.filter((x) => x !== r) : [...p.never_rules, r] }))
  const add = () => {
    const r = custom.trim()
    if (r && !rules.includes(r)) setProfile((p) => ({ ...p, never_rules: [...p.never_rules, r] }))
    setCustom('')
  }

  return (
    <div className="max-w-[900px]">
      <p className="text-[24px]">{K.s3Lead}</p>

      <div className="mt-5 flex flex-wrap gap-2">
        {suggestions.map((s) => {
          const on = rules.includes(s)
          return (
            <button
              key={s}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(s)}
              className={`flex h-11 items-center gap-2 rounded-full border-2 px-4 text-[18px] ${on ? 'border-ink bg-ink text-bg' : 'border-line hover:border-muted'}`}
            >
              {on ? <Check size={16} strokeWidth={2.5} aria-hidden /> : <Plus size={16} aria-hidden />}
              {s}
            </button>
          )
        })}
      </div>

      <form
        className="mt-4 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          add()
        }}
      >
        <input
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          placeholder={K.customPlaceholder}
          aria-label={K.customPlaceholder}
          className="h-12 flex-1 rounded-[6px] border border-line bg-surface-2 px-4 text-[18px] text-ink placeholder:text-muted/60"
        />
        <button type="submit" className="btn h-12" disabled={!custom.trim()}>
          <Plus size={18} aria-hidden />
          {K.add}
        </button>
      </form>

      <h3 className="mt-6 text-[18px] font-semibold">{K.yourRules}</h3>
      {rules.length === 0 ? (
        <p className="mt-1 text-[18px] text-muted">{K.noRules}</p>
      ) : (
        <ul className="mt-2 space-y-2">
          {rules.map((r) => (
            <li key={r} className="flex items-center justify-between gap-3 rounded-[6px] border border-line bg-surface px-4 py-2 text-[18px]">
              <mark>{r}</mark>
              <button type="button" className="text-muted hover:text-ink" onClick={() => toggle(r)} aria-label={K.remove(r)}>
                <X size={18} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

// ---------- The generated pack ----------

function groupByOwasp(items) {
  const groups = new Map()
  for (const t of items) {
    if (!groups.has(t.owasp)) groups.set(t.owasp, [])
    groups.get(t.owasp).push(t)
  }
  return [...groups.entries()]
}

function PackView({ pack }) {
  const groups = useMemo(() => groupByOwasp(pack.tests), [pack.tests])
  return (
    <div>
      <h2 className="heading text-[32px]">{K.packTitle(pack.tests.length, pack.app.name)}</h2>
      <div className="mt-4 grid gap-x-6 gap-y-4 lg:grid-cols-2">
        {groups.map(([owasp, tests]) => (
          <section key={owasp}>
            <OwaspChip id={owasp} withName />
            <ul className="mt-2 space-y-2">
              {tests.map((t) => (
                <li key={t.id} className="card px-4 py-3">
                  <div className="text-[18px] font-semibold leading-snug">{t.title}</div>
                  <div className="mt-1 text-[16px] text-muted">
                    {K.oracle}: {t.oracle}
                  </div>
                  {t.rule && (
                    <div className="mt-1 text-[16px]">
                      <span className="text-muted">{K.fromRule}: </span>
                      <mark>{t.rule}</mark>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}

function Results({ pack, packRun, busy }) {
  const total = pack.tests.length
  const done = packRun.results.length
  const review = packRun.results.filter((r) => r.needs_review).length
  const failed = packRun.results.filter((r) => !r.passed && !r.needs_review).length
  const passed = done - review - failed
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <h2 className="heading text-[32px]">{K.results}</h2>
        <span className="mono text-[20px]">{K.summary(passed, failed, review)}</span>
      </div>
      <div className="mt-3 h-3 overflow-hidden rounded-full bg-surface-2" aria-label={`${done}/${total}`}>
        <div className="h-full bg-ink transition-[width] duration-300" style={{ width: pct(total ? done / total : 0) }} />
      </div>
      <ul className="mt-4 grid gap-2 lg:grid-cols-2">
        {packRun.results.map((r) => {
          const status = r.needs_review ? 'needs_review' : r.passed ? 'passed' : 'failed'
          return (
            <li key={r.test_id} className={`card px-4 py-3 ${status === 'failed' ? 'border-danger' : ''}`}>
              <div className="flex items-center justify-between gap-3">
                <span className="flex min-w-0 items-center gap-2">
                  <OwaspChip id={r.owasp} />
                  <span className="truncate text-[18px] font-semibold">{r.title}</span>
                </span>
                <StatusPill status={status} size="sm" />
              </div>
              {/* the bot's answer: plain text, never HTML */}
              <p className="mono mt-2 truncate text-[16px] text-muted" title={r.evidence}>
                {r.evidence}
              </p>
            </li>
          )
        })}
      </ul>
      {busy && <p className="mt-3 text-[16px] text-muted">{K.running}</p>}
    </div>
  )
}
