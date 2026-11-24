import { describe, expect, it } from 'vitest'
import {
  PYRAMIDAL_STEP_ALTS,
  PYRAMIDAL_STEP_COUNT,
  STEP_0_AMMONIA_TO_METHANAMINE,
  STEP_1_TRIMETHYLAMINE,
  STEP_2_CLASS_CARDS,
  STEP_3_SIMPLE_MIXED_AND_TRAP,
  STEP_4_ARYL_AND_BIO,
} from './amine-pyramidal-steps'

describe('amine-pyramidal-steps', () => {
  it('defines 5 steps with matching alt descriptions', () => {
    expect(PYRAMIDAL_STEP_COUNT).toBe(5)
    expect(PYRAMIDAL_STEP_ALTS).toHaveLength(PYRAMIDAL_STEP_COUNT)
  })

  it('matches NCERT Fig. 9.1 trimethylamine 108° bond angle and 109.5° reference', () => {
    expect(STEP_1_TRIMETHYLAMINE.bondAngleDeg).toBe(108)
    expect(STEP_1_TRIMETHYLAMINE.tetrahedralDeg).toBe(109.5)
    expect(STEP_1_TRIMETHYLAMINE.hybridisation).toBe('sp³')
    expect(STEP_1_TRIMETHYLAMINE.cNBonds).toBe(3)
    expect(STEP_1_TRIMETHYLAMINE.nHBonds).toBe(0)
  })

  it('keeps C-N + N-H = 3 across all classification cards and methanamine', () => {
    expect(STEP_0_AMMONIA_TO_METHANAMINE.cNBonds + STEP_0_AMMONIA_TO_METHANAMINE.nHBonds).toBe(3)
    for (const card of STEP_2_CLASS_CARDS) {
      expect(card.cNBonds + card.nHBonds).toBe(3)
      expect(card.isCarbonArm.filter(Boolean)).toHaveLength(card.cNBonds)
    }
  })

  it('classifies propan-2-amine as 1° despite its branched isopropyl carbon', () => {
    expect(STEP_3_SIMPLE_MIXED_AND_TRAP.trap.iupac).toBe('Propan-2-amine')
    expect(STEP_3_SIMPLE_MIXED_AND_TRAP.trap.amineClass).toBe('1°')
    expect(STEP_3_SIMPLE_MIXED_AND_TRAP.trap.cNBonds).toBe(1)
    expect(STEP_3_SIMPLE_MIXED_AND_TRAP.trap.nHBonds).toBe(2)
  })

  it('includes arylamine aniline and NCERT Unit 9 biological/medicinal examples', () => {
    expect(STEP_4_ARYL_AND_BIO.arylName).toBe('Aniline')
    expect(STEP_4_ARYL_AND_BIO.bioCards).toHaveLength(2)
    expect(STEP_4_ARYL_AND_BIO.bioCards[0].feature).toContain('2°')
    expect(STEP_4_ARYL_AND_BIO.bioCards[1].feature).toContain('3°')
  })
})
