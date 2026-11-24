import { describe, expect, it } from 'vitest'
import {
  ARCHITECTURE_CHIRALITY_STEPS,
  ARCHITECTURE_CHIRALITY_STEP_COUNT,
  getArchitectureChiralityStep,
  getTable102ClassGroups,
} from './architecture-chirality-steps'

describe('architecture-chirality-steps', () => {
  it('defines 5 steps with index clamping', () => {
    expect(ARCHITECTURE_CHIRALITY_STEPS).toHaveLength(ARCHITECTURE_CHIRALITY_STEP_COUNT)
    expect(getArchitectureChiralityStep(-1).index).toBe(0)
    expect(getArchitectureChiralityStep(99).index).toBe(4)
    expect(getArchitectureChiralityStep(2).badge).toBe('Step 3 of 5')
  })

  it('derives exact Table 10.2 counts (15 neutral, 2 acidic, 3 basic, 10 essential)', () => {
    const groups = getTable102ClassGroups()
    expect(groups.neutral).toHaveLength(15)
    expect(groups.acidic).toHaveLength(2)
    expect(groups.basic).toHaveLength(3)
    expect(groups.essentialCount).toBe(10)
    expect(groups.acidic.map((a) => a.threeLetter)).toEqual(['Glu', 'Asp'])
    expect(groups.basic.map((a) => a.threeLetter)).toEqual(['Arg', 'Lys', 'His'])
    expect(groups.basic.every((a) => a.essential)).toBe(true)
  })
})
