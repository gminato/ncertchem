import {
  NCERT_10_1_2_GLUCOSE_OVERVIEW,
  NCERT_10_1_2_GLUCOSE_REACTIONS,
} from '@/lib/chem/ncert-c12-unit10-data'

export const GLUCOSE_STRUCTURE_STEP_COUNT = 5

export const GLUCOSE_EVIDENCE_DATA = {
  formula: NCERT_10_1_2_GLUCOSE_OVERVIEW.unicode,
  openChain: NCERT_10_1_2_GLUCOSE_OVERVIEW.openChainStructureUnicode,
  hiReaction: NCERT_10_1_2_GLUCOSE_REACTIONS[0],
  oximeReaction: NCERT_10_1_2_GLUCOSE_REACTIONS[1],
  cyanohydrinReaction: NCERT_10_1_2_GLUCOSE_REACTIONS[2],
  bromineReaction: NCERT_10_1_2_GLUCOSE_REACTIONS[3],
  acetylationReaction: NCERT_10_1_2_GLUCOSE_REACTIONS[4],
  nitricReaction: NCERT_10_1_2_GLUCOSE_REACTIONS[5],
  fischerStructures: NCERT_10_1_2_GLUCOSE_OVERVIEW.fischerStructures,
  configuration: NCERT_10_1_2_GLUCOSE_OVERVIEW.configurationNotation,
} as const

export const GLUCOSE_STRUCTURE_STEP_ALTS: readonly string[] = [
  'Prolonged heating of glucose with HI reduces all oxygens to give unbranched n-hexane',
  'Reaction of glucose with hydroxylamine to give glucose oxime and with HCN to give glucose cyanohydrin confirming one carbonyl group',
  'Mild bromine water oxidation of glucose to gluconic acid and acetic anhydride esterification to stable glucose pentaacetate',
  'Nitric acid oxidation of both glucose and gluconic acid to saccharic acid alongside Fischer projections I, II, and III',
  'Correlation of lowest chiral carbon C-5 of D-(+)-glucose with D-(+)-glyceraldehyde versus L-(-)-glyceraldehyde, independent of (+) optical rotation',
] as const

export function clampGlucoseStructureStep(step: number): number {
  if (!Number.isFinite(step)) return 0
  return Math.min(GLUCOSE_STRUCTURE_STEP_COUNT - 1, Math.max(0, Math.round(step)))
}
