import { describe, expect, it } from 'vitest'
import { FRUCTOSE_STEP_ALTS, FRUCTOSE_STEP_COUNT, FRUCTOSE_STEP_DATA } from './fructose-steps'

describe('fructose-steps', () => {
  it('defines 4 steps with matching alt texts', () => {
    expect(FRUCTOSE_STEP_COUNT).toBe(4)
    expect(FRUCTOSE_STEP_ALTS).toHaveLength(FRUCTOSE_STEP_COUNT)
  })

  it('captures NCERT D-(-)-fructose rotation, furan vs pyran atom counts, and alpha/beta C-2 orientation', () => {
    expect(FRUCTOSE_STEP_DATA.specificRotationDeg).toBe(-92.4)
    expect(FRUCTOSE_STEP_DATA.furan.carbonAtoms).toBe(4)
    expect(FRUCTOSE_STEP_DATA.furan.oxygenAtoms).toBe(1)
    expect(FRUCTOSE_STEP_DATA.pyran.carbonAtoms).toBe(5)
    expect(FRUCTOSE_STEP_DATA.pyran.oxygenAtoms).toBe(1)
    expect(FRUCTOSE_STEP_DATA.alpha.c2HaworthOhPosition).toBe('down')
    expect(FRUCTOSE_STEP_DATA.beta.c2HaworthOhPosition).toBe('up')
  })
})
