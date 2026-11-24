import {
  NCERT_9_6_REACTIONS,
  NCERT_9_7_TO_9_8_DIAZONIUM,
  NCERT_9_9_DIAZONIUM_REACTIONS,
} from './ncert-c12-unit9-data'

export type AmineSubstrateId = 'aniline' | 'ethanamine'
export type HclEquivalents = 0 | 1 | 2
export type CounterIonState = 'aq-cl' | 'dry-cl' | 'bf4'

export type StabilityStatusKind =
  | 'unreacted'
  | 'incomplete'
  | 'frozen'
  | 'stable-cold'
  | 'stable-rt'
  | 'hydrolysing'
  | 'unstable-alkyl'
  | 'dry-hazard'

export type StatusTone = 'success' | 'accent' | 'caution' | 'danger'

export interface AmineSubstrateOption {
  value: AmineSubstrateId
  label: string
  name: string
  formula: string
  amineClass: '1° aromatic' | '1° aliphatic'
  cationFormula: string
}

export const AMINE_SUBSTRATES: readonly AmineSubstrateOption[] = [
  {
    value: 'aniline',
    label: 'Aniline (C₆H₅NH₂, 1° aromatic)',
    name: 'Aniline',
    formula: 'C₆H₅NH₂',
    amineClass: '1° aromatic',
    cationFormula: 'C₆H₅N₂⁺',
  },
  {
    value: 'ethanamine',
    label: 'Ethanamine (C₂H₅NH₂, 1° aliphatic)',
    name: 'Ethanamine',
    formula: 'C₂H₅NH₂',
    amineClass: '1° aliphatic',
    cationFormula: 'C₂H₅N₂⁺',
  },
] as const

export const HCL_OPTIONS: readonly { value: `${HclEquivalents}`; equiv: HclEquivalents; label: string }[] = [
  { value: '0', equiv: 0, label: '0 equiv HCl' },
  { value: '1', equiv: 1, label: '1 equiv HCl' },
  { value: '2', equiv: 2, label: '2 equiv HCl' },
] as const

export const COUNTER_STATE_OPTIONS: readonly { value: CounterIonState; label: string }[] = [
  { value: 'aq-cl', label: 'Cl⁻ in aqueous solution' },
  { value: 'dry-cl', label: 'Cl⁻ dried solid' },
  { value: 'bf4', label: 'BF₄⁻ via HBF₄ addition' },
] as const

export const DIAZONIUM_TEMP_RANGE = {
  min: 268,
  max: 310,
  defaultK: 275,
  windowMin: NCERT_9_7_TO_9_8_DIAZONIUM.stability.temperatureRangeK[0],
  windowMax: NCERT_9_7_TO_9_8_DIAZONIUM.stability.temperatureRangeK[1],
  hydrolysisK:
    NCERT_9_9_DIAZONIUM_REACTIONS.find((r) => r.id === 'replacement-oh-hydrolysis')?.temperatureK ?? 283,
  roomTempK: 298,
} as const

export interface FlaskVisualState {
  liquidTone: 'clear' | 'slush' | 'warm' | 'bubbling' | 'dry'
  hasIceBath: boolean
  hasSlushCrystals: boolean
  hasPrecipitate: boolean
  hasDryCrystals: boolean
  n2BubblesIntensity: 0 | 1 | 2
  temperatureK: number
  inDiazotisationWindow: boolean
  schematicMode: 'resonance-4' | 'alkyl-0' | 'no-hno2' | 'incomplete-hcl'
}

export interface DiazoniumLabOutcome {
  substrate: AmineSubstrateOption
  hclEquiv: HclEquivalents
  temperatureK: number
  counterState: CounterIonState
  statusKind: StabilityStatusKind
  statusLabel: string
  statusTone: StatusTone
  solubilityAndState: string
  resonanceCount: 0 | 4
  resonanceSummary: string
  equation: string
  mechanisticNote: string
  flaskVisual: FlaskVisualState
}

export function clampTemperatureK(tempK: number): number {
  const rounded = Math.round(tempK)
  return Math.min(DIAZONIUM_TEMP_RANGE.max, Math.max(DIAZONIUM_TEMP_RANGE.min, rounded))
}

const ARYL_RESONANCE_COUNT = NCERT_9_7_TO_9_8_DIAZONIUM.stability.arenediazoniumResonanceStructures

/**
 * Evaluates diazotisation stoichiometry, thermal window, substrate class, and counter-ion fate
 * using NCERT Class 12 Unit 9 Sections 9.6(5), 9.7, 9.8, and 9.9(A)(5) rules.
 */
export function evaluateDiazoniumLab(
  substrateId: AmineSubstrateId,
  hclEquiv: HclEquivalents,
  rawTemperatureK: number,
  counterState: CounterIonState
): DiazoniumLabOutcome {
  const substrate = AMINE_SUBSTRATES.find((s) => s.value === substrateId) ?? AMINE_SUBSTRATES[0]
  const T = clampTemperatureK(rawTemperatureK)
  const inWindow = T >= DIAZONIUM_TEMP_RANGE.windowMin && T <= DIAZONIUM_TEMP_RANGE.windowMax
  const isFrozen = T < DIAZONIUM_TEMP_RANGE.windowMin
  const hasIceBath = T <= 282

  // Rule 1: 0 equiv HCl -> no HNO2 forms
  if (hclEquiv === 0) {
    return {
      substrate,
      hclEquiv,
      temperatureK: T,
      counterState,
      statusKind: 'unreacted',
      statusLabel: 'No HNO₂ formed (unreacted amine)',
      statusTone: 'caution',
      solubilityAndState:
        counterState === 'dry-cl'
          ? 'No diazonium salt formed to dry (0 equiv HCl)'
          : counterState === 'bf4'
            ? 'No diazonium salt formed; HBF₄ exchange needs prior diazotisation'
            : isFrozen
              ? 'Slushy mixture (< 273 K); no reaction without HCl'
              : `${substrate.formula} + NaNO₂(aq) unreacted (no HNO₂ formed)`,
      resonanceCount: 0,
      resonanceSummary: '0 diazonium resonance structures (no -N₂⁺ group formed without HCl).',
      equation: `${substrate.formula} + NaNO₂ + 0 HCl -> No HNO₂ generated (amine unreacted)`,
      mechanisticNote:
        'Nitrous acid (HNO₂) cannot be stored and must be generated in situ from NaNO₂ + HCl. With 0 equiv HCl, nitrite stays unprotonated and no reaction occurs.',
      flaskVisual: {
        liquidTone: isFrozen ? 'slush' : 'clear',
        hasIceBath,
        hasSlushCrystals: isFrozen,
        hasPrecipitate: false,
        hasDryCrystals: false,
        n2BubblesIntensity: 0,
        temperatureK: T,
        inDiazotisationWindow: inWindow,
        schematicMode: 'no-hno2',
      },
    }
  }

  // Rule 2: 1 equiv HCl -> generates HNO2, lacks 2nd equivalent for protonation & Cl-
  if (hclEquiv === 1) {
    return {
      substrate,
      hclEquiv,
      temperatureK: T,
      counterState,
      statusKind: 'incomplete',
      statusLabel: 'Incomplete (needs 2nd equiv HCl)',
      statusTone: 'caution',
      solubilityAndState:
        counterState === 'dry-cl'
          ? 'Incomplete diazotisation; no isolable chloride solid formed'
          : counterState === 'bf4'
            ? 'Incomplete diazotisation; cannot precipitate BF₄⁻ salt yet'
            : isFrozen
              ? 'Frozen aqueous mixture (< 273 K); lacks 2nd HCl equivalent'
              : 'In situ HNO₂ formed, but lacks 2nd HCl equiv for full diazotisation',
      resonanceCount: 0,
      resonanceSummary: '0 diazonium resonance structures (incomplete reaction without the 2nd HCl equivalent).',
      equation: `NaNO₂ + 1 HCl -> HNO₂ + NaCl  (2nd HCl equiv needed for ${substrate.formula})`,
      mechanisticNote:
        'Diazotisation consumes 2 moles of HCl per mole of amine: the first generates HNO₂ from NaNO₂, while the second protonates HNO₂ and supplies the Cl⁻ counter-ion.',
      flaskVisual: {
        liquidTone: isFrozen ? 'slush' : 'clear',
        hasIceBath,
        hasSlushCrystals: isFrozen,
        hasPrecipitate: false,
        hasDryCrystals: false,
        n2BubblesIntensity: 0,
        temperatureK: T,
        inDiazotisationWindow: inWindow,
        schematicMode: 'incomplete-hcl',
      },
    }
  }

  // Rule 3: 2 equiv HCl + Ethanamine (1° aliphatic)
  if (substrate.value === 'ethanamine') {
    const aliphaticNcert = NCERT_9_6_REACTIONS.find((r) => r.id === 'nitrous-acid-aliphatic')
    const coreMechanism =
      'Ethanamine has an sp³ alkyl carbon with no π orbitals. Its alkyldiazonium ion cannot delocalise the +1 charge and immediately loses N₂ gas to form ethanol.'
    return {
      substrate,
      hclEquiv,
      temperatureK: T,
      counterState,
      statusKind: 'unstable-alkyl',
      statusLabel: 'Immediate collapse (N₂ gas evolved)',
      statusTone: 'danger',
      solubilityAndState:
        counterState === 'dry-cl'
          ? 'Cannot be dried: [C₂H₅N₂⁺Cl⁻] loses N₂ instantly in cold solution'
          : counterState === 'bf4'
            ? 'Cannot isolate BF₄⁻ salt: [C₂H₅N₂⁺Cl⁻] collapses to C₂H₅OH + N₂↑ first'
            : isFrozen
              ? 'Slush (< 273 K); any transient C₂H₅N₂⁺ still loses N₂ immediately'
              : 'Aqueous ethanol (C₂H₅OH) solution with vigorous N₂↑ gas evolution',
      resonanceCount: 0,
      resonanceSummary:
        '0 ring resonance contributors: positive charge stays locked on nitrogen beside the sp³ ethyl carbon.',
      equation: 'C₂H₅NH₂ + NaNO₂ + 2 HCl -> [C₂H₅N₂⁺Cl⁻] -> C₂H₅OH + N₂↑ + NaCl + HCl + H₂O',
      mechanisticNote: aliphaticNcert?.diagnosticNote
        ? `${coreMechanism} ${aliphaticNcert.diagnosticNote}`
        : coreMechanism,
      flaskVisual: {
        liquidTone: isFrozen ? 'slush' : 'bubbling',
        hasIceBath,
        hasSlushCrystals: isFrozen,
        hasPrecipitate: false,
        hasDryCrystals: false,
        n2BubblesIntensity: isFrozen ? 1 : 2,
        temperatureK: T,
        inDiazotisationWindow: inWindow,
        schematicMode: 'alkyl-0',
      },
    }
  }

  // Rule 4: 2 equiv HCl + Aniline (1° aromatic)
  if (counterState === 'dry-cl') {
    return {
      substrate,
      hclEquiv,
      temperatureK: T,
      counterState,
      statusKind: 'dry-hazard',
      statusLabel: 'Dry solid decomposes easily (unsafe to store)',
      statusTone: 'danger',
      solubilityAndState:
        'Colourless crystalline solid (dry state) · readily water-soluble, but decomposes easily when dried',
      resonanceCount: ARYL_RESONANCE_COUNT,
      resonanceSummary:
        '4 resonance contributors stabilise C₆H₅N₂⁺ in cold water, but removing water leaves an unstable dry lattice.',
      equation: 'C₆H₅N₂⁺Cl⁻ (dry solid) -> Rapid decomposition (N₂↑ loss; do not store dry)',
      mechanisticNote:
        'Benzenediazonium chloride decomposes easily in the dry state. Chemists keep it dissolved in the 273-278 K ice bath and use the freshly prepared solution at once.',
      flaskVisual: {
        liquidTone: 'dry',
        hasIceBath: false,
        hasSlushCrystals: false,
        hasPrecipitate: false,
        hasDryCrystals: true,
        n2BubblesIntensity: 1,
        temperatureK: T,
        inDiazotisationWindow: inWindow,
        schematicMode: 'resonance-4',
      },
    }
  }

  if (counterState === 'bf4') {
    if (isFrozen) {
      return {
        substrate,
        hclEquiv,
        temperatureK: T,
        counterState,
        statusKind: 'frozen',
        statusLabel: 'Below 273 K: aqueous bath freezes/slushes',
        statusTone: 'caution',
        solubilityAndState:
          'Frozen aqueous slush (< 273 K) · warm into 273-278 K first, then add HBF₄ to precipitate',
        resonanceCount: ARYL_RESONANCE_COUNT,
        resonanceSummary:
          '4 resonance contributors disperse +1 charge over inner N, ortho C-2, para C-4, and ortho C-6.',
        equation: 'C₆H₅NH₂ + NaNO₂ + 2 HCl (T < 273 K) -> Frozen slush (needs 273-278 K before HBF₄)',
        mechanisticNote:
          'Diazotisation requires a liquid aqueous ice bath at 273-278 K before HBF₄ can exchange Cl⁻ for BF₄⁻.',
        flaskVisual: {
          liquidTone: 'slush',
          hasIceBath: true,
          hasSlushCrystals: true,
          hasPrecipitate: false,
          hasDryCrystals: false,
          n2BubblesIntensity: 0,
          temperatureK: T,
          inDiazotisationWindow: false,
          schematicMode: 'resonance-4',
        },
      }
    }

    return {
      substrate,
      hclEquiv,
      temperatureK: T,
      counterState,
      statusKind: 'stable-rt',
      statusLabel:
        T >= 293
          ? 'Water-insoluble precipitate · stable at room temperature'
          : 'Precipitated C₆H₅N₂⁺BF₄⁻ · stable at room temperature',
      statusTone: 'success',
      solubilityAndState:
        'Water insoluble · precipitated C₆H₅N₂⁺BF₄⁻ solid (formed at 273-278 K, stable at 298 K)',
      resonanceCount: ARYL_RESONANCE_COUNT,
      resonanceSummary:
        '4 resonance contributors stabilise C₆H₅N₂⁺, and the large poorly hydrated BF₄⁻ ion precipitates a room-temperature-stable salt.',
      equation: 'C₆H₅N₂⁺Cl⁻(aq) + HBF₄ -> C₆H₅N₂⁺BF₄⁻(s)↓ + HCl',
      mechanisticNote:
        'Adding fluoroboric acid (HBF₄) after 273-278 K diazotisation precipitates water-insoluble benzenediazonium fluoroborate, which stays stable even at room temperature (298 K).',
      flaskVisual: {
        liquidTone: T > 278 ? 'warm' : 'clear',
        hasIceBath,
        hasSlushCrystals: false,
        hasPrecipitate: true,
        hasDryCrystals: false,
        n2BubblesIntensity: 0,
        temperatureK: T,
        inDiazotisationWindow: inWindow,
        schematicMode: 'resonance-4',
      },
    }
  }

  // counterState === 'aq-cl' with 2 equiv HCl + Aniline
  if (isFrozen) {
    return {
      substrate,
      hclEquiv,
      temperatureK: T,
      counterState,
      statusKind: 'frozen',
      statusLabel: 'Below 273 K: aqueous mixture freezes/slushes',
      statusTone: 'caution',
      solubilityAndState:
        'Frozen aqueous slush (< 273 K) · below the 273-278 K diazotisation window',
      resonanceCount: ARYL_RESONANCE_COUNT,
      resonanceSummary:
        '4 resonance contributors stabilise C₆H₅N₂⁺ in cold water, but below 273 K the aqueous bath freezes.',
      equation: 'C₆H₅NH₂ + NaNO₂ + 2 HCl (T < 273 K) -> Frozen aqueous slush (keep at 273-278 K)',
      mechanisticNote:
        'Below 273 K water freezes into slush, slowing mixing. Maintain 273-278 K (0-5 °C) for clean diazotisation.',
      flaskVisual: {
        liquidTone: 'slush',
        hasIceBath: true,
        hasSlushCrystals: true,
        hasPrecipitate: false,
        hasDryCrystals: false,
        n2BubblesIntensity: 0,
        temperatureK: T,
        inDiazotisationWindow: false,
        schematicMode: 'resonance-4',
      },
    }
  }

  if (inWindow) {
    return {
      substrate,
      hclEquiv,
      temperatureK: T,
      counterState,
      statusKind: 'stable-cold',
      statusLabel: 'Stable cold aqueous C₆H₅N₂⁺Cl⁻',
      statusTone: 'success',
      solubilityAndState:
        'Readily soluble in water · clear cold aqueous solution (273-278 K, use immediately)',
      resonanceCount: ARYL_RESONANCE_COUNT,
      resonanceSummary:
        '4 resonance contributors disperse the +1 charge over inner N and the ortho (C-2, C-6) and para (C-4) carbons.',
      equation: 'C₆H₅NH₂ + NaNO₂ + 2 HCl -> C₆H₅N₂⁺Cl⁻(aq) + NaCl + 2 H₂O  (273-278 K)',
      mechanisticNote:
        'Resonance delocalisation across the benzene π system stabilises C₆H₅N₂⁺ briefly in cold solution (273-278 K). Because Cl⁻ is small and hydrated, the salt stays soluble and ready for reaction.',
      flaskVisual: {
        liquidTone: 'clear',
        hasIceBath: true,
        hasSlushCrystals: false,
        hasPrecipitate: false,
        hasDryCrystals: false,
        n2BubblesIntensity: 0,
        temperatureK: T,
        inDiazotisationWindow: true,
        schematicMode: 'resonance-4',
      },
    }
  }

  // T > 278 K in aqueous Cl- solution -> hydrolysis with N2 bubbles to phenol
  return {
    substrate,
    hclEquiv,
    temperatureK: T,
    counterState,
    statusKind: 'hydrolysing',
    statusLabel: 'Reacts with water on warming (N₂↑ to phenol)',
    statusTone: 'danger',
    solubilityAndState:
      'Warm aqueous solution (> 278 K) · reacts with H₂O to evolve N₂ gas and form phenol (C₆H₅OH)',
    resonanceCount: ARYL_RESONANCE_COUNT,
    resonanceSummary:
      '4 resonance contributors slow loss in the cold, but warming above 278 K drives N₂ departure.',
    equation: 'C₆H₅N₂⁺Cl⁻(aq) + H₂O -> C₆H₅OH + N₂↑ + HCl  (> 278 K)',
    mechanisticNote:
      `Above 278 K (especially by ${DIAZONIUM_TEMP_RANGE.hydrolysisK} K), water displaces the -N₂⁺ leaving group as nitrogen gas, hydrolysing benzenediazonium chloride to phenol.`,
    flaskVisual: {
      liquidTone: 'bubbling',
      hasIceBath,
      hasSlushCrystals: false,
      hasPrecipitate: false,
      hasDryCrystals: false,
      n2BubblesIntensity: T >= 285 ? 2 : 1,
      temperatureK: T,
      inDiazotisationWindow: false,
      schematicMode: 'resonance-4',
    },
  }
}
