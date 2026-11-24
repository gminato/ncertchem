import { NCERT_9_3_TEXT_AMINES, NCERT_TABLE_9_1 } from '@/lib/chem/ncert-c12-unit9-data'

export const NOMENCLATURE_STEP_COUNT = 5

export const STEP_0_ETHYLAMINE = {
  formula: NCERT_TABLE_9_1[0].unicode,
  common: NCERT_TABLE_9_1[0].common ?? 'Ethylamine',
  iupac: NCERT_TABLE_9_1[0].iupac,
} as const

export const STEP_1_LOCANTS = {
  propan1: {
    formula: NCERT_TABLE_9_1[1].unicode,
    common: NCERT_TABLE_9_1[1].common ?? 'n-Propylamine',
    iupac: NCERT_TABLE_9_1[1].iupac,
  },
  propan2: {
    formula: NCERT_TABLE_9_1[2].unicode,
    common: NCERT_TABLE_9_1[2].common ?? 'Isopropylamine',
    iupac: NCERT_TABLE_9_1[2].iupac,
  },
  allyl: {
    formula: NCERT_TABLE_9_1[6].unicode,
    common: NCERT_TABLE_9_1[6].common ?? 'Allylamine',
    iupac: NCERT_TABLE_9_1[6].iupac,
  },
} as const

export const STEP_2_DIAMINES = {
  ethaneDiamine: {
    formula: NCERT_9_3_TEXT_AMINES[1].unicode,
    iupac: NCERT_9_3_TEXT_AMINES[1].iupac,
  },
  hexaneDiamine: {
    formula: NCERT_TABLE_9_1[7].unicode,
    common: NCERT_TABLE_9_1[7].common ?? 'Hexamethylenediamine',
    iupac: NCERT_TABLE_9_1[7].iupac,
  },
} as const

export const STEP_3_N_LOCANTS = {
  secondary: {
    formula: NCERT_TABLE_9_1[3].unicode,
    common: NCERT_TABLE_9_1[3].common ?? 'Ethylmethylamine',
    iupac: NCERT_TABLE_9_1[3].iupac,
  },
  tertiary: {
    formula: NCERT_TABLE_9_1[5].unicode,
    common: NCERT_TABLE_9_1[5].common ?? 'N,N-Diethylbutylamine',
    iupac: NCERT_TABLE_9_1[5].iupac,
  },
} as const

export const STEP_4_ARYLAMINES = [
  {
    common: NCERT_TABLE_9_1[8].common ?? 'Aniline',
    iupac: NCERT_TABLE_9_1[8].iupac,
    subLabel: 'H',
    subPos: null as number | null,
    nGroup: 'NH₂',
  },
  {
    common: NCERT_TABLE_9_1[9].common ?? 'o-Toluidine',
    iupac: NCERT_TABLE_9_1[9].iupac,
    subLabel: 'CH₃',
    subPos: 2 as number | null,
    nGroup: 'NH₂',
  },
  {
    common: NCERT_TABLE_9_1[10].common ?? 'p-Bromoaniline',
    iupac: NCERT_TABLE_9_1[10].iupac,
    subLabel: 'Br',
    subPos: 4 as number | null,
    nGroup: 'NH₂',
  },
  {
    common: NCERT_TABLE_9_1[11].common ?? 'N,N-Dimethylaniline',
    iupac: NCERT_TABLE_9_1[11].iupac,
    subLabel: '',
    subPos: null as number | null,
    nGroup: 'N(CH₃)₂',
  },
] as const

export const NOMENCLATURE_STEP_ALTS: readonly string[] = [
  'Common name ethylamine compared against IUPAC name ethanamine for CH3CH2NH2',
  'Locant shift between propan-1-amine and propan-2-amine, and numbering allylamine as prop-2-en-1-amine',
  'Ethane-1,2-diamine and hexane-1,6-diamine highlighting the retained letter e before diamine',
  'N-methylethanamine and N,N-diethylbutan-1-amine showing longest parent chain and N-alkyl locants',
  'Arylamine gallery showing aniline, 2-methylaniline, 4-bromobenzenamine, and N,N-dimethylbenzenamine with C-1 at nitrogen',
] as const
