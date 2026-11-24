import { describe, expect, it } from 'vitest'
import {
  NOMENCLATURE_STEP_ALTS,
  NOMENCLATURE_STEP_COUNT,
  STEP_0_ETHYLAMINE,
  STEP_1_LOCANTS,
  STEP_2_DIAMINES,
  STEP_3_N_LOCANTS,
  STEP_4_ARYLAMINES,
} from './amine-nomenclature-steps'

describe('amine-nomenclature-steps', () => {
  it('defines 5 steps with matching alt labels', () => {
    expect(NOMENCLATURE_STEP_COUNT).toBe(5)
    expect(NOMENCLATURE_STEP_ALTS).toHaveLength(NOMENCLATURE_STEP_COUNT)
  })

  it('matches NCERT Table 9.1 common and IUPAC names across all steps', () => {
    expect(STEP_0_ETHYLAMINE.common).toBe('Ethylamine')
    expect(STEP_0_ETHYLAMINE.iupac).toBe('Ethanamine')

    expect(STEP_1_LOCANTS.propan1.iupac).toBe('Propan-1-amine')
    expect(STEP_1_LOCANTS.propan2.iupac).toBe('Propan-2-amine')
    expect(STEP_1_LOCANTS.allyl.common).toBe('Allylamine')
    expect(STEP_1_LOCANTS.allyl.iupac).toBe('Prop-2-en-1-amine')

    expect(STEP_2_DIAMINES.ethaneDiamine.iupac).toBe('Ethane-1,2-diamine')
    expect(STEP_2_DIAMINES.hexaneDiamine.iupac).toBe('Hexane-1,6-diamine')

    expect(STEP_3_N_LOCANTS.secondary.iupac).toBe('N-Methylethanamine')
    expect(STEP_3_N_LOCANTS.tertiary.iupac).toBe('N,N-Diethylbutan-1-amine')
  })

  it('includes all four arylamines from NCERT Table 9.1 with ring positions', () => {
    expect(STEP_4_ARYLAMINES).toHaveLength(4)
    expect(STEP_4_ARYLAMINES[0].iupac).toBe('Benzenamine')
    expect(STEP_4_ARYLAMINES[1].iupac).toBe('2-Methylaniline')
    expect(STEP_4_ARYLAMINES[1].subPos).toBe(2)
    expect(STEP_4_ARYLAMINES[2].iupac).toBe('4-Bromobenzenamine')
    expect(STEP_4_ARYLAMINES[2].subPos).toBe(4)
    expect(STEP_4_ARYLAMINES[3].iupac).toBe('N,N-Dimethylbenzenamine')
  })
})
