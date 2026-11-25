import { NCERT_10_5_DNA_VS_RNA } from '@/lib/chem/ncert-c12-unit10-data'

export interface DnaHelixRnaStepSpec {
  readonly index: number
  readonly badge: string
  readonly title: string
  readonly footer: string
  readonly figureRef: string
}

export const HELIX_RNA_STEP_COUNT = 4

export const HELIX_RNA_STEPS: readonly DnaHelixRnaStepSpec[] = [
  {
    index: 0,
    badge: 'Step 1 of 4',
    title: 'Primary structure: 5′→3′ base sequence',
    footer: 'Sequence of nucleotides along the chain defines primary structure',
    figureRef: 'Section 10.5.2',
  },
  {
    index: 1,
    badge: 'Step 2 of 4',
    title: 'Complementary rungs: A=T vs G≡C',
    footer: 'A=T (2 H-bonds) & G≡C (3 H-bonds) keep rung width equal',
    figureRef: 'Section 10.5.2',
  },
  {
    index: 2,
    badge: 'Step 3 of 4',
    title: 'Antiparallel DNA double helix (Fig. 10.7)',
    footer: 'Complementary strands wind around a helix axis (Watson & Crick)',
    figureRef: 'NCERT Fig. 10.7',
  },
  {
    index: 3,
    badge: 'Step 4 of 4',
    title: 'Single-stranded RNA & three cell types',
    footer: `RNA (${NCERT_10_5_DNA_VS_RNA.rna.bases.join(', ')}) folds on itself as m-RNA, r-RNA, and t-RNA`,
    figureRef: 'Section 10.5.2',
  },
] as const

export function getHelixRnaStep(step: number): DnaHelixRnaStepSpec {
  const idx = Math.min(Math.max(Math.trunc(Number.isFinite(step) ? step : 0), 0), HELIX_RNA_STEP_COUNT - 1)
  return HELIX_RNA_STEPS[idx]
}
