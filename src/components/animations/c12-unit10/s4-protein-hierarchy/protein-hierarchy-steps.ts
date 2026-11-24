import { NCERT_10_2_3_PROTEIN_STRUCTURES } from '@/lib/chem/ncert-c12-unit10-data'

export const PROTEIN_HIERARCHY_STEP_COUNT = 5

export const HIERARCHY_TIER_PILLS = [
  { id: '1', label: '1° Primary', w: 100 },
  { id: '2a', label: '2° α-Helix', w: 104 },
  { id: '2b', label: '2° β-Sheet', w: 104 },
  { id: '3', label: '3° Tertiary', w: 108 },
  { id: '4', label: '4° Quaternary', w: 136 },
] as const

export const STEP_0_PRIMARY_SEQUENCE = {
  rank: NCERT_10_2_3_PROTEIN_STRUCTURES[0].label,
  nativeSequence: ['Gly', 'Ala', 'Cys', 'Glu', 'Lys', 'Val', 'Phe'] as const,
  mutatedSequence: ['Gly', 'Ala', 'Cys', 'Val', 'Lys', 'Val', 'Phe'] as const,
  mutatedIndex: 3,
  peptideLinkForce: NCERT_10_2_3_PROTEIN_STRUCTURES[0].stabilisingForces?.[0] ?? 'Peptide bonds (covalent amide linkages)',
} as const

export const STEP_1_ALPHA_HELIX = {
  title: 'α-Helix (NCERT Fig. 10.1)',
  geometryNote: NCERT_10_2_3_PROTEIN_STRUCTURES[1].subtypes?.[0].geometryNote ?? 'Right-handed screw (helix).',
  hBondPattern:
    NCERT_10_2_3_PROTEIN_STRUCTURES[1].subtypes?.[0].hydrogenBondPattern ??
    'Intramolecular H-bond between –NH of each residue and >C=O of an adjacent turn',
} as const

export const STEP_2_BETA_SHEET = {
  title: 'β-Pleated Sheet (NCERT Fig. 10.2)',
  geometryNote:
    NCERT_10_2_3_PROTEIN_STRUCTURES[1].subtypes?.[1].geometryNote ??
    'Chains stretched nearly to maximum extension, resembling pleated folds of drapery.',
  hBondPattern:
    NCERT_10_2_3_PROTEIN_STRUCTURES[1].subtypes?.[1].hydrogenBondPattern ??
    'Intermolecular H-bonds between adjacent stretched polypeptide chains laid side by side',
} as const

export const STEP_3_TERTIARY_FORCES = {
  label: NCERT_10_2_3_PROTEIN_STRUCTURES[2].label,
  forces: [
    {
      name: '1. Hydrogen bonds',
      detail: 'Polar >C=O···H−N links',
      tone: 'var(--accent)',
    },
    {
      name: '2. Disulphide (−S−S−)',
      detail: 'Covalent cysteine cross-link',
      tone: 'var(--ox)',
    },
    {
      name: '3. van der Waals',
      detail: 'Nonpolar chain packing',
      tone: 'var(--fwd)',
    },
    {
      name: '4. Electrostatic (+ / −)',
      detail: 'Charged side-chain pull',
      tone: 'var(--proton)',
    },
  ] as const,
} as const

export const STEP_4_QUATERNARY = {
  label: NCERT_10_2_3_PROTEIN_STRUCTURES[3].label,
  exampleFigure:
    NCERT_10_2_3_PROTEIN_STRUCTURES[3].exampleFigure ??
    'Fig. 10.3 (two subunit types) and Fig. 10.4 (haemoglobin with subunits and haeme groups)',
  subunits: 4,
  subunitTypes: 2,
  haemeGroups: 4,
} as const

export const PROTEIN_HIERARCHY_STEP_ALTS: readonly string[] = [
  'Primary protein structure showing linear sequence of amino acids linked by peptide bonds and how changing one residue creates a different protein',
  'Secondary alpha-helix structure (NCERT Fig. 10.1) coiled as a right-handed screw with vertical intramolecular H-bonds parallel to the helix axis',
  'Secondary beta-pleated sheet structure (NCERT Fig. 10.2) with stretched chains laid side by side and bridged by intermolecular H-bonds like pleated drapery',
  'Tertiary 3D protein folding stabilised by hydrogen bonds, disulphide linkages, van der Waals forces, and electrostatic attractions',
  'Quaternary structure of haemoglobin (NCERT Figs. 10.3 and 10.4) showing four folded subunits of two types, each carrying a haeme group',
] as const
