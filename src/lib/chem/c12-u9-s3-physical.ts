/**
 * Class 12 Unit 9, Section 9.5: Physical Properties of Amines.
 *
 * Pure chemistry data, phase-transition rules, H-bond donor/acceptor accounting,
 * and accessible summaries sourced directly from `ncert-c12-unit9-data.ts`
 * (Table 9.2, Fig. 9.2, Section 9.5). Unprinted boiling points are never fabricated.
 */

import type { MolGraph } from './molecule-graph'
import { parseSmiles } from './molecule-parse'
import {
  NCERT_9_3_TEXT_AMINES,
  NCERT_9_5_PHYSICAL_PROPERTIES,
  NCERT_TABLE_9_1,
  NCERT_TABLE_9_2,
} from './ncert-c12-unit9-data'

export const ROOM_TEMP_K = 298
export const BP_TEMP_MIN_K = 280
export const BP_TEMP_MAX_K = 410
export const BP_PRESET_TEMPS_K = [298, 320, 360] as const

export const EN_NITROGEN = NCERT_9_5_PHYSICAL_PROPERTIES.electronegativity.nitrogen
export const EN_OXYGEN = NCERT_9_5_PHYSICAL_PROPERTIES.electronegativity.oxygen

export type AmineSimMode = 'boiling' | 'solubility'
export type BoilingFilterId = 'all' | 'isomeric-amines'
export type AnilineStorageState = 'fresh' | 'air-stored'

export type Table92CompoundId =
  | 'butan-1-amine'
  | 'n-ethylethanamine'
  | 'n-n-dimethylethanamine'
  | '2-methylbutane'
  | 'butan-1-ol'

export type PureForceKind = 'h-bond-oh' | 'h-bond-nh' | 'dipole' | 'dispersion'

export interface Table92Compound {
  id: Table92CompoundId
  slNo: 1 | 2 | 3 | 4 | 5
  name: string
  shortLabel: string
  formulaUnicode: string
  compoundClass: '1° amine' | '2° amine' | '3° amine' | 'alkane' | 'alcohol'
  isIsomericAmine: boolean
  molarMass: number
  bpK: number
  printedBp: string
  smiles: string
  graph: MolGraph
  donorsPerMolecule: 0 | 1 | 2
  acceptorsPerMolecule: 0 | 1 | 2
  heteroatomEN: number | null
  forceKind: PureForceKind
  dominantForce: string
  associationNote: string
  stateAtRoomTemp: 'Liquid' | 'Gas'
}

function mustFind<T>(items: readonly T[], predicate: (item: T) => boolean, label: string): T {
  const found = items.find(predicate)
  if (!found) throw new Error(`Missing NCERT Unit 9 entry: ${label}`)
  return found
}

const t92Butan1Amine = mustFind(NCERT_TABLE_9_2, (r) => r.slNo === 1, 'Table 9.2 row 1')
const t92Diethylamine = mustFind(NCERT_TABLE_9_2, (r) => r.slNo === 2, 'Table 9.2 row 2')
const t92Dimethylethanamine = mustFind(NCERT_TABLE_9_2, (r) => r.slNo === 3, 'Table 9.2 row 3')
const t92Methylbutane = mustFind(NCERT_TABLE_9_2, (r) => r.slNo === 4, 'Table 9.2 row 4')
const t92Butan1Ol = mustFind(NCERT_TABLE_9_2, (r) => r.slNo === 5, 'Table 9.2 row 5')

const methanamineEntry = mustFind(NCERT_9_3_TEXT_AMINES, (r) => r.iupac === 'Methanamine', 'Methanamine')
const ethanamineEntry = mustFind(NCERT_TABLE_9_1, (r) => r.iupac === 'Ethanamine', 'Ethanamine')
const anilineEntry = mustFind(NCERT_TABLE_9_1, (r) => r.common === 'Aniline', 'Aniline')

export const TABLE_9_2_GAPS = {
  alcoholVsPrimaryAmineK: Number((t92Butan1Ol.bpK - t92Butan1Amine.bpK).toFixed(1)),
  isomericAmineSpreadK: Number((t92Butan1Amine.bpK - t92Dimethylethanamine.bpK).toFixed(1)),
  primaryVsSecondaryK: Number((t92Butan1Amine.bpK - t92Diethylamine.bpK).toFixed(1)),
  secondaryVsTertiaryK: Number((t92Diethylamine.bpK - t92Dimethylethanamine.bpK).toFixed(1)),
  tertiaryVsAlkaneK: Number((t92Dimethylethanamine.bpK - t92Methylbutane.bpK).toFixed(1)),
} as const

export const TABLE_9_2_COMPOUNDS: readonly Table92Compound[] = [
  {
    id: 'butan-1-amine',
    slNo: t92Butan1Amine.slNo,
    name: t92Butan1Amine.name,
    shortLabel: '1° Butan-1-amine',
    formulaUnicode: t92Butan1Amine.unicode,
    compoundClass: t92Butan1Amine.compoundClass,
    isIsomericAmine: true,
    molarMass: t92Butan1Amine.molarMass,
    bpK: t92Butan1Amine.bpK,
    printedBp: t92Butan1Amine.printedBp,
    smiles: t92Butan1Amine.smiles,
    graph: parseSmiles(t92Butan1Amine.smiles),
    donorsPerMolecule: 2,
    acceptorsPerMolecule: 1,
    heteroatomEN: EN_NITROGEN,
    forceKind: 'h-bond-nh',
    dominantForce: 'Extensive N-H···N H-bonding + dipole + dispersion',
    associationNote: 'Two N-H hydrogens and one N lone pair weave a 2D intermolecular H-bond network.',
    stateAtRoomTemp: 'Liquid',
  },
  {
    id: 'n-ethylethanamine',
    slNo: t92Diethylamine.slNo,
    name: t92Diethylamine.name,
    shortLabel: '2° (C₂H₅)₂NH',
    formulaUnicode: t92Diethylamine.unicode,
    compoundClass: t92Diethylamine.compoundClass,
    isIsomericAmine: true,
    molarMass: t92Diethylamine.molarMass,
    bpK: t92Diethylamine.bpK,
    printedBp: t92Diethylamine.printedBp,
    smiles: t92Diethylamine.smiles,
    graph: parseSmiles(t92Diethylamine.smiles),
    donorsPerMolecule: 1,
    acceptorsPerMolecule: 1,
    heteroatomEN: EN_NITROGEN,
    forceKind: 'h-bond-nh',
    dominantForce: 'Moderate N-H···N H-bonding + dipole + dispersion',
    associationNote: 'Only one N-H hydrogen remains, giving less extensive association than 1° amines.',
    stateAtRoomTemp: 'Liquid',
  },
  {
    id: 'n-n-dimethylethanamine',
    slNo: t92Dimethylethanamine.slNo,
    name: t92Dimethylethanamine.name,
    shortLabel: '3° C₂H₅N(CH₃)₂',
    formulaUnicode: t92Dimethylethanamine.unicode,
    compoundClass: t92Dimethylethanamine.compoundClass,
    isIsomericAmine: true,
    molarMass: t92Dimethylethanamine.molarMass,
    bpK: t92Dimethylethanamine.bpK,
    printedBp: t92Dimethylethanamine.printedBp,
    smiles: t92Dimethylethanamine.smiles,
    graph: parseSmiles(t92Dimethylethanamine.smiles),
    donorsPerMolecule: 0,
    acceptorsPerMolecule: 1,
    heteroatomEN: EN_NITROGEN,
    forceKind: 'dipole',
    dominantForce: 'C-N dipole-dipole + dispersion (no N-H···N H-bonds)',
    associationNote: 'Zero N-H hydrogens: no intermolecular H-bonding between pure 3° amine molecules.',
    stateAtRoomTemp: 'Liquid',
  },
  {
    id: '2-methylbutane',
    slNo: t92Methylbutane.slNo,
    name: t92Methylbutane.name,
    shortLabel: 'Alkane (72 u)',
    formulaUnicode: t92Methylbutane.unicode,
    compoundClass: t92Methylbutane.compoundClass,
    isIsomericAmine: false,
    molarMass: t92Methylbutane.molarMass,
    bpK: t92Methylbutane.bpK,
    printedBp: t92Methylbutane.printedBp,
    smiles: t92Methylbutane.smiles,
    graph: parseSmiles(t92Methylbutane.smiles),
    donorsPerMolecule: 0,
    acceptorsPerMolecule: 0,
    heteroatomEN: null,
    forceKind: 'dispersion',
    dominantForce: 'Weak van der Waals dispersion only',
    associationNote: 'Nonpolar C-C and C-H bonds leave only weak dispersion forces.',
    stateAtRoomTemp: 'Liquid',
  },
  {
    id: 'butan-1-ol',
    slNo: t92Butan1Ol.slNo,
    name: t92Butan1Ol.name,
    shortLabel: 'Alcohol n-C₄H₉OH',
    formulaUnicode: t92Butan1Ol.unicode,
    compoundClass: t92Butan1Ol.compoundClass,
    isIsomericAmine: false,
    molarMass: t92Butan1Ol.molarMass,
    bpK: t92Butan1Ol.bpK,
    printedBp: t92Butan1Ol.printedBp,
    smiles: t92Butan1Ol.smiles,
    graph: parseSmiles(t92Butan1Ol.smiles),
    donorsPerMolecule: 1,
    acceptorsPerMolecule: 2,
    heteroatomEN: EN_OXYGEN,
    forceKind: 'h-bond-oh',
    dominantForce: 'Strongest O-H···O H-bonding (EN O = 3.5) + dispersion',
    associationNote: 'Higher oxygen electronegativity (3.5 vs 3.0) makes O-H···O bridges stronger than N-H···N.',
    stateAtRoomTemp: 'Liquid',
  },
] as const

export const TABLE_9_2_ASCENDING: readonly Table92Compound[] = [...TABLE_9_2_COMPOUNDS].sort(
  (a, b) => a.bpK - b.bpK
)

export function getFilteredTable92Compounds(filter: BoilingFilterId): readonly Table92Compound[] {
  return filter === 'isomeric-amines'
    ? TABLE_9_2_ASCENDING.filter((c) => c.isIsomericAmine)
    : TABLE_9_2_ASCENDING
}

export function getTable92Compound(id: Table92CompoundId): Table92Compound {
  return TABLE_9_2_COMPOUNDS.find((c) => c.id === id) ?? TABLE_9_2_COMPOUNDS[0]
}

export interface PhaseResult {
  state: 'liquid' | 'gas'
  isVapour: boolean
  label: string
  /** Normalized 0.25-1.0 oscillation amplitude scaling with thermal motion. */
  thermalAmplitude: number
}

export function phaseAtTemperature(compound: Table92Compound, temperatureK: number): PhaseResult {
  const tRatio = Math.min(1, Math.max(0, (temperatureK - BP_TEMP_MIN_K) / (BP_TEMP_MAX_K - BP_TEMP_MIN_K)))
  if (temperatureK >= compound.bpK) {
    return {
      state: 'gas',
      isVapour: true,
      label: `Gas (vapour) at ${temperatureK} K (≥ ${compound.printedBp} K)`,
      thermalAmplitude: 1,
    }
  }
  return {
    state: 'liquid',
    isVapour: false,
    label: `Liquid at ${temperatureK} K (< ${compound.printedBp} K)`,
    thermalAmplitude: Number((0.25 + 0.65 * tRatio).toFixed(2)),
  }
}

export type SolubilityCompoundId =
  | 'methanamine'
  | 'ethanamine'
  | 'butan-1-amine'
  | 'butan-1-ol'
  | 'n-n-dimethylethanamine'
  | 'hexan-1-amine'
  | 'aniline'

export interface SolubilityCompound {
  id: SolubilityCompoundId
  name: string
  shortLabel: string
  formulaUnicode: string
  smiles: string
  graph: MolGraph
  compoundClass: '1° aliphatic amine' | '3° aliphatic amine' | '1° arylamine' | 'Alcohol benchmark'
  heteroatom: 'N' | 'O'
  electronegativity: number
  carbonCount: number
  donorsToWater: number
  acceptorsFromWater: number
  totalWaterHBonds: number
  hydrophobicLevel: 1 | 2 | 3 | 4
  waterSolubilityPct: number
  solubilityTierLabel: string
  organicSolventNote: string
  table92BpK: number | null
  molarMassLabel: string
  stateAndOdourNote: string
  dominantForce: string
  explanation: string
}

export const SOLUBILITY_COMPOUNDS: readonly SolubilityCompound[] = [
  {
    id: 'methanamine',
    name: methanamineEntry.iupac,
    shortLabel: 'CH₃NH₂',
    formulaUnicode: methanamineEntry.unicode,
    smiles: methanamineEntry.smiles,
    graph: parseSmiles(methanamineEntry.smiles),
    compoundClass: '1° aliphatic amine',
    heteroatom: 'N',
    electronegativity: EN_NITROGEN,
    carbonCount: 1,
    donorsToWater: 2,
    acceptorsFromWater: 1,
    totalWaterHBonds: 3,
    hydrophobicLevel: 1,
    waterSolubilityPct: 92,
    solubilityTierLabel: 'Readily soluble in water',
    organicSolventNote: 'Soluble in alcohol, ether, and benzene',
    table92BpK: null,
    molarMassLabel: 'Unprinted in Table 9.2',
    stateAndOdourNote: 'Gas at room temperature with a fishy odour',
    dominantForce: 'O-H···N and N-H···O H-bonds with H₂O + tiny 1-C methyl group',
    explanation: 'A compact single-carbon methyl group causes minimal disruption while -NH₂ forms three H-bonds with water.',
  },
  {
    id: 'ethanamine',
    name: ethanamineEntry.iupac,
    shortLabel: 'C₂H₅NH₂',
    formulaUnicode: 'C₂H₅NH₂',
    smiles: ethanamineEntry.smiles,
    graph: parseSmiles(ethanamineEntry.smiles),
    compoundClass: '1° aliphatic amine',
    heteroatom: 'N',
    electronegativity: EN_NITROGEN,
    carbonCount: 2,
    donorsToWater: 2,
    acceptorsFromWater: 1,
    totalWaterHBonds: 3,
    hydrophobicLevel: 1,
    waterSolubilityPct: 86,
    solubilityTierLabel: 'Readily soluble in water',
    organicSolventNote: 'Soluble in alcohol, ether, and benzene',
    table92BpK: null,
    molarMassLabel: 'Unprinted in Table 9.2',
    stateAndOdourNote: 'Gas at room temperature with a fishy odour',
    dominantForce: 'O-H···N and N-H···O H-bonds with H₂O + small 2-C ethyl group',
    explanation: 'Water hydrogen-bonding at the -NH₂ head easily outweighs the small two-carbon ethyl tail.',
  },
  {
    id: 'butan-1-amine',
    name: t92Butan1Amine.name,
    shortLabel: 'n-C₄H₉NH₂',
    formulaUnicode: t92Butan1Amine.unicode,
    smiles: t92Butan1Amine.smiles,
    graph: parseSmiles(t92Butan1Amine.smiles),
    compoundClass: '1° aliphatic amine',
    heteroatom: 'N',
    electronegativity: EN_NITROGEN,
    carbonCount: 4,
    donorsToWater: 2,
    acceptorsFromWater: 1,
    totalWaterHBonds: 3,
    hydrophobicLevel: 3,
    waterSolubilityPct: 54,
    solubilityTierLabel: 'Moderate (less than butan-1-ol)',
    organicSolventNote: 'Soluble in alcohol, ether, and benzene',
    table92BpK: t92Butan1Amine.bpK,
    molarMassLabel: `${t92Butan1Amine.molarMass} u`,
    stateAndOdourNote: 'Liquid at room temperature (3+ carbons)',
    dominantForce: 'N-H···O & O-H···N H-bonds (EN 3.0) opposed by 4-C butyl chain',
    explanation: 'Lower polarity than an alcohol (EN 3.0 vs 3.5) and a 4-carbon hydrophobic tail limit hydration.',
  },
  {
    id: 'butan-1-ol',
    name: t92Butan1Ol.name,
    shortLabel: 'n-C₄H₉OH',
    formulaUnicode: t92Butan1Ol.unicode,
    smiles: t92Butan1Ol.smiles,
    graph: parseSmiles(t92Butan1Ol.smiles),
    compoundClass: 'Alcohol benchmark',
    heteroatom: 'O',
    electronegativity: EN_OXYGEN,
    carbonCount: 4,
    donorsToWater: 1,
    acceptorsFromWater: 2,
    totalWaterHBonds: 3,
    hydrophobicLevel: 3,
    waterSolubilityPct: 70,
    solubilityTierLabel: 'More soluble than butan-1-amine',
    organicSolventNote: 'Soluble in organic solvents',
    table92BpK: t92Butan1Ol.bpK,
    molarMassLabel: `${t92Butan1Ol.molarMass} u`,
    stateAndOdourNote: 'Liquid at room temperature (b.p. 390.3 K)',
    dominantForce: 'Stronger O-H···O H-bonds (EN O = 3.5) + 4-C butyl chain',
    explanation: 'Oxygen (EN 3.5) polarises O-H more strongly than nitrogen (EN 3.0), giving stronger H-bonds with H₂O.',
  },
  {
    id: 'n-n-dimethylethanamine',
    name: t92Dimethylethanamine.name,
    shortLabel: 'C₂H₅N(CH₃)₂',
    formulaUnicode: t92Dimethylethanamine.unicode,
    smiles: t92Dimethylethanamine.smiles,
    graph: parseSmiles(t92Dimethylethanamine.smiles),
    compoundClass: '3° aliphatic amine',
    heteroatom: 'N',
    electronegativity: EN_NITROGEN,
    carbonCount: 4,
    donorsToWater: 0,
    acceptorsFromWater: 1,
    totalWaterHBonds: 1,
    hydrophobicLevel: 3,
    waterSolubilityPct: 42,
    solubilityTierLabel: 'Accepts O-H···N (crowded 4-C)',
    organicSolventNote: 'Soluble in alcohol, ether, and benzene',
    table92BpK: t92Dimethylethanamine.bpK,
    molarMassLabel: `${t92Dimethylethanamine.molarMass} u`,
    stateAndOdourNote: 'Liquid at 298 K (b.p. 310.5 K)',
    dominantForce: 'Lone-pair O-H···N acceptor only (0 N-H donors) + steric alkyl crowding',
    explanation: 'Has zero N-H donors for pure self-association, yet still accepts O-H···N H-bonds from water.',
  },
  {
    id: 'hexan-1-amine',
    name: 'Hexan-1-amine',
    shortLabel: 'C₆H₁₃NH₂',
    formulaUnicode: 'C₆H₁₃NH₂',
    smiles: 'CCCCCCN',
    graph: parseSmiles('CCCCCCN'),
    compoundClass: '1° aliphatic amine',
    heteroatom: 'N',
    electronegativity: EN_NITROGEN,
    carbonCount: 6,
    donorsToWater: 2,
    acceptorsFromWater: 1,
    totalWaterHBonds: 3,
    hydrophobicLevel: 4,
    waterSolubilityPct: 16,
    solubilityTierLabel: 'Essentially insoluble in water',
    organicSolventNote: 'Readily soluble in alcohol, ether, and benzene',
    table92BpK: null,
    molarMassLabel: 'Unprinted in Table 9.2',
    stateAndOdourNote: 'Higher aliphatic amine liquid (still higher homologues are solids)',
    dominantForce: 'Large 6-C hydrophobic chain excludes water network',
    explanation: 'Long hydrocarbon chain forces surrounding H₂O molecules apart, making higher amines essentially insoluble.',
  },
  {
    id: 'aniline',
    name: anilineEntry.common ?? 'Aniline',
    shortLabel: 'C₆H₅NH₂',
    formulaUnicode: 'C₆H₅NH₂',
    smiles: anilineEntry.smiles,
    graph: parseSmiles(anilineEntry.smiles),
    compoundClass: '1° arylamine',
    heteroatom: 'N',
    electronegativity: EN_NITROGEN,
    carbonCount: 6,
    donorsToWater: 2,
    acceptorsFromWater: 1,
    totalWaterHBonds: 3,
    hydrophobicLevel: 4,
    waterSolubilityPct: 18,
    solubilityTierLabel: 'Sparingly soluble in water',
    organicSolventNote: 'Readily soluble in alcohol, ether, and benzene',
    table92BpK: null,
    molarMassLabel: 'Unprinted in Table 9.2',
    stateAndOdourNote: 'Colourless when freshly purified; darkens on storage due to atmospheric oxidation',
    dominantForce: 'Bulky hydrophobic phenyl ring opposes weak -NH₂ hydration',
    explanation: 'The 6-carbon aryl ring resists water solvation while readily mixing with organic solvents.',
  },
] as const

export function getSolubilityEntry(id: SolubilityCompoundId): SolubilityCompound {
  return SOLUBILITY_COMPOUNDS.find((c) => c.id === id) ?? SOLUBILITY_COMPOUNDS[0]
}

export function boilingSummary(
  compound: Table92Compound,
  temperatureK: number,
  filter: BoilingFilterId
): string {
  const phase = phaseAtTemperature(compound, temperatureK)
  const scopeLabel = filter === 'isomeric-amines' ? 'Isomeric amines (73 u)' : 'Table 9.2 compounds (72-74 u)'
  return `${scopeLabel}: ${compound.name} (${compound.formulaUnicode}), ${compound.compoundClass}, molar mass ${compound.molarMass} u, boiling point ${compound.printedBp} K. ${phase.label}. ${compound.donorsPerMolecule} N-H/O-H donors, ${compound.acceptorsPerMolecule} lone-pair acceptors. Dominant force: ${compound.dominantForce}.`
}

export function solubilitySummary(
  compound: SolubilityCompound,
  anilineStorage: AnilineStorageState
): string {
  const storageText =
    compound.id === 'aniline'
      ? anilineStorage === 'fresh'
        ? ' Storage: Freshly distilled (colourless liquid).'
        : ' Storage: Stored in air (amber-brown due to atmospheric oxidation).'
      : ''
  return `Water solubility & polarity: ${compound.name} (${compound.formulaUnicode}), ${compound.compoundClass}, EN(${compound.heteroatom}) = ${compound.electronegativity.toFixed(1)}. ${compound.solubilityTierLabel}. ${compound.organicSolventNote}. ${compound.donorsToWater} donors, ${compound.acceptorsFromWater} acceptors with H₂O.${storageText}`
}
