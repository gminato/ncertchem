import { describe, expect, it } from 'vitest'
import {
  SOLUBILITY_SCROLLY_STEPS,
  clampStep,
} from '@/lib/chem/c12-u10-s6-vitamins'

describe('U10-S6 Scrolly 1 (vitamin-solubility-storage) steps', () => {
  it('matches the 4 MDX steps and clamps out-of-range indices safely', () => {
    expect(SOLUBILITY_SCROLLY_STEPS).toBe(4)
    for (let i = 0; i < SOLUBILITY_SCROLLY_STEPS; i++) {
      expect(clampStep(i, SOLUBILITY_SCROLLY_STEPS)).toBe(i)
    }
    expect(clampStep(-3, SOLUBILITY_SCROLLY_STEPS)).toBe(0)
    expect(clampStep(4, SOLUBILITY_SCROLLY_STEPS)).toBe(3)
    expect(clampStep(Number.NaN, SOLUBILITY_SCROLLY_STEPS)).toBe(0)
  })
})
