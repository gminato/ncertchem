import { describe, expect, it } from 'vitest'
import { NCERT_TABLE_10_3 } from './ncert-c12-unit10-data'
import {
  CLINICAL_CASES,
  VITAMIN_MODELS,
  computeMetabolicOutcome,
  evaluateTriage,
  filterVitamins,
} from './c12-u10-s6-vitamins'

describe('c12-u10-s6-vitamins logic', () => {
  it('mirrors all 9 NCERT Table 10.3 vitamins and exact chemicalName availability', () => {
    expect(VITAMIN_MODELS).toHaveLength(NCERT_TABLE_10_3.length)
    expect(VITAMIN_MODELS).toHaveLength(9)

    const named = VITAMIN_MODELS.filter((v) => v.record.chemicalName !== null)
    expect(named.map((v) => [v.id, v.record.chemicalName])).toEqual([
      ['B1', 'Thiamine'],
      ['B2', 'Riboflavin'],
      ['B6', 'Pyridoxine'],
      ['C', 'Ascorbic acid'],
    ])

    const unnamed = VITAMIN_MODELS.filter((v) => v.record.chemicalName === null)
    expect(unnamed.map((v) => v.id)).toEqual(['A', 'B12', 'D', 'E', 'K'])
  })

  it('partitions 4 fat-soluble and 5 water-soluble vitamins with 5 total storable (4 + B12)', () => {
    expect(filterVitamins('all')).toHaveLength(9)
    expect(filterVitamins('fat-soluble').map((v) => v.id)).toEqual(['A', 'D', 'E', 'K'])
    expect(filterVitamins('water-soluble').map((v) => v.id)).toEqual(['B1', 'B2', 'B6', 'B12', 'C'])

    const storable = VITAMIN_MODELS.filter((v) => v.record.storedInBody)
    expect(storable.map((v) => v.id)).toEqual(['A', 'B12', 'D', 'E', 'K'])
  })

  it('models fast urinary washout for B1/B2/B6/C vs buffered storage for A/D/E/K and B12', () => {
    const vitC20 = computeMetabolicOutcome('C', 'deficient', 20)
    expect(vitC20.urineWashoutActive).toBe(true)
    expect(vitC20.liverStoreActive).toBe(false)
    expect(vitC20.status).toBe('deficiency')
    expect(vitC20.reservePct).toBeLessThan(35)

    const vitB12_20 = computeMetabolicOutcome('B12', 'deficient', 20)
    expect(vitB12_20.vitamin.record.solubility).toBe('water-soluble')
    expect(vitB12_20.liverStoreActive).toBe(true)
    expect(vitB12_20.urineWashoutActive).toBe(false)
    expect(vitB12_20.reservePct).toBeGreaterThan(70)
    expect(vitB12_20.status).toBe('healthy')

    const vitA20 = computeMetabolicOutcome('A', 'deficient', 20)
    expect(vitA20.liverStoreActive).toBe(true)
    expect(vitA20.urineWashoutActive).toBe(false)
    expect(vitA20.reservePct).toBeGreaterThan(70)
    expect(vitA20.excretionRatePct).toBe(0)

    for (const fatId of ['A', 'D', 'E', 'K'] as const) {
      for (const regime of ['deficient', 'balanced', 'excess'] as const) {
        expect(computeMetabolicOutcome(fatId, regime, 20).excretionRatePct).toBe(0)
      }
    }
  })

  it('flags excess pill hazard across both fat-soluble and water-soluble vitamins', () => {
    const excessD = computeMetabolicOutcome('D', 'excess', 30)
    expect(excessD.status).toBe('excess-toxic')
    expect(excessD.reservePct).toBeGreaterThan(120)
    expect(excessD.clinicalNote.toLowerCase()).toContain('without medical advice')

    const excessC = computeMetabolicOutcome('C', 'excess', 30)
    expect(excessC.status).toBe('excess-caution')
    expect(excessC.clinicalNote.toLowerCase()).toContain('without a doctor')
  })

  it('covers all 9 vitamins in clinical triage cases and catches B12 storage exception mistakes', () => {
    expect(CLINICAL_CASES).toHaveLength(9)
    expect(CLINICAL_CASES.map((c) => c.expectedVitaminId)).toEqual([
      'A',
      'B1',
      'B2',
      'B6',
      'B12',
      'C',
      'D',
      'E',
      'K',
    ])

    for (const c of CLINICAL_CASES) {
      const ok = evaluateTriage(
        c.id,
        c.expectedVitaminId,
        c.expectedStorageRule,
        c.correctRemedyIndex
      )
      expect(ok.allCorrect).toBe(true)
      expect(ok.vitaminCorrect).toBe(true)
      expect(ok.storageCorrect).toBe(true)
      expect(ok.remedyCorrect).toBe(true)
    }

    const b12Trap = evaluateTriage('case-5-anaemia', 'B12', 'water-excreted', 2)
    expect(b12Trap.vitaminCorrect).toBe(true)
    expect(b12Trap.storageCorrect).toBe(false)
    expect(b12Trap.allCorrect).toBe(false)
    expect(b12Trap.feedback).toContain('B₁₂')
    expect(b12Trap.feedback).toContain('stored')
  })
})
