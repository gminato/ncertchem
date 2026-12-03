import {
  NCERT_10_1_2_FRUCTOSE,
  NCERT_10_1_2_GLUCOSE_ANOMERS,
  NCERT_10_1_2_OPEN_CHAIN_ANOMALIES,
} from '@/lib/chem/ncert-c12-unit10-data'

export const CYCLIC_RINGS_STEP_COUNT = 5

export const CYCLIC_RINGS_DATA = {
  anomalies: NCERT_10_1_2_OPEN_CHAIN_ANOMALIES,
  alphaGlucose: NCERT_10_1_2_GLUCOSE_ANOMERS[0],
  betaGlucose: NCERT_10_1_2_GLUCOSE_ANOMERS[1],
  fructose: NCERT_10_1_2_FRUCTOSE,
} as const

export const CYCLIC_RINGS_STEP_ALTS: readonly string[] = [
  'Three open-chain anomalies of glucose: negative Schiff and NaHSO3 tests, unreactive pentaacetate with hydroxylamine, and alpha 419 K vs beta 423 K crystals',
  'Intramolecular nucleophilic addition of C-5 hydroxyl oxygen onto C-1 aldehyde carbon forming a 6-membered cyclic hemiacetal in equilibrium',
  'Cyclic Fischer projections of alpha-D-(+)-glucose with C-1 OH on right and beta-D-(+)-glucose with C-1 OH on left showing the C-1 anomeric carbon',
  'Haworth projections of alpha and beta-D-(+)-glucopyranose alongside parent pyran (5 carbons and 1 oxygen)',
  'D-(-)-Fructose C-5 hydroxyl addition to C-2 ketone forming five-membered alpha and beta-D-(-)-fructofuranose rings alongside parent furan (4 carbons and 1 oxygen)',
] as const

export function clampCyclicRingsStep(step: number): number {
  if (!Number.isFinite(step)) return 0
  return Math.min(CYCLIC_RINGS_STEP_COUNT - 1, Math.max(0, Math.round(step)))
}
