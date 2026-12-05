export interface LinkClickInfo {
  button: number
  metaKey: boolean
  ctrlKey: boolean
  shiftKey: boolean
  altKey: boolean
  defaultPrevented: boolean
  href: string | null
  target: string | null
  download: boolean
  rel: string | null
}

export type LinkNavigationKind = 'navigate' | 'same-route' | 'ignore'

/**
 * Classifies a click on an anchor element to decide whether Next.js will start
 * a client-side route navigation.
 */
export function classifyLinkNavigation(
  info: LinkClickInfo,
  currentHref: string
): LinkNavigationKind {
  if (
    info.button !== 0 ||
    info.metaKey ||
    info.ctrlKey ||
    info.shiftKey ||
    info.altKey ||
    info.defaultPrevented
  ) {
    return 'ignore'
  }

  const rawHref = info.href?.trim()
  if (!rawHref || info.download) {
    return 'ignore'
  }

  if (info.target && info.target !== '_self') {
    return 'ignore'
  }

  if (info.rel && info.rel.split(/\s+/).includes('external')) {
    return 'ignore'
  }

  if (rawHref.startsWith('#')) {
    return 'ignore'
  }

  let currentUrl: URL
  let nextUrl: URL
  try {
    currentUrl = new URL(currentHref)
    nextUrl = new URL(rawHref, currentUrl)
  } catch {
    return 'ignore'
  }

  if (nextUrl.origin !== currentUrl.origin) {
    return 'ignore'
  }

  if (nextUrl.pathname === currentUrl.pathname && nextUrl.search === currentUrl.search) {
    if (nextUrl.hash && nextUrl.hash !== currentUrl.hash) {
      return 'ignore'
    }
    return 'same-route'
  }

  return 'navigate'
}

export type ProgressPhase = 'idle' | 'loading' | 'completing' | 'fading'

export interface ProgressSnapshot {
  readonly phase: ProgressPhase
  readonly progress: number
}

export const IDLE_SNAPSHOT: ProgressSnapshot = Object.freeze({
  phase: 'idle',
  progress: 0,
})

export interface NavigationProgressOptions {
  initialProgress?: number
  maxTrickleProgress?: number
  trickleStepFactor?: number
  trickleIntervalMs?: number
  completeHoldMs?: number
  fadeDurationMs?: number
  safetyTimeoutMs?: number
}

export interface NavigationProgressController {
  start: () => void
  complete: () => void
  destroy: () => void
  getSnapshot: () => ProgressSnapshot
  subscribe: (listener: () => void) => () => void
}

const DEFAULT_OPTIONS: Required<NavigationProgressOptions> = {
  initialProgress: 0.14,
  maxTrickleProgress: 0.92,
  trickleStepFactor: 0.16,
  trickleIntervalMs: 180,
  completeHoldMs: 180,
  fadeDurationMs: 220,
  safetyTimeoutMs: 15_000,
}

/**
 * Timer-driven state machine for the top navigation progress bar.
 * Emits referentially stable snapshots suitable for `useSyncExternalStore`.
 */
export function createNavigationProgressController(
  options: NavigationProgressOptions = {}
): NavigationProgressController {
  const cfg = { ...DEFAULT_OPTIONS, ...options }
  const listeners = new Set<() => void>()

  let snapshot: ProgressSnapshot = IDLE_SNAPSHOT
  let trickleTimer: ReturnType<typeof setInterval> | null = null
  let fadeTimer: ReturnType<typeof setTimeout> | null = null
  let idleTimer: ReturnType<typeof setTimeout> | null = null
  let safetyTimer: ReturnType<typeof setTimeout> | null = null

  const clearTimers = () => {
    if (trickleTimer !== null) {
      clearInterval(trickleTimer)
      trickleTimer = null
    }
    if (fadeTimer !== null) {
      clearTimeout(fadeTimer)
      fadeTimer = null
    }
    if (idleTimer !== null) {
      clearTimeout(idleTimer)
      idleTimer = null
    }
    if (safetyTimer !== null) {
      clearTimeout(safetyTimer)
      safetyTimer = null
    }
  }

  const emit = (next: ProgressSnapshot) => {
    if (next.phase === snapshot.phase && next.progress === snapshot.progress) {
      return
    }
    snapshot = next
    for (const listener of listeners) {
      listener()
    }
  }

  const complete = () => {
    if (snapshot.phase !== 'loading') {
      return
    }
    clearTimers()
    emit({ phase: 'completing', progress: 1 })

    fadeTimer = setTimeout(() => {
      fadeTimer = null
      emit({ phase: 'fading', progress: 1 })
    }, cfg.completeHoldMs)

    idleTimer = setTimeout(() => {
      idleTimer = null
      emit(IDLE_SNAPSHOT)
    }, cfg.completeHoldMs + cfg.fadeDurationMs)
  }

  const start = () => {
    clearTimers()
    emit({ phase: 'loading', progress: cfg.initialProgress })

    trickleTimer = setInterval(() => {
      if (snapshot.phase !== 'loading') {
        if (trickleTimer !== null) {
          clearInterval(trickleTimer)
          trickleTimer = null
        }
        return
      }
      const remaining = cfg.maxTrickleProgress - snapshot.progress
      if (remaining <= 0.001) {
        if (trickleTimer !== null) {
          clearInterval(trickleTimer)
          trickleTimer = null
        }
        return
      }
      const step = Math.max(0.005, remaining * cfg.trickleStepFactor)
      const nextProgress = Math.min(cfg.maxTrickleProgress, snapshot.progress + step)
      emit({ phase: 'loading', progress: nextProgress })
    }, cfg.trickleIntervalMs)

    safetyTimer = setTimeout(() => {
      safetyTimer = null
      complete()
    }, cfg.safetyTimeoutMs)
  }

  const destroy = () => {
    clearTimers()
  }

  const subscribe = (listener: () => void) => {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  }

  const getSnapshot = () => snapshot

  return {
    start,
    complete,
    destroy,
    getSnapshot,
    subscribe,
  }
}
