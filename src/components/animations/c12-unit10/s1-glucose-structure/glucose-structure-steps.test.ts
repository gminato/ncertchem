import { describe, expect, it } from 'vitest'
import {
  GLUCOSE_EVIDENCE_DATA,
  GLUCOSE_STRUCTURE_STEP_ALTS,
  GLUCOSE_STRUCTURE_STEP_COUNT,
  clampGlucoseStructureStep,
} from './glucose-structure-steps'

describe('glucose-structure-steps', () => {
  it('defines 5 steps with matching alt descriptions and safe clamping', () => {
    expect(GLUCOSE_STRUCTURE_STEP_COUNT).toBe(5)
    expect(GLUCOSE_STRUCTURE_STEP_ALTS).toHaveLength(GLUCOSE_STRUCTURE_STEP_COUNT)
    expect(clampGlucoseStructureStep(-1)).toBe(0)
    expect(clampGlucoseStructureStep(10)).toBe(4)
  })

  it('references all six NCERT open-chain evidence reactions accurately', () => {
    expect(GLUCOSE_EVIDENCE_DATA.hiReaction.productName).toBe('n-Hexane')
    expect(GLUCOSE_EVIDENCE_DATA.oximeReaction.productName).toBe('Glucose oxime')
    expect(GLUCOSE_EVIDENCE_DATA.cyanohydrinReaction.productName).toBe('Glucose cyanohydrin')
    expect(GLUCOSE_EVIDENCE_DATA.bromineReaction.productName).toBe('Gluconic acid')
    expect(GLUCOSE_EVIDENCE_DATA.acetylationReaction.productName).toBe('Glucose pentaacetate')
    expect(GLUCOSE_EVIDENCE_DATA.nitricReaction.productName).toBe('Saccharic acid')
  })

  it('tracks Fischer structures I, II, III and D/L independence rule', () => {
    expect(GLUCOSE_EVIDENCE_DATA.fischerStructures.map((s) => s.romanNumeral)).toEqual(['I', 'II', 'III'])
    expect(GLUCOSE_EVIDENCE_DATA.configuration.independenceRule).toContain('no fixed relation')
  })
})
