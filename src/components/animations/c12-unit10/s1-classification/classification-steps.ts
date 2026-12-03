import {
  NCERT_10_1_1_CARBOHYDRATE_CLASSES,
  NCERT_10_1_CARBOHYDRATE_OVERVIEW,
  NCERT_TABLE_10_1,
} from '@/lib/chem/ncert-c12-unit10-data'

export const CLASSIFICATION_STEP_COUNT = 4

export const STEP_0_HYDRATE_RULE = {
  generalFormula: NCERT_10_1_CARBOHYDRATE_OVERVIEW.generalHydrateFormula.unicode,
  modernRule: NCERT_10_1_CARBOHYDRATE_OVERVIEW.chemicalDefinition,
  glucose: {
    name: 'Glucose',
    formula: 'C₆H₁₂O₆',
    hydrateForm: 'C₆(H₂O)₆',
    fitsFormula: true,
    isCarbohydrate: true,
  },
  aceticAcid: {
    name: NCERT_10_1_CARBOHYDRATE_OVERVIEW.hydrateFormulaExceptions[0].name,
    formula: NCERT_10_1_CARBOHYDRATE_OVERVIEW.hydrateFormulaExceptions[0].unicode,
    hydrateForm: NCERT_10_1_CARBOHYDRATE_OVERVIEW.hydrateFormulaExceptions[0].hydrateEquivalent ?? 'C₂(H₂O)₂',
    fitsFormula: NCERT_10_1_CARBOHYDRATE_OVERVIEW.hydrateFormulaExceptions[0].fitsGeneralFormula,
    isCarbohydrate: NCERT_10_1_CARBOHYDRATE_OVERVIEW.hydrateFormulaExceptions[0].isCarbohydrate,
  },
  rhamnose: {
    name: NCERT_10_1_CARBOHYDRATE_OVERVIEW.hydrateFormulaExceptions[1].name,
    formula: NCERT_10_1_CARBOHYDRATE_OVERVIEW.hydrateFormulaExceptions[1].unicode,
    fitsFormula: NCERT_10_1_CARBOHYDRATE_OVERVIEW.hydrateFormulaExceptions[1].fitsGeneralFormula,
    isCarbohydrate: NCERT_10_1_CARBOHYDRATE_OVERVIEW.hydrateFormulaExceptions[1].isCarbohydrate,
  },
} as const

export const STEP_1_HYDROLYSIS_TIERS = NCERT_10_1_1_CARBOHYDRATE_CLASSES

export const STEP_2_REDUCING_RULE = {
  rule: NCERT_10_1_CARBOHYDRATE_OVERVIEW.reducingSugarRule,
  fehlingResult: 'Brick-red Cu₂O ppt',
  tollensResult: 'Metallic Ag mirror',
  nonReducingExample: 'Sucrose (fails both tests)',
} as const

export const STEP_3_TABLE_10_1 = NCERT_TABLE_10_1

export const CLASSIFICATION_STEP_ALTS: readonly string[] = [
  'Hydrate formula test comparing glucose C6H12O6 against acetic acid C2(H2O)2 and rhamnose C6H12O5',
  'Hydrolysis classification into unbreakable monosaccharides, 2 to 10 unit oligosaccharides like maltose and sucrose, and non-sugar polysaccharides',
  'Reducing sugar bench showing both aldose and ketose monosaccharides giving positive brick-red Cu2O in Fehling solution and silver mirror in Tollens reagent',
  'NCERT Table 10.1 matrix crossing carbon count from C3 triose to C7 heptose with aldose and ketose, highlighting aldohexose glucose and ketohexose fructose',
] as const

export function clampClassificationStep(step: number): number {
  if (!Number.isFinite(step)) return 0
  return Math.min(CLASSIFICATION_STEP_COUNT - 1, Math.max(0, Math.round(step)))
}
