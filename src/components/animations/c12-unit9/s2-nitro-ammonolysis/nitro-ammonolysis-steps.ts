import {
  AMMONOLYSIS_DISTRIBUTIONS,
  HALIDE_REACTIVITY_LIST,
} from '@/lib/chem/c12-u9-s2-amine-prep'
import { NCERT_9_4_HALIDE_REACTIVITY_ORDER } from '@/lib/chem/ncert-c12-unit9-data'

export const NITRO_AMMONOLYSIS_VIEW_WIDTH = 580
export const NITRO_AMMONOLYSIS_VIEW_HEIGHT = 410

export interface NitroAmmonolysisStepMeta {
  index: 0 | 1 | 2 | 3
  title: string
  subtitle: string
  ariaLabel: string
}

export const NITRO_AMMONOLYSIS_STEPS: readonly NitroAmmonolysisStepMeta[] = [
  {
    index: 0,
    title: '1. Reduction of Nitro Compounds',
    subtitle: 'Same carbon count (0 C) for both aryl and alkyl nitro substrates',
    ariaLabel:
      'Side-by-side reduction of nitrobenzene to aniline and 1-nitropropane to propan-1-amine via H2/Pd in ethanol or Fe plus HCl, with catalytic FeCl2 hydrolysis regenerating HCl.',
  },
  {
    index: 1,
    title: '2. Ammonolysis of Alkyl Halides (373 K)',
    subtitle: 'Nucleophilic C–X cleavage by NH₃ followed by NaOH base workup',
    ariaLabel:
      'Ammonolysis mechanism at 373 K: curved arrow from NH3 lone pair to C of R-X expelling X- to form R-NH3+ X-, followed by NaOH deprotonation giving R-NH2, H2O, and NaX.',
  },
  {
    index: 2,
    title: 'Polyalkylation vs Large Excess of NH₃',
    subtitle: 'Newly formed 1° amine competes with NH₃ for remaining R–X',
    ariaLabel:
      'Polyalkylation cascade from 1° to 2° to 3° amine and quaternary ammonium salt, comparing 1:1 NH3 mixture bars against large excess NH3 dominated by 1° amine.',
  },
  {
    index: 3,
    title: `Halide Reactivity: ${NCERT_9_4_HALIDE_REACTIVITY_ORDER}`,
    subtitle: 'Longer, weaker C–X bonds cleave faster during ammonolysis',
    ariaLabel:
      'Halide reactivity ladder comparing C-I, C-Br, and C-Cl bond lengths and relative cleavage rates showing RI > RBr > RCl.',
  },
] as const

export const NITRO_AMMONOLYSIS_DATA = {
  distributions: AMMONOLYSIS_DISTRIBUTIONS,
  halides: HALIDE_REACTIVITY_LIST,
  halideOrder: NCERT_9_4_HALIDE_REACTIVITY_ORDER,
  ammonolysisTempK: 373,
} as const
