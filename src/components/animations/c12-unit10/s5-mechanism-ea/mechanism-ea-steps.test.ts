import { describe, expect, it } from 'vitest'
import {
  MECHANISM_EA_STEPS,
  MECHANISM_EA_STEP_COUNT,
  SUCROSE_EA_ACID,
  SUCROSE_EA_DROP,
  SUCROSE_EA_ENZYME,
  getMechanismEaStep,
} from './mechanism-ea-steps'

describe('mechanism-ea-steps', () => {
  it('defines 4 ordered NCERT Section 10.3.1 mechanism and activation energy steps', () => {
    expect(MECHANISM_EA_STEP_COUNT).toBe(4)
    expect(MECHANISM_EA_STEPS).toHaveLength(4)
    expect(MECHANISM_EA_STEPS.map((s) => s.index)).toEqual([0, 1, 2, 3])
  })

  it('matches exact NCERT activation energies (6.22 vs 2.15 kJ mol⁻¹)', () => {
    expect(SUCROSE_EA_ACID).toBe(6.22)
    expect(SUCROSE_EA_ENZYME).toBe(2.15)
    expect(SUCROSE_EA_DROP).toBe(4.07)
  })

  it('progresses cleanly from acid barrier to ES binding, Ea drop, and turnover', () => {
    expect(getMechanismEaStep(-1).showCatalysedCurve).toBe(false)
    expect(getMechanismEaStep(1).highlightES).toBe(true)
    expect(getMechanismEaStep(2).showDropBracket).toBe(true)
    expect(getMechanismEaStep(3).showThermoInvariance).toBe(true)
    expect(getMechanismEaStep(10).index).toBe(3)
  })
})
