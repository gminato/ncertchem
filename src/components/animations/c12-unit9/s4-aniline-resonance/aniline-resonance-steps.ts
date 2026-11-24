import {
  NCERT_9_6_BASICITY_ORDERS,
  NCERT_AMMONIA_PKB,
  NCERT_TABLE_9_3,
  type PkbEntry,
} from '@/lib/chem/ncert-c12-unit9-data'

export interface AnilineResonanceStepSpec {
  readonly index: number
  readonly badge: string
  readonly title: string
  readonly footer: string
  readonly alt: string
}

export const ANILINE_RESONANCE_STEP_COUNT = 4

export const ANILINE_RESONANCE_STEPS: readonly AnilineResonanceStepSpec[] = [
  {
    index: 0,
    badge: 'Step 1 of 4',
    title: 'Localised NH₃ vs conjugated Aniline',
    footer: 'Aniline (pKb 9.38) is far weaker than NH₃ (4.75) due to ring conjugation',
    alt: 'Side-by-side comparison of ammonia with a localised sp3 lone pair (pKb 4.75) and aniline with its nitrogen lone pair conjugated into the benzene pi system (pKb 9.38).',
  },
  {
    index: 1,
    badge: 'Step 2 of 4',
    title: 'Five resonance structures of aniline (I–V)',
    footer: 'Lone pair delocalises onto ortho and para ring carbons (C-2, C-4, C-6)',
    alt: 'All five resonance contributors I through V of neutral aniline showing electron delocalisation from nitrogen into the ortho and para positions of the benzene ring.',
  },
  {
    index: 2,
    badge: 'Step 3 of 4',
    title: 'Anilinium ion retains only 2 Kekulé forms',
    footer: 'Protonation sacrifices 3 resonance structures, resisting proton acceptance',
    alt: 'Protonation of aniline to anilinium ion C6H5NH3+ reduces the five resonance structures down to just two Kekule structures, making protonation thermodynamically unfavourable.',
  },
  {
    index: 3,
    badge: 'Step 4 of 4',
    title: '−CH₂− spacer & ring substituent effects',
    footer: '−OCH₃ and −CH₃ raise aniline basicity; −NO₂, −SO₃H, −COOH, −X lower it',
    alt: 'Phenylmethanamine (pKb 4.70) with a -CH2- spacer blocking conjugation alongside electron-releasing (-OCH3, -CH3) and electron-withdrawing (-NO2, -SO3H, -COOH, -X) ring substituents on aniline.',
  },
] as const

export function getAnilineResonanceStep(step: number): AnilineResonanceStepSpec {
  const idx = Math.min(Math.max(Math.round(step), 0), ANILINE_RESONANCE_STEP_COUNT - 1)
  return ANILINE_RESONANCE_STEPS[idx]
}

function findEntry(name: string): PkbEntry {
  if (name === 'Ammonia') return NCERT_AMMONIA_PKB
  const found = NCERT_TABLE_9_3.find((row) => row.name === name)
  if (!found) throw new Error(`Missing Table 9.3 entry: ${name}`)
  return found
}

export const ANILINE_COMPARISON_DATA = {
  ammonia: findEntry('Ammonia'),
  aniline: findEntry('Benzenamine'),
  phenylmethanamine: findEntry('Phenylmethanamine'),
  anilineForms: NCERT_9_6_BASICITY_ORDERS.arylaminesVsAmmonia.anilineResonanceStructures,
  aniliniumForms: NCERT_9_6_BASICITY_ORDERS.arylaminesVsAmmonia.aniliniumResonanceStructures,
  releasing: NCERT_9_6_BASICITY_ORDERS.arylaminesVsAmmonia.substituentEffects.electronReleasingIncrease,
  withdrawing: NCERT_9_6_BASICITY_ORDERS.arylaminesVsAmmonia.substituentEffects.electronWithdrawingDecrease,
} as const
