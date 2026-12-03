'use client'

import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import {
  clamp01,
  lerp,
  quadPoint,
  segmentProgress,
  smooth01,
  type Point2D,
} from '../c12-unit6/motion'

export { clamp01, lerp, quadPoint, segmentProgress, smooth01, type Point2D }

/**
 * Unit 5 smooth state tween: defaults to 1.2s with symmetric `power2.inOut` easing
 * so orbital level splits, colour shifts, and bar transitions glide without snapping.
 */
export function useTween<T extends Record<string, number>>(
  target: T,
  reducedMotion: boolean,
  duration = 1.2,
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
 * Unit 5 one-shot 0 -> 1 progress ramp via GSAP whenever `playKey` changes.
 * Uses symmetric `sine.inOut` / `power2.inOut` easing and longer default duration
 * so sequential reveals accelerate gently and never feel punchy or sudden.
 */
export function useProgressPlay(
  playKey: string | number,
  reducedMotion: boolean,
  duration = 2.0,
  ease = 'power2.inOut',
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
      ease,
      onUpdate: () => setProgress(holder.p),
    })
    return () => {
      call.kill()
      tween.kill()
    }
  }, [playKey, reducedMotion, duration, ease])

  return progress
}

/**
 * Unit 5 calm ambient 0..1 cycle loop when `active` is true and `reducedMotion` is false.
 */
export function useAmbientCycle(
  active: boolean,
  reducedMotion: boolean,
  periodSeconds = 3.8,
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
