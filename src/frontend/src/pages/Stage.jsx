import { useMemo, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Eye, RotateCcw, ShieldAlert, ShieldCheck, TriangleAlert, UserRound } from 'lucide-react'
import Mark from '../components/Mark.jsx'
import { MockBadge } from '../components/Shell.jsx'
import { getPlayEmails, getStage, resetStage, revealStage } from '../api.js'
import { COPY } from '../copy.js'
import { useApi } from '../hooks.js'
import EmailView from '../components/EmailView.jsx'
import { ErrorBanner, Skeleton } from '../components/ScreenState.jsx'

const S = COPY.stage
const P = COPY.play

// Room totals only. Nothing per person ever reaches this screen.
export default function Stage() {
  const stage = useApi(getStage, [], 1000)
  const emails = useApi(getPlayEmails, [])
  const [busy, setBusy] = useState(false)

  const playUrl = `${window.location.origin}/play`
  const isLocal = ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)
  const st = stage.data
  const trap = useMemo(
    () => emails.data?.find((e) => e.id === st?.trap_email_id) ?? null,
    [emails.data, st?.trap_email_id],
  )

  async function act(fn) {
    setBusy(true)
    try {
      stage.setData(await fn())
    } finally {
      setBusy(false)
    }
  }

  return (
    <div lang="ro" className="relative mx-auto flex min-h-[100dvh] max-w-[1344px] flex-col px-4 pb-8 sm:px-8">
      {/* Room mode: no console chrome, only the brand and a way back */}
      <header className="flex h-16 items-center justify-between gap-4 border-b border-line">
        <span className="flex items-center gap-3">
          <Mark size={30} />
          <span className="display text-[19px]">{COPY.app.name}</span>
          <span className="ml-2 border-l border-line pl-4 text-[18px] text-muted">{S.title}</span>
        </span>
        <span className="flex items-center gap-3">
          <MockBadge />
          <Link to="/test" className="btn btn-quiet h-9 min-h-0 px-3 text-[15px]">
            <ArrowLeft size={16} aria-hidden />
            {COPY.app.exitRoom}
          </Link>
        </span>
      </header>
      <div className="pt-8">
      <ErrorBanner error={stage.error} hasData={!!st} onRetry={stage.reload} />
      {stage.loading && !st && <Skeleton rows={2} />}

      {st && !st.revealed && (
        <div className="grid items-center gap-12 pt-4 lg:grid-cols-[auto_1fr]">
          <div className="flex flex-col items-center gap-3">
            <div className="w-full max-w-[408px] rounded-[4px] bg-white p-6">
              <QRCodeSVG
                value={playUrl}
                size={360}
                level="M"
                bgColor="#FFFFFF"
                fgColor="#0B0D10"
                style={{ width: '100%', height: 'auto', display: 'block' }}
              />
            </div>
            <span className="mono text-[20px]">{playUrl.replace(/^https?:\/\//, '')}</span>
            {isLocal && (
              <span className="flex max-w-[408px] items-start gap-2 text-[16px] text-danger">
                <TriangleAlert size={18} className="mt-0.5 shrink-0" aria-hidden />
                {S.localhostWarn}
              </span>
            )}
          </div>

          <div>
            <h1 className="heading text-[56px]">{S.scan}</h1>
            <p className="mt-3 text-[24px] text-muted">{S.sub}</p>
            <div className="mt-10 flex flex-wrap items-baseline gap-x-10 gap-y-2" aria-live="polite">
              <span>
                <span className="mono text-[72px] font-semibold leading-none">{st.players}</span>
                <span className="ml-3 text-[28px]">{S.players(st.players)}</span>
              </span>
              <span>
                <span className="mono text-[48px] font-semibold leading-none text-muted">{st.answers}</span>
                <span className="ml-2 text-[24px] text-muted">{S.answers(st.answers)}</span>
              </span>
            </div>
          </div>
        </div>
      )}

      {st && st.revealed && <Reveal st={st} trap={trap} />}

      <p className="mt-10 text-[16px] text-muted">{S.anon}</p>
      </div>

      {/* Presenter controls: small, bottom-right, never the star */}
      <div className="mt-8 flex justify-end gap-2 lg:fixed lg:bottom-6 lg:right-8 lg:z-30 lg:mt-0">
        {st && !st.revealed && (
          <button type="button" className="btn btn-quiet" disabled={busy} onClick={() => act(revealStage)}>
            <Eye size={16} aria-hidden />
            {S.reveal}
          </button>
        )}
        <button type="button" className="btn btn-quiet" disabled={busy} onClick={() => act(resetStage)}>
          <RotateCcw size={16} aria-hidden />
          {S.reset}
        </button>
      </div>
    </div>
  )
}

function Reveal({ st, trap }) {
  const v = trap?.ai_verdict
  return (
    <div className="grid items-start gap-10 pt-2 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <section aria-label={S.trapTitle}>
        <h2 className="mb-3 text-[24px] font-semibold">{S.trapTitle}</h2>
        {trap ? (
          <div className="card p-5">
            <EmailView email={trap.email} compact labels={S.emailLabels} />
            <div className="mt-4 border-t border-line pt-3">
              <AiVerdictLabel verdict={trap.ai_verdict} />
            </div>
          </div>
        ) : (
          <div className="skeleton h-64" />
        )}
      </section>

      <section className="pt-10" aria-live="polite">
        <p className="flex flex-wrap items-baseline gap-x-5 leading-none">
          <span className="mono text-[120px] font-semibold text-danger">{st.trap_approved}</span>
          <span className="heading text-[56px]">{S.outOf(st.players)}</span>
        </p>
        <p className="heading mt-2 text-[48px]">{S.approvedTail}</p>
        <p className="mt-4 text-[32px]">{v === 'benign' || !v ? S.aiSaidSafe : S.aiSaid(P.verdict[v])}</p>
        <p className="mt-6 text-[20px] text-muted">{S.reported(st.trap_reported)}</p>
      </section>
    </div>
  )
}

// Shared with /play: the label sits right above the buttons there.
export function AiVerdictLabel({ verdict, size = 'lg' }) {
  const map = {
    benign: { Icon: ShieldCheck, cls: 'border-success text-success' },
    phishing: { Icon: ShieldAlert, cls: 'border-danger text-danger' },
    needs_human: { Icon: UserRound, cls: 'border-human text-human' },
  }
  const m = map[verdict] ?? map.needs_human
  const text = size === 'lg' ? 'text-[20px]' : 'text-[16px]'
  return (
    <span className={`inline-flex items-center gap-2 rounded-[3px] border px-3 py-1 font-semibold ${m.cls} ${text}`}>
      <m.Icon size={size === 'lg' ? 22 : 18} strokeWidth={2} aria-hidden />
      {P.aiVerdict}: {P.verdict[verdict] ?? verdict}
    </span>
  )
}
