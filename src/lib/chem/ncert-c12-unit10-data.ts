/**
 * Class 12 Unit 10 (Biomolecules): the shared reference data for every Section of the Unit.
 *
 * Lead-owned. NCERT's tabulated data and stated facts (classifications, reaction evidences,
 * melting/crystallisation conditions, structures, enzymes, vitamins, nucleic acids and hormones)
 * may be cited and plotted (ADR-0001); NCERT's Intext questions (10.1-10.8) and Exercises
 * (10.1-10.25) are excluded (Unit 10 has no numbered Worked Examples). Every number and factual
 * record comes directly from NCERT Class 12 Chemistry Unit 10 (Reprint 2026-27, pp. 281-302).
 *
 * Formulas: `unicode` is for SVG and UI text (real subscripts/superscripts, U+2212 minus where
 * negative); `ce` is the mhchem source for Prose (`$\ce{...}$`); `smiles` is Kekulé SMILES for
 * `parseSmiles` (the parser does not support aromatic lowercase atoms or stereo marks).
 */

// ---------------------------------------------------------------------------------------------
// Sections 10.1 & 10.1.1: Carbohydrates Overview & Classification (NCERT pp. 281-282)
// ---------------------------------------------------------------------------------------------

export const NCERT_10_1_CARBOHYDRATE_OVERVIEW = {
  etymology: 'Derived from Greek sakcharon meaning sugar; sweet members are called sugars (e.g. sucrose in cane sugar, lactose in milk).',
  chemicalDefinition:
    'Optically active polyhydroxy aldehydes or ketones, or compounds that yield such units on hydrolysis.',
  generalHydrateFormula: {
    unicode: 'Cₓ(H₂O)ᵧ',
    ce: 'C_x(H2O)_y',
  },
  hydrateFormulaExceptions: [
    {
      name: 'Acetic acid',
      unicode: 'CH₃COOH',
      ce: 'CH3COOH',
      hydrateEquivalent: 'C₂(H₂O)₂',
      smiles: 'CC(=O)O',
      isCarbohydrate: false,
      fitsGeneralFormula: true,
      note: 'Fits the hydrate formula Cₓ(H₂O)ᵧ yet is a carboxylic acid, not a carbohydrate.',
    },
    {
      name: 'Rhamnose',
      unicode: 'C₆H₁₂O₅',
      ce: 'C6H12O5',
      hydrateEquivalent: null,
      smiles: null,
      isCarbohydrate: true,
      fitsGeneralFormula: false,
      note: 'Is a genuine carbohydrate yet does not fit the Cₓ(H₂O)ᵧ hydrate formula.',
    },
  ] as const,
  reducingSugarRule:
    'Carbohydrates that reduce Fehling\'s solution and Tollens\' reagent are reducing sugars; all monosaccharides (both aldoses and ketoses) are reducing sugars.',
  nucleicAcidAldopentoses: ['D-ribose', '2-deoxy-D-ribose'] as const,
} as const

export interface CarbohydrateHydrolysisClass {
  id: 'monosaccharides' | 'oligosaccharides' | 'polysaccharides'
  name: string
  hydrolysisYield: string
  tasteCategory: 'sugars' | 'non-sugars'
  examples: readonly string[]
  note: string
}

/** Section 10.1.1 (p. 282): Broad carbohydrate classification by hydrolysis behaviour. */
export const NCERT_10_1_1_CARBOHYDRATE_CLASSES: readonly CarbohydrateHydrolysisClass[] = [
  {
    id: 'monosaccharides',
    name: 'Monosaccharides',
    hydrolysisYield: 'Cannot be hydrolysed further into simpler polyhydroxy aldehyde or ketone units',
    tasteCategory: 'sugars',
    examples: ['Glucose', 'Fructose', 'Ribose'],
    note: 'About 20 monosaccharides occur naturally; all are reducing sugars.',
  },
  {
    id: 'oligosaccharides',
    name: 'Oligosaccharides',
    hydrolysisYield: 'Yield 2 to 10 monosaccharide units on hydrolysis (disaccharides, trisaccharides, tetrasaccharides, etc.)',
    tasteCategory: 'sugars',
    examples: ['Sucrose', 'Maltose', 'Lactose'],
    note: 'Disaccharides are most common; hydrolysis gives same (maltose -> 2 glucose) or different (sucrose -> glucose + fructose) units.',
  },
  {
    id: 'polysaccharides',
    name: 'Polysaccharides',
    hydrolysisYield: 'Yield a large number of monosaccharide units on hydrolysis',
    tasteCategory: 'non-sugars',
    examples: ['Starch', 'Cellulose', 'Glycogen', 'Gums'],
    note: 'Not sweet in taste, hence termed non-sugars; function mainly as energy storage or structural materials.',
  },
] as const

// ---------------------------------------------------------------------------------------------
// Table 10.1: Different Types of Monosaccharides (NCERT p. 282, verified from p-02.png)
// ---------------------------------------------------------------------------------------------

export interface Table101MonosaccharideRow {
  carbonAtoms: 3 | 4 | 5 | 6 | 7
  generalTerm: string
  aldehyde: string
  ketone: string
}

/** Table 10.1: Classification of monosaccharides by carbon count and carbonyl group (p. 282). */
export const NCERT_TABLE_10_1: readonly Table101MonosaccharideRow[] = [
  { carbonAtoms: 3, generalTerm: 'Triose', aldehyde: 'Aldotriose', ketone: 'Ketotriose' },
  { carbonAtoms: 4, generalTerm: 'Tetrose', aldehyde: 'Aldotetrose', ketone: 'Ketotetrose' },
  { carbonAtoms: 5, generalTerm: 'Pentose', aldehyde: 'Aldopentose', ketone: 'Ketopentose' },
  { carbonAtoms: 6, generalTerm: 'Hexose', aldehyde: 'Aldohexose', ketone: 'Ketohexose' },
  { carbonAtoms: 7, generalTerm: 'Heptose', aldehyde: 'Aldoheptose', ketone: 'Ketoheptose' },
] as const

// ---------------------------------------------------------------------------------------------
// Section 10.1.2.1: Glucose Preparation, Structure Elucidation & Anomers (NCERT pp. 282-286)
// ---------------------------------------------------------------------------------------------

export interface GlucosePreparationRecord {
  id: 'from-sucrose' | 'from-starch'
  methodNumber: 1 | 2
  source: string
  reagents: string
  temperatureK: number | null
  pressureAtm: readonly [number, number] | null
  equationUnicode: string
  equationCe: string
  products: string
  note: string
}

/** Section 10.1.2.1 (pp. 282-283): Laboratory and commercial preparations of glucose. */
export const NCERT_10_1_2_GLUCOSE_PREPARATIONS: readonly GlucosePreparationRecord[] = [
  {
    id: 'from-sucrose',
    methodNumber: 1,
    source: 'Sucrose (Cane sugar)',
    reagents: 'Dilute HCl or H₂SO₄ in alcoholic solution (boiled)',
    temperatureK: null,
    pressureAtm: null,
    equationUnicode: 'C₁₂H₂₂O₁₁ + H₂O → C₆H₁₂O₆ (Glucose) + C₆H₁₂O₆ (Fructose)',
    equationCe: '\\ce{C12H22O11 + H2O ->[H+] C6H12O6 + C6H12O6}',
    products: 'Equimolar glucose and fructose',
    note: 'Acidic alcoholic hydrolysis yields equal amounts of glucose and fructose.',
  },
  {
    id: 'from-starch',
    methodNumber: 2,
    source: 'Starch (or cellulose)',
    reagents: 'Dilute H₂SO₄',
    temperatureK: 393,
    pressureAtm: [2, 3],
    equationUnicode: '(C₆H₁₀O₅)ₙ + n H₂O → n C₆H₁₂O₆',
    equationCe: '\\ce{(C6H10O5)_{n} + n H2O ->[H+][393\\,K,\\;2\\text{--}3\\,atm] n C6H12O6}',
    products: 'Glucose (commercial manufacture)',
    note: 'Commercial method by boiling starch with dilute H₂SO₄ at 393 K under 2-3 atm pressure.',
  },
] as const

export const NCERT_10_1_2_GLUCOSE_OVERVIEW = {
  name: 'D-(+)-Glucose',
  alias: 'Dextrose',
  monosaccharideClass: 'Aldohexose',
  unicode: 'C₆H₁₂O₆',
  ce: 'C6H12O6',
  openChainStructureUnicode: 'CHO–(CHOH)₄–CH₂OH',
  openChainSmiles: 'O=CC(O)C(O)C(O)C(O)CO',
  pyranoseSmiles: 'OC1OC(CO)C(O)C(O)C1O',
  naturalOccurrence: 'Occurs freely in sweet fruits, honey and ripe grapes; monomer of starch and cellulose.',
  configurationNotation: {
    dDesignation: 'D denotes relative configuration matching D-(+)-glyceraldehyde (lowest asymmetric carbon C-5 has –OH on the right in Fischer projection).',
    plusDesignation: '(+) denotes dextrorotatory optical activity.',
    independenceRule: 'D and L configuration labels have no fixed relation to optical rotation signs (+)/(−) or d/l.',
  },
  fischerStructures: [
    { romanNumeral: 'I', name: 'D-(+)-Glucose', topGroup: 'CHO', bottomGroup: 'CH₂OH', chiralCentresRightLeftLeftRight: 'C2: R, C3: L, C4: R, C5: R' },
    { romanNumeral: 'II', name: 'D-Gluconic acid', topGroup: 'COOH', bottomGroup: 'CH₂OH', chiralCentresRightLeftLeftRight: 'C2: R, C3: L, C4: R, C5: R' },
    { romanNumeral: 'III', name: 'D-Saccharic acid', topGroup: 'COOH', bottomGroup: 'COOH', chiralCentresRightLeftLeftRight: 'C2: R, C3: L, C4: R, C5: R' },
  ] as const,
} as const

export interface GlucoseEvidenceReaction {
  id: string
  reactionNumber: 1 | 2 | 3 | 4 | 5 | 6
  ncertEvidenceStep: string
  reagentUnicode: string
  reagentCe: string
  heatingRequired: boolean
  productName: string
  productFormulaUnicode: string
  productSmiles: string | null
  structuralInference: string
  note?: string
}

/**
 * Section 10.1.2.1 (pp. 283-284): The 6 structure-elucidation reactions establishing the
 * open-chain structure of glucose (following formula evidence C₆H₁₂O₆ as NCERT point 1).
 */
export const NCERT_10_1_2_GLUCOSE_REACTIONS: readonly GlucoseEvidenceReaction[] = [
  {
    id: 'hi-reduction',
    reactionNumber: 1,
    ncertEvidenceStep: 'Point 2',
    reagentUnicode: 'HI, Δ (prolonged heating)',
    reagentCe: 'HI, \\Delta',
    heatingRequired: true,
    productName: 'n-Hexane',
    productFormulaUnicode: 'CH₃–CH₂–CH₂–CH₂–CH₂–CH₃',
    productSmiles: 'CCCCCC',
    structuralInference: 'All six carbon atoms are linked in a straight unbranched chain.',
  },
  {
    id: 'hydroxylamine-oxime',
    reactionNumber: 2,
    ncertEvidenceStep: 'Point 3a',
    reagentUnicode: 'NH₂OH (hydroxylamine)',
    reagentCe: 'NH2OH',
    heatingRequired: false,
    productName: 'Glucose oxime',
    productFormulaUnicode: 'CH(=N–OH)–(CHOH)₄–CH₂OH',
    productSmiles: 'ON=CC(O)C(O)C(O)C(O)CO',
    structuralInference: 'Confirms the presence of a carbonyl group (>C=O).',
  },
  {
    id: 'hcn-cyanohydrin',
    reactionNumber: 3,
    ncertEvidenceStep: 'Point 3b',
    reagentUnicode: 'HCN (hydrogen cyanide)',
    reagentCe: 'HCN',
    heatingRequired: false,
    productName: 'Glucose cyanohydrin',
    productFormulaUnicode: 'CH(OH)(CN)–(CHOH)₄–CH₂OH',
    productSmiles: 'N#CC(O)C(O)C(O)C(O)C(O)CO',
    structuralInference: 'Confirms the presence of a carbonyl group (>C=O).',
  },
  {
    id: 'bromine-water-oxidation',
    reactionNumber: 4,
    ncertEvidenceStep: 'Point 4',
    reagentUnicode: 'Br₂ water (mild oxidising agent)',
    reagentCe: 'Br2 / H2O',
    heatingRequired: false,
    productName: 'Gluconic acid',
    productFormulaUnicode: 'COOH–(CHOH)₄–CH₂OH',
    productSmiles: 'O=C(O)C(O)C(O)C(O)C(O)CO',
    structuralInference: 'Confirms that the carbonyl group is an aldehydic group (–CHO), oxidised to a monocarboxylic acid.',
  },
  {
    id: 'acetic-anhydride-acetylation',
    reactionNumber: 5,
    ncertEvidenceStep: 'Point 5',
    reagentUnicode: 'Acetic anhydride, (CH₃CO)₂O',
    reagentCe: '(CH3CO)2O',
    heatingRequired: false,
    productName: 'Glucose pentaacetate',
    productFormulaUnicode: 'CHO–(CH–OCOCH₃)₄–CH₂–OCOCH₃',
    productSmiles: 'CC(=O)OCC(OC(C)=O)C(OC(C)=O)C(OC(C)=O)C(OC(C)=O)C=O',
    structuralInference: 'Confirms five –OH groups attached to different carbon atoms (pentaacetate is a stable compound).',
  },
  {
    id: 'nitric-acid-oxidation',
    reactionNumber: 6,
    ncertEvidenceStep: 'Point 6',
    reagentUnicode: 'HNO₃ (nitric acid)',
    reagentCe: 'HNO3',
    heatingRequired: false,
    productName: 'Saccharic acid',
    productFormulaUnicode: 'COOH–(CHOH)₄–COOH',
    productSmiles: 'O=C(O)C(O)C(O)C(O)C(O)C(=O)O',
    structuralInference: 'Confirms a primary alcoholic (–CH₂OH) group; both glucose and gluconic acid yield this dicarboxylic acid.',
    note: 'Gluconic acid also oxidises to saccharic acid under HNO₃ oxidation.',
  },
] as const

/** Section 10.1.2.1 (p. 285): Facts unexplained by the open-chain glucose structure. */
export const NCERT_10_1_2_OPEN_CHAIN_ANOMALIES = {
  unexplainedFacts: [
    'Despite containing an aldehyde group, glucose fails Schiff\'s test and does not form a hydrogensulphite addition adduct with NaHSO₃.',
    'Glucose pentaacetate does not react with hydroxylamine (NH₂OH), showing no free –CHO group is present.',
    'Glucose crystallises in two distinct anomeric forms (α and β) with different melting points.',
  ] as const,
  cyclicMechanism:
    'Intramolecular addition of the C-5 –OH group to the C-1 –CHO group produces a six-membered cyclic hemiacetal (pyranose) ring in equilibrium with the open chain.',
  anomericCarbon: 'C-1 (the former aldehydic carbon before cyclisation)',
  parentHeterocycle: {
    name: 'Pyran',
    ringAtoms: 6,
    oxygenAtoms: 1,
    carbonAtoms: 5,
    smiles: 'O1C=CCC=C1',
  },
} as const

export interface GlucoseAnomerRecord {
  anomer: 'alpha' | 'beta'
  symbol: 'α' | 'β'
  name: string
  haworthName: string
  meltingPointK: number
  crystallisationTempK: number
  crystallisationCondition: string
  c1FischerOhSide: 'right' | 'left'
  c1HaworthOhPosition: 'down' | 'up'
  ringSize: 6
  ringType: 'pyranose'
  smiles: string
}

/** Section 10.1.2.1 (pp. 285-286, verified from p-05.png & p-06.png): Glucose anomers. */
export const NCERT_10_1_2_GLUCOSE_ANOMERS: readonly GlucoseAnomerRecord[] = [
  {
    anomer: 'alpha',
    symbol: 'α',
    name: 'α-D-(+)-Glucose',
    haworthName: 'α-D-(+)-Glucopyranose',
    meltingPointK: 419,
    crystallisationTempK: 303,
    crystallisationCondition: 'Crystallisation from concentrated glucose solution at 303 K',
    c1FischerOhSide: 'right',
    c1HaworthOhPosition: 'down',
    ringSize: 6,
    ringType: 'pyranose',
    smiles: 'OC1OC(CO)C(O)C(O)C1O',
  },
  {
    anomer: 'beta',
    symbol: 'β',
    name: 'β-D-(+)-Glucose',
    haworthName: 'β-D-(+)-Glucopyranose',
    meltingPointK: 423,
    crystallisationTempK: 371,
    crystallisationCondition: 'Crystallisation from hot and saturated aqueous solution at 371 K',
    c1FischerOhSide: 'left',
    c1HaworthOhPosition: 'up',
    ringSize: 6,
    ringType: 'pyranose',
    smiles: 'OC1OC(CO)C(O)C(O)C1O',
  },
] as const

// ---------------------------------------------------------------------------------------------
// Section 10.1.2.2: Fructose (NCERT p. 286, verified from p-06.png)
// ---------------------------------------------------------------------------------------------

export const NCERT_10_1_2_FRUCTOSE = {
  name: 'D-(−)-Fructose',
  monosaccharideClass: 'Ketohexose',
  unicode: 'C₆H₁₂O₆',
  ce: 'C6H12O6',
  opticalActivity: 'laevorotatory (−)',
  ketoneCarbon: 2,
  ringClosingOhCarbon: 5,
  ringSize: 5,
  ringType: 'furanose',
  anomericCarbon: 2,
  openChainSmiles: 'OCC(=O)C(O)C(O)C(O)CO',
  furanoseSmiles: 'OCC1OC(O)(CO)C(O)C1O',
  parentHeterocycle: {
    name: 'Furan',
    ringAtoms: 5,
    oxygenAtoms: 1,
    carbonAtoms: 4,
    smiles: 'O1C=CC=C1',
  },
  sources: 'Fruits, honey and vegetables; also obtained in equimolar amount alongside glucose on hydrolysis of sucrose.',
  anomers: [
    {
      anomer: 'alpha' as const,
      symbol: 'α' as const,
      name: 'α-D-(−)-Fructofuranose',
      c2FischerOhSide: 'right' as const,
      c2HaworthOhPosition: 'down' as const,
      c2HaworthCh2ohPosition: 'up' as const,
    },
    {
      anomer: 'beta' as const,
      symbol: 'β' as const,
      name: 'β-D-(−)-Fructofuranose',
      c2FischerOhSide: 'left' as const,
      c2HaworthOhPosition: 'up' as const,
      c2HaworthCh2ohPosition: 'down' as const,
    },
  ] as const,
} as const

// ---------------------------------------------------------------------------------------------
// Sections 10.1.3 & 10.1.4: Disaccharides & Polysaccharides (NCERT pp. 287-289)
// ---------------------------------------------------------------------------------------------

export interface DisaccharideRecord {
  id: 'sucrose' | 'maltose' | 'lactose'
  name: string
  commonAlias: string | null
  unicode: string
  ce: string
  smiles: string
  monomerUnits: readonly [string, string]
  glycosidicLinkage: string
  isReducing: boolean
  reducingBasis: string
  hydrolysisProducts: string
  opticalRotationNote?: string
  glucoseSpecificRotationDeg?: number
  fructoseSpecificRotationDeg?: number
}

/** Section 10.1.3 (pp. 287-288, verified from p-07.png & p-08.png): Disaccharides. */
export const NCERT_10_1_3_DISACCHARIDES: readonly DisaccharideRecord[] = [
  {
    id: 'sucrose',
    name: 'Sucrose',
    commonAlias: 'Cane sugar',
    unicode: 'C₁₂H₂₂O₁₁',
    ce: 'C12H22O11',
    smiles: 'OCC1OC(OC2(CO)OC(CO)C(O)C2O)C(O)C(O)C1O',
    monomerUnits: ['α-D-(+)-glucose', 'β-D-(−)-fructose'],
    glycosidicLinkage: 'C1 of α-D-glucose to C2 of β-D-fructose',
    isReducing: false,
    reducingBasis: 'Both reducing groups (C1 of glucose and C2 of fructose) are locked in the glycosidic bond.',
    hydrolysisProducts: 'Equimolar D-(+)-glucose and D-(−)-fructose',
    opticalRotationNote:
      'Sucrose is dextrorotatory, but hydrolysis produces D-(+)-glucose (+52.5°) and D-(−)-fructose (−92.4°); because laevorotation of fructose exceeds dextrorotation of glucose, the resulting mixture is laevorotatory and is called invert sugar.',
    glucoseSpecificRotationDeg: 52.5,
    fructoseSpecificRotationDeg: -92.4,
  },
  {
    id: 'maltose',
    name: 'Maltose',
    commonAlias: null,
    unicode: 'C₁₂H₂₂O₁₁',
    ce: 'C12H22O11',
    smiles: 'OCC1OC(OC2C(O)C(O)C(O)OC2CO)C(O)C(O)C1O',
    monomerUnits: ['α-D-glucose (I)', 'α-D-glucose (II)'],
    glycosidicLinkage: 'C1 of α-D-glucose (I) to C4 of α-D-glucose (II)',
    isReducing: true,
    reducingBasis: 'A free aldehydic group can be generated at C1 of the second glucose unit in solution.',
    hydrolysisProducts: 'Two molecules of α-D-glucose',
  },
  {
    id: 'lactose',
    name: 'Lactose',
    commonAlias: 'Milk sugar',
    unicode: 'C₁₂H₂₂O₁₁',
    ce: 'C12H22O11',
    smiles: 'OCC1OC(OC2C(O)C(O)C(O)OC2CO)C(O)C(O)C1O',
    monomerUnits: ['β-D-galactose', 'β-D-glucose'],
    glycosidicLinkage: 'C1 of β-D-galactose to C4 of β-D-glucose',
    isReducing: true,
    reducingBasis: 'A free aldehydic group can be generated at C-1 of the glucose unit in solution.',
    hydrolysisProducts: 'Equimolar β-D-galactose and β-D-glucose',
  },
] as const

export interface StarchComponentRecord {
  id: 'amylose' | 'amylopectin'
  name: string
  starchPercentRange: readonly [number, number]
  waterSolubility: 'soluble' | 'insoluble'
  monomer: string
  architecture: string
  unitCountRange: readonly [number, number] | null
  chainLinkage: string
  branchingLinkage: string | null
}

/** Section 10.1.4(i) (p. 288, verified from p-08.png & p-09.png): Components of starch. */
export const NCERT_10_1_4_STARCH_COMPONENTS: readonly StarchComponentRecord[] = [
  {
    id: 'amylose',
    name: 'Amylose',
    starchPercentRange: [15, 20],
    waterSolubility: 'soluble',
    monomer: 'α-D-(+)-Glucose',
    architecture: 'Long unbranched chain of 200-1000 glucose units',
    unitCountRange: [200, 1000],
    chainLinkage: 'C1–C4 α-glycosidic linkage',
    branchingLinkage: null,
  },
  {
    id: 'amylopectin',
    name: 'Amylopectin',
    starchPercentRange: [80, 85],
    waterSolubility: 'insoluble',
    monomer: 'α-D-Glucose',
    architecture: 'Branched chain polymer',
    unitCountRange: null,
    chainLinkage: 'C1–C4 α-glycosidic linkage',
    branchingLinkage: 'C1–C6 α-glycosidic linkage',
  },
] as const

export interface PolysaccharideRecord {
  id: 'starch' | 'cellulose' | 'glycogen'
  name: string
  alias: string | null
  occurrence: string
  monomer: string
  anomerType: 'α' | 'β'
  architecture: string
  linkages: string
  role: string
}

/** Section 10.1.4 (pp. 288-289): Major polysaccharides. */
export const NCERT_10_1_4_POLYSACCHARIDES: readonly PolysaccharideRecord[] = [
  {
    id: 'starch',
    name: 'Starch',
    alias: null,
    occurrence: 'Plants (cereals, roots, tubers and some vegetables)',
    monomer: 'α-D-Glucose',
    anomerType: 'α',
    architecture: 'Mixture of unbranched amylose (15-20%) and branched amylopectin (80-85%)',
    linkages: 'C1–C4 α-glycosidic (chains) and C1–C6 α-glycosidic (amylopectin branches)',
    role: 'Main plant storage polysaccharide and primary dietary carbohydrate source for humans.',
  },
  {
    id: 'cellulose',
    name: 'Cellulose',
    alias: null,
    occurrence: 'Exclusively in plants; most abundant organic substance in the plant kingdom; plant (and bacterial) cell walls, wood, cotton fibre',
    monomer: 'β-D-Glucose',
    anomerType: 'β',
    architecture: 'Straight-chain unbranched polysaccharide',
    linkages: 'C1–C4 β-glycosidic linkage',
    role: 'Predominant structural constituent of plant cell walls.',
  },
  {
    id: 'glycogen',
    name: 'Glycogen',
    alias: 'Animal starch',
    occurrence: 'Animals (liver, muscles, brain); also found in yeast and fungi',
    monomer: 'α-D-Glucose',
    anomerType: 'α',
    architecture: 'Similar to amylopectin but more highly branched',
    linkages: 'C1–C4 α-glycosidic (chains) and frequent C1–C6 α-glycosidic (branches)',
    role: 'Animal carbohydrate energy reserve; enzymatically broken down to glucose when needed.',
  },
] as const

// ---------------------------------------------------------------------------------------------
// Sections 10.2.1-10.2.2 & Table 10.2: Amino Acids (NCERT pp. 290-292, verified p-10.png & p-11.png)
// ---------------------------------------------------------------------------------------------

export type AminoAcidClass = 'neutral' | 'acidic' | 'basic'

export interface AminoAcidRecord {
  slNo: number
  name: string
  /** Exact name column label in Table 10.2 (essential acids carry '*'). */
  printedName: string
  /** Characteristic feature of side chain R printed in Table 10.2 (clean Unicode). */
  sideChainR: string
  sideChainNote?: string
  threeLetter: string
  oneLetter: string
  essential: boolean
  acidBaseClass: AminoAcidClass
  opticallyActive: boolean
  /** Kekulé SMILES of the neutral α-amino acid for `parseSmiles`. */
  smiles: string
}

/**
 * Table 10.2: Natural Amino Acids (pp. 290-291, verified directly from p-10.png & p-11.png).
 * General formula printed above table: H₂N–CH(R)–COOH (Fischer cross with COOH top, H₂N left, H right, R bottom).
 * Footnote on p. 291: `* essential amino acid, a = entire structure` (Proline row 20).
 */
export const NCERT_TABLE_10_2: readonly AminoAcidRecord[] = [
  {
    slNo: 1,
    name: 'Glycine',
    printedName: 'Glycine',
    sideChainR: 'H',
    threeLetter: 'Gly',
    oneLetter: 'G',
    essential: false,
    acidBaseClass: 'neutral',
    opticallyActive: false,
    smiles: 'NCC(=O)O',
  },
  {
    slNo: 2,
    name: 'Alanine',
    printedName: 'Alanine',
    sideChainR: '–CH₃',
    threeLetter: 'Ala',
    oneLetter: 'A',
    essential: false,
    acidBaseClass: 'neutral',
    opticallyActive: true,
    smiles: 'CC(N)C(=O)O',
  },
  {
    slNo: 3,
    name: 'Valine',
    printedName: 'Valine*',
    sideChainR: '(H₃C)₂CH–',
    threeLetter: 'Val',
    oneLetter: 'V',
    essential: true,
    acidBaseClass: 'neutral',
    opticallyActive: true,
    smiles: 'CC(C)C(N)C(=O)O',
  },
  {
    slNo: 4,
    name: 'Leucine',
    printedName: 'Leucine*',
    sideChainR: '(H₃C)₂CH–CH₂–',
    threeLetter: 'Leu',
    oneLetter: 'L',
    essential: true,
    acidBaseClass: 'neutral',
    opticallyActive: true,
    smiles: 'CC(C)CC(N)C(=O)O',
  },
  {
    slNo: 5,
    name: 'Isoleucine',
    printedName: 'Isoleucine*',
    sideChainR: 'H₃C–CH₂–CH(CH₃)–',
    threeLetter: 'Ile',
    oneLetter: 'I',
    essential: true,
    acidBaseClass: 'neutral',
    opticallyActive: true,
    smiles: 'CCC(C)C(N)C(=O)O',
  },
  {
    slNo: 6,
    name: 'Arginine',
    printedName: 'Arginine*',
    sideChainR: 'HN=C(NH₂)–NH–(CH₂)₃–',
    threeLetter: 'Arg',
    oneLetter: 'R',
    essential: true,
    acidBaseClass: 'basic',
    opticallyActive: true,
    smiles: 'NC(=N)NCCCC(N)C(=O)O',
  },
  {
    slNo: 7,
    name: 'Lysine',
    printedName: 'Lysine*',
    sideChainR: 'H₂N–(CH₂)₄–',
    threeLetter: 'Lys',
    oneLetter: 'K',
    essential: true,
    acidBaseClass: 'basic',
    opticallyActive: true,
    smiles: 'NCCCCC(N)C(=O)O',
  },
  {
    slNo: 8,
    name: 'Glutamic acid',
    printedName: 'Glutamic acid',
    sideChainR: 'HOOC–CH₂–CH₂–',
    threeLetter: 'Glu',
    oneLetter: 'E',
    essential: false,
    acidBaseClass: 'acidic',
    opticallyActive: true,
    smiles: 'OC(=O)CCC(N)C(=O)O',
  },
  {
    slNo: 9,
    name: 'Aspartic acid',
    printedName: 'Aspartic acid',
    sideChainR: 'HOOC–CH₂–',
    threeLetter: 'Asp',
    oneLetter: 'D',
    essential: false,
    acidBaseClass: 'acidic',
    opticallyActive: true,
    smiles: 'OC(=O)CC(N)C(=O)O',
  },
  {
    slNo: 10,
    name: 'Glutamine',
    printedName: 'Glutamine',
    sideChainR: 'H₂N–C(=O)–CH₂–CH₂–',
    threeLetter: 'Gln',
    oneLetter: 'Q',
    essential: false,
    acidBaseClass: 'neutral',
    opticallyActive: true,
    smiles: 'NC(=O)CCC(N)C(=O)O',
  },
  {
    slNo: 11,
    name: 'Asparagine',
    printedName: 'Asparagine',
    sideChainR: 'H₂N–C(=O)–CH₂–',
    threeLetter: 'Asn',
    oneLetter: 'N',
    essential: false,
    acidBaseClass: 'neutral',
    opticallyActive: true,
    smiles: 'NC(=O)CC(N)C(=O)O',
  },
  {
    slNo: 12,
    name: 'Threonine',
    printedName: 'Threonine*',
    sideChainR: 'H₃C–CHOH–',
    threeLetter: 'Thr',
    oneLetter: 'T',
    essential: true,
    acidBaseClass: 'neutral',
    opticallyActive: true,
    smiles: 'CC(O)C(N)C(=O)O',
  },
  {
    slNo: 13,
    name: 'Serine',
    printedName: 'Serine',
    sideChainR: 'HO–CH₂–',
    threeLetter: 'Ser',
    oneLetter: 'S',
    essential: false,
    acidBaseClass: 'neutral',
    opticallyActive: true,
    smiles: 'OCC(N)C(=O)O',
  },
  {
    slNo: 14,
    name: 'Cysteine',
    printedName: 'Cysteine',
    sideChainR: 'HS–CH₂–',
    threeLetter: 'Cys',
    oneLetter: 'C',
    essential: false,
    acidBaseClass: 'neutral',
    opticallyActive: true,
    smiles: 'SCC(N)C(=O)O',
  },
  {
    slNo: 15,
    name: 'Methionine',
    printedName: 'Methionine*',
    sideChainR: 'H₃C–S–CH₂–CH₂–',
    threeLetter: 'Met',
    oneLetter: 'M',
    essential: true,
    acidBaseClass: 'neutral',
    opticallyActive: true,
    smiles: 'CSCCC(N)C(=O)O',
  },
  {
    slNo: 16,
    name: 'Phenylalanine',
    printedName: 'Phenylalanine*',
    sideChainR: 'C₆H₅–CH₂–',
    threeLetter: 'Phe',
    oneLetter: 'F',
    essential: true,
    acidBaseClass: 'neutral',
    opticallyActive: true,
    smiles: 'NC(CC1=CC=CC=C1)C(=O)O',
  },
  {
    slNo: 17,
    name: 'Tyrosine',
    printedName: 'Tyrosine',
    sideChainR: '(p)HO–C₆H₄–CH₂–',
    threeLetter: 'Tyr',
    oneLetter: 'Y',
    essential: false,
    acidBaseClass: 'neutral',
    opticallyActive: true,
    smiles: 'NC(CC1=CC=C(O)C=C1)C(=O)O',
  },
  {
    slNo: 18,
    name: 'Tryptophan',
    printedName: 'Tryptophan*',
    sideChainR: '–CH₂–(3-indolyl)',
    sideChainNote: 'Printed in Table 10.2 as –CH₂ attached to C-3 of an indole bicyclic ring.',
    threeLetter: 'Trp',
    oneLetter: 'W',
    essential: true,
    acidBaseClass: 'neutral',
    opticallyActive: true,
    smiles: 'NC(CC1=CNC2=CC=CC=C12)C(=O)O',
  },
  {
    slNo: 19,
    name: 'Histidine',
    printedName: 'Histidine*',
    sideChainR: '–CH₂–(4-imidazolyl)',
    sideChainNote: 'Printed in Table 10.2 as H₂C– attached to an imidazole ring.',
    threeLetter: 'His',
    oneLetter: 'H',
    essential: true,
    acidBaseClass: 'basic',
    opticallyActive: true,
    smiles: 'NC(CC1=CNC=N1)C(=O)O',
  },
  {
    slNo: 20,
    name: 'Proline',
    printedName: 'Proline',
    sideChainR: '–(CH₂)₃– linked to α-NH (pyrrolidine ring)',
    sideChainNote: 'Footnote a: entire structure drawn in Table 10.2 as cyclic pyrrolidine-2-carboxylic acid.',
    threeLetter: 'Pro',
    oneLetter: 'P',
    essential: false,
    acidBaseClass: 'neutral',
    opticallyActive: true,
    smiles: 'OC(=O)C1CCCN1',
  },
] as const

export const NCERT_10_2_2_AMINO_ACID_PROPERTIES = {
  etymology: {
    protein: 'Greek proteios = primary / of prime importance',
    glycine: 'Greek glykos = sweet (sweet taste)',
    tyrosine: 'Greek tyros = cheese (first isolated from cheese)',
  },
  acidBaseRule: {
    neutral: 'Equal number of amino and carboxyl groups (15 natural amino acids; carboxamides Gln/Asn and aromatic indole Trp are neutral).',
    basic: 'More basic amino/nitrogen groups than carboxyl groups (Arginine, Lysine, Histidine).',
    acidic: 'More carboxyl groups than amino groups (Glutamic acid, Aspartic acid).',
  },
  dietaryClassification: {
    essentialCount: 10,
    nonEssentialCount: 10,
    essentialDefinition: 'Cannot be synthesised in the human body and must be obtained through diet.',
    nonEssentialDefinition: 'Can be synthesised in the body.',
  },
  zwitterIon: {
    neutralFormUnicode: 'R–CH(NH₂)–COOH',
    zwitterIonUnicode: 'R–CH(NH₃⁺)–COO⁻',
    explanation:
      'In aqueous solution, internal proton transfer from –COOH to –NH₂ forms a neutral dipolar zwitter ion; explains water solubility, crystalline high-melting salt-like solids and amphoteric reaction with both acids and bases.',
  },
  stereochemistry: {
    achiralException: 'Glycine',
    predominantNaturalConfiguration: 'L-configuration (–NH₂ placed on the left in Fischer projection)',
  },
} as const

// ---------------------------------------------------------------------------------------------
// Sections 10.2.3 & 10.2.4: Peptide Linkage, Protein Shapes, 4 Structure Levels & Denaturation
// ---------------------------------------------------------------------------------------------

export const NCERT_10_2_3_PEPTIDE_DEFINITIONS = {
  peptideBondUnicode: '–CO–NH–',
  peptideBondCe: '-CO-NH-',
  formationReaction: 'Amide linkage formed between –COOH of one α-amino acid and –NH₂ of another with elimination of H₂O.',
  dipeptideExample: {
    reactants: ['Glycine', 'Alanine'] as const,
    productName: 'Glycylalanine',
    abbreviation: 'Gly-Ala',
    unicode: 'H₂N–CH₂–CO–NH–CH(CH₃)–COOH',
    smiles: 'NCC(=O)NC(C)C(=O)O',
  },
  sizeThresholds: [
    { term: 'Dipeptide', aminoAcids: '2', peptideLinkages: 1 },
    { term: 'Tripeptide', aminoAcids: '3', peptideLinkages: 2 },
    { term: 'Tetrapeptide', aminoAcids: '4', peptideLinkages: 3 },
    { term: 'Pentapeptide', aminoAcids: '5', peptideLinkages: 4 },
    { term: 'Hexapeptide', aminoAcids: '6', peptideLinkages: 5 },
    { term: 'Polypeptide', aminoAcids: '> 10', peptideLinkages: '> 9' },
    { term: 'Protein', aminoAcids: '> 100 residues (molecular mass > 10,000 u)', peptideLinkages: '> 99' },
  ] as const,
  smallProteinExample: {
    name: 'Insulin',
    aminoAcidCount: 51,
    note: 'Classified as a protein despite having fewer than 100 residues because it adopts a well-defined protein conformation.',
  },
} as const

export interface ProteinShapeRecord {
  shape: 'fibrous' | 'globular'
  label: string
  chainArrangement: string
  waterSolubility: 'insoluble' | 'soluble'
  stabilisingBonds: string
  examples: readonly { name: string; occurrence: string }[]
}

/** Section 10.2.3(a)-(b) (pp. 292-293): Classification of proteins by molecular shape. */
export const NCERT_10_2_3_PROTEIN_SHAPES: readonly ProteinShapeRecord[] = [
  {
    shape: 'fibrous',
    label: 'Fibrous proteins',
    chainArrangement: 'Polypeptide chains run parallel, forming a fibre-like structure',
    waterSolubility: 'insoluble',
    stabilisingBonds: 'Hydrogen bonds and disulphide bonds',
    examples: [
      { name: 'Keratin', occurrence: 'Hair, wool, silk' },
      { name: 'Myosin', occurrence: 'Muscles' },
    ],
  },
  {
    shape: 'globular',
    label: 'Globular proteins',
    chainArrangement: 'Polypeptide chains coil around to form a spherical shape',
    waterSolubility: 'soluble',
    stabilisingBonds: 'Intramolecular hydrogen bonds, disulphide linkages, van der Waals and electrostatic interactions',
    examples: [
      { name: 'Insulin', occurrence: 'Endocrine hormone (51 amino acids)' },
      { name: 'Albumins', occurrence: 'Egg white / blood plasma proteins' },
    ],
  },
] as const

export interface ProteinStructureLevel {
  level: 1 | 2 | 3 | 4
  rank: 'primary' | 'secondary' | 'tertiary' | 'quaternary'
  label: string
  definition: string
  subtypes?: readonly {
    id: 'alpha-helix' | 'beta-pleated-sheet'
    name: string
    figureRef: string
    hydrogenBondPattern: string
    geometryNote: string
  }[]
  stabilisingForces?: readonly string[]
  exampleFigure?: string
}

/** Section 10.2.3(i)-(iv) (pp. 293-294, Figs. 10.1-10.4): Four levels of protein structure. */
export const NCERT_10_2_3_PROTEIN_STRUCTURES: readonly ProteinStructureLevel[] = [
  {
    level: 1,
    rank: 'primary',
    label: 'Primary structure (1°)',
    definition:
      'Specific linear sequence in which amino acids are linked within each polypeptide chain; any sequence change produces a different protein.',
    stabilisingForces: ['Peptide bonds (covalent amide linkages)'],
  },
  {
    level: 2,
    rank: 'secondary',
    label: 'Secondary structure (2°)',
    definition:
      'Regular folding of the polypeptide backbone arising from hydrogen bonding between >C=O and –NH– groups of peptide bonds.',
    subtypes: [
      {
        id: 'alpha-helix',
        name: 'α-Helix',
        figureRef: 'Fig. 10.1',
        hydrogenBondPattern: 'Intramolecular H-bond between –NH of each residue and >C=O of an adjacent turn',
        geometryNote: 'Right-handed screw (helix).',
      },
      {
        id: 'beta-pleated-sheet',
        name: 'β-Pleated sheet',
        figureRef: 'Fig. 10.2',
        hydrogenBondPattern: 'Intermolecular H-bonds between adjacent stretched polypeptide chains laid side by side',
        geometryNote: 'Chains stretched nearly to maximum extension, resembling pleated folds of drapery.',
      },
    ],
    stabilisingForces: ['Hydrogen bonds between peptide >C=O and –NH–'],
  },
  {
    level: 3,
    rank: 'tertiary',
    label: 'Tertiary structure (3°)',
    definition:
      'Overall three-dimensional folding of polypeptide chains (further folding of secondary structure), giving rise to fibrous and globular molecular shapes.',
    stabilisingForces: [
      'Hydrogen bonds',
      'Disulphide linkages',
      'van der Waals forces',
      'Electrostatic forces of attraction',
    ],
  },
  {
    level: 4,
    rank: 'quaternary',
    label: 'Quaternary structure (4°)',
    definition:
      'Spatial arrangement of two or more polypeptide chains (subunits) with respect to each other.',
    exampleFigure: 'Fig. 10.3 (two subunit types) and Fig. 10.4 (haemoglobin with subunits and haeme groups)',
  },
] as const

/** Section 10.2.4 (pp. 294-295): Denaturation of proteins. */
export const NCERT_10_2_4_DENATURATION = {
  nativeProteinDefinition: 'Protein in a biological system possessing a unique three-dimensional conformation and biological activity.',
  denaturingAgents: ['Physical change (change in temperature)', 'Chemical change (change in pH)'] as const,
  molecularEffect: 'Hydrogen bonds are disturbed, globules unfold, helices uncoil and biological activity is lost.',
  destroyedLevels: ['Secondary structure (2°)', 'Tertiary structure (3°)'] as const,
  intactLevel: 'Primary structure (1°)',
  examples: [
    {
      id: 'egg-white-coagulation',
      process: 'Coagulation of egg white on boiling',
      cause: 'Heat / temperature change',
    },
    {
      id: 'milk-curdling',
      process: 'Curdling of milk',
      cause: 'pH drop caused by lactic acid produced by bacteria in milk',
    },
  ] as const,
} as const

// ---------------------------------------------------------------------------------------------
// Section 10.3: Enzymes (NCERT p. 295)
// ---------------------------------------------------------------------------------------------

export const NCERT_10_3_ENZYMES = {
  chemicalNature: 'Almost all enzymes are globular proteins acting as highly specific biocatalysts.',
  namingConvention: 'Usually end in -ase; named either after the substrate/compound class or the reaction catalysed.',
  namedExamples: [
    {
      name: 'Maltase',
      basis: 'substrate',
      reactionUnicode: 'C₁₂H₂₂O₁₁ (Maltose) → 2 C₆H₁₂O₆ (Glucose)',
      reactionCe: '\\ce{C12H22O11 ->[Maltase] 2 C6H12O6}',
      role: 'Catalyses hydrolysis of maltose into glucose.',
    },
    {
      name: 'Oxidoreductases',
      basis: 'reaction',
      reactionUnicode: 'Oxidation of one substrate coupled with simultaneous reduction of another',
      reactionCe: null,
      role: 'Catalyse coupled redox reactions between two substrates.',
    },
    {
      name: 'Sucrase',
      basis: 'substrate',
      reactionUnicode: 'C₁₂H₂₂O₁₁ (Sucrose) + H₂O → C₆H₁₂O₆ (Glucose) + C₆H₁₂O₆ (Fructose)',
      reactionCe: '\\ce{C12H22O11 + H2O ->[Sucrase] C6H12O6 + C6H12O6}',
      role: 'Catalyses hydrolysis of sucrose with markedly lower activation energy than acid catalysis.',
    },
  ] as const,
  sucroseHydrolysisActivationEnergy: {
    substrate: 'Sucrose',
    unit: 'kJ mol⁻¹',
    acidCatalysedEa: 6.22,
    enzymeSucraseEa: 2.15,
    note: 'NCERT Section 10.3.1 (p. 295) prints 6.22 kJ mol⁻¹ for acid hydrolysis and 2.15 kJ mol⁻¹ for sucrase-catalysed hydrolysis.',
  },
  mechanismSteps: [
    {
      step: 1,
      equation: 'E + S ⇌ ES',
      description: 'Binding of enzyme (E) to substrate (S) to form an activated enzyme-substrate complex (ES).',
    },
    {
      step: 2,
      equation: 'ES → E + P',
      description: 'Decomposition of the complex into product(s) (P) with regeneration of unchanged enzyme (E).',
    },
  ] as const,
  overallScheme: 'E + S → ES → E + P',
} as const

// ---------------------------------------------------------------------------------------------
// Section 10.4 & Table 10.3: Vitamins (NCERT pp. 295-297, verified from p-16.png & p-17.png)
// ---------------------------------------------------------------------------------------------

export type VitaminSolubility = 'fat-soluble' | 'water-soluble'

export interface VitaminRecord {
  slNo: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9
  name: string
  /** Chemical name only where explicitly printed inside Table 10.3; null otherwise. */
  chemicalName: string | null
  solubility: VitaminSolubility
  /** Water-soluble vitamins cannot be stored in the body except Vitamin B₁₂ (p. 296). */
  storedInBody: boolean
  sources: string
  deficiencyDiseases: string
}

export const NCERT_10_4_VITAMIN_CLASSIFICATION = {
  etymology: 'Originally "Vitamine" (vital + amine); final "e" dropped after most proved not to contain amino groups.',
  groups: [
    {
      solubility: 'fat-soluble' as const,
      vitamins: ['Vitamin A', 'Vitamin D', 'Vitamin E', 'Vitamin K'] as const,
      storageNote: 'Soluble in fats and oils, insoluble in water; stored in liver and adipose (fat-storing) tissues.',
    },
    {
      solubility: 'water-soluble' as const,
      vitamins: ['B group (B₁, B₂, B₆, B₁₂)', 'Vitamin C'] as const,
      storageNote: 'Soluble in water; must be supplied regularly in diet because readily excreted in urine and not stored (except Vitamin B₁₂).',
    },
  ] as const,
} as const

/** Table 10.3: Some important Vitamins, their Sources and their Deficiency Diseases (pp. 296-297). */
export const NCERT_TABLE_10_3: readonly VitaminRecord[] = [
  {
    slNo: 1,
    name: 'Vitamin A',
    chemicalName: null,
    solubility: 'fat-soluble',
    storedInBody: true,
    sources: 'Fish liver oil, carrots, butter and milk',
    deficiencyDiseases: 'Xerophthalmia (hardening of cornea of eye), Night blindness',
  },
  {
    slNo: 2,
    name: 'Vitamin B₁',
    chemicalName: 'Thiamine',
    solubility: 'water-soluble',
    storedInBody: false,
    sources: 'Yeast, milk, green vegetables and cereals',
    deficiencyDiseases: 'Beri beri (loss of appetite, retarded growth)',
  },
  {
    slNo: 3,
    name: 'Vitamin B₂',
    chemicalName: 'Riboflavin',
    solubility: 'water-soluble',
    storedInBody: false,
    sources: 'Milk, eggwhite, liver, kidney',
    deficiencyDiseases: 'Cheilosis (fissuring at corners of mouth and lips), digestive disorders and burning sensation of the skin',
  },
  {
    slNo: 4,
    name: 'Vitamin B₆',
    chemicalName: 'Pyridoxine',
    solubility: 'water-soluble',
    storedInBody: false,
    sources: 'Yeast, milk, egg yolk, cereals and grams',
    deficiencyDiseases: 'Convulsions',
  },
  {
    slNo: 5,
    name: 'Vitamin B₁₂',
    chemicalName: null,
    solubility: 'water-soluble',
    storedInBody: true,
    sources: 'Meat, fish, egg and curd',
    deficiencyDiseases: 'Pernicious anaemia (RBC deficient in haemoglobin)',
  },
  {
    slNo: 6,
    name: 'Vitamin C',
    chemicalName: 'Ascorbic acid',
    solubility: 'water-soluble',
    storedInBody: false,
    sources: 'Citrus fruits, amla and green leafy vegetables',
    deficiencyDiseases: 'Scurvy (bleeding gums)',
  },
  {
    slNo: 7,
    name: 'Vitamin D',
    chemicalName: null,
    solubility: 'fat-soluble',
    storedInBody: true,
    sources: 'Exposure to sunlight, fish and egg yolk',
    deficiencyDiseases: 'Rickets (bone deformities in children) and osteomalacia (soft bones and joint pain in adults)',
  },
  {
    slNo: 8,
    name: 'Vitamin E',
    chemicalName: null,
    solubility: 'fat-soluble',
    storedInBody: true,
    sources: 'Vegetable oils like wheat germ oil, sunflower oil, etc.',
    deficiencyDiseases: 'Increased fragility of RBCs and muscular weakness',
  },
  {
    slNo: 9,
    name: 'Vitamin K',
    chemicalName: null,
    solubility: 'fat-soluble',
    storedInBody: true,
    sources: 'Green leafy vegetables',
    deficiencyDiseases: 'Increased blood clotting time',
  },
] as const

// ---------------------------------------------------------------------------------------------
// Section 10.5: Nucleic Acids (NCERT pp. 297-300, verified from p-17.png to p-20.png)
// ---------------------------------------------------------------------------------------------

export interface NucleicAcidSugarRecord {
  id: 'beta-d-ribose' | 'beta-d-2-deoxyribose'
  name: string
  nucleicAcid: 'RNA' | 'DNA'
  unicode: string
  ce: string
  smiles: string
  c2PrimeSubstituent: '–OH' | '–H'
}

/** Section 10.5.1 (p. 297, verified from p-17.png): Pentose sugars in RNA and DNA. */
export const NCERT_10_5_1_SUGARS: readonly NucleicAcidSugarRecord[] = [
  {
    id: 'beta-d-ribose',
    name: 'β-D-ribose',
    nucleicAcid: 'RNA',
    unicode: 'C₅H₁₀O₅',
    ce: 'C5H10O5',
    smiles: 'OCC1OC(O)C(O)C1O',
    c2PrimeSubstituent: '–OH',
  },
  {
    id: 'beta-d-2-deoxyribose',
    name: 'β-D-2-deoxyribose',
    nucleicAcid: 'DNA',
    unicode: 'C₅H₁₀O₄',
    ce: 'C5H10O4',
    smiles: 'OCC1OC(O)CC1O',
    c2PrimeSubstituent: '–H',
  },
] as const

export interface NitrogenousBaseRecord {
  symbol: 'A' | 'G' | 'C' | 'T' | 'U'
  name: string
  ringClass: 'purine' | 'pyrimidine'
  presentInDna: boolean
  presentInRna: boolean
  dnaComplementSymbol: 'A' | 'G' | 'C' | 'T' | null
  dnaHydrogenBonds: 2 | 3 | null
  pairingNotation: string | null
  smiles: string
}

/** Section 10.5.1 (p. 298, verified from p-18.png & Fig. 10.7 p-19.png): Heterocyclic bases. */
export const NCERT_10_5_1_BASES: readonly NitrogenousBaseRecord[] = [
  {
    symbol: 'A',
    name: 'Adenine',
    ringClass: 'purine',
    presentInDna: true,
    presentInRna: true,
    dnaComplementSymbol: 'T',
    dnaHydrogenBonds: 2,
    pairingNotation: 'A=T',
    smiles: 'NC1=NC=NC2=C1N=CN2',
  },
  {
    symbol: 'G',
    name: 'Guanine',
    ringClass: 'purine',
    presentInDna: true,
    presentInRna: true,
    dnaComplementSymbol: 'C',
    dnaHydrogenBonds: 3,
    pairingNotation: 'G≡C',
    smiles: 'NC1=NC2=C(N=CN2)C(=O)N1',
  },
  {
    symbol: 'C',
    name: 'Cytosine',
    ringClass: 'pyrimidine',
    presentInDna: true,
    presentInRna: true,
    dnaComplementSymbol: 'G',
    dnaHydrogenBonds: 3,
    pairingNotation: 'G≡C',
    smiles: 'NC1=NC(=O)NC=C1',
  },
  {
    symbol: 'T',
    name: 'Thymine',
    ringClass: 'pyrimidine',
    presentInDna: true,
    presentInRna: false,
    dnaComplementSymbol: 'A',
    dnaHydrogenBonds: 2,
    pairingNotation: 'A=T',
    smiles: 'CC1=CNC(=O)NC1=O',
  },
  {
    symbol: 'U',
    name: 'Uracil',
    ringClass: 'pyrimidine',
    presentInDna: false,
    presentInRna: true,
    dnaComplementSymbol: null,
    dnaHydrogenBonds: null,
    pairingNotation: null,
    smiles: 'O=C1C=CNC(=O)N1',
  },
] as const

export const NCERT_10_5_DNA_VS_RNA = {
  dna: {
    fullName: 'Deoxyribonucleic acid',
    sugar: 'β-D-2-deoxyribose',
    bases: ['A', 'G', 'C', 'T'] as const,
    strandStructure: 'Double-stranded helix (Watson-Crick model, Fig. 10.7)',
    basePairing: ['A=T (2 hydrogen bonds)', 'G≡C (3 hydrogen bonds)'] as const,
    primaryRole: 'Chemical basis of heredity; stores genetic code, self-duplicates during cell division and encodes protein synthesis.',
  },
  rna: {
    fullName: 'Ribonucleic acid',
    sugar: 'β-D-ribose',
    bases: ['A', 'G', 'C', 'U'] as const,
    strandStructure: 'Single-stranded helix (sometimes folds back on itself)',
    types: [
      { symbol: 'm-RNA', name: 'Messenger RNA' },
      { symbol: 'r-RNA', name: 'Ribosomal RNA' },
      { symbol: 't-RNA', name: 'Transfer RNA' },
    ] as const,
    primaryRole: 'Carries out protein synthesis in the cell using coded messages from DNA.',
  },
} as const

export const NCERT_10_5_2_STRUCTURE = {
  completeHydrolysisProducts: ['Pentose sugar', 'Phosphoric acid (H₃PO₄)', 'Nitrogen-containing heterocyclic bases'] as const,
  nucleoside: {
    definition: 'Base attached to the 1′ position of the pentose sugar (Fig. 10.5a).',
    sugarNumberingConvention: '1′, 2′, 3′, 4′, 5′ (primed numbers distinguish sugar carbons from base ring atoms).',
  },
  nucleotide: {
    definition: 'Nucleoside linked to phosphoric acid at the 5′ position of the pentose sugar (Fig. 10.5b).',
  },
  phosphodiesterLinkage: {
    linkagePositions: '5′ and 3′ carbon atoms of adjacent pentose sugars (Fig. 10.6).',
    chainEnds: ['5′ end of chain', '3′ end of chain'] as const,
  },
  structuralHierarchy: {
    primary: 'Sequence of nucleotides along the polynucleotide chain.',
    secondaryDna: 'Two complementary antiparallel polynucleotide strands wound into a double helix (James Watson & Francis Crick, 1962 Nobel Prize with Maurice Wilkins) held by H-bonds (A=T, G≡C).',
    secondaryRna: 'Single-stranded helix that may fold back on itself.',
  },
} as const

export const NCERT_10_5_DNA_FINGERPRINTING = {
  principle: 'Every individual possesses a unique base sequence in DNA that is identical across all cells and cannot be altered by any known treatment.',
  uses: [
    'Forensic identification of criminals',
    'Determination of paternity of an individual',
    'Identification of accident victims by comparing DNA of parents or children',
    'Identification of racial groups to rewrite biological evolution',
  ] as const,
} as const

// ---------------------------------------------------------------------------------------------
// Section 10.6: Hormones (NCERT pp. 300-301, verified from p-20.png & p-21.png)
// ---------------------------------------------------------------------------------------------

export type HormoneChemicalClass = 'steroid' | 'polypeptide' | 'amino-acid-derivative'

export interface HormoneClassSummary {
  chemicalClass: HormoneChemicalClass
  label: string
  ncertExamples: readonly string[]
}

/** Section 10.6 (p. 300): Chemical nature classification of hormones. */
export const NCERT_10_6_HORMONE_CLASSES: readonly HormoneClassSummary[] = [
  {
    chemicalClass: 'steroid',
    label: 'Steroids',
    ncertExamples: ['Estrogens (estradiol)', 'Androgens (testosterone)', 'Glucocorticoids', 'Mineralocorticoids', 'Progesterone'],
  },
  {
    chemicalClass: 'polypeptide',
    label: 'Polypeptides',
    ncertExamples: ['Insulin', 'Endorphins', 'Glucagon'],
  },
  {
    chemicalClass: 'amino-acid-derivative',
    label: 'Amino acid derivatives',
    ncertExamples: ['Epinephrine', 'Norepinephrine', 'Thyroxine (iodinated tyrosine derivative)'],
  },
] as const

export interface HormoneRecord {
  id: string
  name: string
  chemicalClass: HormoneChemicalClass
  glandOrSource: string
  physiologicalFunction: string
  associatedDisorderOrTreatment?: string
}

/** Section 10.6 (pp. 300-301): Intercellular messengers, physiological roles and endocrine disorders. */
export const NCERT_10_6_HORMONES: readonly HormoneRecord[] = [
  {
    id: 'insulin',
    name: 'Insulin',
    chemicalClass: 'polypeptide',
    glandOrSource: 'Pancreas (endocrine gland)',
    physiologicalFunction: 'Released upon rapid rise in blood glucose; lowers and maintains blood glucose within narrow limits.',
  },
  {
    id: 'glucagon',
    name: 'Glucagon',
    chemicalClass: 'polypeptide',
    glandOrSource: 'Pancreas (endocrine gland)',
    physiologicalFunction: 'Increases blood glucose level; acts together with insulin to regulate blood glucose.',
  },
  {
    id: 'endorphins',
    name: 'Endorphins',
    chemicalClass: 'polypeptide',
    glandOrSource: 'Endocrine system',
    physiologicalFunction: 'Polypeptide hormones acting as intercellular messengers.',
  },
  {
    id: 'epinephrine-norepinephrine',
    name: 'Epinephrine & Norepinephrine',
    chemicalClass: 'amino-acid-derivative',
    glandOrSource: 'Adrenal medulla / endocrine system',
    physiologicalFunction: 'Mediate body responses to external stimuli.',
  },
  {
    id: 'thyroxine',
    name: 'Thyroxine',
    chemicalClass: 'amino-acid-derivative',
    glandOrSource: 'Thyroid gland (iodinated derivative of tyrosine)',
    physiologicalFunction: 'Regulates metabolic activity; depends on dietary iodine.',
    associatedDisorderOrTreatment:
      'Low thyroxine / iodine deficiency causes hypothyroidism (lethargy, obesity, thyroid enlargement), controlled by adding sodium iodide (NaI) to iodised table salt; excess thyroxine causes hyperthyroidism.',
  },
  {
    id: 'glucocorticoids',
    name: 'Glucocorticoids',
    chemicalClass: 'steroid',
    glandOrSource: 'Adrenal cortex',
    physiologicalFunction: 'Control carbohydrate metabolism, modulate inflammatory reactions and participate in stress responses.',
    associatedDisorderOrTreatment:
      'Adrenal cortex malfunction causes Addison\'s disease (hypoglycemia, weakness, increased stress susceptibility; fatal unless treated with glucocorticoids and mineralocorticoids).',
  },
  {
    id: 'mineralocorticoids',
    name: 'Mineralocorticoids',
    chemicalClass: 'steroid',
    glandOrSource: 'Adrenal cortex',
    physiologicalFunction: 'Control excretion of water and salts by the kidney.',
    associatedDisorderOrTreatment:
      'Used alongside glucocorticoids to treat Addison\'s disease caused by adrenal cortex dysfunction.',
  },
  {
    id: 'testosterone',
    name: 'Testosterone',
    chemicalClass: 'steroid',
    glandOrSource: 'Testes (male gonads; androgen)',
    physiologicalFunction: 'Major male sex hormone; develops secondary male characteristics (deep voice, facial hair, general physical constitution).',
  },
  {
    id: 'estradiol',
    name: 'Estradiol',
    chemicalClass: 'steroid',
    glandOrSource: 'Ovaries (female gonads; estrogen)',
    physiologicalFunction: 'Main female sex hormone; develops secondary female characteristics and helps control the menstrual cycle.',
  },
  {
    id: 'progesterone',
    name: 'Progesterone',
    chemicalClass: 'steroid',
    glandOrSource: 'Ovaries (female gonads)',
    physiologicalFunction: 'Prepares the uterus for implantation of a fertilised egg.',
  },
] as const

// ---------------------------------------------------------------------------------------------
// Editorial notes & NCERT Unit 10 typesetting/text-layer traps
// ---------------------------------------------------------------------------------------------

export const NCERT_UNIT10_NOTES = [
  {
    id: 'table-10-2-verified-png',
    note: 'Table 10.2 (pp. 290-291, verified from p-10.png & p-11.png) has 20 amino acids with exactly 10 starred essential amino acids (Val, Leu, Ile, Arg, Lys, Thr, Met, Phe, Trp, His); text extraction drops cyclic diagrams for Trp, His and Pro and inserts a stray space in "L ysine".',
  },
  {
    id: 'table-10-2-proline-footnote',
    note: 'Proline (row 20 of Table 10.2) carries superscript "a" ("a = entire structure") because the secondary amino nitrogen forms part of a five-membered pyrrolidine ring.',
  },
  {
    id: 'sucrose-hydrolysis-ea-values',
    note: 'Section 10.3.1 (p. 295) prints activation energies 6.22 kJ mol⁻¹ (acid hydrolysis) and 2.15 kJ mol⁻¹ (sucrase hydrolysis); these exact printed numbers are retained here.',
  },
  {
    id: 'table-10-3-chemical-names',
    note: 'Table 10.3 (pp. 296-297, verified from p-16.png & p-17.png) prints chemical names only for Vitamins B₁ (Thiamine), B₂ (Riboflavin), B₆ (Pyridoxine) and C (Ascorbic acid); rows A, B₁₂, D, E and K list null chemicalName here.',
  },
  {
    id: 'glucose-reactions-numbering',
    note: 'Section 10.1.2.1 (pp. 283-284) lists 6 numbered structure evidences where Point 1 is molecular formula C₆H₁₂O₆ and Point 3 combines two carbonyl reactions (NH₂OH and HCN), giving 6 distinct chemical reactions stored in NCERT_10_1_2_GLUCOSE_REACTIONS.',
  },
  {
    id: 'smiles-no-stereo',
    note: 'molecule-parse.ts does not parse stereo markers (@, /, \\) or lowercase aromatic atoms, so all SMILES strings here are stereo-free Kekulé SMILES verified to match exact molecular formulas.',
  },
] as const
