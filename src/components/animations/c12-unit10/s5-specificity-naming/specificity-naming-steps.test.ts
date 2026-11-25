import { describe, expect, it } from 'vitest'
import {
  SPECIFICITY_NAMING_STEP_COUNT,
  SPECIFICITY_NAMING_STEPS,
  getSpecificityNamingStep,
} from './specificity-naming-steps'

describe('specificity-naming-steps', () => {
  it('defines 4 ordered NCERT Section 10.3 specificity and naming steps', () => {
    expect(SPECIFICITY_NAMING_STEP_COUNT).toBe(4)
    expect(SPECIFICITY_NAMING_STEPS).toHaveLength(4)
    expect(SPECIFICITY_NAMING_STEPS.map((s) => s.index)).toEqual([0, 1, 2, 3])
  })

  it('clamps out-of-range step indices safely', () => {
    expect(getSpecificityNamingStep(-2).index).toBe(0)
    expect(getSpecificityNamingStep(99).index).toBe(3)
  })

  it('cites maltase, oxidoreductases, and denaturation accurately', () => {
    expect(getSpecificityNamingStep(0).title).toContain('Globular')
    expect(getSpecificityNamingStep(1).footer).toContain('2 C₆H₁₂O₆')
    expect(getSpecificityNamingStep(2).title).toContain('Oxidoreductase')
    expect(getSpecificityNamingStep(3).footer).toContain('1°')
  })
})
