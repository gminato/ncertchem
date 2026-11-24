import {
  NCERT_9_6_ANILINE_EAS,
  NCERT_9_6_ANILINE_NITRATION_ISOMERS,
  type AnilineNitrationIsomer,
} from './ncert-c12-unit9-data'

/** Step count for Scrolly 1 (aniline-bromination-protection). */
export const BROMINATION_SCROLLY_STEPS = 5

/** Step count for Scrolly 2 (aniline-acid-lewis-traps). */
export const ACID_LEWIS_SCROLLY_STEPS = 5

/** Clamp a Scrolly step index to [0, count - 1]. */
export function clampStep(step: number, count: number): number {
  if (!Number.isFinite(step) || count <= 0) return 0
  return Math.max(0, Math.min(count - 1, Math.trunc(step)))
}

export type AnilineReactionId =
  | 'bromination'
  | 'nitration'
  | 'sulphonation'
  | 'friedel-crafts'

export type ProtectionMode = 'direct' | 'protected'

export type NitrogenStateTone = 'activating' | 'moderated' | 'meta' | 'blocked'

export interface MultiStepDetail {
  stepIndex: 0 | 1 | 2
  shortLabel: string
  heading: string
  reagentAbove: string
  reagentBelow: string
  explanation: string
}

export interface AnilineLabOutcome {
  id: string
  reaction: AnilineReactionId
  mode: ProtectionMode
  supportsProtection: boolean
  hasMultiStep: boolean
  steps: readonly MultiStepDetail[]
  nitrogenStateBadge: string
  nitrogenStateTone: NitrogenStateTone
  conditionsBadge: string
  majorProduct: string
  byProductsOrYield: string
  observation: string
  electronicSummary: string
  nitrationIsomers: readonly AnilineNitrationIsomer[] | null
}

const PROTECTED_BROMINATION_STEPS: readonly MultiStepDetail[] = [
  {
    stepIndex: 0,
    shortLabel: '1. Acetylate',
    heading: 'Protect -NH₂ as acetanilide',
    reagentAbove: '(CH₃CO)₂O',
    reagentBelow: 'Pyridine',
    explanation:
      'Acetic anhydride with pyridine converts aniline into N-phenylethanamide (acetanilide). The nitrogen lone pair now shares resonance with the carbonyl oxygen.',
  },
  {
    stepIndex: 1,
    shortLabel: '2. Brominate',
    heading: 'Selective monobromination at C-4',
    reagentAbove: 'Br₂',
    reagentBelow: 'CH₃COOH',
    explanation:
      'With ring activation moderated and ortho sites sterically shielded by -NHCOCH₃, bromine substitutes cleanly once at the para position to give 4-bromoacetanilide.',
  },
  {
    stepIndex: 2,
    shortLabel: '3. Hydrolyse',
    heading: 'Remove the acetyl protecting group',
    reagentAbove: 'OH⁻ or H⁺',
    reagentBelow: 'Hydrolysis',
    explanation:
      'Alkaline or acidic hydrolysis cleaves the amide bond, restoring the free -NH₂ group to isolate pure 4-bromoaniline.',
  },
]

const PROTECTED_NITRATION_STEPS: readonly MultiStepDetail[] = [
  {
    stepIndex: 0,
    shortLabel: '1. Acetylate',
    heading: 'Protect -NH₂ as acetanilide',
    reagentAbove: '(CH₃CO)₂O',
    reagentBelow: 'Pyridine',
    explanation:
      'Acetylation converts strongly basic aniline into far less basic acetanilide, preventing protonation to a meta-directing ammonium ion in strong acid.',
  },
  {
    stepIndex: 1,
    shortLabel: '2. Nitrate',
    heading: 'Clean para nitration at 288 K',
    reagentAbove: 'HNO₃, H₂SO₄',
    reagentBelow: '288 K',
    explanation:
      'Because -NHCOCH₃ resists protonation and stays ortho/para-directing, nitration at 288 K yields p-nitroacetanilide as the major product.',
  },
  {
    stepIndex: 2,
    shortLabel: '3. Hydrolyse',
    heading: 'Liberate p-nitroaniline',
    reagentAbove: 'OH⁻ or H⁺',
    reagentBelow: 'Hydrolysis',
    explanation:
      'Hydrolysis removes the acetyl shield cleanly, giving p-nitroaniline without the 47% meta impurity or tarry oxidation.',
  },
]

const SULPHONATION_STEPS: readonly MultiStepDetail[] = [
  {
    stepIndex: 0,
    shortLabel: '1. Salt',
    heading: 'Acid-base salt formation',
    reagentAbove: 'Conc. H₂SO₄',
    reagentBelow: 'Acid-base',
    explanation:
      'Aniline first reacts with concentrated sulphuric acid to form the ionic salt anilinium hydrogensulphate (C₆H₅NH₃⁺ HSO₄⁻).',
  },
  {
    stepIndex: 1,
    shortLabel: '2. Heat',
    heading: 'Thermal sulphonation at 453-473 K',
    reagentAbove: 'H₂SO₄',
    reagentBelow: '453-473 K',
    explanation:
      'Heating anilinium hydrogensulphate at 453-473 K produces p-aminobenzenesulphonic acid (sulphanilic acid) as the major product.',
  },
  {
    stepIndex: 2,
    shortLabel: '3. Zwitterion',
    heading: 'Internal proton transfer equilibrium',
    reagentAbove: 'H⁺ transfer',
    reagentBelow: 'Equilibrium',
    explanation:
      'The acidic -SO₃H group transfers a proton internally to the basic -NH₂ group, establishing equilibrium with the dipolar zwitterion ⁺H₃N-C₆H₄-SO₃⁻.',
  },
]

/**
 * Resolves the complete chemistry state and readouts for the Aniline EAS Lab
 * from the NCERT Section 9.6.7 dataset.
 */
export function resolveAnilineLabOutcome(
  reaction: AnilineReactionId,
  mode: ProtectionMode,
): AnilineLabOutcome {
  if (reaction === 'bromination') {
    if (mode === 'direct') {
      const rec = NCERT_9_6_ANILINE_EAS.find((r) => r.id === 'aniline-direct-bromination')!
      return {
        id: rec.id,
        reaction,
        mode,
        supportsProtection: true,
        hasMultiStep: false,
        steps: [],
        nitrogenStateBadge: 'Strongly Activating (-NH₂)',
        nitrogenStateTone: 'activating',
        conditionsBadge: 'Br₂ / H₂O, Room temp',
        majorProduct: '2,4,6-Tribromoaniline',
        byProductsOrYield: '3 HBr (3 mol Br₂ consumed per mol aniline)',
        observation: 'Immediate white precipitate of 2,4,6-tribromoaniline; no Lewis acid needed.',
        electronicSummary:
          'Five-structure resonance pushes high electron density (δ−) onto C-2, C-4, and C-6, driving instant trisubstitution.',
        nitrationIsomers: null,
      }
    }
    const rec = NCERT_9_6_ANILINE_EAS.find((r) => r.id === 'aniline-protected-bromination')!
    return {
      id: rec.id,
      reaction,
      mode,
      supportsProtection: true,
      hasMultiStep: true,
      steps: PROTECTED_BROMINATION_STEPS,
      nitrogenStateBadge: 'Moderated o/p Director (-NHCOCH₃)',
      nitrogenStateTone: 'moderated',
      conditionsBadge: '(CH₃CO)₂O / Pyridine; Br₂ / CH₃COOH; OH⁻ or H⁺',
      majorProduct: '4-Bromoaniline (via 4-bromoacetanilide)',
      byProductsOrYield: 'Controlled monosubstitution (para major)',
      observation: 'Clean single bromination at C-4; ortho sites remain sterically hindered.',
      electronicSummary:
        'Amide resonance (>N̈-C(=O)CH₃ ⟷ >N⁺=C(O⁻)CH₃) withdraws part of the N lone pair onto oxygen, dialing down ring activation.',
      nitrationIsomers: null,
    }
  }

  if (reaction === 'nitration') {
    if (mode === 'direct') {
      const rec = NCERT_9_6_ANILINE_EAS.find((r) => r.id === 'aniline-direct-nitration')!
      return {
        id: rec.id,
        reaction,
        mode,
        supportsProtection: true,
        hasMultiStep: false,
        steps: [],
        nitrogenStateBadge: 'Protonated Meta Director (-NH₃⁺)',
        nitrogenStateTone: 'meta',
        conditionsBadge: 'Conc. HNO₃ + conc. H₂SO₄, 288 K',
        majorProduct: '51% p-Nitroaniline + 47% m-Nitroaniline + 2% o-Nitroaniline',
        byProductsOrYield: 'Plus dark tarry oxidation products',
        observation: 'Nearly half the nitroaniline is meta because strong acid protonates -NH₂ to -NH₃⁺.',
        electronicSummary:
          'Anilinium ion (C₆H₅NH₃⁺) has no lone pair on N and carries a full positive charge, withdrawing electrons and directing NO₂⁺ to the meta position.',
        nitrationIsomers: NCERT_9_6_ANILINE_NITRATION_ISOMERS,
      }
    }
    const rec = NCERT_9_6_ANILINE_EAS.find((r) => r.id === 'aniline-protected-nitration')!
    return {
      id: rec.id,
      reaction,
      mode,
      supportsProtection: true,
      hasMultiStep: true,
      steps: PROTECTED_NITRATION_STEPS,
      nitrogenStateBadge: 'Moderated o/p Director (-NHCOCH₃)',
      nitrogenStateTone: 'moderated',
      conditionsBadge: '(CH₃CO)₂O / Pyridine; HNO₃ + H₂SO₄ (288 K); OH⁻ or H⁺',
      majorProduct: 'p-Nitroaniline (via p-nitroacetanilide)',
      byProductsOrYield: 'Clean para selectivity; avoids 47% meta split',
      observation: 'Acetanilide resists protonation and oxidation, isolating p-nitroaniline cleanly.',
      electronicSummary:
        'Delocalisation onto carbonyl oxygen makes acetanilide far less basic than aniline, keeping the substituent ortho/para-directing in acid.',
      nitrationIsomers: null,
    }
  }

  if (reaction === 'sulphonation') {
    const rec = NCERT_9_6_ANILINE_EAS.find((r) => r.id === 'aniline-sulphonation')!
    return {
      id: rec.id,
      reaction,
      mode: 'direct',
      supportsProtection: false,
      hasMultiStep: true,
      steps: SULPHONATION_STEPS,
      nitrogenStateBadge: 'Salt → Zwitterion (⁺H₃N-C₆H₄-SO₃⁻)',
      nitrogenStateTone: 'moderated',
      conditionsBadge: 'Conc. H₂SO₄, then heat 453-473 K',
      majorProduct: 'Sulphanilic acid (p-aminobenzenesulphonic acid)',
      byProductsOrYield: 'Equilibrium with dipolar zwitterion',
      observation: 'First forms anilinium hydrogensulphate salt; heating at 453-473 K yields sulphanilic acid.',
      electronicSummary:
        'Internal proton transfer between acidic -SO₃H and basic -NH₂ locks sulphanilic acid in equilibrium with its dipolar zwitterion.',
      nitrationIsomers: null,
    }
  }

  const rec = NCERT_9_6_ANILINE_EAS.find((r) => r.id === 'aniline-friedel-crafts-failure')!
  return {
    id: rec.id,
    reaction,
    mode: 'direct',
    supportsProtection: false,
    hasMultiStep: false,
    steps: [],
    nitrogenStateBadge: 'Blocked Lewis Salt (-NH₂⁺-AlCl₃⁻)',
    nitrogenStateTone: 'blocked',
    conditionsBadge: 'R-X or RCOCl + anhydrous AlCl₃',
    majorProduct: 'No Friedel-Crafts substitution product',
    byProductsOrYield: 'Acid-base salt complex (C₆H₅NH₂⁺-AlCl₃⁻)',
    observation: 'Reaction stops completely: aniline coordinates to the AlCl₃ catalyst instead of reacting on the ring.',
    electronicSummary:
      'Nitrogen donates its lone pair to the Lewis acid AlCl₃, acquiring a positive charge that strongly deactivates the benzene ring.',
    nitrationIsomers: null,
  }
}

export const REACTION_TABS: readonly { id: AnilineReactionId; label: string }[] = [
  { id: 'bromination', label: 'Bromination' },
  { id: 'nitration', label: 'Nitration' },
  { id: 'sulphonation', label: 'Sulphonation' },
  { id: 'friedel-crafts', label: 'Friedel-Crafts' },
]
