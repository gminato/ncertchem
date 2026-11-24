import { describe, expect, it } from 'vitest'
import {
  DEFICIENCY_SCROLLY_STEPS,
  clampStep,
} from '@/lib/chem/c12-u10-s6-vitamins'

describe('U10-S6 Scrolly 2 (vitamin-deficiency-body-map) steps', () => {
  it('matches the 4 MDX steps and clamps out-of-range indices safely', () => {
    expect(DEFICIENCY_SCROLLY_STEPS).toBe(4)
    for (let i = 0; i < DEFICIENCY_SCROLLY_STEPS; i++) {
      expect(clampStep(i, DEFICIENCY_SCROLLY_STEPS)).toBe(i)
    }
    expect(clampStep(-1, DEFICIENCY_SCROLLY_STEPS)).toBe(0)
    expect(clampStep(9, DEFICIENCY_SCROLLY_STEPS)).toBe(3)
    expect(clampStep(2.8, DEFICIENCY_SCROLLY_STEPS)).toBe(2)
  })
})
