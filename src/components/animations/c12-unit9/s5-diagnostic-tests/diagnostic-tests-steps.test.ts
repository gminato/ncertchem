import { describe, expect, it } from 'vitest'
import {
  DIAGNOSTIC_TESTS_STEPS,
  getDiagnosticTestsStep,
  HINSBERG_OUTCOMES,
} from './diagnostic-tests-steps'

describe('diagnostic-tests-steps', () => {
  it('defines exactly 5 steps matching the MDX Scrolly', () => {
    expect(DIAGNOSTIC_TESTS_STEPS).toHaveLength(5)
  })

  it('clamps out-of-range step indices safely', () => {
    expect(getDiagnosticTestsStep(-2).id).toBe('carbylamine-test')
    expect(getDiagnosticTestsStep(0).id).toBe('carbylamine-test')
    expect(getDiagnosticTestsStep(1).id).toBe('nitrous-aliphatic')
    expect(getDiagnosticTestsStep(2).id).toBe('nitrous-aromatic')
    expect(getDiagnosticTestsStep(3).id).toBe('hinsberg-primary-mechanism')
    expect(getDiagnosticTestsStep(4).id).toBe('hinsberg-comparison')
    expect(getDiagnosticTestsStep(10).id).toBe('hinsberg-comparison')
  })

  it('includes all three NCERT Hinsberg outcomes', () => {
    expect(HINSBERG_OUTCOMES).toHaveLength(3)
    expect(HINSBERG_OUTCOMES.map((h) => h.amineClass)).toEqual(['1°', '2°', '3°'])
  })
})
