import { SMath } from '@/lib/stable-math'
import {
  NCERT_10_4_VITAMIN_CLASSIFICATION,
  NCERT_TABLE_10_3,
  type VitaminRecord,
  type VitaminSolubility,
} from './ncert-c12-unit10-data'

/** Step count for Scrolly 1 (vitamin-solubility-storage). */
export const SOLUBILITY_SCROLLY_STEPS = 4

/** Step count for Scrolly 2 (vitamin-deficiency-body-map). */
export const DEFICIENCY_SCROLLY_STEPS = 4

/** Clamp a Scrolly step index to [0, count - 1]. */
export function clampStep(step: number, count: number): number {
  if (!Number.isFinite(step) || count <= 0) return 0
  return Math.max(0, Math.min(count - 1, Math.trunc(step)))
}

export type VitaminId = 'A' | 'B1' | 'B2' | 'B6' | 'B12' | 'C' | 'D' | 'E' | 'K'

export type StorageRuleId =
  | 'fat-stored'
  | 'water-excreted'
  | 'water-b12-stored'

export type TargetOrganId =
  | 'eye'
  | 'growth'
  | 'epithelium'
  | 'nerve'
  | 'rbc-hb'
  | 'gums'
  | 'bone'
  | 'rbc-muscle'
  | 'clotting'

export type SourceIconId =
  | 'sunlight'
  | 'carrot'
  | 'citrus'
  | 'fish'
  | 'egg'
  | 'milk'
  | 'leafy'
  | 'oil'
  | 'yeast'
  | 'meat'

export interface SourceBadge {
  icon: SourceIconId
  label: string
}

export interface VitaminModel {
  id: VitaminId
  shortCode: string
  chipLabel: string
  record: VitaminRecord
  storageRule: StorageRuleId
  storageLabel: string
  targetOrgan: TargetOrganId
  targetTitle: string
  deficiencyShort: string
  healthyShort: string
  depletionHalfLifeDays: number
  sourceBadges: readonly SourceBadge[]
}

export const STORAGE_RULE_OPTIONS: readonly {
  id: StorageRuleId
  label: string
  shortLabel: string
}[] = [
  {
    id: 'fat-stored',
    label: 'Fat-soluble (stored in liver & adipose)',
    shortLabel: 'Fat-soluble: stored in liver & adipose',
  },
  {
    id: 'water-excreted',
    label: 'Water-soluble (not stored, excreted in urine)',
    shortLabel: 'Water-soluble: not stored, excreted in urine',
  },
  {
    id: 'water-b12-stored',
    label: 'Water-soluble (exception: stored in body)',
    shortLabel: 'Water-soluble exception: stored in body',
  },
] as const

interface VitaminUiMeta {
  id: VitaminId
  shortCode: string
  chipLabel: string
  targetOrgan: TargetOrganId
  targetTitle: string
  deficiencyShort: string
  healthyShort: string
  depletionHalfLifeDays: number
  sourceBadges: readonly SourceBadge[]
}

const META_BY_SL_NO: Record<VitaminRecord['slNo'], VitaminUiMeta> = {
  1: {
    id: 'A',
    shortCode: 'A',
    chipLabel: 'Vit A',
    targetOrgan: 'eye',
    targetTitle: 'Cornea & Night Vision',
    deficiencyShort: 'Xerophthalmia & night blindness',
    healthyShort: 'Clear cornea & dim-light vision',
    depletionHalfLifeDays: 54,
    sourceBadges: [
      { icon: 'fish', label: 'Fish liver oil' },
      { icon: 'carrot', label: 'Carrots' },
      { icon: 'milk', label: 'Butter & milk' },
    ],
  },
  2: {
    id: 'B1',
    shortCode: 'B₁',
    chipLabel: 'B₁ (Thiamine)',
    targetOrgan: 'growth',
    targetTitle: 'Appetite & Growth',
    deficiencyShort: 'Beri beri (appetite loss, slow growth)',
    healthyShort: 'Normal appetite & growth',
    depletionHalfLifeDays: 8,
    sourceBadges: [
      { icon: 'yeast', label: 'Yeast, cereals' },
      { icon: 'milk', label: 'Milk' },
      { icon: 'leafy', label: 'Green veg' },
    ],
  },
  3: {
    id: 'B2',
    shortCode: 'B₂',
    chipLabel: 'B₂ (Riboflavin)',
    targetOrgan: 'epithelium',
    targetTitle: 'Lips, Skin & Digestion',
    deficiencyShort: 'Cheilosis, GI distress, burning skin',
    healthyShort: 'Intact lip corners & mucosa',
    depletionHalfLifeDays: 9,
    sourceBadges: [
      { icon: 'milk', label: 'Milk' },
      { icon: 'egg', label: 'Eggwhite' },
      { icon: 'meat', label: 'Liver & kidney' },
    ],
  },
  4: {
    id: 'B6',
    shortCode: 'B₆',
    chipLabel: 'B₆ (Pyridoxine)',
    targetOrgan: 'nerve',
    targetTitle: 'Neural Signalling',
    deficiencyShort: 'Convulsions',
    healthyShort: 'Steady neural impulses',
    depletionHalfLifeDays: 9,
    sourceBadges: [
      { icon: 'yeast', label: 'Yeast, cereals' },
      { icon: 'egg', label: 'Egg yolk' },
      { icon: 'milk', label: 'Milk & grams' },
    ],
  },
  5: {
    id: 'B12',
    shortCode: 'B₁₂',
    chipLabel: 'Vit B₁₂',
    targetOrgan: 'rbc-hb',
    targetTitle: 'RBC Haemoglobin',
    deficiencyShort: 'Pernicious anaemia (low Hb)',
    healthyShort: 'Hb-rich red blood cells',
    depletionHalfLifeDays: 58,
    sourceBadges: [
      { icon: 'meat', label: 'Meat' },
      { icon: 'fish', label: 'Fish' },
      { icon: 'egg', label: 'Egg & curd' },
    ],
  },
  6: {
    id: 'C',
    shortCode: 'C',
    chipLabel: 'C (Ascorbic acid)',
    targetOrgan: 'gums',
    targetTitle: 'Gums & Capillaries',
    deficiencyShort: 'Scurvy (bleeding gums)',
    healthyShort: 'Firm, intact gum tissue',
    depletionHalfLifeDays: 7,
    sourceBadges: [
      { icon: 'citrus', label: 'Citrus fruits' },
      { icon: 'citrus', label: 'Amla' },
      { icon: 'leafy', label: 'Leafy greens' },
    ],
  },
  7: {
    id: 'D',
    shortCode: 'D',
    chipLabel: 'Vit D',
    targetOrgan: 'bone',
    targetTitle: 'Skeletal Mineralisation',
    deficiencyShort: 'Rickets (child) & osteomalacia (adult)',
    healthyShort: 'Strong calcified bones & joints',
    depletionHalfLifeDays: 48,
    sourceBadges: [
      { icon: 'sunlight', label: 'Sunlight' },
      { icon: 'fish', label: 'Fish' },
      { icon: 'egg', label: 'Egg yolk' },
    ],
  },
  8: {
    id: 'E',
    shortCode: 'E',
    chipLabel: 'Vit E',
    targetOrgan: 'rbc-muscle',
    targetTitle: 'RBC Membrane & Muscle',
    deficiencyShort: 'RBC fragility & muscular weakness',
    healthyShort: 'Resilient RBCs & muscle tone',
    depletionHalfLifeDays: 50,
    sourceBadges: [
      { icon: 'oil', label: 'Wheat germ oil' },
      { icon: 'oil', label: 'Sunflower oil' },
      { icon: 'oil', label: 'Vegetable oils' },
    ],
  },
  9: {
    id: 'K',
    shortCode: 'K',
    chipLabel: 'Vit K',
    targetOrgan: 'clotting',
    targetTitle: 'Blood Clotting Cascade',
    deficiencyShort: 'Increased blood clotting time',
    healthyShort: 'Rapid normal fibrin clot',
    depletionHalfLifeDays: 42,
    sourceBadges: [
      { icon: 'leafy', label: 'Green leafy veg' },
    ],
  },
}

function resolveStorageRule(record: VitaminRecord): StorageRuleId {
  if (record.solubility === 'fat-soluble') return 'fat-stored'
  return record.storedInBody ? 'water-b12-stored' : 'water-excreted'
}

export const VITAMIN_MODELS: readonly VitaminModel[] = NCERT_TABLE_10_3.map((record) => {
  const meta = META_BY_SL_NO[record.slNo]
  const storageRule = resolveStorageRule(record)
  const storageOpt = STORAGE_RULE_OPTIONS.find((opt) => opt.id === storageRule)!
  return {
    id: meta.id,
    shortCode: meta.shortCode,
    chipLabel: meta.chipLabel,
    record,
    storageRule,
    storageLabel: storageOpt.shortLabel,
    targetOrgan: meta.targetOrgan,
    targetTitle: meta.targetTitle,
    deficiencyShort: meta.deficiencyShort,
    healthyShort: meta.healthyShort,
    depletionHalfLifeDays: meta.depletionHalfLifeDays,
    sourceBadges: meta.sourceBadges,
  }
})

export function getVitaminModel(id: VitaminId): VitaminModel {
  return VITAMIN_MODELS.find((v) => v.id === id) ?? VITAMIN_MODELS[0]
}

export type LabMode = 'metabolic' | 'triage'
export type SolubilityFilter = 'all' | VitaminSolubility
export type IntakeRegime = 'deficient' | 'balanced' | 'excess'

export function filterVitamins(filter: SolubilityFilter): readonly VitaminModel[] {
  if (filter === 'all') return VITAMIN_MODELS
  return VITAMIN_MODELS.filter((v) => v.record.solubility === filter)
}

export interface ReservePoint {
  day: number
  reservePct: number
}

export type ClinicalStatusId =
  | 'healthy'
  | 'borderline'
  | 'deficiency'
  | 'excess-toxic'
  | 'excess-caution'

export interface MetabolicOutcome {
  vitamin: VitaminModel
  intake: IntakeRegime
  days: number
  reservePct: number
  excretionRatePct: number
  liverStoreActive: boolean
  urineWashoutActive: boolean
  status: ClinicalStatusId
  statusLabel: string
  clinicalNote: string
  classificationSummary: string
  curvePoints: readonly ReservePoint[]
}

const LN2 = 0.6931471805599453

export function computeReserveAtDay(
  vitamin: VitaminModel,
  intake: IntakeRegime,
  days: number
): number {
  const d = Math.max(0, Math.min(90, Math.round(days)))
  if (intake === 'balanced') {
    return vitamin.record.storedInBody ? 94 : 88
  }
  if (intake === 'excess') {
    if (vitamin.record.solubility === 'fat-soluble') {
      // Lipid reserves keep climbing into hypervitaminosis territory
      return Math.min(185, Math.round(108 + d * 0.85))
    }
    if (vitamin.id === 'B12') {
      return Math.min(145, Math.round(104 + d * 0.42))
    }
    // Unstored water-soluble excess is largely cleared in urine, yet pill excess stays cautioned
    return 112
  }
  // Deficient intake (0%): exponential washout governed by storage half-life
  const raw = 100 * SMath.exp((-LN2 * d) / vitamin.depletionHalfLifeDays)
  return Math.max(2, Math.round(raw))
}

export function computeMetabolicOutcome(
  vitaminId: VitaminId,
  intake: IntakeRegime,
  days: number
): MetabolicOutcome {
  const vitamin = getVitaminModel(vitaminId)
  const d = Math.max(0, Math.min(90, Math.round(days)))
  const reservePct = computeReserveAtDay(vitamin, intake, d)

  const liverStoreActive = vitamin.record.storedInBody
  const urineWashoutActive =
    vitamin.record.solubility === 'water-soluble' && !vitamin.record.storedInBody

  let excretionRatePct = 8
  if (urineWashoutActive) {
    excretionRatePct = intake === 'excess' ? 96 : intake === 'balanced' ? 78 : 88
  } else if (vitamin.id === 'B12') {
    excretionRatePct = intake === 'excess' ? 42 : 18
  } else {
    excretionRatePct = intake === 'excess' ? 12 : 6
  }

  let status: ClinicalStatusId = 'healthy'
  let statusLabel = 'Healthy Reserve'

  if (intake === 'excess') {
    if (vitamin.record.solubility === 'fat-soluble') {
      status = 'excess-toxic'
      statusLabel = 'Excess Lipid Accumulation'
    } else {
      status = 'excess-caution'
      statusLabel = 'Excess Pill Caution'
    }
  } else if (intake === 'deficient') {
    if (reservePct < 35) {
      status = 'deficiency'
      statusLabel = 'Deficiency Risk'
    } else if (reservePct < 65) {
      status = 'borderline'
      statusLabel = 'Reserve Depleting'
    } else {
      status = 'healthy'
      statusLabel = 'Buffered Reserve'
    }
  }

  let clinicalNote = ''
  if (intake === 'excess') {
    clinicalNote =
      vitamin.record.solubility === 'fat-soluble'
        ? `${vitamin.record.name} is fat-soluble and accumulates in liver and adipose tissues. Excess intake is harmful; concentrated vitamin pills must not be taken without medical advice.`
        : `Even though excess ${vitamin.record.name} is mostly cleared by the kidneys${vitamin.id === 'B12' ? ' (though B₁₂ also stores in the liver)' : ''}, mega-dose vitamin pills can still cause harm and should never be taken without a doctor's advice.`
  } else if (intake === 'balanced') {
    clinicalNote =
      vitamin.storageRule === 'fat-stored'
        ? `Regular dietary intake maintains steady ${vitamin.record.name} reserves in liver and adipose tissue without requiring supplement pills.`
        : vitamin.storageRule === 'water-b12-stored'
          ? `Although water-soluble, ${vitamin.record.name} is the lone exception stored in the body, keeping reserves stable alongside regular diet.`
          : `Because ${vitamin.record.name} dissolves in water and exits rapidly in urine, daily dietary intake is needed to hold steady levels.`
  } else if (vitamin.storageRule === 'water-excreted') {
    clinicalNote =
      d >= 12
        ? `With 0% dietary intake for ${d} days, unstored water-soluble ${vitamin.record.name} washes out rapidly in urine (${reservePct}% left), risking ${vitamin.record.deficiencyDiseases}.`
        : `Water-soluble ${vitamin.record.name} cannot be stored and drains quickly into urine; prolonged absence triggers ${vitamin.record.deficiencyDiseases}.`
  } else if (vitamin.storageRule === 'water-b12-stored') {
    clinicalNote = `Water-soluble exception: unlike B₁, B₂, B₆, and C, vitamin B₁₂ is stored in the body (${reservePct}% at day ${d}), so pernicious anaemia develops more slowly than B₁-B₆/C deficits.`
  } else {
    clinicalNote = `Fat-soluble ${vitamin.record.name} draws on liver and adipose reserves (${reservePct}% remaining at day ${d}), delaying ${vitamin.record.deficiencyDiseases} compared with unstored water-soluble vitamins.`
  }

  const classificationSummary =
    vitamin.record.solubility === 'fat-soluble'
      ? NCERT_10_4_VITAMIN_CLASSIFICATION.groups[0].storageNote
      : NCERT_10_4_VITAMIN_CLASSIFICATION.groups[1].storageNote

  const curvePoints: ReservePoint[] = []
  for (let day = 0; day <= 90; day += 5) {
    curvePoints.push({
      day,
      reservePct: computeReserveAtDay(vitamin, intake, day),
    })
  }

  return {
    vitamin,
    intake,
    days: d,
    reservePct,
    excretionRatePct,
    liverStoreActive,
    urineWashoutActive,
    status,
    statusLabel,
    clinicalNote,
    classificationSummary,
    curvePoints,
  }
}

export interface ClinicalCase {
  id: string
  caseNumber: number
  title: string
  patientSummary: string
  dietClue: string
  expectedVitaminId: VitaminId
  expectedStorageRule: StorageRuleId
  remedyOptions: readonly string[]
  correctRemedyIndex: number
}

export const CLINICAL_CASES: readonly ClinicalCase[] = [
  {
    id: 'case-1-eye',
    caseNumber: 1,
    title: 'Case 1: Corneal Dryness & Dusk Vision Loss',
    patientSummary:
      'A young patient reports difficulty seeing clearly in dim evening light alongside dry, hardened corneal surfaces (xerophthalmia).',
    dietClue: 'Diet lacks yellow-orange vegetables, dairy fats, and marine liver oils.',
    expectedVitaminId: 'A',
    expectedStorageRule: 'fat-stored',
    remedyOptions: [
      'Fish liver oil, carrots, butter, and milk',
      'Citrus fruits, amla, and green leafy vegetables',
      'Wheat germ oil and sunflower vegetable oils',
      'Sunlight exposure and salted curd',
    ],
    correctRemedyIndex: 0,
  },
  {
    id: 'case-2-beriberi',
    caseNumber: 2,
    title: 'Case 2: Appetite Drop & Retarded Growth',
    patientSummary:
      'After weeks on an exclusively polished-grain diet, a child shows poor appetite and slowed physical growth (beri beri).',
    dietClue: 'Low intake of whole cereals, yeast products, dairy, and greens.',
    expectedVitaminId: 'B1',
    expectedStorageRule: 'water-excreted',
    remedyOptions: [
      'Meat, fish, and fermented curd only',
      'Yeast, milk, green vegetables, and cereals',
      'Vegetable oils like sunflower oil',
      'Fish liver oil and butter',
    ],
    correctRemedyIndex: 1,
  },
  {
    id: 'case-3-cheilosis',
    caseNumber: 3,
    title: 'Case 3: Lip-Corner Fissures & Skin Burning',
    patientSummary:
      'Painful cracks appear at both corners of the mouth and lips (cheilosis), accompanied by digestive discomfort and burning skin.',
    dietClue: 'Avoids dairy, egg whites, and organ meats.',
    expectedVitaminId: 'B2',
    expectedStorageRule: 'water-excreted',
    remedyOptions: [
      'Carrots and citrus fruit juice',
      'Green leafy vegetables alone',
      'Milk, eggwhite, liver, and kidney',
      'Sunlight exposure and vegetable oils',
    ],
    correctRemedyIndex: 2,
  },
  {
    id: 'case-4-convulsions',
    caseNumber: 4,
    title: 'Case 4: Unexplained Neurological Convulsions',
    patientSummary:
      'Clinical workup links recurrent convulsions to an acute deficiency in an unstored B-complex micronutrient.',
    dietClue: 'Diet misses cereals, pulses/grams, yeast, milk, and egg yolk.',
    expectedVitaminId: 'B6',
    expectedStorageRule: 'water-excreted',
    remedyOptions: [
      'Yeast, milk, egg yolk, cereals, and grams',
      'Citrus fruits and amla only',
      'Wheat germ oil and butter',
      'Fish liver oil and carrots',
    ],
    correctRemedyIndex: 0,
  },
  {
    id: 'case-5-anaemia',
    caseNumber: 5,
    title: 'Case 5: Haemoglobin-Deficient RBCs (Slow Onset)',
    patientSummary:
      'Blood smear reveals pernicious anaemia with red blood cells markedly deficient in haemoglobin; symptoms took months to appear.',
    dietClue: 'Strict exclusion of meat, fish, eggs, and curd.',
    expectedVitaminId: 'B12',
    expectedStorageRule: 'water-b12-stored',
    remedyOptions: [
      'Carrots and sunflower oil',
      'Citrus fruits, amla, and cereals',
      'Meat, fish, egg, and curd',
      'Sunlight exposure and green leafy vegetables',
    ],
    correctRemedyIndex: 2,
  },
  {
    id: 'case-6-scurvy',
    caseNumber: 6,
    title: 'Case 6: Swollen Bleeding Gums (Rapid Onset)',
    patientSummary:
      'Within weeks of losing fresh produce, gums turn tender and bleed easily on brushing (scurvy).',
    dietClue: 'Zero fresh citrus fruits, gooseberry (amla), or leafy greens.',
    expectedVitaminId: 'C',
    expectedStorageRule: 'water-excreted',
    remedyOptions: [
      'Egg yolk, liver, and kidney',
      'Wheat germ oil and butter',
      'Milk, cereals, and meat',
      'Citrus fruits, amla, and green leafy vegetables',
    ],
    correctRemedyIndex: 3,
  },
  {
    id: 'case-7-rickets',
    caseNumber: 7,
    title: 'Case 7: Childhood Bowed Legs & Adult Joint Pain',
    patientSummary:
      'In a sun-deprived household, a child develops skeletal deformities (rickets) while an adult suffers soft bones and joint pain (osteomalacia).',
    dietClue: 'Minimal outdoor sunlight and no fish or egg yolk.',
    expectedVitaminId: 'D',
    expectedStorageRule: 'fat-stored',
    remedyOptions: [
      'Exposure to sunlight, fish, and egg yolk',
      'Yeast, grams, and citrus fruits',
      'Curd and green leafy vegetables',
      'Carrots and wheat germ oil',
    ],
    correctRemedyIndex: 0,
  },
  {
    id: 'case-8-rbc-fragility',
    caseNumber: 8,
    title: 'Case 8: Fragile Red Blood Cells & Muscle Weakness',
    patientSummary:
      'Lab tests show fragile red blood cell membranes (haemolysis) alongside progressive muscular weakness.',
    dietClue: 'Diet stripped of cold-pressed seed and germ vegetable oils.',
    expectedVitaminId: 'E',
    expectedStorageRule: 'fat-stored',
    remedyOptions: [
      'Citrus fruits and amla',
      'Vegetable oils like wheat germ oil and sunflower oil',
      'Eggwhite, liver, and kidney',
      'Sunlight exposure and curd',
    ],
    correctRemedyIndex: 1,
  },
  {
    id: 'case-9-clotting',
    caseNumber: 9,
    title: 'Case 9: Prolonged Bleeding After Minor Cuts',
    patientSummary:
      'Routine coagulation screening measures a markedly increased blood clotting time after minor skin injuries.',
    dietClue: 'Diet omits spinach and other green leafy vegetables.',
    expectedVitaminId: 'K',
    expectedStorageRule: 'fat-stored',
    remedyOptions: [
      'Milk, butter, and carrots',
      'Meat, fish, and egg yolk',
      'Green leafy vegetables',
      'Yeast, cereals, and citrus fruits',
    ],
    correctRemedyIndex: 2,
  },
] as const

export interface TriageEvaluation {
  caseData: ClinicalCase
  expectedVitamin: VitaminModel
  vitaminCorrect: boolean
  storageCorrect: boolean
  remedyCorrect: boolean
  allCorrect: boolean
  feedback: string
}

export function evaluateTriage(
  caseId: string,
  pickedVitaminId: VitaminId,
  pickedStorageRule: StorageRuleId,
  pickedRemedyIndex: number
): TriageEvaluation {
  const caseData = CLINICAL_CASES.find((c) => c.id === caseId) ?? CLINICAL_CASES[0]
  const expectedVitamin = getVitaminModel(caseData.expectedVitaminId)

  const vitaminCorrect = pickedVitaminId === caseData.expectedVitaminId
  const storageCorrect = pickedStorageRule === caseData.expectedStorageRule
  const remedyCorrect = pickedRemedyIndex === caseData.correctRemedyIndex
  const allCorrect = vitaminCorrect && storageCorrect && remedyCorrect

  let feedback = ''
  if (allCorrect) {
    feedback = `Diagnosis confirmed: ${expectedVitamin.record.name}${expectedVitamin.record.chemicalName ? ` (${expectedVitamin.record.chemicalName})` : ''} deficiency causes ${expectedVitamin.record.deficiencyDiseases}. Classified correctly as ${expectedVitamin.storageLabel.toLowerCase()}, remedied with ${expectedVitamin.record.sources}.`
  } else {
    const parts: string[] = []
    if (!vitaminCorrect) {
      parts.push(
        `Check Table 10.3 pathology: ${expectedVitamin.record.deficiencyDiseases} points to ${expectedVitamin.record.name}${expectedVitamin.record.chemicalName ? ` (${expectedVitamin.record.chemicalName})` : ''}.`
      )
    }
    if (!storageCorrect) {
      parts.push(
        expectedVitamin.id === 'B12'
          ? 'Watch the Section 10.4.1 exception: Vitamin B₁₂ is water-soluble yet CAN be stored in the body.'
          : `Storage check: ${expectedVitamin.record.name} is ${expectedVitamin.storageLabel.toLowerCase()}.`
      )
    }
    if (!remedyCorrect) {
      parts.push(`Table 10.3 source match for ${expectedVitamin.record.name}: ${expectedVitamin.record.sources}.`)
    }
    feedback = parts.join(' ')
  }

  return {
    caseData,
    expectedVitamin,
    vitaminCorrect,
    storageCorrect,
    remedyCorrect,
    allCorrect,
    feedback,
  }
}
