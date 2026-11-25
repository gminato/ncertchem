import { describe, expect, it } from 'vitest'
import {
  BUILDING_BLOCKS_STEPS,
  BUILDING_BLOCKS_STEP_COUNT,
  getBuildingBlockStep,
} from './nucleic-acid-building-blocks-steps'

describe('nucleic-acid-building-blocks Scrolly steps', () => {
  it('defines five steps matching the MDX scrolly and NCERT figures', () => {
    expect(BUILDING_BLOCKS_STEP_COUNT).toBe(5)
    expect(BUILDING_BLOCKS_STEPS).toHaveLength(5)
    expect(BUILDING_BLOCKS_STEPS.map((s) => s.index)).toEqual([0, 1, 2, 3, 4])
    expect(BUILDING_BLOCKS_STEPS[2].figureRef).toBe('NCERT Fig. 10.5a')
    expect(BUILDING_BLOCKS_STEPS[3].figureRef).toBe('NCERT Fig. 10.5b')
    expect(BUILDING_BLOCKS_STEPS[4].figureRef).toBe('NCERT Fig. 10.6')
  })

  it('clamps out-of-range and non-integer step indices safely', () => {
    expect(getBuildingBlockStep(-2).index).toBe(0)
    expect(getBuildingBlockStep(99).index).toBe(4)
    expect(getBuildingBlockStep(2.8).index).toBe(2)
    expect(getBuildingBlockStep(Number.NaN).index).toBe(0)
  })
})
