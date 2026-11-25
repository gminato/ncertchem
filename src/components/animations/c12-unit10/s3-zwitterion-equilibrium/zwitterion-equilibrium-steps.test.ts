import { describe, expect, it } from 'vitest'
import {
  ZWITTERION_EQUILIBRIUM_STEPS,
  ZWITTERION_EQUILIBRIUM_STEP_COUNT,
  getZwitterionEquilibriumStep,
} from './zwitterion-equilibrium-steps'

describe('zwitterion-equilibrium-steps', () => {
  it('defines all 5 Scrolly steps with clamping', () => {
    expect(ZWITTERION_EQUILIBRIUM_STEPS).toHaveLength(ZWITTERION_EQUILIBRIUM_STEP_COUNT)
    expect(getZwitterionEquilibriumStep(-5).index).toBe(0)
    expect(getZwitterionEquilibriumStep(42).index).toBe(4)
    expect(getZwitterionEquilibriumStep(1).badge).toBe('Step 2 of 5')
  })

  it('tracks exact amphoteric net charges across neutral, acid, and base steps', () => {
    expect(getZwitterionEquilibriumStep(0).netCharge).toBe(0)
    expect(getZwitterionEquilibriumStep(1).netCharge).toBe(0)
    expect(getZwitterionEquilibriumStep(2).netCharge).toBe(0)
    expect(getZwitterionEquilibriumStep(3).netCharge).toBe(1)
    expect(getZwitterionEquilibriumStep(4).netCharge).toBe(-1)
  })
})
