import {
  NCERT_9_3_TEXT_AMINES,
  NCERT_FIG_9_1_TRIMETHYLAMINE,
  NCERT_TABLE_9_1,
  type AmineClass,
} from './ncert-c12-unit9-data'
import { molecularFormula, parseSmiles } from './molecule-parse'

export type SubstituentId =
  | 'H'
  | 'methyl'
  | 'ethyl'
  | 'propyl'
  | 'isopropyl'
  | 'butyl'
  | 'allyl'
  | 'phenyl'

export type SpecialPresetId =
  | 'ethane-1,2-diamine'
  | 'hexane-1,6-diamine'
  | '2-methylaniline'
  | '4-bromobenzenamine'

export type PresetId =
  | 'ammonia'
  | 'methanamine'
  | 'ethanamine'
  | 'propan-1-amine'
  | 'propan-2-amine'
  | 'n-methylethanamine'
  | 'trimethylamine'
  | 'n-n-diethylethanamine'
  | 'n-n-diethylbutan-1-amine'
  | 'prop-2-en-1-amine'
  | 'ethane-1,2-diamine'
  | 'hexane-1,6-diamine'
  | 'aniline'
  | '2-methylaniline'
  | '4-bromobenzenamine'
  | 'n-n-dimethylbenzenamine'

export type NameTokenKind =
  | 'locant'
  | 'substituent'
  | 'parent'
  | 'suffix'
  | 'retained-e'
  | 'punctuation'

export interface NameToken {
  text: string
  kind: NameTokenKind
}

export interface SubstituentMeta {
  id: SubstituentId
  label: string
  shortLabel: string
  formulaPart: string
  commonStem: string
  iupacPrefix: string
  /** Parent alkanamine/benzenamine name when this substituent is selected as the principal chain/ring. */
  parentName: string
  parentStem: string
  parentLocantSuffix: string
  /** Carbon atoms count in this group. */
  carbons: number
  /** Hydrogen atoms count in this group (as a substituent attached to N). */
  hydrogens: number
  /** Longest continuous carbon chain from the N-attachment point (or 6 for phenyl). */
  chainLength: number
  /** Parent selection priority: phenyl > 4C butyl > 3C allyl > 3C propyl > 3C isopropyl > 2C ethyl > 1C methyl. */
  priority: number
  isAryl: boolean
  hasDoubleBond: boolean
  /** Kekule SMILES fragment attached to N when appended in `N(...)` context. */
  smilesFragment: string
}

export const SUBSTITUENT_ORDER: readonly SubstituentId[] = [
  'H',
  'methyl',
  'ethyl',
  'propyl',
  'isopropyl',
  'butyl',
  'allyl',
  'phenyl',
] as const

export const SUBSTITUENT_META: Record<SubstituentId, SubstituentMeta> = {
  H: {
    id: 'H',
    label: 'H',
    shortLabel: '-H',
    formulaPart: 'H',
    commonStem: '',
    iupacPrefix: '',
    parentName: '',
    parentStem: '',
    parentLocantSuffix: '',
    carbons: 0,
    hydrogens: 1,
    chainLength: 0,
    priority: 0,
    isAryl: false,
    hasDoubleBond: false,
    smilesFragment: '',
  },
  methyl: {
    id: 'methyl',
    label: 'Methyl (-CH₃)',
    shortLabel: '-CH₃',
    formulaPart: 'CH₃',
    commonStem: 'methyl',
    iupacPrefix: 'methyl',
    parentName: 'methanamine',
    parentStem: 'methan',
    parentLocantSuffix: 'amine',
    carbons: 1,
    hydrogens: 3,
    chainLength: 1,
    priority: 1,
    isAryl: false,
    hasDoubleBond: false,
    smilesFragment: 'C',
  },
  ethyl: {
    id: 'ethyl',
    label: 'Ethyl (-CH₂CH₃)',
    shortLabel: '-CH₂CH₃',
    formulaPart: 'C₂H₅',
    commonStem: 'ethyl',
    iupacPrefix: 'ethyl',
    parentName: 'ethanamine',
    parentStem: 'ethan',
    parentLocantSuffix: 'amine',
    carbons: 2,
    hydrogens: 5,
    chainLength: 2,
    priority: 2,
    isAryl: false,
    hasDoubleBond: false,
    smilesFragment: 'CC',
  },
  propyl: {
    id: 'propyl',
    label: 'Propyl (-CH₂CH₂CH₃)',
    shortLabel: '-CH₂CH₂CH₃',
    formulaPart: 'C₃H₇',
    commonStem: 'propyl',
    iupacPrefix: 'propyl',
    parentName: 'propan-1-amine',
    parentStem: 'propan',
    parentLocantSuffix: '-1-amine',
    carbons: 3,
    hydrogens: 7,
    chainLength: 3,
    priority: 4,
    isAryl: false,
    hasDoubleBond: false,
    smilesFragment: 'CCC',
  },
  isopropyl: {
    id: 'isopropyl',
    label: 'Isopropyl (-CH(CH₃)₂)',
    shortLabel: '-CH(CH₃)₂',
    formulaPart: 'CH(CH₃)₂',
    commonStem: 'isopropyl',
    iupacPrefix: 'propan-2-yl',
    parentName: 'propan-2-amine',
    parentStem: 'propan',
    parentLocantSuffix: '-2-amine',
    carbons: 3,
    hydrogens: 7,
    chainLength: 3,
    priority: 3.5,
    isAryl: false,
    hasDoubleBond: false,
    smilesFragment: 'C(C)C',
  },
  butyl: {
    id: 'butyl',
    label: 'Butyl (-CH₂CH₂CH₂CH₃)',
    shortLabel: '-CH₂CH₂CH₂CH₃',
    formulaPart: 'C₄H₉',
    commonStem: 'butyl',
    iupacPrefix: 'butyl',
    parentName: 'butan-1-amine',
    parentStem: 'butan',
    parentLocantSuffix: '-1-amine',
    carbons: 4,
    hydrogens: 9,
    chainLength: 4,
    priority: 5,
    isAryl: false,
    hasDoubleBond: false,
    smilesFragment: 'CCCC',
  },
  allyl: {
    id: 'allyl',
    label: 'Allyl (-CH₂CH=CH₂)',
    shortLabel: '-CH₂CH=CH₂',
    formulaPart: 'CH₂CH=CH₂',
    commonStem: 'allyl',
    iupacPrefix: 'prop-2-en-1-yl',
    parentName: 'prop-2-en-1-amine',
    parentStem: 'prop-2-en',
    parentLocantSuffix: '-1-amine',
    carbons: 3,
    hydrogens: 5,
    chainLength: 3,
    priority: 4.5,
    isAryl: false,
    hasDoubleBond: true,
    smilesFragment: 'CC=C',
  },
  phenyl: {
    id: 'phenyl',
    label: 'Phenyl (-C₆H₅)',
    shortLabel: '-C₆H₅',
    formulaPart: 'C₆H₅',
    commonStem: 'phenyl',
    iupacPrefix: 'phenyl',
    parentName: 'benzenamine',
    parentStem: 'benzen',
    parentLocantSuffix: 'amine',
    carbons: 6,
    hydrogens: 5,
    chainLength: 6,
    priority: 10,
    isAryl: true,
    hasDoubleBond: false,
    smilesFragment: 'C1=CC=CC=C1',
  },
}

export interface PresetDefinition {
  id: PresetId
  buttonLabel: string
  /** 3 nitrogen slots when representable as simple/mixed N-substituents; null for diamine or ring-substituted presets. */
  slots: readonly [SubstituentId, SubstituentId, SubstituentId] | null
  specialId?: SpecialPresetId
  sourceNote: string
}

export const AMINE_PRESETS: readonly PresetDefinition[] = [
  { id: 'ammonia', buttonLabel: 'NH₃', slots: ['H', 'H', 'H'], sourceNote: 'Section 9.1 parent template' },
  { id: 'methanamine', buttonLabel: 'Methanamine', slots: ['methyl', 'H', 'H'], sourceNote: 'Section 9.3 text' },
  { id: 'ethanamine', buttonLabel: 'Ethanamine', slots: ['ethyl', 'H', 'H'], sourceNote: 'Table 9.1' },
  { id: 'propan-1-amine', buttonLabel: 'Propan-1-amine', slots: ['propyl', 'H', 'H'], sourceNote: 'Table 9.1' },
  { id: 'propan-2-amine', buttonLabel: 'Propan-2-amine', slots: ['isopropyl', 'H', 'H'], sourceNote: 'Table 9.1' },
  { id: 'n-methylethanamine', buttonLabel: 'N-Methylethanamine', slots: ['methyl', 'ethyl', 'H'], sourceNote: 'Table 9.1' },
  { id: 'trimethylamine', buttonLabel: '(CH₃)₃N (Fig. 9.1)', slots: ['methyl', 'methyl', 'methyl'], sourceNote: 'Fig. 9.1 & Table 9.1' },
  { id: 'n-n-diethylethanamine', buttonLabel: 'N,N-Diethylethanamine', slots: ['ethyl', 'ethyl', 'ethyl'], sourceNote: 'Section 9.3 text' },
  { id: 'n-n-diethylbutan-1-amine', buttonLabel: 'N,N-Diethylbutan-1-amine', slots: ['ethyl', 'ethyl', 'butyl'], sourceNote: 'Table 9.1' },
  { id: 'prop-2-en-1-amine', buttonLabel: 'Prop-2-en-1-amine', slots: ['allyl', 'H', 'H'], sourceNote: 'Table 9.1' },
  { id: 'ethane-1,2-diamine', buttonLabel: 'Ethane-1,2-diamine', slots: null, specialId: 'ethane-1,2-diamine', sourceNote: 'Section 9.3 text' },
  { id: 'hexane-1,6-diamine', buttonLabel: 'Hexane-1,6-diamine', slots: null, specialId: 'hexane-1,6-diamine', sourceNote: 'Table 9.1' },
  { id: 'aniline', buttonLabel: 'Aniline / Benzenamine', slots: ['phenyl', 'H', 'H'], sourceNote: 'Table 9.1' },
  { id: '2-methylaniline', buttonLabel: '2-Methylaniline', slots: null, specialId: '2-methylaniline', sourceNote: 'Table 9.1' },
  { id: '4-bromobenzenamine', buttonLabel: '4-Bromobenzenamine', slots: null, specialId: '4-bromobenzenamine', sourceNote: 'Table 9.1' },
  { id: 'n-n-dimethylbenzenamine', buttonLabel: 'N,N-Dimethylbenzenamine', slots: ['phenyl', 'methyl', 'methyl'], sourceNote: 'Table 9.1' },
] as const

export interface AmineAnalysis {
  presetId: PresetId | null
  specialId: SpecialPresetId | null
  slots: readonly [SubstituentId, SubstituentId, SubstituentId] | null
  /** Index (0, 1, 2) of the slot serving as IUPAC parent in custom 3-slot mode, or null. */
  parentSlotIndex: 0 | 1 | 2 | null
  /** Indices of the slots serving as N-substituents in custom 3-slot mode. */
  nSubSlotIndices: readonly (0 | 1 | 2)[]
  cNBonds: 0 | 1 | 2 | 3
  nHBonds: 0 | 1 | 2 | 3
  amineClassLabel: string
  amineClassShort: AmineClass | 'NH₃'
  simpleOrMixed: 'Simple' | 'Mixed' | 'N/A'
  categoryLabel: 'Parent hydride' | 'Alkylamine' | 'Arylamine'
  isDiamine: boolean
  isTrimethylamine: boolean
  hybridisationLabel: string
  angleReadout: string
  commonName: string
  iupacName: string
  iupacAlt?: string
  iupacTokens: readonly NameToken[]
  condensedFormula: string
  molecularFormula: string
  smiles: string
  derivationSteps: readonly [string, string, string]
  sourceNote: string | null
}

const SUBSCRIPT_DIGITS = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉']

export function toSubscripts(text: string): string {
  return text.replace(/\d/g, (d) => SUBSCRIPT_DIGITS[Number(d)] ?? d)
}

function capitalizeFirst(s: string): string {
  if (!s) return s
  return s[0].toUpperCase() + s.slice(1)
}

function multPrefix(count: number): string {
  if (count === 2) return 'di'
  if (count === 3) return 'tri'
  return ''
}

function smilesFromSlots(slots: readonly [SubstituentId, SubstituentId, SubstituentId]): string {
  const subs = slots.filter((s) => s !== 'H')
  if (subs.length === 0) return 'N'
  const frags = subs.map((s) => SUBSTITUENT_META[s].smilesFragment)
  if (frags.length === 1) return `N${frags[0]}`
  if (frags.length === 2) return `${frags[0]}N${frags[1]}`
  return `${frags[0]}N(${frags[1]})${frags[2]}`
}

function condensedFromSlots(slots: readonly [SubstituentId, SubstituentId, SubstituentId]): string {
  const subs = slots.filter((s) => s !== 'H')
  if (subs.length === 0) return 'NH₃'
  if (subs.length === 1) {
    const id = subs[0]
    if (id === 'methyl') return 'CH₃–NH₂'
    if (id === 'ethyl') return 'CH₃–CH₂–NH₂'
    if (id === 'propyl') return 'CH₃–CH₂–CH₂–NH₂'
    if (id === 'isopropyl') return 'CH₃–CH(NH₂)–CH₃'
    if (id === 'butyl') return 'CH₃–CH₂–CH₂–CH₂–NH₂'
    if (id === 'allyl') return 'NH₂–CH₂–CH=CH₂'
    return 'C₆H₅–NH₂'
  }
  if (subs.length === 2) {
    const [a, b] = subs
    if (a === b) return `(${SUBSTITUENT_META[a].formulaPart})₂NH`
    if (a === 'methyl' && b === 'ethyl') return 'CH₃–NH–CH₂–CH₃'
    if (b === 'methyl' && a === 'ethyl') return 'CH₃–NH–CH₂–CH₃'
    return `${SUBSTITUENT_META[a].formulaPart}–NH–${SUBSTITUENT_META[b].formulaPart}`
  }
  const counts = new Map<SubstituentId, number>()
  for (const s of subs) counts.set(s, (counts.get(s) ?? 0) + 1)
  if (counts.size === 1) {
    const only = subs[0]
    return `(${SUBSTITUENT_META[only].formulaPart})₃N`
  }
  if (counts.get('phenyl') === 1 && counts.get('methyl') === 2) return 'C₆H₅N(CH₃)₂'
  if (counts.get('ethyl') === 2 && counts.get('butyl') === 1) return '(C₂H₅)₂N–CH₂–CH₂–CH₂–CH₃'
  const parts: string[] = []
  for (const [id, n] of counts.entries()) {
    const fp = SUBSTITUENT_META[id].formulaPart
    parts.push(n > 1 ? `(${fp})₂` : fp)
  }
  if (parts.length === 3) {
    return `${parts[0]}–N(${parts[1]})–${parts[2]}`
  }
  return parts[0].startsWith('(') ? `${parts[0]}N–${parts[1]}` : `${parts[0]}N${parts[1]}`
}

function slotsSignature(slots: readonly [SubstituentId, SubstituentId, SubstituentId]): string {
  return [...slots].sort().join('|')
}

interface CanonicalMatch {
  presetId: PresetId
  commonName: string
  iupacName: string
  iupacAlt?: string
  sourceNote: string
}

const CANONICAL_BY_SIGNATURE = new Map<string, CanonicalMatch>([
  [
    slotsSignature(['H', 'H', 'H']),
    {
      presetId: 'ammonia',
      commonName: 'Ammonia',
      iupacName: 'Ammonia (parent hydride)',
      sourceNote: 'Section 9.1 parent template',
    },
  ],
  [
    slotsSignature(['methyl', 'H', 'H']),
    {
      presetId: 'methanamine',
      commonName: NCERT_9_3_TEXT_AMINES[0].common ?? 'Methylamine',
      iupacName: NCERT_9_3_TEXT_AMINES[0].iupac,
      sourceNote: 'Section 9.3 text',
    },
  ],
  [
    slotsSignature(['ethyl', 'H', 'H']),
    {
      presetId: 'ethanamine',
      commonName: NCERT_TABLE_9_1[0].common ?? 'Ethylamine',
      iupacName: NCERT_TABLE_9_1[0].iupac,
      sourceNote: 'NCERT Table 9.1',
    },
  ],
  [
    slotsSignature(['propyl', 'H', 'H']),
    {
      presetId: 'propan-1-amine',
      commonName: NCERT_TABLE_9_1[1].common ?? 'n-Propylamine',
      iupacName: NCERT_TABLE_9_1[1].iupac,
      sourceNote: 'NCERT Table 9.1',
    },
  ],
  [
    slotsSignature(['isopropyl', 'H', 'H']),
    {
      presetId: 'propan-2-amine',
      commonName: NCERT_TABLE_9_1[2].common ?? 'Isopropylamine',
      iupacName: NCERT_TABLE_9_1[2].iupac,
      sourceNote: 'NCERT Table 9.1',
    },
  ],
  [
    slotsSignature(['methyl', 'ethyl', 'H']),
    {
      presetId: 'n-methylethanamine',
      commonName: NCERT_TABLE_9_1[3].common ?? 'Ethylmethylamine',
      iupacName: NCERT_TABLE_9_1[3].iupac,
      sourceNote: 'NCERT Table 9.1',
    },
  ],
  [
    slotsSignature(['methyl', 'methyl', 'methyl']),
    {
      presetId: 'trimethylamine',
      commonName: NCERT_TABLE_9_1[4].common ?? 'Trimethylamine',
      iupacName: NCERT_TABLE_9_1[4].iupac,
      sourceNote: 'NCERT Fig. 9.1 & Table 9.1',
    },
  ],
  [
    slotsSignature(['ethyl', 'ethyl', 'ethyl']),
    {
      presetId: 'n-n-diethylethanamine',
      commonName: 'Not listed',
      iupacName: NCERT_9_3_TEXT_AMINES[2].iupac,
      sourceNote: 'Section 9.3 text (common name: Triethylamine; text highlights IUPAC)',
    },
  ],
  [
    slotsSignature(['ethyl', 'ethyl', 'butyl']),
    {
      presetId: 'n-n-diethylbutan-1-amine',
      commonName: NCERT_TABLE_9_1[5].common ?? 'N,N-Diethylbutylamine',
      iupacName: NCERT_TABLE_9_1[5].iupac,
      sourceNote: 'NCERT Table 9.1',
    },
  ],
  [
    slotsSignature(['allyl', 'H', 'H']),
    {
      presetId: 'prop-2-en-1-amine',
      commonName: NCERT_TABLE_9_1[6].common ?? 'Allylamine',
      iupacName: NCERT_TABLE_9_1[6].iupac,
      sourceNote: 'NCERT Table 9.1',
    },
  ],
  [
    slotsSignature(['phenyl', 'H', 'H']),
    {
      presetId: 'aniline',
      commonName: NCERT_TABLE_9_1[8].common ?? 'Aniline',
      iupacName: NCERT_TABLE_9_1[8].iupac,
      iupacAlt: NCERT_TABLE_9_1[8].iupacAlt,
      sourceNote: 'NCERT Table 9.1',
    },
  ],
  [
    slotsSignature(['phenyl', 'methyl', 'methyl']),
    {
      presetId: 'n-n-dimethylbenzenamine',
      commonName: NCERT_TABLE_9_1[11].common ?? 'N,N-Dimethylaniline',
      iupacName: NCERT_TABLE_9_1[11].iupac,
      sourceNote: 'NCERT Table 9.1',
    },
  ],
])

function buildCustomCommonName(subs: readonly SubstituentId[]): string {
  if (subs.length === 0) return 'Ammonia'
  if (subs.length === 1) {
    const s = subs[0]
    if (s === 'phenyl') return 'Aniline'
    if (s === 'propyl') return 'n-Propylamine'
    return `${capitalizeFirst(SUBSTITUENT_META[s].commonStem)}amine`
  }

  const hasPhenyl = subs.includes('phenyl')
  if (hasPhenyl) {
    const phenylCount = subs.filter((s) => s === 'phenyl').length
    const others = subs.filter((s) => s !== 'phenyl')
    if (others.length === 0) {
      return phenylCount === 2 ? 'Diphenylamine' : 'Triphenylamine'
    }
    const grouped = new Map<SubstituentId, number>()
    for (const o of others) grouped.set(o, (grouped.get(o) ?? 0) + 1)
    if (phenylCount === 2 && others.length === 1) {
      return `N-${capitalizeFirst(SUBSTITUENT_META[others[0]].commonStem)}diphenylamine`
    }
    const entries = [...grouped.entries()].sort((a, b) =>
      SUBSTITUENT_META[a[0]].commonStem.localeCompare(SUBSTITUENT_META[b[0]].commonStem)
    )
    const parts = entries.map(([id, n], idx) => {
      const loc = n === 2 ? 'N,N-' : 'N-'
      const stem = `${multPrefix(n)}${SUBSTITUENT_META[id].commonStem}`
      return `${loc}${idx === 0 ? capitalizeFirst(stem) : stem}`
    })
    return `${parts.join('-')}aniline`
  }

  const grouped = new Map<SubstituentId, number>()
  for (const s of subs) grouped.set(s, (grouped.get(s) ?? 0) + 1)
  const entries = [...grouped.entries()].sort((a, b) =>
    SUBSTITUENT_META[a[0]].commonStem.localeCompare(SUBSTITUENT_META[b[0]].commonStem)
  )
  const body = entries.map(([id, n]) => `${multPrefix(n)}${SUBSTITUENT_META[id].commonStem}`).join('')
  return `${capitalizeFirst(body)}amine`
}

function buildIupacFromSlots(
  slots: readonly [SubstituentId, SubstituentId, SubstituentId]
): {
  parentSlotIndex: 0 | 1 | 2 | null
  nSubSlotIndices: (0 | 1 | 2)[]
  iupacName: string
  tokens: NameToken[]
} {
  const nonH: { idx: 0 | 1 | 2; id: SubstituentId }[] = []
  slots.forEach((id, i) => {
    if (id !== 'H') nonH.push({ idx: i as 0 | 1 | 2, id })
  })

  if (nonH.length === 0) {
    return {
      parentSlotIndex: null,
      nSubSlotIndices: [],
      iupacName: 'Ammonia (parent hydride)',
      tokens: [{ text: 'Ammonia', kind: 'parent' }],
    }
  }

  // Choose highest-priority substituent as parent chain/ring; ties broken deterministically by slot index.
  let best = nonH[0]
  for (const item of nonH.slice(1)) {
    if (SUBSTITUENT_META[item.id].priority > SUBSTITUENT_META[best.id].priority) {
      best = item
    }
  }

  const parentMeta = SUBSTITUENT_META[best.id]
  const nSubs = nonH.filter((item) => item.idx !== best.idx)
  const nSubSlotIndices = nSubs.map((item) => item.idx)

  if (nSubs.length === 0) {
    const tokens: NameToken[] = [
      { text: capitalizeFirst(parentMeta.parentStem), kind: 'parent' },
      ...(parentMeta.parentLocantSuffix.includes('-1-') || parentMeta.parentLocantSuffix.includes('-2-')
        ? [
            { text: '-', kind: 'punctuation' as const },
            { text: parentMeta.parentLocantSuffix.slice(1, 2), kind: 'locant' as const },
            { text: '-', kind: 'punctuation' as const },
            { text: 'amine', kind: 'suffix' as const },
          ]
        : [{ text: parentMeta.parentLocantSuffix, kind: 'suffix' as const }]),
    ]
    return {
      parentSlotIndex: best.idx,
      nSubSlotIndices,
      iupacName: capitalizeFirst(parentMeta.parentName),
      tokens,
    }
  }

  const grouped = new Map<SubstituentId, number>()
  for (const sub of nSubs) grouped.set(sub.id, (grouped.get(sub.id) ?? 0) + 1)

  const sortedGroups = [...grouped.entries()].sort((a, b) =>
    SUBSTITUENT_META[a[0]].iupacPrefix.localeCompare(SUBSTITUENT_META[b[0]].iupacPrefix)
  )

  const tokens: NameToken[] = []
  sortedGroups.forEach(([id, count], gi) => {
    if (gi > 0) tokens.push({ text: '-', kind: 'punctuation' })
    const meta = SUBSTITUENT_META[id]
    tokens.push({ text: count === 2 ? 'N,N' : 'N', kind: 'locant' })
    tokens.push({ text: '-', kind: 'punctuation' })
    const needsParens = meta.iupacPrefix.includes('-')
    const rawSub = needsParens
      ? count === 2
        ? `bis(${meta.iupacPrefix})`
        : `(${meta.iupacPrefix})`
      : `${multPrefix(count)}${meta.iupacPrefix}`
    const formattedSub = gi === 0 ? capitalizeFirst(rawSub) : rawSub
    tokens.push({ text: formattedSub, kind: 'substituent' })
  })

  tokens.push({ text: parentMeta.parentStem, kind: 'parent' })
  if (parentMeta.parentLocantSuffix.startsWith('-')) {
    const locDigit = parentMeta.parentLocantSuffix.slice(1, 2)
    tokens.push({ text: '-', kind: 'punctuation' })
    tokens.push({ text: locDigit, kind: 'locant' })
    tokens.push({ text: '-', kind: 'punctuation' })
    tokens.push({ text: 'amine', kind: 'suffix' })
  } else {
    tokens.push({ text: parentMeta.parentLocantSuffix, kind: 'suffix' })
  }

  const iupacName = tokens.map((t) => t.text).join('')
  return {
    parentSlotIndex: best.idx,
    nSubSlotIndices,
    iupacName,
    tokens,
  }
}

export function analyzeSlots(slots: readonly [SubstituentId, SubstituentId, SubstituentId]): AmineAnalysis {
  const subs = slots.filter((s) => s !== 'H')
  const cNBonds = subs.length as 0 | 1 | 2 | 3
  const nHBonds = (3 - cNBonds) as 0 | 1 | 2 | 3
  const sig = slotsSignature(slots)
  const canonical = CANONICAL_BY_SIGNATURE.get(sig)

  const isTrimethylamine =
    slots[0] === 'methyl' && slots[1] === 'methyl' && slots[2] === 'methyl'
  const hasAryl = subs.some((s) => SUBSTITUENT_META[s].isAryl)
  const uniqueSubs = new Set(subs)

  const amineClassShort: AmineClass | 'NH₃' =
    cNBonds === 0 ? 'NH₃' : cNBonds === 1 ? '1°' : cNBonds === 2 ? '2°' : '3°'
  const amineClassLabel =
    cNBonds === 0
      ? 'Ammonia (NH₃ baseline)'
      : cNBonds === 1
        ? 'Primary (1°) amine'
        : cNBonds === 2
          ? 'Secondary (2°) amine'
          : 'Tertiary (3°) amine'

  const simpleOrMixed: 'Simple' | 'Mixed' | 'N/A' =
    cNBonds <= 1 ? 'N/A' : uniqueSubs.size === 1 ? 'Simple' : 'Mixed'

  const categoryLabel: 'Parent hydride' | 'Alkylamine' | 'Arylamine' =
    cNBonds === 0 ? 'Parent hydride' : hasAryl ? 'Arylamine' : 'Alkylamine'

  const { parentSlotIndex, nSubSlotIndices, iupacName, tokens } = buildIupacFromSlots(slots)
  const commonName = canonical ? canonical.commonName : buildCustomCommonName(subs)
  const smiles = smilesFromSlots(slots)
  const molFormula = cNBonds === 0 ? 'NH₃' : toSubscripts(molecularFormula(parseSmiles(smiles)))
  const condensed = condensedFromSlots(slots)

  const step1 =
    cNBonds === 0
      ? 'Zero carbon groups and 3 H atoms on N -> Ammonia (NH₃ baseline template).'
      : `Count carbon groups directly on N: ${cNBonds} C-N bond${cNBonds > 1 ? 's' : ''} and ${nHBonds} N-H bond${nHBonds === 1 ? '' : 's'} -> ${amineClassLabel}${simpleOrMixed !== 'N/A' ? ` (${simpleOrMixed.toLowerCase()})` : ''}, ${categoryLabel.toLowerCase()}.`

  let step2 = 'All three N-H bonds remain; swap any H for -R or -Ar to form an amine.'
  if (parentSlotIndex !== null) {
    const pMeta = SUBSTITUENT_META[slots[parentSlotIndex]]
    if (pMeta.isAryl) {
      step2 = 'Aromatic ring bonded directly to N outranks alkyl arms -> parent is benzenamine (or aniline), ring C-1 at N.'
    } else if (pMeta.id === 'isopropyl') {
      step2 = 'Longest chain attached to N is 3 carbons with N at C-2 -> parent alkanamine is propan-2-amine (still 1° when only 1 C-N bond).'
    } else if (pMeta.id === 'allyl') {
      step2 = 'Unsaturated 3-carbon chain numbered from the C bonded to N -> C-1 at CH₂, C=C at C-2 -> parent is prop-2-en-1-amine.'
    } else {
      step2 = `Longest carbon chain on N has ${pMeta.chainLength} carbon${pMeta.chainLength > 1 ? 's' : ''} -> parent alkanamine is ${pMeta.parentName}.`
    }
  }

  let step3 = 'Nitrogen is sp³ hybridised with 1 unshared lone pair in a trigonal pyramid.'
  if (cNBonds === 1 && parentSlotIndex !== null) {
    const pMeta = SUBSTITUENT_META[slots[parentSlotIndex]]
    step3 = `Only one group on N (no N-substituents needed) -> replace -e of parent hydrocarbon with -amine -> ${canonical ? canonical.iupacName : iupacName}.`
  } else if (cNBonds >= 2) {
    const nNames = nSubSlotIndices.map((idx) => SUBSTITUENT_META[slots[idx]].iupacPrefix)
    const locText = nNames.length === 2 && nNames[0] === nNames[1] ? 'N,N-' : 'N-'
    step3 = `Remaining N-bonded group${nNames.length > 1 ? 's' : ''} (${nNames.join(', ')}) take italic ${locText} prefix${nNames.length > 1 ? 'es' : ''} -> ${canonical ? canonical.iupacName : iupacName}.`
  }

  const angleReadout = isTrimethylamine
    ? `${NCERT_FIG_9_1_TRIMETHYLAMINE.bondAngleDeg}° C-N-C (< ${NCERT_FIG_9_1_TRIMETHYLAMINE.tetrahedralAngleDeg}°)`
    : '< 109.5° C-N-E (compressed by lone pair)'

  return {
    presetId: canonical?.presetId ?? null,
    specialId: null,
    slots,
    parentSlotIndex,
    nSubSlotIndices,
    cNBonds,
    nHBonds,
    amineClassLabel,
    amineClassShort,
    simpleOrMixed,
    categoryLabel,
    isDiamine: false,
    isTrimethylamine,
    hybridisationLabel: 'sp³ · pyramidal · 1 lone pair',
    angleReadout,
    commonName,
    iupacName: canonical ? canonical.iupacName : iupacName,
    iupacAlt: canonical?.iupacAlt,
    iupacTokens: tokens,
    condensedFormula: condensed,
    molecularFormula: molFormula,
    smiles,
    derivationSteps: [step1, step2, step3],
    sourceNote: canonical?.sourceNote ?? 'Custom N-substituted amine',
  }
}

export function analyzePreset(presetId: PresetId): AmineAnalysis {
  const preset = AMINE_PRESETS.find((p) => p.id === presetId)
  if (!preset) return analyzeSlots(['methyl', 'methyl', 'methyl'])

  if (preset.slots) {
    return analyzeSlots(preset.slots)
  }

  if (preset.specialId === 'ethane-1,2-diamine') {
    const row = NCERT_9_3_TEXT_AMINES[1]
    return {
      presetId,
      specialId: 'ethane-1,2-diamine',
      slots: null,
      parentSlotIndex: null,
      nSubSlotIndices: [],
      cNBonds: 1,
      nHBonds: 2,
      amineClassLabel: 'Primary (1°) diamine',
      amineClassShort: '1°',
      simpleOrMixed: 'N/A',
      categoryLabel: 'Alkylamine',
      isDiamine: true,
      isTrimethylamine: false,
      hybridisationLabel: 'sp³ · pyramidal · 1 lone pair per N',
      angleReadout: '< 109.5° C-N-H (pyramidal at each N)',
      commonName: 'Not listed',
      iupacName: row.iupac,
      iupacTokens: [
        { text: 'Ethan', kind: 'parent' },
        { text: 'e', kind: 'retained-e' },
        { text: '-', kind: 'punctuation' },
        { text: '1,2', kind: 'locant' },
        { text: '-', kind: 'punctuation' },
        { text: 'di', kind: 'substituent' },
        { text: 'amine', kind: 'suffix' },
      ],
      condensedFormula: row.unicode,
      molecularFormula: toSubscripts(molecularFormula(parseSmiles(row.smiles))),
      smiles: row.smiles,
      derivationSteps: [
        'Each terminal -NH₂ forms 1 C-N bond and keeps 2 N-H bonds -> primary (1°) diamine.',
        '2-carbon parent chain numbered C-1 and C-2; both amino positions marked as 1,2.',
        'Suffix -diamine starts with consonant d, so the trailing -e of ethane is retained -> Ethane-1,2-diamine.',
      ],
      sourceNote: 'Section 9.3 text (common name Ethylenediamine omitted in Table 9.1)',
    }
  }

  if (preset.specialId === 'hexane-1,6-diamine') {
    const row = NCERT_TABLE_9_1[7]
    return {
      presetId,
      specialId: 'hexane-1,6-diamine',
      slots: null,
      parentSlotIndex: null,
      nSubSlotIndices: [],
      cNBonds: 1,
      nHBonds: 2,
      amineClassLabel: 'Primary (1°) diamine',
      amineClassShort: '1°',
      simpleOrMixed: 'N/A',
      categoryLabel: 'Alkylamine',
      isDiamine: true,
      isTrimethylamine: false,
      hybridisationLabel: 'sp³ · pyramidal · 1 lone pair per N',
      angleReadout: '< 109.5° C-N-H (pyramidal at each N)',
      commonName: row.common ?? 'Hexamethylenediamine',
      iupacName: row.iupac,
      iupacTokens: [
        { text: 'Hexan', kind: 'parent' },
        { text: 'e', kind: 'retained-e' },
        { text: '-', kind: 'punctuation' },
        { text: '1,6', kind: 'locant' },
        { text: '-', kind: 'punctuation' },
        { text: 'di', kind: 'substituent' },
        { text: 'amine', kind: 'suffix' },
      ],
      condensedFormula: row.unicode,
      molecularFormula: toSubscripts(molecularFormula(parseSmiles(row.smiles))),
      smiles: row.smiles,
      derivationSteps: [
        'Each terminal -NH₂ forms 1 C-N bond and keeps 2 N-H bonds -> primary (1°) diamine.',
        '6-carbon continuous chain numbered C-1 to C-6; amino groups sit at C-1 and C-6.',
        'Keep the final -e of hexane before consonant d in -diamine -> Hexane-1,6-diamine.',
      ],
      sourceNote: 'NCERT Table 9.1',
    }
  }

  if (preset.specialId === '2-methylaniline') {
    const row = NCERT_TABLE_9_1[9]
    return {
      presetId,
      specialId: '2-methylaniline',
      slots: null,
      parentSlotIndex: null,
      nSubSlotIndices: [],
      cNBonds: 1,
      nHBonds: 2,
      amineClassLabel: 'Primary (1°) amine',
      amineClassShort: '1°',
      simpleOrMixed: 'N/A',
      categoryLabel: 'Arylamine',
      isDiamine: false,
      isTrimethylamine: false,
      hybridisationLabel: 'sp³ · pyramidal · 1 lone pair',
      angleReadout: '< 109.5° C-N-H (pyramidal N on aryl ring)',
      commonName: row.common ?? 'o-Toluidine',
      iupacName: row.iupac,
      iupacTokens: [
        { text: '2', kind: 'locant' },
        { text: '-', kind: 'punctuation' },
        { text: 'Methyl', kind: 'substituent' },
        { text: 'anilin', kind: 'parent' },
        { text: 'e', kind: 'suffix' },
      ],
      condensedFormula: row.unicode,
      molecularFormula: toSubscripts(molecularFormula(parseSmiles(row.smiles))),
      smiles: row.smiles,
      derivationSteps: [
        'Nitrogen forms 1 C-N bond directly to the benzene ring and keeps 2 N-H bonds -> 1° arylamine.',
        'Number the benzene ring starting at the -NH₂ carbon as C-1 so -CH₃ sits at C-2 (ortho).',
        'Prefix 2-methyl to IUPAC-accepted parent aniline -> 2-Methylaniline.',
      ],
      sourceNote: 'NCERT Table 9.1',
    }
  }

  // 4-bromobenzenamine
  const row = NCERT_TABLE_9_1[10]
  return {
    presetId,
    specialId: '4-bromobenzenamine',
    slots: null,
    parentSlotIndex: null,
    nSubSlotIndices: [],
    cNBonds: 1,
    nHBonds: 2,
    amineClassLabel: 'Primary (1°) amine',
    amineClassShort: '1°',
    simpleOrMixed: 'N/A',
    categoryLabel: 'Arylamine',
    isDiamine: false,
    isTrimethylamine: false,
    hybridisationLabel: 'sp³ · pyramidal · 1 lone pair',
    angleReadout: '< 109.5° C-N-H (pyramidal N on aryl ring)',
    commonName: row.common ?? 'p-Bromoaniline',
    iupacName: row.iupac,
    iupacAlt: row.iupacAlt,
    iupacTokens: [
      { text: '4', kind: 'locant' },
      { text: '-', kind: 'punctuation' },
      { text: 'Bromo', kind: 'substituent' },
      { text: 'benzen', kind: 'parent' },
      { text: 'amine', kind: 'suffix' },
    ],
    condensedFormula: row.unicode,
    molecularFormula: toSubscripts(molecularFormula(parseSmiles(row.smiles))),
    smiles: row.smiles,
    derivationSteps: [
      'Nitrogen forms 1 C-N bond directly to the benzene ring and keeps 2 N-H bonds -> 1° arylamine.',
      'Number the benzene ring from the -NH₂ carbon as C-1; the para bromo group takes locant C-4.',
      'Combine 4-bromo with benzenamine (or accepted aniline) -> 4-Bromobenzenamine (or 4-Bromoaniline).',
    ],
    sourceNote: 'NCERT Table 9.1',
  }
}
