import { NCERT_TABLE_10_2 } from '@/lib/chem/ncert-c12-unit10-data'

export interface ArchitectureChiralityStepSpec {
  readonly index: number
  readonly badge: string
  readonly title: string
  readonly footer: string
  readonly alt: string
}

export const ARCHITECTURE_CHIRALITY_STEP_COUNT = 5

export const ARCHITECTURE_CHIRALITY_STEPS: readonly ArchitectureChiralityStepSpec[] = [
  {
    index: 0,
    badge: 'Step 1 of 5',
    title: 'α-Carbon locant & protein blueprint',
    footer: 'Protein hydrolysis yields only α-amino acids: R−CH(NH₂)−COOH',
    alt: 'Four-carbon carboxylic acid chain showing C-1 carboxyl carbon, C-2 alpha-carbon carrying the amino group, and ghosted beta and gamma positions.',
  },
  {
    index: 1,
    badge: 'Step 2 of 5',
    title: 'Shared backbone & 20 variable R groups',
    footer: '19 share R−CH(NH₂)−COOH; Proline closes a 5-membered pyrrolidine ring',
    alt: 'Conserved L-amino acid backbone beside representative side chains from Table 10.2 and Proline closing a cyclic 5-membered pyrrolidine ring.',
  },
  {
    index: 2,
    badge: 'Step 3 of 5',
    title: 'Table 10.2: acid-base & dietary classes',
    footer: '15 Neutral + 2 Acidic + 3 Basic = 20  |  10 Essential* (diet required)',
    alt: 'All 20 natural amino acids from NCERT Table 10.2 grouped into 15 neutral, 2 acidic, and 3 basic residues with asterisks marking the 10 essential amino acids.',
  },
  {
    index: 3,
    badge: 'Step 4 of 5',
    title: 'Glycine (achiral) vs Alanine (chiral)',
    footer: 'Glycine has two identical H atoms; the other 19 are optically active',
    alt: 'Mirror plane comparison between achiral glycine (two identical hydrogen atoms on C-alpha, superposable) and chiral alanine (four different groups, non-superposable).',
  },
  {
    index: 4,
    badge: 'Step 5 of 5',
    title: 'Fischer projection: L- vs D-amino acids',
    footer: 'Natural proteins use almost exclusively L-amino acids (−NH₂ on left)',
    alt: 'Standard Fischer projections with COOH at top and R at bottom comparing the natural L-amino acid (-NH2 on left) with its mirror D-enantiomer (-NH2 on right).',
  },
] as const

export function getArchitectureChiralityStep(step: number): ArchitectureChiralityStepSpec {
  const idx = Math.min(Math.max(Math.round(step), 0), ARCHITECTURE_CHIRALITY_STEP_COUNT - 1)
  return ARCHITECTURE_CHIRALITY_STEPS[idx]
}

export interface ClassGroupChip {
  readonly threeLetter: string
  readonly essential: boolean
}

export function getTable102ClassGroups(): {
  neutral: readonly ClassGroupChip[]
  acidic: readonly ClassGroupChip[]
  basic: readonly ClassGroupChip[]
  essentialCount: number
} {
  const mapChip = (threeLetter: string, essential: boolean): ClassGroupChip => ({
    threeLetter,
    essential,
  })
  return {
    neutral: NCERT_TABLE_10_2.filter((a) => a.acidBaseClass === 'neutral').map((a) =>
      mapChip(a.threeLetter, a.essential)
    ),
    acidic: NCERT_TABLE_10_2.filter((a) => a.acidBaseClass === 'acidic').map((a) =>
      mapChip(a.threeLetter, a.essential)
    ),
    basic: NCERT_TABLE_10_2.filter((a) => a.acidBaseClass === 'basic').map((a) =>
      mapChip(a.threeLetter, a.essential)
    ),
    essentialCount: NCERT_TABLE_10_2.filter((a) => a.essential).length,
  }
}
