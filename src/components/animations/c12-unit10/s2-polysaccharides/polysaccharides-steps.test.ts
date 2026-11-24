import { describe, expect, it } from 'vitest'
import {
  POLYSACCHARIDE_STEP_ALTS,
  POLYSACCHARIDE_STEP_COUNT,
  POLYSACCHARIDE_STEP_DATA,
} from './polysaccharides-steps'

describe('polysaccharides-steps', () => {
  it('defines 4 steps with matching alt descriptions', () => {
    expect(POLYSACCHARIDE_STEP_COUNT).toBe(4)
    expect(POLYSACCHARIDE_STEP_ALTS).toHaveLength(POLYSACCHARIDE_STEP_COUNT)
  })

  it('matches NCERT starch percentages and amylose unit count', () => {
    expect(POLYSACCHARIDE_STEP_DATA.amylose.starchPercentRange).toEqual([15, 20])
    expect(POLYSACCHARIDE_STEP_DATA.amylose.unitCountRange).toEqual([200, 1000])
    expect(POLYSACCHARIDE_STEP_DATA.amylose.waterSolubility).toBe('soluble')
    expect(POLYSACCHARIDE_STEP_DATA.amylopectin.starchPercentRange).toEqual([80, 85])
    expect(POLYSACCHARIDE_STEP_DATA.amylopectin.waterSolubility).toBe('insoluble')
  })

  it('captures glycogen animal starch and cellulose beta-1,4 properties', () => {
    expect(POLYSACCHARIDE_STEP_DATA.glycogen.alias).toBe('Animal starch')
    expect(POLYSACCHARIDE_STEP_DATA.glycogen.occurrence).toContain('yeast and fungi')
    expect(POLYSACCHARIDE_STEP_DATA.cellulose.anomerType).toBe('β')
    expect(POLYSACCHARIDE_STEP_DATA.cellulose.occurrence).toContain('Exclusively in plants')
  })
})
