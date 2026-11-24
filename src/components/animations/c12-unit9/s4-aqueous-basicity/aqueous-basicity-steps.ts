import { NCERT_AMMONIA_PKB, NCERT_TABLE_9_3, type PkbEntry } from '@/lib/chem/ncert-c12-unit9-data'

export interface AqueousBasicityStepSpec {
  readonly index: number
  readonly badge: string
  readonly title: string
  readonly footer: string
  readonly alt: string
}

export const AQUEOUS_BASICITY_STEP_COUNT = 5

export const AQUEOUS_BASICITY_STEPS: readonly AqueousBasicityStepSpec[] = [
  {
    index: 0,
    badge: 'Step 1 of 5',
    title: 'Protonation equilibrium & pKb scale',
    footer: 'Smaller pKb (larger Kb) indicates a stronger base in water',
    alt: 'Reversible protonation of R-NH2 by water with curved electron arrows from the nitrogen lone pair to H-OH, alongside the Kb expression and pKb scale.',
  },
  {
    index: 1,
    badge: 'Step 2 of 5',
    title: 'Gas phase: +I inductive push alone',
    footer: 'In the gas phase without solvent, basicity rises cleanly: 3° > 2° > 1° > NH₃',
    alt: 'Gas-phase inductive effect across NH3, primary, secondary, and tertiary amines showing +I arrows pushing electron density toward nitrogen and dispersing cation positive charge.',
  },
  {
    index: 2,
    badge: 'Step 3 of 5',
    title: 'Aqueous cation hydration (H-bonds)',
    footer: 'Solvation stability runs 1° > 2° > 3°, opposing the +I inductive order',
    alt: 'Hydration shells around primary, secondary, and tertiary ammonium cations showing 3, 2, and 1 N-H to OH2 hydrogen bonds respectively.',
  },
  {
    index: 3,
    badge: 'Step 4 of 5',
    title: 'Steric bulk: −CH₃ vs −C₂H₅',
    footer: 'Compact −CH₃ favours 1° hydration; bulky −C₂H₅ lifts 3° via +I',
    alt: 'Steric hindrance comparison between compact methyl and bulkier ethyl cations explaining why CH3NH2 (pKb 3.38) beats (CH3)3N (4.22) while (C2H5)3N (3.25) beats C2H5NH2 (3.29).',
  },
  {
    index: 4,
    badge: 'Step 5 of 5',
    title: 'Table 9.3 aqueous pKb ranking',
    footer: 'Secondary (2°) amines peak in both series; ammonia sits weaker at 4.75',
    alt: 'Horizontal aqueous basicity chart from Table 9.3 showing both ethyl and methyl series peaking at 2° amines with ammonia weakest at pKb 4.75.',
  },
] as const

export function getAqueousBasicityStep(step: number): AqueousBasicityStepSpec {
  const idx = Math.min(Math.max(Math.round(step), 0), AQUEOUS_BASICITY_STEP_COUNT - 1)
  return AQUEOUS_BASICITY_STEPS[idx]
}

function requirePkb(name: string): PkbEntry {
  if (name === 'Ammonia') return NCERT_AMMONIA_PKB
  const found = NCERT_TABLE_9_3.find((row) => row.name === name)
  if (!found) throw new Error(`Missing Table 9.3 entry: ${name}`)
  return found
}

export interface ChartRow {
  readonly series: 'Ethyl series' | 'Methyl series' | 'Reference'
  readonly formula: string
  readonly classTag: string
  readonly pKb: number
  readonly printed: string
  readonly isWinner: boolean
}

export const AQUEOUS_CHART_ROWS: readonly ChartRow[] = [
  { series: 'Ethyl series', formula: requirePkb('N-Ethylethanamine').unicode, classTag: '2°', pKb: requirePkb('N-Ethylethanamine').pKb, printed: requirePkb('N-Ethylethanamine').printed, isWinner: true },
  { series: 'Ethyl series', formula: requirePkb('N,N-Diethylethanamine').unicode, classTag: '3°', pKb: requirePkb('N,N-Diethylethanamine').pKb, printed: requirePkb('N,N-Diethylethanamine').printed, isWinner: false },
  { series: 'Ethyl series', formula: requirePkb('Ethanamine').unicode, classTag: '1°', pKb: requirePkb('Ethanamine').pKb, printed: requirePkb('Ethanamine').printed, isWinner: false },
  { series: 'Methyl series', formula: requirePkb('N-Methylmethanamine').unicode, classTag: '2°', pKb: requirePkb('N-Methylmethanamine').pKb, printed: requirePkb('N-Methylmethanamine').printed, isWinner: true },
  { series: 'Methyl series', formula: requirePkb('Methanamine').unicode, classTag: '1°', pKb: requirePkb('Methanamine').pKb, printed: requirePkb('Methanamine').printed, isWinner: false },
  { series: 'Methyl series', formula: requirePkb('N,N-Dimethylmethanamine').unicode, classTag: '3°', pKb: requirePkb('N,N-Dimethylmethanamine').pKb, printed: requirePkb('N,N-Dimethylmethanamine').printed, isWinner: false },
  { series: 'Reference', formula: NCERT_AMMONIA_PKB.unicode, classTag: 'ref', pKb: NCERT_AMMONIA_PKB.pKb, printed: NCERT_AMMONIA_PKB.printed, isWinner: false },
] as const

/** Maps pKb in [2.7, 5.2] to bar width inside maxW (smaller pKb = longer bar = stronger base). */
export function strengthBarWidth(pKb: number, maxW: number): number {
  const clamped = Math.min(5.2, Math.max(2.7, pKb))
  return Math.round(((5.35 - clamped) / (5.35 - 2.7)) * maxW)
}
