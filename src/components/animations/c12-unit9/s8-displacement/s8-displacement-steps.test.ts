import { describe, expect, it } from 'vitest'
import {
  DISPLACEMENT_STEP_COUNT,
  DISPLACEMENT_STEP_TITLES,
  clampStep,
} from '@/lib/chem/c12-u9-s8-diazonium'

describe('diazonium-n2-displacement scrolly steps', () => {
  it('defines all 5 displacement steps matching Section 9.8-9.9(A)', () => {
    expect(DISPLACEMENT_STEP_COUNT).toBe(5)
    expect(DISPLACEMENT_STEP_TITLES).toHaveLength(5)
    expect(DISPLACEMENT_STEP_TITLES[0]).toContain('Cold chloride')
    expect(DISPLACEMENT_STEP_TITLES[1]).toContain('Sandmeyer')
    expect(DISPLACEMENT_STEP_TITLES[2]).toContain('KI')
    expect(DISPLACEMENT_STEP_TITLES[3]).toContain('283 K')
    expect(DISPLACEMENT_STEP_TITLES[4]).toContain('H₃PO₂')
  })

  it('clamps out-of-range scroll indices safely', () => {
    expect(clampStep(-1, DISPLACEMENT_STEP_COUNT)).toBe(0)
    expect(clampStep(99, DISPLACEMENT_STEP_COUNT)).toBe(4)
  })
})
