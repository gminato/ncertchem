/**
 * Pure chemistry model and NCERT Section 9.4 data helpers for Preparation of Amines.
 *
 * Pulls canonical reaction records and halide reactivity order from `./ncert-c12-unit9-data`.
 * No React or DOM dependencies here.
 */
import { parseSmiles } from './molecule-parse'
import {
  NCERT_9_4_HALIDE_REACTIVITY_ORDER,
  NCERT_9_4_PREPARATIONS,
  type AminePrepRecord,
} from './ncert-c12-unit9-data'

export type PrepMethodId =
  | 'nitro-reduction'
  | 'ammonolysis-halides'
  | 'nitrile-reduction'
  | 'amide-reduction'
  | 'gabriel-phthalimide'
  | 'hoffmann-bromamide'

export type HalideType = 'RI' | 'RBr' | 'RCl'
export type AmmoniaRatio = 'stoichiometric' | 'excess'
export type NitroConditionId = 'fe-hcl' | 'sn-hcl' | 'h2-pd'
export type NitrileConditionId = 'lialh4' | 'h2-ni' | 'na-hg'
export type AmideConditionId = 'lialh4-h2o'
export type GabrielStageId = 'full-sequence' | 'hydrolysis-focus'
export type HoffmannConditionId = 'aq-naoh' | 'eth-naoh'

export type MechanismVisualKind =
  | 'nitro-fe'
  | 'nitro-sn'
  | 'nitro-cat'
  | 'ammonolysis'
  | 'nitrile'
  | 'amide'
  | 'gabriel-ok'
  | 'gabriel-blocked'
  | 'hoffmann'

export type PurityVerdict =
  | 'Single pure 1° amine'
  | '1° major (minor 2°/3°)'
  | 'Mixture (1° / 2° / 3° / 4°)'
  | 'Blocked (no reaction)'
  | 'Wrong carbon count'
  | 'Different amine formed'
  | 'Incompatible precursor'

export interface HalideReactivityInfo {
  id: HalideType
  halogenSymbol: 'I' | 'Br' | 'Cl'
  bondLabel: 'C–I' | 'C–Br' | 'C–Cl'
  rankLabel: string
  relativeRatePct: number
  bondWidthPx: number
  bondLengthPx: number
  sphereRadius: number
  colourToken: string
  reason: string
}

export const HALIDE_REACTIVITY_LIST: readonly HalideReactivityInfo[] = [
  {
    id: 'RI',
    halogenSymbol: 'I',
    bondLabel: 'C–I',
    rankLabel: 'Fastest (1st)',
    relativeRatePct: 96,
    bondWidthPx: 2.0,
    bondLengthPx: 64,
    sphereRadius: 17,
    colourToken: 'var(--el-I)',
    reason: 'Largest halogen atom gives the longest, weakest C–I bond, so I⁻ departs most readily.',
  },
  {
    id: 'RBr',
    halogenSymbol: 'Br',
    bondLabel: 'C–Br',
    rankLabel: 'Moderate (2nd)',
    relativeRatePct: 62,
    bondWidthPx: 2.8,
    bondLengthPx: 50,
    sphereRadius: 14,
    colourToken: 'var(--el-Br)',
    reason: 'Intermediate C–Br bond strength gives moderate nucleophilic substitution speed.',
  },
  {
    id: 'RCl',
    halogenSymbol: 'Cl',
    bondLabel: 'C–Cl',
    rankLabel: 'Slowest (3rd)',
    relativeRatePct: 28,
    bondWidthPx: 3.6,
    bondLengthPx: 38,
    sphereRadius: 11,
    colourToken: 'var(--el-Cl)',
    reason: 'Smallest halogen in this triad forms the strongest C–Cl bond, cleaving slowest.',
  },
] as const

export interface AmmonolysisBarEntry {
  key: '1deg' | '2deg' | '3deg' | '4deg'
  label: string
  formula: string
  /** Illustrative qualitative distribution share (sums to 100). */
  sharePct: number
  tone: 'success' | 'accent' | 'caution' | 'neutral'
}

export const AMMONOLYSIS_DISTRIBUTIONS: Record<AmmoniaRatio, readonly AmmonolysisBarEntry[]> = {
  stoichiometric: [
    { key: '1deg', label: '1° amine', formula: 'R–NH₂', sharePct: 28, tone: 'accent' },
    { key: '2deg', label: '2° amine', formula: 'R₂NH', sharePct: 33, tone: 'caution' },
    { key: '3deg', label: '3° amine', formula: 'R₃N', sharePct: 24, tone: 'caution' },
    { key: '4deg', label: '4° salt', formula: 'R₄N⁺X⁻', sharePct: 15, tone: 'neutral' },
  ],
  excess: [
    { key: '1deg', label: '1° amine', formula: 'R–NH₂', sharePct: 86, tone: 'success' },
    { key: '2deg', label: '2° amine', formula: 'R₂NH', sharePct: 10, tone: 'neutral' },
    { key: '3deg', label: '3° amine', formula: 'R₃N', sharePct: 3, tone: 'neutral' },
    { key: '4deg', label: '4° salt', formula: 'R₄N⁺X⁻', sharePct: 1, tone: 'neutral' },
  ],
} as const

export interface ExplorerSubstrate {
  id: string
  methodId: PrepMethodId
  label: string
  name: string
  formulaUnicode: string
  smiles: string
  carbonCount: number
  isAromatic: boolean
  isBlockedInGabriel?: boolean
  intermediateName?: string
  intermediateFormula?: string
  intermediateSmiles?: string
  intermediateCarbons?: number
  productName: string | null
  productFormula: string | null
  productSmiles: string | null
  productCarbons: number | null
  /** Alkyl stem without halogen for ammonolysis formulas (e.g. 'C₂H₅' or 'C₄H₉'). */
  alkylStem?: string
  /** SMILES template with `{X}` placeholder for ammonolysis halides. */
  halideSmilesTemplate?: string
}

export const EXPLORER_SUBSTRATES: readonly ExplorerSubstrate[] = [
  // 1. Nitro reduction
  {
    id: 'nitrobenzene',
    methodId: 'nitro-reduction',
    label: 'Nitrobenzene (aryl, 6 C)',
    name: 'Nitrobenzene',
    formulaUnicode: 'C₆H₅NO₂',
    smiles: 'O=[N+]([O-])C1=CC=CC=C1',
    carbonCount: 6,
    isAromatic: true,
    productName: 'Aniline (Benzenamine)',
    productFormula: 'C₆H₅NH₂',
    productSmiles: 'NC1=CC=CC=C1',
    productCarbons: 6,
  },
  {
    id: 'nitropropane',
    methodId: 'nitro-reduction',
    label: '1-Nitropropane (alkyl, 3 C)',
    name: '1-Nitropropane',
    formulaUnicode: 'CH₃CH₂CH₂NO₂',
    smiles: 'CCC[N+](=O)[O-]',
    carbonCount: 3,
    isAromatic: false,
    productName: 'Propan-1-amine',
    productFormula: 'CH₃CH₂CH₂NH₂',
    productSmiles: 'CCCN',
    productCarbons: 3,
  },
  // 2. Ammonolysis
  {
    id: 'haloethane',
    methodId: 'ammonolysis-halides',
    label: 'Haloethane (C₂H₅–X, 2 C)',
    name: 'Haloethane',
    formulaUnicode: 'C₂H₅–X',
    smiles: 'CCBr',
    carbonCount: 2,
    isAromatic: false,
    productName: 'Ethanamine',
    productFormula: 'C₂H₅NH₂',
    productSmiles: 'CCN',
    productCarbons: 2,
    alkylStem: 'C₂H₅',
    halideSmilesTemplate: 'CC{X}',
  },
  {
    id: 'halobutane',
    methodId: 'ammonolysis-halides',
    label: '1-Halobutane (C₄H₉–X, 4 C)',
    name: '1-Halobutane',
    formulaUnicode: 'CH₃(CH₂)₃–X',
    smiles: 'CCCCBr',
    carbonCount: 4,
    isAromatic: false,
    productName: 'Butan-1-amine',
    productFormula: 'CH₃(CH₂)₃NH₂',
    productSmiles: 'CCCCN',
    productCarbons: 4,
    alkylStem: 'C₄H₉',
    halideSmilesTemplate: 'CCCC{X}',
  },
  {
    id: 'benzyl-halide',
    methodId: 'ammonolysis-halides',
    label: 'Benzyl halide (C₆H₅CH₂–X, 7 C)',
    name: 'Benzyl halide',
    formulaUnicode: 'C₆H₅CH₂–X',
    smiles: 'BrCC1=CC=CC=C1',
    carbonCount: 7,
    isAromatic: false,
    productName: 'Phenylmethanamine',
    productFormula: 'C₆H₅CH₂NH₂',
    productSmiles: 'NCC1=CC=CC=C1',
    productCarbons: 7,
    alkylStem: 'C₆H₅CH₂',
    halideSmilesTemplate: '{X}CC1=CC=CC=C1',
  },
  // 3. Nitrile reduction
  {
    id: 'propyl-bromide-nitrile',
    methodId: 'nitrile-reduction',
    label: '1-Bromopropane (3 C → 4 C)',
    name: '1-Bromopropane',
    formulaUnicode: 'CH₃CH₂CH₂Br',
    smiles: 'CCCBr',
    carbonCount: 3,
    isAromatic: false,
    intermediateName: 'Butanenitrile',
    intermediateFormula: 'CH₃CH₂CH₂C≡N',
    intermediateSmiles: 'CCCC#N',
    intermediateCarbons: 4,
    productName: 'Butan-1-amine',
    productFormula: 'CH₃CH₂CH₂CH₂NH₂',
    productSmiles: 'CCCCN',
    productCarbons: 4,
  },
  {
    id: 'butyl-bromide-nitrile',
    methodId: 'nitrile-reduction',
    label: '1-Bromobutane (4 C → 5 C)',
    name: '1-Bromobutane',
    formulaUnicode: 'CH₃(CH₂)₃Br',
    smiles: 'CCCCBr',
    carbonCount: 4,
    isAromatic: false,
    intermediateName: 'Pentanenitrile',
    intermediateFormula: 'CH₃(CH₂)₃C≡N',
    intermediateSmiles: 'CCCCC#N',
    intermediateCarbons: 5,
    productName: 'Pentan-1-amine',
    productFormula: 'CH₃(CH₂)₄NH₂',
    productSmiles: 'CCCCCN',
    productCarbons: 5,
  },
  {
    id: 'benzyl-bromide-nitrile',
    methodId: 'nitrile-reduction',
    label: 'Benzyl bromide (7 C → 8 C)',
    name: 'Benzyl bromide',
    formulaUnicode: 'C₆H₅CH₂Br',
    smiles: 'BrCC1=CC=CC=C1',
    carbonCount: 7,
    isAromatic: false,
    intermediateName: '2-Phenylethanenitrile',
    intermediateFormula: 'C₆H₅CH₂C≡N',
    intermediateSmiles: 'N#CCC1=CC=CC=C1',
    intermediateCarbons: 8,
    productName: '2-Phenylethanamine',
    productFormula: 'C₆H₅CH₂CH₂NH₂',
    productSmiles: 'NCCC1=CC=CC=C1',
    productCarbons: 8,
  },
  // 4. Amide reduction
  {
    id: 'butanamide-red',
    methodId: 'amide-reduction',
    label: 'Butanamide (4 C)',
    name: 'Butanamide',
    formulaUnicode: 'CH₃CH₂CH₂CONH₂',
    smiles: 'CCCC(=O)N',
    carbonCount: 4,
    isAromatic: false,
    productName: 'Butan-1-amine',
    productFormula: 'CH₃CH₂CH₂CH₂NH₂',
    productSmiles: 'CCCCN',
    productCarbons: 4,
  },
  {
    id: 'propanamide-red',
    methodId: 'amide-reduction',
    label: 'Propanamide (3 C)',
    name: 'Propanamide',
    formulaUnicode: 'CH₃CH₂CONH₂',
    smiles: 'CCC(=O)N',
    carbonCount: 3,
    isAromatic: false,
    productName: 'Propan-1-amine',
    productFormula: 'CH₃CH₂CH₂NH₂',
    productSmiles: 'CCCN',
    productCarbons: 3,
  },
  {
    id: 'benzamide-red',
    methodId: 'amide-reduction',
    label: 'Benzamide (7 C)',
    name: 'Benzamide',
    formulaUnicode: 'C₆H₅CONH₂',
    smiles: 'NC(=O)C1=CC=CC=C1',
    carbonCount: 7,
    isAromatic: true,
    productName: 'Phenylmethanamine',
    productFormula: 'C₆H₅CH₂NH₂',
    productSmiles: 'NCC1=CC=CC=C1',
    productCarbons: 7,
  },
  // 5. Gabriel phthalimide
  {
    id: 'gabriel-butyl-br',
    methodId: 'gabriel-phthalimide',
    label: '1-Bromobutane (alkyl, 4 C)',
    name: '1-Bromobutane',
    formulaUnicode: 'C₄H₉Br',
    smiles: 'CCCCBr',
    carbonCount: 4,
    isAromatic: false,
    productName: 'Butan-1-amine',
    productFormula: 'C₄H₉NH₂',
    productSmiles: 'CCCCN',
    productCarbons: 4,
  },
  {
    id: 'gabriel-propyl-br',
    methodId: 'gabriel-phthalimide',
    label: '1-Bromopropane (alkyl, 3 C)',
    name: '1-Bromopropane',
    formulaUnicode: 'C₃H₇Br',
    smiles: 'CCCBr',
    carbonCount: 3,
    isAromatic: false,
    productName: 'Propan-1-amine',
    productFormula: 'C₃H₇NH₂',
    productSmiles: 'CCCN',
    productCarbons: 3,
  },
  {
    id: 'gabriel-bromobenzene',
    methodId: 'gabriel-phthalimide',
    label: 'Bromobenzene (C₆H₅Br aryl test)',
    name: 'Bromobenzene',
    formulaUnicode: 'C₆H₅Br',
    smiles: 'BrC1=CC=CC=C1',
    carbonCount: 6,
    isAromatic: true,
    isBlockedInGabriel: true,
    productName: null,
    productFormula: null,
    productSmiles: null,
    productCarbons: null,
  },
  // 6. Hoffmann bromamide
  {
    id: 'pentanamide-hoff',
    methodId: 'hoffmann-bromamide',
    label: 'Pentanamide (alkyl, 5 C → 4 C)',
    name: 'Pentanamide',
    formulaUnicode: 'CH₃(CH₂)₃CONH₂',
    smiles: 'CCCCC(=O)N',
    carbonCount: 5,
    isAromatic: false,
    productName: 'Butan-1-amine',
    productFormula: 'CH₃(CH₂)₃NH₂',
    productSmiles: 'CCCCN',
    productCarbons: 4,
  },
  {
    id: 'butanamide-hoff',
    methodId: 'hoffmann-bromamide',
    label: 'Butanamide (alkyl, 4 C → 3 C)',
    name: 'Butanamide',
    formulaUnicode: 'CH₃CH₂CH₂CONH₂',
    smiles: 'CCCC(=O)N',
    carbonCount: 4,
    isAromatic: false,
    productName: 'Propan-1-amine',
    productFormula: 'CH₃CH₂CH₂NH₂',
    productSmiles: 'CCCN',
    productCarbons: 3,
  },
  {
    id: 'benzamide-hoff',
    methodId: 'hoffmann-bromamide',
    label: 'Benzamide (aryl, 7 C → 6 C)',
    name: 'Benzamide',
    formulaUnicode: 'C₆H₅CONH₂',
    smiles: 'NC(=O)C1=CC=CC=C1',
    carbonCount: 7,
    isAromatic: true,
    productName: 'Aniline (Benzenamine)',
    productFormula: 'C₆H₅NH₂',
    productSmiles: 'NC1=CC=CC=C1',
    productCarbons: 6,
  },
  {
    id: '4-methylbenzamide-hoff',
    methodId: 'hoffmann-bromamide',
    label: '4-Methylbenzamide (aryl, 8 C → 7 C)',
    name: '4-Methylbenzamide',
    formulaUnicode: 'p-CH₃C₆H₄CONH₂',
    smiles: 'CC1=CC=C(C=C1)C(=O)N',
    carbonCount: 8,
    isAromatic: true,
    productName: '4-Methylaniline',
    productFormula: 'p-CH₃C₆H₄NH₂',
    productSmiles: 'CC1=CC=C(N)C=C1',
    productCarbons: 7,
  },
] as const

export interface ExplorerConditions {
  nitro: NitroConditionId
  ammoniaRatio: AmmoniaRatio
  halide: HalideType
  nitrile: NitrileConditionId
  gabrielStage: GabrielStageId
  hoffmann: HoffmannConditionId
}

export const DEFAULT_EXPLORER_CONDITIONS: ExplorerConditions = {
  nitro: 'fe-hcl',
  ammoniaRatio: 'stoichiometric',
  halide: 'RBr',
  nitrile: 'lialh4',
  gabrielStage: 'full-sequence',
  hoffmann: 'aq-naoh',
}

export interface WorkbenchOutcome {
  method: AminePrepRecord
  substrateName: string
  substrateFormula: string
  substrateSmiles: string
  substrateCarbons: number
  intermediateName: string | null
  intermediateFormula: string | null
  intermediateSmiles: string | null
  intermediateCarbons: number | null
  productName: string | null
  productFormula: string | null
  productSmiles: string | null
  productCarbons: number | null
  deltaC: -1 | 0 | 1 | null
  reagentAbove: string
  reagentBelow: string
  balancedEquation: string
  purityVerdict: PurityVerdict
  byProducts: string
  mechanisticNote: string
  mechanismKind: MechanismVisualKind
  halideInfo?: HalideReactivityInfo
  distribution?: readonly AmmonolysisBarEntry[]
  summaryText: string
}

export function getPrepRecord(methodId: PrepMethodId): AminePrepRecord {
  const found = NCERT_9_4_PREPARATIONS.find((r) => r.id === methodId)
  if (!found) throw new RangeError(`Unknown Section 9.4 method: ${methodId}`)
  return found
}

export function substratesForMethod(methodId: PrepMethodId): readonly ExplorerSubstrate[] {
  return EXPLORER_SUBSTRATES.filter((s) => s.methodId === methodId)
}

export function countCarbonsFromSmiles(smiles: string): number {
  return parseSmiles(smiles).atoms.filter((a) => a.element === 'C').length
}

function halideLabelFromStem(stem: string, halide: HalideType): { name: string; formula: string; X: 'I' | 'Br' | 'Cl' } {
  const X = halide === 'RI' ? 'I' : halide === 'RBr' ? 'Br' : 'Cl'
  const prefix = X === 'I' ? 'Iodo' : X === 'Br' ? 'Bromo' : 'Chloro'
  const suffix = X === 'I' ? 'iodide' : X === 'Br' ? 'bromide' : 'chloride'
  if (stem === 'C₂H₅') return { name: `${prefix}ethane`, formula: `C₂H₅–${X}`, X }
  if (stem === 'C₄H₉') return { name: `1-${prefix}butane`, formula: `C₄H₉–${X}`, X }
  return { name: `Benzyl ${suffix}`, formula: `C₆H₅CH₂–${X}`, X }
}

export function resolveMethodExplorer(
  methodId: PrepMethodId,
  substrateId: string,
  conditions: ExplorerConditions
): WorkbenchOutcome {
  const method = getPrepRecord(methodId)
  const list = substratesForMethod(methodId)
  const sub = list.find((s) => s.id === substrateId) ?? list[0]

  if (methodId === 'nitro-reduction') {
    const cond = conditions.nitro
    const reagentAbove = cond === 'h2-pd' ? '3 H₂ / Pd' : cond === 'fe-hcl' ? 'Fe scrap + HCl' : 'Sn + HCl'
    const reagentBelow = cond === 'h2-pd' ? 'Ethanol' : cond === 'fe-hcl' ? 'FeCl₂ regenerates HCl' : 'Acidic medium'
    const balancedEquation =
      cond === 'h2-pd'
        ? `${sub.formulaUnicode} + 3 H₂ → ${sub.productFormula} + 2 H₂O`
        : `${sub.formulaUnicode} + 6 [H] → ${sub.productFormula} + 2 H₂O (${cond === 'fe-hcl' ? 'Fe + HCl' : 'Sn + HCl'})`
    const mechanisticNote =
      cond === 'fe-hcl'
        ? 'Preferred route: FeCl₂ formed during reduction hydrolyses (FeCl₂ + 2 H₂O → Fe(OH)₂ + 2 HCl) to regenerate HCl, so only a small initial charge of acid is needed.'
        : cond === 'sn-hcl'
          ? 'Tin and hydrochloric acid reduce nitroarenes and nitroalkanes smoothly, but Sn + HCl consumes stoichiometric acid without the catalytic HCl regeneration loop of Fe scrap.'
          : 'Catalytic hydrogenation with H₂ over finely divided Pd, Ni, or Pt in ethanol reduces –NO₂ to –NH₂ with water as the sole by-product.'
    const mechanismKind: MechanismVisualKind =
      cond === 'fe-hcl' ? 'nitro-fe' : cond === 'sn-hcl' ? 'nitro-sn' : 'nitro-cat'

    return {
      method,
      substrateName: sub.name,
      substrateFormula: sub.formulaUnicode,
      substrateSmiles: sub.smiles,
      substrateCarbons: sub.carbonCount,
      intermediateName: null,
      intermediateFormula: null,
      intermediateSmiles: null,
      intermediateCarbons: null,
      productName: sub.productName,
      productFormula: sub.productFormula,
      productSmiles: sub.productSmiles,
      productCarbons: sub.productCarbons,
      deltaC: 0,
      reagentAbove,
      reagentBelow,
      balancedEquation,
      purityVerdict: 'Single pure 1° amine',
      byProducts: cond === 'fe-hcl' ? '2 H₂O (HCl regenerated via FeCl₂ hydrolysis)' : '2 H₂O',
      mechanisticNote,
      mechanismKind,
      summaryText: `${method.title}: ${sub.name} (${sub.carbonCount} C) with ${reagentAbove} gives pure 1° ${sub.productName} (${sub.productCarbons} C), 0 C change.`,
    }
  }

  if (methodId === 'ammonolysis-halides') {
    const halideInfo = HALIDE_REACTIVITY_LIST.find((h) => h.id === conditions.halide) ?? HALIDE_REACTIVITY_LIST[1]
    const stem = sub.alkylStem ?? 'C₂H₅'
    const resolved = halideLabelFromStem(stem, conditions.halide)
    const rxSmiles = (sub.halideSmilesTemplate ?? 'CC{X}').replace('{X}', halideInfo.halogenSymbol)
    const isExcess = conditions.ammoniaRatio === 'excess'
    const distribution = AMMONOLYSIS_DISTRIBUTIONS[conditions.ammoniaRatio]
    const reagentAbove = isExcess ? 'Large excess NH₃' : '1:1 Ethanolic NH₃'
    const reagentBelow = '373 K sealed tube, then NaOH'
    const balancedEquation = isExcess
      ? `${resolved.formula} + NH₃(excess) → [${stem}–NH₃⁺]${resolved.X}⁻ —(NaOH)→ ${sub.productFormula} (major) + Na${resolved.X} + H₂O`
      : `${resolved.formula} + NH₃ (1:1) → Mixture: ${sub.productFormula} + (${stem})₂NH + (${stem})₃N + (${stem})₄N⁺${resolved.X}⁻`

    return {
      method,
      substrateName: resolved.name,
      substrateFormula: resolved.formula,
      substrateSmiles: rxSmiles,
      substrateCarbons: sub.carbonCount,
      intermediateName: 'Substituted ammonium salt',
      intermediateFormula: `${stem}–NH₃⁺ ${resolved.X}⁻`,
      intermediateSmiles: null,
      intermediateCarbons: sub.carbonCount,
      productName: sub.productName,
      productFormula: sub.productFormula,
      productSmiles: sub.productSmiles,
      productCarbons: sub.productCarbons,
      deltaC: 0,
      reagentAbove,
      reagentBelow,
      balancedEquation,
      purityVerdict: isExcess ? '1° major (minor 2°/3°)' : 'Mixture (1° / 2° / 3° / 4°)',
      byProducts: isExcess
        ? `Na${resolved.X} + H₂O (small trace of 2°/3° amines)`
        : `Polyalkylated 2°, 3° amines and (${stem})₄N⁺${resolved.X}⁻; Na${resolved.X} + H₂O on NaOH treatment`,
      mechanisticNote: isExcess
        ? `Flooding the sealed tube at 373 K with excess NH₃ makes R–X far more likely to collide with NH₃ than with newly formed 1° amine, giving ${sub.productName} as the major product. Halide reactivity order: ${NCERT_9_4_HALIDE_REACTIVITY_ORDER}.`
        : `At 1:1 ratio, newly formed 1° amine attacks remaining ${resolved.formula} sequentially to give 2°, 3°, and quaternary ammonium salt. Halide reactivity order: ${NCERT_9_4_HALIDE_REACTIVITY_ORDER}.`,
      mechanismKind: 'ammonolysis',
      halideInfo,
      distribution,
      summaryText: `Ammonolysis of ${resolved.name} with ${reagentAbove} at 373 K (${halideInfo.id}, ${halideInfo.rankLabel}): ${isExcess ? `${sub.productName} is the major 1° product` : 'mixture of 1°, 2°, 3° amines and quaternary salt'}.`,
    }
  }

  if (methodId === 'nitrile-reduction') {
    const condLabel =
      conditions.nitrile === 'lialh4' ? 'LiAlH₄' : conditions.nitrile === 'h2-ni' ? 'H₂ / Ni' : 'Na(Hg) / C₂H₅OH'
    const balancedEquation = `${sub.formulaUnicode} —(NaCN, EtOH)→ ${sub.intermediateFormula} —(${condLabel})→ ${sub.productFormula}`
    return {
      method,
      substrateName: sub.name,
      substrateFormula: sub.formulaUnicode,
      substrateSmiles: sub.smiles,
      substrateCarbons: sub.carbonCount,
      intermediateName: sub.intermediateName ?? null,
      intermediateFormula: sub.intermediateFormula ?? null,
      intermediateSmiles: sub.intermediateSmiles ?? null,
      intermediateCarbons: sub.intermediateCarbons ?? null,
      productName: sub.productName,
      productFormula: sub.productFormula,
      productSmiles: sub.productSmiles,
      productCarbons: sub.productCarbons,
      deltaC: 1,
      reagentAbove: `(i) NaCN, EtOH  (ii) ${condLabel}`,
      reagentBelow: '+1 C ascent of series',
      balancedEquation,
      purityVerdict: 'Single pure 1° amine',
      byProducts: 'NaBr (from cyanide displacement step)',
      mechanisticNote: `Cyanide ion introduces one new carbon atom (${sub.carbonCount} C → ${sub.productCarbons} C). Subsequent reduction of –C≡N with ${condLabel} yields pure ${sub.productName} without 2° or 3° contamination.`,
      mechanismKind: 'nitrile',
      summaryText: `Nitrile ascent: ${sub.name} (${sub.carbonCount} C) via ${sub.intermediateName} with ${condLabel} gives pure 1° ${sub.productName} (${sub.productCarbons} C), +1 C change.`,
    }
  }

  if (methodId === 'amide-reduction') {
    const balancedEquation = `${sub.formulaUnicode} —((i) LiAlH₄, (ii) H₂O)→ ${sub.productFormula}`
    return {
      method,
      substrateName: sub.name,
      substrateFormula: sub.formulaUnicode,
      substrateSmiles: sub.smiles,
      substrateCarbons: sub.carbonCount,
      intermediateName: null,
      intermediateFormula: null,
      intermediateSmiles: null,
      intermediateCarbons: null,
      productName: sub.productName,
      productFormula: sub.productFormula,
      productSmiles: sub.productSmiles,
      productCarbons: sub.productCarbons,
      deltaC: 0,
      reagentAbove: '(i) LiAlH₄',
      reagentBelow: '(ii) H₂O workup',
      balancedEquation,
      purityVerdict: 'Single pure 1° amine',
      byProducts: 'Lithium and aluminium hydroxides (from workup)',
      mechanisticNote: `Lithium aluminium hydride reduces the amide carbonyl C=O directly to a methylene –CH₂– group while keeping the nitrogen and all ${sub.carbonCount} carbons intact (0 C change).`,
      mechanismKind: 'amide',
      summaryText: `Amide reduction: ${sub.name} (${sub.carbonCount} C) with (i) LiAlH₄ (ii) H₂O gives pure 1° ${sub.productName} (${sub.productCarbons} C), 0 C change.`,
    }
  }

  if (methodId === 'gabriel-phthalimide') {
    if (sub.isBlockedInGabriel) {
      return {
        method,
        substrateName: sub.name,
        substrateFormula: sub.formulaUnicode,
        substrateSmiles: sub.smiles,
        substrateCarbons: sub.carbonCount,
        intermediateName: null,
        intermediateFormula: null,
        intermediateSmiles: null,
        intermediateCarbons: null,
        productName: null,
        productFormula: null,
        productSmiles: null,
        productCarbons: null,
        deltaC: null,
        reagentAbove: 'Potassium phthalimide',
        reagentBelow: 'No SN2 substitution',
        balancedEquation: 'Potassium phthalimide + C₆H₅Br → No reaction (aryl halide blocked)',
        purityVerdict: 'Blocked (no reaction)',
        byProducts: 'None (no N-arylphthalimide forms)',
        mechanisticNote:
          'Aromatic primary amines such as aniline cannot be prepared by Gabriel phthalimide synthesis because aryl halides do not undergo nucleophilic substitution with the phthalimide anion (partial C–Br double-bond character and backside steric/electronic barrier).',
        mechanismKind: 'gabriel-blocked',
        summaryText:
          'Gabriel phthalimide with bromobenzene (C₆H₅Br) is blocked: aryl halides do not undergo nucleophilic substitution with the phthalimide anion.',
      }
    }

    const rGroup = sub.carbonCount === 4 ? 'C₄H₉' : 'C₃H₇'
    const focusHydrolysis = conditions.gabrielStage === 'hydrolysis-focus'
    const balancedEquation = focusHydrolysis
      ? `N-${sub.carbonCount === 4 ? 'Butyl' : 'Propyl'}phthalimide + 2 NaOH(aq) → ${sub.productFormula} + Disodium phthalate`
      : `Phthalimide + KOH + ${sub.formulaUnicode} —(heat, then NaOH(aq))→ ${sub.productFormula} + Disodium phthalate`
    return {
      method,
      substrateName: sub.name,
      substrateFormula: sub.formulaUnicode,
      substrateSmiles: sub.smiles,
      substrateCarbons: sub.carbonCount,
      intermediateName: 'N-Alkylphthalimide',
      intermediateFormula: `Phthalimide–${rGroup}`,
      intermediateSmiles: null,
      intermediateCarbons: sub.carbonCount,
      productName: sub.productName,
      productFormula: sub.productFormula,
      productSmiles: sub.productSmiles,
      productCarbons: sub.productCarbons,
      deltaC: 0,
      reagentAbove: focusHydrolysis ? 'NaOH(aq), heat' : '(i) KOH  (ii) R–X',
      reagentBelow: focusHydrolysis ? 'Alkaline hydrolysis' : '(iii) NaOH(aq)',
      balancedEquation,
      purityVerdict: 'Single pure 1° amine',
      byProducts: 'Disodium phthalate + KX',
      mechanisticNote:
        'Nitrogen is locked inside phthalimide so it accepts only one alkyl group (forming N-alkylphthalimide). Alkaline hydrolysis with NaOH(aq) releases pure 1° aliphatic amine with zero 2° or 3° amine contamination.',
      mechanismKind: 'gabriel-ok',
      summaryText: `Gabriel phthalimide with ${sub.name} (${sub.carbonCount} C) yields pure 1° aliphatic ${sub.productName} (${sub.productCarbons} C) and disodium phthalate.`,
    }
  }

  // 6. Hoffmann bromamide degradation
  const mediumLabel = conditions.hoffmann === 'aq-naoh' ? 'Br₂ + 4 NaOH(aq)' : 'Br₂ + 4 NaOH(eth.)'
  const balancedEquation = `${sub.formulaUnicode} + Br₂ + 4 NaOH → ${sub.productFormula} + Na₂CO₃ + 2 NaBr + 2 H₂O`
  return {
    method,
    substrateName: sub.name,
    substrateFormula: sub.formulaUnicode,
    substrateSmiles: sub.smiles,
    substrateCarbons: sub.carbonCount,
    intermediateName: null,
    intermediateFormula: null,
    intermediateSmiles: null,
    intermediateCarbons: null,
    productName: sub.productName,
    productFormula: sub.productFormula,
    productSmiles: sub.productSmiles,
    productCarbons: sub.productCarbons,
    deltaC: -1,
    reagentAbove: mediumLabel,
    reagentBelow: '1,2-migration · −1 C',
    balancedEquation,
    purityVerdict: 'Single pure 1° amine',
    byProducts: 'Na₂CO₃ + 2 NaBr + 2 H₂O',
    mechanisticNote: `1,2-migration moves the ${sub.isAromatic ? 'aryl' : 'alkyl'} group directly from the carbonyl carbon onto nitrogen while the carbonyl carbon departs as Na₂CO₃ (${sub.carbonCount} C → ${sub.productCarbons} C, descent of series). Works for both aliphatic and aromatic amides.`,
    mechanismKind: 'hoffmann',
    summaryText: `Hoffmann bromamide degradation: ${sub.name} (${sub.carbonCount} C) with ${mediumLabel} gives pure 1° ${sub.productName} (${sub.productCarbons} C), −1 C descent.`,
  }
}

// ---------------------------------------------------------------------------------------------
// Mode 2: Target Amine Planner
// ---------------------------------------------------------------------------------------------

export interface PlannerTarget {
  id: 'butan-1-amine' | 'propan-1-amine' | 'aniline' | '2-phenylethanamine'
  name: string
  formulaUnicode: string
  smiles: string
  carbonCount: number
  isAromatic: boolean
  label: string
}

export const PLANNER_TARGETS: readonly PlannerTarget[] = [
  {
    id: 'butan-1-amine',
    name: 'Butan-1-amine',
    formulaUnicode: 'CH₃CH₂CH₂CH₂NH₂',
    smiles: 'CCCCN',
    carbonCount: 4,
    isAromatic: false,
    label: 'Butan-1-amine (4 C)',
  },
  {
    id: 'propan-1-amine',
    name: 'Propan-1-amine',
    formulaUnicode: 'CH₃CH₂CH₂NH₂',
    smiles: 'CCCN',
    carbonCount: 3,
    isAromatic: false,
    label: 'Propan-1-amine (3 C)',
  },
  {
    id: 'aniline',
    name: 'Aniline',
    formulaUnicode: 'C₆H₅NH₂',
    smiles: 'NC1=CC=CC=C1',
    carbonCount: 6,
    isAromatic: true,
    label: 'Aniline (6 C aryl)',
  },
  {
    id: '2-phenylethanamine',
    name: '2-Phenylethanamine',
    formulaUnicode: 'C₆H₅CH₂CH₂NH₂',
    smiles: 'NCCC1=CC=CC=C1',
    carbonCount: 8,
    isAromatic: false,
    label: '2-Phenylethanamine (8 C aralkyl)',
  },
] as const

export type PrecursorKind = 'nitro' | 'alkyl-halide' | 'aryl-halide' | 'amide'

export interface PlannerPrecursor {
  id: string
  name: string
  formulaUnicode: string
  smiles: string
  carbonCount: number
  kind: PrecursorKind
  isAromaticRingHalide?: boolean
  label: string
}

export const PLANNER_PRECURSORS: readonly PlannerPrecursor[] = [
  { id: '1-nitrobutane', name: '1-Nitrobutane', formulaUnicode: 'C₄H₉NO₂', smiles: 'CCCC[N+](=O)[O-]', carbonCount: 4, kind: 'nitro', label: '1-Nitrobutane (4 C nitro)' },
  { id: 'nitrobenzene', name: 'Nitrobenzene', formulaUnicode: 'C₆H₅NO₂', smiles: 'O=[N+]([O-])C1=CC=CC=C1', carbonCount: 6, kind: 'nitro', label: 'Nitrobenzene (6 C aryl nitro)' },
  { id: 'iodoethane', name: 'Iodoethane', formulaUnicode: 'C₂H₅I', smiles: 'CCI', carbonCount: 2, kind: 'alkyl-halide', label: 'Iodoethane (2 C halide)' },
  { id: '1-bromopropane', name: '1-Bromopropane', formulaUnicode: 'C₃H₇Br', smiles: 'CCCBr', carbonCount: 3, kind: 'alkyl-halide', label: '1-Bromopropane (3 C halide)' },
  { id: '1-bromobutane', name: '1-Bromobutane', formulaUnicode: 'C₄H₉Br', smiles: 'CCCCBr', carbonCount: 4, kind: 'alkyl-halide', label: '1-Bromobutane (4 C halide)' },
  { id: 'bromobenzene', name: 'Bromobenzene', formulaUnicode: 'C₆H₅Br', smiles: 'BrC1=CC=CC=C1', carbonCount: 6, kind: 'aryl-halide', isAromaticRingHalide: true, label: 'Bromobenzene (6 C aryl halide)' },
  { id: 'benzyl-chloride', name: 'Benzyl chloride', formulaUnicode: 'C₆H₅CH₂Cl', smiles: 'ClCC1=CC=CC=C1', carbonCount: 7, kind: 'alkyl-halide', label: 'Benzyl chloride (7 C aralkyl halide)' },
  { id: 'butanamide', name: 'Butanamide', formulaUnicode: 'C₃H₇CONH₂', smiles: 'CCCC(=O)N', carbonCount: 4, kind: 'amide', label: 'Butanamide (4 C amide)' },
  { id: 'pentanamide', name: 'Pentanamide', formulaUnicode: 'C₄H₉CONH₂', smiles: 'CCCCC(=O)N', carbonCount: 5, kind: 'amide', label: 'Pentanamide (5 C amide)' },
  { id: 'benzamide', name: 'Benzamide', formulaUnicode: 'C₆H₅CONH₂', smiles: 'NC(=O)C1=CC=CC=C1', carbonCount: 7, kind: 'amide', label: 'Benzamide (7 C aryl amide)' },
] as const

export type PlannerReagentId =
  | 'nitro-fe-hcl'
  | 'nh3-stoich'
  | 'nh3-excess'
  | 'nacn-then-reduce'
  | 'lialh4-h2o'
  | 'gabriel'
  | 'hoffmann'

export interface PlannerReagent {
  id: PlannerReagentId
  label: string
  shortLabel: string
  reagentAbove: string
  reagentBelow: string
}

export const PLANNER_REAGENTS: readonly PlannerReagent[] = [
  { id: 'nitro-fe-hcl', label: 'Fe + HCl (or H₂ / Pd)', shortLabel: 'Fe + HCl / H₂-Pd', reagentAbove: 'Fe + HCl', reagentBelow: 'or H₂ / Pd' },
  { id: 'nh3-stoich', label: '1:1 NH₃ (373 K), then NaOH', shortLabel: '1:1 NH₃ (373 K)', reagentAbove: '1:1 NH₃ (373 K)', reagentBelow: 'then NaOH' },
  { id: 'nh3-excess', label: 'Large excess NH₃ (373 K), then NaOH', shortLabel: 'Excess NH₃ (373 K)', reagentAbove: 'Excess NH₃ (373 K)', reagentBelow: 'then NaOH' },
  { id: 'nacn-then-reduce', label: '(i) NaCN / EtOH  (ii) H₂ / Ni or LiAlH₄', shortLabel: 'NaCN → H₂/Ni', reagentAbove: '(i) NaCN, EtOH', reagentBelow: '(ii) H₂ / Ni or LiAlH₄' },
  { id: 'lialh4-h2o', label: '(i) LiAlH₄  (ii) H₂O', shortLabel: 'LiAlH₄ / H₂O', reagentAbove: '(i) LiAlH₄', reagentBelow: '(ii) H₂O' },
  { id: 'gabriel', label: 'Phthalimide + KOH → NaOH(aq)', shortLabel: 'Gabriel phthalimide', reagentAbove: 'Phthalimide + KOH', reagentBelow: 'then NaOH(aq)' },
  { id: 'hoffmann', label: 'Br₂ + 4 NaOH (Hoffmann)', shortLabel: 'Br₂ + 4 NaOH', reagentAbove: 'Br₂ + 4 NaOH', reagentBelow: '1,2-migration (−1 C)' },
] as const

export interface PlannerOutcome {
  target: PlannerTarget
  precursor: PlannerPrecursor
  reagent: PlannerReagent
  outcomeStatus: 'clean-match' | 'mixture-match' | 'wrong-carbon' | 'wrong-product' | 'blocked' | 'incompatible'
  verdictBadge: string
  formedAmineId: string | null
  formedName: string | null
  formedFormula: string | null
  formedSmiles: string | null
  formedCarbons: number | null
  deltaC: -1 | 0 | 1 | null
  balancedEquation: string
  mechanisticNote: string
  mechanismKind: MechanismVisualKind | 'blocked-general'
  summaryText: string
}

interface ReactionProductInfo {
  id: string
  name: string
  formula: string
  smiles: string
  carbons: number
  deltaC: -1 | 0 | 1
  byProducts: string
  mechanismKind: MechanismVisualKind
}

function predictPlannerProduct(precursor: PlannerPrecursor, reagentId: PlannerReagentId): ReactionProductInfo | { blocked: string } | { incompatible: string } {
  if (precursor.kind === 'aryl-halide') {
    if (reagentId === 'gabriel') {
      return {
        blocked: 'Aryl halides (C₆H₅Br) do not undergo nucleophilic substitution with the phthalimide anion; aniline cannot be made by Gabriel synthesis.',
      }
    }
    if (reagentId === 'nh3-stoich' || reagentId === 'nh3-excess' || reagentId === 'nacn-then-reduce') {
      return {
        blocked: 'The C(sp²)–Br bond in bromobenzene has partial double-bond character and resists nucleophilic substitution under Section 9.4 ammonolysis or ethanolic NaCN conditions.',
      }
    }
    return {
      incompatible: `${precursor.name} is an aryl halide, not a nitro compound or amide, so ${PLANNER_REAGENTS.find((r) => r.id === reagentId)?.shortLabel} does not transform it.`,
    }
  }

  if (precursor.kind === 'nitro') {
    if (reagentId !== 'nitro-fe-hcl') {
      return {
        incompatible: `${precursor.name} carries a –NO₂ group; it requires catalytic hydrogenation (H₂/Pd) or metal/acid reduction (Fe + HCl or Sn + HCl).`,
      }
    }
    if (precursor.id === '1-nitrobutane') {
      return {
        id: 'butan-1-amine',
        name: 'Butan-1-amine',
        formula: 'CH₃CH₂CH₂CH₂NH₂',
        smiles: 'CCCCN',
        carbons: 4,
        deltaC: 0,
        byProducts: '2 H₂O (HCl regenerated from FeCl₂)',
        mechanismKind: 'nitro-fe',
      }
    }
    return {
      id: 'aniline',
      name: 'Aniline',
      formula: 'C₆H₅NH₂',
      smiles: 'NC1=CC=CC=C1',
      carbons: 6,
      deltaC: 0,
      byProducts: '2 H₂O (HCl regenerated from FeCl₂)',
      mechanismKind: 'nitro-fe',
    }
  }

  if (precursor.kind === 'alkyl-halide') {
    if (reagentId === 'nh3-stoich' || reagentId === 'nh3-excess' || reagentId === 'gabriel') {
      const map: Record<string, { id: string; name: string; formula: string; smiles: string; carbons: number }> = {
        iodoethane: { id: 'ethanamine', name: 'Ethanamine', formula: 'C₂H₅NH₂', smiles: 'CCN', carbons: 2 },
        '1-bromopropane': { id: 'propan-1-amine', name: 'Propan-1-amine', formula: 'CH₃CH₂CH₂NH₂', smiles: 'CCCN', carbons: 3 },
        '1-bromobutane': { id: 'butan-1-amine', name: 'Butan-1-amine', formula: 'CH₃CH₂CH₂CH₂NH₂', smiles: 'CCCCN', carbons: 4 },
        'benzyl-chloride': { id: 'phenylmethanamine', name: 'Phenylmethanamine', formula: 'C₆H₅CH₂NH₂', smiles: 'NCC1=CC=CC=C1', carbons: 7 },
      }
      const p = map[precursor.id]
      return {
        ...p,
        deltaC: 0,
        byProducts: reagentId === 'gabriel' ? 'Disodium phthalate + KBr/KCl' : 'NaX + H₂O (plus polyalkylation if 1:1)',
        mechanismKind: reagentId === 'gabriel' ? 'gabriel-ok' : 'ammonolysis',
      }
    }
    if (reagentId === 'nacn-then-reduce') {
      const map: Record<string, { id: string; name: string; formula: string; smiles: string; carbons: number }> = {
        iodoethane: { id: 'propan-1-amine', name: 'Propan-1-amine', formula: 'CH₃CH₂CH₂NH₂', smiles: 'CCCN', carbons: 3 },
        '1-bromopropane': { id: 'butan-1-amine', name: 'Butan-1-amine', formula: 'CH₃CH₂CH₂CH₂NH₂', smiles: 'CCCCN', carbons: 4 },
        '1-bromobutane': { id: 'pentan-1-amine', name: 'Pentan-1-amine', formula: 'CH₃(CH₂)₄NH₂', smiles: 'CCCCCN', carbons: 5 },
        'benzyl-chloride': { id: '2-phenylethanamine', name: '2-Phenylethanamine', formula: 'C₆H₅CH₂CH₂NH₂', smiles: 'NCCC1=CC=CC=C1', carbons: 8 },
      }
      const p = map[precursor.id]
      return {
        ...p,
        deltaC: 1,
        byProducts: 'NaX (cyanide displacement step)',
        mechanismKind: 'nitrile',
      }
    }
    return {
      incompatible: `${precursor.name} is an alkyl halide; amide reagents (LiAlH₄ on CONH₂, or Br₂ + 4 NaOH) do not convert R–X directly into an amine.`,
    }
  }

  // Amide precursors
  if (reagentId === 'lialh4-h2o') {
    const map: Record<string, { id: string; name: string; formula: string; smiles: string; carbons: number }> = {
      butanamide: { id: 'butan-1-amine', name: 'Butan-1-amine', formula: 'CH₃CH₂CH₂CH₂NH₂', smiles: 'CCCCN', carbons: 4 },
      pentanamide: { id: 'pentan-1-amine', name: 'Pentan-1-amine', formula: 'CH₃(CH₂)₄NH₂', smiles: 'CCCCCN', carbons: 5 },
      benzamide: { id: 'phenylmethanamine', name: 'Phenylmethanamine', formula: 'C₆H₅CH₂NH₂', smiles: 'NCC1=CC=CC=C1', carbons: 7 },
    }
    const p = map[precursor.id]
    return {
      ...p,
      deltaC: 0,
      byProducts: 'Al/Li hydroxide workup salts',
      mechanismKind: 'amide',
    }
  }
  if (reagentId === 'hoffmann') {
    const map: Record<string, { id: string; name: string; formula: string; smiles: string; carbons: number }> = {
      butanamide: { id: 'propan-1-amine', name: 'Propan-1-amine', formula: 'CH₃CH₂CH₂NH₂', smiles: 'CCCN', carbons: 3 },
      pentanamide: { id: 'butan-1-amine', name: 'Butan-1-amine', formula: 'CH₃CH₂CH₂CH₂NH₂', smiles: 'CCCCN', carbons: 4 },
      benzamide: { id: 'aniline', name: 'Aniline', formula: 'C₆H₅NH₂', smiles: 'NC1=CC=CC=C1', carbons: 6 },
    }
    const p = map[precursor.id]
    return {
      ...p,
      deltaC: -1,
      byProducts: 'Na₂CO₃ + 2 NaBr + 2 H₂O',
      mechanismKind: 'hoffmann',
    }
  }
  return {
    incompatible: `${precursor.name} is a primary amide (–CONH₂). Reduce it with (i) LiAlH₄ (ii) H₂O (0 C) or degrade it with Br₂ + 4 NaOH (−1 C).`,
  }
}

export function evaluatePlannerChoice(
  targetId: PlannerTarget['id'],
  precursorId: string,
  reagentId: PlannerReagentId
): PlannerOutcome {
  const target = PLANNER_TARGETS.find((t) => t.id === targetId) ?? PLANNER_TARGETS[0]
  const precursor = PLANNER_PRECURSORS.find((p) => p.id === precursorId) ?? PLANNER_PRECURSORS[0]
  const reagent = PLANNER_REAGENTS.find((r) => r.id === reagentId) ?? PLANNER_REAGENTS[0]

  const prediction = predictPlannerProduct(precursor, reagentId)

  if ('blocked' in prediction) {
    return {
      target,
      precursor,
      reagent,
      outcomeStatus: 'blocked',
      verdictBadge: 'Blocked: no SN2 on aryl halide',
      formedAmineId: null,
      formedName: null,
      formedFormula: null,
      formedSmiles: null,
      formedCarbons: null,
      deltaC: null,
      balancedEquation: `${precursor.formulaUnicode} + ${reagent.shortLabel} → No reaction`,
      mechanisticNote: prediction.blocked,
      mechanismKind: reagentId === 'gabriel' ? 'gabriel-blocked' : 'blocked-general',
      summaryText: `Target ${target.name}: ${precursor.name} with ${reagent.shortLabel} is blocked. ${prediction.blocked}`,
    }
  }

  if ('incompatible' in prediction) {
    return {
      target,
      precursor,
      reagent,
      outcomeStatus: 'incompatible',
      verdictBadge: 'Incompatible precursor & reagent',
      formedAmineId: null,
      formedName: null,
      formedFormula: null,
      formedSmiles: null,
      formedCarbons: null,
      deltaC: null,
      balancedEquation: `${precursor.formulaUnicode} + ${reagent.shortLabel} → Functional group mismatch`,
      mechanisticNote: prediction.incompatible,
      mechanismKind: 'blocked-general',
      summaryText: `Target ${target.name}: incompatible pairing. ${prediction.incompatible}`,
    }
  }

  const matched = prediction.id === target.id
  const balancedEquation =
    reagentId === 'hoffmann'
      ? `${precursor.formulaUnicode} + Br₂ + 4 NaOH → ${prediction.formula} + Na₂CO₃ + 2 NaBr + 2 H₂O`
      : reagentId === 'nacn-then-reduce'
        ? `${precursor.formulaUnicode} —(NaCN)→ [Nitrile] —(H₂/Ni or LiAlH₄)→ ${prediction.formula}`
        : `${precursor.formulaUnicode} —(${reagent.shortLabel})→ ${prediction.formula}`

  if (matched) {
    if (reagentId === 'nh3-stoich') {
      return {
        target,
        precursor,
        reagent,
        outcomeStatus: 'mixture-match',
        verdictBadge: 'Mixture: polyalkylation occurs',
        formedAmineId: prediction.id,
        formedName: prediction.name,
        formedFormula: prediction.formula,
        formedSmiles: prediction.smiles,
        formedCarbons: prediction.carbons,
        deltaC: prediction.deltaC,
        balancedEquation,
        mechanisticNote: `1:1 NH₃ produces ${prediction.name} along with 2°, 3°, and quaternary ammonium salt. Switch to Large excess NH₃ or Gabriel phthalimide to isolate clean 1° ${target.name}.`,
        mechanismKind: prediction.mechanismKind,
        summaryText: `Target ${target.name} forms as part of a polyalkylated mixture with 1:1 NH₃.`,
      }
    }
    if (reagentId === 'nh3-excess') {
      return {
        target,
        precursor,
        reagent,
        outcomeStatus: 'mixture-match',
        verdictBadge: 'Target major (trace 2°/3°)',
        formedAmineId: prediction.id,
        formedName: prediction.name,
        formedFormula: prediction.formula,
        formedSmiles: prediction.smiles,
        formedCarbons: prediction.carbons,
        deltaC: prediction.deltaC,
        balancedEquation,
        mechanisticNote: `Large excess NH₃ makes 1° ${prediction.name} the major product with minimal polyalkylation. For zero 2°/3° by-product, use Gabriel phthalimide, amide reduction, nitro reduction, or nitrile ascent.`,
        mechanismKind: prediction.mechanismKind,
        summaryText: `Target ${target.name} is formed as the major 1° product using large excess NH₃ at 373 K.`,
      }
    }
    return {
      target,
      precursor,
      reagent,
      outcomeStatus: 'clean-match',
      verdictBadge: `Clean synthesis of ${target.name}`,
      formedAmineId: prediction.id,
      formedName: prediction.name,
      formedFormula: prediction.formula,
      formedSmiles: prediction.smiles,
      formedCarbons: prediction.carbons,
      deltaC: prediction.deltaC,
      balancedEquation,
      mechanisticNote: `Clean match! ${precursor.name} (${precursor.carbonCount} C) reacts via ${reagent.shortLabel} (${prediction.deltaC > 0 ? '+1 C ascent' : prediction.deltaC < 0 ? '−1 C descent' : '0 C preserved'}) to give pure 1° ${prediction.name} (${prediction.carbons} C).`,
      mechanismKind: prediction.mechanismKind,
      summaryText: `Success: ${precursor.name} with ${reagent.shortLabel} synthesises pure 1° ${target.name} (${prediction.carbons} C).`,
    }
  }

  // Reaction proceeds, but yields a different product or wrong carbon count
  const wrongC = prediction.carbons !== target.carbonCount
  return {
    target,
    precursor,
    reagent,
    outcomeStatus: wrongC ? 'wrong-carbon' : 'wrong-product',
    verdictBadge: wrongC
      ? `Wrong carbon count (${prediction.carbons} C ≠ ${target.carbonCount} C)`
      : `Different amine formed (${prediction.name})`,
    formedAmineId: prediction.id,
    formedName: prediction.name,
    formedFormula: prediction.formula,
    formedSmiles: prediction.smiles,
    formedCarbons: prediction.carbons,
    deltaC: prediction.deltaC,
    balancedEquation,
    mechanisticNote: wrongC
      ? `This reaction gives ${prediction.name} (${prediction.carbons} C), whereas ${target.name} needs ${target.carbonCount} C. Adjust the starting chain length or switch between +1 C nitrile ascent, 0 C preservation, and −1 C Hoffmann descent.`
      : `This combination produces ${prediction.name} (${prediction.formula}), not ${target.name} (${target.formulaUnicode}).`,
    mechanismKind: prediction.mechanismKind,
    summaryText: `${precursor.name} with ${reagent.shortLabel} produces ${prediction.name} (${prediction.carbons} C), not target ${target.name} (${target.carbonCount} C).`,
  }
}

export interface PlannerQuickPreset {
  targetId: PlannerTarget['id']
  label: string
  precursorId: string
  reagentId: PlannerReagentId
}

export const PLANNER_RECOMMENDED_ROUTES: readonly PlannerQuickPreset[] = [
  { targetId: 'butan-1-amine', label: '1-Nitrobutane + Fe/HCl (0 C)', precursorId: '1-nitrobutane', reagentId: 'nitro-fe-hcl' },
  { targetId: 'butan-1-amine', label: '1-Bromopropane + NaCN → H₂/Ni (+1 C)', precursorId: '1-bromopropane', reagentId: 'nacn-then-reduce' },
  { targetId: 'butan-1-amine', label: '1-Bromobutane + Gabriel (0 C)', precursorId: '1-bromobutane', reagentId: 'gabriel' },
  { targetId: 'butan-1-amine', label: 'Pentanamide + Br₂/4 NaOH (−1 C)', precursorId: 'pentanamide', reagentId: 'hoffmann' },
  { targetId: 'propan-1-amine', label: 'Iodoethane + NaCN → H₂/Ni (+1 C)', precursorId: 'iodoethane', reagentId: 'nacn-then-reduce' },
  { targetId: 'propan-1-amine', label: 'Butanamide + Br₂/4 NaOH (−1 C)', precursorId: 'butanamide', reagentId: 'hoffmann' },
  { targetId: 'propan-1-amine', label: '1-Bromopropane + Gabriel (0 C)', precursorId: '1-bromopropane', reagentId: 'gabriel' },
  { targetId: 'aniline', label: 'Nitrobenzene + Fe/HCl (0 C)', precursorId: 'nitrobenzene', reagentId: 'nitro-fe-hcl' },
  { targetId: 'aniline', label: 'Benzamide + Br₂/4 NaOH (−1 C)', precursorId: 'benzamide', reagentId: 'hoffmann' },
  { targetId: '2-phenylethanamine', label: 'Benzyl chloride + NaCN → H₂/Ni (+1 C)', precursorId: 'benzyl-chloride', reagentId: 'nacn-then-reduce' },
] as const
