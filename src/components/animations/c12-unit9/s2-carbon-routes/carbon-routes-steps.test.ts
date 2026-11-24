import { describe, expect, it } from 'vitest'
import {
  CARBON_ROUTES_METHOD_COUNT,
  CARBON_ROUTES_STEPS,
  CARBON_ROUTES_VIEW_HEIGHT,
  CARBON_ROUTES_VIEW_WIDTH,
} from './carbon-routes-steps'

describe('carbon-routes-steps', () => {
  it('defines 5 steps matching the 5 MDX Scrolly steps with valid viewBox geometry', () => {
    expect(CARBON_ROUTES_STEPS).toHaveLength(5)
    expect(CARBON_ROUTES_VIEW_WIDTH).toBe(580)
    expect(CARBON_ROUTES_VIEW_HEIGHT).toBe(410)
    for (let i = 0; i < CARBON_ROUTES_STEPS.length; i++) {
      expect(CARBON_ROUTES_STEPS[i].index).toBe(i)
      expect(CARBON_ROUTES_STEPS[i].ariaLabel.length).toBeGreaterThan(30)
    }
  })

  it('tracks all 6 NCERT Section 9.4 preparation methods', () => {
    expect(CARBON_ROUTES_METHOD_COUNT).toBe(6)
  })
})
