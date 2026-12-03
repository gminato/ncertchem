import { NCERT_10_2_4_DENATURATION } from '@/lib/chem/ncert-c12-unit10-data'

export const PROTEIN_DENATURATION_STEP_COUNT = 4

export const DENATURATION_STEP_SUMMARY = [
  {
    step: 0,
    tempLabel: '310 K',
    phLabel: 'pH 7.0',
    primaryStatus: '100% Intact',
    higherStructureStatus: '2° & 3° Intact',
    activityPct: 100,
  },
  {
    step: 1,
    tempLabel: '373 K (heat)',
    phLabel: 'pH 4.2 (acid)',
    primaryStatus: '100% Intact',
    higherStructureStatus: 'H-bonds snapping',
    activityPct: 40,
  },
  {
    step: 2,
    tempLabel: '373 K / pH 4.2',
    phLabel: 'Denaturing',
    primaryStatus: '100% Intact',
    higherStructureStatus: '2° & 3° Destroyed',
    activityPct: 0,
  },
  {
    step: 3,
    tempLabel: 'Coagulated',
    phLabel: 'Insoluble curd',
    primaryStatus: '100% Intact',
    higherStructureStatus: '2° & 3° Destroyed',
    activityPct: 0,
  },
] as const

export const DENATURATION_EXAMPLES = {
  eggWhite: NCERT_10_2_4_DENATURATION.examples[0],
  milkCurdling: NCERT_10_2_4_DENATURATION.examples[1],
  intactLevel: NCERT_10_2_4_DENATURATION.intactLevel,
  destroyedLevels: NCERT_10_2_4_DENATURATION.destroyedLevels,
} as const

export const PROTEIN_DENATURATION_STEP_ALTS: readonly string[] = [
  'Native globular protein at 310 K and pH 7.0 with intact helices, hydrogen bonds, 100% biological activity, and intact primary sequence',
  'Physical heating to 373 K or pH drop to 4.2 from lactic acid breaks hydrogen bonds and electrostatic bridges in the folded chain',
  'Denatured protein with uncoiled helices, collapsed 2-degree and 3-degree structure, zero biological activity, and intact 1-degree primary backbone',
  'Magnified intact -CO-NH- covalent peptide sequence alongside entangled insoluble coagulated egg-white and curdled milk aggregates',
] as const
