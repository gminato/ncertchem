import { describe, expect, it } from 'vitest'
import { NCERT_9_6_BASICITY_ORDERS, NCERT_AMMONIA_PKB, NCERT_TABLE_9_3 } from './ncert-c12-unit9-data'
import {
  SUBSTITUTED_ANILINES,
  evaluateExtraction,
  getSeriesItems,
  getSubstitutedAniline,
} from './c12-u9-s4-basicity'

describe('c12-u9-s4 basicity & extraction model', () => {
  it('matches exact NCERT Table 9.3 aqueous pKb order for methyl amines', () => {
    const items = getSeriesItems('methyl', 'aqueous')
    expect(items.map((x) => x.entry.unicode)).toEqual(['(CH₃)₂NH', 'CH₃NH₂', '(CH₃)₃N', 'NH₃'])
    expect(items.map((x) => x.entry.printed)).toEqual(['3.27', '3.38', '4.22', '4.75'])
    expect(items.map((x) => x.cationHBonds)).toEqual([2, 3, 1, 4])
  })

  it('matches exact NCERT Table 9.3 aqueous pKb order for ethyl amines', () => {
    const items = getSeriesItems('ethyl', 'aqueous')
    expect(items.map((x) => x.entry.unicode)).toEqual(['(C₂H₅)₂NH', '(C₂H₅)₃N', 'C₂H₅NH₂', 'NH₃'])
    expect(items.map((x) => x.entry.printed)).toEqual(['3.00', '3.25', '3.29', '4.75'])
    expect(items.map((x) => x.cationHBonds)).toEqual([2, 1, 3, 4])
  })

  it('orders both methyl and ethyl series strictly as 3° > 2° > 1° > NH3 in the gas phase', () => {
    const methylGas = getSeriesItems('methyl', 'gas')
    const ethylGas = getSeriesItems('ethyl', 'gas')
    expect(methylGas.map((x) => x.entry.amineClass)).toEqual(['3°', '2°', '1°', 'ammonia'])
    expect(ethylGas.map((x) => x.entry.amineClass)).toEqual(['3°', '2°', '1°', 'ammonia'])
    expect(methylGas.map((x) => x.entry.unicode)).toEqual(['(CH₃)₃N', '(CH₃)₂NH', 'CH₃NH₂', 'NH₃'])
    expect(ethylGas.map((x) => x.entry.unicode)).toEqual(['(C₂H₅)₃N', '(C₂H₅)₂NH', 'C₂H₅NH₂', 'NH₃'])
  })

  it('covers all Table 9.3 rows + NH3 across the comparator series', () => {
    const seen = new Set<string>()
    for (const series of ['methyl', 'ethyl', 'aryl'] as const) {
      for (const item of getSeriesItems(series, 'aqueous')) {
        seen.add(item.entry.name)
      }
    }
    for (const row of NCERT_TABLE_9_3) {
      expect(seen.has(row.name)).toBe(true)
    }
    expect(seen.has(NCERT_AMMONIA_PKB.name)).toBe(true)
  })

  it('models arylamines (5 vs 2 resonance forms) and phenylmethanamine (-CH2- spacer)', () => {
    const aryl = getSeriesItems('aryl', 'aqueous')
    expect(aryl.map((x) => x.entry.unicode)).toEqual([
      'C₆H₅CH₂NH₂',
      'NH₃',
      'C₆H₅N(CH₃)₂',
      'C₆H₅NHCH₃',
      'C₆H₅NH₂',
    ])
    expect(aryl.map((x) => x.entry.printed)).toEqual(['4.70', '4.75', '8.92', '9.30', '9.38'])
    const aniline = aryl.find((x) => x.entry.name === 'Benzenamine')!
    expect(aniline.resonanceBase).toBe(NCERT_9_6_BASICITY_ORDERS.arylaminesVsAmmonia.anilineResonanceStructures)
    expect(aniline.resonanceCation).toBe(NCERT_9_6_BASICITY_ORDERS.arylaminesVsAmmonia.aniliniumResonanceStructures)
  })

  it('classifies substituted anilines identically to NCERT electron-releasing/withdrawing lists', () => {
    const norm = (s: string) => s.replace(/[\u2013\u2212]/g, '-')
    expect(
      SUBSTITUTED_ANILINES.filter((s) => s.basicityShift === 'stronger').map((s) => norm(s.substituentFormula))
    ).toEqual(
      NCERT_9_6_BASICITY_ORDERS.arylaminesVsAmmonia.substituentEffects.electronReleasingIncrease.map(norm)
    )
    expect(
      SUBSTITUTED_ANILINES.filter((s) => s.basicityShift === 'weaker').map((s) => norm(s.substituentFormula))
    ).toEqual(['-X', '-COOH', '-SO₃H', '-NO₂'])
    expect(getSubstitutedAniline('NO2').basicityShift).toBe('weaker')
    expect(getSubstitutedAniline('OCH3').basicityShift).toBe('stronger')
  })

  it('tracks ether/water extraction partitioning across neutral, HCl, and NaOH steps', () => {
    const s1 = evaluateExtraction('aniline', 'neutral')
    expect(s1.phaseState).toBe('neutral-in-ether')
    expect(s1.etherLayerItems[0]).toContain('C₆H₅NH₂')

    const s2 = evaluateExtraction('aniline', 'hcl')
    expect(s2.phaseState).toBe('salt-in-water')
    expect(s2.aqueousLayerItems[0]).toContain('C₆H₅NH₃⁺Cl⁻')
    expect(s2.equation).toContain('C₆H₅NH₂ + HCl')

    const s3 = evaluateExtraction('ethanamine', 'naoh')
    expect(s3.phaseState).toBe('regenerated-amine')
    expect(s3.flaskItems[0]).toContain('C₂H₅NH₂')
    expect(s3.equation).toContain('C₂H₅NH₃⁺Cl⁻ + NaOH -> C₂H₅NH₂')
  })
})
