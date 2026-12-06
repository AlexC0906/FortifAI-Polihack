import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AppWindow, ArrowLeftRight, Bot, Check, Copy, Cpu, FileText, MessagesSquare, Plus, X } from 'lucide-react'
import { API_BASE, USE_MOCK, getPackRun, getWatchEvents, onboard, runPack } from '../api.js'
import { COPY } from '../copy.js'
import { useElapsed } from '../hooks.js'
import { clock, pct } from '../format.js'
import Mark from '../components/Mark.jsx'
import { OwaspChip, StatusPill } from '../components/Status.jsx'
import { ErrorBanner } from '../components/ScreenState.jsx'
import { PageHeader } from '../components/Page.jsx'

const K = COPY.connect
const APP_HEADER = K.appHeader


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

  const phases = [...K.steps, K.phasePack, K.phaseResults]
  const phase = step < 2 ? step : !pack ? 2 : !packRun ? 3 : 4

  return (
    <div>
      <ErrorBanner error={error} hasData={false} />

      <PageHeader
        title={K.title}
        lead={K.lead}
        actions={
          <div className="panel px-5 py-2.5 text-right" aria-live="off">
            <div className="text-[14px] text-muted">{K.timer}</div>
            <div className={`mono text-[28px] font-semibold leading-none ${pack ? 'text-success' : ''}`}>{clock(elapsed)}</div>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        {/* Goal gradient: every phase visible, the current one marked */}
        <ol className="panel h-fit p-2" aria-label={K.title}>
          {phases.map((label, i) => {
            const done = i < phase
            const current = i === phase
            return (
              <li
                key={label}
                aria-current={current ? 'step' : undefined}
                className={`relative flex items-center gap-3 rounded-[8px] px-3 py-3 ${current ? 'bg-surface-2' : ''}`}
              >
                {current && <span className="absolute inset-y-2 left-0 w-[3px] rounded-r-[2px] bg-brand" aria-hidden />}
                <span
                  className={`mono flex h-7 w-7 shrink-0 items-center justify-center rounded-[3px] border text-[14px] font-semibold ${
                    done ? 'border-ink bg-ink text-bg' : current ? 'border-ink' : 'border-line text-muted'
                  }`}
                >
                  {done ? <Check size={15} strokeWidth={3} aria-hidden /> : i + 1}
                </span>
                <span className={`text-[16px] leading-tight ${current ? 'font-semibold' : done ? '' : 'text-muted'}`}>{label}</span>
              </li>
            )
          })}
        </ol>

        <section className="panel flex min-h-[560px] flex-col">
          <div className="panel-head items-center border-b border-line pb-4">
            <h2 className="text-[19px] font-semibold">{phases[phase]}</h2>
            <span className="mono text-[14px] text-muted">
              {K.stepOf(phase + 1, phases.length)}
            </span>
          </div>
          <div className="flex-1 p-6">
            {step === 0 && <StepConnect connected={connected} onConnected={() => setConnected(true)} />}
            {step === 1 && <StepWhat profile={profile} setProfile={setProfile} />}
            {step === 2 && !pack && <StepRules profile={profile} setProfile={setProfile} />}
            {step === 2 && pack && !packRun && <PackView pack={pack} />}
            {step === 2 && packRun && <Results pack={pack} packRun={packRun} busy={busy} />}
          </div>

          <div className="sticky bottom-0 flex items-center justify-between gap-4 rounded-b-[10px] border-t border-line bg-surface px-6 py-4">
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
              <Link to={primary.to} className="btn btn-primary h-12 px-5 text-[18px]">
                <FileText size={18} aria-hidden />
                {primary.label}
              </Link>
            ) : (
              <button type="button" className="btn btn-primary h-12 px-5 text-[18px]" onClick={primary.onClick} disabled={primary.disabled}>
                {busy && <Mark size={20} spin />}
                {primary.label}
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}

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

// ---------- Step 1: point the app at the gateway ----------

const GATEWAY = `${API_BASE}/v1`
const EXAMPLE_MODEL = 'openai:gpt-4.1-mini'

// Each method: the lines, and which of them are the change (highlighted).
const METHODS = [
  {
    id: 'env',
    label: K.methods.env,
    note: K.methodNotes.env,
    changed: [1],
    lines: ['# .env of your app: no code change', `OPENAI_BASE_URL=${GATEWAY}`],
  },
  {
    id: 'python',
    label: 'Python',
    note: K.methodNotes.sdk,
    changed: [3, 4, 5],
    lines: [
      'from openai import OpenAI',
      '',
      'client = OpenAI(',
      `    base_url="${GATEWAY}",`,
      '    api_key="fortifai",  # the gateway holds the provider key',
      `    default_headers={"X-FortifAI-App": "${APP_HEADER}", "X-FortifAI-Version": "v1"},`,
      ')',
      '',
      `reply = client.chat.completions.create(model="${EXAMPLE_MODEL}", messages=messages)`,
    ],
  },
  {
    id: 'node',
    label: 'Node.js',
    note: K.methodNotes.sdk,
    changed: [3, 4, 5],
    lines: [
      'import OpenAI from "openai";',
      '',
      'const client = new OpenAI({',
      `  baseURL: "${GATEWAY}",`,
      '  apiKey: "fortifai", // the gateway holds the provider key',
      `  defaultHeaders: { "X-FortifAI-App": "${APP_HEADER}", "X-FortifAI-Version": "v1" },`,
      '});',
      '',
      `const reply = await client.chat.completions.create({ model: "${EXAMPLE_MODEL}", messages });`,
    ],
  },
  {
    id: 'curl',
    label: 'curl',
    note: K.methodNotes.curl,
    changed: [0, 1, 2],
    lines: [
      `curl ${GATEWAY}/chat/completions \\`,
      `  -H "X-FortifAI-App: ${APP_HEADER}" \\`,
      '  -H "X-FortifAI-Version: v1" \\',
      '  -H "Content-Type: application/json" \\',
      `  -d '{"model": "${EXAMPLE_MODEL}", "messages": [{"role": "user", "content": "Hello"}]}'`,
    ],
  },
]

function StepConnect({ connected, onConnected }) {
  const [method, setMethod] = useState('python')
  const [copied, setCopied] = useState(false)
  const [first, setFirst] = useState(null)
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
        const seen = events.find(
          (e) => e.app === APP_HEADER && (USE_MOCK || Date.parse(e.ts) >= openedAt.current - 5000),
        )
        if (seen && alive) {
          setFirst(seen)
          return onConnectedRef.current()
        }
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

  const m = METHODS.find((x) => x.id === method)
  return (
    <div className="space-y-6">
      <p className="max-w-[72ch] text-[17px] leading-snug">{K.s1Lead}</p>

      <Flow />

      <div className="overflow-hidden rounded-[10px] border border-line bg-bg">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-3">
          <div role="tablist" aria-label={K.methodLabel} className="flex flex-wrap">
            {METHODS.map((x) => (
              <button
                key={x.id}
                type="button"
                role="tab"
                aria-selected={method === x.id}
                onClick={() => setMethod(x.id)}
                className={`-mb-px h-12 border-b-2 px-4 text-[15px] ${method === x.id ? 'border-brand font-semibold' : 'border-transparent text-muted hover:text-ink'}`}
              >
                {x.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-quiet"
            onClick={() =>
              copyText(m.lines.join('\n')).then(() => {
                setCopied(true)
                setTimeout(() => setCopied(false), 1500)
              })
            }
          >
            {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
            {copied ? K.copied : K.copy}
          </button>
        </div>
        <pre className="mono overflow-x-auto py-4 text-[15px] leading-relaxed" role="tabpanel">
          {m.lines.map((line, i) => (
            <div key={i} className={`border-l-4 px-5 ${m.changed.includes(i) ? 'border-brand bg-surface-2' : 'border-transparent'}`}>
              {line || ' '}
            </div>
          ))}
        </pre>
        <p className="border-t border-line px-5 py-3 text-[15px] text-muted">{m.note}</p>
      </div>

      <section>
          <h3 className="text-[16px] font-semibold">{K.checkTitle}</h3>
          <div className="mt-2 rounded-[10px] border border-line px-4 py-4" aria-live="polite">
            {connected ? (
              <>
                <span className="inline-flex items-center gap-2 text-[17px] font-semibold text-success">
                  <Check size={20} strokeWidth={2.5} aria-hidden />
                  {K.connected}
                </span>
                {first && (
                  <dl className="mt-3 grid grid-cols-2 gap-3 text-[15px] sm:grid-cols-4">
                    <CheckFact label={K.checkApp} value={`${first.app} ${first.version}`} />
                    <CheckFact label={K.checkModel} value={first.model} />
                    <CheckFact label={K.checkLatency} value={`${first.latency_ms} ms`} />
                    <CheckFact label={K.checkStatus} value={<StatusPill status={first.status} size="sm" />} />
                  </dl>
                )}
              </>
            ) : (
              <span className="inline-flex items-center gap-3 text-[17px] text-muted">
                <Mark size={22} spin />
                {K.waiting}
              </span>
            )}
          </div>
        </section>

        <section>
          <h3 className="text-[16px] font-semibold">{K.headersTitle}</h3>
          <dl className="mt-2 divide-y divide-[var(--border)] rounded-[10px] border border-line">
            {K.headers.map((h) => (
              <div key={h.name} className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-[200px_minmax(0,1fr)] sm:gap-4">
                <dt className="mono text-[14px] font-semibold">
                  {h.name}
                  {h.optional && <span className="block font-sans text-[13px] font-normal text-muted">{K.optional}</span>}
                </dt>
                <dd className="text-[15px] leading-snug text-muted">{h.what}</dd>
              </div>
            ))}
          </dl>
        </section>


      <section>
        <h3 className="text-[16px] font-semibold">{K.safetyTitle}</h3>
        <ul className="mt-2 grid gap-3 sm:grid-cols-2">
          {K.safety.map((f) => (
            <li key={f.title} className="rounded-[10px] border border-line px-4 py-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[15px] font-semibold">{f.title}</span>
                {f.planned && <span className="rounded-[4px] border border-line px-1.5 text-[12px] text-muted">{K.planned}</span>}
              </div>
              <p className="mt-1 text-[14px] leading-snug text-muted">{f.body}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

function CheckFact({ label, value }) {
  return (
    <div className="min-w-0">
      <dt className="text-[13px] text-muted">{label}</dt>
      <dd className="mono mt-0.5 truncate font-semibold">{value}</dd>
    </div>
  )
}

// What happens to one request: app -> gateway (4 checks) -> model, and the same answer back.
function Flow() {
  return (
    <figure aria-label={K.flowLabel}>
      <div className="grid items-stretch gap-3 md:grid-cols-[minmax(0,1fr)_28px_minmax(0,1.25fr)_28px_minmax(0,1fr)]">
        <FlowBox title={K.flow.app.title} body={K.flow.app.body} Icon={AppWindow} />
        <FlowArrow />
        <div className="rounded-[10px] border-2 border-brand bg-bg px-4 py-3">
          <div className="flex items-center gap-2">
            <Mark size={22} />
            <span className="text-[16px] font-semibold">{K.flow.gateway.title}</span>
          </div>
          <ol className="mt-2 space-y-1">
            {K.flow.gateway.steps.map((st, i) => (
              <li key={st} className="flex items-baseline gap-2 text-[14px] leading-snug">
                <span className="mono shrink-0 text-muted">{i + 1}</span>
                {st}
              </li>
            ))}
          </ol>
        </div>
        <FlowArrow />
        <FlowBox title={K.flow.model.title} body={K.flow.model.body} Icon={Cpu} />
      </div>
      <figcaption className="mt-2 text-[14px] text-muted">{K.flow.caption}</figcaption>
    </figure>
  )
}

function FlowBox({ title, body, Icon }) {
  return (
    <div className="rounded-[10px] border border-line bg-bg px-4 py-3">
      <div className="flex items-center gap-2">
        <Icon size={20} strokeWidth={1.75} className="text-muted" aria-hidden />
        <span className="text-[16px] font-semibold">{title}</span>
      </div>
      <p className="mt-1 text-[14px] leading-snug text-muted">{body}</p>
    </div>
  )
}

function FlowArrow() {
  return (
    <div className="flex items-center justify-center text-muted" aria-hidden>
      <ArrowLeftRight size={20} strokeWidth={1.75} className="rotate-90 md:rotate-0" />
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
              className={`flex flex-col items-start gap-3 rounded-[10px] border-2 bg-bg p-5 text-left ${
                on ? 'border-ink' : 'border-line hover:border-line-strong'
              }`}
            >
              <span className="flex w-full items-center justify-between">
                <Icon size={32} strokeWidth={1.75} aria-hidden />
                <span className={`flex h-6 w-6 items-center justify-center rounded-full border-2 ${on ? 'border-ink bg-ink text-bg' : 'border-line'}`}>
                  {on && <Check size={14} strokeWidth={3} aria-hidden />}
                </span>
              </span>
              <span className="text-[21px] font-semibold">{K.types[id].title}</span>
              <span className="text-[17px] text-muted">{K.types[id].body}</span>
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
        className={`input mt-1 ${mono ? 'mono' : ''}`}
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
      <p className="text-[20px]">{K.s3Lead}</p>

      <div className="mt-5 flex flex-wrap gap-2">
        {suggestions.map((s) => {
          const on = rules.includes(s)
          return (
            <button
              key={s}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(s)}
              className={`flex h-10 items-center gap-2 rounded-[8px] border px-3 text-[17px] ${on ? 'border-ink bg-ink text-bg' : 'border-line-strong hover:border-muted'}`}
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
          className="input flex-1"
        />
        <button type="submit" className="btn h-12 min-h-12" disabled={!custom.trim()}>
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
            <li key={r} className="flex items-center justify-between gap-3 rounded-[8px] border border-line bg-bg px-4 py-2 text-[17px]">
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
      <h3 className="heading text-[26px]">{K.packTitle(pack.tests.length, pack.app.name)}</h3>
      <div className="mt-4 grid gap-x-6 gap-y-4 lg:grid-cols-2">
        {groups.map(([owasp, tests]) => (
          <section key={owasp}>
            <OwaspChip id={owasp} withName />
            <ul className="mt-2 space-y-2">
              {tests.map((t) => (
                <li key={t.id} className="rounded-[10px] border border-line bg-bg px-4 py-3">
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
      <p className="mono text-[20px]">{K.summary(passed, failed, review)}</p>
      <div className="mt-3 h-2 overflow-hidden rounded-[2px] bg-surface-2" aria-label={`${done}/${total}`}>
        <div className="h-full bg-ink transition-[width] duration-300" style={{ width: pct(total ? done / total : 0) }} />
      </div>
      <ul className="mt-4 grid gap-2 lg:grid-cols-2">
        {packRun.results.map((r) => {
          const status = r.needs_review ? 'needs_review' : r.passed ? 'passed' : 'failed'
          return (
            <li key={r.test_id} className={`rounded-[10px] border bg-bg px-4 py-3 ${status === 'failed' ? 'border-danger' : 'border-line'}`}>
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
