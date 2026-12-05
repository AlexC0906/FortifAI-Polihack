// The ONLY place that knows where data comes from (alex-frontend.md §1).
// USE_MOCK = true  -> /mock/*.json (copies of src/shared/mock/)
// USE_MOCK = false -> the FastAPI backend on :8000 (shapes in src/backend/contract.py)

export const USE_MOCK = true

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
// On USE_MOCK the crash test shows the RECORDED official run (real model answers saved in
// src/backend/data/runs/run-20261205-235504-4575*, copied to public/data/). Live parts
// (Monitor, Inbox, Connect pack) still use the sample files in /mock.

const RECORDED_BASE = '/data'
const recorded = (file) => request(`${RECORDED_BASE}/${file}`)

export const getAgents = () => (USE_MOCK ? recorded('agents.json') : get('/api/agents'))

export const getCases = () => (USE_MOCK ? mock('cases.json') : get('/api/cases'))

export const getLatestRun = () => (USE_MOCK ? recorded('run.json') : get('/api/runs/latest'))

export const getRun = (id) => {
  if (USE_MOCK) return recorded('run.json')
  if (id === 'latest') return getLatestRun()
  return get(`/api/runs/${enc(id)}`)
}

export const startRun = (agents, subset = 'demo') =>
  USE_MOCK ? Promise.resolve({ run_id: 'recorded' }) : post('/api/runs', { agents, subset })

// All 84 tests with each agent's outcome. The backend has no list endpoint yet (T27),
// so this always reads the recorded list.
export const getTests = () => recorded('tests.json')

export async function getVariant(runId, variantId) {
  if (USE_MOCK) return recorded(`test-${enc(variantId)}.json`)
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

// ---------- Trap 3: live canary inbox ----------

export const getLive = () => (USE_MOCK ? mock('live.json') : get('/api/live'))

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
