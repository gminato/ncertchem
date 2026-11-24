/**
 * Class 12 Unit 10, Section 10.6: Hormones (Intercellular Messengers and Endocrine Homeostasis).
 *
 * Pure biochemistry data helpers, Scrolly step metadata, Homeostasis Sandbox state evaluation,
 * and Clinical & Chemical Classifier cases grounded strictly in NCERT Class 12 Part II Unit 10
 * Section 10.6 (`src/lib/chem/ncert-c12-unit10-data.ts`).
 */

import {
  NCERT_10_2_3_PEPTIDE_DEFINITIONS,
  NCERT_10_6_HORMONES,
  NCERT_10_6_HORMONE_CLASSES,
  NCERT_TABLE_10_2,
  type HormoneChemicalClass,
  type HormoneClassSummary,
  type HormoneRecord,
} from './ncert-c12-unit10-data'

export const HORMONE_CLASSES_STEP_COUNT = 4
export const ENDOCRINE_PATHWAYS_STEP_COUNT = 5

export const HORMONE_CLASSES_STEP_TITLES = [
  'Ductless endocrine secretion directly into the bloodstream',
  'Class 1: Steroids (fused four-ring framework)',
  'Class 2: Polypeptides (-CO-NH- peptide-linked chains)',
  'Class 3: Amino acid derivatives (modified single residues)',
] as const

export const ENDOCRINE_PATHWAYS_STEP_TITLES = [
  'The insulin-glucagon blood-glucose seesaw',
  'Rapid stimulus messengers vs growth and sex hormones',
  'Thyroxine synthesis and iodised salt (NaI)',
  'Adrenal cortex balance and Addison\'s disease',
  'Gonadal steroids and reproductive readiness',
] as const

export function clampStep(step: number, total: number): number {
  if (total <= 1) return 0
  return Math.min(total - 1, Math.max(0, Math.round(step)))
}

export function getHormoneClassSummary(cls: HormoneChemicalClass): HormoneClassSummary {
  const found = NCERT_10_6_HORMONE_CLASSES.find((c) => c.chemicalClass === cls)
  if (!found) throw new Error(`Unknown hormone chemical class: ${cls}`)
  return found
}

export function getHormoneRecord(id: string): HormoneRecord {
  const found = NCERT_10_6_HORMONES.find((h) => h.id === id)
  if (!found) throw new Error(`Unknown NCERT 10.6 hormone id: ${id}`)
  return found
}

export const INSULIN_RESIDUE_COUNT = NCERT_10_2_3_PEPTIDE_DEFINITIONS.smallProteinExample.aminoAcidCount
export const PEPTIDE_BOND_NOTATION = NCERT_10_2_3_PEPTIDE_DEFINITIONS.peptideBondUnicode
export const TYROSINE_SIDE_CHAIN =
  NCERT_TABLE_10_2.find((a) => a.threeLetter === 'Tyr')?.sideChainR ?? '(p)HO-C₆H₄-CH₂-'

// ---------------------------------------------------------------------------------------------
// Homeostasis Sandbox Types & Evaluators
// ---------------------------------------------------------------------------------------------

export type LabMode = 'sandbox' | 'classifier'

export type SandboxAxisId = 'glucose' | 'thyroid' | 'adrenal-cortex' | 'gonads-stimulus'

export type PancreasResponseMode = 'intact' | 'insulin-deficient'

export type IodineDietMode = 'iodised-salt' | 'iodine-deficient'
export type ThyroidActivityLevel = 'low' | 'normal' | 'high'

export type AdrenalCortexState = 'healthy' | 'malfunctioning'

export type GonadStimulusMessengerId =
  | 'epinephrine-norepinephrine'
  | 'testosterone'
  | 'estradiol'
  | 'progesterone'

export interface SandboxAxisOption {
  id: SandboxAxisId
  label: string
  shortLabel: string
}

export const SANDBOX_AXES: readonly SandboxAxisOption[] = [
  { id: 'glucose', label: 'Glucose (Insulin / Glucagon)', shortLabel: 'Glucose' },
  { id: 'thyroid', label: 'Thyroid (Thyroxine / NaI)', shortLabel: 'Thyroid' },
  { id: 'adrenal-cortex', label: 'Adrenal Cortex (Addison\'s)', shortLabel: 'Adrenal Cortex' },
  { id: 'gonads-stimulus', label: 'Gonads & Stimulus', shortLabel: 'Gonads & Stimulus' },
] as const

export interface SandboxOutcome {
  axis: SandboxAxisId
  activeHormones: string
  chemicalClass: HormoneChemicalClass
  chemicalClassLabel: string
  sourceGland: string
  physiologicalEffect: string
  statusBadge: string
  statusTone: 'success' | 'accent' | 'caution'
  // Glucose fields
  glucosePerturbation: number
  glucoseEffectiveLevel: number
  glucoseNarrowMin: number
  glucoseNarrowMax: number
  insulinSecretion: number
  glucagonSecretion: number
  pancreasMode: PancreasResponseMode
  // Thyroid fields
  iodineDiet: IodineDietMode
  effectiveThyroxineState: ThyroidActivityLevel
  thyroidGlandEnlarged: boolean
  thyroxineLevelPct: number
  // Adrenal cortex fields
  cortexHealthy: boolean
  glucocorticoidsActive: boolean
  mineralocorticoidsActive: boolean
  addisonsDiseaseActive: boolean
  partialTherapyOnly: boolean
  // Gonads & stimulus fields
  gonadMessengerId: GonadStimulusMessengerId
  timescaleLabel: string
  targetTraits: readonly string[]
}

export interface GlucoseEvalInput {
  perturbation: number
  pancreasMode: PancreasResponseMode
}

export function formatGlucosePerturbation(perturbation: number): string {
  if (perturbation < -15) return 'Fasting Low'
  if (perturbation > 15) return 'Post-Meal Rapid Rise'
  return 'Narrow Normal Window'
}

export function evaluateGlucoseAxis(input: GlucoseEvalInput): SandboxOutcome {
  const perturbation = Math.max(-40, Math.min(40, Math.round(input.perturbation)))
  const insulin = getHormoneRecord('insulin')
  const glucagon = getHormoneRecord('glucagon')
  const narrowMin = -15
  const narrowMax = 15

  const isRapidRise = perturbation > narrowMax
  const isFastingDrop = perturbation < narrowMin

  let effectiveLevel = perturbation
  let insulinSecretion = 25
  let glucagonSecretion = 25
  let activeHormones = 'Insulin + Glucagon (balanced)'
  let physiologicalEffect =
    'Insulin and glucagon act in opposition to maintain blood glucose (C₆H₁₂O₆) inside narrow limits.'
  let statusBadge = 'Within Narrow Limit'
  let statusTone: 'success' | 'accent' | 'caution' = 'success'

  if (isRapidRise) {
    if (input.pancreasMode === 'intact') {
      insulinSecretion = 92
      glucagonSecretion = 8
      effectiveLevel = Math.round(perturbation * 0.25)
      activeHormones = insulin.name
      physiologicalEffect = insulin.physiologicalFunction
      statusBadge = 'Insulin Restoring Narrow Limit'
      statusTone = 'accent'
    } else {
      insulinSecretion = 8
      glucagonSecretion = 20
      effectiveLevel = perturbation
      activeHormones = 'Insulin (deficient response)'
      physiologicalEffect =
        'Insufficient insulin release fails to bring rapidly rising blood glucose back within the narrow normal window.'
      statusBadge = 'Elevated Above Narrow Limit'
      statusTone = 'caution'
    }
  } else if (isFastingDrop) {
    insulinSecretion = 8
    glucagonSecretion = 90
    effectiveLevel = Math.round(perturbation * 0.25)
    activeHormones = glucagon.name
    physiologicalEffect = glucagon.physiologicalFunction
    statusBadge = 'Glucagon Raising Blood Glucose'
    statusTone = 'accent'
  }

  return {
    axis: 'glucose',
    activeHormones,
    chemicalClass: 'polypeptide',
    chemicalClassLabel: getHormoneClassSummary('polypeptide').label,
    sourceGland: insulin.glandOrSource,
    physiologicalEffect,
    statusBadge,
    statusTone,
    glucosePerturbation: perturbation,
    glucoseEffectiveLevel: effectiveLevel,
    glucoseNarrowMin: narrowMin,
    glucoseNarrowMax: narrowMax,
    insulinSecretion,
    glucagonSecretion,
    pancreasMode: input.pancreasMode,
    iodineDiet: 'iodised-salt',
    effectiveThyroxineState: 'normal',
    thyroidGlandEnlarged: false,
    thyroxineLevelPct: 50,
    cortexHealthy: true,
    glucocorticoidsActive: true,
    mineralocorticoidsActive: true,
    addisonsDiseaseActive: false,
    partialTherapyOnly: false,
    gonadMessengerId: 'epinephrine-norepinephrine',
    timescaleLabel: 'Metabolic balance',
    targetTraits: ['Narrow blood glucose limit', 'Opposing pancreatic peptides'],
  }
}

export interface ThyroidEvalInput {
  iodineDiet: IodineDietMode
  activity: ThyroidActivityLevel
}

export function evaluateThyroidAxis(input: ThyroidEvalInput): SandboxOutcome {
  const thyroxine = getHormoneRecord('thyroxine')
  const iodineDeficient = input.iodineDiet === 'iodine-deficient'
  const effectiveState: ThyroidActivityLevel = iodineDeficient ? 'low' : input.activity
  const glandEnlarged = iodineDeficient

  let thyroxineLevelPct = 50
  let statusBadge = 'Normal Thyroxine (Iodised Salt NaI)'
  let statusTone: 'success' | 'accent' | 'caution' = 'success'
  let physiologicalEffect =
    'Dietary NaI supplies iodide (I⁻) so the thyroid gland iodinates tyrosine into balanced thyroxine.'

  if (iodineDeficient) {
    thyroxineLevelPct = 18
    statusBadge = 'Hypothyroidism + Enlarged Thyroid'
    statusTone = 'caution'
    physiologicalEffect =
      'Low dietary iodine limits tyrosine iodination, lowering thyroxine (lethargy, obesity) and causing thyroid gland enlargement. Adding NaI to table salt prevents this.'
  } else if (effectiveState === 'low') {
    thyroxineLevelPct = 20
    statusBadge = 'Hypothyroidism (Low Thyroxine)'
    statusTone = 'caution'
    physiologicalEffect =
      'Abnormally low thyroxine leads to hypothyroidism, characterised by lethargy and obesity.'
  } else if (effectiveState === 'high') {
    thyroxineLevelPct = 88
    statusBadge = 'Hyperthyroidism (Excess Thyroxine)'
    statusTone = 'caution'
    physiologicalEffect = 'Increased thyroxine level drives excessive thyroid signalling (hyperthyroidism).'
  }

  return {
    axis: 'thyroid',
    activeHormones: thyroxine.name,
    chemicalClass: thyroxine.chemicalClass,
    chemicalClassLabel: getHormoneClassSummary(thyroxine.chemicalClass).label,
    sourceGland: thyroxine.glandOrSource,
    physiologicalEffect,
    statusBadge,
    statusTone,
    glucosePerturbation: 0,
    glucoseEffectiveLevel: 0,
    glucoseNarrowMin: -15,
    glucoseNarrowMax: 15,
    insulinSecretion: 25,
    glucagonSecretion: 25,
    pancreasMode: 'intact',
    iodineDiet: input.iodineDiet,
    effectiveThyroxineState: effectiveState,
    thyroidGlandEnlarged: glandEnlarged,
    thyroxineLevelPct,
    cortexHealthy: true,
    glucocorticoidsActive: true,
    mineralocorticoidsActive: true,
    addisonsDiseaseActive: false,
    partialTherapyOnly: false,
    gonadMessengerId: 'epinephrine-norepinephrine',
    timescaleLabel: 'Metabolic rate control',
    targetTraits: ['Tyrosine iodination', 'NaI iodised table salt'],
  }
}

export interface AdrenalCortexEvalInput {
  cortexState: AdrenalCortexState
  plusGlucocorticoids: boolean
  plusMineralocorticoids: boolean
}

export function evaluateAdrenalCortexAxis(input: AdrenalCortexEvalInput): SandboxOutcome {
  const gluco = getHormoneRecord('glucocorticoids')
  const mineralo = getHormoneRecord('mineralocorticoids')
  const cortexHealthy = input.cortexState === 'healthy'

  const glucoActive = cortexHealthy || input.plusGlucocorticoids
  const mineraloActive = cortexHealthy || input.plusMineralocorticoids
  const bothActive = glucoActive && mineraloActive
  const partialOnly = !cortexHealthy && (glucoActive !== mineraloActive)
  const addisonsActive = !cortexHealthy && !bothActive

  let activeHormones = 'Glucocorticoids + Mineralocorticoids'
  let physiologicalEffect =
    'Glucocorticoids regulate carbohydrate metabolism, inflammation, and stress; mineralocorticoids regulate kidney water and salt excretion.'
  let statusBadge = 'Healthy Cortical Balance'
  let statusTone: 'success' | 'accent' | 'caution' = 'success'

  if (!cortexHealthy) {
    if (bothActive) {
      activeHormones = 'Replacement: Glucocorticoids + Mineralocorticoids'
      statusBadge = 'Rescued by Dual Steroid Therapy'
      statusTone = 'success'
      physiologicalEffect =
        'Both glucocorticoid and mineralocorticoid pathways are replaced together, reversing Addison\'s hypoglycemia, weakness, stress risk, and kidney salt-water loss.'
    } else if (glucoActive && !mineraloActive) {
      activeHormones = 'Glucocorticoids only (Mineralocorticoids missing)'
      statusBadge = 'Incomplete: Fatal Without Mineralocorticoids'
      statusTone = 'caution'
      physiologicalEffect =
        'Glucocorticoids alone restore carbohydrate and stress control, yet kidney H₂O and salt excretion remains uncontrolled. Addison\'s disease is fatal unless treated with BOTH steroids.'
    } else if (!glucoActive && mineraloActive) {
      activeHormones = 'Mineralocorticoids only (Glucocorticoids missing)'
      statusBadge = 'Incomplete: Fatal Without Glucocorticoids'
      statusTone = 'caution'
      physiologicalEffect =
        'Mineralocorticoids alone support kidney water and salt balance, yet hypoglycemia, weakness, and stress susceptibility persist. Addison\'s disease is fatal unless treated with BOTH steroids.'
    } else {
      activeHormones = 'Cortical Failure (Both Steroids Deficient)'
      statusBadge = 'Addison\'s Disease (Fatal Untreated)'
      statusTone = 'caution'
      physiologicalEffect =
        'Adrenal cortex malfunction causes Addison\'s disease (hypoglycemia, weakness, increased stress susceptibility); fatal unless treated with glucocorticoids and mineralocorticoids.'
    }
  }

  return {
    axis: 'adrenal-cortex',
    activeHormones,
    chemicalClass: 'steroid',
    chemicalClassLabel: getHormoneClassSummary('steroid').label,
    sourceGland: `${gluco.glandOrSource} (outer adrenal layer)`,
    physiologicalEffect,
    statusBadge,
    statusTone,
    glucosePerturbation: 0,
    glucoseEffectiveLevel: 0,
    glucoseNarrowMin: -15,
    glucoseNarrowMax: 15,
    insulinSecretion: 25,
    glucagonSecretion: 25,
    pancreasMode: 'intact',
    iodineDiet: 'iodised-salt',
    effectiveThyroxineState: 'normal',
    thyroidGlandEnlarged: false,
    thyroxineLevelPct: 50,
    cortexHealthy,
    glucocorticoidsActive: glucoActive,
    mineralocorticoidsActive: mineraloActive,
    addisonsDiseaseActive: addisonsActive,
    partialTherapyOnly: partialOnly,
    gonadMessengerId: 'epinephrine-norepinephrine',
    timescaleLabel: gluco.physiologicalFunction,
    targetTraits: [mineralo.physiologicalFunction],
  }
}

export const GONAD_STIMULUS_MESSENGERS: readonly {
  id: GonadStimulusMessengerId
  buttonLabel: string
  timescaleLabel: string
  traits: readonly string[]
}[] = [
  {
    id: 'epinephrine-norepinephrine',
    buttonLabel: 'Epinephrine & Norepinephrine',
    timescaleLabel: 'Rapid response (seconds)',
    traits: ['External stimulus response', 'Fast bloodstream surge', 'Amino acid derivatives'],
  },
  {
    id: 'testosterone',
    buttonLabel: 'Testosterone (Testes)',
    timescaleLabel: 'Growth & sexual development',
    traits: ['Deep voice', 'Facial hair', 'General physical constitution'],
  },
  {
    id: 'estradiol',
    buttonLabel: 'Estradiol (Ovaries)',
    timescaleLabel: 'Development & menstrual cycle',
    traits: ['Secondary female characteristics', 'Menstrual cycle control', 'Main female sex steroid'],
  },
  {
    id: 'progesterone',
    buttonLabel: 'Progesterone (Ovaries)',
    timescaleLabel: 'Reproductive preparation',
    traits: ['Prepares uterus', 'Fertilised egg implantation', 'Ovarian steroid hormone'],
  },
] as const

export function evaluateGonadsStimulusAxis(messengerId: GonadStimulusMessengerId): SandboxOutcome {
  const record = getHormoneRecord(messengerId)
  const meta = GONAD_STIMULUS_MESSENGERS.find((m) => m.id === messengerId) ?? GONAD_STIMULUS_MESSENGERS[0]

  return {
    axis: 'gonads-stimulus',
    activeHormones: record.name,
    chemicalClass: record.chemicalClass,
    chemicalClassLabel: getHormoneClassSummary(record.chemicalClass).label,
    sourceGland: record.glandOrSource,
    physiologicalEffect: record.physiologicalFunction,
    statusBadge: meta.timescaleLabel,
    statusTone: record.chemicalClass === 'steroid' ? 'accent' : 'success',
    glucosePerturbation: 0,
    glucoseEffectiveLevel: 0,
    glucoseNarrowMin: -15,
    glucoseNarrowMax: 15,
    insulinSecretion: 25,
    glucagonSecretion: 25,
    pancreasMode: 'intact',
    iodineDiet: 'iodised-salt',
    effectiveThyroxineState: 'normal',
    thyroidGlandEnlarged: false,
    thyroxineLevelPct: 50,
    cortexHealthy: true,
    glucocorticoidsActive: true,
    mineralocorticoidsActive: true,
    addisonsDiseaseActive: false,
    partialTherapyOnly: false,
    gonadMessengerId: messengerId,
    timescaleLabel: meta.timescaleLabel,
    targetTraits: meta.traits,
  }
}

// ---------------------------------------------------------------------------------------------
// Mode 2: Clinical & Chemical Classifier Challenges (5 NCERT Section 10.6 Cases)
// ---------------------------------------------------------------------------------------------

export type ClassifierGlandMotif = 'pancreas' | 'thyroid' | 'adrenal-cortex' | 'adrenal-medulla' | 'ovaries'

export interface ClassifierCase {
  id: string
  shortLabel: string
  title: string
  clue: string
  glandMotif: ClassifierGlandMotif
  correctClass: HormoneChemicalClass
  correctHormone: string
  correctIntervention: string
  hormoneOptions: readonly string[]
  interventionOptions: readonly string[]
  explanation: string
}

export const CLASSIFIER_CASES: readonly ClassifierCase[] = [
  {
    id: 'case-glucose',
    shortLabel: 'Case 1: Glucose',
    title: 'Post-Meal Blood Glucose Surge',
    clue: 'A rapid rise in blood C₆H₁₂O₆ triggers a 51-residue hormone that restores narrow limits alongside an opposing peptide.',
    glandMotif: 'pancreas',
    correctClass: 'polypeptide',
    correctHormone: 'Insulin & Glucagon',
    correctIntervention: 'Pancreas (opposing glucose control)',
    hormoneOptions: ['Insulin & Glucagon', 'Glucocorticoids & Mineralocorticoids', 'Thyroxine & Epinephrine'],
    interventionOptions: [
      'Pancreas (opposing glucose control)',
      'Thyroid gland (add NaI)',
      'Ovaries (menstrual control)',
    ],
    explanation:
      'Insulin (51 amino acids) and glucagon are pancreatic polypeptide hormones: insulin lowers rapid glucose rises, while glucagon raises glucose to keep blood sugar in a narrow window.',
  },
  {
    id: 'case-thyroid',
    shortLabel: 'Case 2: Neck Swelling',
    title: 'Lethargy, Obesity & Enlarged Gland',
    clue: 'Low dietary iodide lowers synthesis of an iodinated tyrosine derivative, causing lethargy, obesity, and neck gland enlargement.',
    glandMotif: 'thyroid',
    correctClass: 'amino-acid-derivative',
    correctHormone: 'Thyroxine',
    correctIntervention: 'Thyroid gland; fortify salt with NaI',
    hormoneOptions: ['Thyroxine', 'Testosterone', 'Endorphins'],
    interventionOptions: [
      'Thyroid gland; fortify salt with NaI',
      'Adrenal cortex; dual steroid therapy',
      'Pancreas; insulin release',
    ],
    explanation:
      'Thyroxine is an iodinated tyrosine derivative made by the thyroid gland. Iodine deficiency lowers thyroxine (hypothyroidism: lethargy, obesity, gland enlargement) and is controlled by adding NaI to table salt.',
  },
  {
    id: 'case-addison',
    shortLabel: 'Case 3: Addison\'s',
    title: 'Hypoglycemia, Weakness & Stress Risk',
    clue: 'Outer adrenal failure disrupts carbohydrate metabolism, stress response, and kidney H₂O/salt excretion simultaneously.',
    glandMotif: 'adrenal-cortex',
    correctClass: 'steroid',
    correctHormone: 'Glucocorticoids + Mineralocorticoids',
    correctIntervention: 'Adrenal cortex; treat with BOTH steroids',
    hormoneOptions: ['Glucocorticoids + Mineralocorticoids', 'Insulin + Glucagon', 'Epinephrine + Norepinephrine'],
    interventionOptions: [
      'Adrenal cortex; treat with BOTH steroids',
      'Thyroid gland; fortify salt with NaI',
      'Testes; androgen replacement',
    ],
    explanation:
      'Adrenal cortex malfunction causes Addison\'s disease (hypoglycemia, weakness, stress susceptibility). Both glucocorticoids and mineralocorticoids are steroid hormones required together to prevent fatality.',
  },
  {
    id: 'case-stimulus',
    shortLabel: 'Case 4: Rapid Stimulus',
    title: 'Immediate External Stimulus Surge',
    clue: 'An acute external cue demands fast bloodstream messaging within seconds, faster than growth or sex hormone pacing.',
    glandMotif: 'adrenal-medulla',
    correctClass: 'amino-acid-derivative',
    correctHormone: 'Epinephrine & Norepinephrine',
    correctIntervention: 'Rapid external-stimulus signalling',
    hormoneOptions: ['Epinephrine & Norepinephrine', 'Estradiol & Progesterone', 'Insulin & Endorphins'],
    interventionOptions: [
      'Rapid external-stimulus signalling',
      'Uterine implantation preparation',
      'Kidney salt excretion control',
    ],
    explanation:
      'Epinephrine and norepinephrine are amino acid derivatives that mediate rapid physiological responses to external stimuli.',
  },
  {
    id: 'case-ovarian',
    shortLabel: 'Case 5: Implantation',
    title: 'Menstrual Control & Uterine Readiness',
    clue: 'Two ovarian hormones coordinate female secondary traits, control the menstrual cycle, and prepare the uterus for a fertilised egg.',
    glandMotif: 'ovaries',
    correctClass: 'steroid',
    correctHormone: 'Estradiol & Progesterone',
    correctIntervention: 'Ovaries (female gonadal steroids)',
    hormoneOptions: ['Estradiol & Progesterone', 'Testosterone & Glucagon', 'Thyroxine & Endorphins'],
    interventionOptions: [
      'Ovaries (female gonadal steroids)',
      'Testes (male secondary traits)',
      'Thyroid gland (iodine uptake)',
    ],
    explanation:
      'Estradiol (an estrogen) and progesterone are ovarian steroid hormones: estradiol governs female secondary traits and the menstrual cycle, while progesterone prepares the uterus for fertilised-egg implantation.',
  },
] as const

export interface ClassifierSelection {
  chemicalClass: HormoneChemicalClass | null
  hormone: string | null
  intervention: string | null
}

export interface ClassifierEvaluation {
  classCorrect: boolean
  hormoneCorrect: boolean
  interventionCorrect: boolean
  allAnswered: boolean
  allSolved: boolean
  correctCount: number
}

export function evaluateClassifierSelection(
  c: ClassifierCase,
  sel: ClassifierSelection,
): ClassifierEvaluation {
  const classCorrect = sel.chemicalClass === c.correctClass
  const hormoneCorrect = sel.hormone === c.correctHormone
  const interventionCorrect = sel.intervention === c.correctIntervention
  const allAnswered = Boolean(sel.chemicalClass && sel.hormone && sel.intervention)
  const correctCount = Number(classCorrect) + Number(hormoneCorrect) + Number(interventionCorrect)
  return {
    classCorrect,
    hormoneCorrect,
    interventionCorrect,
    allAnswered,
    allSolved: correctCount === 3,
    correctCount,
  }
}
