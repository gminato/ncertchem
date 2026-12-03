import { describe, expect, it } from 'vitest'
import { NCERT_10_2_3_PROTEIN_STRUCTURES } from '@/lib/chem/ncert-c12-unit10-data'
import {
  HIERARCHY_TIER_PILLS,
  PROTEIN_HIERARCHY_STEP_ALTS,
  PROTEIN_HIERARCHY_STEP_COUNT,
  STEP_0_PRIMARY_SEQUENCE,
  STEP_3_TERTIARY_FORCES,
  STEP_4_QUATERNARY,
} from './protein-hierarchy-steps'

describe('protein-hierarchy-steps', () => {
  it('defines 5 steps matching all 4 levels plus both 2° subtypes', () => {
    expect(PROTEIN_HIERARCHY_STEP_COUNT).toBe(5)
    expect(HIERARCHY_TIER_PILLS).toHaveLength(5)
    expect(PROTEIN_HIERARCHY_STEP_ALTS).toHaveLength(5)
  })

  it('illustrates single amino-acid substitution in primary sequence', () => {
    expect(STEP_0_PRIMARY_SEQUENCE.nativeSequence).toHaveLength(7)
    expect(STEP_0_PRIMARY_SEQUENCE.mutatedSequence).toHaveLength(7)
    const idx = STEP_0_PRIMARY_SEQUENCE.mutatedIndex
    expect(STEP_0_PRIMARY_SEQUENCE.nativeSequence[idx]).not.toBe(STEP_0_PRIMARY_SEQUENCE.mutatedSequence[idx])
  })

  it('lists all four NCERT 2°/3° stabilising forces', () => {
    expect(NCERT_10_2_3_PROTEIN_STRUCTURES[2].stabilisingForces).toHaveLength(4)
    expect(STEP_3_TERTIARY_FORCES.forces).toHaveLength(4)
    const joined = STEP_3_TERTIARY_FORCES.forces.map((f) => f.name).join(' ')
    expect(joined).toContain('Hydrogen')
    expect(joined).toContain('Disulphide')
    expect(joined).toContain('van der Waals')
    expect(joined).toContain('Electrostatic')
  })

  it('matches NCERT Figs. 10.3 and 10.4 haemoglobin quaternary assembly', () => {
    expect(STEP_4_QUATERNARY.subunits).toBe(4)
    expect(STEP_4_QUATERNARY.subunitTypes).toBe(2)
    expect(STEP_4_QUATERNARY.haemeGroups).toBe(4)
  })
})
