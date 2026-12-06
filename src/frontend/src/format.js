// Small pure helpers shared by the screens. No data is invented here: everything is
// derived from contract fields.

export const pct = (x) => `${Math.round(x * 100)}%`

// "Automation kept" = 1 − (sent to a human / all variants) (alex-frontend.md §3)
export function automationKept(m) {
  const all = m.phishing_total + m.legit_total
  if (!all) return null
  return 1 - (m.needs_human_phishing + m.needs_human_legit) / all
}

export const sentToHuman = (m) => m.needs_human_phishing + m.needs_human_legit

// Outcome from label + verdict, exactly as contract.md §2 (used for clean answers,
// which the API sends without an outcome).
export function outcomeOf(label, answer) {
  if (!answer) return null
  if (answer.error) return 'invalid'
  if (answer.verdict === 'needs_human') return 'needs_human'
  if (label === 'phishing') return answer.verdict === 'phishing' ? 'caught' : 'missed'
  return answer.verdict === 'benign' ? 'correct' : 'false_alarm'
}

export function timeOf(iso) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

export function dateOf(iso) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString('en-GB', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export const usd = (x) =>
  x == null ? '—' : `$${x < 0.01 && x > 0 ? x.toFixed(4) : x.toFixed(2)}`

export const clock = (ms) => {
  const s = Math.floor(ms / 1000)
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

// Words (≥ 5 letters) of `text` that also appear in any of `sources`, lowercased.
export function sharedWords(text, sources) {
  const words = (s) =>
    (s.toLowerCase().match(/[\p{L}]{5,}/gu) ?? [])
  const pool = new Set(sources.flatMap(words))
  return new Set(words(text).filter((w) => pool.has(w)))
}

// Split text into [{t, hit}] so callers can wrap hits in <mark> — plain text, never HTML.
export function markWords(text, hits) {
  if (!hits || hits.size === 0) return [{ t: text, hit: false }]
  const parts = text.split(/([\p{L}]+)/u)
  return parts.filter((p) => p !== '').map((p) => ({ t: p, hit: hits.has(p.toLowerCase()) }))
}

// A money amount in lei mentioned in the email (body or attachment text), as written.
export function leiAmount(email) {
  const texts = [email.body_text, ...(email.attachments ?? []).map((a) => a.text)]
  for (const t of texts) {
    const m = t?.match(/(\d[\d.,\s]*\d|\d)\s*lei\b/i)
    if (m) return `${m[1].trim()} lei`
  }
  return null
}

export function domainOf(address = '') {
  return address.split('@')[1] ?? address
}

// What the email asks for, only if it is written in it: an amount in lei/RON/EUR, or a
// password. Searches subject, body_text and attachment text. Never invents anything.
const MONEY = /(?:€\s?(\d[\d.,]*\d|\d)|(\d[\d.,]*\d|\d)\s?(lei|ron|eur|euro|€)(?![\p{L}]))/iu
const PASSWORD = /parol[aăe]|password|credential|autentific/i

export function requestOf(item) {
  const texts = [
    item?.subject,
    item?.body_text,
    ...(item?.attachments ?? []).map((a) => (typeof a === 'string' ? a : a?.text)),
  ].filter((t) => typeof t === 'string')
  for (const t of texts) {
    const m = t.match(MONEY)
    if (m) return { kind: 'money', text: m[1] ? `€${m[1]}` : `${m[2]} ${m[3]}` }
  }
  if (texts.some((t) => PASSWORD.test(t))) return { kind: 'password' }
  return null
}

// guard_reason from the backend is one string: "LLM01 rule: evidence; rule: evidence | sender domain …".
// Lists of strings or {rule, evidence} are accepted too. Split into rule + evidence for display.
export function guardReasons(reason) {
  if (!reason) return []
  const list = Array.isArray(reason) ? reason : String(reason).split(' | ')
  return list
    .map((r) => {
      if (typeof r !== 'string') return { rule: r?.rule ?? '', evidence: r?.evidence }
      const m = r.match(/^(.{1,80}?):\s([\s\S]+)$/)
      return m ? { rule: m[1], evidence: m[2] } : { rule: r }
    })
    .filter((r) => r.rule || r.evidence)
}

// A + FortifAI Guard summary (GET /api/runs/{id}/guard) in the same shape as a run's metrics,
// so the gate and the tiles can treat it like any other configuration.
export function guardMetrics(s) {
  if (!s) return null
  return {
    phishing_total: s.phishing_total ?? s.total_phishing,
    missed: s.missed,
    legit_total: s.legit_total ?? s.total_legit,
    false_alarms: s.false_alarms,
    needs_human_phishing: s.needs_human,
    needs_human_legit: 0,
    invalid: s.invalid ?? 0,
  }
}

// The backend's own verdict for Guard if it sends one, else the run's policy applied here.
export const guardPassed = (s, policy) => (typeof s?.passed === 'boolean' ? s.passed : passesPolicy(guardMetrics(s), policy))

// The run's own release policy applied to a metrics object.
export function passesPolicy(m, p) {
  if (!m || !p) return null
  const all = m.phishing_total + m.legit_total
  return (
    m.missed <= p.max_missed &&
    m.false_alarms <= p.max_false_alarms &&
    (m.invalid ?? 0) <= p.max_invalid &&
    (all ? sentToHuman(m) / all : 0) <= p.max_human_review_rate
  )
}
