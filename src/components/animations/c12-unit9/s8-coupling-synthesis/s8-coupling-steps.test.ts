import { describe, expect, it } from 'vitest'
import {
  COUPLING_SYNTHESIS_STEP_COUNT,
  COUPLING_SYNTHESIS_STEP_TITLES,
  clampStep,
} from '@/lib/chem/c12-u9-s8-diazonium'

describe('azo-coupling-and-synthesis scrolly steps', () => {
  it('defines all 4 steps matching Section 9.9(B)-9.10', () => {
    expect(COUPLING_SYNTHESIS_STEP_COUNT).toBe(4)
    expect(COUPLING_SYNTHESIS_STEP_TITLES).toHaveLength(4)
    expect(COUPLING_SYNTHESIS_STEP_TITLES[0]).toContain('para carbon')
    expect(COUPLING_SYNTHESIS_STEP_TITLES[1]).toContain('orange')
    expect(COUPLING_SYNTHESIS_STEP_TITLES[2]).toContain('yellow')
    expect(COUPLING_SYNTHESIS_STEP_TITLES[3]).toContain('9.10')
  })

  it('clamps out-of-range scroll indices safely', () => {
    expect(clampStep(-2, COUPLING_SYNTHESIS_STEP_COUNT)).toBe(0)
    expect(clampStep(15, COUPLING_SYNTHESIS_STEP_COUNT)).toBe(3)
  })
})
