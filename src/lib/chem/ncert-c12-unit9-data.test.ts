import { describe, expect, it } from 'vitest'
import { iupacNameFromSmiles } from './iupac-organic'
import { molecularFormula, parseSmiles } from './molecule-parse'
import {
  NCERT_9_10_DIAZONIUM_SYNTHESIS_IMPORTANCE,
  NCERT_9_2_CLASSIFICATION,
  NCERT_9_3_TEXT_AMINES,
  NCERT_9_4_HALIDE_REACTIVITY_ORDER,
  NCERT_9_4_PREPARATIONS,
  NCERT_9_5_PHYSICAL_PROPERTIES,
  NCERT_9_6_ANILINE_EAS,
  NCERT_9_6_ANILINE_NITRATION_ISOMERS,
  NCERT_9_6_BASICITY_ORDERS,
  NCERT_9_6_HINSBERG_MODERN_REAGENT,
  NCERT_9_6_HINSBERG_TEST,
  NCERT_9_6_REACTIONS,
  NCERT_9_7_TO_9_8_DIAZONIUM,
  NCERT_9_9_DIAZONIUM_REACTIONS,
  NCERT_9_INTRO_APPLICATIONS,
  NCERT_AMMONIA_PKB,
  NCERT_FIG_9_1_TRIMETHYLAMINE,
  NCERT_TABLE_9_1,
  NCERT_TABLE_9_2,
  NCERT_TABLE_9_3,
  NCERT_UNIT9_NOTES,
  NCERT_UNIT9_PKB_WITH_AMMONIA,
} from './ncert-c12-unit9-data'

function nominalMolarMass(smiles: string): number {
  const weights: Record<string, number> = { C: 12, H: 1, N: 14, O: 16 }
  const formula = molecularFormula(parseSmiles(smiles))
  return [...formula.matchAll(/([A-Z][a-z]?)(\d*)/g)].reduce(
    (sum, [, el, count]) => sum + weights[el] * (count ? Number(count) : 1),
    0
  )
}

describe('Fig. 9.1 geometry, Section 9.2 classification and intro', () => {
  it('captures exact pyramidal sp3 trimethylamine geometry from Fig. 9.1', () => {
    expect(NCERT_FIG_9_1_TRIMETHYLAMINE.nitrogenHybridisation).toBe('sp³')
    expect(NCERT_FIG_9_1_TRIMETHYLAMINE.geometry).toBe('pyramidal')
    expect(NCERT_FIG_9_1_TRIMETHYLAMINE.lonePairsOnN).toBe(1)
    expect(NCERT_FIG_9_1_TRIMETHYLAMINE.bondAngleLabel).toBe('C–N–C')
    expect(NCERT_FIG_9_1_TRIMETHYLAMINE.bondAngleDeg).toBe(108)
    expect(NCERT_FIG_9_1_TRIMETHYLAMINE.tetrahedralAngleDeg).toBe(109.5)
    expect(NCERT_FIG_9_1_TRIMETHYLAMINE.bondAngleDeg).toBeLessThan(
      NCERT_FIG_9_1_TRIMETHYLAMINE.tetrahedralAngleDeg
    )
    expect(molecularFormula(parseSmiles(NCERT_FIG_9_1_TRIMETHYLAMINE.smiles))).toBe('C3H9N')
  })

  it('defines 1°, 2° and 3° amine classes and opening highlights', () => {
    expect(NCERT_9_2_CLASSIFICATION).toHaveLength(3)
    expect(NCERT_9_2_CLASSIFICATION.map((c) => [c.amineClass, c.replacedHydrogens, c.nHydrogens])).toEqual([
      ['1°', 1, 2],
      ['2°', 2, 1],
      ['3°', 3, 0],
    ])
    expect(NCERT_9_INTRO_APPLICATIONS.length).toBeGreaterThanOrEqual(5)
  })
})

describe('Table 9.1 and Section 9.3 nomenclature', () => {
  it('contains all 12 Table 9.1 rows (8 alkylamines, 4 arylamines) and 3 text amines with valid SMILES', () => {
    expect(NCERT_TABLE_9_1).toHaveLength(12)
    expect(NCERT_TABLE_9_1.filter((r) => r.category === 'alkylamine')).toHaveLength(8)
    expect(NCERT_TABLE_9_1.filter((r) => r.category === 'arylamine')).toHaveLength(4)
    expect(NCERT_9_3_TEXT_AMINES).toHaveLength(3)

    for (const row of [...NCERT_TABLE_9_1, ...NCERT_9_3_TEXT_AMINES]) {
      expect(row.unicode.trim().length).toBeGreaterThan(0)
      expect(row.ce.trim().length).toBeGreaterThan(0)
      expect(row.iupac.trim().length).toBeGreaterThan(0)
      expect(() => parseSmiles(row.smiles)).not.toThrow()
    }
  })

  it('matches molecular formulas and primary amine IUPAC checks where supported by iupac-organic', () => {
    const byIupac = new Map(
      [...NCERT_TABLE_9_1, ...NCERT_9_3_TEXT_AMINES].map((r) => [r.iupac, r])
    )
    expect(molecularFormula(parseSmiles(byIupac.get('Ethanamine')!.smiles))).toBe('C2H7N')
    expect(molecularFormula(parseSmiles(byIupac.get('N-Methylethanamine')!.smiles))).toBe('C3H9N')
    expect(molecularFormula(parseSmiles(byIupac.get('N,N-Diethylbutan-1-amine')!.smiles))).toBe('C8H19N')
    expect(molecularFormula(parseSmiles(byIupac.get('Prop-2-en-1-amine')!.smiles))).toBe('C3H7N')
    expect(molecularFormula(parseSmiles(byIupac.get('Hexane-1,6-diamine')!.smiles))).toBe('C6H16N2')
    expect(molecularFormula(parseSmiles(byIupac.get('Benzenamine')!.smiles))).toBe('C6H7N')
    expect(molecularFormula(parseSmiles(byIupac.get('2-Methylaniline')!.smiles))).toBe('C7H9N')
    expect(molecularFormula(parseSmiles(byIupac.get('4-Bromobenzenamine')!.smiles))).toBe('C6H6BrN')
    expect(molecularFormula(parseSmiles(byIupac.get('N,N-Dimethylbenzenamine')!.smiles))).toBe('C8H11N')

    // Primary aliphatic monoamines supported directly by iupacNameFromSmiles
    expect(iupacNameFromSmiles(byIupac.get('Methanamine')!.smiles)).toBe('methanamine')
    expect(iupacNameFromSmiles(byIupac.get('Propan-1-amine')!.smiles)).toBe('propan-1-amine')
    expect(iupacNameFromSmiles(byIupac.get('Propan-2-amine')!.smiles)).toBe('propan-2-amine')
    expect(iupacNameFromSmiles(byIupac.get('Prop-2-en-1-amine')!.smiles)).toBe('prop-2-en-1-amine')
  })
})

describe('Section 9.4 preparation of amines', () => {
  it('records all 6 NCERT methods with exact reagents, temperatures and scope limits', () => {
    expect(NCERT_9_4_PREPARATIONS).toHaveLength(6)
    expect(NCERT_9_4_PREPARATIONS.map((m) => m.methodNumber)).toEqual([1, 2, 3, 4, 5, 6])
    expect(NCERT_9_4_HALIDE_REACTIVITY_ORDER).toBe('RI > RBr > RCl')

    const byId = new Map(NCERT_9_4_PREPARATIONS.map((m) => [m.id, m]))
    expect(byId.get('ammonolysis-halides')!.temperatureK).toBe(373)
    expect(byId.get('nitro-reduction')!.note).toContain('FeCl₂')
    expect(byId.get('nitrile-reduction')!.carbonChange).toContain('+1')
    expect(byId.get('gabriel-phthalimide')!.majorProducts).toContain('1° aliphatic')
    expect(byId.get('gabriel-phthalimide')!.limitations).toContain('aryl halides')
    expect(byId.get('hoffmann-bromamide')!.carbonChange).toContain('−1')
  })
})

describe('Table 9.2 boiling points and Section 9.5 physical properties', () => {
  it('matches every printed Table 9.2 entry, molar mass and boiling point from p-08.png', () => {
    expect(NCERT_TABLE_9_2).toHaveLength(5)
    expect(
      NCERT_TABLE_9_2.map((r) => ({
        slNo: r.slNo,
        compoundPrinted: r.compoundPrinted,
        molarMass: r.molarMass,
        bpK: r.bpK,
      }))
    ).toEqual([
      { slNo: 1, compoundPrinted: 'n-C₄H₉NH₂', molarMass: 73, bpK: 350.8 },
      { slNo: 2, compoundPrinted: '(C₂H₅)₂NH', molarMass: 73, bpK: 329.3 },
      { slNo: 3, compoundPrinted: 'C₂H₅N(CH₃)₂', molarMass: 73, bpK: 310.5 },
      { slNo: 4, compoundPrinted: 'C₂H₅CH(CH₃)₂', molarMass: 72, bpK: 300.8 },
      { slNo: 5, compoundPrinted: 'n-C₄H₉OH', molarMass: 74, bpK: 390.3 },
    ])

    for (const row of NCERT_TABLE_9_2) {
      expect(nominalMolarMass(row.smiles)).toBe(row.molarMass)
    }
  })

  it('orders boiling points: alcohol > 1° amine > 2° amine > 3° amine > alkane', () => {
    const bp = new Map(NCERT_TABLE_9_2.map((r) => [r.compoundClass, r.bpK]))
    expect(bp.get('alcohol')!).toBeGreaterThan(bp.get('1° amine')!)
    expect(bp.get('1° amine')!).toBeGreaterThan(bp.get('2° amine')!)
    expect(bp.get('2° amine')!).toBeGreaterThan(bp.get('3° amine')!)
    expect(bp.get('3° amine')!).toBeGreaterThan(bp.get('alkane')!)

    expect(NCERT_9_5_PHYSICAL_PROPERTIES.electronegativity.nitrogen).toBe(3.0)
    expect(NCERT_9_5_PHYSICAL_PROPERTIES.electronegativity.oxygen).toBe(3.5)
    expect(NCERT_9_5_PHYSICAL_PROPERTIES.isomericAmineBpOrder).toBe('Primary > Secondary > Tertiary')
  })
})

describe('Table 9.3 aqueous pKb values and basicity orders', () => {
  it('matches all 10 Table 9.3 rows and ammonia pKb 4.75 with valid SMILES', () => {
    expect(NCERT_TABLE_9_3).toHaveLength(10)
    expect(NCERT_UNIT9_PKB_WITH_AMMONIA).toHaveLength(11)
    expect(NCERT_AMMONIA_PKB.pKb).toBe(4.75)

    expect(NCERT_TABLE_9_3.map((r) => [r.name, r.printed])).toEqual([
      ['Methanamine', '3.38'],
      ['N-Methylmethanamine', '3.27'],
      ['N,N-Dimethylmethanamine', '4.22'],
      ['Ethanamine', '3.29'],
      ['N-Ethylethanamine', '3.00'],
      ['N,N-Diethylethanamine', '3.25'],
      ['Benzenamine', '9.38'],
      ['Phenylmethanamine', '4.70'],
      ['N-Methylaniline', '9.30'],
      ['N,N-Dimethylaniline', '8.92'],
    ])

    for (const row of NCERT_UNIT9_PKB_WITH_AMMONIA) {
      expect(() => parseSmiles(row.smiles)).not.toThrow()
      expect(Number(row.printed)).toBeCloseTo(row.pKb, 6)
    }
  })

  it('ranks aqueous basicity strictly by increasing pKb for methyl, ethyl and aryl series', () => {
    const pkb = new Map(NCERT_UNIT9_PKB_WITH_AMMONIA.map((r) => [r.name, r.pKb]))

    // Ethyl series in aqueous phase: (C2H5)2NH > (C2H5)3N > C2H5NH2 > NH3
    expect(pkb.get('N-Ethylethanamine')!).toBeLessThan(pkb.get('N,N-Diethylethanamine')!)
    expect(pkb.get('N,N-Diethylethanamine')!).toBeLessThan(pkb.get('Ethanamine')!)
    expect(pkb.get('Ethanamine')!).toBeLessThan(pkb.get('Ammonia')!)

    // Methyl series in aqueous phase: (CH3)2NH > CH3NH2 > (CH3)3N > NH3
    expect(pkb.get('N-Methylmethanamine')!).toBeLessThan(pkb.get('Methanamine')!)
    expect(pkb.get('Methanamine')!).toBeLessThan(pkb.get('N,N-Dimethylmethanamine')!)
    expect(pkb.get('N,N-Dimethylmethanamine')!).toBeLessThan(pkb.get('Ammonia')!)

    // Phenylmethanamine vs ammonia vs arylamines
    expect(pkb.get('Phenylmethanamine')!).toBeLessThan(pkb.get('Ammonia')!)
    expect(pkb.get('Ammonia')!).toBeLessThan(pkb.get('N,N-Dimethylaniline')!)
    expect(pkb.get('N,N-Dimethylaniline')!).toBeLessThan(pkb.get('N-Methylaniline')!)
    expect(pkb.get('N-Methylaniline')!).toBeLessThan(pkb.get('Benzenamine')!)

    // Overall aqueous pKb order across all 11 bases (strongest to weakest)
    const sorted = [...NCERT_UNIT9_PKB_WITH_AMMONIA]
      .sort((a, b) => a.pKb - b.pKb)
      .map((r) => r.name)
    expect(sorted).toEqual([
      'N-Ethylethanamine',
      'N,N-Diethylethanamine',
      'N-Methylmethanamine',
      'Ethanamine',
      'Methanamine',
      'N,N-Dimethylmethanamine',
      'Phenylmethanamine',
      'Ammonia',
      'N,N-Dimethylaniline',
      'N-Methylaniline',
      'Benzenamine',
    ])

    // Gas-phase and resonance metadata
    expect(NCERT_9_6_BASICITY_ORDERS.gasPhase.generalOrder).toBe('3° > 2° > 1° > NH₃')
    expect(NCERT_9_6_BASICITY_ORDERS.arylaminesVsAmmonia.anilineResonanceStructures).toBe(5)
    expect(NCERT_9_6_BASICITY_ORDERS.arylaminesVsAmmonia.aniliniumResonanceStructures).toBe(2)
  })
})

describe('Section 9.6 reactions, Hinsberg test and aniline EAS', () => {
  it('captures Section 9.6 chemical reactions and Hinsberg distinction for 1°, 2° and 3° amines', () => {
    expect(NCERT_9_6_REACTIONS).toHaveLength(6)
    expect(new Set(NCERT_9_6_REACTIONS.map((r) => r.id)).size).toBe(6)

    const nitrousAromatic = NCERT_9_6_REACTIONS.find((r) => r.id === 'nitrous-acid-aromatic')!
    expect(nitrousAromatic.temperatureK).toEqual([273, 278])

    expect(NCERT_9_6_HINSBERG_TEST).toHaveLength(3)
    expect(NCERT_9_6_HINSBERG_TEST.map((h) => [h.amineClass, h.reactsWithHinsberg, h.hasAcidicNH, h.alkaliSolubility])).toEqual([
      ['1°', true, true, 'Soluble in alkali'],
      ['2°', true, false, 'Insoluble in alkali'],
      ['3°', false, false, 'No reaction with reagent'],
    ])
    expect(NCERT_9_6_HINSBERG_MODERN_REAGENT).toBe('p-Toluenesulphonyl chloride')
  })

  it('captures exact aniline nitration percentages (51 / 47 / 2) and all 6 EAS records', () => {
    expect(NCERT_9_6_ANILINE_NITRATION_ISOMERS).toHaveLength(3)
    expect(NCERT_9_6_ANILINE_NITRATION_ISOMERS.map((i) => [i.isomer, i.percent])).toEqual([
      ['para', 51],
      ['meta', 47],
      ['ortho', 2],
    ])
    const totalPct = NCERT_9_6_ANILINE_NITRATION_ISOMERS.reduce((s, i) => s + i.percent, 0)
    expect(totalPct).toBe(100)
    for (const iso of NCERT_9_6_ANILINE_NITRATION_ISOMERS) {
      expect(molecularFormula(parseSmiles(iso.smiles))).toBe('C6H6N2O2')
    }

    expect(NCERT_9_6_ANILINE_EAS).toHaveLength(6)
    for (const eas of NCERT_9_6_ANILINE_EAS) {
      if (eas.majorProductSmiles !== null) {
        expect(() => parseSmiles(eas.majorProductSmiles!)).not.toThrow()
      }
    }
    const sulphonation = NCERT_9_6_ANILINE_EAS.find((r) => r.id === 'aniline-sulphonation')!
    expect(sulphonation.temperatureK).toEqual([453, 473])
    expect(sulphonation.products).toContain('Zwitterion'.toLowerCase())
    const fc = NCERT_9_6_ANILINE_EAS.find((r) => r.id === 'aniline-friedel-crafts-failure')!
    expect(fc.reagents).toContain('AlCl₃')
  })
})

describe('Sections 9.7–9.10 diazonium salts and coupling reactions', () => {
  it('captures diazonium stability, diazotisation conditions and all 13 reactions with valid product SMILES', () => {
    expect(NCERT_9_7_TO_9_8_DIAZONIUM.stability.temperatureRangeK).toEqual([273, 278])
    expect(NCERT_9_7_TO_9_8_DIAZONIUM.stability.arenediazoniumResonanceStructures).toBe(4)
    expect(NCERT_9_7_TO_9_8_DIAZONIUM.preparationDiazotisation.temperatureK).toEqual([273, 278])
    for (const ex of NCERT_9_7_TO_9_8_DIAZONIUM.generalFormula.namedExamples) {
      expect(molecularFormula(parseSmiles(ex.cationSmiles))).toBe('C6H5N2+')
    }

    expect(NCERT_9_9_DIAZONIUM_REACTIONS).toHaveLength(13)
    expect(new Set(NCERT_9_9_DIAZONIUM_REACTIONS.map((r) => r.id)).size).toBe(13)
    expect(NCERT_9_9_DIAZONIUM_REACTIONS.filter((r) => r.namedReaction === 'Sandmeyer reaction')).toHaveLength(3)
    expect(NCERT_9_9_DIAZONIUM_REACTIONS.filter((r) => r.namedReaction === 'Gattermann reaction')).toHaveLength(2)
    expect(NCERT_9_9_DIAZONIUM_REACTIONS.filter((r) => r.category === 'B-retention-coupling')).toHaveLength(2)

    for (const rxn of NCERT_9_9_DIAZONIUM_REACTIONS) {
      expect(() => parseSmiles(rxn.productSmiles)).not.toThrow()
    }

    const ohHydrolysis = NCERT_9_9_DIAZONIUM_REACTIONS.find((r) => r.id === 'replacement-oh-hydrolysis')!
    expect(ohHydrolysis.temperatureK).toBe(283)

    const phenolCoupling = NCERT_9_9_DIAZONIUM_REACTIONS.find((r) => r.id === 'azo-coupling-phenol')!
    expect(phenolCoupling.majorProduct).toBe('p-Hydroxyazobenzene')
    expect(phenolCoupling.dyeColour).toBe('Orange dye')
    expect(phenolCoupling.medium).toContain('OH⁻')
    expect(molecularFormula(parseSmiles(phenolCoupling.productSmiles))).toBe('C12H10N2O')

    const anilineCoupling = NCERT_9_9_DIAZONIUM_REACTIONS.find((r) => r.id === 'azo-coupling-aniline')!
    expect(anilineCoupling.majorProduct).toBe('p-Aminoazobenzene')
    expect(anilineCoupling.dyeColour).toBe('Yellow dye')
    expect(anilineCoupling.medium).toContain('H⁺')
    expect(molecularFormula(parseSmiles(anilineCoupling.productSmiles))).toBe('C12H11N3')

    expect(NCERT_9_10_DIAZONIUM_SYNTHESIS_IMPORTANCE.introducedGroups).toHaveLength(7)
    expect(NCERT_UNIT9_NOTES.length).toBeGreaterThanOrEqual(7)
  })
})
