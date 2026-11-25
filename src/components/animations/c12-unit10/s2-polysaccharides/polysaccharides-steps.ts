import {
  NCERT_10_1_4_POLYSACCHARIDES,
  NCERT_10_1_4_STARCH_COMPONENTS,
} from '@/lib/chem/ncert-c12-unit10-data'

export const POLYSACCHARIDE_STEP_COUNT = 4

export const POLYSACCHARIDE_STEP_DATA = {
  amylose: NCERT_10_1_4_STARCH_COMPONENTS.find((c) => c.id === 'amylose')!,
  amylopectin: NCERT_10_1_4_STARCH_COMPONENTS.find((c) => c.id === 'amylopectin')!,
  glycogen: NCERT_10_1_4_POLYSACCHARIDES.find((p) => p.id === 'glycogen')!,
  cellulose: NCERT_10_1_4_POLYSACCHARIDES.find((p) => p.id === 'cellulose')!,
} as const

export const POLYSACCHARIDE_STEP_ALTS: readonly string[] = [
  'Amylose showing three alpha-D-glucose rings linked C1-O-C4 alongside an unbranched water-soluble coil of 200 to 1000 units',
  'Amylopectin showing alpha-1,4 chains plus a C1-O-C6 branch onto C-6 CH2 alongside a moderately branched water-insoluble polymer',
  'Glycogen animal starch with dense multi-branched alpha-1,4 and alpha-1,6 architecture for rapid enzymatic glucose release in liver, muscles, and brain',
  'Cellulose showing stepped diagonal beta-1,4 linkages between beta-D-glucose rings aligned into parallel rigid plant cell-wall fibres',
] as const
