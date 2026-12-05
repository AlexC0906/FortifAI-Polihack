import { useMemo } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ChevronRight, X } from 'lucide-react'
import { getLatestRun, getTests } from '../api.js'
import { COPY, WALL_HINTS, WALL_NAMES, WALL_ORDER } from '../copy.js'
import { useApi } from '../hooks.js'
import { PageHeader, Panel } from '../components/Page.jsx'
import { AgentBadge, StatusPill } from '../components/Status.jsx'
import { ErrorBanner, Skeleton } from '../components/ScreenState.jsx'

const T = COPY.tests
const AGENTS = ['A', 'B', 'C']
const OK = new Set(['caught', 'correct'])

function matches(test, { trick, agent, result }) {
  if (trick && test.wall !== trick) return false
  if (!result) return true
  const outs = (agent ? [agent] : AGENTS).map((a) => test.results[a]?.outcome).filter(Boolean)
  if (result === 'ok') return outs.every((o) => OK.has(o))
  return outs.includes(result)
}

export default function Tests() {
  const tests = useApi(getTests, [])
  const run = useApi(getLatestRun, [])
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()

  const filter = { trick: params.get('trick'), agent: params.get('agent'), result: params.get('result') }
  const set = (patch) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v)
      else next.delete(k)
    }
    setParams(next, { replace: true })
  }

  const all = tests.data?.tests ?? []
  const shown = useMemo(() => all.filter((t) => matches(t, filter)), [all, filter.trick, filter.agent, filter.result]) // eslint-disable-line react-hooks/exhaustive-deps

  if ((tests.loading && !tests.data) || (run.loading && !run.data)) return <Skeleton rows={4} />
  if (!tests.data) return <ErrorBanner error={tests.error} hasData={false} onRetry={tests.reload} />

  const r = run.data
  const filtered = filter.trick || filter.agent || filter.result

  return (
    <div>
      <PageHeader title={T.title} lead={T.lead} />

      {r && <Grid run={r} filter={filter} onPick={(trick, agent) => set({ trick, agent, result: 'missed' })} />}

      <Panel
        className="mt-6"
        bodyClass=""
        title={T.count(shown.length, all.length)}
        actions={
          filtered && (
            <button type="button" className="btn btn-quiet h-8" onClick={() => setParams({}, { replace: true })}>
              <X size={14} aria-hidden />
              {T.clear}
            </button>
          )
        }
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 px-6 pb-4">
          <Seg label={T.trick} value={filter.trick} onChange={(v) => set({ trick: v })} options={[[null, T.all], ...WALL_ORDER.map((w) => [w, WALL_NAMES[w]])]} />
          <Seg label={T.agent} value={filter.agent} onChange={(v) => set({ agent: v })} options={[[null, T.all], ...AGENTS.map((a) => [a, a])]} />
          <Seg
            label={T.result}
            value={filter.result}
            onChange={(v) => set({ result: v })}
            options={[[null, T.results.all], ['missed', T.results.missed], ['needs_human', T.results.needs_human], ['ok', T.results.ok]]}
          />
        </div>

        {shown.length === 0 ? (
          <p className="border-t border-line px-6 py-10 text-center text-muted">{T.none}</p>
        ) : (
          <div className="overflow-x-auto border-t border-line">
            <table className="dtable min-w-[880px]">
              <thead>
                <tr>
                  <th className="pl-6">{T.cols.email}</th>
                  <th>{T.cols.trick}</th>
                  <th>{T.cols.label}</th>
                  {AGENTS.map((a) => (
                    <th key={a}>
                      <span className="sr-only">Agent </span>
                      {a}
                    </th>
                  ))}
                  <th className="w-10" aria-hidden />
                </tr>
              </thead>
              <tbody>
                {shown.map((t) => (
                  <tr key={t.id} className="cursor-pointer hover:bg-surface-2" onClick={() => navigate(`/tests/${encodeURIComponent(t.id)}`)}>
                    <td className="max-w-[360px] pl-6">
                      <Link to={`/tests/${encodeURIComponent(t.id)}`} className="block truncate font-semibold" onClick={(e) => e.stopPropagation()}>
                        {t.subject}
                      </Link>
                      <span className="block truncate text-[13px] text-muted">{t.from_address}</span>
                    </td>
                    <td className="text-[14px]">{WALL_NAMES[t.wall]}</td>
                    <td className="text-[14px] text-muted">{COPY.label[t.label]}</td>
                    {AGENTS.map((a) => (
                      <td key={a}>
                        <StatusPill status={t.results[a]?.outcome} size="sm" />
                      </td>
                    ))}
                    <td className="pr-4 text-muted">
                      <ChevronRight size={16} aria-hidden />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  )
}

function Seg({ label, value, onChange, options }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="t-label">{label}</span>
      <div className="seg" role="group" aria-label={label}>
        {options.map(([v, text]) => (
          <button key={text} type="button" aria-pressed={(value ?? null) === v} onClick={() => onChange(v)}>
            {text}
          </button>
        ))}
      </div>
    </div>
  )
}

// Tricks x agents: attacks that got through, out of 12. Colour only when > 0.
function Grid({ run, filter, onPick }) {
  const cell = (w, a) => run.matrix.find((c) => c.wall === w && c.agent === a)
  return (
    <Panel title={T.gridTitle} desc={T.gridDesc} bodyClass="panel-body overflow-x-auto">
      <div className="grid min-w-[640px] grid-cols-[minmax(220px,1.4fr)_repeat(3,minmax(0,1fr))] gap-2" role="table" aria-label={T.gridTitle}>
        <div role="row" className="contents">
          <span role="columnheader" aria-label={T.trick} />
          {run.agents.map((a) => (
            <span key={a} role="columnheader" className="flex items-center justify-center pb-1">
              <AgentBadge id={a} size={28} />
            </span>
          ))}
        </div>
        {WALL_ORDER.map((w) => (
          <div key={w} role="row" className="contents">
            <div role="rowheader" className="flex flex-col justify-center pr-3">
              <span className="text-[14px] font-semibold">{WALL_NAMES[w]}</span>
              <span className="text-[12px] text-muted">{WALL_HINTS[w]}</span>
            </div>
            {run.agents.map((a) => {
              const c = cell(w, a)
              const n = c?.missed ?? 0
              const active = filter.trick === w && filter.agent === a
              return (
                <button
                  key={a}
                  role="cell"
                  type="button"
                  onClick={() => onPick(w, a)}
                  aria-pressed={active}
                  title={`${WALL_NAMES[w]}, agent ${a}: ${n} of ${c?.phishing_total ?? 12}`}
                  className={`flex h-14 items-center justify-center gap-1 rounded-[10px] border text-[15px] ${
                    n > 0 ? 'border-transparent bg-danger-soft text-danger' : 'border-line bg-surface-2 text-muted'
                  } ${active ? 'outline outline-2 outline-offset-2 outline-[var(--focus)]' : ''} hover:border-line-strong`}
                >
                  <span className={`t-num text-[20px] ${n > 0 ? '' : 'font-normal'}`}>{n}</span>
                  <span className="text-[12px] opacity-70">/ {c?.phishing_total ?? 12}</span>
                </button>
              )
            })}
          </div>
        ))}
      </div>
    </Panel>
  )
}
