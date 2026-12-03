'use client'

import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { SMath } from '@/lib/stable-math'

/** Clamp a numeric value to [0, 1]. */
export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.min(1, Math.max(0, value))
}

/** Map overall progress [0, 1] into a sub-window [start, end] -> [0, 1]. */
export function subProgress(progress: number, start: number, end: number): number {
  if (end <= start) return progress >= end ? 1 : 0
  return clamp01((progress - start) / (end - start))
}

/** Cubic ease-out for smooth SVG geometric growth. */
export function easeOutCubic(t: number): number {
  const u = clamp01(t)
  return 1 - (1 - u) * (1 - u) * (1 - u)
}

/** Quadratic ease-in-out for smooth state morphing. */
export function easeInOutQuad(t: number): number {
  const u = clamp01(t)
  return u < 0.5 ? 2 * u * u : 1 - SMath.pow(-2 * u + 2, 2) / 2
}

/**
 * Staggered reveal progress [0, 1] for item `index` out of `total` across overall `progress`.
 * Each item takes `window` of the total timeline; items start evenly spaced so the last finishes at 1.
 */
export function staggerProgress(progress: number, index: number, total: number, window = 0.35): number {
  if (total <= 1) return clamp01(progress / Math.max(window, 0.01))
  const w = clamp01(window)
  const stride = (1 - w) / (total - 1)
  const start = index * stride
  return subProgress(progress, start, start + w)
}

/**
 * Sweeps a progress value from 0 to 1 whenever `step` changes (including initial mount).
 * Under `reducedMotion` it returns 1 immediately so deterministic final frames render cleanly.
 */
export function useStepSweep(
  step: number,
  reducedMotion: boolean,
  duration = 1.15,
  ease = 'power2.inOut'
): number {
  const [progress, setProgress] = useState(reducedMotion ? 1 : 0)
  const smoothDuration = Math.max(duration * 1.55, 1.85)
  const smoothEase = ease === 'power2.out' ? 'power2.inOut' : ease

  useEffect(() => {
    if (reducedMotion) return
    const state = { p: 0 }
    const tween = gsap.fromTo(
      state,
      { p: 0 },
      {
        p: 1,
        duration: smoothDuration,
        ease: smoothEase,
        onUpdate: () => setProgress(state.p),
      }
    )
    return () => {
      tween.kill()
    }
  }, [step, reducedMotion, smoothDuration, smoothEase])

  return reducedMotion ? 1 : progress
}

/**
 * Tweens a flat numeric state object from its current values to `target` whenever `target` changes.
 * Mirrors Class 11 Unit 2's `useTweenedValues` pattern, safely handling React 19 + reduced motion.
 */
export function useTweenedValues<T extends Record<string, number>>(
  target: T,
  reducedMotion: boolean,
  duration = 1.25,
  ease = 'power2.inOut'
): T {
  const key = JSON.stringify(target)
  const [live] = useState<T>(() => ({ ...target }))
  const [view, setView] = useState<T>(() => ({ ...target }))
  const smoothDuration = Math.max(duration * 1.4, 1.15)

  useEffect(() => {
    if (reducedMotion) {
      Object.assign(live, target)
      return
    }
    const tween = gsap.to(live, {
      ...target,
      duration: smoothDuration,
      ease,
      onUpdate: () => setView({ ...live }),
    })
    return () => {
      tween.kill()
    }
    // `target` values are tracked via `key`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, reducedMotion, smoothDuration, ease])

  return reducedMotion ? target : view
}

/**
 * Continuous cyclic phase in [0, 1) driven by `gsap.ticker` when `active && !reducedMotion`.
 * Returns `fallbackPhase` when paused or under reduced motion.
 */
export function useAmbientLoop(
  active: boolean,
  reducedMotion: boolean,
  periodSec = 3.8,
  fallbackPhase = 0
): number {
  const phaseRef = useRef(fallbackPhase)
  const [phase, setPhase] = useState(fallbackPhase)
  const smoothPeriod = Math.max(periodSec * 1.3, 3.8)

  useEffect(() => {
    if (!active || reducedMotion) return
    const safePeriod = Math.max(0.2, smoothPeriod)
    const tick = (_time: number, deltaMs: number) => {
      phaseRef.current = (phaseRef.current + deltaMs / 1000 / safePeriod) % 1
      setPhase(phaseRef.current)
    }
    gsap.ticker.add(tick)
    return () => {
      gsap.ticker.remove(tick)
    }
  }, [active, reducedMotion, smoothPeriod])

  return !active || reducedMotion ? fallbackPhase : phase
}
