import {
  NCERT_10_2_3_PROTEIN_SHAPES,
  NCERT_10_2_3_PROTEIN_STRUCTURES,
  NCERT_10_2_4_DENATURATION,
  NCERT_TABLE_10_2,
} from './ncert-c12-unit10-data'

export type ProteinPresetId = 'egg-albumin' | 'milk-casein' | 'haemoglobin' | 'keratin'

export interface ProteinPresetSpec {
  id: ProteinPresetId
  label: string
  shortLabel: string
  shapeType: 'fibrous' | 'globular'
  shapeLabel: string
  hasQuaternary: boolean
  biologicalRole: string
  occurrence: string
  nativeSolubility: string
  denaturedSolubility: string
  tempNativeMaxK: number
  tempDenatureK: number
  phLowDenature: number
  phLowNative: number
  phHighNative: number
  phHighDenature: number
  hasDisulphide: boolean
}

const FIBROUS_SHAPE = NCERT_10_2_3_PROTEIN_SHAPES[0]
const GLOBULAR_SHAPE = NCERT_10_2_3_PROTEIN_SHAPES[1]

export const PROTEIN_PRESETS: readonly ProteinPresetSpec[] = [
  {
    id: 'egg-albumin',
    label: 'Egg-white albumin (Globular)',
    shortLabel: 'Egg-white albumin',
    shapeType: 'globular',
    shapeLabel: GLOBULAR_SHAPE.label,
    hasQuaternary: false,
    biologicalRole: 'Aqueous globular protein in raw egg white',
    occurrence: GLOBULAR_SHAPE.examples[1].occurrence,
    nativeSolubility: 'Soluble in water',
    denaturedSolubility: 'Coagulated (insoluble white gel/solid)',
    tempNativeMaxK: 335,
    tempDenatureK: 340,
    phLowDenature: 4.4,
    phLowNative: 5.5,
    phHighNative: 9.0,
    phHighDenature: 9.9,
    hasDisulphide: true,
  },
  {
    id: 'milk-casein',
    label: 'Milk protein (pH curdling)',
    shortLabel: 'Milk protein',
    shapeType: 'globular',
    shapeLabel: GLOBULAR_SHAPE.label,
    hasQuaternary: false,
    biologicalRole: 'Dispersed milk protein sensitive to lactic-acid pH drop',
    occurrence: 'Milk dispersion (casein / whey)',
    nativeSolubility: 'Dispersed / soluble in neutral milk',
    denaturedSolubility: 'Curdled (insoluble solid curds)',
    tempNativeMaxK: 342,
    tempDenatureK: 355,
    phLowDenature: 4.8,
    phLowNative: 6.2,
    phHighNative: 7.8,
    phHighDenature: 9.6,
    hasDisulphide: false,
  },
  {
    id: 'haemoglobin',
    label: 'Haemoglobin (4° Quaternary)',
    shortLabel: 'Haemoglobin (4°)',
    shapeType: 'globular',
    shapeLabel: 'Globular (4° multi-subunit)',
    hasQuaternary: true,
    biologicalRole: '4-subunit cooperative O₂ carrier with 4 haeme groups (Fig. 10.4)',
    occurrence: 'Red blood cells (2 α + 2 β subunits)',
    nativeSolubility: 'Soluble in water (intact tetramer)',
    denaturedSolubility: 'Unfolded / precipitated (subunits dissociated)',
    tempNativeMaxK: 328,
    tempDenatureK: 345,
    phLowDenature: 4.8,
    phLowNative: 5.8,
    phHighNative: 8.6,
    phHighDenature: 9.6,
    hasDisulphide: false,
  },
  {
    id: 'keratin',
    label: 'Keratin (Fibrous)',
    shortLabel: 'Keratin (Fibrous)',
    shapeType: 'fibrous',
    shapeLabel: FIBROUS_SHAPE.label,
    hasQuaternary: false,
    biologicalRole: 'Tough parallel polypeptide cable cross-linked by −S−S− bonds',
    occurrence: FIBROUS_SHAPE.examples[0].occurrence,
    nativeSolubility: 'Insoluble in water (fibrous cable)',
    denaturedSolubility: 'Insoluble in water (H-bonds perturbed, −S−S− persists)',
    tempNativeMaxK: 360,
    tempDenatureK: 376,
    phLowDenature: 2.2,
    phLowNative: 3.0,
    phHighNative: 11.0,
    phHighDenature: 11.8,
    hasDisulphide: true,
  },
] as const

export interface SequenceResidue {
  position: number
  threeLetter: string
  name: string
  sideChainR: string
  acidBaseClass: 'neutral' | 'acidic' | 'basic'
  isMutatedSlot: boolean
}

function findAminoAcid(threeLetter: string) {
  const found = NCERT_TABLE_10_2.find((item) => item.threeLetter === threeLetter)
  if (!found) throw new Error(`Missing amino acid ${threeLetter} in NCERT_TABLE_10_2`)
  return found
}

const NATIVE_CHAIN_CODES = ['Gly', 'Ala', 'Cys', 'Glu', 'Lys', 'Val'] as const
const MUTATED_CHAIN_CODES = ['Gly', 'Ala', 'Cys', 'Val', 'Lys', 'Val'] as const

export function getSequenceChain(mutated: boolean): readonly SequenceResidue[] {
  const codes = mutated ? MUTATED_CHAIN_CODES : NATIVE_CHAIN_CODES
  return codes.map((code, idx) => {
    const rec = findAminoAcid(code)
    return {
      position: idx + 1,
      threeLetter: rec.threeLetter,
      name: rec.name,
      sideChainR: rec.sideChainR,
      acidBaseClass: rec.acidBaseClass,
      isMutatedSlot: mutated && idx === 3,
    }
  })
}

export interface StabilisingForceStatus {
  name: string
  status: 'Intact' | 'Weakened' | 'Disrupted'
  note: string
}

export interface ProteinLabState {
  preset: ProteinPresetSpec
  temperatureK: number
  ph: number
  mutated: boolean
  primaryPct: number
  primaryStatusLabel: string
  secondaryPct: number
  tertiaryPct: number
  quaternaryPct: number | null
  biologicalActivityPct: number
  unfoldFraction: number
  quaternaryDissociation: number
  solubilityState: string
  stateSummary: string
  stressTrigger: 'none' | 'heat' | 'acid' | 'alkali' | 'mixed'
  isDenatured: boolean
  activeForces: readonly StabilisingForceStatus[]
  sequence: readonly SequenceResidue[]
  mutationBanner: string | null
}

function clamp01(value: number): number {
  if (value <= 0) return 0
  if (value >= 1) return 1
  return value
}

function ramp(value: number, low: number, high: number): number {
  if (high <= low) return value >= high ? 1 : 0
  return clamp01((value - low) / (high - low))
}

export function getProteinPreset(id: ProteinPresetId): ProteinPresetSpec {
  return PROTEIN_PRESETS.find((item) => item.id === id) ?? PROTEIN_PRESETS[0]
}

function buildStateSummary(params: {
  preset: ProteinPresetSpec
  mutated: boolean
  combinedStress: number
  unfoldFraction: number
  quaternaryDissociation: number
  stressTrigger: ProteinLabState['stressTrigger']
}): string {
  const { preset, mutated, combinedStress, unfoldFraction, quaternaryDissociation, stressTrigger } = params

  if (preset.id === 'keratin') {
    if (combinedStress > 0.2) {
      return mutated
        ? 'Primary sequence altered (Glu → Val) and extreme stress perturbs H-bonds, while covalent −S−S− bridges and peptide links persist'
        : 'Extreme stress perturbs H-bonds, while covalent −S−S− bridges and 1° peptide links persist'
    }
    return mutated
      ? 'Primary sequence altered (Glu → Val): different fibrous protein formed while H-bonds and −S−S− bridges remain un-denatured'
      : 'Native fibrous cable: parallel chains locked by H-bonds and covalent −S−S− bridges'
  }

  if (preset.id === 'haemoglobin' && quaternaryDissociation >= 0.85 && unfoldFraction < 0.75) {
    return mutated
      ? 'Primary sequence altered (Glu → Val) and 4° quaternary subunits dissociated: cooperative O₂ transport lost while 1° peptide links stay unbroken'
      : '4° quaternary subunits dissociated: cooperative O₂ transport lost while 1° chains stay intact'
  }

  if (combinedStress >= 0.85) {
    const intactClause = mutated ? 'altered 1° sequence unbroken' : '1° sequence intact'
    if (preset.id === 'egg-albumin' && (stressTrigger === 'heat' || stressTrigger === 'mixed')) {
      return `${mutated ? 'Primary sequence altered (Glu → Val) + thermal' : 'Thermal'} coagulation (like boiled egg white): 2°/3° destroyed, ${intactClause}`
    }
    if (preset.id === 'milk-casein' && stressTrigger === 'acid') {
      return `${mutated ? 'Primary sequence altered (Glu → Val) + acid' : 'Acid'} curdling (like lactic acid in milk): 2°/3° destroyed, ${intactClause}`
    }
    const denatPrefix = NCERT_10_2_4_DENATURATION.examples[0].cause.includes('Heat') ? 'Denatured state' : 'Denatured'
    return `${mutated ? 'Primary sequence altered (Glu → Val) + ' : ''}${denatPrefix}: helices uncoiled & globules unfolded; ${mutated ? 'altered 1° sequence unbroken' : '1° sequence 100% intact'}`
  }

  if (combinedStress > 0.15 || quaternaryDissociation > 0.2) {
    return mutated
      ? 'Primary sequence altered (Glu → Val); hydrogen bonds also weakening as folds begin to unravel'
      : 'Hydrogen bonds weakening: higher folds beginning to unravel'
  }

  if (mutated) {
    const foldLabel = preset.hasQuaternary ? '2°/3°/4°' : '2°/3°'
    return `Primary sequence altered (Glu → Val): different protein formed while ${foldLabel} folds remain un-denatured`
  }

  return `Native state: ${preset.biologicalRole}`
}

/** Evaluates structural integrity, solubility, active forces, and 1° identity for the Protein Lab. */
export function evaluateProteinLab(params: {
  presetId: ProteinPresetId
  temperatureK: number
  ph: number
  mutated: boolean
}): ProteinLabState {
  const preset = getProteinPreset(params.presetId)
  const T = Math.min(380, Math.max(290, params.temperatureK))
  const ph = Math.min(12, Math.max(2, params.ph))
  const mutated = params.mutated

  const heatStress = ramp(T, preset.tempNativeMaxK, preset.tempDenatureK)
  const acidStress = ph < preset.phLowNative ? ramp(preset.phLowNative - ph, 0, preset.phLowNative - preset.phLowDenature) : 0
  const baseStress = ph > preset.phHighNative ? ramp(ph - preset.phHighNative, 0, preset.phHighDenature - preset.phHighNative) : 0
  const phStress = Math.max(acidStress, baseStress)
  const combinedStress = clamp01(Math.max(heatStress, phStress, clamp01(heatStress * 0.65 + phStress * 0.65)))

  let stressTrigger: ProteinLabState['stressTrigger'] = 'none'
  if (combinedStress > 0.05) {
    if (heatStress > 0.1 && phStress > 0.1) stressTrigger = 'mixed'
    else if (heatStress >= acidStress && heatStress >= baseStress) stressTrigger = 'heat'
    else if (acidStress >= baseStress) stressTrigger = 'acid'
    else stressTrigger = 'alkali'
  }

  let secondaryPct = 100
  let tertiaryPct = 100
  let quaternaryPct: number | null = preset.hasQuaternary ? 100 : null
  let unfoldFraction = combinedStress
  let quaternaryDissociation = 0

  if (preset.id === 'haemoglobin') {
    const qHeat = ramp(T, 328, 338)
    const qAcid = ph < 5.8 ? ramp(5.8 - ph, 0, 0.8) : 0
    const qBase = ph > 8.6 ? ramp(ph - 8.6, 0, 0.8) : 0
    quaternaryDissociation = clamp01(Math.max(qHeat, qAcid, qBase))
    quaternaryPct = Math.round((1 - quaternaryDissociation) * 100)

    const fHeat = ramp(T, 334, 345)
    const fAcid = ph < 5.4 ? ramp(5.4 - ph, 0, 0.8) : 0
    const fBase = ph > 9.0 ? ramp(ph - 9.0, 0, 0.8) : 0
    unfoldFraction = clamp01(Math.max(fHeat, fAcid, fBase))
    tertiaryPct = Math.round((1 - unfoldFraction) * 100)
    secondaryPct = Math.round((1 - clamp01(unfoldFraction * 0.92)) * 100)
    if (unfoldFraction >= 0.98) secondaryPct = 0
  } else if (preset.id === 'keratin') {
    // Disulphide (-S-S-) cross-links prevent total collapse; H-bonds perturb above 360 K or pH < 3 / > 11.
    unfoldFraction = clamp01(combinedStress * 0.65)
    secondaryPct = Math.round(100 - combinedStress * 70)
    tertiaryPct = Math.round(100 - combinedStress * 55)
  } else {
    tertiaryPct = Math.round((1 - combinedStress) * 100)
    secondaryPct = Math.round((1 - clamp01((combinedStress - 0.05) / 0.95)) * 100)
    if (combinedStress >= 0.98) secondaryPct = 0
  }

  // Primary (1°) structure is never broken by temperature/pH denaturation (NCERT 10.2.4).
  const primaryPct = 100
  const primaryStatusLabel = mutated
    ? 'Sequence altered (Glu → Val): Different protein!'
    : '100% Intact (−CO−NH− covalent bonds preserved)'

  const rawActivity = preset.hasQuaternary
    ? Math.round((1 - quaternaryDissociation) * (1 - unfoldFraction) * 100)
    : preset.id === 'keratin'
      ? Math.round(100 - combinedStress * 45)
      : Math.round((1 - combinedStress) * 100)
  const biologicalActivityPct = mutated ? 0 : rawActivity

  const isDenatured = combinedStress >= 0.85 || quaternaryDissociation >= 0.85

  let solubilityState = preset.nativeSolubility
  if (preset.id === 'keratin') {
    solubilityState = combinedStress > 0.2 ? preset.denaturedSolubility : preset.nativeSolubility
  } else if (combinedStress >= 0.85) {
    solubilityState = preset.denaturedSolubility
  } else if (combinedStress > 0.15 || quaternaryDissociation > 0.25) {
    solubilityState = 'Partially unfolded / destabilised'
  }

  const stateSummary = buildStateSummary({
    preset,
    mutated,
    combinedStress,
    unfoldFraction,
    quaternaryDissociation,
    stressTrigger,
  })

  const hBondStatus: StabilisingForceStatus['status'] =
    combinedStress >= 0.75 ? 'Disrupted' : combinedStress > 0.15 ? 'Weakened' : 'Intact'
  const electroStatus: StabilisingForceStatus['status'] =
    phStress >= 0.65 || combinedStress >= 0.8 ? 'Disrupted' : phStress > 0.15 || combinedStress > 0.2 ? 'Weakened' : 'Intact'
  const vdwStatus: StabilisingForceStatus['status'] =
    unfoldFraction >= 0.75 ? 'Disrupted' : unfoldFraction > 0.2 ? 'Weakened' : 'Intact'

  const baseForces = NCERT_10_2_3_PROTEIN_STRUCTURES[2].stabilisingForces ?? [
    'Hydrogen bonds',
    'Disulphide linkages',
    'van der Waals forces',
    'Electrostatic forces of attraction',
  ]

  const activeForces: StabilisingForceStatus[] = [
    {
      name: baseForces[0],
      status: hBondStatus,
      note: hBondStatus === 'Intact' ? 'Stabilising 2° helices & sheets' : 'Disrupted by heat / pH shift',
    },
    ...(preset.hasDisulphide
      ? [
          {
            name: `${baseForces[1]} (−S−S−)`,
            status: 'Intact' as const,
            note: 'Covalent cross-links survive mild heat & pH',
          },
        ]
      : []),
    {
      name: baseForces[2],
      status: vdwStatus,
      note: vdwStatus === 'Intact' ? 'Hydrophobic core packed' : 'Core exposed on unfolding',
    },
    {
      name: baseForces[3],
      status: electroStatus,
      note: electroStatus === 'Intact' ? '+ / − side-chain pairs locked' : 'Protonation / thermal energy separates pairs',
    },
  ]

  const mutationBanner = mutated
    ? 'Primary (1°) sequence altered (Glu → Val) → Different protein formed!'
    : null

  return {
    preset,
    temperatureK: T,
    ph,
    mutated,
    primaryPct,
    primaryStatusLabel,
    secondaryPct,
    tertiaryPct,
    quaternaryPct,
    biologicalActivityPct,
    unfoldFraction,
    quaternaryDissociation,
    solubilityState,
    stateSummary,
    stressTrigger,
    isDenatured,
    activeForces,
    sequence: getSequenceChain(mutated),
    mutationBanner,
  }
}
