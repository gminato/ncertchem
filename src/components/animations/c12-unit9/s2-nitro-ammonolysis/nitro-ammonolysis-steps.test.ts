import { describe, expect, it } from 'vitest'
import {
  NITRO_AMMONOLYSIS_DATA,
  NITRO_AMMONOLYSIS_STEPS,
  NITRO_AMMONOLYSIS_VIEW_HEIGHT,
  NITRO_AMMONOLYSIS_VIEW_WIDTH,
} from './nitro-ammonolysis-steps'

describe('nitro-ammonolysis-steps', () => {
  it('defines 4 steps matching the 4 MDX Scrolly steps with valid viewBox geometry', () => {
    expect(NITRO_AMMONOLYSIS_STEPS).toHaveLength(4)
    expect(NITRO_AMMONOLYSIS_VIEW_WIDTH).toBe(580)
    expect(NITRO_AMMONOLYSIS_VIEW_HEIGHT).toBe(410)
    for (let i = 0; i < NITRO_AMMONOLYSIS_STEPS.length; i++) {
      expect(NITRO_AMMONOLYSIS_STEPS[i].index).toBe(i)
      expect(NITRO_AMMONOLYSIS_STEPS[i].ariaLabel.length).toBeGreaterThan(30)
    }
  })

  it('uses NCERT 373 K ammonolysis temperature and RI > RBr > RCl reactivity order', () => {
    expect(NITRO_AMMONOLYSIS_DATA.ammonolysisTempK).toBe(373)
    expect(NITRO_AMMONOLYSIS_DATA.halideOrder).toBe('RI > RBr > RCl')
    expect(NITRO_AMMONOLYSIS_DATA.halides.map((h) => h.id)).toEqual(['RI', 'RBr', 'RCl'])
  })
})
