import { describe, expect, it } from 'vitest'
import {
  ENDOCRINE_PATHWAYS_STEP_COUNT,
  ENDOCRINE_PATHWAYS_STEP_TITLES,
  clampStep,
} from '@/lib/chem/c12-u10-s8-hormones'

describe('endocrine-homeostasis-pathways scrolly steps', () => {
  it('defines all 5 physiological feedback steps matching Section 10.6', () => {
    expect(ENDOCRINE_PATHWAYS_STEP_COUNT).toBe(5)
    expect(ENDOCRINE_PATHWAYS_STEP_TITLES).toHaveLength(5)
    expect(ENDOCRINE_PATHWAYS_STEP_TITLES[0]).toContain('insulin-glucagon')
    expect(ENDOCRINE_PATHWAYS_STEP_TITLES[1]).toContain('Rapid stimulus')
    expect(ENDOCRINE_PATHWAYS_STEP_TITLES[2]).toContain('Thyroxine')
    expect(ENDOCRINE_PATHWAYS_STEP_TITLES[3]).toContain('Addison')
    expect(ENDOCRINE_PATHWAYS_STEP_TITLES[4]).toContain('Gonadal')
  })

  it('clamps out-of-range scroll indices safely', () => {
    expect(clampStep(-5, ENDOCRINE_PATHWAYS_STEP_COUNT)).toBe(0)
    expect(clampStep(42, ENDOCRINE_PATHWAYS_STEP_COUNT)).toBe(4)
  })
})
