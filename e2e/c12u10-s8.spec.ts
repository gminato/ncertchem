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

async function expectCtmFontSize(svg: Locator, minPx: number, where: string) {
  const tooSmall = await svg.evaluate((el, min) => {
    const root = el as SVGSVGElement
    const bad: string[] = []
    root.querySelectorAll('text').forEach((t) => {
      const label = t.textContent?.trim() ?? ''
      if (!label) return
      const cs = getComputedStyle(t)
      if (cs.display === 'none' || cs.visibility === 'hidden') return
      const ctm = t.getScreenCTM()
      if (!ctm) return
      const scaleX = Math.hypot(ctm.a, ctm.b)
      const scaleY = Math.hypot(ctm.c, ctm.d)
      const px = parseFloat(cs.fontSize) * Math.min(scaleX, scaleY)
      if (px < min - 0.05) bad.push(`${px.toFixed(2)} px: ${label}`)
    })
    return bad
  }, minPx)
  expect(tooSmall, `CTM-scaled SVG text < ${minPx}px at ${where}`).toEqual([])
}

async function expectAllTextsInsideSiblingRects(svg: Locator, where: string) {
  const overflows = await svg.evaluate((el) => {
    const root = el as SVGSVGElement
    const bad: string[] = []
    root.querySelectorAll('g').forEach((g) => {
      const children = Array.from(g.children)
      const rect = children.find((c) => c.tagName.toLowerCase() === 'rect')
      const text = children.find((c) => c.tagName.toLowerCase() === 'text')
      if (!rect || !text || children.length !== 2) return
      const rBox = rect.getBoundingClientRect()
      const tBox = text.getBoundingClientRect()
      if (tBox.width === 0 || rBox.width === 0) return
      if (tBox.left < rBox.left + 1 || tBox.right > rBox.right - 1) {
        bad.push(`"${text.textContent?.trim()}" (${tBox.width.toFixed(1)}px) overflows rect (${rBox.width.toFixed(1)}px)`)
      }
    })
    return bad
  })
  expect(overflows, `Text overflows enclosing rect at ${where}`).toEqual([])
}

async function assertCleanSimulation(sim: Locator, where: string) {
  for (const svg of await sim.locator('svg[role="img"]').all()) {
    if (!(await svg.isVisible())) continue
    await expectCleanSvg(svg, { minPx: 14 }, where)
    await expectCtmFontSize(svg, 14, where)
    await expectAllTextsInsideSiblingRects(svg, where)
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
        await expectCtmFontSize(svg, 13, `Classes Step ${k + 1} (${scheme})`)
        await expectAllTextsInsideSiblingRects(svg, `Classes Step ${k + 1} (${scheme})`)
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
        await expectCtmFontSize(svg, 13, `Pathways Step ${k + 1} (${scheme})`)
        await expectAllTextsInsideSiblingRects(svg, `Pathways Step ${k + 1} (${scheme})`)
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
      const thyroidGroup = sim.getByRole('radiogroup', { name: 'Thyroid Activity' })
      await expect(thyroidGroup.getByRole('radio', { name: 'Low / Hypothyroid' })).toHaveAttribute('aria-checked', 'true')
      await expect(thyroidGroup.getByRole('radio', { name: 'Low / Hypothyroid' })).toBeDisabled()
      await expect(thyroidGroup.getByRole('radio', { name: 'Normal' })).toBeDisabled()
      await expect(thyroidGroup.getByRole('radio', { name: 'High / Hyperthyroid' })).toBeDisabled()
      await expect(sim.getByTestId('thyroid-lock-note')).toBeVisible()
      await sim.screenshot({ path: `test-results/screens/c12u10-s8-sim-thyroid-deficient-${scheme}.png` })
      await assertCleanSimulation(sim, `Thyroid iodine-deficient (${scheme})`)

      await sim.getByRole('radiogroup', { name: 'Dietary Iodine Source' }).getByRole('radio', { name: 'Iodised Salt (+NaI)' }).click()
      await expect(thyroidGroup.getByRole('radio', { name: 'Normal' })).toHaveAttribute('aria-checked', 'true')
      await expect(thyroidGroup.getByRole('radio', { name: 'High / Hyperthyroid' })).toBeEnabled()
      await thyroidGroup.getByRole('radio', { name: 'High / Hyperthyroid' }).click()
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
      const estradiolTargetsOk = await sim.getByTestId('sandbox-stage-svg').evaluate((el) => {
        const root = el as SVGSVGElement
        const pills = Array.from(root.querySelectorAll('rect')).filter((r) => {
          const w = parseFloat(r.getAttribute('width') ?? '0')
          const x = parseFloat(r.getAttribute('x') ?? '0')
          return Math.abs(w - 278) < 1 && x >= 310
        })
        if (pills.length !== 4) return [`Expected 4 target pills, got ${pills.length}`]
        const bad: string[] = []
        const texts = Array.from(root.querySelectorAll('text')).filter((t) => {
          const box = t.getBoundingClientRect()
          return box.left > 0 && parseFloat(t.getAttribute('x') ?? '0') > 400
        })
        for (const p of pills) {
          const pBox = p.getBoundingClientRect()
          const match = texts.find((t) => {
            const tBox = t.getBoundingClientRect()
            return tBox.top >= pBox.top && tBox.bottom <= pBox.bottom
          })
          if (!match) {
            bad.push(`Missing text inside pill at y=${p.getAttribute('y')}`)
            continue
          }
          const tBox = match.getBoundingClientRect()
          if (tBox.left < pBox.left + 2 || tBox.right > pBox.right - 2) {
            bad.push(`"${match.textContent?.trim()}" overflows pill (${tBox.left.toFixed(1)}..${tBox.right.toFixed(1)} vs ${pBox.left.toFixed(1)}..${pBox.right.toFixed(1)})`)
          }
        }
        return bad
      })
      expect(estradiolTargetsOk, `Estradiol target pills overflow (${scheme})`).toEqual([])
      await sim.screenshot({ path: `test-results/screens/c12u10-s8-sim-estradiol-${scheme}.png` })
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
        if (btnName === 'Case 2: Neck Swelling') {
          await sim.screenshot({ path: `test-results/screens/c12u10-s8-sim-classifier-thyroid-${scheme}.png` })
        }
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
