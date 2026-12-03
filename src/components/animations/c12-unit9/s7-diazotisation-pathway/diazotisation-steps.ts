import { NCERT_9_7_TO_9_8_DIAZONIUM } from '@/lib/chem/ncert-c12-unit9-data'

export interface DiazotisationStepSpec {
  readonly index: number
  readonly badge: string
  readonly title: string
  readonly bathTempK: number
  readonly temperatureWindowK: readonly [number, number]
  readonly hclEquivShown: 1 | 2
  readonly footer: string
}

export const DIAZOTISATION_STEP_COUNT = 4

const TEMP_WINDOW = NCERT_9_7_TO_9_8_DIAZONIUM.preparationDiazotisation.temperatureK

export const DIAZOTISATION_STEPS: readonly DiazotisationStepSpec[] = [
  {
    index: 0,
    badge: 'Step 1 of 4',
    title: 'In situ HNO₂ generation (273-278 K)',
    bathTempK: 275,
    temperatureWindowK: TEMP_WINDOW,
    hclEquivShown: 1,
    footer: '1st equiv HCl reacts with NaNO₂ in the chilled flask to form HNO₂ + NaCl',
  },
  {
    index: 1,
    badge: 'Step 2 of 4',
    title: 'Aniline couples with HNO₂ + 2nd HCl',
    bathTempK: 275,
    temperatureWindowK: TEMP_WINDOW,
    hclEquivShown: 2,
    footer: 'Amine N pairs with HNO₂ nitrogen; 2 H₂O leave to form -N⁺≡N:',
  },
  {
    index: 2,
    badge: 'Step 3 of 4',
    title: 'Cold aqueous C₆H₅N₂⁺Cl⁻ solution',
    bathTempK: 275,
    temperatureWindowK: TEMP_WINDOW,
    hclEquivShown: 2,
    footer: 'Water-soluble C₆H₅N₂⁺Cl⁻ stays cold at 273-278 K for immediate synthetic use',
  },
  {
    index: 3,
    badge: 'Step 4 of 4',
    title: 'Warming vs drying vs HBF₄ exchange',
    bathTempK: 298,
    temperatureWindowK: TEMP_WINDOW,
    hclEquivShown: 2,
    footer: 'Warm Cl⁻ loses N₂↑; dry Cl⁻ decomposes; BF₄⁻ stays stable',
  },
] as const

export function getDiazotisationStep(step: number): DiazotisationStepSpec {
  const idx = Math.min(Math.max(Math.trunc(step), 0), DIAZOTISATION_STEP_COUNT - 1)
  return DIAZOTISATION_STEPS[idx]
}
