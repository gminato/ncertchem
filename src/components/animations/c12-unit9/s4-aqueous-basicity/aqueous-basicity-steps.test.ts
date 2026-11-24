import { describe, expect, it } from 'vitest'
import {
  AQUEOUS_BASICITY_STEPS,
  AQUEOUS_BASICITY_STEP_COUNT,
  AQUEOUS_CHART_ROWS,
  getAqueousBasicityStep,
  strengthBarWidth,
} from './aqueous-basicity-steps'

describe('aqueous-basicity-steps', () => {
  it('defines all 5 Scrolly steps with clamping', () => {
    expect(AQUEOUS_BASICITY_STEPS).toHaveLength(AQUEOUS_BASICITY_STEP_COUNT)
    expect(getAqueousBasicityStep(-2).index).toBe(0)
    expect(getAqueousBasicityStep(99).index).toBe(4)
    expect(getAqueousBasicityStep(2).badge).toBe('Step 3 of 5')
  })

  it('orders Table 9.3 aqueous pKb chart rows with 2° peaks in both series', () => {
    const ethyl = AQUEOUS_CHART_ROWS.filter((r) => r.series === 'Ethyl series')
    const methyl = AQUEOUS_CHART_ROWS.filter((r) => r.series === 'Methyl series')
    expect(ethyl.map((r) => r.printed)).toEqual(['3.00', '3.25', '3.29'])
    expect(methyl.map((r) => r.printed)).toEqual(['3.27', '3.38', '4.22'])
    expect(ethyl[0].isWinner).toBe(true)
    expect(methyl[0].isWinner).toBe(true)
  })

  it('gives longer bars to smaller pKb values (stronger bases)', () => {
    expect(strengthBarWidth(3.0, 240)).toBeGreaterThan(strengthBarWidth(3.38, 240))
    expect(strengthBarWidth(3.38, 240)).toBeGreaterThan(strengthBarWidth(4.75, 240))
  })
})
