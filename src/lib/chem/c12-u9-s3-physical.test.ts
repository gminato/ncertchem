import { describe, expect, it } from 'vitest'
import { molecularFormula } from './molecule-parse'
import {
  BP_PRESET_TEMPS_K,
  EN_NITROGEN,
  EN_OXYGEN,
  ROOM_TEMP_K,
  SOLUBILITY_COMPOUNDS,
  TABLE_9_2_ASCENDING,
  TABLE_9_2_COMPOUNDS,
  TABLE_9_2_GAPS,
  boilingSummary,
  getFilteredTable92Compounds,
  getSolubilityEntry,
  getTable92Compound,
  phaseAtTemperature,
  solubilitySummary,
} from './c12-u9-s3-physical'

describe('Class 12 Unit 9 Section 9.5 physical properties model', () => {
  it('reproduces all 5 NCERT Table 9.2 rows and exact temperature gaps', () => {
    expect(TABLE_9_2_COMPOUNDS.map((c) => [c.slNo, c.formulaUnicode, c.molarMass, c.bpK])).toEqual([
      [1, 'n-C₄H₉NH₂', 73, 350.8],
      [2, '(C₂H₅)₂NH', 73, 329.3],
      [3, 'C₂H₅N(CH₃)₂', 73, 310.5],
      [4, 'C₂H₅CH(CH₃)₂', 72, 300.8],
      [5, 'n-C₄H₉OH', 74, 390.3],
    ])

    expect(TABLE_9_2_ASCENDING.map((c) => c.bpK)).toEqual([300.8, 310.5, 329.3, 350.8, 390.3])
    expect(TABLE_9_2_GAPS).toEqual({
      alcoholVsPrimaryAmineK: 39.5,
      isomericAmineSpreadK: 40.3,
      primaryVsSecondaryK: 21.5,
      secondaryVsTertiaryK: 18.8,
      tertiaryVsAlkaneK: 9.7,
    })
    expect(EN_NITROGEN).toBe(3.0)
    expect(EN_OXYGEN).toBe(3.5)
    expect(BP_PRESET_TEMPS_K).toEqual([298, 320, 360])
  })

  it('filters isomeric 73 u amines cleanly in 1° > 2° > 3° order', () => {
    const amines = getFilteredTable92Compounds('isomeric-amines')
    expect(amines.map((c) => [c.compoundClass, c.bpK])).toEqual([
      ['3° amine', 310.5],
      ['2° amine', 329.3],
      ['1° amine', 350.8],
    ])
    expect(amines.map((c) => c.donorsPerMolecule)).toEqual([0, 1, 2])
  })

  it('computes liquid vs vapour phase cleanly across temperatures', () => {
    const c1 = getTable92Compound('butan-1-amine')
    const c3 = getTable92Compound('n-n-dimethylethanamine')
    const alc = getTable92Compound('butan-1-ol')

    expect(phaseAtTemperature(c3, ROOM_TEMP_K).isVapour).toBe(false)
    expect(phaseAtTemperature(c3, 310.5).isVapour).toBe(true)
    expect(phaseAtTemperature(c3, 320).isVapour).toBe(true)
    expect(phaseAtTemperature(c1, 320).isVapour).toBe(false)
    expect(phaseAtTemperature(c1, 360).isVapour).toBe(true)
    expect(phaseAtTemperature(alc, 360).isVapour).toBe(false)
    expect(phaseAtTemperature(alc, 390.3).isVapour).toBe(true)
  })

  it('validates SMILES and solubility properties without inventing unprinted boiling points', () => {
    for (const c of TABLE_9_2_COMPOUNDS) {
      expect(molecularFormula(c.graph).length).toBeGreaterThan(0)
    }
    for (const s of SOLUBILITY_COMPOUNDS) {
      expect(molecularFormula(s.graph).length).toBeGreaterThan(0)
    }

    const ch3nh2 = getSolubilityEntry('methanamine')
    const butan1amine = getSolubilityEntry('butan-1-amine')
    const butan1ol = getSolubilityEntry('butan-1-ol')
    const dimethylethanamine = getSolubilityEntry('n-n-dimethylethanamine')
    const hexylamine = getSolubilityEntry('hexan-1-amine')
    const aniline = getSolubilityEntry('aniline')

    expect(ch3nh2.table92BpK).toBeNull()
    expect(ch3nh2.waterSolubilityPct).toBeGreaterThan(butan1amine.waterSolubilityPct)
    expect(butan1ol.waterSolubilityPct).toBeGreaterThan(butan1amine.waterSolubilityPct)
    expect(butan1amine.waterSolubilityPct).toBeGreaterThan(hexylamine.waterSolubilityPct)
    expect(dimethylethanamine.donorsToWater).toBe(0)
    expect(dimethylethanamine.acceptorsFromWater).toBe(1)
    expect(aniline.table92BpK).toBeNull()

    expect(boilingSummary(getTable92Compound('butan-1-amine'), 360, 'all')).toContain('350.8 K')
    expect(boilingSummary(getTable92Compound('n-ethylethanamine'), 320, 'isomeric-amines')).toContain('329.3 K')
    expect(solubilitySummary(aniline, 'fresh')).toContain('colourless')
    expect(solubilitySummary(aniline, 'air-stored')).toContain('atmospheric oxidation')
  })
})
