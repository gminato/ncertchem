import { describe, expect, it } from 'vitest'
import {
  AMINE_SUBSTRATES,
  COUNTER_STATE_OPTIONS,
  DIAZONIUM_TEMP_RANGE,
  HCL_OPTIONS,
  clampTemperatureK,
  evaluateDiazoniumLab,
} from './c12-u9-s7-diazonium-lab'

describe('c12-u9-s7-diazonium-lab model', () => {
  it('exposes the exact temperature bounds, options, and NCERT 273-278 K window', () => {
    expect(AMINE_SUBSTRATES.map((s) => s.value)).toEqual(['aniline', 'ethanamine'])
    expect(HCL_OPTIONS.map((h) => h.equiv)).toEqual([0, 1, 2])
    expect(COUNTER_STATE_OPTIONS.map((c) => c.value)).toEqual(['aq-cl', 'dry-cl', 'bf4'])
    expect(DIAZONIUM_TEMP_RANGE.min).toBe(268)
    expect(DIAZONIUM_TEMP_RANGE.max).toBe(310)
    expect(DIAZONIUM_TEMP_RANGE.windowMin).toBe(273)
    expect(DIAZONIUM_TEMP_RANGE.windowMax).toBe(278)
    expect(clampTemperatureK(250)).toBe(268)
    expect(clampTemperatureK(330)).toBe(310)
    expect(clampTemperatureK(275.4)).toBe(275)
  })

  it('requires 2 equivalents of HCl before diazotisation can succeed', () => {
    const zeroHcl = evaluateDiazoniumLab('aniline', 0, 275, 'aq-cl')
    expect(zeroHcl.statusKind).toBe('unreacted')
    expect(zeroHcl.resonanceCount).toBe(0)
    expect(zeroHcl.equation).toContain('No HNO₂')

    const oneHcl = evaluateDiazoniumLab('aniline', 1, 275, 'aq-cl')
    expect(oneHcl.statusKind).toBe('incomplete')
    expect(oneHcl.resonanceCount).toBe(0)
    expect(oneHcl.equation).toContain('HNO₂ + NaCl')
  })

  it('shows immediate N2 collapse and 0 ring resonance for aliphatic ethanamine', () => {
    const ethylCold = evaluateDiazoniumLab('ethanamine', 2, 275, 'aq-cl')
    expect(ethylCold.statusKind).toBe('unstable-alkyl')
    expect(ethylCold.resonanceCount).toBe(0)
    expect(ethylCold.equation).toContain('C₂H₅OH + N₂↑')
    expect(ethylCold.mechanisticNote).toContain('sp³')
    expect(ethylCold.mechanisticNote).toContain('no π orbitals')
    expect(ethylCold.flaskVisual.n2BubblesIntensity).toBe(2)
    expect(ethylCold.flaskVisual.schematicMode).toBe('alkyl-0')
  })

  it('models aniline diazonium stability across frozen, cold window, warm hydrolysis, dry solid, and BF4- precipitate', () => {
    const frozen = evaluateDiazoniumLab('aniline', 2, 270, 'aq-cl')
    expect(frozen.statusKind).toBe('frozen')
    expect(frozen.flaskVisual.hasSlushCrystals).toBe(true)

    const coldStable = evaluateDiazoniumLab('aniline', 2, 275, 'aq-cl')
    expect(coldStable.statusKind).toBe('stable-cold')
    expect(coldStable.resonanceCount).toBe(4)
    expect(coldStable.solubilityAndState).toContain('Readily soluble in water')
    expect(coldStable.equation).toContain('C₆H₅N₂⁺Cl⁻')

    const warmed = evaluateDiazoniumLab('aniline', 2, 285, 'aq-cl')
    expect(warmed.statusKind).toBe('hydrolysing')
    expect(warmed.equation).toContain('C₆H₅OH + N₂↑')
    expect(warmed.flaskVisual.n2BubblesIntensity).toBe(2)

    const dryHazard = evaluateDiazoniumLab('aniline', 2, 275, 'dry-cl')
    expect(dryHazard.statusKind).toBe('dry-hazard')
    expect(dryHazard.flaskVisual.hasDryCrystals).toBe(true)

    const bf4RoomTemp = evaluateDiazoniumLab('aniline', 2, 298, 'bf4')
    expect(bf4RoomTemp.statusKind).toBe('stable-rt')
    expect(bf4RoomTemp.resonanceCount).toBe(4)
    expect(bf4RoomTemp.solubilityAndState).toContain('Water insoluble')
    expect(bf4RoomTemp.flaskVisual.hasPrecipitate).toBe(true)
    expect(bf4RoomTemp.equation).toContain('C₆H₅N₂⁺BF₄⁻')
  })
})
