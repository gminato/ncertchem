import { NCERT_9_4_HALIDE_REACTIVITY_ORDER, NCERT_9_6_REACTIONS } from '@/lib/chem/ncert-c12-unit9-data'

export interface AlkylationAcylationStepState {
  readonly stepIndex: number
  readonly id: 'alkylation-cascade' | 'acylation-mechanism' | 'pyridine-and-examples' | 'acylation-boundaries'
  readonly title: string
  readonly ariaLabel: string
  readonly badge: string
}

export const HALIDE_ORDER = NCERT_9_4_HALIDE_REACTIVITY_ORDER

export const ALKYLATION_RECORD = NCERT_9_6_REACTIONS.find((r) => r.id === 'alkylation')!
export const ACYLATION_RECORD = NCERT_9_6_REACTIONS.find((r) => r.id === 'acylation-acid-chloride-anhydride')!
export const BENZOYLATION_RECORD = NCERT_9_6_REACTIONS.find((r) => r.id === 'benzoylation')!

export const ALKYLATION_ACYLATION_STEPS: readonly AlkylationAcylationStepState[] = [
  {
    stepIndex: 0,
    id: 'alkylation-cascade',
    title: 'Stepwise Nucleophilic Alkylation',
    ariaLabel:
      'Alkylation cascade: nitrogen lone pair on primary amine attacks alkyl halide R-X to displace X minus, stepping through secondary amine, tertiary amine, and quaternary ammonium salt R4N+X-, with halide reactivity RI > RBr > RCl.',
    badge: 'Section 9.6.2',
  },
  {
    stepIndex: 1,
    id: 'acylation-mechanism',
    title: 'Nucleophilic Acyl Substitution',
    ariaLabel:
      'Acylation of ethanamine with ethanoyl chloride: nitrogen lone pair attacks carbonyl carbon to form a tetrahedral intermediate with N+ and O-, which expels Cl- and loses H+ to yield N-ethylethanamide and HCl.',
    badge: 'Section 9.6.3',
  },
  {
    stepIndex: 2,
    id: 'pyridine-and-examples',
    title: 'Pyridine Scavenger, Acetanilide & Benzoylation',
    ariaLabel:
      'Pyridine scavenges HCl to shift acylation equilibrium right. Aniline with ethanoic anhydride gives acetanilide and ethanoic acid. Methanamine with benzoyl chloride gives N-methylbenzamide.',
    badge: 'Section 9.6.3',
  },
  {
    stepIndex: 3,
    id: 'acylation-boundaries',
    title: 'Two Structural Boundaries of Acylation',
    ariaLabel:
      'Tertiary amines have zero N-H bonds so they do not undergo acylation. Carboxylic acids mixed with amines at room temperature transfer a proton to form an ammonium carboxylate salt.',
    badge: 'Section 9.6.3',
  },
] as const

export function getAlkylationAcylationStep(step: number): AlkylationAcylationStepState {
  const clamped = Math.max(0, Math.min(ALKYLATION_ACYLATION_STEPS.length - 1, Math.floor(step)))
  return ALKYLATION_ACYLATION_STEPS[clamped]
}
