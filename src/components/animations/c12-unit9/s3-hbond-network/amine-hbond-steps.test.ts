import { describe, expect, it } from 'vitest'
import {
  AMINE_HBOND_STEP_COUNT,
  AMINE_HBOND_STEP_TITLES,
  HBOND_ALCOHOL,
  HBOND_EN_NITROGEN,
  HBOND_EN_OXYGEN,
  HBOND_GAPS,
  HBOND_PRIMARY_AMINE,
  HBOND_SECONDARY_AMINE,
  HBOND_TERTIARY_AMINE,
} from './amine-hbond-steps'

describe('amine-hbond-network Scrolly steps', () => {
  it('matches the 4 MDX Steps', () => {
    expect(AMINE_HBOND_STEP_COUNT).toBe(4)
    expect(AMINE_HBOND_STEP_TITLES).toHaveLength(4)
  })

  it('tracks NCERT electronegativity and donor count differences accurately', () => {
    expect(HBOND_EN_NITROGEN).toBe(3.0)
    expect(HBOND_EN_OXYGEN).toBe(3.5)

    expect(HBOND_PRIMARY_AMINE.donorsPerMolecule).toBe(2)
    expect(HBOND_SECONDARY_AMINE.donorsPerMolecule).toBe(1)
    expect(HBOND_TERTIARY_AMINE.donorsPerMolecule).toBe(0)

    expect(HBOND_PRIMARY_AMINE.bpK).toBe(350.8)
    expect(HBOND_SECONDARY_AMINE.bpK).toBe(329.3)
    expect(HBOND_TERTIARY_AMINE.bpK).toBe(310.5)
    expect(HBOND_ALCOHOL.bpK).toBe(390.3)

    expect(HBOND_GAPS.primaryVsSecondaryK).toBe(21.5)
    expect(HBOND_GAPS.secondaryVsTertiaryK).toBe(18.8)
    expect(HBOND_GAPS.isomericAmineSpreadK).toBe(40.3)
  })
})
