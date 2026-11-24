export interface DiazoniumResonanceStepSpec {
  readonly index: number
  readonly badge: string
  readonly title: string
  readonly activeContributors: readonly ('alkyl' | 'I' | 'II' | 'III' | 'IV' | 'Hybrid')[]
  readonly positiveSites: readonly ('inner-N' | 'C-2' | 'C-4' | 'C-6')[]
  readonly metaPositions: readonly ('C-3' | 'C-5')[]
  readonly footer: string
}

export const DIAZONIUM_RESONANCE_STEP_COUNT = 5

export const DIAZONIUM_RESONANCE_STEPS: readonly DiazoniumResonanceStepSpec[] = [
  {
    index: 0,
    badge: 'Step 1 of 5',
    title: 'Alkyldiazonium vs arenediazonium',
    activeContributors: ['alkyl', 'I'],
    positiveSites: ['inner-N'],
    metaPositions: ['C-3', 'C-5'],
    footer: 'Alkyl sp³ carbon locks +1 on nitrogen; aryl π system conjugates with -N₂⁺',
  },
  {
    index: 1,
    badge: 'Step 2 of 5',
    title: 'Contributor I: C₆H₅-N⁺≡N:',
    activeContributors: ['I'],
    positiveSites: ['inner-N'],
    metaPositions: ['C-3', 'C-5'],
    footer: 'Inner N holds +1 charge; ring π bond and N≡N prepare to shift',
  },
  {
    index: 2,
    badge: 'Step 3 of 5',
    title: 'Contributor II: ortho C-2⁺',
    activeContributors: ['I', 'II'],
    positiveSites: ['inner-N', 'C-2'],
    metaPositions: ['C-3', 'C-5'],
    footer: 'C=N⁺=N⁻ forms as +1 formal charge moves onto ortho carbon C-2',
  },
  {
    index: 3,
    badge: 'Step 4 of 5',
    title: 'Contributor III: para C-4⁺',
    activeContributors: ['II', 'III'],
    positiveSites: ['inner-N', 'C-4'],
    metaPositions: ['C-3', 'C-5'],
    footer: 'Ring π shift transfers +1 charge across to para carbon C-4',
  },
  {
    index: 4,
    badge: 'Step 5 of 5',
    title: 'Contributor IV & resonance hybrid',
    activeContributors: ['IV', 'Hybrid'],
    positiveSites: ['inner-N', 'C-2', 'C-4', 'C-6'],
    metaPositions: ['C-3', 'C-5'],
    footer: 'Positive charge spreads over inner N, ortho (C-2, C-6) and para (C-4)',
  },
] as const

export function getDiazoniumResonanceStep(step: number): DiazoniumResonanceStepSpec {
  const idx = Math.min(Math.max(Math.trunc(step), 0), DIAZONIUM_RESONANCE_STEP_COUNT - 1)
  return DIAZONIUM_RESONANCE_STEPS[idx]
}
