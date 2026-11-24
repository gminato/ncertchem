import {
  NCERT_9_6_BASICITY_ORDERS,
  NCERT_AMMONIA_PKB,
  NCERT_UNIT9_PKB_WITH_AMMONIA,
  type PkbEntry,
} from './ncert-c12-unit9-data'

export type LabMode = 'comparator' | 'extraction'
export type PhaseMode = 'aqueous' | 'gas'
export type SeriesId = 'methyl' | 'ethyl' | 'aryl' | 'substituted'
export type SubstituentId = 'H' | 'OCH3' | 'CH3' | 'X' | 'COOH' | 'SO3H' | 'NO2'
export type ExtractionAmineId = 'aniline' | 'ethanamine'
export type ExtractionStepId = 'neutral' | 'hcl' | 'naoh'

export interface ComparatorSpecies {
  id: string
  entry: PkbEntry
  rank: number
  alkylCount: 0 | 1 | 2 | 3
  alkylLabel: string
  cationFormula: string
  cationHBonds: number
  resonanceBase: number
  resonanceCation: number
  strengthScore: number
  inductiveNote: string
  solvationNote: string
  stericNote: string
  reasonSummary: string
}

export interface SubstitutedAnilineCase {
  id: SubstituentId
  pillLabel: string
  substituentFormula: string
  exampleName: string
  productFormula: string
  effectClass: 'reference' | 'releasing' | 'withdrawing'
  effectTags: string
  basicityShift: 'reference' | 'stronger' | 'weaker'
  relativeRank: number
  relativeLabel: string
  reason: string
}

export interface ExtractionStepOutcome {
  amineId: ExtractionAmineId
  stepId: ExtractionStepId
  amineName: string
  amineFormula: string
  saltFormula: string
  reagentLabel: string
  etherLayerItems: readonly string[]
  aqueousLayerItems: readonly string[]
  flaskItems: readonly string[]
  equation: string
  principle: string
  phaseState: 'neutral-in-ether' | 'salt-in-water' | 'regenerated-amine'
}

function findByName(name: string): PkbEntry {
  const found = NCERT_UNIT9_PKB_WITH_AMMONIA.find((entry) => entry.name === name)
  if (!found) {
    throw new Error(`Missing NCERT Unit 9 pKb entry: ${name}`)
  }
  return found
}

interface SpeciesMeta {
  id: string
  name: string
  alkylCount: 0 | 1 | 2 | 3
  alkylLabel: string
  cationFormula: string
  cationHBonds: number
  resonanceBase: number
  resonanceCation: number
  inductiveNote: string
  solvationNote: string
  stericNote: string
}

const SPECIES_META: Record<string, SpeciesMeta> = {
  Ammonia: {
    id: 'nh3',
    name: 'Ammonia',
    alkylCount: 0,
    alkylLabel: 'H',
    cationFormula: 'NH₄⁺',
    cationHBonds: 4,
    resonanceBase: 1,
    resonanceCation: 1,
    inductiveNote: 'Zero alkyl groups (no +I electron push toward N).',
    solvationNote: 'NH₄⁺ forms 4 H-bonds to water, yet lacks alkyl +I dispersal.',
    stericNote: 'Minimal bulk, serves as the reference base (pKb 4.75).',
  },
  Methanamine: {
    id: 'ch3nh2',
    name: 'Methanamine',
    alkylCount: 1,
    alkylLabel: 'CH₃',
    cationFormula: 'CH₃NH₃⁺',
    cationHBonds: 3,
    resonanceBase: 1,
    resonanceCation: 1,
    inductiveNote: 'One −CH₃ group provides modest +I dispersal.',
    solvationNote: 'CH₃NH₃⁺ forms 3 strong N−H···OH₂ hydrogen bonds.',
    stericNote: 'Compact −CH₃ leaves all 3 N−H sites open to water.',
  },
  'N-Methylmethanamine': {
    id: 'ch3-2nh',
    name: 'N-Methylmethanamine',
    alkylCount: 2,
    alkylLabel: 'CH₃',
    cationFormula: '(CH₃)₂NH₂⁺',
    cationHBonds: 2,
    resonanceBase: 1,
    resonanceCation: 1,
    inductiveNote: 'Two −CH₃ groups push substantial electron density to N.',
    solvationNote: '(CH₃)₂NH₂⁺ forms 2 N−H···OH₂ hydrogen bonds.',
    stericNote: 'Best aqueous balance of +I push and hydration (pKb 3.27).',
  },
  'N,N-Dimethylmethanamine': {
    id: 'ch3-3n',
    name: 'N,N-Dimethylmethanamine',
    alkylCount: 3,
    alkylLabel: 'CH₃',
    cationFormula: '(CH₃)₃NH⁺',
    cationHBonds: 1,
    resonanceBase: 1,
    resonanceCation: 1,
    inductiveNote: 'Three −CH₃ groups give strongest +I effect in the methyl series.',
    solvationNote: '(CH₃)₃NH⁺ forms only 1 N−H···OH₂ hydrogen bond.',
    stericNote: 'Poor hydration drops (CH₃)₃N below CH₃NH₂ in water (pKb 4.22).',
  },
  Ethanamine: {
    id: 'c2h5nh2',
    name: 'Ethanamine',
    alkylCount: 1,
    alkylLabel: 'C₂H₅',
    cationFormula: 'C₂H₅NH₃⁺',
    cationHBonds: 3,
    resonanceBase: 1,
    resonanceCation: 1,
    inductiveNote: 'One −C₂H₅ group supplies stronger +I push than −CH₃.',
    solvationNote: 'C₂H₅NH₃⁺ offers 3 N−H sites for water H-bonding.',
    stericNote: 'Larger −C₂H₅ partially crowds incoming water (pKb 3.29).',
  },
  'N-Ethylethanamine': {
    id: 'c2h5-2nh',
    name: 'N-Ethylethanamine',
    alkylCount: 2,
    alkylLabel: 'C₂H₅',
    cationFormula: '(C₂H₅)₂NH₂⁺',
    cationHBonds: 2,
    resonanceBase: 1,
    resonanceCation: 1,
    inductiveNote: 'Two −C₂H₅ groups give strong +I dispersal on N⁺.',
    solvationNote: '(C₂H₅)₂NH₂⁺ forms 2 N−H···OH₂ hydrogen bonds.',
    stericNote: 'Optimal ethyl balance yields lowest Table 9.3 pKb (3.00).',
  },
  'N,N-Diethylethanamine': {
    id: 'c2h5-3n',
    name: 'N,N-Diethylethanamine',
    alkylCount: 3,
    alkylLabel: 'C₂H₅',
    cationFormula: '(C₂H₅)₃NH⁺',
    cationHBonds: 1,
    resonanceBase: 1,
    resonanceCation: 1,
    inductiveNote: 'Three −C₂H₅ groups deliver maximal +I charge dispersal.',
    solvationNote: '(C₂H₅)₃NH⁺ forms only 1 N−H···OH₂ hydrogen bond.',
    stericNote: 'Strong ethyl +I push edges (C₂H₅)₃N (3.25) ahead of C₂H₅NH₂ (3.29).',
  },
  Phenylmethanamine: {
    id: 'c6h5ch2nh2',
    name: 'Phenylmethanamine',
    alkylCount: 1,
    alkylLabel: 'C₆H₅CH₂',
    cationFormula: 'C₆H₅CH₂NH₃⁺',
    cationHBonds: 3,
    resonanceBase: 2,
    resonanceCation: 2,
    inductiveNote: 'sp³ −CH₂− spacer blocks lone-pair conjugation with the ring.',
    solvationNote: 'Forms 3 N−H···OH₂ H-bonds like a 1° aliphatic amine.',
    stericNote: 'Localised N lone pair keeps pKb (4.70) close to NH₃ (4.75).',
  },
  'N,N-Dimethylaniline': {
    id: 'c6h5nme2',
    name: 'N,N-Dimethylaniline',
    alkylCount: 2,
    alkylLabel: 'C₆H₅ / CH₃',
    cationFormula: 'C₆H₅NH⁺(CH₃)₂',
    cationHBonds: 1,
    resonanceBase: 5,
    resonanceCation: 2,
    inductiveNote: 'Two +I methyls nudge pKb slightly lower (8.92) than aniline.',
    solvationNote: 'Direct ring conjugation still dominates, keeping it far weaker than NH₃.',
    stericNote: 'Loses 3 resonance forms upon protonation (5 -> 2 Kekulé).',
  },
  'N-Methylaniline': {
    id: 'c6h5nhme',
    name: 'N-Methylaniline',
    alkylCount: 1,
    alkylLabel: 'C₆H₅ / CH₃',
    cationFormula: 'C₆H₅NH₂⁺CH₃',
    cationHBonds: 2,
    resonanceBase: 5,
    resonanceCation: 2,
    inductiveNote: 'One +I methyl slightly improves basicity (pKb 9.30) over aniline.',
    solvationNote: 'Lone pair remains delocalised onto ortho/para ring carbons.',
    stericNote: 'Loses 3 resonance forms upon protonation (5 -> 2 Kekulé).',
  },
  Benzenamine: {
    id: 'c6h5nh2',
    name: 'Benzenamine',
    alkylCount: 0,
    alkylLabel: 'C₆H₅',
    cationFormula: 'C₆H₅NH₃⁺',
    cationHBonds: 3,
    resonanceBase: 5,
    resonanceCation: 2,
    inductiveNote: '−NH₂ attached directly to sp² ring pulls lone pair into π cloud.',
    solvationNote: 'Resonance loss (5 forms -> 2 Kekulé) overwhelms hydration.',
    stericNote: 'pKb 9.38 is ~10⁴·⁶ times weaker than ammonia (4.75).',
  },
}

const AQUEOUS_SERIES_ORDER: Record<'methyl' | 'ethyl' | 'aryl', readonly string[]> = {
  methyl: ['N-Methylmethanamine', 'Methanamine', 'N,N-Dimethylmethanamine', 'Ammonia'],
  ethyl: ['N-Ethylethanamine', 'N,N-Diethylethanamine', 'Ethanamine', 'Ammonia'],
  aryl: ['Phenylmethanamine', 'Ammonia', 'N,N-Dimethylaniline', 'N-Methylaniline', 'Benzenamine'],
}

const GAS_SERIES_ORDER: Record<'methyl' | 'ethyl' | 'aryl', readonly string[]> = {
  methyl: ['N,N-Dimethylmethanamine', 'N-Methylmethanamine', 'Methanamine', 'Ammonia'],
  ethyl: ['N,N-Diethylethanamine', 'N-Ethylethanamine', 'Ethanamine', 'Ammonia'],
  aryl: ['Phenylmethanamine', 'Ammonia', 'N,N-Dimethylaniline', 'N-Methylaniline', 'Benzenamine'],
}

export function getSeriesItems(series: 'methyl' | 'ethyl' | 'aryl', phase: PhaseMode): ComparatorSpecies[] {
  const names = phase === 'aqueous' ? AQUEOUS_SERIES_ORDER[series] : GAS_SERIES_ORDER[series]
  return names.map((name, idx) => {
    const entry = name === 'Ammonia' ? NCERT_AMMONIA_PKB : findByName(name)
    const meta = SPECIES_META[name]
    const rank = idx + 1
    // Strength score 0..1 for visual bar length (pKb 10 -> 0.12, pKb 3.0 -> 0.96; gas ranks scaled cleanly).
    const strengthScore =
      phase === 'aqueous'
        ? Math.max(0.14, Math.min(0.96, (10.2 - entry.pKb) / 7.5))
        : series === 'aryl'
          ? [0.76, 0.72, 0.34, 0.28, 0.22][idx] ?? 0.25
          : [0.94, 0.74, 0.54, 0.34][idx] ?? 0.34

    const reasonSummary =
      phase === 'gas'
        ? series === 'aryl'
          ? meta.resonanceBase === 5
            ? 'Direct ring conjugation delocalises the N lone pair across 5 resonance forms.'
            : meta.inductiveNote
          : `${meta.inductiveNote} Gas-phase rank #${rank} (${NCERT_9_6_BASICITY_ORDERS.gasPhase.generalOrder}).`
        : `${meta.inductiveNote} ${meta.solvationNote} ${meta.stericNote}`

    return {
      id: meta.id,
      entry,
      rank,
      alkylCount: meta.alkylCount,
      alkylLabel: meta.alkylLabel,
      cationFormula: meta.cationFormula,
      cationHBonds: meta.cationHBonds,
      resonanceBase: meta.resonanceBase,
      resonanceCation: meta.resonanceCation,
      strengthScore,
      inductiveNote: meta.inductiveNote,
      solvationNote: meta.solvationNote,
      stericNote: meta.stericNote,
      reasonSummary,
    }
  })
}

export const SUBSTITUTED_ANILINES: readonly SubstitutedAnilineCase[] = [
  {
    id: 'OCH3',
    pillLabel: '−OCH₃',
    substituentFormula: '−OCH₃',
    exampleName: 'Methoxy-substituted aniline',
    productFormula: 'CH₃O−C₆H₄−NH₂',
    effectClass: 'releasing',
    effectTags: 'Electron-releasing (+R, −I)',
    basicityShift: 'stronger',
    relativeRank: 1,
    relativeLabel: 'Stronger than aniline (pKb < 9.38)',
    reason: 'Electron-releasing −OCH₃ raises electron density in the ring and on nitrogen, making the lone pair more available to bind H⁺.',
  },
  {
    id: 'CH3',
    pillLabel: '−CH₃',
    substituentFormula: '−CH₃',
    exampleName: 'Methyl-substituted aniline',
    productFormula: 'CH₃−C₆H₄−NH₂',
    effectClass: 'releasing',
    effectTags: 'Electron-releasing (+I)',
    basicityShift: 'stronger',
    relativeRank: 2,
    relativeLabel: 'Stronger than aniline (pKb < 9.38)',
    reason: 'Electron-releasing −CH₃ increases electron density on the ring and stabilises the protonated anilinium cation.',
  },
  {
    id: 'H',
    pillLabel: '−H (Aniline)',
    substituentFormula: '−H',
    exampleName: 'Benzenamine (Aniline)',
    productFormula: 'C₆H₅NH₂',
    effectClass: 'reference',
    effectTags: 'Reference arylamine',
    basicityShift: 'reference',
    relativeRank: 3,
    relativeLabel: 'Reference (pKb = 9.38)',
    reason: 'Unsubstituted aniline has 5 resonance forms in the free base vs 2 Kekulé forms in the anilinium ion (pKb 9.38).',
  },
  {
    id: 'X',
    pillLabel: '−X (Halo)',
    substituentFormula: '−X',
    exampleName: 'Halo-substituted aniline',
    productFormula: 'X−C₆H₄−NH₂',
    effectClass: 'withdrawing',
    effectTags: 'Electron-withdrawing (−I)',
    basicityShift: 'weaker',
    relativeRank: 4,
    relativeLabel: 'Weaker than aniline (pKb > 9.38)',
    reason: 'Inductively electron-withdrawing halogens (−X) pull electron density away from nitrogen and destabilise the ammonium ion.',
  },
  {
    id: 'COOH',
    pillLabel: '−COOH',
    substituentFormula: '−COOH',
    exampleName: 'Carboxyl-substituted aniline',
    productFormula: 'HOOC−C₆H₄−NH₂',
    effectClass: 'withdrawing',
    effectTags: 'Electron-withdrawing (−R, −I)',
    basicityShift: 'weaker',
    relativeRank: 5,
    relativeLabel: 'Weaker than aniline (pKb > 9.38)',
    reason: 'Electron-withdrawing −COOH pulls electron density from the ring and nitrogen, lowering proton acceptability.',
  },
  {
    id: 'SO3H',
    pillLabel: '−SO₃H',
    substituentFormula: '−SO₃H',
    exampleName: 'Sulphonic-substituted aniline',
    productFormula: 'HO₃S−C₆H₄−NH₂',
    effectClass: 'withdrawing',
    effectTags: 'Electron-withdrawing (−R, −I)',
    basicityShift: 'weaker',
    relativeRank: 6,
    relativeLabel: 'Weaker than aniline (pKb > 9.38)',
    reason: 'Electron-withdrawing −SO₃H reduces electron density at nitrogen and destabilises the conjugate ammonium cation.',
  },
  {
    id: 'NO2',
    pillLabel: '−NO₂',
    substituentFormula: '−NO₂',
    exampleName: 'Nitro-substituted aniline',
    productFormula: 'O₂N−C₆H₄−NH₂',
    effectClass: 'withdrawing',
    effectTags: 'Strongly withdrawing (−R, −I)',
    basicityShift: 'weaker',
    relativeRank: 7,
    relativeLabel: 'Much weaker than aniline (pKb > 9.38)',
    reason: 'Strongly electron-withdrawing −NO₂ drains lone-pair density into the ring and strongly destabilises the anilinium cation.',
  },
] as const

export function getSubstitutedAniline(id: SubstituentId): SubstitutedAnilineCase {
  return SUBSTITUTED_ANILINES.find((item) => item.id === id) ?? SUBSTITUTED_ANILINES[2]
}

export function evaluateExtraction(amineId: ExtractionAmineId, stepId: ExtractionStepId): ExtractionStepOutcome {
  const isAniline = amineId === 'aniline'
  const amineName = isAniline ? 'Aniline' : 'Ethanamine'
  const amineFormula = isAniline ? 'C₆H₅NH₂' : 'C₂H₅NH₂'
  const saltFormula = isAniline ? 'C₆H₅NH₃⁺Cl⁻' : 'C₂H₅NH₃⁺Cl⁻'

  if (stepId === 'neutral') {
    return {
      amineId,
      stepId,
      amineName,
      amineFormula,
      saltFormula,
      reagentLabel: 'None (Ether + Water only)',
      etherLayerItems: [`${amineFormula} (free amine)`, 'Neutral organic (R′−H)'],
      aqueousLayerItems: ['Pure H₂O (no salt formed)'],
      flaskItems: [],
      equation: `${amineFormula} (in ether) + H₂O -> remains partitioned in organic ether layer`,
      principle: 'Both neutral amine and non-basic organic impurity dissolve preferentially in diethyl ether (top layer).',
      phaseState: 'neutral-in-ether',
    }
  }

  if (stepId === 'hcl') {
    return {
      amineId,
      stepId,
      amineName,
      amineFormula,
      saltFormula,
      reagentLabel: 'dil. HCl (aq)',
      etherLayerItems: ['Neutral organic (R′−H) only'],
      aqueousLayerItems: [`${saltFormula} (water-soluble salt)`],
      flaskItems: [],
      equation: `${amineFormula} + HCl ⇌ ${saltFormula}`,
      principle: 'Protonation converts the amine into an ionic ammonium salt that is soluble in water and insoluble in ether.',
      phaseState: 'salt-in-water',
    }
  }

  return {
    amineId,
    stepId,
    amineName,
    amineFormula,
    saltFormula,
    reagentLabel: 'Drain aq. layer + NaOH (aq)',
    etherLayerItems: ['Neutral organic (R′−H) left in funnel'],
    aqueousLayerItems: ['Drained into collection flask'],
    flaskItems: [`${amineFormula} (regenerated)`, 'NaCl + H₂O'],
    equation: `${saltFormula} + NaOH -> ${amineFormula} + NaCl + H₂O`,
    principle: 'Adding strong base (OH⁻) deprotonates the ammonium salt, regenerating the purified parent amine.',
    phaseState: 'regenerated-amine',
  }
}
