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
} from './motion'

export { clamp01, lerp, quadPoint, segmentProgress, smooth01, type Point2D }

/**
 * Smooth Scrolly state tween for Units 6-8: scales short durations upward and
 * defaults to symmetric `power2.inOut` easing so transitions glide smoothly.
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

  const smoothDuration = Math.max(duration * 1.65, 0.75)
  const smoothEase = ease === 'power2.out' ? 'power2.inOut' : ease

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
      duration: smoothDuration,
      ease: smoothEase,
      onUpdate: render,
    })
    return () => {
      tween.kill()
    }
    // `targetKey` tracks value changes cleanly without object-identity churn.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetKey, reducedMotion, smoothDuration, smoothEase])

  return view
}

/**
 * Smooth Scrolly 0 -> 1 progress ramp for Units 6-8: extends duration and uses
 * symmetric `power2.inOut` easing so step reveals accelerate gently instead of punching.
 */
export function useProgressPlay(
  playKey: string | number,
  reducedMotion: boolean,
  duration = 1.15,
): number {
  const [progress, setProgress] = useState(() => (reducedMotion ? 1 : 0))
  const stateRef = useRef({ p: reducedMotion ? 1 : 0 })
  const smoothDuration = Math.max(duration * 1.65, 1.8)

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
      duration: smoothDuration,
      ease: 'power2.inOut',
      onUpdate: () => setProgress(holder.p),
    })
    return () => {
      call.kill()
      tween.kill()
    }
  }, [playKey, reducedMotion, smoothDuration])

  return progress
}

/**
 * Calm ambient 0..1 cycle loop for Units 6-8 Scrolly panels.
 */
export function useAmbientCycle(
  active: boolean,
  reducedMotion: boolean,
  periodSeconds = 3.2,
  restPhase = 0.35,
): number {
  const [phase, setPhase] = useState(restPhase)
  const phaseRef = useRef(restPhase)
  const smoothPeriod = Math.max(periodSeconds * 1.3, 3.6)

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
      phaseRef.current = (phaseRef.current + dt / smoothPeriod) % 1
      setPhase(phaseRef.current)
      rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [active, reducedMotion, smoothPeriod, restPhase])

  return phase
}
