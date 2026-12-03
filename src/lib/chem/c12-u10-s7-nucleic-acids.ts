import {
  NCERT_10_5_1_BASES,
  NCERT_10_5_1_SUGARS,
  NCERT_10_5_2_STRUCTURE,
  NCERT_10_5_DNA_FINGERPRINTING,
  NCERT_10_5_DNA_VS_RNA,
  type NitrogenousBaseRecord,
  type NucleicAcidSugarRecord,
} from './ncert-c12-unit10-data'

export type NucleicAcidKind = 'DNA' | 'RNA'
export type BaseSymbol = NitrogenousBaseRecord['symbol']
export type DnaBaseSymbol = 'A' | 'G' | 'C' | 'T'
export type RnaBaseSymbol = 'A' | 'G' | 'C' | 'U'
export type BuilderStage = 'sugar' | 'nucleoside' | 'nucleotide' | 'dinucleotide'
export type RnaClassId = 'm-RNA' | 'r-RNA' | 't-RNA'
export type FingerprintCaseId = 'forensic' | 'paternity' | 'victim'
export type CellSourceId = 'blood' | 'hair' | 'cheek'

export function clampStep(step: number, count: number): number {
  if (!Number.isFinite(step) || count <= 0) return 0
  return Math.min(Math.max(Math.trunc(step), 0), count - 1)
}

export interface BaseDetail extends NitrogenousBaseRecord {
  formulaUnicode: string
  rnaComplementSymbol: RnaBaseSymbol
  rnaHydrogenBonds: 2 | 3
  ringDescription: string
  distinguishingGroup: string
}

const BASE_EXTRAS: Record<
  BaseSymbol,
  {
    formulaUnicode: string
    rnaComplementSymbol: RnaBaseSymbol
    rnaHydrogenBonds: 2 | 3
    ringDescription: string
    distinguishingGroup: string
  }
> = {
  A: {
    formulaUnicode: 'C₅H₅N₅',
    rnaComplementSymbol: 'U',
    rnaHydrogenBonds: 2,
    ringDescription: 'Two fused rings (6 + 5)',
    distinguishingGroup: 'Exocyclic -NH₂ at C-6, zero C=O',
  },
  G: {
    formulaUnicode: 'C₅H₅N₅O',
    rnaComplementSymbol: 'C',
    rnaHydrogenBonds: 3,
    ringDescription: 'Two fused rings (6 + 5)',
    distinguishingGroup: 'One C=O (C-6) and one -NH₂ (C-2)',
  },
  C: {
    formulaUnicode: 'C₄H₅N₃O',
    rnaComplementSymbol: 'G',
    rnaHydrogenBonds: 3,
    ringDescription: 'Single 6-membered ring',
    distinguishingGroup: 'One C=O (C-2) and one -NH₂ (C-4)',
  },
  T: {
    formulaUnicode: 'C₅H₆N₂O₂',
    rnaComplementSymbol: 'A',
    rnaHydrogenBonds: 2,
    ringDescription: 'Single 6-membered ring',
    distinguishingGroup: 'Two C=O groups plus -CH₃ at C-5 (DNA only)',
  },
  U: {
    formulaUnicode: 'C₄H₄N₂O₂',
    rnaComplementSymbol: 'A',
    rnaHydrogenBonds: 2,
    ringDescription: 'Single 6-membered ring',
    distinguishingGroup: 'Two C=O groups, lacks -CH₃ (RNA only)',
  },
}

export const NUCLEIC_ACID_BASES: readonly BaseDetail[] = NCERT_10_5_1_BASES.map((b) => ({
  ...b,
  ...BASE_EXTRAS[b.symbol],
}))

export function getBaseDetail(symbol: BaseSymbol): BaseDetail {
  return NUCLEIC_ACID_BASES.find((b) => b.symbol === symbol) ?? NUCLEIC_ACID_BASES[0]
}

export function getSugarRecord(kind: NucleicAcidKind): NucleicAcidSugarRecord {
  const found = NCERT_10_5_1_SUGARS.find((s) => s.nucleicAcid === kind)
  return found ?? NCERT_10_5_1_SUGARS[1]
}

export function allowedBasesFor(kind: NucleicAcidKind): readonly BaseSymbol[] {
  return kind === 'DNA' ? NCERT_10_5_DNA_VS_RNA.dna.bases : NCERT_10_5_DNA_VS_RNA.rna.bases
}

export function normalizeBaseForKind(base: BaseSymbol, kind: NucleicAcidKind): BaseSymbol {
  if (kind === 'DNA' && base === 'U') return 'T'
  if (kind === 'RNA' && base === 'T') return 'U'
  return base
}

export interface BuilderStageSpec {
  id: BuilderStage
  label: string
  shortLabel: string
  figureRef: string
}

export const BUILDER_STAGES: readonly BuilderStageSpec[] = [
  { id: 'sugar', label: 'Pentose Sugar', shortLabel: 'Sugar', figureRef: 'Section 10.5.1' },
  { id: 'nucleoside', label: "Nucleoside (1'-Base)", shortLabel: 'Nucleoside', figureRef: 'NCERT Fig. 10.5a' },
  { id: 'nucleotide', label: "Nucleotide (5'-Phosphate)", shortLabel: 'Nucleotide', figureRef: 'NCERT Fig. 10.5b' },
  { id: 'dinucleotide', label: "Dinucleotide (5'-3' Linkage)", shortLabel: 'Dinucleotide', figureRef: 'NCERT Fig. 10.6' },
] as const

export interface EvaluatedBuilderState {
  kind: NucleicAcidKind
  stage: BuilderStage
  stageSpec: BuilderStageSpec
  sugar: NucleicAcidSugarRecord
  base1: BaseDetail
  base2: BaseDetail
  title: string
  linkageSummary: string
  c2DiffNote: string
  chainEndsNote: string
  ncertRef: string
}

export function evaluateBuilderState(
  kind: NucleicAcidKind,
  stage: BuilderStage,
  rawBase1: BaseSymbol,
  rawBase2: BaseSymbol,
): EvaluatedBuilderState {
  const sugar = getSugarRecord(kind)
  const base1 = getBaseDetail(normalizeBaseForKind(rawBase1, kind))
  const base2 = getBaseDetail(normalizeBaseForKind(rawBase2, kind))
  const stageSpec = BUILDER_STAGES.find((s) => s.id === stage) ?? BUILDER_STAGES[0]

  const c2DiffNote =
    kind === 'DNA'
      ? `C-2' carries -H (oxygen removed: ${sugar.unicode})`
      : `C-2' retains -OH hydroxyl (${sugar.unicode})`

  if (stage === 'sugar') {
    return {
      kind,
      stage,
      stageSpec,
      sugar,
      base1,
      base2,
      title: `${kind} Pentose: ${sugar.name} (${sugar.unicode})`,
      linkageSummary: "Free 1'-OH (anomeric beta) and free 5'-CH₂OH; carbons numbered 1' to 5'.",
      c2DiffNote,
      chainEndsNote: 'Unlinked five-membered furanose ring',
      ncertRef: 'Class 12, Unit 10, Section 10.5.1',
    }
  }

  if (stage === 'nucleoside') {
    return {
      kind,
      stage,
      stageSpec,
      sugar,
      base1,
      base2,
      title: `Nucleoside: ${sugar.name} + ${base1.name} (${base1.symbol})`,
      linkageSummary: `${NCERT_10_5_2_STRUCTURE.nucleoside.definition} 5'-CH₂OH stays free.`,
      c2DiffNote,
      chainEndsNote: `Base ${base1.symbol} at C-1'; free 5'-CH₂OH and 3'-OH`,
      ncertRef: 'NCERT Fig. 10.5a',
    }
  }

  if (stage === 'nucleotide') {
    return {
      kind,
      stage,
      stageSpec,
      sugar,
      base1,
      base2,
      title: `Nucleotide monomer (${kind}): ${base1.symbol}-5'-monophosphate`,
      linkageSummary: `${NCERT_10_5_2_STRUCTURE.nucleotide.definition} Base attached at C-1'.`,
      c2DiffNote,
      chainEndsNote: `5' phosphate ester + free 3'-OH ready for condensation`,
      ncertRef: 'NCERT Fig. 10.5b',
    }
  }

  return {
    kind,
    stage,
    stageSpec,
    sugar,
    base1,
    base2,
    title: `Dinucleotide (5'-${base1.symbol}-${base2.symbol}-3' in ${kind})`,
    linkageSummary: `Phosphodiester bridge -O-P(=O)(O⁻)-O- links upper C-3' to lower C-5' (Fig. 10.6).`,
    c2DiffNote,
    chainEndsNote: "Exposed 5' phosphate end at top; free 3'-OH end at bottom",
    ncertRef: 'NCERT Fig. 10.6',
  }
}

// -----------------------------------------------------------------------------
// Mode 2: DNA Duplex & Self-Duplication
// -----------------------------------------------------------------------------

export interface DnaStrandPreset {
  id: 'at-rich' | 'gc-rich' | 'mixed'
  label: string
  bases: readonly [
    DnaBaseSymbol,
    DnaBaseSymbol,
    DnaBaseSymbol,
    DnaBaseSymbol,
    DnaBaseSymbol,
    DnaBaseSymbol,
  ]
}

export const DNA_STRAND_PRESETS: readonly DnaStrandPreset[] = [
  { id: 'mixed', label: "Mixed 5'-AGTCGA-3'", bases: ['A', 'G', 'T', 'C', 'G', 'A'] },
  { id: 'at-rich', label: "AT-rich 5'-AATTAA-3'", bases: ['A', 'A', 'T', 'T', 'A', 'A'] },
  { id: 'gc-rich', label: "GC-rich 5'-GCGCGC-3'", bases: ['G', 'C', 'G', 'C', 'G', 'C'] },
] as const

const DNA_CYCLE: Record<DnaBaseSymbol, DnaBaseSymbol> = {
  A: 'T',
  T: 'G',
  G: 'C',
  C: 'A',
}

export function cycleDnaBase(base: DnaBaseSymbol): DnaBaseSymbol {
  return DNA_CYCLE[base]
}

export function complementDnaBase(base: DnaBaseSymbol): DnaBaseSymbol {
  const rec = getBaseDetail(base)
  return (rec.dnaComplementSymbol ?? 'T') as DnaBaseSymbol
}

export interface DuplexRung {
  index: number
  templateBase: DnaBaseSymbol
  complementBase: DnaBaseSymbol
  templateClass: 'purine' | 'pyrimidine'
  complementClass: 'purine' | 'pyrimidine'
  hBonds: 2 | 3
  notation: string
  unzipped: boolean
}

export interface EvaluatedDnaDuplex {
  templateStrand5to3: string
  complementStrand3to5: string
  daughter1Summary: string
  daughter2Summary: string
  rungs: readonly DuplexRung[]
  atPairCount: number
  gcPairCount: number
  totalHydrogenBonds: number
  unzipPercent: number
  unzippedCount: number
  replicationStatus: string
  widthUniformityNote: string
}

export function evaluateDnaDuplex(
  templateBases: readonly DnaBaseSymbol[],
  unzipPercentRaw: number,
): EvaluatedDnaDuplex {
  const unzipPercent = Math.min(100, Math.max(0, Math.round(unzipPercentRaw)))
  const unzippedCount = Math.round((unzipPercent / 100) * templateBases.length)

  let atPairCount = 0
  let gcPairCount = 0
  let totalHydrogenBonds = 0

  const rungs: DuplexRung[] = templateBases.map((base, idx) => {
    const comp = complementDnaBase(base)
    const tDetail = getBaseDetail(base)
    const cDetail = getBaseDetail(comp)
    const hBonds: 2 | 3 = base === 'A' || base === 'T' ? 2 : 3
    if (hBonds === 2) atPairCount += 1
    else gcPairCount += 1
    totalHydrogenBonds += hBonds
    const notation = hBonds === 2 ? `${base}=${comp}` : `${base}≡${comp}`
    const unzipped = idx >= templateBases.length - unzippedCount
    return {
      index: idx,
      templateBase: base,
      complementBase: comp,
      templateClass: tDetail.ringClass,
      complementClass: cDetail.ringClass,
      hBonds,
      notation,
      unzipped,
    }
  })

  const tStr = templateBases.join('')
  const cStr = rungs.map((r) => r.complementBase).join('')

  const replicationStatus =
    unzipPercent === 0
      ? 'Intact parental double-stranded helix (Watson-Crick Fig. 10.7)'
      : unzipPercent < 100
        ? `Unzipping replication fork (${unzippedCount}/${templateBases.length} pairs templating new strands)`
        : 'Self-duplication complete: two identical daughter DNA duplexes'

  return {
    templateStrand5to3: `5'-${tStr}-3'`,
    complementStrand3to5: `3'-${cStr}-5'`,
    daughter1Summary: `5'-${tStr}-3' / 3'-${cStr}-5'`,
    daughter2Summary: `5'-${tStr}-3' / 3'-${cStr}-5'`,
    rungs,
    atPairCount,
    gcPairCount,
    totalHydrogenBonds,
    unzipPercent,
    unzippedCount,
    replicationStatus,
    widthUniformityNote: 'Every rung pairs 1 bicyclic purine (A or G) + 1 monocyclic pyrimidine (T or C).',
  }
}

// -----------------------------------------------------------------------------
// Mode 3: RNA Folding & DNA Fingerprinting
// -----------------------------------------------------------------------------

export interface RnaClassInfo {
  id: RnaClassId
  name: string
  fullName: string
  cellularRole: string
  structureNote: string
}

export const RNA_CLASS_INFOS: readonly RnaClassInfo[] = [
  {
    id: 'm-RNA',
    name: 'm-RNA',
    fullName: NCERT_10_5_DNA_VS_RNA.rna.types[0].name,
    cellularRole: 'Carries the transcribed base sequence message from nuclear DNA to the ribosome.',
    structureNote: 'Single-stranded linear transcript with bases A, G, C, and U (replaces T).',
  },
  {
    id: 'r-RNA',
    name: 'r-RNA',
    fullName: NCERT_10_5_DNA_VS_RNA.rna.types[1].name,
    cellularRole: 'Forms the structural and catalytic core of ribosomes where peptide bonds link amino acids.',
    structureNote: 'Single strand extensively folded onto itself into compact stems and loops.',
  },
  {
    id: 't-RNA',
    name: 't-RNA',
    fullName: NCERT_10_5_DNA_VS_RNA.rna.types[2].name,
    cellularRole: 'Delivers each specific amino acid to match coded triplets along m-RNA during translation.',
    structureNote: 'Single strand folded back on itself via intra-strand A=U and G≡C hairpins.',
  },
] as const

export const RNA_HAIRPIN_STRAND = ['G', 'C', 'A', 'U', 'U', 'C', 'G', 'A', 'A', 'U', 'G', 'C'] as const
export const RNA_STEM_PAIRS = [
  { leftIdx: 0, rightIdx: 11, left: 'G', right: 'C', hBonds: 3 as const, notation: 'G≡C' },
  { leftIdx: 1, rightIdx: 10, left: 'C', right: 'G', hBonds: 3 as const, notation: 'C≡G' },
  { leftIdx: 2, rightIdx: 9, left: 'A', right: 'U', hBonds: 2 as const, notation: 'A=U' },
  { leftIdx: 3, rightIdx: 8, left: 'U', right: 'A', hBonds: 2 as const, notation: 'U=A' },
] as const

export interface GelLane {
  id: string
  label: string
  bands: readonly number[]
  isMatch: boolean
}

export interface FingerprintCaseSpec {
  id: FingerprintCaseId
  label: string
  title: string
  ncertUse: string
  verdict: string
  explanation: string
  lanes: readonly GelLane[]
}

export const CELL_SOURCE_OPTIONS: readonly { id: CellSourceId; label: string; tissue: string }[] = [
  { id: 'blood', label: 'Blood cell', tissue: 'Nucleated leukocyte (blood trace)' },
  { id: 'hair', label: 'Hair root', tissue: 'Hair follicle cell' },
  { id: 'cheek', label: 'Cheek cell', tissue: 'Buccal epithelial swab' },
] as const

export const FINGERPRINT_CASES: readonly FingerprintCaseSpec[] = [
  {
    id: 'forensic',
    label: 'Forensic Sample',
    title: 'Forensic Identification from Crime-Scene Trace',
    ncertUse: NCERT_10_5_DNA_FINGERPRINTING.uses[0],
    verdict: 'Positive Match: Evidence matches Suspect B',
    explanation:
      'Every band at positions 12, 28, 44, 63, and 82 in the evidence lane aligns identically with Suspect B, regardless of which cell tissue is sampled.',
    lanes: [
      { id: 'evidence', label: 'Evidence', bands: [12, 28, 44, 63, 82], isMatch: true },
      { id: 'suspect-a', label: 'Suspect A', bands: [18, 34, 52, 74, 90], isMatch: false },
      { id: 'suspect-b', label: 'Suspect B', bands: [12, 28, 44, 63, 82], isMatch: true },
      { id: 'suspect-c', label: 'Suspect C', bands: [10, 39, 57, 70, 88], isMatch: false },
    ],
  },
  {
    id: 'paternity',
    label: 'Paternity Match',
    title: 'Determination of Biological Parentage',
    ncertUse: NCERT_10_5_DNA_FINGERPRINTING.uses[1],
    verdict: 'Consistent Match: Alleged Father 2 is the biological parent',
    explanation:
      'A child inherits roughly half of its DNA bands from the mother (14, 55) and the remaining paternal bands (24, 68, 84) from the biological father.',
    lanes: [
      { id: 'child', label: 'Child', bands: [14, 24, 55, 68, 84], isMatch: true },
      { id: 'mother', label: 'Mother', bands: [14, 33, 55, 76], isMatch: false },
      { id: 'father-1', label: 'Father 1', bands: [20, 42, 61, 90], isMatch: false },
      { id: 'father-2', label: 'Father 2', bands: [24, 48, 68, 84], isMatch: true },
    ],
  },
  {
    id: 'victim',
    label: 'Disaster Victim ID',
    title: 'Accident Victim Identification via Relatives',
    ncertUse: NCERT_10_5_DNA_FINGERPRINTING.uses[2],
    verdict: 'Positive Family Link: Matches Family B Parent & Child',
    explanation:
      'Unidentified tissue shares every inherited parental/filial band pattern with Family B (15, 31, 49, 71, 86), confirming identity even after severe trauma.',
    lanes: [
      { id: 'sample', label: 'Victim', bands: [15, 31, 49, 71, 86], isMatch: true },
      { id: 'fam-a', label: 'Family A', bands: [22, 41, 64, 79], isMatch: false },
      { id: 'fam-b-p', label: 'Parent (B)', bands: [15, 38, 49, 86], isMatch: true },
      { id: 'fam-b-c', label: 'Child (B)', bands: [15, 31, 58, 71, 86], isMatch: true },
    ],
  },
] as const

export function getFingerprintCase(caseId: FingerprintCaseId): FingerprintCaseSpec {
  return FINGERPRINT_CASES.find((c) => c.id === caseId) ?? FINGERPRINT_CASES[0]
}
