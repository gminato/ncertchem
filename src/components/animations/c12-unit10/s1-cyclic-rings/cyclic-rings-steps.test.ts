import { describe, expect, it } from 'vitest'
import {
  CYCLIC_RINGS_DATA,
  CYCLIC_RINGS_STEP_ALTS,
  CYCLIC_RINGS_STEP_COUNT,
  clampCyclicRingsStep,
} from './cyclic-rings-steps'

describe('cyclic-rings-steps', () => {
  it('defines 5 steps with matching alt texts and clamps out-of-range steps', () => {
    expect(CYCLIC_RINGS_STEP_COUNT).toBe(5)
    expect(CYCLIC_RINGS_STEP_ALTS).toHaveLength(CYCLIC_RINGS_STEP_COUNT)
    expect(clampCyclicRingsStep(-5)).toBe(0)
    expect(clampCyclicRingsStep(99)).toBe(4)
  })

  it('keeps NCERT alpha (419 K / 303 K) and beta (423 K / 371 K) glucose anomer constants accurate', () => {
    expect(CYCLIC_RINGS_DATA.alphaGlucose.meltingPointK).toBe(419)
    expect(CYCLIC_RINGS_DATA.alphaGlucose.crystallisationTempK).toBe(303)
    expect(CYCLIC_RINGS_DATA.alphaGlucose.c1HaworthOhPosition).toBe('down')

    expect(CYCLIC_RINGS_DATA.betaGlucose.meltingPointK).toBe(423)
    expect(CYCLIC_RINGS_DATA.betaGlucose.crystallisationTempK).toBe(371)
    expect(CYCLIC_RINGS_DATA.betaGlucose.c1HaworthOhPosition).toBe('up')
  })

  it('captures pyran (5 C + 1 O) and furan (4 C + 1 O) parent heterocycle counts', () => {
    expect(CYCLIC_RINGS_DATA.anomalies.parentHeterocycle.carbonAtoms).toBe(5)
    expect(CYCLIC_RINGS_DATA.anomalies.parentHeterocycle.oxygenAtoms).toBe(1)
    expect(CYCLIC_RINGS_DATA.fructose.parentHeterocycle.carbonAtoms).toBe(4)
    expect(CYCLIC_RINGS_DATA.fructose.parentHeterocycle.oxygenAtoms).toBe(1)
    expect(CYCLIC_RINGS_DATA.fructose.anomericCarbon).toBe(2)
  })
})
