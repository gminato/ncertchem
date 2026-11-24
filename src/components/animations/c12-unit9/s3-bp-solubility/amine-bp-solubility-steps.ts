/**
 * Step metadata and NCERT Table 9.2 / Section 9.5 references for `amine-bp-solubility-trends`.
 */

import {
  EN_NITROGEN,
  EN_OXYGEN,
  TABLE_9_2_ASCENDING,
  TABLE_9_2_GAPS,
  getSolubilityEntry,
} from '@/lib/chem/c12-u9-s3-physical'

export const AMINE_BP_SOLUBILITY_STEP_COUNT = 4

export const AMINE_BP_SOLUBILITY_STEP_TITLES: readonly string[] = [
  'Table 9.2 boiling-point ladder for 72 to 74 u compounds (290 to 400 K)',
  'Intermolecular force steps: +39.5 K for O-H vs N-H and 40.3 K across 73 u amine isomers',
  'Hydration cage around methanamine (CH₃NH₂) with O-H···N and N-H···O hydrogen bonds',
  'Hydrophobic exclusion barrier around a long-chain amine versus organic solvent solubility',
]

export const BP_LADDER_COMPOUNDS = TABLE_9_2_ASCENDING
export const BP_LADDER_GAPS = TABLE_9_2_GAPS
export const BP_AXIS_MIN_K = 290
export const BP_AXIS_MAX_K = 400
export const BP_AXIS_TICKS_K = [290, 310, 330, 350, 370, 390] as const

export const SOLUBILITY_METHANAMINE = getSolubilityEntry('methanamine')
export const SOLUBILITY_HEXANAMINE = getSolubilityEntry('hexan-1-amine')
export const SOLUBILITY_EN_N = EN_NITROGEN
export const SOLUBILITY_EN_O = EN_OXYGEN
