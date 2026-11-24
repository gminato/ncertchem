import { describe, expect, it } from 'vitest'
import {
  ACID_LEWIS_SCROLLY_STEPS,
  BROMINATION_SCROLLY_STEPS,
  clampStep,
} from '@/lib/chem/c12-u9-s6-aniline-eas'

describe('U9-S6 Scrolly step counts and clamping', () => {
  it('matches the 5 MDX steps in aniline-bromination-protection', () => {
    expect(BROMINATION_SCROLLY_STEPS).toBe(5)
    for (let i = 0; i < BROMINATION_SCROLLY_STEPS; i++) {
      expect(clampStep(i, BROMINATION_SCROLLY_STEPS)).toBe(i)
    }
    expect(clampStep(-1, BROMINATION_SCROLLY_STEPS)).toBe(0)
    expect(clampStep(5, BROMINATION_SCROLLY_STEPS)).toBe(4)
  })

  it('matches the 5 MDX steps in aniline-acid-lewis-traps', () => {
    expect(ACID_LEWIS_SCROLLY_STEPS).toBe(5)
    for (let i = 0; i < ACID_LEWIS_SCROLLY_STEPS; i++) {
      expect(clampStep(i, ACID_LEWIS_SCROLLY_STEPS)).toBe(i)
    }
    expect(clampStep(-1, ACID_LEWIS_SCROLLY_STEPS)).toBe(0)
    expect(clampStep(5, ACID_LEWIS_SCROLLY_STEPS)).toBe(4)
  })
})
