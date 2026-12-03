import { test, expect, type Locator } from '@playwright/test'
import {
  watchErrors,
  expectCleanSvg,
  expectNoSidewaysScroll,
  smallHtmlText,
} from './support/svg-audit'

const SLUG = '12-10-2-3-structure-and-denaturation-of-proteins'
const LESSON_URL = `/class-12/unit-10/${SLUG}`
const SIM_NAME = 'protein-folding-denaturation-lab'
const TAG = 'c12u10-s4'

const SCROLLYS = [
  { name: 'peptide-bond-assembly', tag: 'pep', steps: 4 },
  { name: 'protein-hierarchy-folding', tag: 'hier', steps: 5 },
  { name: 'protein-denaturation-unfolding', tag: 'denat', steps: 4 },
] as const

async function expectCleanSim(sim: Locator, where: string) {
  for (const svg of await sim.locator('svg[role="img"]').all()) {
    if (!(await svg.isVisible())) continue
    await expectCleanSvg(svg, { minPx: 14 }, `Sim SVG at ${where}`)
  }
  expect(await smallHtmlText(sim, 13), `Small HTML text at ${where}`).toEqual([])
}

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`${TAG} Scrollys + Simulation (${scheme})`, () => {
    test.use({ viewport: { width: 1440, height: 900 }, colorScheme: scheme, reducedMotion: 'reduce' })

    test('renders all 3 Scrolly animations cleanly with zero SVG/KaTeX/console errors', async ({ page }) => {
      test.setTimeout(180_000)
      const errors = watchErrors(page)
      await page.goto(LESSON_URL)
      await expect(page.getByRole('heading', { level: 1 })).toContainText('Structure and Denaturation of Proteins')

      for (const sc of SCROLLYS) {
        const scrolly = page.locator(`[data-animation="${sc.name}"]`)
        await expect(scrolly).toBeVisible()
        const steps = scrolly.locator('[data-scrolly-step]')
        await expect(steps).toHaveCount(sc.steps)
        for (let k = 0; k < sc.steps; k++) {
          await steps.nth(k).scrollIntoViewIfNeeded()
          await page.waitForTimeout(450)
          const visual = scrolly.getByTestId('scrolly-visual')
          const svg = visual.locator('svg[role="img"]').first()
          await expect(svg).toBeVisible()
          await expect(svg).toHaveAttribute('data-step', String(k))
          await svg.screenshot({ path: `test-results/screens/${TAG}-${sc.tag}-step${k + 1}-${scheme}.png` })
          await expectCleanSvg(svg, { minPx: 13 }, `${sc.name} Step ${k + 1} (${scheme})`)
        }
      }

      await expect(page.locator('.katex-display').first()).toBeAttached()
      await expect(page.locator('.katex-error')).toHaveCount(0)
      expect(errors).toEqual([])
    })

    test('exercises all key Simulation states cleanly', async ({ page }) => {
      test.setTimeout(180_000)
      const errors = watchErrors(page)
      await page.goto(LESSON_URL)
      const sim = page.locator(`[data-simulation="${SIM_NAME}"]`)
      await sim.scrollIntoViewIfNeeded()
      await expect(sim).toBeVisible()

      // State 1: Default Egg-white albumin (Native 310 K, pH 7.0)
      await page.waitForTimeout(300)
      const readout = sim.getByTestId('protein-readout')
      await expect(readout).toContainText('Soluble in water')
      await expect(readout).toContainText('100%')
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-egg-native-${scheme}.png` })
      await expectCleanSim(sim, `egg-native (${scheme})`)

      // State 2: Egg-white albumin thermal coagulation (373 K)
      await sim.getByRole('slider', { name: 'Temperature' }).fill('373')
      await page.waitForTimeout(250)
      await expect(readout).toContainText('Coagulated')
      await expect(readout).toContainText('100% Intact')
      await expect(readout).toContainText('0%')
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-egg-boiled-${scheme}.png` })
      await expectCleanSim(sim, `egg-boiled (${scheme})`)

      // State 3: Milk protein acid curdling (Reset + pH 4.4)
      await sim.getByRole('button', { name: 'Reset to Native (310 K, pH 7.0)' }).click()
      await sim.getByRole('radio', { name: 'Milk protein (pH curdling)' }).click()
      await sim.getByRole('slider', { name: 'Solution pH' }).fill('4.4')
      await page.waitForTimeout(250)
      await expect(readout).toContainText('Curdled')
      await expect(readout).toContainText('lactic acid')
      await expect(readout).toContainText('100% Intact')
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-milk-curdled-${scheme}.png` })
      await expectCleanSim(sim, `milk-curdled (${scheme})`)

      // State 4: Haemoglobin 4° quaternary dissociation (338 K, pH 7.0)
      await sim.getByRole('button', { name: 'Reset to Native (310 K, pH 7.0)' }).click()
      await sim.getByRole('radio', { name: 'Haemoglobin (4° Quaternary)' }).click()
      await sim.getByRole('slider', { name: 'Temperature' }).fill('338')
      await page.waitForTimeout(250)
      await expect(readout).toContainText('4° quaternary subunits dissociated')
      await expect(readout).toContainText('100% Intact')
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-haemoglobin-dissoc-${scheme}.png` })
      await expectCleanSim(sim, `haemoglobin-dissoc (${scheme})`)

      // State 5: Keratin (Fibrous) + single residue mutation toggle
      await sim.getByRole('button', { name: 'Reset to Native (310 K, pH 7.0)' }).click()
      await sim.getByRole('radio', { name: 'Keratin (Fibrous)' }).click()
      await sim.getByRole('switch', { name: 'Mutate 1 residue in 1° sequence' }).click()
      await page.waitForTimeout(250)
      await expect(readout).toContainText('Insoluble in water')
      await expect(readout).toContainText('Primary sequence altered')
      await expect(readout).not.toContainText('Native')
      await expect(sim).toContainText('Different protein formed!')
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-keratin-mutated-${scheme}.png` })
      await expectCleanSim(sim, `keratin-mutated (${scheme})`)

      // State 6: Keratin extreme heat (378 K, mutation off)
      await sim.getByRole('switch', { name: 'Mutate 1 residue in 1° sequence' }).click()
      await sim.getByRole('slider', { name: 'Temperature' }).fill('378')
      await page.waitForTimeout(250)
      await expect(readout).toContainText('−S−S−')
      await expect(sim).toContainText('Intact')
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-keratin-extreme-${scheme}.png` })
      await expectCleanSim(sim, `keratin-extreme (${scheme})`)

      expect(errors).toEqual([])
    })
  })
}

test(`${TAG} mobile 390x844 renders cleanly with zero horizontal overflow`, async ({ page }) => {
  test.setTimeout(120_000)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
  const errors = watchErrors(page)

  await page.goto(LESSON_URL)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expectNoSidewaysScroll(page)

  const scrollyHier = page.locator('[data-animation="protein-hierarchy-folding"]')
  await scrollyHier.locator('[data-scrolly-step]').nth(1).scrollIntoViewIfNeeded()
  await page.waitForTimeout(350)
  await scrollyHier.getByTestId('scrolly-visual').screenshot({
    path: `test-results/screens/${TAG}-mobile-scrolly.png`,
  })

  const sim = page.locator(`[data-simulation="${SIM_NAME}"]`)
  await sim.scrollIntoViewIfNeeded()
  await page.waitForTimeout(300)
  await sim.screenshot({ path: `test-results/screens/${TAG}-sim-mobile.png` })

  await expectNoSidewaysScroll(page)
  expect(errors).toEqual([])
})
