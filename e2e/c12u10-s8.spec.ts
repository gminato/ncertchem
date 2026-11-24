import { expect, test, type Locator } from '@playwright/test'
import {
  expectCleanSvg,
  expectNoSidewaysScroll,
  smallHtmlText,
  watchErrors,
} from './support/svg-audit'

const URL_PATH = '/class-12/unit-10/12-10-6-hormones'
const SCROLLY_CLASSES = 'hormone-classes-and-messengers'
const SCROLLY_PATHWAYS = 'endocrine-homeostasis-pathways'
const SIM_NAME = 'endocrine-homeostasis-lab'

async function assertCleanSimulation(sim: Locator, where: string) {
  for (const svg of await sim.locator('svg[role="img"]').all()) {
    if (!(await svg.isVisible())) continue
    await expectCleanSvg(svg, { minPx: 14 }, where)
  }
  expect(await smallHtmlText(sim, 13), `Small HTML text at ${where}`).toEqual([])
}

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`Section 10.6 Hormones (${scheme})`, () => {
    test.use({ viewport: { width: 1440, height: 900 }, colorScheme: scheme, reducedMotion: 'reduce' })

    test('renders both Scrolly animations and Simulation cleanly across all states', async ({ page }) => {
      test.setTimeout(180_000)
      const errors = watchErrors(page)

      await page.goto(URL_PATH)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

      // 1. Scrolly 1: hormone-classes-and-messengers (4 steps)
      const scrollyClasses = page.locator(`[data-animation="${SCROLLY_CLASSES}"]`)
      await expect(scrollyClasses).toBeVisible()
      const classSteps = scrollyClasses.locator('[data-scrolly-step]')
      await expect(classSteps).toHaveCount(4)

      for (let k = 0; k < 4; k++) {
        await classSteps.nth(k).scrollIntoViewIfNeeded()
        await page.waitForTimeout(350)
        const svg = scrollyClasses.getByTestId('scrolly-visual').locator('svg[role="img"]').first()
        await expect(svg).toBeVisible()
        await expect(svg).toHaveAttribute('data-step', String(k))
        await svg.screenshot({
          path: `test-results/screens/c12u10-s8-classes-step${k + 1}-${scheme}.png`,
        })
        await expectCleanSvg(svg, { minPx: 13 }, `Classes Step ${k + 1} (${scheme})`)
      }

      // 2. Scrolly 2: endocrine-homeostasis-pathways (5 steps)
      const scrollyPathways = page.locator(`[data-animation="${SCROLLY_PATHWAYS}"]`)
      await expect(scrollyPathways).toBeVisible()
      const pathwaySteps = scrollyPathways.locator('[data-scrolly-step]')
      await expect(pathwaySteps).toHaveCount(5)

      for (let k = 0; k < 5; k++) {
        await pathwaySteps.nth(k).scrollIntoViewIfNeeded()
        await page.waitForTimeout(350)
        const svg = scrollyPathways.getByTestId('scrolly-visual').locator('svg[role="img"]').first()
        await expect(svg).toBeVisible()
        await expect(svg).toHaveAttribute('data-step', String(k))
        await svg.screenshot({
          path: `test-results/screens/c12u10-s8-pathways-step${k + 1}-${scheme}.png`,
        })
        await expectCleanSvg(svg, { minPx: 13 }, `Pathways Step ${k + 1} (${scheme})`)
      }

      // 3. Simulation: endocrine-homeostasis-lab
      const sim = page.locator(`[data-simulation="${SIM_NAME}"]`)
      await sim.scrollIntoViewIfNeeded()
      await expect(sim).toBeVisible()

      // Axis 1: Glucose (default Post-Meal Rapid Rise + Intact Insulin)
      await expect(sim.getByTestId('sim-active-hormone')).toContainText('Insulin')
      await expect(sim.getByTestId('sim-chemical-class')).toContainText('Polypeptide')
      await sim.screenshot({ path: `test-results/screens/c12u10-s8-sim-glucose-intact-${scheme}.png` })
      await assertCleanSimulation(sim, `Glucose intact (${scheme})`)

      // Glucose: Insulin Deficient -> caution state
      await sim.getByRole('radiogroup', { name: 'Pancreatic Response' }).getByRole('radio', { name: 'Insulin Deficient' }).click()
      await expect(sim.getByTestId('sim-status-badge')).toContainText('Elevated Above Narrow Limit')
      await assertCleanSimulation(sim, `Glucose insulin-deficient (${scheme})`)

      // Glucose: Fasting Low via slider -> Glucagon active
      const glucoseSlider = sim.getByRole('slider', { name: 'Blood Glucose Perturbation' })
      await glucoseSlider.fill('-30')
      await expect(sim.getByTestId('sim-active-hormone')).toContainText('Glucagon')
      await assertCleanSimulation(sim, `Glucose fasting glucagon (${scheme})`)

      // Axis 2: Thyroid (Iodised Salt -> Iodine-Deficient Enlarged -> Hyperthyroid)
      await sim.getByRole('radiogroup', { name: 'Endocrine Axis' }).getByRole('radio', { name: 'Thyroid (Thyroxine / NaI)' }).click()
      await expect(sim.getByTestId('sim-active-hormone')).toContainText('Thyroxine')
      await assertCleanSimulation(sim, `Thyroid normal (${scheme})`)

      await sim.getByRole('radiogroup', { name: 'Dietary Iodine Source' }).getByRole('radio', { name: 'Iodine-Deficient Diet' }).click()
      await expect(sim.getByTestId('sim-status-badge')).toContainText('Enlarged')
      await sim.screenshot({ path: `test-results/screens/c12u10-s8-sim-thyroid-deficient-${scheme}.png` })
      await assertCleanSimulation(sim, `Thyroid iodine-deficient (${scheme})`)

      await sim.getByRole('radiogroup', { name: 'Dietary Iodine Source' }).getByRole('radio', { name: 'Iodised Salt (+NaI)' }).click()
      await sim.getByRole('radiogroup', { name: 'Thyroid Activity' }).getByRole('radio', { name: 'High / Hyperthyroid' }).click()
      await expect(sim.getByTestId('sim-status-badge')).toContainText('Hyperthyroidism')
      await assertCleanSimulation(sim, `Thyroid hyperthyroid (${scheme})`)

      // Axis 3: Adrenal Cortex (Addison's -> partial -> dual steroid rescue)
      await sim.getByRole('radiogroup', { name: 'Endocrine Axis' }).getByRole('radio', { name: "Adrenal Cortex (Addison's)" }).click()
      await expect(sim.getByTestId('sim-status-badge')).toContainText('Healthy')
      await assertCleanSimulation(sim, `Adrenal healthy (${scheme})`)

      await sim.getByRole('radiogroup', { name: 'Adrenal Cortex State' }).getByRole('radio', { name: "Malfunctioning (Addison's)" }).click()
      await expect(sim.getByTestId('sim-status-badge')).toContainText("Addison's Disease")
      await sim.screenshot({ path: `test-results/screens/c12u10-s8-sim-adrenal-addison-${scheme}.png` })
      await assertCleanSimulation(sim, `Adrenal Addison untreated (${scheme})`)

      await sim.getByRole('switch', { name: '+ Glucocorticoids' }).click()
      await expect(sim.getByTestId('sim-status-badge')).toContainText('Incomplete')
      await assertCleanSimulation(sim, `Adrenal gluco-only (${scheme})`)

      await sim.getByRole('switch', { name: '+ Mineralocorticoids' }).click()
      await expect(sim.getByTestId('sim-status-badge')).toContainText('Rescued by Dual Steroid Therapy')
      await sim.screenshot({ path: `test-results/screens/c12u10-s8-sim-adrenal-rescued-${scheme}.png` })
      await assertCleanSimulation(sim, `Adrenal dual rescue (${scheme})`)

      // Axis 4: Gonads & Stimulus
      await sim.getByRole('radiogroup', { name: 'Endocrine Axis' }).getByRole('radio', { name: 'Gonads & Stimulus' }).click()
      await expect(sim.getByTestId('sim-active-hormone')).toContainText('Epinephrine')
      await assertCleanSimulation(sim, `Gonads epinephrine (${scheme})`)

      await sim.getByRole('button', { name: 'Testosterone (Testes)' }).click()
      await expect(sim.getByTestId('sim-chemical-class')).toContainText('Steroid')
      await assertCleanSimulation(sim, `Gonads testosterone (${scheme})`)

      await sim.getByRole('button', { name: 'Estradiol (Ovaries)' }).click()
      await expect(sim.getByTestId('sim-effect')).toContainText('menstrual')
      await assertCleanSimulation(sim, `Gonads estradiol (${scheme})`)

      await sim.getByRole('button', { name: 'Progesterone (Ovaries)' }).click()
      await expect(sim.getByTestId('sim-effect')).toContainText('implantation')
      await sim.screenshot({ path: `test-results/screens/c12u10-s8-sim-progesterone-${scheme}.png` })
      await assertCleanSimulation(sim, `Gonads progesterone (${scheme})`)

      // Mode 2: Clinical & Chemical Classifier (all 5 cases)
      await sim.getByRole('radiogroup', { name: 'Lab Mode' }).getByRole('radio', { name: 'Clinical & Chemical Classifier' }).click()
      await expect(sim.getByTestId('classifier-case-title')).toContainText('Glucose')
      await assertCleanSimulation(sim, `Classifier Case 1 open (${scheme})`)

      const caseButtons = ['Case 1: Glucose', 'Case 2: Neck Swelling', "Case 3: Addison's", 'Case 4: Rapid Stimulus', 'Case 5: Implantation']
      for (const btnName of caseButtons) {
        await sim.getByRole('button', { name: btnName }).click()
        await sim.getByRole('button', { name: 'Solve Case' }).click()
        await assertCleanSimulation(sim, `Classifier ${btnName} solved (${scheme})`)
      }
      await expect(sim.getByTestId('sim-status-badge')).toContainText('5/5 Cases Solved')
      await sim.screenshot({ path: `test-results/screens/c12u10-s8-sim-classifier-${scheme}.png` })

      // KaTeX checks & zero console errors
      await expect(page.locator('.katex').first()).toBeAttached()
      await expect(page.locator('.katex-error')).toHaveCount(0)
      expect(errors).toEqual([])
    })
  })
}

test('Section 10.6 Hormones renders cleanly at mobile 390x844 with zero horizontal overflow', async ({ page }) => {
  test.setTimeout(120_000)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
  const errors = watchErrors(page)

  await page.goto(URL_PATH)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expectNoSidewaysScroll(page)

  const scrollyClasses = page.locator(`[data-animation="${SCROLLY_CLASSES}"]`)
  await scrollyClasses.locator('[data-scrolly-step]').nth(1).scrollIntoViewIfNeeded()
  await page.waitForTimeout(350)
  await scrollyClasses.getByTestId('scrolly-visual').screenshot({
    path: 'test-results/screens/c12u10-s8-mobile-classes.png',
  })

  const scrollyPathways = page.locator(`[data-animation="${SCROLLY_PATHWAYS}"]`)
  await scrollyPathways.locator('[data-scrolly-step]').nth(2).scrollIntoViewIfNeeded()
  await page.waitForTimeout(350)
  await scrollyPathways.getByTestId('scrolly-visual').screenshot({
    path: 'test-results/screens/c12u10-s8-mobile-pathways.png',
  })

  const sim = page.locator(`[data-simulation="${SIM_NAME}"]`)
  await sim.scrollIntoViewIfNeeded()
  await page.waitForTimeout(300)
  await sim.getByRole('radiogroup', { name: 'Endocrine Axis' }).getByRole('radio', { name: 'Thyroid (Thyroxine / NaI)' }).click()
  await sim.getByRole('radiogroup', { name: 'Dietary Iodine Source' }).getByRole('radio', { name: 'Iodine-Deficient Diet' }).click()
  await sim.screenshot({ path: 'test-results/screens/c12u10-s8-mobile-sim-sandbox.png' })

  await sim.getByRole('radiogroup', { name: 'Lab Mode' }).getByRole('radio', { name: 'Clinical & Chemical Classifier' }).click()
  await sim.getByRole('button', { name: 'Solve Case' }).click()
  await sim.screenshot({ path: 'test-results/screens/c12u10-s8-mobile-sim-classifier.png' })

  await expectNoSidewaysScroll(page)
  expect(errors).toEqual([])
})
