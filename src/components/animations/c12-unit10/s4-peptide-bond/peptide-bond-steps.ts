import { NCERT_10_2_3_PEPTIDE_DEFINITIONS } from '@/lib/chem/ncert-c12-unit10-data'

export const PEPTIDE_BOND_STEP_COUNT = 4

export interface OligomerRow {
  term: string
  residues: number
  peptideLinkages: number
}

export const STEP_0_MONOMER_ALIGNMENT = {
  leftName: NCERT_10_2_3_PEPTIDE_DEFINITIONS.dipeptideExample.reactants[0],
  leftAbbr: 'Gly',
  leftSideChain: '−H',
  rightName: NCERT_10_2_3_PEPTIDE_DEFINITIONS.dipeptideExample.reactants[1],
  rightAbbr: 'Ala',
  rightSideChain: '−CH₃',
  eliminatedMolecule: 'H₂O',
} as const

export const STEP_1_DIPEPTIDE = {
  productName: NCERT_10_2_3_PEPTIDE_DEFINITIONS.dipeptideExample.productName,
  abbreviation: NCERT_10_2_3_PEPTIDE_DEFINITIONS.dipeptideExample.abbreviation,
  formulaUnicode: NCERT_10_2_3_PEPTIDE_DEFINITIONS.dipeptideExample.unicode,
  peptideLinkUnicode: NCERT_10_2_3_PEPTIDE_DEFINITIONS.peptideBondUnicode,
  residueCount: 2,
  peptideLinkageCount: 1,
} as const

export const STEP_2_OLIGOMER_SERIES: readonly OligomerRow[] = [
  { term: 'Dipeptide', residues: 2, peptideLinkages: 1 },
  { term: 'Tripeptide', residues: 3, peptideLinkages: 2 },
  { term: 'Tetrapeptide', residues: 4, peptideLinkages: 3 },
  { term: 'Pentapeptide', residues: 5, peptideLinkages: 4 },
  { term: 'Hexapeptide', residues: 6, peptideLinkages: 5 },
] as const

export const STEP_3_SCALE_LADDER = {
  polypeptideThreshold: NCERT_10_2_3_PEPTIDE_DEFINITIONS.sizeThresholds[5].aminoAcids,
  polypeptideLinks: NCERT_10_2_3_PEPTIDE_DEFINITIONS.sizeThresholds[5].peptideLinkages,
  proteinThreshold: '> 100 residues',
  proteinMassThreshold: '> 10,000 u',
  proteinLinks: NCERT_10_2_3_PEPTIDE_DEFINITIONS.sizeThresholds[6].peptideLinkages,
  insulinName: NCERT_10_2_3_PEPTIDE_DEFINITIONS.smallProteinExample.name,
  insulinCount: NCERT_10_2_3_PEPTIDE_DEFINITIONS.smallProteinExample.aminoAcidCount,
  insulinLinks: NCERT_10_2_3_PEPTIDE_DEFINITIONS.smallProteinExample.aminoAcidCount - 1,
} as const

export const PEPTIDE_BOND_STEP_ALTS: readonly string[] = [
  'Glycine and alanine aligned head-to-tail with carboxyl OH and amino H highlighted for water elimination',
  'Condensation eliminates H2O and forges a covalent -CO-NH- peptide linkage to yield glycylalanine (Gly-Ala)',
  'Stepwise chain growth from dipeptide (2 residues, 1 linkage) to hexapeptide (6 residues, 5 linkages) illustrating the n minus 1 rule',
  'Classification ladder comparing short peptides, polypeptides (>10 residues), proteins (>100 residues, >10,000 u), and 51-residue folded insulin',
] as const
