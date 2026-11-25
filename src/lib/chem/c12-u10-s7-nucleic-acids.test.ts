import { describe, expect, it } from 'vitest'
import {
  DNA_STRAND_PRESETS,
  FINGERPRINT_CASES,
  RNA_HAIRPIN_STRAND,
  RNA_STEM_PAIRS,
  allowedBasesFor,
  clampStep,
  cycleDnaBase,
  evaluateBuilderState,
  evaluateDnaDuplex,
  getBaseDetail,
  normalizeBaseForKind,
} from './c12-u10-s7-nucleic-acids'

describe('c12-u10-s7 nucleic acids biochemistry logic', () => {
  it('constrains allowed bases and swaps T/U cleanly between DNA and RNA', () => {
    expect(allowedBasesFor('DNA')).toEqual(['A', 'G', 'C', 'T'])
    expect(allowedBasesFor('RNA')).toEqual(['A', 'G', 'C', 'U'])
    expect(normalizeBaseForKind('T', 'RNA')).toBe('U')
    expect(normalizeBaseForKind('U', 'DNA')).toBe('T')
    expect(normalizeBaseForKind('A', 'DNA')).toBe('A')
  })

  it('distinguishes DNA beta-D-2-deoxyribose (C5H10O4) from RNA beta-D-ribose (C5H10O5)', () => {
    const dna = evaluateBuilderState('DNA', 'sugar', 'T', 'A')
    expect(dna.sugar.name).toBe('β-D-2-deoxyribose')
    expect(dna.sugar.unicode).toBe('C₅H₁₀O₄')
    expect(dna.c2DiffNote).toContain('-H')

    const rna = evaluateBuilderState('RNA', 'dinucleotide', 'T', 'G')
    expect(rna.sugar.name).toBe('β-D-ribose')
    expect(rna.sugar.unicode).toBe('C₅H₁₀O₅')
    expect(rna.base1.symbol).toBe('U')
    expect(rna.linkageSummary).toContain("C-3' to lower C-5'")
  })

  it('computes complementary antiparallel DNA strands and exact Watson-Crick hydrogen bonds', () => {
    // 4 A=T pairs and 6 G≡C pairs -> 26 hydrogen bonds (matches Check 3 chemistry)
    const tenBp = evaluateDnaDuplex(['A', 'A', 'A', 'A', 'G', 'G', 'G', 'G', 'G', 'G'], 0)
    expect(tenBp.atPairCount).toBe(4)
    expect(tenBp.gcPairCount).toBe(6)
    expect(tenBp.totalHydrogenBonds).toBe(26)

    // Preset mixed 5'-AGTCGA-3' -> 3'-TCAGCT-5', 3 A=T + 3 G≡C = 6 + 9 = 15 H-bonds
    const mixedPreset = DNA_STRAND_PRESETS.find((p) => p.id === 'mixed')!
    const mixed = evaluateDnaDuplex(mixedPreset.bases, 50)
    expect(mixed.templateStrand5to3).toBe("5'-AGTCGA-3'")
    expect(mixed.complementStrand3to5).toBe("3'-TCAGCT-5'")
    expect(mixed.atPairCount).toBe(3)
    expect(mixed.gcPairCount).toBe(3)
    expect(mixed.totalHydrogenBonds).toBe(15)
    expect(mixed.unzippedCount).toBe(3)

    // At 100% unzipping, produces two identical daughter duplexes
    const dup = evaluateDnaDuplex(mixedPreset.bases, 100)
    expect(dup.daughter1Summary).toBe(dup.daughter2Summary)
    expect(dup.unzippedCount).toBe(6)
  })

  it('cycles DNA bases monotonically and checks purine-pyrimidine rung symmetry', () => {
    expect(cycleDnaBase('A')).toBe('T')
    expect(cycleDnaBase('T')).toBe('G')
    expect(cycleDnaBase('G')).toBe('C')
    expect(cycleDnaBase('C')).toBe('A')

    const atPreset = DNA_STRAND_PRESETS.find((p) => p.id === 'at-rich')!
    const evalAt = evaluateDnaDuplex(atPreset.bases, 0)
    for (const rung of evalAt.rungs) {
      expect(rung.templateClass === 'purine' || rung.complementClass === 'purine').toBe(true)
      expect(rung.templateClass !== rung.complementClass).toBe(true)
    }
  })

  it('provides complementary intra-strand RNA stem pairs with U replacing T', () => {
    expect(RNA_HAIRPIN_STRAND).toHaveLength(12)
    expect(RNA_HAIRPIN_STRAND).not.toContain('T')
    expect(RNA_HAIRPIN_STRAND).toContain('U')
    for (const pair of RNA_STEM_PAIRS) {
      expect(RNA_HAIRPIN_STRAND[pair.leftIdx]).toBe(pair.left)
      expect(RNA_HAIRPIN_STRAND[pair.rightIdx]).toBe(pair.right)
      expect(getBaseDetail(pair.left as 'A' | 'G' | 'C' | 'U').rnaComplementSymbol).toBe(pair.right)
    }
  })

  it('verifies DNA fingerprinting band matches and step clamping', () => {
    const forensic = FINGERPRINT_CASES.find((c) => c.id === 'forensic')!
    expect(forensic.lanes[0].bands).toEqual(forensic.lanes[2].bands)

    const paternity = FINGERPRINT_CASES.find((c) => c.id === 'paternity')!
    const childBands = paternity.lanes[0].bands
    const motherBands = new Set(paternity.lanes[1].bands)
    const father2Bands = new Set(paternity.lanes[3].bands)
    for (const b of childBands) {
      expect(motherBands.has(b) || father2Bands.has(b)).toBe(true)
    }

    expect(clampStep(-3, 5)).toBe(0)
    expect(clampStep(99, 5)).toBe(4)
    expect(clampStep(2.9, 5)).toBe(2)
  })
})
