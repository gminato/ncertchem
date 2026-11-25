import { describe, expect, it } from 'vitest'
import {
  DISACCHARIDE_STEP_ALTS,
  DISACCHARIDE_STEP_COUNT,
  DISACCHARIDE_STEP_DATA,
} from './disaccharides-steps'

describe('disaccharides-steps', () => {
  it('defines 4 steps with matching alt texts', () => {
    expect(DISACCHARIDE_STEP_COUNT).toBe(4)
    expect(DISACCHARIDE_STEP_ALTS).toHaveLength(DISACCHARIDE_STEP_COUNT)
  })

  it('captures NCERT sucrose non-reducing state and invert sugar rotations', () => {
    expect(DISACCHARIDE_STEP_DATA.sucrose.isReducing).toBe(false)
    expect(DISACCHARIDE_STEP_DATA.sucrose.glucoseSpecificRotationDeg).toBe(52.5)
    expect(DISACCHARIDE_STEP_DATA.sucrose.fructoseSpecificRotationDeg).toBe(-92.4)
  })

  it('captures reducing status of maltose and lactose', () => {
    expect(DISACCHARIDE_STEP_DATA.maltose.isReducing).toBe(true)
    expect(DISACCHARIDE_STEP_DATA.lactose.isReducing).toBe(true)
    expect(DISACCHARIDE_STEP_DATA.lactose.commonAlias).toBe('Milk sugar')
  })
})
