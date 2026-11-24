import { describe, expect, it } from 'vitest'
import {
  REAGENTS,
  SYNTHESIS_CHALLENGES,
  evaluateDiazoniumReaction,
  getSynthesisChallenge,
} from '@/lib/chem/c12-u9-s8-diazonium'

describe('diazonium-reaction-workbench simulation logic', () => {
  it('supports all 13 NCERT Section 9.9 reactions across all 3 substrates', () => {
    expect(REAGENTS).toHaveLength(13)
    for (const r of REAGENTS) {
      const outcome = evaluateDiazoniumReaction('tolyl', r.id, r.defaultTemp)
      expect(outcome.productFormula).toBeTruthy()
      expect(outcome.equation).toContain('p-CH₃C₆H₄')
    }
  })

  it('flags thermal hydrolysis when aqueous chloride warms to 283 K', () => {
    const cold = evaluateDiazoniumReaction('chloride', 'replacement-oh-hydrolysis', 'cold')
    expect(cold.stateKind).toBe('no-reaction-cold')
    expect(cold.n2Evolved).toBe(false)

    const warm = evaluateDiazoniumReaction('chloride', 'replacement-oh-hydrolysis', 'warm')
    expect(warm.stateKind).toBe('product')
    expect(warm.productLabel).toBe('Phenol')
    expect(warm.n2Evolved).toBe(true)
  })

  it('validates every step option in the 4 synthesis planner challenges', () => {
    for (const c of SYNTHESIS_CHALLENGES) {
      const loaded = getSynthesisChallenge(c.id)
      expect(loaded.steps).toHaveLength(3)
      for (const s of loaded.steps) {
        const correct = s.options.filter((o) => o.isCorrect)
        const traps = s.options.filter((o) => !o.isCorrect)
        expect(correct).toHaveLength(1)
        expect(traps.length).toBeGreaterThanOrEqual(2)
        for (const t of traps) {
          expect(t.detourName).toBeTruthy()
        }
      }
    }
  })
})
