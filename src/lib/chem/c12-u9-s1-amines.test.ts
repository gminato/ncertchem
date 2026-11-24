import { describe, expect, it } from 'vitest'
import { molecularFormula, parseSmiles } from './molecule-parse'
import {
  AMINE_PRESETS,
  analyzePreset,
  analyzeSlots,
  SUBSTITUENT_ORDER,
  toSubscripts,
} from './c12-u9-s1-amines'
import {
  NCERT_9_3_TEXT_AMINES,
  NCERT_FIG_9_1_TRIMETHYLAMINE,
  NCERT_TABLE_9_1,
} from './ncert-c12-unit9-data'

describe('c12-u9-s1-amines preset and NCERT alignment', () => {
  it('exposes NH3 baseline plus all 15 NCERT Table 9.1 and Section 9.3 compounds', () => {
    expect(AMINE_PRESETS).toHaveLength(16)
    const presetIupacs = AMINE_PRESETS.map((p) => analyzePreset(p.id).iupacName)
    for (const row of NCERT_TABLE_9_1) {
      expect(presetIupacs).toContain(row.iupac)
    }
    for (const row of NCERT_9_3_TEXT_AMINES) {
      expect(presetIupacs).toContain(row.iupac)
    }
  })

  it('captures Fig. 9.1 trimethylamine 108° compression and sp3 pyramidal data', () => {
    const tma = analyzePreset('trimethylamine')
    expect(tma.isTrimethylamine).toBe(true)
    expect(tma.amineClassShort).toBe('3°')
    expect(tma.simpleOrMixed).toBe('Simple')
    expect(tma.categoryLabel).toBe('Alkylamine')
    expect(tma.cNBonds).toBe(3)
    expect(tma.nHBonds).toBe(0)
    expect(tma.commonName).toBe(NCERT_FIG_9_1_TRIMETHYLAMINE.name)
    expect(tma.iupacName).toBe(NCERT_FIG_9_1_TRIMETHYLAMINE.iupac)
    expect(tma.angleReadout).toContain('108°')
    expect(tma.angleReadout).toContain('109.5°')
    expect(tma.molecularFormula).toBe('C₃H₉N')
  })

  it('classifies isopropylamine (propan-2-amine) as 1° despite secondary carbon', () => {
    const iso = analyzePreset('propan-2-amine')
    expect(iso.amineClassShort).toBe('1°')
    expect(iso.amineClassLabel).toBe('Primary (1°) amine')
    expect(iso.cNBonds).toBe(1)
    expect(iso.nHBonds).toBe(2)
    expect(iso.commonName).toBe('Isopropylamine')
    expect(iso.iupacName).toBe('Propan-2-amine')
    expect(iso.simpleOrMixed).toBe('N/A')
  })

  it('retains -e in diamines and sets N- / N,N- locants properly', () => {
    const eda = analyzePreset('ethane-1,2-diamine')
    expect(eda.isDiamine).toBe(true)
    expect(eda.iupacName).toBe('Ethane-1,2-diamine')
    expect(eda.commonName).toBe('Not listed')
    expect(eda.iupacTokens.some((t) => t.kind === 'retained-e' && t.text === 'e')).toBe(true)

    const hmda = analyzePreset('hexane-1,6-diamine')
    expect(hmda.isDiamine).toBe(true)
    expect(hmda.iupacName).toBe('Hexane-1,6-diamine')
    expect(hmda.commonName).toBe('Hexamethylenediamine')
    expect(hmda.iupacTokens.some((t) => t.kind === 'retained-e' && t.text === 'e')).toBe(true)

    const deb = analyzePreset('n-n-diethylbutan-1-amine')
    expect(deb.amineClassShort).toBe('3°')
    expect(deb.simpleOrMixed).toBe('Mixed')
    expect(deb.commonName).toBe('N,N-Diethylbutylamine')
    expect(deb.iupacName).toBe('N,N-Diethylbutan-1-amine')
    expect(deb.parentSlotIndex).toBe(2)
    expect(deb.nSubSlotIndices).toEqual([0, 1])
  })

  it('handles arylamines with C-1 pinned at nitrogen', () => {
    const an = analyzePreset('aniline')
    expect(an.categoryLabel).toBe('Arylamine')
    expect(an.iupacName).toBe('Benzenamine')
    expect(an.iupacAlt).toBe('Aniline')

    const tol = analyzePreset('2-methylaniline')
    expect(tol.commonName).toBe('o-Toluidine')
    expect(tol.iupacName).toBe('2-Methylaniline')

    const br = analyzePreset('4-bromobenzenamine')
    expect(br.commonName).toBe('p-Bromoaniline')
    expect(br.iupacName).toBe('4-Bromobenzenamine')
    expect(br.iupacAlt).toBe('4-Bromoaniline')

    const dma = analyzePreset('n-n-dimethylbenzenamine')
    expect(dma.amineClassShort).toBe('3°')
    expect(dma.simpleOrMixed).toBe('Mixed')
    expect(dma.categoryLabel).toBe('Arylamine')
    expect(dma.commonName).toBe('N,N-Dimethylaniline')
    expect(dma.iupacName).toBe('N,N-Dimethylbenzenamine')
  })

  it('produces valid SMILES and sensible IUPAC names across custom slot combinations', () => {
    const custom1 = analyzeSlots(['methyl', 'ethyl', 'phenyl'])
    expect(custom1.amineClassShort).toBe('3°')
    expect(custom1.simpleOrMixed).toBe('Mixed')
    expect(custom1.categoryLabel).toBe('Arylamine')
    expect(custom1.iupacName).toBe('N-Ethyl-N-methylbenzenamine')
    expect(custom1.commonName).toBe('N-Ethyl-N-methylaniline')
    expect(custom1.condensedFormula).toBe('CH₃–N(C₂H₅)–C₆H₅')
    expect(custom1.molecularFormula).toBe('C₉H₁₃N')

    const custom1b = analyzeSlots(['ethyl', 'ethyl', 'methyl'])
    expect(custom1b.condensedFormula).toBe('(C₂H₅)₂N–CH₃')

    const custom2 = analyzeSlots(['propyl', 'propyl', 'H'])
    expect(custom2.amineClassShort).toBe('2°')
    expect(custom2.simpleOrMixed).toBe('Simple')
    expect(custom2.iupacName).toBe('N-Propylpropan-1-amine')

    const custom3 = analyzeSlots(['allyl', 'methyl', 'H'])
    expect(custom3.amineClassShort).toBe('2°')
    expect(custom3.iupacName).toBe('N-Methylprop-2-en-1-amine')

    // Every single pair with H parses cleanly with parseSmiles
    for (const a of SUBSTITUENT_ORDER) {
      for (const b of SUBSTITUENT_ORDER) {
        const res = analyzeSlots([a, b, 'H'])
        const g = parseSmiles(res.smiles)
        const expected = res.cNBonds === 0 ? 'NH₃' : toSubscripts(molecularFormula(g))
        expect(res.molecularFormula).toBe(expected)
      }
    }
  })
})
