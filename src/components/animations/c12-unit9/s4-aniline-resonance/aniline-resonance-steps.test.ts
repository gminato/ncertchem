import { describe, expect, it } from 'vitest'
import {
  ANILINE_COMPARISON_DATA,
  ANILINE_RESONANCE_STEPS,
  ANILINE_RESONANCE_STEP_COUNT,
  getAnilineResonanceStep,
} from './aniline-resonance-steps'

describe('aniline-resonance-steps', () => {
  it('defines all 4 Scrolly steps with safe clamping', () => {
    expect(ANILINE_RESONANCE_STEPS).toHaveLength(ANILINE_RESONANCE_STEP_COUNT)
    expect(getAnilineResonanceStep(-1).index).toBe(0)
    expect(getAnilineResonanceStep(10).index).toBe(3)
    expect(getAnilineResonanceStep(1).badge).toBe('Step 2 of 4')
  })

  it('matches exact NCERT Table 9.3 values and resonance contributor counts', () => {
    expect(ANILINE_COMPARISON_DATA.ammonia.printed).toBe('4.75')
    expect(ANILINE_COMPARISON_DATA.aniline.printed).toBe('9.38')
    expect(ANILINE_COMPARISON_DATA.phenylmethanamine.printed).toBe('4.70')
    expect(ANILINE_COMPARISON_DATA.anilineForms).toBe(5)
    expect(ANILINE_COMPARISON_DATA.aniliniumForms).toBe(2)
  })
})
