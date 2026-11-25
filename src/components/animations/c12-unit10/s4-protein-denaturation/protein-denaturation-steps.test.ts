import { describe, expect, it } from 'vitest'
import { NCERT_10_2_4_DENATURATION } from '@/lib/chem/ncert-c12-unit10-data'
import {
  DENATURATION_EXAMPLES,
  DENATURATION_STEP_SUMMARY,
  PROTEIN_DENATURATION_STEP_ALTS,
  PROTEIN_DENATURATION_STEP_COUNT,
} from './protein-denaturation-steps'

describe('protein-denaturation-steps', () => {
  it('defines 4 steps with alt descriptions', () => {
    expect(PROTEIN_DENATURATION_STEP_COUNT).toBe(4)
    expect(PROTEIN_DENATURATION_STEP_ALTS).toHaveLength(4)
    expect(DENATURATION_STEP_SUMMARY).toHaveLength(4)
  })

  it('keeps 1° primary structure 100% intact across every denaturation stage', () => {
    for (const s of DENATURATION_STEP_SUMMARY) {
      expect(s.primaryStatus).toBe('100% Intact')
    }
    expect(DENATURATION_STEP_SUMMARY[0].activityPct).toBe(100)
    expect(DENATURATION_STEP_SUMMARY[2].activityPct).toBe(0)
    expect(DENATURATION_STEP_SUMMARY[3].activityPct).toBe(0)
  })

  it('matches NCERT egg white boiling and lactic-acid milk curdling examples', () => {
    expect(DENATURATION_EXAMPLES.eggWhite.process).toBe(NCERT_10_2_4_DENATURATION.examples[0].process)
    expect(DENATURATION_EXAMPLES.milkCurdling.cause).toContain('lactic acid')
    expect(DENATURATION_EXAMPLES.intactLevel).toBe('Primary structure (1°)')
    expect(DENATURATION_EXAMPLES.destroyedLevels).toContain('Secondary structure (2°)')
    expect(DENATURATION_EXAMPLES.destroyedLevels).toContain('Tertiary structure (3°)')
  })
})
