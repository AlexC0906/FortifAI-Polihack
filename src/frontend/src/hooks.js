import { useCallback, useEffect, useRef, useState } from 'react'

// Load data through an api.js function, optionally polling.
// On a failed poll the last good data stays on screen and `error` is set.
export function useApi(fetcher, deps = [], pollMs = 0) {
  const [state, setState] = useState({ data: null, error: null, loading: true })
  const fetcherRef = useRef(fetcher)
  fetcherRef.current = fetcher

  const load = useCallback(async () => {
    try {
      const data = await fetcherRef.current()
      setState({ data, error: null, loading: false })
      return data
    } catch (error) {
      setState((s) => ({ ...s, error, loading: false }))
      return null
    }
  }, [])

  useEffect(() => {
    let alive = true
    let timer
    const tick = async () => {
      await load()
      if (alive && pollMs) timer = setTimeout(tick, pollMs)
    }
    setState((s) => ({ ...s, loading: true }))
    tick()
    return () => {
      alive = false
      clearTimeout(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return { ...state, reload: load, setData: (data) => setState((s) => ({ ...s, data })) }
}

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
  )
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!mq) return
    const on = () => setReduced(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return reduced
}

// Count a number up from 0 in `ms` (matrix cells, 400 ms). Static when motion is reduced.
export function useCountUp(value, ms = 400) {
  const reduced = usePrefersReducedMotion()
  const [shown, setShown] = useState(reduced ? value : 0)
  useEffect(() => {
    if (reduced || typeof value !== 'number') {
      setShown(value)
      return
    }
    let raf
    const start = performance.now()
    const step = (now) => {
      const t = Math.min(1, (now - start) / ms)
      setShown(Math.round(value * t))
      if (t < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [value, ms, reduced])
  return shown
}

// Seconds since mount, for the real onboarding timer.
export function useElapsed(running = true) {
  const startRef = useRef(Date.now())
  const [ms, setMs] = useState(0)
  useEffect(() => {
    if (!running) return
    const id = setInterval(() => setMs(Date.now() - startRef.current), 250)
    return () => clearInterval(id)
  }, [running])
  return ms
}
