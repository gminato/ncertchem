import { NCERT_10_2_4_DENATURATION, NCERT_10_3_ENZYMES } from '@/lib/chem/ncert-c12-unit10-data'

export interface SpecificityNamingStepSpec {
  readonly index: number
  readonly badge: string
  readonly title: string
  readonly footer: string
  readonly highlightConcept: string
}

export const SPECIFICITY_NAMING_STEP_COUNT = 4

export const SPECIFICITY_NAMING_STEPS: readonly SpecificityNamingStepSpec[] = [
  {
    index: 0,
    badge: 'Step 1 of 4',
    title: 'Globular proteins catalyse mildly at 310 K',
    footer: 'Almost all enzymes are compact globular proteins with folded pockets',
    highlightConcept: NCERT_10_3_ENZYMES.chemicalNature,
  },
  {
    index: 1,
    badge: 'Step 2 of 4',
    title: 'Substrate naming: maltose -> Maltase',
    footer: 'C₁₂H₂₂O₁₁ (Maltose) + H₂O -> 2 C₆H₁₂O₆; sucrose is rejected',
    highlightConcept: NCERT_10_3_ENZYMES.namedExamples[0].reactionUnicode,
  },
  {
    index: 2,
    badge: 'Step 3 of 4',
    title: 'Reaction naming: Oxidoreductases',
    footer: 'Couples oxidation of S₁ with simultaneous reduction of S₂ (-ase)',
    highlightConcept: NCERT_10_3_ENZYMES.namedExamples[1].reactionUnicode,
  },
  {
    index: 3,
    badge: 'Step 4 of 4',
    title: 'Heat or extreme pH denatures the pocket',
    footer: '2° and 3° folds uncoil while the 1° peptide chain stays intact',
    highlightConcept: NCERT_10_2_4_DENATURATION.molecularEffect,
  },
] as const

export function getSpecificityNamingStep(step: number): SpecificityNamingStepSpec {
  const idx = Math.min(Math.max(Math.trunc(step), 0), SPECIFICITY_NAMING_STEP_COUNT - 1)
  return SPECIFICITY_NAMING_STEPS[idx]
}
