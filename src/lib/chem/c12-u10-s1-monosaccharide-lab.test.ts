import { describe, expect, it } from 'vitest'
import {
  LAB_FORM_OPTIONS,
  LAB_SUGAR_OPTIONS,
  REAGENT_TEST_OPTIONS,
  evaluateCyclicState,
  evaluateReagentTest,
} from './c12-u10-s1-monosaccharide-lab'

describe('c12-u10-s1-monosaccharide-lab', () => {
  it('exposes all sugar, form, and 8 NCERT reagent options', () => {
    expect(LAB_SUGAR_OPTIONS).toHaveLength(3)
    expect(LAB_FORM_OPTIONS).toHaveLength(4)
    expect(REAGENT_TEST_OPTIONS).toHaveLength(8)
  })

  it('returns accurate NCERT melting points and crystallisation temps for glucose anomers', () => {
    const alpha = evaluateCyclicState({ sugar: 'glucose', form: 'alpha', crystalTemp: '303' })
    expect(alpha.meltingAndCrystal).toContain('419 K')
    expect(alpha.meltingAndCrystal).toContain('303 K')
    expect(alpha.ringAndParent).toContain('Pyran')

    const beta = evaluateCyclicState({ sugar: 'glucose', form: 'beta', crystalTemp: '371' })
    expect(beta.meltingAndCrystal).toContain('423 K')
    expect(beta.meltingAndCrystal).toContain('371 K')

    const eq371 = evaluateCyclicState({ sugar: 'glucose', form: 'equilibrium', crystalTemp: '371' })
    expect(eq371.crystallisedAnomer).toBe('beta')
    expect(eq371.meltingAndCrystal).toContain('423 K')
  })

  it('captures fructose furanose C-2 anomer orientation and parent furan ring', () => {
    const alphaFru = evaluateCyclicState({ sugar: 'fructose', form: 'alpha', crystalTemp: '303' })
    expect(alphaFru.ringAndParent).toContain('Furan')
    expect(alphaFru.anomerOrientation).toContain('C-2')
    expect(alphaFru.anomerOrientation).toContain('DOWN')
    expect(alphaFru.anomerOrientation).toContain('CH₂OH UP')

    const betaFru = evaluateCyclicState({ sugar: 'fructose', form: 'beta', crystalTemp: '303' })
    expect(betaFru.anomerOrientation).toContain('–OH UP')
    expect(betaFru.anomerOrientation).toContain('CH₂OH DOWN')
  })

  it('contrasts glucose oxime formation against unreactive glucose pentaacetate with NH2OH', () => {
    const glcOxime = evaluateReagentTest('glucose', 'nh2oh')
    expect(glcOxime.reacts).toBe(true)
    expect(glcOxime.productName).toBe('Glucose oxime')

    const pentaOxime = evaluateReagentTest('pentaacetate', 'nh2oh')
    expect(pentaOxime.reacts).toBe(false)
    expect(pentaOxime.statusKind).toBe('negative')
    expect(pentaOxime.statusLabel).toContain('No Free –CHO')
  })

  it('flags Schiff and NaHSO3 as negative on glucose while Tollens/Fehling is positive', () => {
    const schiff = evaluateReagentTest('glucose', 'schiff-nahso3')
    expect(schiff.reacts).toBe(false)

    const tollens = evaluateReagentTest('glucose', 'tollens-fehling')
    expect(tollens.reacts).toBe(true)
    expect(tollens.productFormula).toContain('Cu₂O')
  })
})
