import { describe, expect, it } from 'vitest'
import {
  ACID_LEWIS_SCROLLY_STEPS,
  BROMINATION_SCROLLY_STEPS,
  REACTION_TABS,
  clampStep,
  resolveAnilineLabOutcome,
} from './c12-u9-s6-aniline-eas'

describe('c12-u9-s6-aniline-eas logic', () => {
  it('clamps Scrolly step indices safely', () => {
    expect(clampStep(-2, BROMINATION_SCROLLY_STEPS)).toBe(0)
    expect(clampStep(0, BROMINATION_SCROLLY_STEPS)).toBe(0)
    expect(clampStep(4, BROMINATION_SCROLLY_STEPS)).toBe(4)
    expect(clampStep(9, BROMINATION_SCROLLY_STEPS)).toBe(4)
    expect(clampStep(Number.NaN, ACID_LEWIS_SCROLLY_STEPS)).toBe(0)
    expect(clampStep(2.9, ACID_LEWIS_SCROLLY_STEPS)).toBe(2)
  })

  it('exposes all four Section 9.6.7 reaction pathways', () => {
    expect(REACTION_TABS.map((t) => t.id)).toEqual([
      'bromination',
      'nitration',
      'sulphonation',
      'friedel-crafts',
    ])
  })

  it('resolves direct vs protected bromination accurately per NCERT 9.6.7(a)', () => {
    const direct = resolveAnilineLabOutcome('bromination', 'direct')
    expect(direct.majorProduct).toContain('2,4,6-Tribromoaniline')
    expect(direct.byProductsOrYield).toContain('3 HBr')
    expect(direct.supportsProtection).toBe(true)
    expect(direct.hasMultiStep).toBe(false)

    const prot = resolveAnilineLabOutcome('bromination', 'protected')
    expect(prot.majorProduct).toContain('4-Bromoaniline')
    expect(prot.hasMultiStep).toBe(true)
    expect(prot.steps).toHaveLength(3)
    expect(prot.steps[0].reagentAbove).toBe('(CH₃CO)₂O')
    expect(prot.steps[1].reagentBelow).toBe('CH₃COOH')
  })

  it('resolves direct nitration with exact 51 / 47 / 2 split and protected nitration cleanly', () => {
    const direct = resolveAnilineLabOutcome('nitration', 'direct')
    expect(direct.conditionsBadge).toContain('288 K')
    expect(direct.nitrationIsomers).not.toBeNull()
    const percents = direct.nitrationIsomers!.map((i) => i.percent)
    expect(percents).toEqual([51, 47, 2])
    expect(percents.reduce((a, b) => a + b, 0)).toBe(100)

    const prot = resolveAnilineLabOutcome('nitration', 'protected')
    expect(prot.majorProduct).toContain('p-Nitroaniline')
    expect(prot.nitrationIsomers).toBeNull()
    expect(prot.steps).toHaveLength(3)
    expect(prot.steps[1].reagentBelow).toBe('288 K')
  })

  it('resolves sulphonation (453-473 K, zwitterion) and Friedel-Crafts failure (AlCl3 salt)', () => {
    const sulph = resolveAnilineLabOutcome('sulphonation', 'direct')
    expect(sulph.supportsProtection).toBe(false)
    expect(sulph.conditionsBadge).toContain('453-473 K')
    expect(sulph.majorProduct).toContain('Sulphanilic acid')
    expect(sulph.steps).toHaveLength(3)

    const fc = resolveAnilineLabOutcome('friedel-crafts', 'direct')
    expect(fc.supportsProtection).toBe(false)
    expect(fc.nitrogenStateTone).toBe('blocked')
    expect(fc.majorProduct).toContain('No Friedel-Crafts')
    expect(fc.conditionsBadge).toContain('AlCl₃')
  })
})
