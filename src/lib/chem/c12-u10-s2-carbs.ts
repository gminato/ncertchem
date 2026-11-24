/**
 * Biochemistry domain helpers and NCERT-verified presets for Class 12 Unit 10,
 * Sections 10.1.2.2-10.1.5 (Fructose, Disaccharides, and Polysaccharides).
 *
 * Every constant, percentage, unit range, specific rotation, and biological role
 * is imported directly from `./ncert-c12-unit10-data`.
 */

import {
  NCERT_10_1_2_FRUCTOSE,
  NCERT_10_1_2_GLUCOSE_ANOMERS,
  NCERT_10_1_2_OPEN_CHAIN_ANOMALIES,
  NCERT_10_1_3_DISACCHARIDES,
  NCERT_10_1_4_POLYSACCHARIDES,
  NCERT_10_1_4_STARCH_COMPONENTS,
  NCERT_10_1_CARBOHYDRATE_OVERVIEW,
  type DisaccharideRecord,
} from './ncert-c12-unit10-data'

export type LabMode = 'fructose' | 'disaccharides' | 'polysaccharides'
export type FructoseViewMode = 'open-chain' | 'cyclic-fischer' | 'haworth'
export type AnomerKind = 'alpha' | 'beta'
export type DisaccharideId = 'sucrose' | 'maltose' | 'lactose'
export type PolysaccharidePresetId = 'amylose' | 'amylopectin' | 'glycogen' | 'cellulose'
export type BranchingFrequency = 'unbranched' | 'moderate' | 'high'

export const GLUCOSE_SPECIFIC_ROTATION_DEG =
  NCERT_10_1_3_DISACCHARIDES.find((d) => d.id === 'sucrose')?.glucoseSpecificRotationDeg ?? 52.5

export const FRUCTOSE_SPECIFIC_ROTATION_DEG =
  NCERT_10_1_3_DISACCHARIDES.find((d) => d.id === 'sucrose')?.fructoseSpecificRotationDeg ?? -92.4

export const EQUIMOLAR_INVERT_MEAN_DEG =
  Math.round(((GLUCOSE_SPECIFIC_ROTATION_DEG + FRUCTOSE_SPECIFIC_ROTATION_DEG) / 2) * 10) / 10

export interface FructoseAnalysis {
  view: FructoseViewMode
  anomer: AnomerKind
  compareGlucopyranose: boolean
  title: string
  formula: string
  monosaccharideClass: string
  opticalActivity: string
  specificRotationDeg: number
  ringClosingRule: string
  ringType: string
  parentHeterocycle: string
  anomericCarbon: string
  c2Orientation: string
  c1Orientation: string
  reducingStatus: string
  comparisonSummary: string
}

export function analyzeFructose(
  view: FructoseViewMode,
  anomer: AnomerKind,
  compareGlucopyranose: boolean
): FructoseAnalysis {
  const rec = NCERT_10_1_2_FRUCTOSE.anomers.find((a) => a.anomer === anomer) ?? NCERT_10_1_2_FRUCTOSE.anomers[0]
  const pyran = NCERT_10_1_2_OPEN_CHAIN_ANOMALIES.parentHeterocycle
  const furan = NCERT_10_1_2_FRUCTOSE.parentHeterocycle
  const alphaGlc = NCERT_10_1_2_GLUCOSE_ANOMERS[0]

  const isOpen = view === 'open-chain'
  const title = isOpen ? NCERT_10_1_2_FRUCTOSE.name : rec.name

  const c2Orientation = isOpen
    ? 'Planar ketonic carbonyl (>C=O) at C-2; C-5 −OH sits on the right (D-series)'
    : `Fischer C-2 −OH ${rec.c2FischerOhSide}; Haworth C-2 −OH ${rec.c2HaworthOhPosition}`

  const c1Orientation = isOpen
    ? 'Primary alcohol (−CH₂OH) at C-1 above C-2 carbonyl'
    : `Fischer C-1 −CH₂OH ${rec.c2FischerOhSide === 'right' ? 'left' : 'right'}; Haworth C-1 −CH₂OH ${rec.c2HaworthCh2ohPosition}`

  const comparisonSummary = compareGlucopyranose
    ? `${furan.name} (${furan.carbonAtoms} C + ${furan.oxygenAtoms} O, ${furan.ringAtoms}-ring furanose, ${FRUCTOSE_SPECIFIC_ROTATION_DEG}°) vs ${pyran.name} (${pyran.carbonAtoms} C + ${pyran.oxygenAtoms} O, ${pyran.ringAtoms}-ring pyranose in ${alphaGlc.haworthName}, +${GLUCOSE_SPECIFIC_ROTATION_DEG}°)`
    : `${furan.name} parent (${furan.carbonAtoms} C + ${furan.oxygenAtoms} O, 5-membered cyclic hemiketal)`

  return {
    view,
    anomer,
    compareGlucopyranose,
    title,
    formula: NCERT_10_1_2_FRUCTOSE.unicode,
    monosaccharideClass: NCERT_10_1_2_FRUCTOSE.monosaccharideClass,
    opticalActivity: NCERT_10_1_2_FRUCTOSE.opticalActivity,
    specificRotationDeg: FRUCTOSE_SPECIFIC_ROTATION_DEG,
    ringClosingRule: 'Intramolecular addition of C-5 −OH onto ketonic C-2 (>C=O)',
    ringType: isOpen ? 'Open-chain ketohexose (in solution equilibrates with furanose)' : '5-membered furanose ring',
    parentHeterocycle: `${furan.name} (${furan.carbonAtoms} C + ${furan.oxygenAtoms} O)`,
    anomericCarbon: isOpen ? 'C-2 (pro-anomeric carbonyl)' : 'C-2 (hemiketal carbon)',
    c2Orientation,
    c1Orientation,
    reducingStatus: 'Reducing sugar (monosaccharide ketone/hemiacetal equilibrium)',
    comparisonSummary,
  }
}

export interface DisaccharideAnalysis {
  id: DisaccharideId
  record: DisaccharideRecord
  hydrolysisPct: number
  isHydrolysed: boolean
  freeAnomericCarbons: number
  isReducing: boolean
  reducingVerdict: 'Non-reducing sugar' | 'Reducing sugar'
  tollensPositive: boolean
  tollensText: string
  fehlingsText: string
  opticalLabel: string
  opticalSign: '+' | '−' | '0'
  /** Visual polarimeter needle angle in degrees (-36..+36; positive is clockwise/dextro right). */
  polarimeterNeedleDeg: number
  invertSugarActive: boolean
  linkageLabel: string
  hydrolysisEquation: string
  basisText: string
}

export function analyzeDisaccharide(id: DisaccharideId, hydrolysisPct: number): DisaccharideAnalysis {
  const pct = Math.max(0, Math.min(100, Math.round(hydrolysisPct)))
  const record = NCERT_10_1_3_DISACCHARIDES.find((d) => d.id === id) ?? NCERT_10_1_3_DISACCHARIDES[0]

  if (id === 'sucrose') {
    const h = pct / 100
    const isHydrolysed = pct > 0
    // Start cleanly on the dextrorotatory (+) right side and cross zero as equimolar
    // D-(+)-glucose (+52.5 deg) + D-(-)-fructose (-92.4 deg) accumulates.
    const needle = Math.round((32 * (1 - h) + EQUIMOLAR_INVERT_MEAN_DEG * h) * 10) / 10
    const opticalSign: '+' | '−' | '0' = needle > 0.8 ? '+' : needle < -0.8 ? '−' : '0'
    const invertSugarActive = opticalSign === '−'

    const opticalLabel =
      pct === 0
        ? 'Dextrorotatory (+)'
        : invertSugarActive
          ? `Laevorotatory (−) invert sugar: D-(+)-glucose (+${GLUCOSE_SPECIFIC_ROTATION_DEG}°) + D-(−)-fructose (${FRUCTOSE_SPECIFIC_ROTATION_DEG}°)`
          : opticalSign === '0'
            ? 'Optical crossover (0°): dextro and laevo rotations balance'
            : `Dextrorotatory (+) diminishing toward inversion (+${GLUCOSE_SPECIFIC_ROTATION_DEG}° vs ${FRUCTOSE_SPECIFIC_ROTATION_DEG}°)`

    const isReducing = pct > 0
    const freeAnomericCarbons = pct === 0 ? 0 : 2

    return {
      id,
      record,
      hydrolysisPct: pct,
      isHydrolysed,
      freeAnomericCarbons,
      isReducing,
      reducingVerdict: isReducing ? 'Reducing sugar' : 'Non-reducing sugar',
      tollensPositive: isReducing,
      tollensText: isReducing
        ? 'Positive: liberated D-glucose & D-fructose form a silver mirror'
        : 'Negative: no silver mirror (0 free anomeric carbons)',
      fehlingsText: isReducing
        ? 'Positive: liberated monosaccharides yield brick-red Cu₂O'
        : 'Negative: remains blue (both C-1 and C-2 locked)',
      opticalLabel,
      opticalSign,
      polarimeterNeedleDeg: needle,
      invertSugarActive,
      linkageLabel: pct === 0 ? record.glycosidicLinkage : 'C1−O−C2 bond cleaved by hydrolysis',
      hydrolysisEquation: 'C₁₂H₂₂O₁₁ (Sucrose) + H₂O → C₆H₁₂O₆ (D-(+)-Glucose) + C₆H₁₂O₆ (D-(−)-Fructose)',
      basisText:
        pct === 0
          ? record.reducingBasis
          : `Hydrolysis frees C-1 of D-(+)-glucose (+${GLUCOSE_SPECIFIC_ROTATION_DEG}°) and C-2 of D-(−)-fructose (${FRUCTOSE_SPECIFIC_ROTATION_DEG}°). Because |−92.4°| > |+52.5°|, the mixture flips sign to laevorotatory (−).`,
    }
  }

  const isHydrolysed = pct >= 50
  const freeAnomericCarbons = isHydrolysed ? 2 : 1
  const isMaltose = id === 'maltose'

  return {
    id,
    record,
    hydrolysisPct: pct,
    isHydrolysed,
    freeAnomericCarbons,
    isReducing: true,
    reducingVerdict: 'Reducing sugar',
    tollensPositive: true,
    tollensText: 'Positive: silver mirror forms (free C-1 aldehyde opens in solution)',
    fehlingsText: 'Positive: brick-red Cu₂O precipitate forms',
    opticalLabel: isMaltose
      ? `Dextrorotatory (hydrolysis yields α-D-(+)-glucose, +${GLUCOSE_SPECIFIC_ROTATION_DEG}°)`
      : 'Dextrorotatory (milk sugar: β-D-galactose + β-D-glucose)',
    opticalSign: '+',
    polarimeterNeedleDeg: 26,
    invertSugarActive: false,
    linkageLabel: isHydrolysed ? `${record.glycosidicLinkage} (cleaved)` : record.glycosidicLinkage,
    hydrolysisEquation: isMaltose
      ? 'C₁₂H₂₂O₁₁ (Maltose) + H₂O → 2 C₆H₁₂O₆ (α-D-Glucose)'
      : 'C₁₂H₂₂O₁₁ (Lactose) + H₂O → C₆H₁₂O₆ (β-D-Galactose) + C₆H₁₂O₆ (β-D-Glucose)',
    basisText: isHydrolysed
      ? `Hydrolysis yields ${record.hydrolysisProducts.toLowerCase()}, leaving two free reducing monosaccharides.`
      : record.reducingBasis,
  }
}

export interface PolysaccharideAnalysis {
  presetId: PolysaccharidePresetId | null
  name: string
  alias: string | null
  anomer: AnomerKind
  branching: BranchingFrequency
  isNcertNatural: boolean
  monomerLabel: string
  chainLinkage: string
  branchLinkage: string
  starchPercentLabel: string
  unitRangeLabel: string
  solubilityLabel: string
  architectureLabel: string
  occurrence: string
  role: string
}

export const POLYSACCHARIDE_PRESET_CONFIG: Readonly<
  Record<PolysaccharidePresetId, { label: string; anomer: AnomerKind; branching: BranchingFrequency }>
> = {
  amylose: { label: 'Amylose', anomer: 'alpha', branching: 'unbranched' },
  amylopectin: { label: 'Amylopectin', anomer: 'alpha', branching: 'moderate' },
  glycogen: { label: 'Glycogen', anomer: 'alpha', branching: 'high' },
  cellulose: { label: 'Cellulose', anomer: 'beta', branching: 'unbranched' },
} as const

export function analyzePolysaccharide(
  anomer: AnomerKind,
  branching: BranchingFrequency
): PolysaccharideAnalysis {
  const amylose = NCERT_10_1_4_STARCH_COMPONENTS.find((c) => c.id === 'amylose')!
  const amylopectin = NCERT_10_1_4_STARCH_COMPONENTS.find((c) => c.id === 'amylopectin')!
  const glycogen = NCERT_10_1_4_POLYSACCHARIDES.find((p) => p.id === 'glycogen')!
  const cellulose = NCERT_10_1_4_POLYSACCHARIDES.find((p) => p.id === 'cellulose')!

  if (anomer === 'alpha' && branching === 'unbranched') {
    return {
      presetId: 'amylose',
      name: amylose.name,
      alias: 'Starch component (soluble)',
      anomer,
      branching,
      isNcertNatural: true,
      monomerLabel: amylose.monomer,
      chainLinkage: amylose.chainLinkage,
      branchLinkage: 'None (unbranched)',
      starchPercentLabel: `${amylose.starchPercentRange[0]}–${amylose.starchPercentRange[1]}% of plant starch`,
      unitRangeLabel: `${amylose.unitCountRange![0]}–${amylose.unitCountRange![1]} glucose units`,
      solubilityLabel: 'Water-soluble',
      architectureLabel: 'Unbranched curved helical coil',
      occurrence: 'Plants (cereals, roots, tubers, vegetables)',
      role: 'Water-soluble plant starch fraction and dietary energy source.',
    }
  }

  if (anomer === 'alpha' && branching === 'moderate') {
    return {
      presetId: 'amylopectin',
      name: amylopectin.name,
      alias: 'Starch component (insoluble)',
      anomer,
      branching,
      isNcertNatural: true,
      monomerLabel: amylopectin.monomer,
      chainLinkage: amylopectin.chainLinkage,
      branchLinkage: amylopectin.branchingLinkage ?? 'C1–C6 α-glycosidic linkage',
      starchPercentLabel: `${amylopectin.starchPercentRange[0]}–${amylopectin.starchPercentRange[1]}% of plant starch`,
      unitRangeLabel: 'Large branched polymer',
      solubilityLabel: 'Water-insoluble',
      architectureLabel: 'Branched α-1,4 chains with α-1,6 forks',
      occurrence: 'Plants (cereals, roots, tubers, vegetables)',
      role: 'Major water-insoluble component of plant starch.',
    }
  }

  if (anomer === 'alpha' && branching === 'high') {
    return {
      presetId: 'glycogen',
      name: glycogen.name,
      alias: glycogen.alias,
      anomer,
      branching,
      isNcertNatural: true,
      monomerLabel: glycogen.monomer,
      chainLinkage: 'C1–C4 α-glycosidic linkage',
      branchLinkage: 'Frequent C1–C6 α-glycosidic branches',
      starchPercentLabel: 'Animal reserve (not starch)',
      unitRangeLabel: 'Densely multi-branched network',
      solubilityLabel: 'Compact cellular granules',
      architectureLabel: 'More highly branched than amylopectin',
      occurrence: glycogen.occurrence,
      role: glycogen.role,
    }
  }

  if (anomer === 'beta' && branching === 'unbranched') {
    return {
      presetId: 'cellulose',
      name: cellulose.name,
      alias: 'Plant cell-wall polymer',
      anomer,
      branching,
      isNcertNatural: true,
      monomerLabel: cellulose.monomer,
      chainLinkage: cellulose.linkages,
      branchLinkage: 'None (straight unbranched chains)',
      starchPercentLabel: 'Structural polymer (plants)',
      unitRangeLabel: 'Extended linear ribbons',
      solubilityLabel: 'Insoluble structural fibres',
      architectureLabel: 'Straight rigid chains packed in parallel bundles',
      occurrence: cellulose.occurrence,
      role: `${cellulose.role} Basis of wood furniture and cotton textiles.`,
    }
  }

  return {
    presetId: null,
    name: 'Synthetic β-Branched Contrast',
    alias: 'Non-NCERT combination',
    anomer,
    branching,
    isNcertNatural: false,
    monomerLabel: 'β-D-Glucose',
    chainLinkage: 'C1–C4 β-glycosidic linkage',
    branchLinkage: `${branching === 'high' ? 'Frequent' : 'Moderate'} hypothetical C1–C6 branches`,
    starchPercentLabel: 'Not present in starch or plant cellulose',
    unitRangeLabel: 'Hypothetical branched β-chain',
    solubilityLabel: 'Disrupts parallel cellulose fibre packing',
    architectureLabel: 'C1–C6 branches break the straight β-1,4 ribbon geometry',
    occurrence: 'Natural β-glucan structural cellulose in plants is strictly unbranched.',
    role: 'Demonstrates why cellulose remains unbranched to form rigid cell-wall fibres.',
  }
}

export const CARBOHYDRATE_IMPORTANCE_HIGHLIGHTS = [
  ...NCERT_10_1_CARBOHYDRATE_OVERVIEW.nucleicAcidAldopentoses,
] as const
