import { NCERT_10_5_1_SUGARS } from '@/lib/chem/ncert-c12-unit10-data'

export interface BuildingBlockStepSpec {
  readonly index: number
  readonly badge: string
  readonly title: string
  readonly footer: string
  readonly figureRef: string
}

export const BUILDING_BLOCKS_STEP_COUNT = 5

export const BUILDING_BLOCKS_STEPS: readonly BuildingBlockStepSpec[] = [
  {
    index: 0,
    badge: 'Step 1 of 5',
    title: 'Two pentose sugars: C-2′ -OH vs -H',
    footer: `${NCERT_10_5_1_SUGARS[0].name} (${NCERT_10_5_1_SUGARS[0].unicode}) vs ${NCERT_10_5_1_SUGARS[1].name} (${NCERT_10_5_1_SUGARS[1].unicode})`,
    figureRef: 'Section 10.5.1',
  },
  {
    index: 1,
    badge: 'Step 2 of 5',
    title: 'Purine & pyrimidine nitrogenous bases',
    footer: 'DNA uses A, G, C, T; RNA uses A, G, C, U (Uracil lacks Thymine’s -CH₃)',
    figureRef: 'Section 10.5.1',
  },
  {
    index: 2,
    badge: 'Step 3 of 5',
    title: 'Nucleoside: base locks onto C-1′',
    footer: 'Base bonds to C-1′ of pentose; 5′-CH₂OH stays open (Fig. 10.5a)',
    figureRef: 'NCERT Fig. 10.5a',
  },
  {
    index: 3,
    badge: 'Step 4 of 5',
    title: 'Nucleotide: phosphate ester at C-5′',
    footer: 'Phosphoric acid links to C-5′ of nucleoside (Fig. 10.5b)',
    figureRef: 'NCERT Fig. 10.5b',
  },
  {
    index: 4,
    badge: 'Step 5 of 5',
    title: 'Dinucleotide via 5′-3′ phosphodiester',
    footer: '5′-3′ link joins adjacent sugars, leaving free 5′ and 3′ ends',
    figureRef: 'NCERT Fig. 10.6',
  },
] as const

export function getBuildingBlockStep(step: number): BuildingBlockStepSpec {
  const idx = Math.min(Math.max(Math.trunc(Number.isFinite(step) ? step : 0), 0), BUILDING_BLOCKS_STEP_COUNT - 1)
  return BUILDING_BLOCKS_STEPS[idx]
}
