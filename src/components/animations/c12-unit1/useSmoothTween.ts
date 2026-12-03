'use client'

import { useTweenedNumber as useBaseTweenedNumber } from '@/components/animations/unit5/gibbs/useTweenedNumber'

/**
 * Smooth Scrolly numeric tween for Class 12 Units 1-3: stretches short 0.38-0.65s
 * transitions to a calmer 0.9-1.4s glide while capping at 1.45s so scroll-settle tests
 * remain deterministic.
 */
export function useTweenedNumber(target: number, reducedMotion: boolean, duration = 1.0): number {
  const smoothDuration = duration > 1.45 ? duration : Math.min(1.45, Math.max(0.9, duration * 1.75))
  return useBaseTweenedNumber(target, reducedMotion, smoothDuration)
}
