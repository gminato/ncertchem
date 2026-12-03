import { describe, expect, it } from 'vitest'
import { clamp01, lerp, quadPoint, segmentProgress, smooth01 } from './motion'

describe('c12-unit6 shared motion helpers', () => {
  it('clamps values to [0, 1] and interpolates linearly', () => {
    expect(clamp01(-0.4)).toBe(0)
    expect(clamp01(0.45)).toBe(0.45)
    expect(clamp01(1.8)).toBe(1)

    expect(lerp(10, 50, 0)).toBe(10)
    expect(lerp(10, 50, 0.25)).toBe(20)
    expect(lerp(10, 50, 2)).toBe(50)
  })

  it('maps sub-windows cleanly via segmentProgress and smooth01', () => {
    expect(segmentProgress(0.1, 0.2, 0.6)).toBe(0)
    expect(segmentProgress(0.4, 0.2, 0.6)).toBeCloseTo(0.5, 6)
    expect(segmentProgress(0.8, 0.2, 0.6)).toBe(1)
    expect(smooth01(0)).toBe(0)
    expect(smooth01(0.5)).toBe(0.5)
    expect(smooth01(1)).toBe(1)
  })

  it('evaluates quadratic Bezier endpoints and midpoint correctly', () => {
    const p0 = { x: 0, y: 0 }
    const p1 = { x: 50, y: -40 }
    const p2 = { x: 100, y: 0 }
    expect(quadPoint(p0, p1, p2, 0)).toEqual(p0)
    expect(quadPoint(p0, p1, p2, 1)).toEqual(p2)
    expect(quadPoint(p0, p1, p2, 0.5)).toEqual({ x: 50, y: -20 })
  })
})
