import { NCERT_9_4_PREPARATIONS } from '@/lib/chem/ncert-c12-unit9-data'

export const CARBON_ROUTES_VIEW_WIDTH = 580
export const CARBON_ROUTES_VIEW_HEIGHT = 410

export interface CarbonRoutesStepMeta {
  index: 0 | 1 | 2 | 3 | 4
  title: string
  subtitle: string
  ariaLabel: string
}

export const CARBON_ROUTES_STEPS: readonly CarbonRoutesStepMeta[] = [
  {
    index: 0,
    title: '3. Nitrile Reduction: Ascent of Series',
    subtitle: 'Ethanolic NaCN installs one new carbon (+1 C) before reduction',
    ariaLabel:
      'Nitrile ascent pathway converting 1-bromopropane (3 carbons) via butanenitrile (4 carbons, cyanide carbon highlighted) to pure primary butan-1-amine (4 carbons) with H2/Ni, LiAlH4, or Na(Hg)/EtOH.',
  },
  {
    index: 1,
    title: '4. Reduction of Amides',
    subtitle: 'LiAlH₄ converts carbonyl C=O directly into –CH₂– (0 C change)',
    ariaLabel:
      'Amide reduction converting 4-carbon butanamide with (i) LiAlH4 and (ii) H2O into 4-carbon butan-1-amine, replacing C=O with CH2 while preserving the carbon count.',
  },
  {
    index: 2,
    title: '5. Gabriel Phthalimide Synthesis',
    subtitle: 'Pure 1° aliphatic amines only; blocked for aryl halides',
    ariaLabel:
      'Gabriel phthalimide 3-step sequence from phthalimide to potassium phthalimide to N-alkylphthalimide to pure primary aliphatic amine plus disodium phthalate, contrasted with a blocked aryl halide C6H5Br pathway.',
  },
  {
    index: 3,
    title: '6. Hoffmann Bromamide Degradation',
    subtitle: '1,2-Migration expels the carbonyl carbon as Na₂CO₃ (−1 C descent)',
    ariaLabel:
      'Hoffmann bromamide degradation with curved arrow showing 1,2-migration of R or Ar onto nitrogen in R-CONH2 plus Br2 and 4 NaOH to give R-NH2, Na2CO3, 2 NaBr, and 2 H2O, with aliphatic and aromatic examples.',
  },
  {
    index: 4,
    title: 'Section 9.4 Carbon-Count Compass',
    subtitle: 'Select a synthetic route by chain change (+1, 0, −1) and aryl scope',
    ariaLabel:
      'Carbon-count compass grouping all six Section 9.4 amine preparations into +1 C nitrile ascent, 0 C nitro reduction, ammonolysis, amide reduction, and Gabriel phthalimide, and -1 C Hoffmann descent with aromatic compatibility badges.',
  },
] as const

export const CARBON_ROUTES_METHOD_COUNT = NCERT_9_4_PREPARATIONS.length
