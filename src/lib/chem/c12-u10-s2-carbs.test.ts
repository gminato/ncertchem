import { describe, expect, it } from 'vitest'
import {
  EQUIMOLAR_INVERT_MEAN_DEG,
  FRUCTOSE_SPECIFIC_ROTATION_DEG,
  GLUCOSE_SPECIFIC_ROTATION_DEG,
  analyzeDisaccharide,
  analyzeFructose,
  analyzePolysaccharide,
} from './c12-u10-s2-carbs'

describe('c12-u10-s2-carbs helpers', () => {
  it('matches NCERT specific rotations and fructose ring closure rules', () => {
    expect(GLUCOSE_SPECIFIC_ROTATION_DEG).toBe(52.5)
    expect(FRUCTOSE_SPECIFIC_ROTATION_DEG).toBe(-92.4)
    expect(EQUIMOLAR_INVERT_MEAN_DEG).toBe(-20)

    const alpha = analyzeFructose('haworth', 'alpha', true)
    expect(alpha.title).toBe('α-D-(−)-Fructofuranose')
    expect(alpha.c2Orientation).toContain('down')
    expect(alpha.c1Orientation).toContain('up')
    expect(alpha.comparisonSummary).toContain('Furan (4 C + 1 O')
    expect(alpha.comparisonSummary).toContain('Pyran (5 C + 1 O')

    const beta = analyzeFructose('cyclic-fischer', 'beta', false)
    expect(beta.title).toBe('β-D-(−)-Fructofuranose')
    expect(beta.c2Orientation).toContain('left')
    expect(beta.c2Orientation).toContain('up')
  })

  it('models sucrose non-reducing state and invert sugar sign flip on hydrolysis', () => {
    const intact = analyzeDisaccharide('sucrose', 0)
    expect(intact.isReducing).toBe(false)
    expect(intact.freeAnomericCarbons).toBe(0)
    expect(intact.opticalSign).toBe('+')
    expect(intact.invertSugarActive).toBe(false)
    expect(intact.tollensPositive).toBe(false)

    const hydrolysed = analyzeDisaccharide('sucrose', 100)
    expect(hydrolysed.isReducing).toBe(true)
    expect(hydrolysed.freeAnomericCarbons).toBe(2)
    expect(hydrolysed.opticalSign).toBe('−')
    expect(hydrolysed.invertSugarActive).toBe(true)
    expect(hydrolysed.polarimeterNeedleDeg).toBe(-20)
    expect(hydrolysed.tollensPositive).toBe(true)
  })

  it('classifies maltose and lactose as reducing disaccharides with 1 free C-1 anomer', () => {
    const maltose = analyzeDisaccharide('maltose', 0)
    expect(maltose.isReducing).toBe(true)
    expect(maltose.freeAnomericCarbons).toBe(1)
    expect(maltose.tollensPositive).toBe(true)

    const lactose = analyzeDisaccharide('lactose', 0)
    expect(lactose.isReducing).toBe(true)
    expect(lactose.freeAnomericCarbons).toBe(1)
    expect(lactose.record.commonAlias).toBe('Milk sugar')
  })

  it('maps anomer and C1-C6 branching combinations to amylose, amylopectin, glycogen, and cellulose', () => {
    const amylose = analyzePolysaccharide('alpha', 'unbranched')
    expect(amylose.presetId).toBe('amylose')
    expect(amylose.alias).toBe('Soluble starch fraction')
    expect(amylose.starchPercentLabel).toContain('15–20%')
    expect(amylose.unitRangeLabel).toContain('200–1000')
    expect(amylose.solubilityLabel).toBe('Water-soluble')

    const amylopectin = analyzePolysaccharide('alpha', 'moderate')
    expect(amylopectin.presetId).toBe('amylopectin')
    expect(amylopectin.alias).toBe('Insoluble starch fraction')
    expect(amylopectin.starchPercentLabel).toContain('80–85%')
    expect(amylopectin.solubilityLabel).toBe('Water-insoluble')

    const glycogen = analyzePolysaccharide('alpha', 'high')
    expect(glycogen.presetId).toBe('glycogen')
    expect(glycogen.alias).toBe('Animal starch')
    expect(glycogen.occurrence).toContain('liver')

    const cellulose = analyzePolysaccharide('beta', 'unbranched')
    expect(cellulose.presetId).toBe('cellulose')
    expect(cellulose.monomerLabel).toBe('β-D-Glucose')
    expect(cellulose.chainLinkage).toContain('C1–C4 β-glycosidic')

    const synthetic = analyzePolysaccharide('beta', 'high')
    expect(synthetic.presetId).toBeNull()
    expect(synthetic.isNcertNatural).toBe(false)
    expect(synthetic.starchPercentLabel.length).toBeLessThanOrEqual(28)
    expect(synthetic.solubilityLabel.length).toBeLessThanOrEqual(28)
  })
})
