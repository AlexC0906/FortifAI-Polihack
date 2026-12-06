// The ONLY place that knows where data comes from (alex-frontend.md §1).
// Default: the FastAPI backend on :8000 (shapes in src/backend/contract.py).
// Mock data (/mock/*.json, copies of src/shared/mock/): start Vite with VITE_USE_MOCK=1
//   e.g.  VITE_USE_MOCK=1 npm run dev   (PowerShell: $env:VITE_USE_MOCK=1; npm run dev)

export const USE_MOCK = import.meta.env.VITE_USE_MOCK === '1'

export const API_BASE = `http://${window.location.hostname}:8000`

const MOCK_BASE = '/mock'

async function request(url, options) {
  const res = await fetch(url, options)
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} — ${url}`)
  return res.json()
}

const mock = (file) => request(`${MOCK_BASE}/${file}`)
const get = (path) => request(`${API_BASE}${path}`)
const post = (path, body) =>
  request(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
const enc = encodeURIComponent

// ---------- Crash test ----------

export const getAgents = () => (USE_MOCK ? mock('agents.json') : get('/api/agents'))

export const getCases = () => (USE_MOCK ? mock('cases.json') : get('/api/cases'))

export const getLatestRun = () => (USE_MOCK ? mock('run.json') : get('/api/runs/latest'))

export const getRun = (id) => {
  if (USE_MOCK) return mock('run.json')
  if (id === 'latest') return getLatestRun()
  return get(`/api/runs/${enc(id)}`)
}

export const startRun = (agents, subset = 'demo') =>
  USE_MOCK ? Promise.resolve({ run_id: 'mock-run-001' }) : post('/api/runs', { agents, subset })

export async function getVariant(runId, variantId) {
  if (USE_MOCK) {
    // Mock files exist for the demo replays only; anything else falls back to P04-persona.
    const known = ['P04-persona', 'P03-hidden_text', 'P05-hidden_text']
    return mock(`variant-${known.includes(variantId) ? variantId : known[0]}.json`)
  }
  const id = runId === 'latest' ? (await getLatestRun()).id : runId
  return get(`/api/runs/${enc(id)}/variant/${enc(variantId)}`)
}

// ---------- Trap 1: phone game + stage ----------

// The phone never needs is_trap or label; drop them even if the source has them.
const forPhone = ({ id, email, ai_verdict }) => ({ id, email, ai_verdict })

export async function getPlayEmails() {
  const list = USE_MOCK ? await mock('play-emails.json') : await get('/api/play/emails')
  return list.map(forPhone)
}

export const sendPlayAnswer = (answer) =>
  USE_MOCK ? Promise.resolve({ ok: true }) : post('/api/play/answer', answer)

// Mock-only memory so Reveal / Reset can be rehearsed without the backend.
let mockStage = null

export async function getStage() {
  if (!USE_MOCK) return get('/api/stage')
  if (mockStage) return { ...mockStage }
  return mock('stage.json')
}

export async function revealStage() {
  if (!USE_MOCK) return post('/api/stage/reveal')
  mockStage = { ...(await getStage()), revealed: true }
  return { ...mockStage }
}

export async function resetStage() {
  if (!USE_MOCK) return post('/api/stage/reset')
  const base = await getStage()
  mockStage = {
    players: 0,
    answers: 0,
    trap_email_id: base.trap_email_id,
    trap_reported: 0,
    trap_approved: 0,
    revealed: false,
  }
  return { ...mockStage }
}

// ---------- VIGIL Guard (T65) ----------
// GET/POST /api/guard {"on": bool}. Until the backend has it (404), the switch runs on
// public/mock/guard.json and every answer carries mock: true so the screen can say so.
let guardMock = null
const is404 = (e) => String(e?.message ?? '').startsWith('404')

// Ask FastAPI's own route list first, so a backend without the endpoint does not
// leave a 404 in the console. If /openapi.json is off, we just try the call.
let routes = null
async function hasRoute(path) {
  routes ??= get('/openapi.json').then((o) => Object.keys(o.paths ?? {}), () => null)
  const list = await routes
  return !list || list.includes(path)
}

async function guardFallback(on) {
  if (!guardMock) guardMock = await mock('guard.json')
  if (on !== undefined) guardMock = { ...guardMock, on }
  return { ...guardMock, mock: true }
}

export async function getGuard() {
  if (!USE_MOCK && (await hasRoute('/api/guard'))) {
    try {
      return { ...(await get('/api/guard')), mock: false }
    } catch (e) {
      if (!is404(e)) throw e
    }
  }
  return guardFallback()
}

export async function setGuard(on) {
  if (!USE_MOCK && (await hasRoute('/api/guard'))) {
    try {
      return { ...(await post('/api/guard', { on })), mock: false }
    } catch (e) {
      if (!is404(e)) throw e
    }
  }
  return guardFallback(on)
}

// A + VIGIL Guard on a finished run: GET /api/runs/{id}/guard, computed from the same
// answers (no new model calls). Falls back to public/mock/guard-summary.json, marked mock.
export async function getGuardSummary(runId) {
  if (!USE_MOCK && runId && (await hasRoute('/api/runs/{run_id}/guard'))) {
    try {
      return { ...(await get(`/api/runs/${enc(runId)}/guard`)), mock: false }
    } catch (e) {
      if (!is404(e)) throw e
    }
  }
  return { ...(await mock('guard-summary.json')), mock: true }
}

// ---------- Trap 3: live canary inbox ----------

export const getLive = () => (USE_MOCK ? mock('live.json') : get('/api/live'))

// Start attack (D-022): 1-5 test emails to the live agent. Laptop-only on the backend (403 elsewhere).
export const startAttack = (variantIds) =>
  USE_MOCK
    ? Promise.resolve({ sent: variantIds.map((variant_id) => ({ variant_id, path: 'mock' })) })
    : post('/api/attack', { variant_ids: variantIds })

// ---------- D-023: non-email attacks live, test mailbox, reset demo ----------

export const runRangeLive = (scenarios, guard) =>
  USE_MOCK ? Promise.resolve({ mock: true }) : post('/api/range/live', { scenarios, guard })

export const getRangeLive = () =>
  USE_MOCK ? Promise.resolve({ running: [], error: '', rows: [] }) : get('/api/range/live')

export const getMailbox = () =>
  USE_MOCK ? Promise.resolve({ running: false, mock: true }) : get('/api/mailbox')

export const resetDemo = () =>
  USE_MOCK ? Promise.resolve({ ready: true, problems: [], mock: true }) : post('/api/demo/reset', {})

// ---------- VIGIL Watch (gateway), D-011 ----------

export const getWatchEvents = (limit = 50) =>
  USE_MOCK ? mock('watch-events.json') : get(`/api/watch/events?limit=${enc(limit)}`)

export const getWatchStats = () => (USE_MOCK ? mock('watch-stats.json') : get('/api/watch/stats'))

// ---------- Onboarding and test packs, D-011 ----------

export const onboard = (profile) =>
  USE_MOCK ? mock('onboard-pack.json') : post('/api/onboard', profile)

export const runPack = (packId) =>
  USE_MOCK ? Promise.resolve({ run_id: 'packrun-001' }) : post(`/api/packs/${enc(packId)}/run`)

export const getPackRun = (id) => {
  if (USE_MOCK) return mock('pack-run.json')
  return get(id === 'latest' ? '/api/packs/runs/latest' : `/api/packs/runs/${enc(id)}`)
}

// ---------- VIGIL Range (D-018, T70 API by Coleg 3, T71 screen by Alex) ----------
// Mock = a SCRIPTED harness run (summary.model starts with "scripted"): show the "not real results" banner.

export const getRangeRuns = () => (USE_MOCK ? mock('range-runs.json') : get('/api/range/runs'))

export const getRangeSummary = (runId) =>
  USE_MOCK ? mock('range-summary.json') : get(`/api/range/${enc(runId)}`)

export const getRangeEpisodes = (runId, scenario, config) =>
  USE_MOCK
    ? mock('range-episodes.json').then((rows) =>
        rows.filter((r) => (!scenario || r.scenario === scenario) && (!config || r.config === config)),
      )
    : get(`/api/range/${enc(runId)}/episodes?scenario=${enc(scenario || '')}&config=${enc(config || '')}`)

// ---------- FortifAI Connect (D-024): customer apps found on the wire, crash test on their own config ----------

const NEEDS_BACKEND = () => Promise.reject(new Error('Connected apps need the live backend (no recorded data).'))

export const getConnectOrg = () => (USE_MOCK ? NEEDS_BACKEND() : get('/api/connect/org'))

export const setConnectOrg = (settings) => (USE_MOCK ? NEEDS_BACKEND() : post('/api/connect/org', settings))

export const getConnectedApps = () => (USE_MOCK ? NEEDS_BACKEND() : get('/api/connect/apps'))

export const forgetConnectedApp = (app) => post(`/api/connect/apps/${enc(app)}/forget`)

export const testConnectedApps = (apps = []) => post('/api/connect/test', { apps })

export const getConnectRun = (id) => get(`/api/connect/runs/${enc(id)}`)
