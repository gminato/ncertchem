/**
 * Step metadata and NCERT-verified physical constants for `amine-hbond-network`.
 */

import {
  EN_NITROGEN,
  EN_OXYGEN,
  TABLE_9_2_GAPS,
  getTable92Compound,
} from '@/lib/chem/c12-u9-s3-physical'

export const AMINE_HBOND_STEP_COUNT = 4

export const AMINE_HBOND_STEP_TITLES: readonly string[] = [
  'Bond polarity: N-H (EN 3.0) versus O-H (EN 3.5)',
  'Primary amines (R-NH₂) weave a 2D N-H···N hydrogen-bond network',
  'Secondary amines (R₂NH) have one N-H donor and form sparser chains',
  'Tertiary amines (R₃N) have zero N-H donors and zero intermolecular H-bonds',
]

export const HBOND_EN_NITROGEN = EN_NITROGEN
export const HBOND_EN_OXYGEN = EN_OXYGEN
export const HBOND_PRIMARY_AMINE = getTable92Compound('butan-1-amine')
export const HBOND_SECONDARY_AMINE = getTable92Compound('n-ethylethanamine')
export const HBOND_TERTIARY_AMINE = getTable92Compound('n-n-dimethylethanamine')
export const HBOND_ALCOHOL = getTable92Compound('butan-1-ol')
export const HBOND_GAPS = TABLE_9_2_GAPS
