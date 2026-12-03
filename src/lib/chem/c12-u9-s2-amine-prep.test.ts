import { describe, expect, it } from 'vitest'
import { parseSmiles } from './molecule-parse'
import { NCERT_9_4_HALIDE_REACTIVITY_ORDER, NCERT_9_4_PREPARATIONS } from './ncert-c12-unit9-data'
import {
  AMMONOLYSIS_DISTRIBUTIONS,
  DEFAULT_EXPLORER_CONDITIONS,
  EXPLORER_SUBSTRATES,
  HALIDE_REACTIVITY_LIST,
  PLANNER_PRECURSORS,
  PLANNER_REAGENTS,
  PLANNER_RECOMMENDED_ROUTES,
  PLANNER_TARGETS,
  countCarbonsFromSmiles,
  evaluatePlannerChoice,
  resolveMethodExplorer,
} from './c12-u9-s2-amine-prep'

describe('c12-u9-s2-amine-prep model', () => {
  it('validates all substrate, intermediate, product, target, and precursor SMILES', () => {
    for (const sub of EXPLORER_SUBSTRATES) {
      expect(() => parseSmiles(sub.smiles)).not.toThrow()
      expect(countCarbonsFromSmiles(sub.smiles)).toBe(sub.carbonCount)
      if (sub.intermediateSmiles) {
        expect(() => parseSmiles(sub.intermediateSmiles!)).not.toThrow()
        expect(countCarbonsFromSmiles(sub.intermediateSmiles)).toBe(sub.intermediateCarbons)
      }
      if (sub.productSmiles) {
        expect(() => parseSmiles(sub.productSmiles!)).not.toThrow()
        expect(countCarbonsFromSmiles(sub.productSmiles)).toBe(sub.productCarbons)
      }
    }
    for (const t of PLANNER_TARGETS) {
      expect(() => parseSmiles(t.smiles)).not.toThrow()
      expect(countCarbonsFromSmiles(t.smiles)).toBe(t.carbonCount)
    }
    for (const p of PLANNER_PRECURSORS) {
      expect(() => parseSmiles(p.smiles)).not.toThrow()
      expect(countCarbonsFromSmiles(p.smiles)).toBe(p.carbonCount)
    }
  })

  it('orders halide reactivity strictly as RI > RBr > RCl matching NCERT', () => {
    expect(NCERT_9_4_HALIDE_REACTIVITY_ORDER).toBe('RI > RBr > RCl')
    expect(HALIDE_REACTIVITY_LIST.map((h) => h.id)).toEqual(['RI', 'RBr', 'RCl'])
    expect(HALIDE_REACTIVITY_LIST[0].relativeRatePct).toBeGreaterThan(HALIDE_REACTIVITY_LIST[1].relativeRatePct)
    expect(HALIDE_REACTIVITY_LIST[1].relativeRatePct).toBeGreaterThan(HALIDE_REACTIVITY_LIST[2].relativeRatePct)
  })

  it('keeps ammonolysis product shares summing to 100 and dominated by 1° only in large excess NH3', () => {
    const stoichSum = AMMONOLYSIS_DISTRIBUTIONS.stoichiometric.reduce((s, b) => s + b.sharePct, 0)
    const excessSum = AMMONOLYSIS_DISTRIBUTIONS.excess.reduce((s, b) => s + b.sharePct, 0)
    expect(stoichSum).toBe(100)
    expect(excessSum).toBe(100)
    expect(AMMONOLYSIS_DISTRIBUTIONS.stoichiometric[0].sharePct).toBeLessThan(40)
    expect(AMMONOLYSIS_DISTRIBUTIONS.excess[0].sharePct).toBeGreaterThan(80)
  })

  it('resolves all 6 Section 9.4 methods accurately in Method Explorer', () => {
    expect(NCERT_9_4_PREPARATIONS).toHaveLength(6)

    // 1. Nitro reduction (Fe + HCl loop vs H2/Pd)
    const nitroFe = resolveMethodExplorer('nitro-reduction', 'nitrobenzene', DEFAULT_EXPLORER_CONDITIONS)
    expect(nitroFe.deltaC).toBe(0)
    expect(nitroFe.mechanismKind).toBe('nitro-fe')
    expect(nitroFe.mechanisticNote).toContain('FeCl₂')

    const nitroCat = resolveMethodExplorer('nitro-reduction', 'nitropropane', {
      ...DEFAULT_EXPLORER_CONDITIONS,
      nitro: 'h2-pd',
    })
    expect(nitroCat.productCarbons).toBe(3)
    expect(nitroCat.mechanismKind).toBe('nitro-cat')

    // 2. Ammonolysis (373 K, 1:1 vs excess, RI vs RCl)
    const ammoStoich = resolveMethodExplorer('ammonolysis-halides', 'haloethane', {
      ...DEFAULT_EXPLORER_CONDITIONS,
      ammoniaRatio: 'stoichiometric',
      halide: 'RI',
    })
    expect(ammoStoich.purityVerdict).toContain('Mixture')
    expect(ammoStoich.reagentBelow).toContain('373 K')
    expect(ammoStoich.substrateFormula).toBe('C₂H₅–I')

    const ammoExcess = resolveMethodExplorer('ammonolysis-halides', 'haloethane', {
      ...DEFAULT_EXPLORER_CONDITIONS,
      ammoniaRatio: 'excess',
      halide: 'RCl',
    })
    expect(ammoExcess.purityVerdict).toContain('1° major')
    expect(ammoExcess.substrateFormula).toBe('C₂H₅–Cl')

    // 3. Nitrile ascent (+1 C)
    const nitrile = resolveMethodExplorer('nitrile-reduction', 'propyl-bromide-nitrile', DEFAULT_EXPLORER_CONDITIONS)
    expect(nitrile.substrateCarbons).toBe(3)
    expect(nitrile.productCarbons).toBe(4)
    expect(nitrile.deltaC).toBe(1)
    expect(nitrile.purityVerdict).toBe('Single pure 1° amine')

    // 4. Amide reduction (0 C)
    const amide = resolveMethodExplorer('amide-reduction', 'butanamide-red', DEFAULT_EXPLORER_CONDITIONS)
    expect(amide.substrateCarbons).toBe(4)
    expect(amide.productCarbons).toBe(4)
    expect(amide.deltaC).toBe(0)

    // 5. Gabriel phthalimide (aliphatic pure 1° vs blocked aryl halide)
    const gabrielOk = resolveMethodExplorer('gabriel-phthalimide', 'gabriel-butyl-br', DEFAULT_EXPLORER_CONDITIONS)
    expect(gabrielOk.purityVerdict).toBe('Single pure 1° amine')
    expect(gabrielOk.byProducts).toContain('Disodium phthalate')

    const gabrielBlocked = resolveMethodExplorer('gabriel-phthalimide', 'gabriel-bromobenzene', DEFAULT_EXPLORER_CONDITIONS)
    expect(gabrielBlocked.purityVerdict).toBe('Blocked (no reaction)')
    expect(gabrielBlocked.mechanismKind).toBe('gabriel-blocked')
    expect(gabrielBlocked.productSmiles).toBeNull()

    // 6. Hoffmann bromamide (-1 C, both aliphatic and aromatic)
    const hoffAlkyl = resolveMethodExplorer('hoffmann-bromamide', 'pentanamide-hoff', DEFAULT_EXPLORER_CONDITIONS)
    expect(hoffAlkyl.substrateCarbons).toBe(5)
    expect(hoffAlkyl.productCarbons).toBe(4)
    expect(hoffAlkyl.deltaC).toBe(-1)
    expect(hoffAlkyl.balancedEquation).toContain('4 NaOH')

    const hoffAryl = resolveMethodExplorer('hoffmann-bromamide', '4-methylbenzamide-hoff', DEFAULT_EXPLORER_CONDITIONS)
    expect(hoffAryl.substrateCarbons).toBe(8)
    expect(hoffAryl.productCarbons).toBe(7)
    expect(hoffAryl.productName).toBe('4-Methylaniline')
  })

  it('evaluates Target Amine Planner choices accurately including traps and recommended routes', () => {
    for (const preset of PLANNER_RECOMMENDED_ROUTES) {
      const res = evaluatePlannerChoice(preset.targetId, preset.precursorId, preset.reagentId)
      expect(res.outcomeStatus).toBe('clean-match')
      expect(res.formedAmineId).toBe(preset.targetId)
    }

    // Wrong carbon count: Butanamide + Hoffmann gives 3 C Propan-1-amine instead of 4 C Butan-1-amine
    const wrongC = evaluatePlannerChoice('butan-1-amine', 'butanamide', 'hoffmann')
    expect(wrongC.outcomeStatus).toBe('wrong-carbon')
    expect(wrongC.formedCarbons).toBe(3)

    // Gabriel blocked on bromobenzene for Aniline
    const blockedAniline = evaluatePlannerChoice('aniline', 'bromobenzene', 'gabriel')
    expect(blockedAniline.outcomeStatus).toBe('blocked')
    expect(blockedAniline.formedName).toBeNull()

    // Ammonolysis mixture vs excess on 1-bromobutane -> Butan-1-amine
    const stoichMix = evaluatePlannerChoice('butan-1-amine', '1-bromobutane', 'nh3-stoich')
    expect(stoichMix.outcomeStatus).toBe('mixture-match')
    expect(stoichMix.verdictBadge).toContain('Mixture')

    // Incompatible functional group
    const incompatible = evaluatePlannerChoice('aniline', 'nitrobenzene', 'hoffmann')
    expect(incompatible.outcomeStatus).toBe('incompatible')
    expect(PLANNER_REAGENTS.length).toBe(7)
  })
})
