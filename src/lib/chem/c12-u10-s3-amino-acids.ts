import {
  NCERT_10_2_2_AMINO_ACID_PROPERTIES,
  NCERT_TABLE_10_2,
  type AminoAcidClass,
  type AminoAcidRecord,
} from './ncert-c12-unit10-data'
import { SMath } from '@/lib/stable-math'

export type AminoAcidFilterId =
  | 'all'
  | 'essential'
  | 'non-essential'
  | 'neutral'
  | 'acidic'
  | 'basic'

export interface AminoAcidFilterOption {
  readonly id: AminoAcidFilterId
  readonly label: string
  readonly count: number
}

export const AMINO_ACID_FILTERS: readonly AminoAcidFilterOption[] = [
  { id: 'all', label: 'All (20)', count: NCERT_TABLE_10_2.length },
  {
    id: 'essential',
    label: 'Essential* (10)',
    count: NCERT_TABLE_10_2.filter((a) => a.essential).length,
  },
  {
    id: 'non-essential',
    label: 'Non-essential (10)',
    count: NCERT_TABLE_10_2.filter((a) => !a.essential).length,
  },
  {
    id: 'neutral',
    label: 'Neutral (15)',
    count: NCERT_TABLE_10_2.filter((a) => a.acidBaseClass === 'neutral').length,
  },
  {
    id: 'acidic',
    label: 'Acidic (2)',
    count: NCERT_TABLE_10_2.filter((a) => a.acidBaseClass === 'acidic').length,
  },
  {
    id: 'basic',
    label: 'Basic (3)',
    count: NCERT_TABLE_10_2.filter((a) => a.acidBaseClass === 'basic').length,
  },
] as const

export function filterAminoAcids(filterId: AminoAcidFilterId): readonly AminoAcidRecord[] {
  switch (filterId) {
    case 'essential':
      return NCERT_TABLE_10_2.filter((a) => a.essential)
    case 'non-essential':
      return NCERT_TABLE_10_2.filter((a) => !a.essential)
    case 'neutral':
      return NCERT_TABLE_10_2.filter((a) => a.acidBaseClass === 'neutral')
    case 'acidic':
      return NCERT_TABLE_10_2.filter((a) => a.acidBaseClass === 'acidic')
    case 'basic':
      return NCERT_TABLE_10_2.filter((a) => a.acidBaseClass === 'basic')
    case 'all':
    default:
      return NCERT_TABLE_10_2
  }
}

export function getAminoAcidByCode(threeLetter: string): AminoAcidRecord {
  const found = NCERT_TABLE_10_2.find((a) => a.threeLetter === threeLetter)
  return found ?? NCERT_TABLE_10_2[0]
}

export interface SideChainIonisationSpec {
  readonly kind: 'none' | 'acidic' | 'basic'
  readonly pKa: number | null
  readonly protonatedLabel: string
  readonly deprotonatedLabel: string
  readonly note: string | null
}

export interface AminoAcidPkaProfile {
  readonly pKaCooh: number
  readonly pKaNh3: number
  readonly sideChain: SideChainIonisationSpec
}

const DEFAULT_PKA_COOH = 2.1
const DEFAULT_PKA_NH3 = 9.6

const SIDE_CHAIN_IONISATION_MAP: Readonly<Record<string, SideChainIonisationSpec>> = {
  Asp: {
    kind: 'acidic',
    pKa: 4.0,
    protonatedLabel: '−COOH (0)',
    deprotonatedLabel: '−COO⁻ (−1)',
    note: 'Side-chain carboxyl group (pKa ≈ 4.0)',
  },
  Glu: {
    kind: 'acidic',
    pKa: 4.0,
    protonatedLabel: '−COOH (0)',
    deprotonatedLabel: '−COO⁻ (−1)',
    note: 'Side-chain carboxyl group (pKa ≈ 4.0)',
  },
  His: {
    kind: 'basic',
    pKa: 6.0,
    protonatedLabel: 'Imidazolium⁺ (+1)',
    deprotonatedLabel: 'Imidazole (0)',
    note: 'Imidazole nitrogen (pKa ≈ 6.0)',
  },
  Cys: {
    kind: 'acidic',
    pKa: 8.3,
    protonatedLabel: '−SH (0)',
    deprotonatedLabel: '−S⁻ (−1)',
    note: 'Weakly acidic thiol group (pKa ≈ 8.3)',
  },
  Tyr: {
    kind: 'acidic',
    pKa: 10.1,
    protonatedLabel: '−OH (0)',
    deprotonatedLabel: '−O⁻ (−1)',
    note: 'Weakly acidic phenolic group (pKa ≈ 10.1)',
  },
  Lys: {
    kind: 'basic',
    pKa: 10.5,
    protonatedLabel: '−NH₃⁺ (+1)',
    deprotonatedLabel: '−NH₂ (0)',
    note: 'Terminal side-chain amine (pKa ≈ 10.5)',
  },
  Arg: {
    kind: 'basic',
    pKa: 12.5,
    protonatedLabel: 'Guanidinium⁺ (+1)',
    deprotonatedLabel: 'Guanidine (0)',
    note: 'Strongly basic guanidino group (pKa ≈ 12.5)',
  },
}

const NON_IONISABLE_SIDE_CHAIN: SideChainIonisationSpec = {
  kind: 'none',
  pKa: null,
  protonatedLabel: 'Non-ionisable (0)',
  deprotonatedLabel: 'Non-ionisable (0)',
  note: null,
}

export function getPkaProfile(aa: AminoAcidRecord): AminoAcidPkaProfile {
  return {
    pKaCooh: DEFAULT_PKA_COOH,
    pKaNh3: DEFAULT_PKA_NH3,
    sideChain: SIDE_CHAIN_IONISATION_MAP[aa.threeLetter] ?? NON_IONISABLE_SIDE_CHAIN,
  }
}

export function clampPh(ph: number): number {
  const clamped = Math.min(14, Math.max(0, ph))
  return Math.round(clamped * 10) / 10
}

/** Fraction of an acidic group (HA -> A- + H+) that is deprotonated (charge -1). */
export function acidicDeprotonatedFraction(ph: number, pKa: number): number {
  return 1 / (1 + SMath.pow(10, pKa - ph))
}

/** Fraction of a basic group (BH+ -> B + H+) that is protonated (charge +1). */
export function basicProtonatedFraction(ph: number, pKa: number): number {
  return 1 / (1 + SMath.pow(10, ph - pKa))
}

export type ReagentAction = 'none' | 'acid' | 'base'

export interface IonisationSnapshot {
  readonly pH: number
  readonly pI: number
  readonly continuousNetCharge: number
  readonly dominantNetCharge: number
  readonly alphaCoohCharge: -1 | 0
  readonly alphaNhCharge: 0 | 1
  readonly sideChainCharge: -1 | 0 | 1
  readonly alphaNhLabel: string
  readonly alphaCoohLabel: string
  readonly sideChainLabel: string
  readonly speciesLabel: string
  readonly isZwitterion: boolean
  readonly amphotericEquation: string
  readonly regimeNote: string
}

export function computeContinuousNetCharge(aa: AminoAcidRecord, ph: number): number {
  const profile = getPkaProfile(aa)
  const coohCharge = -acidicDeprotonatedFraction(ph, profile.pKaCooh)
  const nhCharge = basicProtonatedFraction(ph, profile.pKaNh3)
  let rCharge = 0
  if (profile.sideChain.kind === 'acidic' && profile.sideChain.pKa !== null) {
    rCharge = -acidicDeprotonatedFraction(ph, profile.sideChain.pKa)
  } else if (profile.sideChain.kind === 'basic' && profile.sideChain.pKa !== null) {
    rCharge = basicProtonatedFraction(ph, profile.sideChain.pKa)
  }
  return coohCharge + nhCharge + rCharge
}

export function computeIsoelectricPh(aa: AminoAcidRecord): number {
  let lo = 0
  let hi = 14
  for (let i = 0; i < 48; i++) {
    const mid = (lo + hi) / 2
    if (computeContinuousNetCharge(aa, mid) > 0) {
      lo = mid
    } else {
      hi = mid
    }
  }
  return Math.round(((lo + hi) / 2) * 100) / 100
}

export function formatChargeSigned(q: number): string {
  if (q > 0) return `+${q}`
  if (q < 0) return `−${Math.abs(q)}`
  return '0'
}

export function evaluateAminoAcidAtPh(
  aa: AminoAcidRecord,
  rawPh: number,
  lastReagent: ReagentAction = 'none'
): IonisationSnapshot {
  const pH = clampPh(rawPh)
  const profile = getPkaProfile(aa)
  const pI = computeIsoelectricPh(aa)
  const continuousNetCharge = computeContinuousNetCharge(aa, pH)

  const alphaCoohCharge: -1 | 0 = pH >= profile.pKaCooh ? -1 : 0
  const alphaNhCharge: 0 | 1 = pH <= profile.pKaNh3 ? 1 : 0

  let sideChainCharge: -1 | 0 | 1 = 0
  if (profile.sideChain.kind === 'acidic' && profile.sideChain.pKa !== null) {
    sideChainCharge = pH >= profile.sideChain.pKa ? -1 : 0
  } else if (profile.sideChain.kind === 'basic' && profile.sideChain.pKa !== null) {
    sideChainCharge = pH <= profile.sideChain.pKa ? 1 : 0
  }

  const dominantNetCharge = alphaCoohCharge + alphaNhCharge + sideChainCharge
  const isProline = aa.threeLetter === 'Pro'

  const alphaNhLabel =
    alphaNhCharge === 1
      ? isProline
        ? '>NH₂⁺ (+1)'
        : '−NH₃⁺ (+1)'
      : isProline
        ? '>NH (0)'
        : '−NH₂ (0)'

  const alphaCoohLabel = alphaCoohCharge === -1 ? '−COO⁻ (−1)' : '−COOH (0)'

  const sideChainLabel =
    profile.sideChain.kind === 'none'
      ? `${aa.sideChainR} (0)`
      : sideChainCharge !== 0
        ? profile.sideChain.kind === 'acidic'
          ? profile.sideChain.deprotonatedLabel
          : profile.sideChain.protonatedLabel
        : profile.sideChain.kind === 'acidic'
          ? profile.sideChain.protonatedLabel
          : profile.sideChain.deprotonatedLabel

  const isZwitterion = dominantNetCharge === 0

  const speciesLabel =
    dominantNetCharge === 2
      ? 'Dication (+2)'
      : dominantNetCharge === 1
        ? 'Cation (+1)'
        : dominantNetCharge === 0
          ? 'Zwitterion (net 0)'
          : dominantNetCharge === -1
            ? 'Anion (−1)'
            : 'Dianion (−2)'

  const amphotericEquation = buildAmphotericEquation(aa, dominantNetCharge, lastReagent)
  const regimeNote = buildRegimeNote(aa, pH, dominantNetCharge, pI, profile)

  return {
    pH,
    pI,
    continuousNetCharge,
    dominantNetCharge,
    alphaCoohCharge,
    alphaNhCharge,
    sideChainCharge,
    alphaNhLabel,
    alphaCoohLabel,
    sideChainLabel,
    speciesLabel,
    isZwitterion,
    amphotericEquation,
    regimeNote,
  }
}

function buildAmphotericEquation(
  aa: AminoAcidRecord,
  netCharge: number,
  lastReagent: ReagentAction
): string {
  const isProline = aa.threeLetter === 'Pro'
  const profile = getPkaProfile(aa)
  const hasAcidicSideChain = profile.sideChain.kind === 'acidic'
  const isBasic = aa.acidBaseClass === 'basic'

  if (netCharge >= 1) {
    if (isProline) {
      return 'Pro(−NH₂⁺, −COO⁻) + H⁺ ⇌ Pro(−NH₂⁺, −COOH)  [+1 cation]'
    }
    if (isBasic && netCharge === 2) {
      return `${aa.threeLetter}(+1) + H⁺ ⇌ ${aa.threeLetter}(+2 dication)`
    }
    if (isBasic && netCharge === 1) {
      return `${aa.threeLetter}(0) + H⁺ ⇌ ${aa.threeLetter}(+1 cation)`
    }
    if (aa.acidBaseClass === 'acidic' && netCharge === 1) {
      return `${aa.threeLetter}(0 zwitterion) + H⁺ ⇌ ${aa.threeLetter}(+1 cation)`
    }
    return 'R−CH(NH₃⁺)−COO⁻ + H⁺ ⇌ R−CH(NH₃⁺)−COOH'
  }

  if (netCharge <= -1) {
    if (isProline) {
      return 'Pro(−NH₂⁺, −COO⁻) + OH⁻ ⇌ Pro(−NH, −COO⁻) + H₂O  [−1 anion]'
    }
    if (hasAcidicSideChain && netCharge === -2) {
      return `${aa.threeLetter}(−1) + OH⁻ ⇌ ${aa.threeLetter}(−2 dianion) + H₂O`
    }
    if ((hasAcidicSideChain || isBasic) && netCharge === -1) {
      return `${aa.threeLetter}(0) + OH⁻ ⇌ ${aa.threeLetter}(−1 anion) + H₂O`
    }
    return 'R−CH(NH₃⁺)−COO⁻ + OH⁻ ⇌ R−CH(NH₂)−COO⁻ + H₂O'
  }

  if (lastReagent === 'acid') {
    if (isProline) {
      return 'Pro(−NH₂⁺, −COO⁻) + H⁺ ⇌ Pro(−NH₂⁺, −COOH)  [+1 cation]'
    }
    if (isBasic) {
      return `${aa.threeLetter}(0) + H⁺ ⇌ ${aa.threeLetter}(+1 cation)`
    }
    if (aa.acidBaseClass === 'acidic') {
      return `${aa.threeLetter}(0 zwitterion) + H⁺ ⇌ ${aa.threeLetter}(+1 cation)`
    }
    return 'R−CH(NH₃⁺)−COO⁻ + H⁺ ⇌ R−CH(NH₃⁺)−COOH'
  }

  if (lastReagent === 'base') {
    if (isProline) {
      return 'Pro(−NH₂⁺, −COO⁻) + OH⁻ ⇌ Pro(−NH, −COO⁻) + H₂O  [−1 anion]'
    }
    if (isBasic) {
      return `${aa.threeLetter}(+1) + OH⁻ ⇌ ${aa.threeLetter}(0 zwitterion) + H₂O`
    }
    if (hasAcidicSideChain) {
      return `${aa.threeLetter}(0) + OH⁻ ⇌ ${aa.threeLetter}(−1 anion) + H₂O`
    }
    return 'R−CH(NH₃⁺)−COO⁻ + OH⁻ ⇌ R−CH(NH₂)−COO⁻ + H₂O'
  }

  if (isProline) {
    return 'Pro(−NH, −COOH) ⇌ Pro(−NH₂⁺, −COO⁻)  [internal proton transfer]'
  }
  return `${NCERT_10_2_2_AMINO_ACID_PROPERTIES.zwitterIon.neutralFormUnicode} ⇌ ${NCERT_10_2_2_AMINO_ACID_PROPERTIES.zwitterIon.zwitterIonUnicode}`
}

function buildRegimeNote(
  aa: AminoAcidRecord,
  pH: number,
  netCharge: number,
  pI: number,
  profile: AminoAcidPkaProfile
): string {
  if (netCharge === 0) {
    return `${aa.name} sits in its net-zero dipolar zwitterion form (pI ≈ ${pI.toFixed(2)}); opposite poles attract electrostatically in crystals and hydrate readily in water.`
  }
  if (netCharge >= 1) {
    return `Below pH ${profile.pKaCooh.toFixed(1)} (or with protonated basic R), excess H⁺ drives ${aa.threeLetter} into a cationic form (net ${formatChargeSigned(netCharge)}).`
  }
  if (profile.sideChain.kind === 'acidic' && netCharge === -2) {
    return `At pH ${pH.toFixed(1)}, both the backbone and the side chain (${profile.sideChain.note}) are deprotonated, giving net charge −2.`
  }
  return `Above pH ${profile.pKaNh3.toFixed(1)} (or with deprotonated acidic R), base abstracts H⁺ to yield a net negative anion (net ${formatChargeSigned(netCharge)}).`
}

export interface TitrationPoint {
  readonly pH: number
  readonly netCharge: number
}

export function buildTitrationCurve(aa: AminoAcidRecord, steps = 70): readonly TitrationPoint[] {
  const pts: TitrationPoint[] = []
  for (let i = 0; i <= steps; i++) {
    const pH = (i / steps) * 14
    pts.push({ pH, netCharge: computeContinuousNetCharge(aa, pH) })
  }
  return pts
}

export function formatClassLabel(cls: AminoAcidClass): string {
  if (cls === 'acidic') return 'Acidic'
  if (cls === 'basic') return 'Basic'
  return 'Neutral'
}

export function formatChiralityLabel(aa: AminoAcidRecord): string {
  return aa.opticallyActive
    ? 'Chiral / Optically active (L-configuration)'
    : 'Achiral / Optically inactive (Glycine)'
}
