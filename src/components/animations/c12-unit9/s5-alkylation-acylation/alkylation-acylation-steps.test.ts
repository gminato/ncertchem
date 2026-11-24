import { describe, expect, it } from 'vitest'
import {
  ALKYLATION_ACYLATION_STEPS,
  getAlkylationAcylationStep,
  HALIDE_ORDER,
} from './alkylation-acylation-steps'

describe('alkylation-acylation-steps', () => {
  it('defines exactly 4 steps matching the MDX Scrolly', () => {
    expect(ALKYLATION_ACYLATION_STEPS).toHaveLength(4)
  })

  it('clamps out-of-range step indices safely', () => {
    expect(getAlkylationAcylationStep(-1).id).toBe('alkylation-cascade')
    expect(getAlkylationAcylationStep(0).id).toBe('alkylation-cascade')
    expect(getAlkylationAcylationStep(1).id).toBe('acylation-mechanism')
    expect(getAlkylationAcylationStep(2).id).toBe('pyridine-and-examples')
    expect(getAlkylationAcylationStep(3).id).toBe('acylation-boundaries')
    expect(getAlkylationAcylationStep(99).id).toBe('acylation-boundaries')
  })

  it('uses the NCERT halide reactivity order', () => {
    expect(HALIDE_ORDER).toBe('RI > RBr > RCl')
  })
})
