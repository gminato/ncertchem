import { NCERT_9_6_HINSBERG_TEST, NCERT_9_6_REACTIONS } from '@/lib/chem/ncert-c12-unit9-data'

export interface DiagnosticTestsStepState {
  readonly stepIndex: number
  readonly id:
    | 'carbylamine-test'
    | 'nitrous-aliphatic'
    | 'nitrous-aromatic'
    | 'hinsberg-primary-mechanism'
    | 'hinsberg-comparison'
  readonly title: string
  readonly ariaLabel: string
  readonly badge: string
}

export const CARBYLAMINE_RECORD = NCERT_9_6_REACTIONS.find((r) => r.id === 'carbylamine-test')!
export const NITROUS_ALIPHATIC_RECORD = NCERT_9_6_REACTIONS.find((r) => r.id === 'nitrous-acid-aliphatic')!
export const NITROUS_AROMATIC_RECORD = NCERT_9_6_REACTIONS.find((r) => r.id === 'nitrous-acid-aromatic')!
export const HINSBERG_OUTCOMES = NCERT_9_6_HINSBERG_TEST

export const DIAGNOSTIC_TESTS_STEPS: readonly DiagnosticTestsStepState[] = [
  {
    stepIndex: 0,
    id: 'carbylamine-test',
    title: 'Carbylamine Test (1° Amines Only)',
    ariaLabel:
      'Carbylamine test: primary amine heated with chloroform and 3 KOH produces foul-smelling isocyanide R-NC plus 3 KCl and 3 H2O; secondary and tertiary amines do not react.',
    badge: 'Section 9.6.4',
  },
  {
    stepIndex: 1,
    id: 'nitrous-aliphatic',
    title: 'Nitrous Acid + 1° Aliphatic Amine',
    ariaLabel:
      'Primary aliphatic amine reacts with nitrous acid (NaNO2 + HCl) through unstable alkyldiazonium chloride, immediately evolving quantitative N2 gas bubbles in water to leave alcohol R-OH and HCl.',
    badge: 'Section 9.6.5',
  },
  {
    stepIndex: 2,
    id: 'nitrous-aromatic',
    title: 'Diazotisation of Aniline (273-278 K)',
    ariaLabel:
      'Aniline reacts with NaNO2 and 2 HCl in an ice bath at 273 to 278 K to yield stable benzenediazonium chloride C6H5N2+Cl- in solution along with NaCl and 2 H2O.',
    badge: 'Section 9.6.5',
  },
  {
    stepIndex: 3,
    id: 'hinsberg-primary-mechanism',
    title: 'Hinsberg Test: Why 1° Sulphonamide Dissolves',
    ariaLabel:
      'Ethanamine reacts with benzenesulphonyl chloride to give N-ethylbenzenesulphonamide. The electron-withdrawing -SO2- group makes the remaining N-H proton strongly acidic, so it dissolves in aqueous alkali.',
    badge: 'Section 9.6.6',
  },
  {
    stepIndex: 4,
    id: 'hinsberg-comparison',
    title: 'Hinsberg Three-Flask Separation (1°, 2°, 3°)',
    ariaLabel:
      'Side-by-side Hinsberg comparison after adding aqueous alkali: 1° sulphonamide dissolves as a clear solution, 2° N,N-diethylbenzenesulphonamide has zero N-H bonds and stays as an insoluble solid, and 3° amine does not react with benzenesulphonyl chloride.',
    badge: 'Section 9.6.6',
  },
] as const

export function getDiagnosticTestsStep(step: number): DiagnosticTestsStepState {
  const clamped = Math.max(0, Math.min(DIAGNOSTIC_TESTS_STEPS.length - 1, Math.floor(step)))
  return DIAGNOSTIC_TESTS_STEPS[clamped]
}
