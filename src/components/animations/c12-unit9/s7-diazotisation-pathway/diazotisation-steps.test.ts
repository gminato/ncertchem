import { describe, expect, it } from 'vitest'
import {
  DIAZOTISATION_STEP_COUNT,
  DIAZOTISATION_STEPS,
  getDiazotisationStep,
} from './diazotisation-steps'

describe('diazotisation-pathway Scrolly steps', () => {
  it('defines four steps matching the MDX scrolly and NCERT 273-278 K window', () => {
    expect(DIAZOTISATION_STEP_COUNT).toBe(4)
    expect(DIAZOTISATION_STEPS).toHaveLength(4)
    expect(DIAZOTISATION_STEPS.map((s) => s.index)).toEqual([0, 1, 2, 3])
    for (const s of DIAZOTISATION_STEPS) {
      expect(s.temperatureWindowK).toEqual([273, 278])
    }
  })

  it('shows 1st HCl equivalent in Step 1 and full 2 equivalents from Step 2 onward', () => {
    expect(DIAZOTISATION_STEPS[0].hclEquivShown).toBe(1)
    expect(DIAZOTISATION_STEPS[1].hclEquivShown).toBe(2)
    expect(DIAZOTISATION_STEPS[2].hclEquivShown).toBe(2)
    expect(DIAZOTISATION_STEPS[3].hclEquivShown).toBe(2)
  })

  it('clamps out-of-range step indices safely', () => {
    expect(getDiazotisationStep(-5).index).toBe(0)
    expect(getDiazotisationStep(12).index).toBe(3)
    expect(getDiazotisationStep(1.7).index).toBe(1)
  })
})
