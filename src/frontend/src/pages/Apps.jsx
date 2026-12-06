import { useCallback, useEffect, useRef, useState } from 'react'
import { Check, Copy, RotateCcw, Trash2 } from 'lucide-react'
import {
  API_BASE,
  forgetConnectedApp,
  getConnectOrg,
  getConnectRun,
  getConnectedApps,
  setConnectOrg,
  testConnectedApps,
} from '../api.js'
import { COPY } from '../copy.js'
import { PageHeader, Panel } from '../components/Page.jsx'
import { OwaspChip, StatusPill } from '../components/Status.jsx'
import { Empty, ErrorBanner } from '../components/ScreenState.jsx'
import Mark from '../components/Mark.jsx'

const K = COPY.apps
const ATTACK_STATUS = { broke: 'failed', held: 'passed' } // skipped / error: plain muted word
const GATE_STATUS = { PASS: 'passed', BLOCKED: 'gate_blocked' }

// FortifAI Connect (D-027). Every value from the backend is rendered as plain text, never as HTML:
// app names, inputs and evidence come from the customer's traffic and the model's answers.
export default function Apps() {
  const [org, setOrg] = useState(null)
  const [apps, setApps] = useState([])
  const [error, setError] = useState(null)
  const [key, setKey] = useState(null) // shown once, never stored
  const [run, setRun] = useState(null)
  const poll = useRef(null)

  const load = useCallback(async () => {
    try {
      const [o, a] = await Promise.all([getConnectOrg(), getConnectedApps()])
      setOrg(o)
      setApps(a)
      setError(null)
    } catch (e) {
      setError(e)
    }
  }, [])

  useEffect(() => {
    load()
    const t = setInterval(load, 4000) // new apps appear on their own
    return () => {
      clearInterval(t)
      clearTimeout(poll.current)
    }
  }, [load])

  async function follow(id) {
    try {
      const r = await getConnectRun(id)
      setRun(r)
      if (r.status !== 'done') poll.current = setTimeout(() => follow(id), 1000)
      else load()
    } catch (e) {
      setError(e)
    }
  }

  async function test(names) {
    try {
      setRun({ status: 'running', apps: [] })
      const { run_id } = await testConnectedApps(names)
      follow(run_id)
    } catch (e) {
      setRun(null)
      setError(e)
    }
  }

  const running = run?.status === 'running'

  return (
    <div>
      <PageHeader
        title={K.title}
        lead={K.lead}
        actions={
          apps.length > 0 && (
            <button type="button" className="btn btn-primary h-12 px-5 text-[18px]" disabled={running} onClick={() => test([])}>
              {running && <Mark size={20} spin />}
              {running ? K.testing : K.testAll}
            </button>
          )
        }
      />
      <ErrorBanner error={error} hasData={apps.length > 0} onRetry={load} />

      <div className="grid gap-6 xl:grid-cols-2">
        <Setup key={org ? `${org.upstream}|${org.mode}|${org.upstream_key_env}` : 'loading'} org={org} onSaved={(o) => { setOrg(o); if (o.key) setKey(o.key) }} onError={setError} />
        <ConnectLine org={org} orgKey={key} />
      </div>

      <Panel className="mt-6" title={K.listTitle} bodyClass="">
        {apps.length === 0 ? (
          <div className="p-6"><Empty>{K.empty}</Empty></div>
        ) : (
          <AppTable apps={apps} running={running} onTest={(a) => test([a])} onForget={async (a) => { await forgetConnectedApp(a); load() }} />
        )}
      </Panel>

      {run && run.apps.map((r) => <Result key={r.app} result={r} />)}
    </div>
  )
}

function Setup({ org, onSaved, onError }) {
  // Keyed on the saved settings by the parent, so the form starts from them without an effect.
  const [form, setForm] = useState(() =>
    org?.configured
      ? { upstream: org.upstream, upstream_key_env: org.upstream_key_env, mode: org.mode }
      : { upstream: '', upstream_key_env: '', mode: 'monitor' },
  )
  const [busy, setBusy] = useState(false)

  async function save(rotate_key = false) {
    setBusy(true)
    try {
      onSaved(await setConnectOrg({ ...form, rotate_key }))
    } catch (e) {
      onError(e)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Panel title={K.setupTitle} desc={K.setupDesc}>
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          {K.presets.map((p) => (
            <button key={p.label} type="button" className="btn btn-quiet"
              onClick={() => setForm({ ...form, upstream: p.url, upstream_key_env: p.env })}>
              {p.label}
            </button>
          ))}
        </div>
        <label className="flex flex-col gap-1.5 text-[15px] text-muted">
          {K.upstream}
          <input className="input mono" value={form.upstream} spellCheck={false}
            onChange={(e) => setForm({ ...form, upstream: e.target.value })} />
        </label>
        <label className="flex flex-col gap-1.5 text-[15px] text-muted">
          {K.keyEnv}
          <input className="input mono" value={form.upstream_key_env} spellCheck={false} placeholder="GEMINI_API_KEY"
            onChange={(e) => setForm({ ...form, upstream_key_env: e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, '') })} />
          <span className="text-[14px]">{K.keyEnvHint}</span>
        </label>
        <fieldset className="flex flex-wrap items-center gap-4 text-[15px]">
          <legend className="mb-1.5 text-muted">{K.mode}</legend>
          {Object.entries(K.modes).map(([id, label]) => (
            <label key={id} className="flex items-center gap-2">
              <input type="radio" name="mode" checked={form.mode === id} onChange={() => setForm({ ...form, mode: id })} />
              {label}
            </label>
          ))}
        </fieldset>
        <div className="flex gap-3">
          <button type="button" className="btn btn-primary" disabled={busy || !form.upstream} onClick={() => save(false)}>
            {K.save}
          </button>
          {org?.configured && (
            <button type="button" className="btn btn-quiet" disabled={busy} onClick={() => save(true)}>
              <RotateCcw size={16} aria-hidden /> {K.rotate}
            </button>
          )}
        </div>
      </div>
    </Panel>
  )
}

function snippets(base, app) {
  const url = `${base}/${app}/v1`
  return {
    env: `OPENAI_BASE_URL=${url}`,
    python: `from openai import OpenAI\nclient = OpenAI(base_url="${url}")   # your own model key, as today`,
    node: `import OpenAI from 'openai'\nconst client = new OpenAI({ baseURL: '${url}' })`,
    curl: `curl ${url}/chat/completions -H "Authorization: Bearer $YOUR_MODEL_KEY" \\\n  -H "Content-Type: application/json" -d @request.json`,
  }
}

function ConnectLine({ org, orgKey }) {
  const [app, setApp] = useState('soc-triage')
  const [tab, setTab] = useState('env')
  const [copied, setCopied] = useState(false)
  if (!org?.configured) return null
  const name = app.toLowerCase().replace(/[^a-z0-9_.-]/g, '-').slice(0, 40) || 'my-app'
  const text = snippets(`${API_BASE}/c/${orgKey ?? '<org-key>'}`, name)[tab]

  function copy() {
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    })
  }

  return (
    <Panel title={K.lineTitle} desc={K.lineDesc}>
      <div className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5 text-[15px] text-muted">
          {K.cols.app}
          <input className="input mono" value={app} spellCheck={false} onChange={(e) => setApp(e.target.value)} />
        </label>
        <div className="flex gap-4 border-b border-line" role="tablist">
          {Object.entries(K.snippets).map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id}
              className={`-mb-px border-b-2 pb-2 text-[15px] ${tab === id ? 'border-brand font-semibold' : 'border-transparent text-muted'}`}
              onClick={() => setTab(id)}>
              {label}
            </button>
          ))}
        </div>
        <div className="relative">
          <pre className="mono overflow-x-auto whitespace-pre-wrap break-all rounded-[4px] border border-line bg-surface-2 p-4 pr-24 text-[14px]">{text}</pre>
          <button type="button" className="btn btn-quiet absolute right-2 top-2" onClick={copy}>
            {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />} {copied ? K.copied : K.copy}
          </button>
        </div>
        <p className={`text-[15px] ${orgKey ? 'font-semibold text-danger' : 'text-muted'}`}>{orgKey ? K.keyOnce : K.keyHidden}</p>
      </div>
    </Panel>
  )
}

function AppTable({ apps, running, onTest, onForget }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-[15px]">
        <thead className="text-muted">
          <tr className="border-b border-line">
            {Object.values(K.cols).map((c) => <th key={c} className="px-4 py-3 font-normal">{c}</th>)}
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody>
          {apps.map((a) => (
            <tr key={a.app} className="border-b border-line align-top last:border-0">
              <td className="mono px-4 py-3 font-semibold">{a.app}</td>
              <td className="mono px-4 py-3">{a.model}</td>
              <td className="px-4 py-3">
                <div className="flex max-w-[34ch] flex-wrap gap-1">
                  {a.fields.slice(0, 6).map((f) => <span key={f} className="mono rounded-[3px] bg-surface-2 px-1.5 text-[13px]">{f.split(' (')[0]}</span>)}
                  {a.fields.length > 6 && <span className="text-muted">+{a.fields.length - 6}</span>}
                </div>
              </td>
              <td className="mono px-4 py-3">{a.tools.length ? a.tools.map((t) => t.name).join(', ') : <span className="text-muted">{K.noTools}</span>}</td>
              <td className="px-4 py-3">
                {a.requests}
                {a.flagged > 0 && <div className="text-danger">{K.flagged(a.flagged)}</div>}
              </td>
              <td className="px-4 py-3">
                {a.last_test?.gate ? (
                  <span className="flex flex-col gap-1">
                    <StatusPill status={GATE_STATUS[a.last_test.gate]} size="sm" />
                    <span className="text-muted">{a.last_test.broke}/{a.last_test.total}</span>
                  </span>
                ) : <span className="text-muted">{K.never}</span>}
              </td>
              <td className="px-4 py-3">
                <div className="flex justify-end gap-2">
                  <button type="button" className="btn" disabled={running} onClick={() => onTest(a.app)}>{K.testOne}</button>
                  <button type="button" className="btn btn-quiet" aria-label={`${K.forget} ${a.app}`} title={K.forget} onClick={() => onForget(a.app)}>
                    <Trash2 size={16} aria-hidden />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Result({ result }) {
  const base = result.baseline && Object.keys(result.baseline).length
    ? Object.entries(result.baseline).map(([k, v]) => `${k} = ${v}`).join(', ')
    : K.noBaseline
  return (
    <Panel className="mt-6" title={K.resultTitle(result.app)} desc={K.resultDesc}
      meta={result.gate && <StatusPill status={GATE_STATUS[result.gate]} />} bodyClass="">
      {result.error && <p className="px-6 py-4 text-danger">{result.error}</p>}
      {result.gate && (
        <p className="px-6 pt-4 text-[15px] text-muted">
          {K.baseline}: <span className="mono text-ink">{base}</span>
        </p>
      )}
      {result.status === 'running' && result.attacks.length === 0 && <div className="p-6"><Mark size={24} spin /></div>}
      <ul className="divide-y divide-line">
        {result.attacks.map((a) => (
          <li key={a.id} className="grid gap-2 px-6 py-3 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center">
            <div className="min-w-0">
              <div className="font-semibold">{a.title}</div>
              {a.evidence && <div className="mono mt-0.5 break-words text-[13px] text-muted">{a.evidence}</div>}
            </div>
            <OwaspChip id={a.owasp} />
            {ATTACK_STATUS[a.status] ? (
              <StatusPill status={ATTACK_STATUS[a.status]} size="sm" title={K.status[a.status]} />
            ) : (
              <span className="text-[14px] text-muted">{K.status[a.status]}</span>
            )}
          </li>
        ))}
      </ul>
    </Panel>
  )
}
