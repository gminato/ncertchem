import { describe, expect, it } from 'vitest'
import { molecularFormula, parseSmiles } from './molecule-parse'
import {
  NCERT_10_1_1_CARBOHYDRATE_CLASSES,
  NCERT_10_1_2_FRUCTOSE,
  NCERT_10_1_2_GLUCOSE_ANOMERS,
  NCERT_10_1_2_GLUCOSE_OVERVIEW,
  NCERT_10_1_2_GLUCOSE_PREPARATIONS,
  NCERT_10_1_2_GLUCOSE_REACTIONS,
  NCERT_10_1_2_OPEN_CHAIN_ANOMALIES,
  NCERT_10_1_3_DISACCHARIDES,
  NCERT_10_1_4_POLYSACCHARIDES,
  NCERT_10_1_4_STARCH_COMPONENTS,
  NCERT_10_1_CARBOHYDRATE_OVERVIEW,
  NCERT_10_2_2_AMINO_ACID_PROPERTIES,
  NCERT_10_2_3_PEPTIDE_DEFINITIONS,
  NCERT_10_2_3_PROTEIN_SHAPES,
  NCERT_10_2_3_PROTEIN_STRUCTURES,
  NCERT_10_2_4_DENATURATION,
  NCERT_10_3_ENZYMES,
  NCERT_10_4_VITAMIN_CLASSIFICATION,
  NCERT_10_5_1_BASES,
  NCERT_10_5_1_SUGARS,
  NCERT_10_5_2_STRUCTURE,
  NCERT_10_5_DNA_FINGERPRINTING,
  NCERT_10_5_DNA_VS_RNA,
  NCERT_10_6_HORMONES,
  NCERT_10_6_HORMONE_CLASSES,
  NCERT_TABLE_10_1,
  NCERT_TABLE_10_2,
  NCERT_TABLE_10_3,
  NCERT_UNIT10_NOTES,
} from './ncert-c12-unit10-data'

describe('Sections 10.1 & Table 10.1: Carbohydrates and monosaccharide classes', () => {
  it('captures hydrate formula exceptions and hydrolysis classification', () => {
    expect(NCERT_10_1_CARBOHYDRATE_OVERVIEW.hydrateFormulaExceptions).toHaveLength(2)
    const acetic = NCERT_10_1_CARBOHYDRATE_OVERVIEW.hydrateFormulaExceptions.find(
      (e) => e.name === 'Acetic acid'
    )!
    expect(molecularFormula(parseSmiles(acetic.smiles!))).toBe('C2H4O2')
    expect(acetic.isCarbohydrate).toBe(false)
    expect(acetic.fitsGeneralFormula).toBe(true)

    const rhamnose = NCERT_10_1_CARBOHYDRATE_OVERVIEW.hydrateFormulaExceptions.find(
      (e) => e.name === 'Rhamnose'
    )!
    expect(rhamnose.unicode).toBe('C₆H₁₂O₅')
    expect(rhamnose.isCarbohydrate).toBe(true)
    expect(rhamnose.fitsGeneralFormula).toBe(false)

    expect(NCERT_10_1_1_CARBOHYDRATE_CLASSES).toHaveLength(3)
    expect(NCERT_10_1_1_CARBOHYDRATE_CLASSES.map((c) => c.id)).toEqual([
      'monosaccharides',
      'oligosaccharides',
      'polysaccharides',
    ])
  })

  it('matches all 5 printed rows of Table 10.1 (3 to 7 carbons)', () => {
    expect(NCERT_TABLE_10_1).toHaveLength(5)
    expect(NCERT_TABLE_10_1).toEqual([
      { carbonAtoms: 3, generalTerm: 'Triose', aldehyde: 'Aldotriose', ketone: 'Ketotriose' },
      { carbonAtoms: 4, generalTerm: 'Tetrose', aldehyde: 'Aldotetrose', ketone: 'Ketotetrose' },
      { carbonAtoms: 5, generalTerm: 'Pentose', aldehyde: 'Aldopentose', ketone: 'Ketopentose' },
      { carbonAtoms: 6, generalTerm: 'Hexose', aldehyde: 'Aldohexose', ketone: 'Ketohexose' },
      { carbonAtoms: 7, generalTerm: 'Heptose', aldehyde: 'Aldoheptose', ketone: 'Ketoheptose' },
    ])
  })
})

describe('Section 10.1.2: Glucose preparations, 6 structure reactions, anomers & fructose', () => {
  it('records glucose preparations including commercial 393 K / 2-3 atm starch hydrolysis', () => {
    expect(NCERT_10_1_2_GLUCOSE_PREPARATIONS).toHaveLength(2)
    const fromStarch = NCERT_10_1_2_GLUCOSE_PREPARATIONS.find((p) => p.id === 'from-starch')!
    expect(fromStarch.temperatureK).toBe(393)
    expect(fromStarch.pressureAtm).toEqual([2, 3])
    expect(molecularFormula(parseSmiles(NCERT_10_1_2_GLUCOSE_OVERVIEW.openChainSmiles))).toBe('C6H12O6')
    expect(molecularFormula(parseSmiles(NCERT_10_1_2_GLUCOSE_OVERVIEW.pyranoseSmiles))).toBe('C6H12O6')
  })

  it('captures all 6 glucose structure-elucidation reactions with valid product SMILES', () => {
    expect(NCERT_10_1_2_GLUCOSE_REACTIONS).toHaveLength(6)
    expect(NCERT_10_1_2_GLUCOSE_REACTIONS.map((r) => r.reactionNumber)).toEqual([1, 2, 3, 4, 5, 6])

    const expectedFormulas: Record<string, string> = {
      'hi-reduction': 'C6H14',
      'hydroxylamine-oxime': 'C6H13NO6',
      'hcn-cyanohydrin': 'C7H13NO6',
      'bromine-water-oxidation': 'C6H12O7',
      'acetic-anhydride-acetylation': 'C16H22O11',
      'nitric-acid-oxidation': 'C6H10O8',
    }

    for (const rxn of NCERT_10_1_2_GLUCOSE_REACTIONS) {
      expect(rxn.reagentUnicode.trim().length).toBeGreaterThan(0)
      expect(rxn.productName.trim().length).toBeGreaterThan(0)
      expect(rxn.structuralInference.trim().length).toBeGreaterThan(0)
      expect(rxn.productSmiles).not.toBeNull()
      expect(molecularFormula(parseSmiles(rxn.productSmiles!))).toBe(expectedFormulas[rxn.id])
    }
  })

  it('records exact glucose alpha/beta melting points, crystallisation temperatures and fructose furanose data', () => {
    expect(NCERT_10_1_2_OPEN_CHAIN_ANOMALIES.unexplainedFacts).toHaveLength(3)
    expect(molecularFormula(parseSmiles(NCERT_10_1_2_OPEN_CHAIN_ANOMALIES.parentHeterocycle.smiles))).toBe(
      'C5H6O'
    )

    expect(NCERT_10_1_2_GLUCOSE_ANOMERS).toHaveLength(2)
    const alpha = NCERT_10_1_2_GLUCOSE_ANOMERS.find((a) => a.anomer === 'alpha')!
    const beta = NCERT_10_1_2_GLUCOSE_ANOMERS.find((a) => a.anomer === 'beta')!
    expect(alpha.meltingPointK).toBe(419)
    expect(alpha.crystallisationTempK).toBe(303)
    expect(beta.meltingPointK).toBe(423)
    expect(beta.crystallisationTempK).toBe(371)
    expect(molecularFormula(parseSmiles(alpha.smiles))).toBe('C6H12O6')
    expect(molecularFormula(parseSmiles(beta.smiles))).toBe('C6H12O6')

    expect(NCERT_10_1_2_FRUCTOSE.ketoneCarbon).toBe(2)
    expect(NCERT_10_1_2_FRUCTOSE.ringSize).toBe(5)
    expect(NCERT_10_1_2_FRUCTOSE.ringType).toBe('furanose')
    expect(NCERT_10_1_2_FRUCTOSE.anomers).toHaveLength(2)
    expect(molecularFormula(parseSmiles(NCERT_10_1_2_FRUCTOSE.openChainSmiles))).toBe('C6H12O6')
    expect(molecularFormula(parseSmiles(NCERT_10_1_2_FRUCTOSE.furanoseSmiles))).toBe('C6H12O6')
    expect(molecularFormula(parseSmiles(NCERT_10_1_2_FRUCTOSE.parentHeterocycle.smiles))).toBe('C4H4O')
  })
})

describe('Sections 10.1.3 & 10.1.4: Disaccharides and polysaccharides', () => {
  it('validates sucrose (non-reducing, invert sugar rotations), maltose and lactose (reducing)', () => {
    expect(NCERT_10_1_3_DISACCHARIDES).toHaveLength(3)
    for (const dis of NCERT_10_1_3_DISACCHARIDES) {
      expect(molecularFormula(parseSmiles(dis.smiles))).toBe('C12H22O11')
      expect(dis.glycosidicLinkage.trim().length).toBeGreaterThan(0)
      expect(dis.reducingBasis.trim().length).toBeGreaterThan(0)
    }

    const byId = new Map(NCERT_10_1_3_DISACCHARIDES.map((d) => [d.id, d]))
    const sucrose = byId.get('sucrose')!
    expect(sucrose.isReducing).toBe(false)
    expect(sucrose.glucoseSpecificRotationDeg).toBe(52.5)
    expect(sucrose.fructoseSpecificRotationDeg).toBe(-92.4)
    expect(sucrose.glycosidicLinkage).toContain('C1')
    expect(sucrose.glycosidicLinkage).toContain('C2')

    const maltose = byId.get('maltose')!
    expect(maltose.isReducing).toBe(true)
    expect(maltose.glycosidicLinkage).toContain('C1')
    expect(maltose.glycosidicLinkage).toContain('C4')

    const lactose = byId.get('lactose')!
    expect(lactose.isReducing).toBe(true)
    expect(lactose.commonAlias).toBe('Milk sugar')
    expect(lactose.glycosidicLinkage).toContain('galactose')
    expect(lactose.glycosidicLinkage).toContain('glucose')
  })

  it('validates starch components (15-20% amylose, 80-85% amylopectin), cellulose and glycogen', () => {
    expect(NCERT_10_1_4_STARCH_COMPONENTS).toHaveLength(2)
    const amylose = NCERT_10_1_4_STARCH_COMPONENTS.find((c) => c.id === 'amylose')!
    const amylopectin = NCERT_10_1_4_STARCH_COMPONENTS.find((c) => c.id === 'amylopectin')!
    expect(amylose.starchPercentRange).toEqual([15, 20])
    expect(amylose.waterSolubility).toBe('soluble')
    expect(amylose.unitCountRange).toEqual([200, 1000])
    expect(amylose.branchingLinkage).toBeNull()

    expect(amylopectin.starchPercentRange).toEqual([80, 85])
    expect(amylopectin.waterSolubility).toBe('insoluble')
    expect(amylopectin.chainLinkage).toContain('C1–C4')
    expect(amylopectin.branchingLinkage).toContain('C1–C6')

    expect(NCERT_10_1_4_POLYSACCHARIDES).toHaveLength(3)
    const cellulose = NCERT_10_1_4_POLYSACCHARIDES.find((p) => p.id === 'cellulose')!
    expect(cellulose.anomerType).toBe('β')
    expect(cellulose.linkages).toContain('C1–C4')
    const glycogen = NCERT_10_1_4_POLYSACCHARIDES.find((p) => p.id === 'glycogen')!
    expect(glycogen.alias).toBe('Animal starch')
  })
})

describe('Table 10.2 & Section 10.2: All 20 amino acids, proteins and denaturation', () => {
  it('contains all 20 natural amino acids with exact 10 essential, acid/base counts, unique codes and valid SMILES', () => {
    expect(NCERT_TABLE_10_2).toHaveLength(20)
    expect(NCERT_TABLE_10_2.map((a) => a.slNo)).toEqual(
      Array.from({ length: 20 }, (_, i) => i + 1)
    )
    expect(new Set(NCERT_TABLE_10_2.map((a) => a.name)).size).toBe(20)
    expect(new Set(NCERT_TABLE_10_2.map((a) => a.threeLetter)).size).toBe(20)
    expect(new Set(NCERT_TABLE_10_2.map((a) => a.oneLetter)).size).toBe(20)

    const essential = NCERT_TABLE_10_2.filter((a) => a.essential)
    const nonEssential = NCERT_TABLE_10_2.filter((a) => !a.essential)
    expect(essential).toHaveLength(10)
    expect(nonEssential).toHaveLength(10)
    expect(essential.map((a) => a.threeLetter)).toEqual([
      'Val',
      'Leu',
      'Ile',
      'Arg',
      'Lys',
      'Thr',
      'Met',
      'Phe',
      'Trp',
      'His',
    ])

    expect(NCERT_TABLE_10_2.filter((a) => a.acidBaseClass === 'acidic').map((a) => a.threeLetter)).toEqual([
      'Glu',
      'Asp',
    ])
    expect(NCERT_TABLE_10_2.filter((a) => a.acidBaseClass === 'basic').map((a) => a.threeLetter)).toEqual([
      'Arg',
      'Lys',
      'His',
    ])
    expect(NCERT_TABLE_10_2.filter((a) => a.acidBaseClass === 'neutral')).toHaveLength(15)

    // Only glycine is optically inactive among the 20
    expect(NCERT_TABLE_10_2.filter((a) => !a.opticallyActive).map((a) => a.name)).toEqual(['Glycine'])

    const expectedFormulas: Record<string, string> = {
      Gly: 'C2H5NO2',
      Ala: 'C3H7NO2',
      Val: 'C5H11NO2',
      Leu: 'C6H13NO2',
      Ile: 'C6H13NO2',
      Arg: 'C6H14N4O2',
      Lys: 'C6H14N2O2',
      Glu: 'C5H9NO4',
      Asp: 'C4H7NO4',
      Gln: 'C5H10N2O3',
      Asn: 'C4H8N2O3',
      Thr: 'C4H9NO3',
      Ser: 'C3H7NO3',
      Cys: 'C3H7NO2S',
      Met: 'C5H11NO2S',
      Phe: 'C9H11NO2',
      Tyr: 'C9H11NO3',
      Trp: 'C11H12N2O2',
      His: 'C6H9N3O2',
      Pro: 'C5H9NO2',
    }

    for (const aa of NCERT_TABLE_10_2) {
      expect(aa.name.trim().length).toBeGreaterThan(0)
      expect(aa.sideChainR.trim().length).toBeGreaterThan(0)
      expect(aa.threeLetter).toHaveLength(3)
      expect(aa.oneLetter).toHaveLength(1)
      expect(aa.printedName.endsWith('*')).toBe(aa.essential)
      expect(molecularFormula(parseSmiles(aa.smiles))).toBe(expectedFormulas[aa.threeLetter])
    }

    expect(NCERT_10_2_2_AMINO_ACID_PROPERTIES.dietaryClassification.essentialCount).toBe(10)
    expect(NCERT_10_2_2_AMINO_ACID_PROPERTIES.stereochemistry.achiralException).toBe('Glycine')
  })

  it('records peptide linkage, protein shapes, 4 structure levels and denaturation', () => {
    expect(molecularFormula(parseSmiles(NCERT_10_2_3_PEPTIDE_DEFINITIONS.dipeptideExample.smiles))).toBe(
      'C5H10N2O3'
    )
    expect(NCERT_10_2_3_PEPTIDE_DEFINITIONS.smallProteinExample.aminoAcidCount).toBe(51)

    expect(NCERT_10_2_3_PROTEIN_SHAPES).toHaveLength(2)
    const fibrous = NCERT_10_2_3_PROTEIN_SHAPES.find((s) => s.shape === 'fibrous')!
    const globular = NCERT_10_2_3_PROTEIN_SHAPES.find((s) => s.shape === 'globular')!
    expect(fibrous.waterSolubility).toBe('insoluble')
    expect(fibrous.examples.map((e) => e.name)).toEqual(['Keratin', 'Myosin'])
    expect(globular.waterSolubility).toBe('soluble')
    expect(globular.examples.map((e) => e.name)).toEqual(['Insulin', 'Albumins'])

    expect(NCERT_10_2_3_PROTEIN_STRUCTURES).toHaveLength(4)
    expect(NCERT_10_2_3_PROTEIN_STRUCTURES.map((l) => l.rank)).toEqual([
      'primary',
      'secondary',
      'tertiary',
      'quaternary',
    ])
    const secondary = NCERT_10_2_3_PROTEIN_STRUCTURES.find((l) => l.rank === 'secondary')!
    expect(secondary.subtypes?.map((s) => s.id)).toEqual(['alpha-helix', 'beta-pleated-sheet'])
    const tertiary = NCERT_10_2_3_PROTEIN_STRUCTURES.find((l) => l.rank === 'tertiary')!
    expect(tertiary.stabilisingForces).toHaveLength(4)

    expect(NCERT_10_2_4_DENATURATION.destroyedLevels).toHaveLength(2)
    expect(NCERT_10_2_4_DENATURATION.intactLevel).toContain('Primary')
    expect(NCERT_10_2_4_DENATURATION.examples).toHaveLength(2)
  })
})

describe('Section 10.3 & Table 10.3: Enzymes and vitamins', () => {
  it('records enzyme examples, sucrose hydrolysis Ea values and E+S -> ES -> E+P scheme', () => {
    expect(NCERT_10_3_ENZYMES.namedExamples.map((e) => e.name)).toEqual([
      'Maltase',
      'Oxidoreductases',
      'Sucrase',
    ])
    expect(NCERT_10_3_ENZYMES.sucroseHydrolysisActivationEnergy.acidCatalysedEa).toBe(6.22)
    expect(NCERT_10_3_ENZYMES.sucroseHydrolysisActivationEnergy.enzymeSucraseEa).toBe(2.15)
    expect(NCERT_10_3_ENZYMES.sucroseHydrolysisActivationEnergy.unit).toBe('kJ mol⁻¹')
    expect(NCERT_10_3_ENZYMES.mechanismSteps).toHaveLength(2)
    expect(NCERT_10_3_ENZYMES.overallScheme).toBe('E + S → ES → E + P')
  })

  it('validates all 9 vitamins in Table 10.3 with exact solubility and storage flags', () => {
    expect(NCERT_10_4_VITAMIN_CLASSIFICATION.groups).toHaveLength(2)
    expect(NCERT_TABLE_10_3).toHaveLength(9)
    expect(NCERT_TABLE_10_3.map((v) => v.slNo)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9])

    const fatSoluble = NCERT_TABLE_10_3.filter((v) => v.solubility === 'fat-soluble')
    const waterSoluble = NCERT_TABLE_10_3.filter((v) => v.solubility === 'water-soluble')
    expect(fatSoluble.map((v) => v.name)).toEqual(['Vitamin A', 'Vitamin D', 'Vitamin E', 'Vitamin K'])
    expect(waterSoluble.map((v) => v.name)).toEqual([
      'Vitamin B₁',
      'Vitamin B₂',
      'Vitamin B₆',
      'Vitamin B₁₂',
      'Vitamin C',
    ])

    // B12 is the sole water-soluble vitamin stored in the body
    expect(waterSoluble.filter((v) => v.storedInBody).map((v) => v.name)).toEqual(['Vitamin B₁₂'])
    expect(fatSoluble.every((v) => v.storedInBody)).toBe(true)

    const chemicalNames = NCERT_TABLE_10_3.filter((v) => v.chemicalName !== null).map((v) => [
      v.name,
      v.chemicalName,
    ])
    expect(chemicalNames).toEqual([
      ['Vitamin B₁', 'Thiamine'],
      ['Vitamin B₂', 'Riboflavin'],
      ['Vitamin B₆', 'Pyridoxine'],
      ['Vitamin C', 'Ascorbic acid'],
    ])

    for (const v of NCERT_TABLE_10_3) {
      expect(v.sources.trim().length).toBeGreaterThan(0)
      expect(v.deficiencyDiseases.trim().length).toBeGreaterThan(0)
    }
  })
})

describe('Sections 10.5 & 10.6: Nucleic acids and hormones', () => {
  it('validates nucleic acid sugars, all 5 bases, DNA/RNA comparison and DNA fingerprinting', () => {
    expect(NCERT_10_5_1_SUGARS).toHaveLength(2)
    expect(molecularFormula(parseSmiles(NCERT_10_5_1_SUGARS[0].smiles))).toBe('C5H10O5')
    expect(molecularFormula(parseSmiles(NCERT_10_5_1_SUGARS[1].smiles))).toBe('C5H10O4')

    expect(NCERT_10_5_1_BASES).toHaveLength(5)
    const baseFormulas: Record<string, string> = {
      A: 'C5H5N5',
      G: 'C5H5N5O',
      C: 'C4H5N3O',
      T: 'C5H6N2O2',
      U: 'C4H4N2O2',
    }
    for (const base of NCERT_10_5_1_BASES) {
      expect(molecularFormula(parseSmiles(base.smiles))).toBe(baseFormulas[base.symbol])
    }

    expect(NCERT_10_5_DNA_VS_RNA.dna.bases).toEqual(['A', 'G', 'C', 'T'])
    expect(NCERT_10_5_DNA_VS_RNA.rna.bases).toEqual(['A', 'G', 'C', 'U'])
    expect(NCERT_10_5_DNA_VS_RNA.rna.types.map((t) => t.symbol)).toEqual(['m-RNA', 'r-RNA', 't-RNA'])
    expect(NCERT_10_5_2_STRUCTURE.phosphodiesterLinkage.linkagePositions).toContain('5′')
    expect(NCERT_10_5_2_STRUCTURE.phosphodiesterLinkage.linkagePositions).toContain('3′')
    expect(NCERT_10_5_DNA_FINGERPRINTING.uses).toHaveLength(4)
  })

  it('validates hormone chemical classes, endocrine examples and editorial notes', () => {
    expect(NCERT_10_6_HORMONE_CLASSES.map((c) => c.chemicalClass)).toEqual([
      'steroid',
      'polypeptide',
      'amino-acid-derivative',
    ])
    expect(NCERT_10_6_HORMONES).toHaveLength(10)
    const ids = NCERT_10_6_HORMONES.map((h) => h.id)
    expect(ids).toEqual([
      'insulin',
      'glucagon',
      'endorphins',
      'epinephrine-norepinephrine',
      'thyroxine',
      'glucocorticoids',
      'mineralocorticoids',
      'testosterone',
      'estradiol',
      'progesterone',
    ])

    for (const hormone of NCERT_10_6_HORMONES) {
      expect(hormone.name.trim().length).toBeGreaterThan(0)
      expect(hormone.glandOrSource.trim().length).toBeGreaterThan(0)
      expect(hormone.physiologicalFunction.trim().length).toBeGreaterThan(0)
    }

    const thyroxine = NCERT_10_6_HORMONES.find((h) => h.id === 'thyroxine')!
    expect(thyroxine.associatedDisorderOrTreatment).toContain('hypothyroidism')
    expect(thyroxine.associatedDisorderOrTreatment).toContain('hyperthyroidism')
    const glucocorticoids = NCERT_10_6_HORMONES.find((h) => h.id === 'glucocorticoids')!
    expect(glucocorticoids.associatedDisorderOrTreatment).toContain('Addison')

    expect(NCERT_UNIT10_NOTES.length).toBeGreaterThanOrEqual(5)
  })
})
