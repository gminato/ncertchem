import {
  NCERT_10_1_2_FRUCTOSE,
  NCERT_10_1_2_OPEN_CHAIN_ANOMALIES,
  NCERT_10_1_3_DISACCHARIDES,
} from '@/lib/chem/ncert-c12-unit10-data'

export const FRUCTOSE_STEP_COUNT = 4

export const FRUCTOSE_STEP_DATA = {
  formula: NCERT_10_1_2_FRUCTOSE.unicode,
  monosaccharideClass: NCERT_10_1_2_FRUCTOSE.monosaccharideClass,
  specificRotationDeg:
    NCERT_10_1_3_DISACCHARIDES.find((d) => d.id === 'sucrose')?.fructoseSpecificRotationDeg ?? -92.4,
  furan: NCERT_10_1_2_FRUCTOSE.parentHeterocycle,
  pyran: NCERT_10_1_2_OPEN_CHAIN_ANOMALIES.parentHeterocycle,
  alpha: NCERT_10_1_2_FRUCTOSE.anomers[0],
  beta: NCERT_10_1_2_FRUCTOSE.anomers[1],
} as const

export const FRUCTOSE_STEP_ALTS: readonly string[] = [
  'Open-chain Fischer projection of D-(-)-fructose showing the ketonic C-2 carbonyl, D-series C-5 hydroxyl on the right, and polarimeter dial pointing left to -92.4 degrees',
  'Intramolecular hemiketal attack of the C-5 hydroxyl oxygen onto the C-2 carbonyl carbon alongside parent furan (4 C + 1 O) and pyran (5 C + 1 O) rings',
  'Alpha-D-(-)-fructofuranose in cyclic Fischer and Haworth projections with C-2 hydroxyl pointing right in Fischer and down in Haworth',
  'Beta-D-(-)-fructofuranose showing C-2 inversion so the anomeric hydroxyl points left in Fischer and up in Haworth as the sucrose coupling partner',
] as const
