import { describe, expect, it } from 'vitest'
import {
  COUPLING_SYNTHESIS_STEP_COUNT,
  DISPLACEMENT_STEP_COUNT,
  REAGENTS,
  SUBSTRATES,
  SYNTHESIS_CHALLENGES,
  TEMPERATURES,
  clampStep,
  evaluateDiazoniumReaction,
  findNcertDiazoniumReaction,
  getSynthesisChallenge,
  wrapSvgLines,
} from './c12-u9-s8-diazonium'
import { NCERT_9_9_DIAZONIUM_REACTIONS } from './ncert-c12-unit9-data'

describe('Class 12 Unit 9 Section 9.9-9.10 diazonium chemistry model', () => {
  it('covers all 13 NCERT Section 9.9 reactions mapped to shared Unit 9 records', () => {
    expect(REAGENTS).toHaveLength(13)
    const ids = new Set(REAGENTS.map((r) => r.ncertRecordId))
    expect(ids.size).toBe(13)

    for (const rec of NCERT_9_9_DIAZONIUM_REACTIONS) {
      expect(ids.has(rec.id as (typeof REAGENTS)[number]['id'])).toBe(true)
      expect(findNcertDiazoniumReaction(rec.id as (typeof REAGENTS)[number]['id']).id).toBe(rec.id)
    }
  })

  it('distinguishes Sandmeyer higher yield vs Gattermann lower yield for halides and nitrile', () => {
    const smCl = evaluateDiazoniumReaction('chloride', 'sandmeyer-cl', 'cold')
    const gmCl = evaluateDiazoniumReaction('chloride', 'gattermann-cl', 'cold')
    expect(smCl.namedReactionTag).toBe('Sandmeyer reaction')
    expect(gmCl.namedReactionTag).toBe('Gattermann reaction')
    expect(smCl.productSubstituent).toBe('Cl')
    expect(gmCl.productSubstituent).toBe('Cl')
    expect(smCl.n2Evolved).toBe(true)
    expect(gmCl.byProducts).toContain('CuX')
    expect(smCl.yieldAndMechanismNote.toLowerCase()).toContain('higher yield')

    const smCn = evaluateDiazoniumReaction('chloride', 'sandmeyer-cn', 'cold')
    expect(smCn.productLabel).toContain('Benzonitrile')
    expect(smCn.productSubstituent).toBe('CN')
  })

  it('models temperature sensitivity of aqueous ArN2+Cl- vs room-temp-stable ArN2+BF4-', () => {
    const coldWater = evaluateDiazoniumReaction('chloride', 'replacement-oh-hydrolysis', 'cold')
    expect(coldWater.stateKind).toBe('no-reaction-cold')
    expect(coldWater.n2Evolved).toBe(false)

    const warmWater = evaluateDiazoniumReaction('chloride', 'replacement-oh-hydrolysis', 'warm')
    expect(warmWater.stateKind).toBe('product')
    expect(warmWater.productLabel).toBe('Phenol')
    expect(warmWater.byProducts).toContain('HCl')
    expect(warmWater.n2Evolved).toBe(true)

    const bf4Water = evaluateDiazoniumReaction('fluoroborate', 'replacement-oh-hydrolysis', 'warm')
    expect(bf4Water.stateKind).toBe('no-reaction-insoluble')
    expect(bf4Water.precipitatePresent).toBe(true)
    expect(bf4Water.n2Evolved).toBe(false)
  })

  it('models fluoroborate precipitation before Δ for ArF and NaNO2/Cu/Δ for ArNO2', () => {
    const coldF = evaluateDiazoniumReaction('chloride', 'replacement-fluoride', 'cold')
    expect(coldF.stateKind).toBe('intermediate-precipitate')
    expect(coldF.precipitatePresent).toBe(true)
    expect(coldF.n2Evolved).toBe(false)

    const hotF = evaluateDiazoniumReaction('chloride', 'replacement-fluoride', 'heat')
    expect(hotF.stateKind).toBe('product')
    expect(hotF.productLabel).toBe('Fluorobenzene')
    expect(hotF.byProducts).toBe('BF₃ + N₂↑')
    expect(hotF.n2Evolved).toBe(true)

    const coldNo2 = evaluateDiazoniumReaction('fluoroborate', 'replacement-no2', 'cold')
    expect(coldNo2.stateKind).toBe('intermediate-precipitate')
    expect(coldNo2.n2Evolved).toBe(false)

    const hotNo2 = evaluateDiazoniumReaction('fluoroborate', 'replacement-no2', 'heat')
    expect(hotNo2.stateKind).toBe('product')
    expect(hotNo2.productLabel).toBe('Nitrobenzene')
    expect(hotNo2.byProducts).toBe('NaBF₄ + N₂↑')
  })

  it('records H3PO2 -> H3PO3 and CH3CH2OH -> CH3CHO oxidation by-products during deamination', () => {
    const h3po2 = evaluateDiazoniumReaction('chloride', 'replacement-h-hypophosphorous', 'cold')
    expect(h3po2.productLabel).toBe('Benzene')
    expect(h3po2.byProducts).toContain('H₃PO₃')
    expect(h3po2.n2Evolved).toBe(true)

    const etoh = evaluateDiazoniumReaction('tolyl', 'replacement-h-ethanol', 'cold')
    expect(etoh.productLabel).toBe('Toluene')
    expect(etoh.byProducts).toContain('CH₃CHO')
    expect(etoh.n2Evolved).toBe(true)
  })

  it('retains -N=N- without N2 gas in azo coupling to give orange and yellow dyes', () => {
    const phenolCoupling = evaluateDiazoniumReaction('chloride', 'azo-coupling-phenol', 'cold')
    expect(phenolCoupling.isAzoDimer).toBe(true)
    expect(phenolCoupling.n2Evolved).toBe(false)
    expect(phenolCoupling.dyeAppearance).toBe('orange')
    expect(phenolCoupling.productLabel).toBe('p-Hydroxyazobenzene')
    expect(phenolCoupling.azoPartnerGroup).toBe('OH')

    const anilineCoupling = evaluateDiazoniumReaction('chloride', 'azo-coupling-aniline', 'cold')
    expect(anilineCoupling.isAzoDimer).toBe(true)
    expect(anilineCoupling.n2Evolved).toBe(false)
    expect(anilineCoupling.dyeAppearance).toBe('yellow')
    expect(anilineCoupling.productLabel).toBe('p-Aminoazobenzene')
    expect(anilineCoupling.azoPartnerGroup).toBe('NH₂')
  })

  it('provides 4 original 3-step synthesis challenges without duplicating NCERT Example 9.5 or Intext 9.9', () => {
    expect(SUBSTRATES).toHaveLength(3)
    expect(TEMPERATURES).toHaveLength(3)
    expect(SYNTHESIS_CHALLENGES).toHaveLength(4)

    for (const ch of SYNTHESIS_CHALLENGES) {
      expect(ch.steps).toHaveLength(3)
      expect(ch.title.toLowerCase()).not.toContain('2-bromobenzoic')
      expect(ch.title.toLowerCase()).not.toContain('3-nitrotoluene')
      expect(ch.title.toLowerCase()).not.toContain('1,3,5-tribromobenzene')
      for (const s of ch.steps) {
        expect(s.options.filter((o) => o.isCorrect)).toHaveLength(1)
        expect(s.options.length).toBeGreaterThanOrEqual(3)
      }
    }

    const tol = getSynthesisChallenge('toluidine-dibromotoluene')
    expect(tol.targetNode.name).toBe('3,5-Dibromotoluene')
    expect(tol.steps[1].productNode.name).toBe('2,6-Dibromo-4-methylbenzenediazonium Cl⁻')
    expect(tol.steps[1].options.find((o) => o.id === 's2-warm-water')?.detourName).toBe('2,6-Dibromo-4-methylphenol')
  })

  it('emits HBF4 rather than HCl for fluoroborate substrate in reduction and thermal hydrolysis', () => {
    const bf4H3po2 = evaluateDiazoniumReaction('fluoroborate', 'replacement-h-hypophosphorous', 'cold')
    expect(bf4H3po2.byProducts).toContain('HBF₄')
    expect(bf4H3po2.byProducts).not.toContain('HCl')
    expect(bf4H3po2.equation).toContain('HBF₄')
    expect(bf4H3po2.equation).not.toContain('HCl')

    const bf4Etoh = evaluateDiazoniumReaction('fluoroborate', 'replacement-h-ethanol', 'cold')
    expect(bf4Etoh.byProducts).toContain('HBF₄')
    expect(bf4Etoh.byProducts).not.toContain('HCl')
    expect(bf4Etoh.equation).toContain('HBF₄')
    expect(bf4Etoh.equation).not.toContain('HCl')

    const bf4HydrolysisHeat = evaluateDiazoniumReaction('fluoroborate', 'replacement-oh-hydrolysis', 'heat')
    expect(bf4HydrolysisHeat.stateKind).toBe('product')
    expect(bf4HydrolysisHeat.byProducts).toBe('N₂↑ + HBF₄')
    expect(bf4HydrolysisHeat.equation).toContain('HBF₄')
    expect(bf4HydrolysisHeat.equation).not.toContain('HCl')

    const clH3po2 = evaluateDiazoniumReaction('chloride', 'replacement-h-hypophosphorous', 'cold')
    expect(clH3po2.byProducts).toContain('HCl')
    expect(clH3po2.equation).toContain('HCl')
  })

  it('wraps hyphenated SVG labels cleanly without truncating bench notes, detour names, or planner headers', () => {
    expect(wrapSvgLines('2,6-Dibromo-4-methylbenzenediazonium Cl⁻', 26, 2)).toEqual([
      '2,6-Dibromo-4-',
      'methylbenzenediazonium Cl⁻',
    ])
    expect(wrapSvgLines('Unchanged 2,6-dibromo-4-methylaniline', 22, 2)).toEqual([
      'Unchanged 2,6-dibromo-',
      '4-methylaniline',
    ])

    for (const sub of SUBSTRATES) {
      for (const r of REAGENTS) {
        for (const t of TEMPERATURES) {
          const out = evaluateDiazoniumReaction(sub.id, r.id, t.id)
          const noteText = out.thermalWarning ?? out.syntheticImportanceNote
          const lines = wrapSvgLines(noteText, 72, 2)
          expect(lines.join(' ')).not.toContain('...')
          expect(out.thermalWarning ?? '').not.toMatch(/[—–]/)
        }
      }
    }

    for (const ch of SYNTHESIS_CHALLENGES) {
      expect(`Why diazonium? ${ch.shortGoalReason}`.length).toBeLessThanOrEqual(74)
      for (const s of ch.steps) {
        if (s.productNode.name.length > 26) {
          const nodeLines = wrapSvgLines(s.productNode.name, 26, 2)
          expect(nodeLines.join(' ')).not.toContain('...')
          for (const line of nodeLines) expect(line.length).toBeLessThanOrEqual(26)
        }
        for (const opt of s.options) {
          if (opt.detourName) {
            const detourLines = wrapSvgLines(opt.detourName, 22, 2)
            expect(detourLines.join(' ')).not.toContain('...')
            for (const line of detourLines) expect(line.length).toBeLessThanOrEqual(22)
          }
          const fbLines = wrapSvgLines(opt.feedback, 70, 2)
          expect(fbLines.join(' ')).not.toContain('...')
        }
      }
    }
  })

  it('clamps Scrolly step indices safely', () => {
    expect(DISPLACEMENT_STEP_COUNT).toBe(5)
    expect(COUPLING_SYNTHESIS_STEP_COUNT).toBe(4)
    expect(clampStep(-3, 5)).toBe(0)
    expect(clampStep(12, 5)).toBe(4)
    expect(clampStep(2.4, 4)).toBe(2)
  })
})
