import { describe, expect, it } from 'vitest'
import {
  HORMONE_CLASSES_STEP_COUNT,
  HORMONE_CLASSES_STEP_TITLES,
  clampStep,
} from '@/lib/chem/c12-u10-s8-hormones'

describe('hormone-classes-and-messengers scrolly steps', () => {
  it('defines all 4 chemical-class steps matching Section 10.6', () => {
    expect(HORMONE_CLASSES_STEP_COUNT).toBe(4)
    expect(HORMONE_CLASSES_STEP_TITLES).toHaveLength(4)
    expect(HORMONE_CLASSES_STEP_TITLES[0]).toContain('bloodstream')
    expect(HORMONE_CLASSES_STEP_TITLES[1]).toContain('Steroids')
    expect(HORMONE_CLASSES_STEP_TITLES[2]).toContain('Polypeptides')
    expect(HORMONE_CLASSES_STEP_TITLES[3]).toContain('Amino acid derivatives')
  })

  it('clamps out-of-range scroll indices safely', () => {
    expect(clampStep(-1, HORMONE_CLASSES_STEP_COUNT)).toBe(0)
    expect(clampStep(99, HORMONE_CLASSES_STEP_COUNT)).toBe(3)
  })
})
