import { describe, expect, it } from 'vitest'
import { SMath, snap } from './stable-math'

describe('snap', () => {
  it('passes zero, infinities and NaN through', () => {
    expect(snap(0)).toBe(0)
    expect(Object.is(snap(-0), -0)).toBe(true)
    expect(snap(Infinity)).toBe(Infinity)
    expect(snap(-Infinity)).toBe(-Infinity)
    expect(snap(NaN)).toBeNaN()
  })

  it('keeps about 9.6 significant digits, across the whole exponent range', () => {
    for (const x of [Math.PI, -Math.E, 1e-300, 6.02214076e23, 34.641016151377556, 5e-324]) {
      expect(Math.abs(snap(x) - x)).toBeLessThanOrEqual(Math.abs(x) * 2.4e-10 + 5e-324)
    }
  })

  it('maps values one bit apart to the same number (what server and browser need to agree)', () => {
    const buf = new Float64Array(1)
    const lo = new Uint32Array(buf.buffer)
    let agree = 0
    for (let i = 1; i <= 10000; i++) {
      buf[0] = i * 0.731 - 3650
      if ((lo[0] & 0xfffff) === 0xfffff) continue // a value one bit below a snapping boundary: rare, skipped
      const a = buf[0]
      lo[0] += 1
      if (snap(a) === snap(buf[0])) agree++
    }
    expect(agree).toBeGreaterThan(9990)
  })

  it('is exact on values that are already short', () => {
    expect(snap(0.5)).toBe(0.5)
    expect(snap(-40)).toBe(-40)
    expect(snap(1)).toBe(1)
  })
})

describe('SMath', () => {
  it('matches Math to 1e-9 relative', () => {
    for (let x = -6; x <= 6; x += 0.37) {
      expect(SMath.sin(x)).toBeCloseTo(Math.sin(x), 9)
      expect(SMath.cos(x)).toBeCloseTo(Math.cos(x), 9)
      expect(SMath.atan2(x, 1.3)).toBeCloseTo(Math.atan2(x, 1.3), 9)
      expect(SMath.exp(x) / Math.exp(x)).toBeCloseTo(1, 9)
      expect(SMath.pow(10, x) / 10 ** x).toBeCloseTo(1, 9)
    }
    expect(SMath.log10(1000)).toBe(3)
  })

  it('squares exactly', () => {
    expect(SMath.pow(1.1, 2)).toBe(1.1 * 1.1)
  })
})
