import { describe, expect, it } from 'vitest'
import {
  EXACT_SUCROSE_ACID_EA,
  EXACT_SUCROSE_DELTA_EA,
  EXACT_SUCROSE_ENZYME_EA,
  computeFoldIntegrity,
  evaluateEnzymeLab,
  getCatalystDisplayLabel,
} from './c12-u10-s5-enzymes'

describe('c12-u10-s5-enzymes: NCERT 10.3 data and kinetics/denaturation model', () => {
  it('preserves exact NCERT Section 10.3.1 activation energies for sucrose hydrolysis', () => {
    expect(EXACT_SUCROSE_ACID_EA).toBe(6.22)
    expect(EXACT_SUCROSE_ENZYME_EA).toBe(2.15)
    expect(EXACT_SUCROSE_DELTA_EA).toBe(4.07)

    const outcome = evaluateEnzymeLab({
      substrate: 'sucrose',
      catalyst: 'sucrase',
      stage: 'complex',
      tempK: 310,
      ph: 7.0,
      cyclesCompleted: 4,
    })

    expect(outcome.isMatchedPair).toBe(true)
    expect(outcome.canFormES).toBe(true)
    expect(outcome.eaReferenceText).toContain('6.22')
    expect(outcome.eaCatalystText).toContain('2.15')
    expect(outcome.eaLoweringText).toContain('4.07')
    expect(outcome.matchBadge).toBe('Matched: Sucrase (substrate)')
    expect(outcome.deltaRGText).toContain('Unchanged')
  })

  it('enforces substrate and reaction specificity across all 3 pairs and mismatches', () => {
    const maltoseMatch = evaluateEnzymeLab({
      substrate: 'maltose',
      catalyst: 'maltase',
      stage: 'release',
      tempK: 310,
      ph: 7.0,
    })
    expect(maltoseMatch.matchStatus).toBe('matched-enzyme')
    expect(maltoseMatch.balancedEquation).toContain('2 C₆H₁₂O₆')

    const redoxMatch = evaluateEnzymeLab({
      substrate: 'redox',
      catalyst: 'oxidoreductase',
      stage: 'complex',
      tempK: 310,
      ph: 7.0,
    })
    expect(redoxMatch.matchStatus).toBe('matched-enzyme')
    expect(redoxMatch.matchBadge).toBe('Matched: Oxidoreductase (reaction)')

    const mismatches: Array<[Parameters<typeof evaluateEnzymeLab>[0]['substrate'], Parameters<typeof evaluateEnzymeLab>[0]['catalyst']]> = [
      ['sucrose', 'maltase'],
      ['sucrose', 'oxidoreductase'],
      ['maltose', 'sucrase'],
      ['maltose', 'oxidoreductase'],
      ['redox', 'sucrase'],
      ['redox', 'maltase'],
    ]

    for (const [substrate, catalyst] of mismatches) {
      const res = evaluateEnzymeLab({ substrate, catalyst, stage: 'release', tempK: 310, ph: 7.0 })
      expect(res.matchStatus).toBe('mismatched-enzyme')
      expect(res.canFormES).toBe(false)
      expect(res.relativeRatePct).toBe(0)
      expect(res.activeCoordX).toBe(0.14)
    }
  })

  it('computes physiological fold peak at 310 K / pH 7 and denaturation under extreme heat or pH', () => {
    const physiological = computeFoldIntegrity(310, 7.0)
    expect(physiological.percent).toBe(100)
    expect(physiological.status).toBe('native')

    const hot = computeFoldIntegrity(355, 7.0)
    expect(hot.percent).toBeLessThan(15)
    expect(hot.status).toBe('denatured')
    expect(hot.statusLabel).toContain('2°/3° lost, 1° intact')

    const acidic = computeFoldIntegrity(310, 2.0)
    expect(acidic.percent).toBeLessThan(15)
    expect(acidic.status).toBe('denatured')

    const alkaline = computeFoldIntegrity(310, 10.5)
    expect(alkaline.percent).toBeLessThan(15)
    expect(alkaline.status).toBe('denatured')

    const denaturedSucrase = evaluateEnzymeLab({
      substrate: 'sucrose',
      catalyst: 'sucrase',
      stage: 'complex',
      tempK: 355,
      ph: 7.0,
    })
    expect(denaturedSucrase.matchStatus).toBe('blocked-denatured')
    expect(denaturedSucrase.canFormES).toBe(false)
    expect(denaturedSucrase.relativeRatePct).toBe(0)
    expect(denaturedSucrase.activeCoordX).toBe(0.14)
  })

  it('keeps acid catalyst H+ non-protein (immune to denaturation) and faster with heat', () => {
    const mildAcid = evaluateEnzymeLab({
      substrate: 'sucrose',
      catalyst: 'none-or-acid',
      stage: 'complex',
      tempK: 310,
      ph: 2.0,
    })
    const hotAcid = evaluateEnzymeLab({
      substrate: 'sucrose',
      catalyst: 'none-or-acid',
      stage: 'complex',
      tempK: 365,
      ph: 2.0,
    })

    expect(mildAcid.displayFoldStatus).toBe('non-protein')
    expect(mildAcid.matchStatus).toBe('acid-catalyst')
    expect(hotAcid.relativeRatePct).toBeGreaterThan(mildAcid.relativeRatePct)

    expect(getCatalystDisplayLabel('none-or-acid', 'sucrose')).toBe('Acid catalyst (H⁺)')
    expect(getCatalystDisplayLabel('none-or-acid', 'redox')).toBe('Uncatalysed')
  })

  it('keeps reactant and product energy plateaus invariant between acid and enzyme routes', () => {
    const outcome = evaluateEnzymeLab({
      substrate: 'sucrose',
      catalyst: 'sucrase',
      stage: 'release',
      tempK: 310,
      ph: 7.0,
    })
    expect(outcome.uncatKnots[0].y).toBe(outcome.enzymeKnots[0].y)
    expect(outcome.uncatKnots[outcome.uncatKnots.length - 1].y).toBe(
      outcome.enzymeKnots[outcome.enzymeKnots.length - 1].y
    )
    expect(outcome.enzymeKnots[4].y).toBeLessThan(outcome.uncatKnots[2].y)
  })
})
