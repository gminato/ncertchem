import { describe, expect, it } from 'vitest'
import {
  AMINE_BP_SOLUBILITY_STEP_COUNT,
  AMINE_BP_SOLUBILITY_STEP_TITLES,
  BP_AXIS_MAX_K,
  BP_AXIS_MIN_K,
  BP_LADDER_COMPOUNDS,
  BP_LADDER_GAPS,
  SOLUBILITY_EN_N,
  SOLUBILITY_EN_O,
  SOLUBILITY_HEXANAMINE,
  SOLUBILITY_METHANAMINE,
} from './amine-bp-solubility-steps'

describe('amine-bp-solubility-trends Scrolly steps', () => {
  it('matches the 4 MDX Steps', () => {
    expect(AMINE_BP_SOLUBILITY_STEP_COUNT).toBe(4)
    expect(AMINE_BP_SOLUBILITY_STEP_TITLES).toHaveLength(4)
  })

  it('orders all 5 Table 9.2 compounds inside the 290-400 K ladder range', () => {
    expect(BP_LADDER_COMPOUNDS).toHaveLength(5)
    expect(BP_LADDER_COMPOUNDS.map((c) => c.bpK)).toEqual([300.8, 310.5, 329.3, 350.8, 390.3])
    for (const c of BP_LADDER_COMPOUNDS) {
      expect(c.bpK).toBeGreaterThan(BP_AXIS_MIN_K)
      expect(c.bpK).toBeLessThan(BP_AXIS_MAX_K)
    }
    expect(BP_LADDER_GAPS.alcoholVsPrimaryAmineK).toBe(39.5)
    expect(BP_LADDER_GAPS.isomericAmineSpreadK).toBe(40.3)
  })

  it('tracks lower vs higher amine water solubility and electronegativities', () => {
    expect(SOLUBILITY_EN_N).toBe(3.0)
    expect(SOLUBILITY_EN_O).toBe(3.5)
    expect(SOLUBILITY_METHANAMINE.waterSolubilityPct).toBeGreaterThan(SOLUBILITY_HEXANAMINE.waterSolubilityPct)
    expect(SOLUBILITY_HEXANAMINE.hydrophobicLevel).toBeGreaterThan(SOLUBILITY_METHANAMINE.hydrophobicLevel)
  })
})
