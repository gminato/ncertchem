import { describe, expect, it } from 'vitest'
import {
  CLASSIFICATION_STEP_ALTS,
  CLASSIFICATION_STEP_COUNT,
  STEP_0_HYDRATE_RULE,
  STEP_1_HYDROLYSIS_TIERS,
  STEP_3_TABLE_10_1,
  clampClassificationStep,
} from './classification-steps'

describe('classification-steps', () => {
  it('defines 4 steps with matching aria alt labels and clamps bounds safely', () => {
    expect(CLASSIFICATION_STEP_COUNT).toBe(4)
    expect(CLASSIFICATION_STEP_ALTS).toHaveLength(CLASSIFICATION_STEP_COUNT)
    expect(clampClassificationStep(-2)).toBe(0)
    expect(clampClassificationStep(9)).toBe(3)
    expect(clampClassificationStep(Number.NaN)).toBe(0)
  })

  it('captures acetic acid and rhamnose hydrate exceptions accurately', () => {
    expect(STEP_0_HYDRATE_RULE.aceticAcid.fitsFormula).toBe(true)
    expect(STEP_0_HYDRATE_RULE.aceticAcid.isCarbohydrate).toBe(false)
    expect(STEP_0_HYDRATE_RULE.rhamnose.fitsFormula).toBe(false)
    expect(STEP_0_HYDRATE_RULE.rhamnose.isCarbohydrate).toBe(true)
  })

  it('includes all three hydrolysis tiers and all five NCERT Table 10.1 rows (C3-C7)', () => {
    expect(STEP_1_HYDROLYSIS_TIERS.map((c) => c.id)).toEqual([
      'monosaccharides',
      'oligosaccharides',
      'polysaccharides',
    ])
    expect(STEP_3_TABLE_10_1.map((r) => r.carbonAtoms)).toEqual([3, 4, 5, 6, 7])
    expect(STEP_3_TABLE_10_1[3].aldehyde).toBe('Aldohexose')
    expect(STEP_3_TABLE_10_1[3].ketone).toBe('Ketohexose')
  })
})
