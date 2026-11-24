/**
 * Class 12 Unit 9 (Amines): the data every Section of the Unit shares.
 *
 * Lead-owned. NCERT's tabulated data and the facts it states (conditions, products, geometries,
 * basicity orders) may be shown and plotted (ADR-0001); NCERT's worked Examples (9.1–9.5),
 * Intext questions (9.1–9.9) and Exercises (9.1–9.14) are excluded. Every number and condition
 * here comes directly from NCERT Class 12 Chemistry Unit 9 (Reprint 2026-27, pp. 259–280).
 *
 * Formulas: `unicode` is for SVG and UI text (real subscripts/superscripts, U+2212 minus where
 * negative/ionic); `ce` is the mhchem source for Prose (`$\ce{...}$`); `smiles` is Kekulé SMILES
 * for `parseSmiles` (the parser does not read aromatic lower-case atoms: write benzene as
 * C1=CC=CC=C1; hexavalent sulphur in -SO2-/-SO3H exceeds the parser's S valence=2 limit, so
 * sulphonyl/sulphonic species omit `smiles`).
 */

// ---------------------------------------------------------------------------------------------
// Sections 9.1 & 9.2 / Fig. 9.1: Structure, Geometry and Classification (NCERT pp. 259–260)
// ---------------------------------------------------------------------------------------------

export type AmineClass = '1°' | '2°' | '3°'

export interface AmineGeometryRecord {
  id: 'trimethylamine'
  name: string
  iupac: string
  unicode: string
  ce: string
  smiles: string
  nitrogenHybridisation: 'sp³'
  geometry: 'pyramidal'
  lonePairsOnN: 1
  /** Ideal tetrahedral angle cited in Section 9.1 (109.5°). */
  tetrahedralAngleDeg: number
  bondAngleLabel: 'C–N–C'
  /** Exact C–N–C bond angle printed in Fig. 9.1 (108°). */
  bondAngleDeg: number
  explanation: string
}

/**
 * Fig. 9.1 (p. 260) and Section 9.1 (pp. 259–260): sp³ nitrogen with one lone pair gives a
 * pyramidal geometry and C–N–C angle compressed below 109.5° to 108°.
 */
export const NCERT_FIG_9_1_TRIMETHYLAMINE: AmineGeometryRecord = {
  id: 'trimethylamine',
  name: 'Trimethylamine',
  iupac: 'N,N-Dimethylmethanamine',
  unicode: '(CH₃)₃N',
  ce: '(CH3)3N',
  smiles: 'CN(C)C',
  nitrogenHybridisation: 'sp³',
  geometry: 'pyramidal',
  lonePairsOnN: 1,
  tetrahedralAngleDeg: 109.5,
  bondAngleLabel: 'C–N–C',
  bondAngleDeg: 108,
  explanation:
    'Nitrogen uses three sp³ orbitals for sigma bonds to the three methyl carbons and holds one unshared electron pair in the fourth sp³ orbital; lone-pair/bond-pair repulsion compresses C–N–C from 109.5° to 108°.',
} as const

export interface AmineClassDefinition {
  amineClass: AmineClass
  label: string
  replacedHydrogens: 1 | 2 | 3
  generalFormulaUnicode: string
  generalFormulaCe: string
  nHydrogens: 2 | 1 | 0
  description: string
}

/** Section 9.2 (p. 260): Classification of amines by substitution of NH₃ hydrogens. */
export const NCERT_9_2_CLASSIFICATION: readonly AmineClassDefinition[] = [
  {
    amineClass: '1°',
    label: 'Primary (1°)',
    replacedHydrogens: 1,
    generalFormulaUnicode: 'R–NH₂ or Ar–NH₂',
    generalFormulaCe: 'R-NH2 / Ar-NH2',
    nHydrogens: 2,
    description: 'One hydrogen atom of ammonia replaced by an alkyl or aryl group.',
  },
  {
    amineClass: '2°',
    label: 'Secondary (2°)',
    replacedHydrogens: 2,
    generalFormulaUnicode: 'R–NHR′ or R₂NH',
    generalFormulaCe: 'R-NHR\' / R2NH',
    nHydrogens: 1,
    description: 'Two hydrogen atoms of ammonia replaced by identical (simple) or different (mixed) alkyl/aryl groups.',
  },
  {
    amineClass: '3°',
    label: 'Tertiary (3°)',
    replacedHydrogens: 3,
    generalFormulaUnicode: 'R₃N or RNR′R″',
    generalFormulaCe: 'R3N / RNR\'R\'\'',
    nHydrogens: 0,
    description: 'All three hydrogen atoms of ammonia replaced by identical (simple) or different (mixed) alkyl/aryl groups.',
  },
] as const

/** Unit 9 opening highlights of naturally occurring and synthetic amines (p. 259). */
export const NCERT_9_INTRO_APPLICATIONS = [
  { name: 'Adrenaline & ephedrine', amineFeature: '2° amino group', role: 'Biologically active compounds that increase blood pressure' },
  { name: 'Novocain', amineFeature: 'Synthetic amino compound', role: 'Anaesthetic used in dentistry' },
  { name: 'Benadryl', amineFeature: '3° amino group', role: 'Antihistaminic drug' },
  { name: 'Quaternary ammonium salts', amineFeature: 'R₄N⁺X⁻', role: 'Used as surfactants' },
  { name: 'Diazonium salts', amineFeature: 'ArN₂⁺X⁻', role: 'Intermediates for aromatic synthesis and azo dyes' },
] as const

// ---------------------------------------------------------------------------------------------
// Section 9.3 & Table 9.1: Nomenclature of Alkylamines and Arylamines (NCERT pp. 260–261)
// ---------------------------------------------------------------------------------------------

export interface NcertAmineName {
  unicode: string
  ce: string
  smiles: string
  /** Common name as NCERT prints it, or null where none is listed in prose. */
  common: string | null
  /** Primary IUPAC name printed by NCERT (stray PDF comma-spaces cleaned). */
  iupac: string
  /** Accepted alternative IUPAC name printed by NCERT (e.g. Aniline / 4-Bromoaniline). */
  iupacAlt?: string
  amineClass: AmineClass
  category: 'alkylamine' | 'arylamine'
  isDiamine?: boolean
}

/** Table 9.1: Nomenclature of Some Alkylamines and Arylamines (NCERT p. 261, all 12 rows). */
export const NCERT_TABLE_9_1: readonly NcertAmineName[] = [
  {
    unicode: 'CH₃–CH₂–NH₂',
    ce: 'CH3-CH2-NH2',
    smiles: 'CCN',
    common: 'Ethylamine',
    iupac: 'Ethanamine',
    amineClass: '1°',
    category: 'alkylamine',
  },
  {
    unicode: 'CH₃–CH₂–CH₂–NH₂',
    ce: 'CH3-CH2-CH2-NH2',
    smiles: 'CCCN',
    common: 'n-Propylamine',
    iupac: 'Propan-1-amine',
    amineClass: '1°',
    category: 'alkylamine',
  },
  {
    unicode: 'CH₃–CH(NH₂)–CH₃',
    ce: 'CH3-CH(NH2)-CH3',
    smiles: 'CC(N)C',
    common: 'Isopropylamine',
    iupac: 'Propan-2-amine',
    amineClass: '1°',
    category: 'alkylamine',
  },
  {
    unicode: 'CH₃–NH–CH₂–CH₃',
    ce: 'CH3-NH-CH2-CH3',
    smiles: 'CNCC',
    common: 'Ethylmethylamine',
    iupac: 'N-Methylethanamine',
    amineClass: '2°',
    category: 'alkylamine',
  },
  {
    unicode: '(CH₃)₃N',
    ce: '(CH3)3N',
    smiles: 'CN(C)C',
    common: 'Trimethylamine',
    iupac: 'N,N-Dimethylmethanamine',
    amineClass: '3°',
    category: 'alkylamine',
  },
  {
    unicode: '(C₂H₅)₂N–CH₂–CH₂–CH₂–CH₃',
    ce: '(C2H5)2N-CH2-CH2-CH2-CH3',
    smiles: 'CCN(CC)CCCC',
    common: 'N,N-Diethylbutylamine',
    iupac: 'N,N-Diethylbutan-1-amine',
    amineClass: '3°',
    category: 'alkylamine',
  },
  {
    unicode: 'NH₂–CH₂–CH=CH₂',
    ce: 'NH2-CH2-CH=CH2',
    smiles: 'NCC=C',
    common: 'Allylamine',
    iupac: 'Prop-2-en-1-amine',
    amineClass: '1°',
    category: 'alkylamine',
  },
  {
    unicode: 'NH₂–(CH₂)₆–NH₂',
    ce: 'NH2-(CH2)6-NH2',
    smiles: 'NCCCCCCN',
    common: 'Hexamethylenediamine',
    iupac: 'Hexane-1,6-diamine',
    amineClass: '1°',
    category: 'alkylamine',
    isDiamine: true,
  },
  {
    unicode: 'C₆H₅–NH₂',
    ce: 'C6H5-NH2',
    smiles: 'NC1=CC=CC=C1',
    common: 'Aniline',
    iupac: 'Benzenamine',
    iupacAlt: 'Aniline',
    amineClass: '1°',
    category: 'arylamine',
  },
  {
    unicode: 'o-CH₃C₆H₄NH₂',
    ce: 'o-CH3C6H4NH2',
    smiles: 'CC1=CC=CC=C1N',
    common: 'o-Toluidine',
    iupac: '2-Methylaniline',
    amineClass: '1°',
    category: 'arylamine',
  },
  {
    unicode: 'p-BrC₆H₄NH₂',
    ce: 'p-BrC6H4NH2',
    smiles: 'NC1=CC=C(Br)C=C1',
    common: 'p-Bromoaniline',
    iupac: '4-Bromobenzenamine',
    iupacAlt: '4-Bromoaniline',
    amineClass: '1°',
    category: 'arylamine',
  },
  {
    unicode: 'C₆H₅N(CH₃)₂',
    ce: 'C6H5N(CH3)2',
    smiles: 'CN(C)C1=CC=CC=C1',
    common: 'N,N-Dimethylaniline',
    iupac: 'N,N-Dimethylbenzenamine',
    amineClass: '3°',
    category: 'arylamine',
  },
] as const

/** Additional examples named explicitly in Section 9.3 prose (pp. 260–261) outside Table 9.1. */
export const NCERT_9_3_TEXT_AMINES: readonly NcertAmineName[] = [
  {
    unicode: 'CH₃NH₂',
    ce: 'CH3NH2',
    smiles: 'CN',
    common: 'Methylamine',
    iupac: 'Methanamine',
    amineClass: '1°',
    category: 'alkylamine',
  },
  {
    unicode: 'H₂N–CH₂–CH₂–NH₂',
    ce: 'H2N-CH2-CH2-NH2',
    smiles: 'NCCN',
    common: null,
    iupac: 'Ethane-1,2-diamine',
    amineClass: '1°',
    category: 'alkylamine',
    isDiamine: true,
  },
  {
    unicode: '(CH₃CH₂)₃N',
    ce: '(CH3CH2)3N',
    smiles: 'CCN(CC)CC',
    common: null,
    iupac: 'N,N-Diethylethanamine',
    amineClass: '3°',
    category: 'alkylamine',
  },
] as const

// ---------------------------------------------------------------------------------------------
// Section 9.4: Preparation of Amines (6 methods, NCERT pp. 262–264)
// ---------------------------------------------------------------------------------------------

export interface AminePrepRecord {
  id: string
  methodNumber: 1 | 2 | 3 | 4 | 5 | 6
  section: '9.4'
  title: string
  substrate: string
  reagents: string
  catalyst: string | null
  temperatureK: number | null
  conditions: string
  majorProducts: string
  byProducts?: string
  carbonChange: string
  scope: string
  limitations?: string
  note?: string
}

/** Order of reactivity of alkyl halides with amines in ammonolysis (Section 9.4(2), p. 263). */
export const NCERT_9_4_HALIDE_REACTIVITY_ORDER = 'RI > RBr > RCl' as const

/** Section 9.4 (pp. 262–264): All 6 methods of preparation of amines. */
export const NCERT_9_4_PREPARATIONS: readonly AminePrepRecord[] = [
  {
    id: 'nitro-reduction',
    methodNumber: 1,
    section: '9.4',
    title: 'Reduction of nitro compounds',
    substrate: 'Nitroarene (e.g. C₆H₅NO₂) or nitroalkane (R–NO₂)',
    reagents: 'H₂ gas (in ethanol), or Sn + HCl, or Fe + HCl',
    catalyst: 'Finely divided Ni, Pd or Pt (for catalytic hydrogenation)',
    temperatureK: null,
    conditions: 'H₂/Pd in ethanol, or metal + acidic medium (Sn + HCl or Fe scrap + HCl)',
    majorProducts: 'Primary amine (Ar–NH₂ or R–NH₂)',
    carbonChange: '0 (same carbon skeleton)',
    scope: 'Prepares both aliphatic (1° alkanamines) and aromatic (e.g. aniline) primary amines.',
    note: 'Fe scrap + HCl is preferred because FeCl₂ formed hydrolyses to release HCl, so only a small amount of HCl is needed to initiate the reaction.',
  },
  {
    id: 'ammonolysis-halides',
    methodNumber: 2,
    section: '9.4',
    title: 'Ammonolysis of alkyl halides',
    substrate: 'Alkyl or benzyl halide (R–X, R–CH₂–X)',
    reagents: 'Ethanolic NH₃; then strong base (NaOH) to liberate free amine from ammonium salt',
    catalyst: null,
    temperatureK: 373,
    conditions: 'Ethanolic NH₃ in a sealed tube at 373 K; free amine liberated by R–NH₃⁺X⁻ + NaOH',
    majorProducts: '1° amine (RNH₂) when large excess of NH₃ is used; otherwise mixture of 1°, 2°, 3° amines and R₄N⁺X⁻',
    byProducts: 'NaX + H₂O (on base treatment)',
    carbonChange: '0 relative to R–X (or stepwise polyalkylation)',
    scope: 'Nucleophilic cleavage of C–X bond by NH₃; halide reactivity order is RI > RBr > RCl.',
    limitations: 'Disadvantage: yields a mixture of 1°, 2°, 3° amines and quaternary ammonium salt (R₄N⁺X⁻) unless large excess of NH₃ is used.',
  },
  {
    id: 'nitrile-reduction',
    methodNumber: 3,
    section: '9.4',
    title: 'Reduction of nitriles',
    substrate: 'Nitrile (R–C≡N)',
    reagents: 'LiAlH₄, or H₂ (catalytic hydrogenation), or Na(Hg) / C₂H₅OH',
    catalyst: 'Ni (with H₂)',
    temperatureK: null,
    conditions: 'H₂ / Ni, or Na(Hg) / C₂H₅OH, or LiAlH₄',
    majorProducts: 'Primary amine (R–CH₂–NH₂)',
    carbonChange: '+1 carbon compared to starting halide/amine series (ascent of amine series)',
    scope: 'Prepares primary amines with one more carbon atom than the precursor halide (via R–X → R–CN → R–CH₂NH₂).',
  },
  {
    id: 'amide-reduction',
    methodNumber: 4,
    section: '9.4',
    title: 'Reduction of amides',
    substrate: 'Amide (R–CONH₂)',
    reagents: '(i) LiAlH₄  (ii) H₂O',
    catalyst: null,
    temperatureK: null,
    conditions: '(i) LiAlH₄  (ii) H₂O',
    majorProducts: 'Primary amine (R–CH₂–NH₂)',
    carbonChange: '0 (same number of carbons as parent amide)',
    scope: 'Reduces carbonyl C=O of amide to CH₂ without changing carbon count.',
  },
  {
    id: 'gabriel-phthalimide',
    methodNumber: 5,
    section: '9.4',
    title: 'Gabriel phthalimide synthesis',
    substrate: 'Phthalimide + alkyl halide (R–X)',
    reagents: '(i) Ethanolic KOH  (ii) R–X, heat  (iii) NaOH(aq) alkaline hydrolysis',
    catalyst: null,
    temperatureK: null,
    conditions: 'Phthalimide + KOH → potassium phthalimide + R–X (heat) → N-alkylphthalimide + NaOH(aq)',
    majorProducts: 'Pure 1° aliphatic amine (R–NH₂)',
    byProducts: 'Disodium phthalate',
    carbonChange: '0 relative to alkyl group R',
    scope: 'Clean synthesis of primary aliphatic amines without 2°/3° amine or quaternary salt contamination.',
    limitations: 'Cannot prepare aromatic primary amines (e.g. aniline) because aryl halides do not undergo nucleophilic substitution with the phthalimide anion.',
  },
  {
    id: 'hoffmann-bromamide',
    methodNumber: 6,
    section: '9.4',
    title: 'Hoffmann bromamide degradation reaction',
    substrate: 'Primary amide (R–CONH₂, alkyl or aryl)',
    reagents: 'Br₂ + 4 NaOH (aqueous or ethanolic)',
    catalyst: null,
    temperatureK: null,
    conditions: 'Amide treated with Br₂ in aqueous or ethanolic NaOH; R–CONH₂ + Br₂ + 4 NaOH → R–NH₂ + Na₂CO₃ + 2 NaBr + 2 H₂O',
    majorProducts: 'Primary amine (R–NH₂, aliphatic or aromatic)',
    byProducts: 'Na₂CO₃ + 2 NaBr + 2 H₂O',
    carbonChange: '−1 (one carbon fewer than starting amide; descent of series)',
    scope: 'Works for both aliphatic and aromatic primary amines; proceeds via 1,2-migration of R/Ar from carbonyl carbon to nitrogen.',
  },
] as const

// ---------------------------------------------------------------------------------------------
// Section 9.5, Fig. 9.2 & Table 9.2: Physical Properties & Boiling Points (NCERT pp. 265–266)
// ---------------------------------------------------------------------------------------------

export interface Table92BoilingPointEntry {
  slNo: 1 | 2 | 3 | 4 | 5
  /** Exact formula string printed in Table 9.2. */
  compoundPrinted: string
  name: string
  compoundClass: '1° amine' | '2° amine' | '3° amine' | 'alkane' | 'alcohol'
  unicode: string
  ce: string
  smiles: string
  molarMass: number
  bpK: number
  printedBp: string
}

/**
 * Table 9.2: Comparison of Boiling Points of Amines, Alcohols and Alkanes of Similar Molecular
 * Masses (NCERT p. 266, verified directly from p-08.png).
 */
export const NCERT_TABLE_9_2: readonly Table92BoilingPointEntry[] = [
  {
    slNo: 1,
    compoundPrinted: 'n-C₄H₉NH₂',
    name: 'Butan-1-amine',
    compoundClass: '1° amine',
    unicode: 'n-C₄H₉NH₂',
    ce: 'n-C4H9NH2',
    smiles: 'CCCCN',
    molarMass: 73,
    bpK: 350.8,
    printedBp: '350.8',
  },
  {
    slNo: 2,
    compoundPrinted: '(C₂H₅)₂NH',
    name: 'N-Ethylethanamine',
    compoundClass: '2° amine',
    unicode: '(C₂H₅)₂NH',
    ce: '(C2H5)2NH',
    smiles: 'CCNCC',
    molarMass: 73,
    bpK: 329.3,
    printedBp: '329.3',
  },
  {
    slNo: 3,
    compoundPrinted: 'C₂H₅N(CH₃)₂',
    name: 'N,N-Dimethylethanamine',
    compoundClass: '3° amine',
    unicode: 'C₂H₅N(CH₃)₂',
    ce: 'C2H5N(CH3)2',
    smiles: 'CCN(C)C',
    molarMass: 73,
    bpK: 310.5,
    printedBp: '310.5',
  },
  {
    slNo: 4,
    compoundPrinted: 'C₂H₅CH(CH₃)₂',
    name: '2-Methylbutane',
    compoundClass: 'alkane',
    unicode: 'C₂H₅CH(CH₃)₂',
    ce: 'C2H5CH(CH3)2',
    smiles: 'CCC(C)C',
    molarMass: 72,
    bpK: 300.8,
    printedBp: '300.8',
  },
  {
    slNo: 5,
    compoundPrinted: 'n-C₄H₉OH',
    name: 'Butan-1-ol',
    compoundClass: 'alcohol',
    unicode: 'n-C₄H₉OH',
    ce: 'n-C4H9OH',
    smiles: 'CCCCO',
    molarMass: 74,
    bpK: 390.3,
    printedBp: '390.3',
  },
] as const

/** Section 9.5 qualitative physical properties & Fig. 9.2 H-bonding summary (pp. 265–266). */
export const NCERT_9_5_PHYSICAL_PROPERTIES = {
  statesAndOdour: {
    lowerAliphatic: 'Gases with fishy odour',
    primaryThreeOrMoreCarbons: 'Liquids (higher homologues are solids)',
    arylamines: 'Usually colourless, but become coloured on storage due to atmospheric oxidation',
  },
  electronegativity: {
    nitrogen: 3.0,
    oxygen: 3.5,
    implication: 'Alcohols are more polar than amines and form stronger intermolecular H-bonds (higher b.p. and greater water solubility for comparable molar mass).',
  },
  waterSolubility:
    'Lower aliphatic amines dissolve in water by forming H-bonds with water; solubility decreases as the hydrophobic alkyl group grows, making higher amines essentially insoluble.',
  isomericAmineBpOrder: 'Primary > Secondary > Tertiary',
  fig92Summary:
    'Primary amines (R–NH₂) possess two N–H hydrogens and one N lone pair, enabling extensive intermolecular hydrogen bonding; secondary amines have one N–H; tertiary amines lack N–H hydrogens so have no intermolecular H-bonding between their molecules.',
} as const

// ---------------------------------------------------------------------------------------------
// Section 9.6(1) & Table 9.3: Basic Character, pKb Values & Phase Orders (NCERT pp. 266–269)
// ---------------------------------------------------------------------------------------------

export interface PkbEntry {
  name: string
  unicode: string
  ce: string
  smiles: string
  amineClass: AmineClass | 'ammonia'
  group: 'methyl' | 'ethyl' | 'aromatic' | 'aralkyl' | 'ammonia'
  pKb: number
  /** Exact decimal string as printed by NCERT (e.g. "3.00", "4.70", "9.30"). */
  printed: string
  source: 'Table 9.3' | 'Section 9.6(1) text'
}

/** Ammonia benchmark pKb explicitly stated in Section 9.6(1) running text above Table 9.3 (p. 267). */
export const NCERT_AMMONIA_PKB: PkbEntry = {
  name: 'Ammonia',
  unicode: 'NH₃',
  ce: 'NH3',
  smiles: 'N',
  amineClass: 'ammonia',
  group: 'ammonia',
  pKb: 4.75,
  printed: '4.75',
  source: 'Section 9.6(1) text',
} as const

/**
 * Table 9.3: pKb Values of Amines in Aqueous Phase (NCERT p. 267, verified directly from p-09.png).
 * All 10 printed rows in exact NCERT order.
 */
export const NCERT_TABLE_9_3: readonly PkbEntry[] = [
  { name: 'Methanamine', unicode: 'CH₃NH₂', ce: 'CH3NH2', smiles: 'CN', amineClass: '1°', group: 'methyl', pKb: 3.38, printed: '3.38', source: 'Table 9.3' },
  { name: 'N-Methylmethanamine', unicode: '(CH₃)₂NH', ce: '(CH3)2NH', smiles: 'CNC', amineClass: '2°', group: 'methyl', pKb: 3.27, printed: '3.27', source: 'Table 9.3' },
  { name: 'N,N-Dimethylmethanamine', unicode: '(CH₃)₃N', ce: '(CH3)3N', smiles: 'CN(C)C', amineClass: '3°', group: 'methyl', pKb: 4.22, printed: '4.22', source: 'Table 9.3' },
  { name: 'Ethanamine', unicode: 'C₂H₅NH₂', ce: 'C2H5NH2', smiles: 'CCN', amineClass: '1°', group: 'ethyl', pKb: 3.29, printed: '3.29', source: 'Table 9.3' },
  { name: 'N-Ethylethanamine', unicode: '(C₂H₅)₂NH', ce: '(C2H5)2NH', smiles: 'CCNCC', amineClass: '2°', group: 'ethyl', pKb: 3.0, printed: '3.00', source: 'Table 9.3' },
  { name: 'N,N-Diethylethanamine', unicode: '(C₂H₅)₃N', ce: '(C2H5)3N', smiles: 'CCN(CC)CC', amineClass: '3°', group: 'ethyl', pKb: 3.25, printed: '3.25', source: 'Table 9.3' },
  { name: 'Benzenamine', unicode: 'C₆H₅NH₂', ce: 'C6H5NH2', smiles: 'NC1=CC=CC=C1', amineClass: '1°', group: 'aromatic', pKb: 9.38, printed: '9.38', source: 'Table 9.3' },
  { name: 'Phenylmethanamine', unicode: 'C₆H₅CH₂NH₂', ce: 'C6H5CH2NH2', smiles: 'NCC1=CC=CC=C1', amineClass: '1°', group: 'aralkyl', pKb: 4.7, printed: '4.70', source: 'Table 9.3' },
  { name: 'N-Methylaniline', unicode: 'C₆H₅NHCH₃', ce: 'C6H5NHCH3', smiles: 'CNC1=CC=CC=C1', amineClass: '2°', group: 'aromatic', pKb: 9.3, printed: '9.30', source: 'Table 9.3' },
  { name: 'N,N-Dimethylaniline', unicode: 'C₆H₅N(CH₃)₂', ce: 'C6H5N(CH3)2', smiles: 'CN(C)C1=CC=CC=C1', amineClass: '3°', group: 'aromatic', pKb: 8.92, printed: '8.92', source: 'Table 9.3' },
] as const

/** Combined aqueous pKb dataset: all 10 rows of Table 9.3 plus ammonia (4.75 from p. 267 prose). */
export const NCERT_UNIT9_PKB_WITH_AMMONIA: readonly PkbEntry[] = [
  ...NCERT_TABLE_9_3,
  NCERT_AMMONIA_PKB,
] as const

/** Gas-phase vs aqueous-phase basicity trends and structural explanations (Sections 9.6(1)(a)–(b), pp. 267–269). */
export const NCERT_9_6_BASICITY_ORDERS = {
  aliphaticPkbRange: [3, 4.22] as const,
  equilibrium: {
    reactionUnicode: 'R–NH₂ + H₂O ⇌ R–NH₃⁺ + OH⁻',
    reactionCe: 'R-NH2 + H2O <=> R-NH3+ + OH-',
    kbFormula: 'Kb = [R–NH₃⁺][OH⁻] / [R–NH₂]',
    pkbDefinition: 'pKb = −log Kb (smaller pKb or larger Kb means stronger base)',
  },
  saltFormationAndSeparation: {
    saltFormationUnicode: 'R–NH₂ + HX ⇌ R–NH₃⁺X⁻; C₆H₅NH₂ + HCl ⇌ C₆H₅NH₃⁺Cl⁻ (anilinium chloride)',
    regenerationWithBaseUnicode: 'R–NH₃⁺X⁻ + OH⁻ → R–NH₂ + H₂O + X⁻',
    separationBasis: 'Amine salts are soluble in water and insoluble in organic solvents like ether, separating amines from non-basic water-insoluble organic compounds.',
  },
  gasPhase: {
    generalOrder: '3° > 2° > 1° > NH₃',
    methylSeries: '(CH₃)₃N > (CH₃)₂NH > CH₃NH₂ > NH₃',
    ethylSeries: '(C₂H₅)₃N > (C₂H₅)₂NH > C₂H₅NH₂ > NH₃',
    controllingFactor: '+I (electron-releasing) effect of alkyl groups stabilises the ammonium cation by dispersing positive charge and raises N electron density.',
  },
  aqueousPhase: {
    cationSolvationOrder: '1° (RNH₃⁺, 3 H-bonds) > 2° (R₂NH₂⁺, 2 H-bonds) > 3° (R₃NH⁺, 1 H-bond)',
    solvationPredictedOrder: '1° > 2° > 3°',
    methylSeries: '(CH₃)₂NH > CH₃NH₂ > (CH₃)₃N > NH₃',
    methylClassOrder: '2° > 1° > 3° > NH₃',
    ethylSeries: '(C₂H₅)₂NH > (C₂H₅)₃N > C₂H₅NH₂ > NH₃',
    ethylClassOrder: '2° > 3° > 1° > NH₃',
    controllingFactors:
      'Interplay of +I inductive effect, hydration (H-bonding solvation of the substituted ammonium ion) and steric hindrance to H-bonding (minimal for –CH₃, significant for –C₂H₅ and larger alkyl groups).',
  },
  arylaminesVsAmmonia: {
    anilineResonanceStructures: 5,
    aniliniumResonanceStructures: 2,
    comparisonOrder: 'Aliphatic amines > NH₃ > Arylamines',
    phenylmethanamineNote: 'Phenylmethanamine (pKb 4.70) is nearly as basic as NH₃ (4.75) and far stronger than aniline (9.38) because the CH₂ spacer prevents N lone-pair conjugation with the ring.',
    substituentEffects: {
      electronReleasingIncrease: ['–OCH₃', '–CH₃'],
      electronWithdrawingDecrease: ['–NO₂', '–SO₃H', '–COOH', '–X'],
    },
  },
} as const

// ---------------------------------------------------------------------------------------------
// Section 9.6(2)–(7): Chemical Reactions of Amines & Aniline EAS (NCERT pp. 270–273)
// ---------------------------------------------------------------------------------------------

export interface AmineReactionRecord {
  id: string
  subsection: '9.6.2' | '9.6.3' | '9.6.4' | '9.6.5' | '9.6.6'
  title: string
  substrate: string
  reagents: string
  temperatureK: number | [number, number] | null
  conditions: string
  products: string
  byProducts?: string
  diagnosticNote: string
}

/** Section 9.6(2)–(6): Alkylation, Acylation, Carbylamine, Nitrous Acid and Hinsberg reactions (pp. 270–272). */
export const NCERT_9_6_REACTIONS: readonly AmineReactionRecord[] = [
  {
    id: 'alkylation',
    subsection: '9.6.2',
    title: 'Alkylation with alkyl halides',
    substrate: '1°, 2° or 3° amine',
    reagents: 'Alkyl halide (R–X)',
    temperatureK: null,
    conditions: 'Nucleophilic substitution (as in Section 9.4 ammonolysis)',
    products: 'Higher substituted amine up to quaternary ammonium salt (R₄N⁺X⁻)',
    diagnosticNote: 'Successive N-alkylation occurs via the unshared electron pair on nitrogen.',
  },
  {
    id: 'acylation-acid-chloride-anhydride',
    subsection: '9.6.3',
    title: 'Acylation of 1° and 2° amines',
    substrate: 'Aliphatic or aromatic 1° (–NH₂) or 2° (>N–H) amine',
    reagents: 'CH₃COCl (ethanoyl chloride) or (CH₃CO)₂O (ethanoic anhydride) or ester, + Pyridine',
    temperatureK: null,
    conditions: 'Base stronger than the amine (e.g. pyridine) removes HCl and shifts equilibrium right',
    products: 'Substituted amide (e.g. C₂H₅NHCOCH₃, (C₂H₅)₂NCOCH₃, or acetanilide C₆H₅NHCOCH₃)',
    byProducts: 'HCl (with acid chloride) or CH₃COOH (with anhydride)',
    diagnosticNote: 'Tertiary amines have no N–H bond and do not undergo acylation; carboxylic acids form salts with amines at room temperature.',
  },
  {
    id: 'benzoylation',
    subsection: '9.6.3',
    title: 'Benzoylation',
    substrate: '1° or 2° amine (e.g. CH₃NH₂)',
    reagents: 'Benzoyl chloride (C₆H₅COCl)',
    temperatureK: null,
    conditions: 'CH₃NH₂ + C₆H₅COCl → CH₃NHCOC₆H₅ + HCl',
    products: 'Benzamide derivative (e.g. N-Methylbenzamide)',
    byProducts: 'HCl',
    diagnosticNote: 'Replacement of N–H hydrogen by the benzoyl group (C₆H₅CO–).',
  },
  {
    id: 'carbylamine-test',
    subsection: '9.6.4',
    title: 'Carbylamine reaction (isocyanide test)',
    substrate: 'Aliphatic or aromatic 1° amine (R–NH₂ or Ar–NH₂) only',
    reagents: 'CHCl₃ + 3 KOH (ethanolic)',
    temperatureK: null,
    conditions: 'Heating with chloroform and ethanolic KOH: R–NH₂ + CHCl₃ + 3 KOH → R–NC + 3 KCl + 3 H₂O',
    products: 'Isocyanide / carbylamine (R–NC, foul-smelling)',
    byProducts: '3 KCl + 3 H₂O',
    diagnosticNote: 'Diagnostic test for primary (1°) amines; 2° and 3° amines do not give this reaction.',
  },
  {
    id: 'nitrous-acid-aliphatic',
    subsection: '9.6.5',
    title: 'Reaction of 1° aliphatic amines with nitrous acid',
    substrate: 'Primary aliphatic amine (R–NH₂)',
    reagents: 'HNO₂ (generated in situ from NaNO₂ + HCl), H₂O',
    temperatureK: null,
    conditions: 'R–NH₂ + HNO₂ (NaNO₂ + HCl) → [R–N₂⁺Cl⁻] → ROH + N₂↑ + HCl',
    products: 'Alcohol (R–OH) + quantitative N₂ gas',
    byProducts: 'HCl',
    diagnosticNote: 'Alkyldiazonium salt is highly unstable; quantitative evolution of N₂ is used to estimate amino acids and proteins.',
  },
  {
    id: 'nitrous-acid-aromatic',
    subsection: '9.6.5',
    title: 'Reaction of 1° aromatic amines with nitrous acid (diazotisation)',
    substrate: 'Primary aromatic amine (e.g. C₆H₅NH₂)',
    reagents: 'NaNO₂ + 2 HCl',
    temperatureK: [273, 278],
    conditions: 'Low temperature (273–278 K)',
    products: 'Arenediazonium salt (e.g. benzenediazonium chloride, C₆H₅N₂⁺Cl⁻)',
    byProducts: 'NaCl + 2 H₂O',
    diagnosticNote: '2° and 3° amines react with nitrous acid in a different manner without forming diazonium salts.',
  },
] as const

export interface HinsbergOutcome {
  amineClass: AmineClass
  exampleUnicode: string
  exampleCe: string
  reagent: string
  reactsWithHinsberg: boolean
  productName: string | null
  productFormulaUnicode: string | null
  hasAcidicNH: boolean
  alkaliSolubility: 'Soluble in alkali' | 'Insoluble in alkali' | 'No reaction with reagent'
  explanation: string
}

/**
 * Section 9.6(6) (pp. 271–272): Hinsberg test using benzenesulphonyl chloride (C₆H₅SO₂Cl).
 * Note: modern laboratories often replace C₆H₅SO₂Cl with p-toluenesulphonyl chloride.
 */
export const NCERT_9_6_HINSBERG_TEST: readonly HinsbergOutcome[] = [
  {
    amineClass: '1°',
    exampleUnicode: 'C₂H₅NH₂',
    exampleCe: 'C2H5NH2',
    reagent: 'C₆H₅SO₂Cl (Benzenesulphonyl chloride)',
    reactsWithHinsberg: true,
    productName: 'N-Ethylbenzenesulphonamide',
    productFormulaUnicode: 'C₆H₅SO₂NHC₂H₅',
    hasAcidicNH: true,
    alkaliSolubility: 'Soluble in alkali',
    explanation: 'The remaining N–H hydrogen is strongly acidic due to the electron-withdrawing –SO₂– group, so the sulphonamide dissolves in aqueous alkali.',
  },
  {
    amineClass: '2°',
    exampleUnicode: '(C₂H₅)₂NH',
    exampleCe: '(C2H5)2NH',
    reagent: 'C₆H₅SO₂Cl (Benzenesulphonyl chloride)',
    reactsWithHinsberg: true,
    productName: 'N,N-Diethylbenzenesulphonamide',
    productFormulaUnicode: 'C₆H₅SO₂N(C₂H₅)₂',
    hasAcidicNH: false,
    alkaliSolubility: 'Insoluble in alkali',
    explanation: 'No hydrogen remains on nitrogen, so the disubstituted sulphonamide is non-acidic and insoluble in alkali.',
  },
  {
    amineClass: '3°',
    exampleUnicode: 'R₃N',
    exampleCe: 'R3N',
    reagent: 'C₆H₅SO₂Cl (Benzenesulphonyl chloride)',
    reactsWithHinsberg: false,
    productName: null,
    productFormulaUnicode: null,
    hasAcidicNH: false,
    alkaliSolubility: 'No reaction with reagent',
    explanation: 'Lacks an N–H hydrogen atom, so tertiary amines do not react with benzenesulphonyl chloride.',
  },
] as const

export const NCERT_9_6_HINSBERG_MODERN_REAGENT = 'p-Toluenesulphonyl chloride' as const

export interface AnilineNitrationIsomer {
  isomer: 'para' | 'meta' | 'ortho'
  name: string
  unicode: string
  ce: string
  smiles: string
  percent: number
}

/** Section 9.6(7)(b) (p. 273, verified from p-15.png): Exact isomer distribution for direct nitration of aniline at 288 K. */
export const NCERT_9_6_ANILINE_NITRATION_ISOMERS: readonly AnilineNitrationIsomer[] = [
  { isomer: 'para', name: 'p-Nitroaniline', unicode: 'p-O₂NC₆H₄NH₂', ce: 'p-O2NC6H4NH2', smiles: 'NC1=CC=C(C=C1)[N+](=O)[O-]', percent: 51 },
  { isomer: 'meta', name: 'm-Nitroaniline', unicode: 'm-O₂NC₆H₄NH₂', ce: 'm-O2NC6H4NH2', smiles: 'NC1=CC=CC(=C1)[N+](=O)[O-]', percent: 47 },
  { isomer: 'ortho', name: 'o-Nitroaniline', unicode: 'o-O₂NC₆H₄NH₂', ce: 'o-O2NC6H4NH2', smiles: 'NC1=C(C=CC=C1)[N+](=O)[O-]', percent: 2 },
] as const

export interface AnilineEasRecord {
  id: string
  reactionType: 'bromination' | 'nitration' | 'sulphonation' | 'friedel-crafts'
  title: string
  substrate: string
  reagents: string
  temperatureK: number | [number, number] | null
  conditions: string
  products: string
  /** Kekulé SMILES of major organic product where representable within molecule-parse.ts valence rules. */
  majorProductSmiles: string | null
  byProducts?: string
  note: string
}

/** Section 9.6(7) (pp. 272–273, verified from p-14.png and p-15.png): Electrophilic substitution of aniline. */
export const NCERT_9_6_ANILINE_EAS: readonly AnilineEasRecord[] = [
  {
    id: 'aniline-direct-bromination',
    reactionType: 'bromination',
    title: 'Direct bromination of aniline',
    substrate: 'Aniline (C₆H₅NH₂)',
    reagents: '3 Br₂ / H₂O (bromine water)',
    temperatureK: null,
    conditions: 'Room temperature, aqueous bromine water',
    products: '2,4,6-Tribromoaniline (white precipitate)',
    majorProductSmiles: 'NC1=C(Br)C=C(Br)C=C1Br',
    byProducts: '3 HBr',
    note: 'Powerful ortho/para activation by –NH₂ causes rapid trisubstitution.',
  },
  {
    id: 'aniline-protected-bromination',
    reactionType: 'bromination',
    title: 'Controlled monobromination via acetylation protection',
    substrate: 'Aniline (C₆H₅NH₂)',
    reagents: '(i) (CH₃CO)₂O / Pyridine  (ii) Br₂ / CH₃COOH  (iii) OH⁻ or H⁺',
    temperatureK: null,
    conditions: 'Protect as acetanilide (N-phenylethanamide), brominate in acetic acid, then hydrolyse',
    products: '4-Bromoaniline (p-Bromoaniline) via 4-bromoacetanilide (major)',
    majorProductSmiles: 'NC1=CC=C(Br)C=C1',
    note: 'Lone-pair delocalisation onto carbonyl oxygen in –NHCOCH₃ reduces ring activation compared to –NH₂.',
  },
  {
    id: 'aniline-direct-nitration',
    reactionType: 'nitration',
    title: 'Direct nitration of aniline',
    substrate: 'Aniline (C₆H₅NH₂)',
    reagents: 'HNO₃, H₂SO₄',
    temperatureK: 288,
    conditions: 'Conc. HNO₃ + conc. H₂SO₄ at 288 K',
    products: 'p-Nitroaniline (51%) + m-Nitroaniline (47%) + o-Nitroaniline (2%), plus tarry oxidation products',
    majorProductSmiles: 'NC1=CC=C(C=C1)[N+](=O)[O-]',
    note: 'Strongly acidic medium protonates aniline to meta-directing anilinium ion (C₆H₅NH₃⁺), producing 47% meta isomer.',
  },
  {
    id: 'aniline-protected-nitration',
    reactionType: 'nitration',
    title: 'Controlled nitration via acetylation protection',
    substrate: 'Aniline (C₆H₅NH₂)',
    reagents: '(i) (CH₃CO)₂O / Pyridine  (ii) HNO₃, H₂SO₄ (288 K)  (iii) OH⁻ or H⁺',
    temperatureK: 288,
    conditions: 'Protect as acetanilide, nitrate at 288 K to p-nitroacetanilide, then hydrolyse',
    products: 'p-Nitroaniline (major product)',
    majorProductSmiles: 'NC1=CC=C(C=C1)[N+](=O)[O-]',
    note: 'Acetylation prevents protonation to anilinium ion and yields the para derivative cleanly.',
  },
  {
    id: 'aniline-sulphonation',
    reactionType: 'sulphonation',
    title: 'Sulphonation of aniline',
    substrate: 'Aniline (C₆H₅NH₂)',
    reagents: 'Conc. H₂SO₄',
    temperatureK: [453, 473],
    conditions: 'Conc. H₂SO₄ forms anilinium hydrogensulphate (C₆H₅NH₃⁺HSO₄⁻), then heat at 453–473 K',
    products: 'p-Aminobenzenesulphonic acid (Sulphanilic acid), existing in equilibrium with its zwitterion (⁺H₃N–C₆H₄–SO₃⁻)',
    majorProductSmiles: null,
    note: 'Dipolar zwitterion structure arises from internal proton transfer from –SO₃H to –NH₂.',
  },
  {
    id: 'aniline-friedel-crafts-failure',
    reactionType: 'friedel-crafts',
    title: 'Friedel–Crafts alkylation and acetylation (no reaction)',
    substrate: 'Aniline (C₆H₅NH₂)',
    reagents: 'Alkyl/acyl halide + anhydrous AlCl₃',
    temperatureK: null,
    conditions: 'Attempted Friedel–Crafts reaction with Lewis acid catalyst AlCl₃',
    products: 'No Friedel–Crafts substitution product',
    majorProductSmiles: null,
    note: 'Aniline forms a salt with Lewis acid AlCl₃; nitrogen acquires positive charge and becomes a strong deactivating group.',
  },
] as const

// ---------------------------------------------------------------------------------------------
// Sections 9.7–9.10: Diazonium Salts — Stability, Preparation & Reactions (NCERT pp. 274–277)
// ---------------------------------------------------------------------------------------------

export const NCERT_9_7_TO_9_8_DIAZONIUM = {
  generalFormula: {
    unicode: 'Ar–N₂⁺X⁻ (NCERT prints R N₂⁺ X⁻ where R is an aryl group)',
    ce: 'Ar-N2+ X-',
    anions: ['Cl⁻', 'Br⁻', 'HSO₄⁻', 'BF₄⁻'] as const,
    namedExamples: [
      { name: 'Benzenediazonium chloride', unicode: 'C₆H₅N₂⁺Cl⁻', ce: 'C6H5N2+Cl-', cationSmiles: 'C1=CC=CC=C1[N+]#N' },
      { name: 'Benzenediazonium hydrogensulphate', unicode: 'C₆H₅N₂⁺HSO₄⁻', ce: 'C6H5N2+HSO4-', cationSmiles: 'C1=CC=CC=C1[N+]#N' },
      { name: 'Benzenediazonium fluoroborate', unicode: 'C₆H₅N₂⁺BF₄⁻', ce: 'C6H5N2+BF4-', cationSmiles: 'C1=CC=CC=C1[N+]#N' },
    ] as const,
  },
  stability: {
    aliphaticVsAromatic:
      'Primary aliphatic amines form highly unstable alkyldiazonium salts; primary aromatic amines form arenediazonium salts that are stable for a short time in solution at 273–278 K.',
    arenediazoniumResonanceStructures: 4,
    temperatureRangeK: [273, 278] as const,
    reason: 'Dispersal of positive charge over the ortho and para carbons of the benzene ring by resonance.',
  },
  preparationDiazotisation: {
    section: '9.7' as const,
    name: 'Diazotisation',
    equationUnicode: 'C₆H₅NH₂ + NaNO₂ + 2 HCl → C₆H₅N₂⁺Cl⁻ + NaCl + 2 H₂O',
    equationCe: 'C6H5NH2 + NaNO2 + 2HCl ->[273-278 K] C6H5N2+Cl- + NaCl + 2H2O',
    reagents: 'NaNO₂ + 2 HCl (generates HNO₂ in situ)',
    temperatureK: [273, 278] as const,
    handlingNote: 'Not generally stored; used immediately after preparation.',
  },
  physicalProperties: [
    {
      salt: 'Benzenediazonium chloride (C₆H₅N₂⁺Cl⁻)',
      appearance: 'Colourless crystalline solid',
      waterSolubility: 'Readily soluble in water',
      stability: 'Stable in cold solution (273–278 K); reacts with water when warmed; decomposes easily in the dry state',
    },
    {
      salt: 'Benzenediazonium fluoroborate (C₆H₅N₂⁺BF₄⁻)',
      appearance: 'Precipitate',
      waterSolubility: 'Water insoluble',
      stability: 'Stable at room temperature',
    },
  ] as const,
} as const

export interface DiazoniumReactionRecord {
  id: string
  category: 'A-displacement-of-N2' | 'B-retention-coupling'
  namedReaction: string | null
  title: string
  substrate: string
  reagents: string
  catalyst: string | null
  temperatureK: number | null
  heatingRequired: boolean
  medium: string | null
  conditions: string
  majorProduct: string
  productSmiles: string
  byProducts: string
  dyeColour?: string
  note?: string
}

/**
 * Section 9.9 (pp. 275–276, verified from p-17.png and p-18.png): All displacement and azo
 * coupling reactions of arenediazonium salts.
 */
export const NCERT_9_9_DIAZONIUM_REACTIONS: readonly DiazoniumReactionRecord[] = [
  {
    id: 'sandmeyer-cl',
    category: 'A-displacement-of-N2',
    namedReaction: 'Sandmeyer reaction',
    title: 'Replacement by Cl⁻ (Sandmeyer)',
    substrate: 'ArN₂⁺X⁻',
    reagents: 'Cu₂Cl₂ / HCl',
    catalyst: 'Cu(I) (Cu₂Cl₂)',
    temperatureK: null,
    heatingRequired: false,
    medium: 'HCl',
    conditions: 'Cu₂Cl₂ / HCl',
    majorProduct: 'Aryl chloride (ArCl)',
    productSmiles: 'ClC1=CC=CC=C1',
    byProducts: 'N₂',
    note: 'Better yield than Gattermann reaction.',
  },
  {
    id: 'sandmeyer-br',
    category: 'A-displacement-of-N2',
    namedReaction: 'Sandmeyer reaction',
    title: 'Replacement by Br⁻ (Sandmeyer)',
    substrate: 'ArN₂⁺X⁻',
    reagents: 'Cu₂Br₂ / HBr',
    catalyst: 'Cu(I) (Cu₂Br₂)',
    temperatureK: null,
    heatingRequired: false,
    medium: 'HBr',
    conditions: 'Cu₂Br₂ / HBr',
    majorProduct: 'Aryl bromide (ArBr)',
    productSmiles: 'BrC1=CC=CC=C1',
    byProducts: 'N₂',
    note: 'Better yield than Gattermann reaction.',
  },
  {
    id: 'sandmeyer-cn',
    category: 'A-displacement-of-N2',
    namedReaction: 'Sandmeyer reaction',
    title: 'Replacement by CN⁻ (Sandmeyer)',
    substrate: 'ArN₂⁺X⁻',
    reagents: 'CuCN / KCN',
    catalyst: 'Cu(I) (CuCN)',
    temperatureK: null,
    heatingRequired: false,
    medium: null,
    conditions: 'CuCN / KCN',
    majorProduct: 'Aryl cyanide / benzonitrile (ArCN)',
    productSmiles: 'N#CC1=CC=CC=C1',
    byProducts: 'N₂',
    note: 'Introduces –CN into aromatic ring where nucleophilic substitution of chlorobenzene fails.',
  },
  {
    id: 'gattermann-cl',
    category: 'A-displacement-of-N2',
    namedReaction: 'Gattermann reaction',
    title: 'Replacement by Cl⁻ (Gattermann)',
    substrate: 'ArN₂⁺X⁻',
    reagents: 'Cu / HCl',
    catalyst: 'Cu powder',
    temperatureK: null,
    heatingRequired: false,
    medium: 'HCl',
    conditions: 'Copper powder + HCl',
    majorProduct: 'Aryl chloride (ArCl)',
    productSmiles: 'ClC1=CC=CC=C1',
    byProducts: 'N₂ + CuX',
    note: 'Lower yield than Sandmeyer reaction.',
  },
  {
    id: 'gattermann-br',
    category: 'A-displacement-of-N2',
    namedReaction: 'Gattermann reaction',
    title: 'Replacement by Br⁻ (Gattermann)',
    substrate: 'ArN₂⁺X⁻',
    reagents: 'Cu / HBr',
    catalyst: 'Cu powder',
    temperatureK: null,
    heatingRequired: false,
    medium: 'HBr',
    conditions: 'Copper powder + HBr',
    majorProduct: 'Aryl bromide (ArBr)',
    productSmiles: 'BrC1=CC=CC=C1',
    byProducts: 'N₂ + CuX',
    note: 'Lower yield than Sandmeyer reaction.',
  },
  {
    id: 'replacement-iodide',
    category: 'A-displacement-of-N2',
    namedReaction: null,
    title: 'Replacement by I⁻',
    substrate: 'ArN₂⁺Cl⁻',
    reagents: 'KI',
    catalyst: null,
    temperatureK: null,
    heatingRequired: false,
    medium: 'Aqueous',
    conditions: 'ArN₂⁺Cl⁻ + KI',
    majorProduct: 'Iodobenzene / aryl iodide (ArI)',
    productSmiles: 'IC1=CC=CC=C1',
    byProducts: 'KCl + N₂',
  },
  {
    id: 'replacement-fluoride',
    category: 'A-displacement-of-N2',
    namedReaction: null,
    title: 'Replacement by F⁻ (via fluoroborate)',
    substrate: 'ArN₂⁺Cl⁻',
    reagents: '(i) HBF₄  (ii) heat (Δ)',
    catalyst: null,
    temperatureK: null,
    heatingRequired: true,
    medium: null,
    conditions: 'HBF₄ precipitates ArN₂⁺BF₄⁻, which decomposes on heating (Δ)',
    majorProduct: 'Aryl fluoride (ArF)',
    productSmiles: 'FC1=CC=CC=C1',
    byProducts: 'BF₃ + N₂',
  },
  {
    id: 'replacement-h-hypophosphorous',
    category: 'A-displacement-of-N2',
    namedReaction: null,
    title: 'Replacement by H using hypophosphorous acid',
    substrate: 'ArN₂⁺Cl⁻',
    reagents: 'H₃PO₂ + H₂O',
    catalyst: null,
    temperatureK: null,
    heatingRequired: false,
    medium: 'Aqueous',
    conditions: 'Hypophosphorous acid (phosphinic acid) + H₂O',
    majorProduct: 'Arene (ArH)',
    productSmiles: 'C1=CC=CC=C1',
    byProducts: 'N₂ + H₃PO₃ (phosphorous acid) + HCl',
  },
  {
    id: 'replacement-h-ethanol',
    category: 'A-displacement-of-N2',
    namedReaction: null,
    title: 'Replacement by H using ethanol',
    substrate: 'ArN₂⁺Cl⁻',
    reagents: 'CH₃CH₂OH',
    catalyst: null,
    temperatureK: null,
    heatingRequired: false,
    medium: 'Ethanol',
    conditions: 'Ethanol reduces diazonium salt and is oxidised to ethanal',
    majorProduct: 'Arene (ArH)',
    productSmiles: 'C1=CC=CC=C1',
    byProducts: 'N₂ + CH₃CHO (ethanal) + HCl',
  },
  {
    id: 'replacement-oh-hydrolysis',
    category: 'A-displacement-of-N2',
    namedReaction: null,
    title: 'Replacement by –OH (hydrolysis)',
    substrate: 'ArN₂⁺Cl⁻',
    reagents: 'H₂O',
    catalyst: null,
    temperatureK: 283,
    heatingRequired: true,
    medium: 'Aqueous',
    conditions: 'Allow diazonium salt solution to warm up to 283 K',
    majorProduct: 'Phenol (ArOH)',
    productSmiles: 'OC1=CC=CC=C1',
    byProducts: 'N₂ + HCl',
  },
  {
    id: 'replacement-no2',
    category: 'A-displacement-of-N2',
    namedReaction: null,
    title: 'Replacement by –NO₂ group',
    substrate: 'C₆H₅N₂⁺Cl⁻',
    reagents: '(i) HBF₄ (fluoroboric acid)  (ii) NaNO₂ (aq)',
    catalyst: 'Cu',
    temperatureK: null,
    heatingRequired: true,
    medium: 'Aqueous',
    conditions: 'Precipitate C₆H₅N₂⁺BF₄⁻ with HBF₄, then heat (Δ) with aqueous NaNO₂ in presence of Cu',
    majorProduct: 'Nitrobenzene (C₆H₅NO₂)',
    productSmiles: 'O=[N+]([O-])C1=CC=CC=C1',
    byProducts: 'N₂ + NaBF₄',
  },
  {
    id: 'azo-coupling-phenol',
    category: 'B-retention-coupling',
    namedReaction: 'Coupling reaction',
    title: 'Azo coupling with phenol',
    substrate: 'C₆H₅N₂⁺Cl⁻ + Phenol (C₆H₅OH)',
    reagents: 'Phenol, OH⁻',
    catalyst: null,
    temperatureK: null,
    heatingRequired: false,
    medium: 'Basic (OH⁻)',
    conditions: 'Coupling at para position of phenol in basic medium (OH⁻)',
    majorProduct: 'p-Hydroxyazobenzene',
    productSmiles: 'OC1=CC=C(C=C1)N=NC2=CC=CC=C2',
    byProducts: 'Cl⁻ + H₂O',
    dyeColour: 'Orange dye',
    note: 'Electrophilic aromatic substitution retaining the –N=N– azo linkage.',
  },
  {
    id: 'azo-coupling-aniline',
    category: 'B-retention-coupling',
    namedReaction: 'Coupling reaction',
    title: 'Azo coupling with aniline',
    substrate: 'C₆H₅N₂⁺Cl⁻ + Aniline (C₆H₅NH₂)',
    reagents: 'Aniline, H⁺',
    catalyst: null,
    temperatureK: null,
    heatingRequired: false,
    medium: 'Acidic (H⁺)',
    conditions: 'Coupling at para position of aniline in acidic medium (H⁺)',
    majorProduct: 'p-Aminoazobenzene',
    productSmiles: 'NC1=CC=C(C=C1)N=NC2=CC=CC=C2',
    byProducts: 'Cl⁻ + H₂O',
    dyeColour: 'Yellow dye',
    note: 'Electrophilic aromatic substitution retaining the –N=N– azo linkage.',
  },
] as const

/** Section 9.10 (pp. 276–277): Synthetic scope of arenediazonium salts. */
export const NCERT_9_10_DIAZONIUM_SYNTHESIS_IMPORTANCE = {
  introducedGroups: ['–F', '–Cl', '–Br', '–I', '–CN', '–OH', '–NO₂'] as const,
  keyAdvantages: [
    'Aryl fluorides and aryl iodides cannot be prepared by direct halogenation of benzene.',
    'The –CN group cannot be introduced by nucleophilic substitution of –Cl in chlorobenzene, whereas cyanobenzene forms readily from benzenediazonium salt.',
    'Enables indirect synthesis of meta- and polysubstituted benzene derivatives inaccessible by direct electrophilic substitution.',
  ] as const,
} as const

// ---------------------------------------------------------------------------------------------
// Editorial notes & NCERT Unit 9 typesetting/text-layer traps
// ---------------------------------------------------------------------------------------------

export const NCERT_UNIT9_NOTES = [
  {
    id: 'table-9-2-row-4-isopentane',
    note: 'Table 9.2 (p. 266, verified from p-08.png) prints C₂H₅CH(CH₃)₂ (2-methylbutane, molar mass 72, b.p. 300.8 K) for the C₅H₁₂ alkane benchmark, not n-pentane.',
  },
  {
    id: 'ammonia-pkb-in-prose',
    note: 'Ammonia (pKb 4.75) is printed in Section 9.6(1) running text above Table 9.3 (p. 267) rather than inside Table 9.3 itself.',
  },
  {
    id: 'gattermann-spelling',
    note: 'Section 9.9(A)(1) (p. 275) prints "Gatterman reaction" once above the equation and "Gattermann reaction" two lines below it; standard spelling "Gattermann reaction" is used here.',
  },
  {
    id: 'nomenclature-and-heading-typos',
    note: 'NCERT prints "ethane-1, 2-diamine" and "N, N-diethylethanamine" with stray spaces after commas (pp. 260–261) and "Diazoniun" in the 9.7 margin heading (p. 274); clean spellings are stored here.',
  },
  {
    id: 'hinsberg-product-name',
    note: 'Section 9.6(6)(a) text prints "N-ethylbenzenesulphonyl amide" while the equation caption prints "N-Ethylbenzenesulphonamide"; the latter standard name is stored here.',
  },
  {
    id: 'diazonium-general-formula-letter',
    note: 'Section II (p. 274) writes general formula "R N₂⁺ X⁻ where R stands for an aryl group"; Ar–N₂⁺X⁻ is shown alongside NCERT\'s notation for clarity.',
  },
  {
    id: 'smiles-sulphonyl-limit',
    note: 'molecule-parse.ts sets sulphur neutral valence to 2, so hexavalent –SO₂– and –SO₃H groups (Hinsberg sulphonamides and sulphanilic acid) cannot be parsed as SMILES and omit SMILES fields here.',
  },
] as const
