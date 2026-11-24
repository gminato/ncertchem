import { NCERT_10_1_3_DISACCHARIDES } from '@/lib/chem/ncert-c12-unit10-data'

export const DISACCHARIDE_STEP_COUNT = 4

export const DISACCHARIDE_STEP_DATA = {
  sucrose: NCERT_10_1_3_DISACCHARIDES.find((d) => d.id === 'sucrose')!,
  maltose: NCERT_10_1_3_DISACCHARIDES.find((d) => d.id === 'maltose')!,
  lactose: NCERT_10_1_3_DISACCHARIDES.find((d) => d.id === 'lactose')!,
} as const

export const DISACCHARIDE_STEP_ALTS: readonly string[] = [
  'Condensation of two monosaccharide hydroxyl groups losing H2O to form an oxide glycosidic linkage and the reducing versus non-reducing rule',
  'Sucrose linking C-1 of alpha-D-glucose to C-2 of inverted beta-D-fructose as a non-reducing sugar, plus hydrolysis into glucose (+52.5 deg) and fructose (-92.4 deg) invert sugar',
  'Maltose linking C-1 of alpha-D-glucose (I) to C-4 of alpha-D-glucose (II), leaving C-1 of ring II free to open as a reducing sugar',
  'Lactose linking C-1 of beta-D-galactose via a stepped beta-glycosidic bridge to C-4 of beta-D-glucose, leaving glucose C-1 free as a reducing sugar',
] as const
