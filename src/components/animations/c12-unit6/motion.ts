'use client'

import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'

export interface Point2D {
  x: number
  y: number
}

/** Clamps a number cleanly into [0, 1]. */
export function clamp01(t: number): number {
  if (t <= 0) return 0
  if (t >= 1) return 1
  return t
}

/** Linearly interpolates between a and b at progress t in [0, 1]. */
export function lerp(a: number, b: number, t: number): number {
  const c = clamp01(t)
  return a + (b - a) * c
}

/** Maps a master progress p in [0, 1] into a local sub-window [start, end]. */
export function segmentProgress(progress: number, start: number, end: number): number {
  if (end <= start) return progress >= end ? 1 : 0
  return clamp01((progress - start) / (end - start))
}

/** Smooth Hermite interpolation over [0, 1]. */
export function smooth01(t: number): number {
  const c = clamp01(t)
  return c * c * (3 - 2 * c)
}

/** Point along a quadratic Bezier curve P0 -> P1 -> P2 at parameter t in [0, 1]. */
export function quadPoint(p0: Point2D, p1: Point2D, p2: Point2D, t: number): Point2D {
  const c = clamp01(t)
  const u = 1 - c
  return {
    x: u * u * p0.x + 2 * u * c * p1.x + c * c * p2.x,
    y: u * u * p0.y + 2 * u * c * p1.y + c * c * p2.y,
  }
}

/**
 * Tweens a flat numeric object to `target` via GSAP whenever values change.
 * Jumps cleanly via a zero-delay GSAP tick when `reducedMotion` is true.
 */
export function useTween<T extends Record<string, number>>(
  target: T,
  reducedMotion: boolean,
  duration = 0.75,
  ease = 'power2.inOut',
): T {
  const [initial] = useState<T>(() => ({ ...target }))
  const live = useRef<T>(initial)
  const [view, setView] = useState<T>(initial)
  const targetKey = JSON.stringify(target)

  useEffect(() => {
    const state = live.current
    const render = () => setView({ ...state })
    if (reducedMotion) {
      Object.assign(state, target)
      const redraw = gsap.delayedCall(0, render)
      return () => {
        redraw.kill()
      }
    }
    const tween = gsap.to(state, {
      ...target,
      duration,
      ease,
      onUpdate: render,
    })
    return () => {
      tween.kill()
    }
    // `targetKey` tracks value changes cleanly without object-identity churn.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetKey, reducedMotion, duration, ease])

  return view
}

/**
 * Plays a one-shot 0 -> 1 progress ramp via GSAP whenever `playKey` changes.
 * Resolves immediately at 1 under `reducedMotion` so final frames stay deterministic.
 */
export function useProgressPlay(
  playKey: string | number,
  reducedMotion: boolean,
  duration = 1.15,
): number {
  const [progress, setProgress] = useState(() => (reducedMotion ? 1 : 0))
  const stateRef = useRef({ p: reducedMotion ? 1 : 0 })

  useEffect(() => {
    const holder = stateRef.current
    if (reducedMotion) {
      holder.p = 1
      const call = gsap.delayedCall(0, () => setProgress(1))
      return () => {
        call.kill()
      }
    }
    holder.p = 0
    const call = gsap.delayedCall(0, () => setProgress(0))
    const tween = gsap.to(holder, {
      p: 1,
      duration,
      ease: 'power2.out',
      onUpdate: () => setProgress(holder.p),
    })
    return () => {
      call.kill()
      tween.kill()
    }
  }, [playKey, reducedMotion, duration])

  return progress
}

/**
 * Runs a smooth 0..1 cyclic animation loop on requestAnimationFrame when
 * `active` is true and `reducedMotion` is false. Returns `restPhase` otherwise.
 */
export function useAmbientCycle(
  active: boolean,
  reducedMotion: boolean,
  periodSeconds = 3.2,
  restPhase = 0.35,
): number {
  const [phase, setPhase] = useState(restPhase)
  const phaseRef = useRef(restPhase)

  useEffect(() => {
    if (!active || reducedMotion) {
      const call = gsap.delayedCall(0, () => setPhase(restPhase))
      return () => {
        call.kill()
      }
    }
    let rafId = 0
    let lastMs = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastMs) / 1000)
      lastMs = now
      phaseRef.current = (phaseRef.current + dt / periodSeconds) % 1
      setPhase(phaseRef.current)
      rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [active, reducedMotion, periodSeconds, restPhase])

  return phase
}
