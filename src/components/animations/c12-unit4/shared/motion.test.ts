import { describe, expect, it } from 'vitest'
import { clamp01, easeInOutQuad, easeOutCubic, staggerProgress, subProgress } from './motion'

describe('Unit 4 shared motion helpers', () => {
  it('clamps progress cleanly into [0, 1]', () => {
    expect(clamp01(-0.5)).toBe(0)
    expect(clamp01(0.42)).toBe(0.42)
    expect(clamp01(1.8)).toBe(1)
    expect(clamp01(Number.NaN)).toBe(0)
  })

  it('maps sub-windows accurately', () => {
    expect(subProgress(0.2, 0.2, 0.6)).toBe(0)
    expect(subProgress(0.4, 0.2, 0.6)).toBeCloseTo(0.5)
    expect(subProgress(0.6, 0.2, 0.6)).toBe(1)
    expect(subProgress(0.9, 0.2, 0.6)).toBe(1)
  })

  it('staggers items monotonically so the last item finishes at progress = 1', () => {
    expect(staggerProgress(0, 0, 5, 0.4)).toBe(0)
    expect(staggerProgress(1, 4, 5, 0.4)).toBe(1)
    const p0 = staggerProgress(0.5, 0, 5, 0.4)
    const p2 = staggerProgress(0.5, 2, 5, 0.4)
    const p4 = staggerProgress(0.5, 4, 5, 0.4)
    expect(p0).toBeGreaterThanOrEqual(p2)
    expect(p2).toBeGreaterThanOrEqual(p4)
  })

  it('easings stay bounded at endpoints', () => {
    expect(easeOutCubic(0)).toBe(0)
    expect(easeOutCubic(1)).toBe(1)
    expect(easeOutCubic(0.5)).toBeGreaterThan(0.5)
    expect(easeInOutQuad(0)).toBe(0)
    expect(easeInOutQuad(0.5)).toBeCloseTo(0.5)
    expect(easeInOutQuad(1)).toBe(1)
  })
})
