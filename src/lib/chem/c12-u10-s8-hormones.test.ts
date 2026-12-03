import { describe, expect, it } from 'vitest'
import {
  CLASSIFIER_CASES,
  ENDOCRINE_PATHWAYS_STEP_COUNT,
  ENDOCRINE_PATHWAYS_STEP_TITLES,
  HORMONE_CLASSES_STEP_COUNT,
  HORMONE_CLASSES_STEP_TITLES,
  INSULIN_RESIDUE_COUNT,
  SANDBOX_AXES,
  clampStep,
  evaluateAdrenalCortexAxis,
  evaluateClassifierSelection,
  evaluateGlucoseAxis,
  evaluateGonadsStimulusAxis,
  evaluateThyroidAxis,
  formatGlucosePerturbation,
} from './c12-u10-s8-hormones'

describe('Section 10.6 Hormones scrolly metadata & constants', () => {
  it('defines step counts and titles matching MDX Scrolly specs', () => {
    expect(HORMONE_CLASSES_STEP_COUNT).toBe(4)
    expect(HORMONE_CLASSES_STEP_TITLES).toHaveLength(4)
    expect(ENDOCRINE_PATHWAYS_STEP_COUNT).toBe(5)
    expect(ENDOCRINE_PATHWAYS_STEP_TITLES).toHaveLength(5)
    expect(INSULIN_RESIDUE_COUNT).toBe(51)
    expect(SANDBOX_AXES).toHaveLength(4)
  })

  it('clamps out-of-range step indices cleanly', () => {
    expect(clampStep(-3, 4)).toBe(0)
    expect(clampStep(12, 4)).toBe(3)
    expect(clampStep(2.4, 5)).toBe(2)
  })
})

describe('Homeostasis Sandbox evaluators', () => {
  it('evaluates insulin and glucagon blood-glucose homeostasis accurately', () => {
    expect(formatGlucosePerturbation(-30)).toBe('Fasting Low')
    expect(formatGlucosePerturbation(0)).toBe('Narrow Normal Window')
    expect(formatGlucosePerturbation(35)).toBe('Post-Meal Rapid Rise')

    const rapidRiseIntact = evaluateGlucoseAxis({ perturbation: 36, pancreasMode: 'intact' })
    expect(rapidRiseIntact.activeHormones).toBe('Insulin')
    expect(rapidRiseIntact.chemicalClass).toBe('polypeptide')
    expect(rapidRiseIntact.glucoseEffectiveLevel).toBeLessThanOrEqual(rapidRiseIntact.glucoseNarrowMax)
    expect(rapidRiseIntact.insulinSecretion).toBeGreaterThan(80)

    const rapidRiseDeficient = evaluateGlucoseAxis({ perturbation: 36, pancreasMode: 'insulin-deficient' })
    expect(rapidRiseDeficient.statusTone).toBe('caution')
    expect(rapidRiseDeficient.glucoseEffectiveLevel).toBe(36)

    const fasting = evaluateGlucoseAxis({ perturbation: -32, pancreasMode: 'intact' })
    expect(fasting.activeHormones).toBe('Glucagon')
    expect(fasting.glucagonSecretion).toBeGreaterThan(80)
    expect(fasting.glucoseEffectiveLevel).toBeGreaterThanOrEqual(fasting.glucoseNarrowMin)
  })

  it('evaluates thyroid hormone synthesis, iodine deficiency enlargement, and NaI protection', () => {
    const normal = evaluateThyroidAxis({ iodineDiet: 'iodised-salt', activity: 'normal' })
    expect(normal.chemicalClass).toBe('amino-acid-derivative')
    expect(normal.thyroidGlandEnlarged).toBe(false)
    expect(normal.statusTone).toBe('success')

    const hyper = evaluateThyroidAxis({ iodineDiet: 'iodised-salt', activity: 'high' })
    expect(hyper.effectiveThyroxineState).toBe('high')
    expect(hyper.statusBadge).toContain('Hyperthyroidism')

    // Low dietary iodine forces hypothyroidism and gland enlargement even if drive is high
    const deficient = evaluateThyroidAxis({ iodineDiet: 'iodine-deficient', activity: 'high' })
    expect(deficient.effectiveThyroxineState).toBe('low')
    expect(deficient.thyroidGlandEnlarged).toBe(true)
    expect(deficient.physiologicalEffect).toContain('NaI')
    expect(deficient.statusBadge).toContain('Enlarged')
  })

  it('enforces dual glucocorticoid + mineralocorticoid requirement for Addison\'s disease', () => {
    const healthy = evaluateAdrenalCortexAxis({
      cortexState: 'healthy',
      plusGlucocorticoids: false,
      plusMineralocorticoids: false,
    })
    expect(healthy.statusTone).toBe('success')
    expect(healthy.addisonsDiseaseActive).toBe(false)

    const untreated = evaluateAdrenalCortexAxis({
      cortexState: 'malfunctioning',
      plusGlucocorticoids: false,
      plusMineralocorticoids: false,
    })
    expect(untreated.addisonsDiseaseActive).toBe(true)
    expect(untreated.statusTone).toBe('caution')
    expect(untreated.physiologicalEffect).toContain('hypoglycemia')

    const onlyGluco = evaluateAdrenalCortexAxis({
      cortexState: 'malfunctioning',
      plusGlucocorticoids: true,
      plusMineralocorticoids: false,
    })
    expect(onlyGluco.partialTherapyOnly).toBe(true)
    expect(onlyGluco.statusTone).toBe('caution')

    const onlyMineralo = evaluateAdrenalCortexAxis({
      cortexState: 'malfunctioning',
      plusGlucocorticoids: false,
      plusMineralocorticoids: true,
    })
    expect(onlyMineralo.partialTherapyOnly).toBe(true)
    expect(onlyMineralo.statusTone).toBe('caution')

    const rescued = evaluateAdrenalCortexAxis({
      cortexState: 'malfunctioning',
      plusGlucocorticoids: true,
      plusMineralocorticoids: true,
    })
    expect(rescued.addisonsDiseaseActive).toBe(false)
    expect(rescued.partialTherapyOnly).toBe(false)
    expect(rescued.statusTone).toBe('success')
  })

  it('evaluates gonads and rapid-stimulus messengers accurately', () => {
    const epi = evaluateGonadsStimulusAxis('epinephrine-norepinephrine')
    expect(epi.chemicalClass).toBe('amino-acid-derivative')
    expect(epi.physiologicalEffect).toContain('external stimuli')

    const test = evaluateGonadsStimulusAxis('testosterone')
    expect(test.chemicalClass).toBe('steroid')
    expect(test.sourceGland).toContain('Testes')

    const estr = evaluateGonadsStimulusAxis('estradiol')
    expect(estr.chemicalClass).toBe('steroid')
    expect(estr.physiologicalEffect).toContain('menstrual')
    expect(estr.timescaleLabel).toBe('Growth & menstrual cycle')
    expect(estr.targetTraits).toContain('Female secondary traits')

    const prog = evaluateGonadsStimulusAxis('progesterone')
    expect(prog.chemicalClass).toBe('steroid')
    expect(prog.physiologicalEffect).toContain('implantation')
  })
})

describe('Clinical & Chemical Classifier cases', () => {
  it('validates all 5 NCERT Section 10.6 diagnostic challenges', () => {
    expect(CLASSIFIER_CASES).toHaveLength(5)
    for (const c of CLASSIFIER_CASES) {
      expect(c.hormoneOptions).toContain(c.correctHormone)
      expect(c.interventionOptions).toContain(c.correctIntervention)

      const solved = evaluateClassifierSelection(c, {
        chemicalClass: c.correctClass,
        hormone: c.correctHormone,
        intervention: c.correctIntervention,
      })
      expect(solved.allSolved).toBe(true)
      expect(solved.correctCount).toBe(3)

      const partial = evaluateClassifierSelection(c, {
        chemicalClass: c.correctClass,
        hormone: null,
        intervention: null,
      })
      expect(partial.allAnswered).toBe(false)
      expect(partial.correctCount).toBe(1)
    }
  })
})
