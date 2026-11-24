import { SMath } from '@/lib/stable-math'
import {
  NCERT_10_1_3_DISACCHARIDES,
  NCERT_10_2_3_PROTEIN_SHAPES,
  NCERT_10_2_4_DENATURATION,
  NCERT_10_3_ENZYMES,
} from './ncert-c12-unit10-data'

export type SubstrateId = 'sucrose' | 'maltose' | 'redox'
export type CatalystId = 'none-or-acid' | 'sucrase' | 'maltase' | 'oxidoreductase'
export type CatalyticStage = 'approach' | 'complex' | 'release'
export type FoldStatus = 'native' | 'denaturing' | 'denatured' | 'non-protein'
export type MatchStatus =
  | 'matched-enzyme'
  | 'mismatched-enzyme'
  | 'blocked-denatured'
  | 'acid-catalyst'
  | 'uncatalysed'

export interface SubstrateSpec {
  readonly id: SubstrateId
  readonly label: string
  readonly shortLabel: string
  readonly formulaUnicode: string
  readonly productsUnicode: string
  readonly reactionSummary: string
  readonly matchedEnzyme: Exclude<CatalystId, 'none-or-acid'>
  readonly hasExactNcertEa: boolean
  readonly acidEaKJ: number | null
  readonly enzymeEaKJ: number | null
  readonly deltaEaKJ: number | null
  /** Representative energy levels (kJ mol⁻¹ scale) for plotting the reaction coordinate. */
  readonly plotUncatPeak: number
  readonly plotEnzymeBindPeak: number
  readonly plotEnzymeWell: number
  readonly plotEnzymeCatPeak: number
  readonly plotDeltaRG: number
}

export interface CatalystSpec {
  readonly id: CatalystId
  readonly label: string
  readonly shortLabel: string
  readonly isProteinEnzyme: boolean
  readonly namingBasis: 'substrate' | 'reaction' | 'inorganic'
  readonly namingBreakdown: string
  readonly activeSiteNote: string
  readonly targetSubstrate: SubstrateId | 'any-disaccharide'
}

export interface CatalyticStageSpec {
  readonly id: CatalyticStage
  readonly label: string
  readonly shortLabel: string
  readonly stepEquation: string
  readonly coordFraction: number
}

export interface FoldIntegrityResult {
  readonly fraction: number
  readonly percent: number
  readonly status: Exclude<FoldStatus, 'non-protein'>
  readonly statusLabel: string
  readonly tempZone: 'cool' | 'physiological' | 'thermal-denaturing'
  readonly phZone: 'acid-denaturing' | 'physiological' | 'alkali-denaturing'
  readonly structureNote: string
}

export interface EnzymeLabInput {
  readonly substrate: SubstrateId
  readonly catalyst: CatalystId
  readonly stage: CatalyticStage
  readonly tempK: number
  readonly ph: number
  readonly cyclesCompleted?: number
}

export interface ProfileKnot {
  readonly x: number
  readonly y: number
}

export interface EnzymeLabOutcome {
  readonly input: EnzymeLabInput
  readonly substrateSpec: SubstrateSpec
  readonly catalystSpec: CatalystSpec
  readonly stageSpec: CatalyticStageSpec
  readonly fold: FoldIntegrityResult
  readonly displayFoldStatus: FoldStatus
  readonly displayFoldLabel: string
  readonly displayFoldPercent: number | null
  readonly matchStatus: MatchStatus
  readonly matchBadge: string
  readonly isMatchedPair: boolean
  readonly canFormES: boolean
  readonly catalysedRouteOpen: boolean
  readonly balancedEquation: string
  readonly eaReferenceText: string
  readonly eaCatalystText: string
  readonly eaLoweringText: string
  readonly deltaRGText: string
  readonly relativeRatePct: number
  readonly boltzmannFactorText: string
  readonly turnoverSummary: string
  readonly activeCoordX: number
  readonly uncatKnots: readonly ProfileKnot[]
  readonly enzymeKnots: readonly ProfileKnot[]
  readonly statusExplanation: string
}

const SUCROSE_DATA = NCERT_10_1_3_DISACCHARIDES.find((d) => d.id === 'sucrose')!
const MALTOSE_DATA = NCERT_10_1_3_DISACCHARIDES.find((d) => d.id === 'maltose')!
const GLOBULAR_DATA = NCERT_10_2_3_PROTEIN_SHAPES.find((p) => p.shape === 'globular')!

export const EXACT_SUCROSE_ACID_EA = NCERT_10_3_ENZYMES.sucroseHydrolysisActivationEnergy.acidCatalysedEa
export const EXACT_SUCROSE_ENZYME_EA = NCERT_10_3_ENZYMES.sucroseHydrolysisActivationEnergy.enzymeSucraseEa
export const EXACT_SUCROSE_DELTA_EA = Number((EXACT_SUCROSE_ACID_EA - EXACT_SUCROSE_ENZYME_EA).toFixed(2))

export const TEMP_RANGE = {
  min: 280,
  max: 370,
  defaultVal: 310,
  step: 1,
  mildMin: 298,
  mildMax: 318,
  denatureStart: 330,
} as const

export const PH_RANGE = {
  min: 1.5,
  max: 10.5,
  defaultVal: 7.0,
  step: 0.1,
  mildMin: 5.5,
  mildMax: 8.0,
  acidDenatureMax: 3.5,
  baseDenatureMin: 9.5,
} as const

export const ENZYME_POCKET_GROUPS = ['−NH₂', '−COOH', '−SH', '−OH'] as const

export const SUBSTRATE_SYSTEMS: readonly SubstrateSpec[] = [
  {
    id: 'sucrose',
    label: 'Sucrose + H₂O (Disaccharide)',
    shortLabel: 'Sucrose + H₂O',
    formulaUnicode: `${SUCROSE_DATA.unicode} (Sucrose) + H₂O`,
    productsUnicode: 'C₆H₁₂O₆ (Glucose) + C₆H₁₂O₆ (Fructose)',
    reactionSummary: 'Hydrolysis of α-glucose to β-fructose linkage',
    matchedEnzyme: 'sucrase',
    hasExactNcertEa: true,
    acidEaKJ: EXACT_SUCROSE_ACID_EA,
    enzymeEaKJ: EXACT_SUCROSE_ENZYME_EA,
    deltaEaKJ: EXACT_SUCROSE_DELTA_EA,
    plotUncatPeak: EXACT_SUCROSE_ACID_EA,
    plotEnzymeBindPeak: 1.35,
    plotEnzymeWell: 0.55,
    plotEnzymeCatPeak: EXACT_SUCROSE_ENZYME_EA,
    plotDeltaRG: -1.6,
  },
  {
    id: 'maltose',
    label: 'Maltose + H₂O (Disaccharide)',
    shortLabel: 'Maltose + H₂O',
    formulaUnicode: `${MALTOSE_DATA.unicode} (Maltose) + H₂O`,
    productsUnicode: '2 C₆H₁₂O₆ (Glucose)',
    reactionSummary: 'Hydrolysis of α-1,4 glycosidic bond between two glucose units',
    matchedEnzyme: 'maltase',
    hasExactNcertEa: false,
    acidEaKJ: null,
    enzymeEaKJ: null,
    deltaEaKJ: null,
    plotUncatPeak: 6.0,
    plotEnzymeBindPeak: 1.3,
    plotEnzymeWell: 0.5,
    plotEnzymeCatPeak: 2.1,
    plotDeltaRG: -1.4,
  },
  {
    id: 'redox',
    label: 'Redox Pair: S₁(red) + S₂(ox)',
    shortLabel: 'Redox Pair (S₁ + S₂)',
    formulaUnicode: 'S₁(red) + S₂(ox)',
    productsUnicode: 'S₁(ox) + S₂(red)',
    reactionSummary: 'Coupled oxidation of S₁ with simultaneous reduction of S₂',
    matchedEnzyme: 'oxidoreductase',
    hasExactNcertEa: false,
    acidEaKJ: null,
    enzymeEaKJ: null,
    deltaEaKJ: null,
    plotUncatPeak: 6.4,
    plotEnzymeBindPeak: 1.4,
    plotEnzymeWell: 0.6,
    plotEnzymeCatPeak: 2.2,
    plotDeltaRG: -1.8,
  },
] as const

export const CATALYST_CHOICES: readonly CatalystSpec[] = [
  {
    id: 'none-or-acid',
    label: 'Acid catalyst (H⁺)',
    shortLabel: 'Acid / Uncatalysed',
    isProteinEnzyme: false,
    namingBasis: 'inorganic',
    namingBreakdown: 'Small mineral-acid proton (H⁺) or uncatalysed collision',
    activeSiteNote: 'No folded pocket; random thermal collisions with any disaccharide',
    targetSubstrate: 'any-disaccharide',
  },
  {
    id: 'sucrase',
    label: 'Sucrase',
    shortLabel: 'Sucrase',
    isProteinEnzyme: true,
    namingBasis: 'substrate',
    namingBreakdown: 'sucrose + -ase (named after substrate)',
    activeSiteNote: 'Asymmetrical pyranose-furanose cavity matching sucrose',
    targetSubstrate: 'sucrose',
  },
  {
    id: 'maltase',
    label: 'Maltase',
    shortLabel: 'Maltase',
    isProteinEnzyme: true,
    namingBasis: 'substrate',
    namingBreakdown: 'maltose + -ase (named after substrate)',
    activeSiteNote: 'Twin α-glucose pyranose cavity matching maltose',
    targetSubstrate: 'maltose',
  },
  {
    id: 'oxidoreductase',
    label: 'Oxidoreductase',
    shortLabel: 'Oxidoreductase',
    isProteinEnzyme: true,
    namingBasis: 'reaction',
    namingBreakdown: 'oxido + reduct + -ase (named after coupled reaction)',
    activeSiteNote: 'Dual donor/acceptor cleft aligning S₁ and S₂ for electron transfer',
    targetSubstrate: 'redox',
  },
] as const

export const CATALYTIC_STAGES: readonly CatalyticStageSpec[] = [
  {
    id: 'approach',
    label: '1. E + S (Approach)',
    shortLabel: '1. E + S',
    stepEquation: 'E + S',
    coordFraction: 0.14,
  },
  {
    id: 'complex',
    label: '2. ES (Complex)',
    shortLabel: '2. ES',
    stepEquation: 'E + S ⇌ ES',
    coordFraction: 0.43,
  },
  {
    id: 'release',
    label: '3. E + P (Release)',
    shortLabel: '3. E + P',
    stepEquation: 'ES → E + P',
    coordFraction: 0.86,
  },
] as const

const R_GAS_KJ = 0.008314

function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v))
}

/**
 * Computes native globular fold integrity (0 to 1) as a smooth function of
 * temperature (denaturing above 330 K) and pH (denaturing below 3.5 or above 9.5).
 */
export function computeFoldIntegrity(tempK: number, ph: number): FoldIntegrityResult {
  const t = clamp(tempK, TEMP_RANGE.min, TEMP_RANGE.max)
  const p = clamp(ph, PH_RANGE.min, PH_RANGE.max)

  const fTemp = 1 / (1 + SMath.exp((t - 336) / 4.2))
  const fAcid = 1 / (1 + SMath.exp((3.8 - p) / 0.42))
  const fBase = 1 / (1 + SMath.exp((p - 9.35) / 0.42))
  const raw = clamp(fTemp * fAcid * fBase, 0, 1)
  const fraction = raw >= 0.99 ? 1 : raw <= 0.01 ? 0 : Number(raw.toFixed(3))
  const percent = Math.round(fraction * 100)

  const tempZone: FoldIntegrityResult['tempZone'] =
    t >= TEMP_RANGE.denatureStart ? 'thermal-denaturing' : t < TEMP_RANGE.mildMin ? 'cool' : 'physiological'
  const phZone: FoldIntegrityResult['phZone'] =
    p <= PH_RANGE.acidDenatureMax
      ? 'acid-denaturing'
      : p >= PH_RANGE.baseDenatureMin
        ? 'alkali-denaturing'
        : 'physiological'

  if (fraction >= 0.85) {
    return {
      fraction,
      percent,
      status: 'native',
      statusLabel: 'Native globular fold',
      tempZone,
      phZone,
      structureNote: `${GLOBULAR_DATA.stabilisingBonds} hold the compact active site intact.`,
    }
  }
  if (fraction >= 0.15) {
    return {
      fraction,
      percent,
      status: 'denaturing',
      statusLabel: 'Denaturing: H-bonds disturbed',
      tempZone,
      phZone,
      structureNote: 'Weak hydrogen bonds begin to break; active-site cleft loosens and catalytic activity drops.',
    }
  }
  return {
    fraction,
    percent,
    status: 'denatured',
    statusLabel: 'Denatured: 2°/3° lost, 1° intact',
    tempZone,
    phZone,
    structureNote: `${NCERT_10_2_4_DENATURATION.molecularEffect} ${NCERT_10_2_4_DENATURATION.intactLevel} remains unbroken.`,
  }
}

export function getCatalystDisplayLabel(catalystId: CatalystId, substrateId: SubstrateId): string {
  if (catalystId === 'none-or-acid') {
    return substrateId === 'redox' ? 'Uncatalysed' : 'Acid catalyst (H⁺)'
  }
  return CATALYST_CHOICES.find((c) => c.id === catalystId)?.label ?? catalystId
}

export function evaluateEnzymeLab(rawInput: EnzymeLabInput): EnzymeLabOutcome {
  const tempK = clamp(rawInput.tempK, TEMP_RANGE.min, TEMP_RANGE.max)
  const ph = clamp(rawInput.ph, PH_RANGE.min, PH_RANGE.max)
  const input: EnzymeLabInput = { ...rawInput, tempK, ph }

  const substrateSpec = SUBSTRATE_SYSTEMS.find((s) => s.id === input.substrate) ?? SUBSTRATE_SYSTEMS[0]
  const catalystSpec = CATALYST_CHOICES.find((c) => c.id === input.catalyst) ?? CATALYST_CHOICES[1]
  const stageSpec = CATALYTIC_STAGES.find((st) => st.id === input.stage) ?? CATALYTIC_STAGES[0]

  const fold = computeFoldIntegrity(tempK, ph)
  const isProtein = catalystSpec.isProteinEnzyme
  const isMatchedPair = isProtein && substrateSpec.matchedEnzyme === catalystSpec.id

  const displayFoldStatus: FoldStatus = isProtein ? fold.status : 'non-protein'
  const displayFoldLabel = isProtein ? fold.statusLabel : 'Small H⁺ ion (no globular fold)'
  const displayFoldPercent = isProtein ? fold.percent : null

  let matchStatus: MatchStatus
  let matchBadge: string
  if (!isProtein) {
    if (input.substrate === 'redox') {
      matchStatus = 'uncatalysed'
      matchBadge = 'Uncatalysed baseline (no catalyst)'
    } else {
      matchStatus = 'acid-catalyst'
      matchBadge = 'Broad acid catalyst: H⁺ (non-specific)'
    }
  } else if (!isMatchedPair) {
    matchStatus = 'mismatched-enzyme'
    matchBadge = `Rejected: Active-site mismatch (${catalystSpec.label} ≠ ${substrateSpec.shortLabel.split(' ')[0]})`
  } else if (fold.status === 'denatured') {
    matchStatus = 'blocked-denatured'
    matchBadge = `Blocked: Denatured active site (${catalystSpec.label})`
  } else {
    matchStatus = 'matched-enzyme'
    const basisTag = catalystSpec.namingBasis === 'reaction' ? 'reaction' : 'substrate'
    matchBadge = `Matched: ${catalystSpec.label} (${basisTag})`
  }

  const canFormES = matchStatus === 'matched-enzyme'
  const catalysedRouteOpen = canFormES

  // Relative Boltzmann crossing factor e^(-Ea / RT) anchored on sucrose barriers (6.22 vs 2.15 kJ mol⁻¹)
  const refPeakEa = substrateSpec.plotUncatPeak
  const catPeakEa = substrateSpec.plotEnzymeCatPeak
  const refBoltzmann = SMath.exp(-refPeakEa / (R_GAS_KJ * tempK))
  const catBoltzmann = SMath.exp(-catPeakEa / (R_GAS_KJ * tempK))
  const peakCatBoltzmann315 = SMath.exp(-catPeakEa / (R_GAS_KJ * 315))

  let relativeRatePct = 0
  let activeBoltzmann = refBoltzmann
  if (!isProtein) {
    if (input.substrate === 'redox') {
      // Uncatalysed redox without catalyst is sluggish
      relativeRatePct = Math.round(clamp((refBoltzmann / peakCatBoltzmann315) * 40, 2, 18))
    } else {
      // H⁺ catalysed hydrolysis climbs the 6.22 kJ mol⁻¹ barrier; heating steadily helps
      relativeRatePct = Math.round(clamp((refBoltzmann / peakCatBoltzmann315) * 100, 10, 46))
    }
    activeBoltzmann = refBoltzmann
  } else if (matchStatus === 'matched-enzyme') {
    const rawRate = (catBoltzmann / peakCatBoltzmann315) * fold.fraction * 100
    relativeRatePct = Math.round(clamp(rawRate, 1, 100))
    activeBoltzmann = catBoltzmann
  } else {
    relativeRatePct = 0
    activeBoltzmann = 0
  }

  const boltzmannFactorText =
    activeBoltzmann > 0 ? activeBoltzmann.toFixed(3) : '0.000 (pathway blocked)'

  // Balanced chemical equation
  let balancedEquation: string
  if (input.substrate === 'sucrose') {
    const arrow = isProtein
      ? isMatchedPair && fold.status !== 'denatured'
        ? 'Sucrase'
        : `${catalystSpec.label} (no catalysis)`
      : 'H⁺'
    balancedEquation = `C₁₂H₂₂O₁₁ + H₂O —[${arrow}]→ C₆H₁₂O₆ (Glucose) + C₆H₁₂O₆ (Fructose)`
  } else if (input.substrate === 'maltose') {
    const arrow = isProtein
      ? isMatchedPair && fold.status !== 'denatured'
        ? 'Maltase'
        : `${catalystSpec.label} (no catalysis)`
      : 'H⁺'
    balancedEquation = `C₁₂H₂₂O₁₁ + H₂O —[${arrow}]→ 2 C₆H₁₂O₆ (Glucose)`
  } else {
    const arrow = isProtein
      ? isMatchedPair && fold.status !== 'denatured'
        ? 'Oxidoreductase'
        : `${catalystSpec.label} (no catalysis)`
      : 'uncatalysed'
    balancedEquation = `S₁(red) + S₂(ox) —[${arrow}]→ S₁(ox) + S₂(red)`
  }

  // Activation energy readouts (strictly preserve NCERT printed numbers for sucrose; qualitative otherwise)
  const eaReferenceText = substrateSpec.hasExactNcertEa
    ? `${substrateSpec.acidEaKJ!.toFixed(2)} kJ mol⁻¹ (acid H⁺)`
    : input.substrate === 'redox'
      ? 'High uncatalysed barrier'
      : 'High acid-catalysed barrier'

  let eaCatalystText: string
  let eaLoweringText: string
  if (!isProtein) {
    eaCatalystText = eaReferenceText
    eaLoweringText = '0.00 kJ mol⁻¹ (no enzyme drop)'
  } else if (matchStatus === 'mismatched-enzyme') {
    eaCatalystText = 'Blocked (wrong active site)'
    eaLoweringText = 'No ES complex; barrier not lowered'
  } else if (matchStatus === 'blocked-denatured') {
    eaCatalystText = 'Blocked (globule unfolded)'
    eaLoweringText = 'Active site collapsed; fold lost'
  } else if (substrateSpec.hasExactNcertEa) {
    eaCatalystText = `${substrateSpec.enzymeEaKJ!.toFixed(2)} kJ mol⁻¹ (sucrase)`
    eaLoweringText = `−${substrateSpec.deltaEaKJ!.toFixed(2)} kJ mol⁻¹ (~65% lower)`
  } else {
    eaCatalystText = `Sharply lowered (${catalystSpec.label})`
    eaLoweringText = 'ES route cuts barrier strongly'
  }

  const deltaRGText = 'Unchanged (equilibrium K invariant)'

  const cycles = Math.max(0, Math.trunc(input.cyclesCompleted ?? 0))
  const turnoverSummary = isProtein
    ? canFormES
      ? `1 conserved ${catalystSpec.label} molecule -> ${cycles} substrate cycle${cycles === 1 ? '' : 's'} (relative rate ${relativeRatePct}%)`
      : `0 cycles catalysed (${catalystSpec.label} inactive under current condition)`
    : input.substrate === 'redox'
      ? `No enzyme present (uncatalysed relative rate ${relativeRatePct}%)`
      : `H⁺ proton catalyst (no pocket; rate ${relativeRatePct}% at ${tempK} K)`

  // Energy profile knots in data coordinates (x in [0, 1], y in kJ mol⁻¹ scale)
  const uncatKnots: ProfileKnot[] = [
    { x: 0.05, y: 0 },
    { x: 0.2, y: 0 },
    { x: 0.5, y: substrateSpec.plotUncatPeak },
    { x: 0.8, y: substrateSpec.plotDeltaRG },
    { x: 0.95, y: substrateSpec.plotDeltaRG },
  ]

  const enzymeKnots: ProfileKnot[] = [
    { x: 0.05, y: 0 },
    { x: 0.2, y: 0 },
    { x: 0.31, y: substrateSpec.plotEnzymeBindPeak },
    { x: 0.43, y: substrateSpec.plotEnzymeWell },
    { x: 0.58, y: substrateSpec.plotEnzymeCatPeak },
    { x: 0.8, y: substrateSpec.plotDeltaRG },
    { x: 0.95, y: substrateSpec.plotDeltaRG },
  ]

  const activeCoordX =
    isProtein && !canFormES
      ? 0.14
      : input.stage === 'approach'
        ? 0.14
        : input.stage === 'complex'
          ? canFormES
            ? 0.43
            : 0.5
          : 0.86

  let statusExplanation: string
  if (matchStatus === 'matched-enzyme') {
    if (fold.status === 'denaturing') {
      statusExplanation = `${catalystSpec.label} still recognises ${substrateSpec.shortLabel}, yet ${tempK > 325 ? 'heat' : 'pH stress'} is disturbing weak hydrogen bonds (${fold.percent}% native fold left).`
    } else if (input.stage === 'approach') {
      statusExplanation = `Step 1: ${substrateSpec.shortLabel} approaches the intact ${catalystSpec.label} active site (${catalystSpec.namingBreakdown}).`
    } else if (input.stage === 'complex') {
      statusExplanation = `Step 2: Complementary geometry and −NH₂/−COOH/−SH/−OH groups stabilise the activated ES complex, opening a lower-Eₐ route.`
    } else {
      statusExplanation = `Step 3: Products (${substrateSpec.productsUnicode}) depart and unchanged ${catalystSpec.label} regenerates without shifting ΔrG or K.`
    }
  } else if (matchStatus === 'mismatched-enzyme') {
    statusExplanation = `${catalystSpec.label} has an active site shaped for a different substrate. ${substrateSpec.shortLabel} is rejected geometrically; no ES complex forms.`
  } else if (matchStatus === 'blocked-denatured') {
    statusExplanation = `At ${tempK} K and pH ${ph.toFixed(1)}, weak forces break and the globular fold uncoils (2° and 3° lost, 1° peptide chain intact). ${catalystSpec.label} cannot bind its substrate.`
  } else if (matchStatus === 'acid-catalyst') {
    statusExplanation = `Aqueous H⁺ hydrolyses both sucrose and maltose non-specifically, but must surmount the high ${substrateSpec.hasExactNcertEa ? '6.22 kJ mol⁻¹ ' : ''}acid barrier${tempK >= 335 ? ' (accelerated by high heat).' : ' (slow at 310 K).'}`
  } else {
    statusExplanation = `Without oxidoreductase, the redox pair must overcome a steep uncatalysed barrier through random collisions.`
  }

  return {
    input,
    substrateSpec,
    catalystSpec,
    stageSpec,
    fold,
    displayFoldStatus,
    displayFoldLabel,
    displayFoldPercent,
    matchStatus,
    matchBadge,
    isMatchedPair,
    canFormES,
    catalysedRouteOpen,
    balancedEquation,
    eaReferenceText,
    eaCatalystText,
    eaLoweringText,
    deltaRGText,
    relativeRatePct,
    boltzmannFactorText,
    turnoverSummary,
    activeCoordX,
    uncatKnots,
    enzymeKnots,
    statusExplanation,
  }
}
