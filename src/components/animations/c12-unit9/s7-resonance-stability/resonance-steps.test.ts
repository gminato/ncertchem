import { describe, expect, it } from 'vitest'
import {
  DIAZONIUM_RESONANCE_STEP_COUNT,
  DIAZONIUM_RESONANCE_STEPS,
  getDiazoniumResonanceStep,
} from './resonance-steps'

describe('diazonium-resonance-stability Scrolly steps', () => {
  it('defines five steps matching the MDX scrolly', () => {
    expect(DIAZONIUM_RESONANCE_STEP_COUNT).toBe(5)
    expect(DIAZONIUM_RESONANCE_STEPS).toHaveLength(5)
    expect(DIAZONIUM_RESONANCE_STEPS.map((s) => s.index)).toEqual([0, 1, 2, 3, 4])
  })

  it('disperses positive charge strictly across inner N and ortho/para carbons (never meta)', () => {
    const hybridStep = DIAZONIUM_RESONANCE_STEPS[4]
    expect(hybridStep.positiveSites).toEqual(['inner-N', 'C-2', 'C-4', 'C-6'])
    for (const step of DIAZONIUM_RESONANCE_STEPS) {
      for (const m of step.metaPositions) {
        expect(step.positiveSites).not.toContain(m)
      }
    }
  })

  it('clamps out-of-range step indices safely', () => {
    expect(getDiazoniumResonanceStep(-2).index).toBe(0)
    expect(getDiazoniumResonanceStep(99).index).toBe(4)
    expect(getDiazoniumResonanceStep(2.8).index).toBe(2)
  })
})
