import { describe, expect, it } from 'vitest'
import {
  HELIX_RNA_STEPS,
  HELIX_RNA_STEP_COUNT,
  getHelixRnaStep,
} from './dna-helix-rna-steps'

describe('dna-helix-and-rna-types Scrolly steps', () => {
  it('defines four steps covering primary structure, A=T/G≡C, Fig. 10.7, and RNA types', () => {
    expect(HELIX_RNA_STEP_COUNT).toBe(4)
    expect(HELIX_RNA_STEPS).toHaveLength(4)
    expect(HELIX_RNA_STEPS.map((s) => s.index)).toEqual([0, 1, 2, 3])
    expect(HELIX_RNA_STEPS[2].figureRef).toBe('NCERT Fig. 10.7')
    expect(HELIX_RNA_STEPS[3].footer).toContain('m-RNA')
    expect(HELIX_RNA_STEPS[3].footer).toContain('r-RNA')
    expect(HELIX_RNA_STEPS[3].footer).toContain('t-RNA')
  })

  it('clamps out-of-range step indices safely', () => {
    expect(getHelixRnaStep(-1).index).toBe(0)
    expect(getHelixRnaStep(10).index).toBe(3)
    expect(getHelixRnaStep(1.9).index).toBe(1)
  })
})
