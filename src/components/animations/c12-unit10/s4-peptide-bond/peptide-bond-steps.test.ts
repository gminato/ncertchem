import { describe, expect, it } from 'vitest'
import { NCERT_10_2_3_PEPTIDE_DEFINITIONS } from '@/lib/chem/ncert-c12-unit10-data'
import {
  PEPTIDE_BOND_STEP_ALTS,
  PEPTIDE_BOND_STEP_COUNT,
  STEP_0_MONOMER_ALIGNMENT,
  STEP_1_DIPEPTIDE,
  STEP_2_OLIGOMER_SERIES,
  STEP_3_SCALE_LADDER,
} from './peptide-bond-steps'

describe('peptide-bond-steps', () => {
  it('defines 4 steps with alt descriptions', () => {
    expect(PEPTIDE_BOND_STEP_COUNT).toBe(4)
    expect(PEPTIDE_BOND_STEP_ALTS).toHaveLength(PEPTIDE_BOND_STEP_COUNT)
  })

  it('matches NCERT Gly-Ala condensation reactants and product', () => {
    expect(STEP_0_MONOMER_ALIGNMENT.leftName).toBe('Glycine')
    expect(STEP_0_MONOMER_ALIGNMENT.rightName).toBe('Alanine')
    expect(STEP_1_DIPEPTIDE.productName).toBe('Glycylalanine')
    expect(STEP_1_DIPEPTIDE.abbreviation).toBe('Gly-Ala')
    expect(STEP_1_DIPEPTIDE.peptideLinkageCount).toBe(STEP_1_DIPEPTIDE.residueCount - 1)
  })

  it('satisfies n - 1 peptide linkage counting across dipeptide to hexapeptide', () => {
    expect(STEP_2_OLIGOMER_SERIES).toHaveLength(5)
    for (const row of STEP_2_OLIGOMER_SERIES) {
      expect(row.peptideLinkages).toBe(row.residues - 1)
    }
    expect(STEP_2_OLIGOMER_SERIES[4].term).toBe('Hexapeptide')
    expect(STEP_2_OLIGOMER_SERIES[4].residues).toBe(6)
    expect(STEP_2_OLIGOMER_SERIES[4].peptideLinkages).toBe(5)
  })

  it('matches NCERT polypeptide, protein, and 51-residue insulin thresholds', () => {
    expect(STEP_3_SCALE_LADDER.polypeptideThreshold).toBe(
      NCERT_10_2_3_PEPTIDE_DEFINITIONS.sizeThresholds[5].aminoAcids
    )
    expect(STEP_3_SCALE_LADDER.insulinCount).toBe(51)
    expect(STEP_3_SCALE_LADDER.insulinLinks).toBe(50)
  })
})
