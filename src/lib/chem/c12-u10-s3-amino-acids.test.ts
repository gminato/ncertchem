import { describe, expect, it } from 'vitest'
import {
  AMINO_ACID_FILTERS,
  buildTitrationCurve,
  computeContinuousNetCharge,
  computeIsoelectricPh,
  evaluateAminoAcidAtPh,
  filterAminoAcids,
  formatChiralityLabel,
  getAminoAcidByCode,
} from './c12-u10-s3-amino-acids'

describe('c12-u10-s3-amino-acids', () => {
  it('filters all 20 NCERT Table 10.2 amino acids with exact category counts', () => {
    expect(AMINO_ACID_FILTERS.map((f) => [f.id, f.count])).toEqual([
      ['all', 20],
      ['essential', 10],
      ['non-essential', 10],
      ['neutral', 15],
      ['acidic', 2],
      ['basic', 3],
    ])
    expect(filterAminoAcids('all')).toHaveLength(20)
    expect(filterAminoAcids('essential')).toHaveLength(10)
    expect(filterAminoAcids('non-essential')).toHaveLength(10)
    expect(filterAminoAcids('neutral')).toHaveLength(15)
    expect(filterAminoAcids('acidic').map((a) => a.threeLetter)).toEqual(['Glu', 'Asp'])
    expect(filterAminoAcids('basic').map((a) => a.threeLetter)).toEqual(['Arg', 'Lys', 'His'])
  })

  it('evaluates Glycine as achiral zwitterion at pH 7, cation at pH 1.5, and anion at pH 12', () => {
    const gly = getAminoAcidByCode('Gly')
    expect(formatChiralityLabel(gly)).toContain('Achiral')

    const neutral = evaluateAminoAcidAtPh(gly, 7.0)
    expect(neutral.isZwitterion).toBe(true)
    expect(neutral.dominantNetCharge).toBe(0)
    expect(neutral.alphaNhLabel).toBe('−NH₃⁺ (+1)')
    expect(neutral.alphaCoohLabel).toBe('−COO⁻ (−1)')

    const acidic = evaluateAminoAcidAtPh(gly, 1.5, 'acid')
    expect(acidic.dominantNetCharge).toBe(1)
    expect(acidic.speciesLabel).toBe('Cation (+1)')
    expect(acidic.alphaCoohLabel).toBe('−COOH (0)')

    const basic = evaluateAminoAcidAtPh(gly, 12.0, 'base')
    expect(basic.dominantNetCharge).toBe(-1)
    expect(basic.speciesLabel).toBe('Anion (−1)')
    expect(basic.alphaNhLabel).toBe('−NH₂ (0)')
  })

  it('models acidic (Asp/Glu) reaching -2 and basic (Lys/Arg/His) reaching +2 across pH 0-14', () => {
    const asp = getAminoAcidByCode('Asp')
    expect(evaluateAminoAcidAtPh(asp, 1.0).dominantNetCharge).toBe(1)
    expect(evaluateAminoAcidAtPh(asp, 3.0).dominantNetCharge).toBe(0)
    expect(evaluateAminoAcidAtPh(asp, 7.0).dominantNetCharge).toBe(-1)
    expect(evaluateAminoAcidAtPh(asp, 12.0).dominantNetCharge).toBe(-2)
    expect(computeIsoelectricPh(asp)).toBeCloseTo(3.05, 1)

    const lys = getAminoAcidByCode('Lys')
    expect(evaluateAminoAcidAtPh(lys, 1.5).dominantNetCharge).toBe(2)
    expect(evaluateAminoAcidAtPh(lys, 7.0).dominantNetCharge).toBe(1)
    expect(evaluateAminoAcidAtPh(lys, 10.0).dominantNetCharge).toBe(0)
    expect(evaluateAminoAcidAtPh(lys, 12.0).dominantNetCharge).toBe(-1)
    expect(computeIsoelectricPh(lys)).toBeCloseTo(10.05, 1)

    const his = getAminoAcidByCode('His')
    expect(evaluateAminoAcidAtPh(his, 1.5).dominantNetCharge).toBe(2)
    expect(evaluateAminoAcidAtPh(his, 4.0).dominantNetCharge).toBe(1)
    expect(evaluateAminoAcidAtPh(his, 7.0).dominantNetCharge).toBe(0)
    expect(evaluateAminoAcidAtPh(his, 12.0).dominantNetCharge).toBe(-1)
  })

  it('models weakly ionisable side chains on Cys and Tyr and Proline secondary amine', () => {
    const cys = getAminoAcidByCode('Cys')
    expect(evaluateAminoAcidAtPh(cys, 7.0).dominantNetCharge).toBe(0)
    const cysAnion = evaluateAminoAcidAtPh(cys, 9.0, 'base')
    expect(cysAnion.dominantNetCharge).toBe(-1)
    expect(cysAnion.amphotericEquation).toBe('Cys(0) + OH⁻ ⇌ Cys(−1 anion) + H₂O')
    const cysDianion = evaluateAminoAcidAtPh(cys, 12.0, 'base')
    expect(cysDianion.dominantNetCharge).toBe(-2)
    expect(cysDianion.amphotericEquation).toBe('Cys(−1) + OH⁻ ⇌ Cys(−2 dianion) + H₂O')

    const tyr = getAminoAcidByCode('Tyr')
    expect(evaluateAminoAcidAtPh(tyr, 7.0).dominantNetCharge).toBe(0)
    const tyrAnion = evaluateAminoAcidAtPh(tyr, 9.8, 'base')
    expect(tyrAnion.dominantNetCharge).toBe(-1)
    expect(tyrAnion.amphotericEquation).toBe('Tyr(0) + OH⁻ ⇌ Tyr(−1 anion) + H₂O')
    const tyrDianion = evaluateAminoAcidAtPh(tyr, 12.0, 'base')
    expect(tyrDianion.dominantNetCharge).toBe(-2)
    expect(tyrDianion.amphotericEquation).toBe('Tyr(−1) + OH⁻ ⇌ Tyr(−2 dianion) + H₂O')

    const pro = getAminoAcidByCode('Pro')
    expect(evaluateAminoAcidAtPh(pro, 7.0).alphaNhLabel).toBe('>NH₂⁺ (+1)')
    expect(evaluateAminoAcidAtPh(pro, 12.0).alphaNhLabel).toBe('>NH (0)')
  })

  it('produces chemically accurate amphoteric equations for basic +1 cations and Arg at pH 12', () => {
    const lys = getAminoAcidByCode('Lys')
    const lysAt7 = evaluateAminoAcidAtPh(lys, 7.0)
    expect(lysAt7.dominantNetCharge).toBe(1)
    expect(lysAt7.alphaCoohLabel).toBe('−COO⁻ (−1)')
    expect(lysAt7.amphotericEquation).toBe('Lys(0) + H⁺ ⇌ Lys(+1 cation)')

    const his = getAminoAcidByCode('His')
    const hisAt4 = evaluateAminoAcidAtPh(his, 4.0, 'acid')
    expect(hisAt4.dominantNetCharge).toBe(1)
    expect(hisAt4.amphotericEquation).toBe('His(0) + H⁺ ⇌ His(+1 cation)')

    const arg = getAminoAcidByCode('Arg')
    const argAt7 = evaluateAminoAcidAtPh(arg, 7.0)
    expect(argAt7.dominantNetCharge).toBe(1)
    expect(argAt7.amphotericEquation).toBe('Arg(0) + H⁺ ⇌ Arg(+1 cation)')

    const argAt12Base = evaluateAminoAcidAtPh(arg, 12.0, 'base')
    expect(argAt12Base.dominantNetCharge).toBe(0)
    expect(argAt12Base.amphotericEquation).toBe('Arg(+1) + OH⁻ ⇌ Arg(0 zwitterion) + H₂O')

    const asp = getAminoAcidByCode('Asp')
    const aspAt95Acid = evaluateAminoAcidAtPh(asp, 9.5, 'acid')
    expect(aspAt95Acid.dominantNetCharge).toBe(-1)
    expect(aspAt95Acid.amphotericEquation).toBe('Asp(0) + OH⁻ ⇌ Asp(−1 anion) + H₂O')
  })

  it('produces monotonically decreasing titration curves crossing zero near pI', () => {
    const ala = getAminoAcidByCode('Ala')
    const curve = buildTitrationCurve(ala, 28)
    expect(curve).toHaveLength(29)
    for (let i = 1; i < curve.length; i++) {
      expect(curve[i].netCharge).toBeLessThan(curve[i - 1].netCharge)
    }
    const pI = computeIsoelectricPh(ala)
    expect(Math.abs(computeContinuousNetCharge(ala, pI))).toBeLessThan(0.02)
  })
})
