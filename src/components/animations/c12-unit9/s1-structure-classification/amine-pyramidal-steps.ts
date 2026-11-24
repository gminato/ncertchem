import {
  NCERT_9_2_CLASSIFICATION,
  NCERT_9_INTRO_APPLICATIONS,
  NCERT_FIG_9_1_TRIMETHYLAMINE,
  NCERT_TABLE_9_1,
  type AmineClass,
} from '@/lib/chem/ncert-c12-unit9-data'

export interface PyramidalClassCard {
  amineClass: AmineClass
  title: string
  formula: string
  cNBonds: 1 | 2 | 3
  nHBonds: 2 | 1 | 0
  arms: readonly [string, string, string]
  isCarbonArm: readonly [boolean, boolean, boolean]
}

export const PYRAMIDAL_STEP_COUNT = 5

export const STEP_0_AMMONIA_TO_METHANAMINE = {
  ammoniaFormula: 'NH₃',
  amineFormula: 'CH₃NH₂',
  amineName: 'Methanamine',
  cNBonds: 1,
  nHBonds: 2,
  amineClass: '1°' as const,
} as const

export const STEP_1_TRIMETHYLAMINE = {
  formula: NCERT_FIG_9_1_TRIMETHYLAMINE.unicode,
  name: NCERT_FIG_9_1_TRIMETHYLAMINE.name,
  iupac: NCERT_FIG_9_1_TRIMETHYLAMINE.iupac,
  hybridisation: NCERT_FIG_9_1_TRIMETHYLAMINE.nitrogenHybridisation,
  geometry: 'Pyramidal',
  tetrahedralDeg: NCERT_FIG_9_1_TRIMETHYLAMINE.tetrahedralAngleDeg,
  bondAngleDeg: NCERT_FIG_9_1_TRIMETHYLAMINE.bondAngleDeg,
  cNBonds: 3,
  nHBonds: 0,
} as const

export const STEP_2_CLASS_CARDS: readonly PyramidalClassCard[] = [
  {
    amineClass: NCERT_9_2_CLASSIFICATION[0].amineClass,
    title: 'Primary (1°)',
    formula: 'R-NH₂',
    cNBonds: 1,
    nHBonds: 2,
    arms: ['R', 'H', 'H'],
    isCarbonArm: [true, false, false],
  },
  {
    amineClass: NCERT_9_2_CLASSIFICATION[1].amineClass,
    title: 'Secondary (2°)',
    formula: "R-NH-R'",
    cNBonds: 2,
    nHBonds: 1,
    arms: ['R', "R'", 'H'],
    isCarbonArm: [true, true, false],
  },
  {
    amineClass: NCERT_9_2_CLASSIFICATION[2].amineClass,
    title: 'Tertiary (3°)',
    formula: "R-N(R')-R''",
    cNBonds: 3,
    nHBonds: 0,
    arms: ['R', "R'", "R''"],
    isCarbonArm: [true, true, true],
  },
] as const

export const STEP_3_SIMPLE_MIXED_AND_TRAP = {
  simple: {
    formula: NCERT_TABLE_9_1[4].unicode,
    label: 'Simple 3°',
    note: 'All 3 groups identical',
  },
  mixed: {
    formula: NCERT_TABLE_9_1[3].unicode,
    label: 'Mixed 2°',
    note: 'Methyl + Ethyl differ',
  },
  trap: {
    formula: NCERT_TABLE_9_1[2].unicode,
    iupac: NCERT_TABLE_9_1[2].iupac,
    common: NCERT_TABLE_9_1[2].common ?? 'Isopropylamine',
    amineClass: NCERT_TABLE_9_1[2].amineClass,
    cNBonds: 1,
    nHBonds: 2,
  },
} as const

export const STEP_4_ARYL_AND_BIO = {
  alkylFormula: 'CH₃-NH₂',
  alkylLabel: 'Alkylamine (1°)',
  arylFormula: NCERT_TABLE_9_1[8].unicode,
  arylName: NCERT_TABLE_9_1[8].common ?? 'Aniline',
  arylLabel: 'Arylamine (1°)',
  bioCards: [
    {
      name: NCERT_9_INTRO_APPLICATIONS[0].name,
      feature: NCERT_9_INTRO_APPLICATIONS[0].amineFeature,
      motif: '-NH-CH₃',
      role: 'Increases blood pressure',
    },
    {
      name: NCERT_9_INTRO_APPLICATIONS[2].name,
      feature: NCERT_9_INTRO_APPLICATIONS[2].amineFeature,
      motif: '-N(CH₃)₂',
      role: 'Antihistaminic drug',
    },
  ],
} as const

export const PYRAMIDAL_STEP_ALTS: readonly string[] = [
  'Ammonia pyramidal template morphing into methanamine by replacing one hydrogen with a methyl group',
  'Pyramidal structure of trimethylamine showing sp3 lone pair compressing the C-N-C angle from 109.5 degrees to 108 degrees',
  'Primary, secondary, and tertiary amine pyramids comparing C-N and N-H bond counts',
  'Simple trimethylamine versus mixed ethylmethylamine, and isopropylamine showing one C-N bond as a primary amine',
  'Alkylamine methanamine versus arylamine aniline alongside adrenaline and Benadryl amino groups',
] as const
