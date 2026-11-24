import { test, expect, type Locator } from '@playwright/test'
import {
  watchErrors,
  expectCleanSvg,
  expectNoSidewaysScroll,
  smallHtmlText,
} from './support/svg-audit'

const SLUG = '12-9-6-1-basic-character-of-amines'
const LESSON_URL = `/class-12/unit-9/${SLUG}`
const SIM_NAME = 'amine-basicity-lab'
const TAG = 'c12u9-s4'

async function expectCleanSim(sim: Locator, where: string) {
  for (const svg of await sim.locator('svg[role="img"]').all()) {
    if (!(await svg.isVisible())) continue
    await expectCleanSvg(svg, { minPx: 14 }, `Sim SVG at ${where}`)
  }
  expect(await smallHtmlText(sim, 13), `Small HTML text at ${where}`).toEqual([])
}

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`${TAG} lesson Scrolly + Simulation (${scheme})`, () => {
    test.use({ viewport: { width: 1440, height: 900 }, colorScheme: scheme, reducedMotion: 'reduce' })

    test('renders all Scrolly steps cleanly with zero SVG/KaTeX/console errors', async ({ page }) => {
      test.setTimeout(180_000)
      const errors = watchErrors(page)
      await page.goto(LESSON_URL)
      await expect(page.getByRole('heading', { level: 1 })).toContainText('Basic Character of Amines')

      // Scrolly 1: amine-aqueous-basicity-balance (5 steps)
      const scrolly1 = page.locator('[data-animation="amine-aqueous-basicity-balance"]')
      const steps1 = scrolly1.locator('[data-scrolly-step]')
      await expect(steps1).toHaveCount(5)
      for (let k = 0; k < 5; k++) {
        await steps1.nth(k).scrollIntoViewIfNeeded()
        await page.waitForTimeout(500)
        const svg = scrolly1.locator('svg').first()
        await expect(svg).toBeVisible()
        await svg.screenshot({ path: `test-results/screens/${TAG}-scrolly1-step${k + 1}-${scheme}.png` })
        await expectCleanSvg(svg, { minPx: 13 }, `Scrolly1 Step ${k + 1} (${scheme})`)
      }

      // Scrolly 2: aniline-resonance-basicity (4 steps)
      const scrolly2 = page.locator('[data-animation="aniline-resonance-basicity"]')
      const steps2 = scrolly2.locator('[data-scrolly-step]')
      await expect(steps2).toHaveCount(4)
      for (let k = 0; k < 4; k++) {
        await steps2.nth(k).scrollIntoViewIfNeeded()
        await page.waitForTimeout(500)
        const svg = scrolly2.locator('svg').first()
        await expect(svg).toBeVisible()
        await svg.screenshot({ path: `test-results/screens/${TAG}-scrolly2-step${k + 1}-${scheme}.png` })
        await expectCleanSvg(svg, { minPx: 13 }, `Scrolly2 Step ${k + 1} (${scheme})`)
      }

      // Verify KaTeX rendered cleanly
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

      // State 1: Default (Aqueous methyl series)
      await page.waitForTimeout(300)
      await expect(sim.locator('[aria-live="polite"]')).toContainText('3.27')
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-methyl-aq-${scheme}.png` })
      await expectCleanSim(sim, `methyl-aq (${scheme})`)

      // State 2: Gas phase ethyl series (3° > 2° > 1° > NH3)
      await sim.getByRole('radio', { name: 'Gas (no solvent)', exact: true }).click()
      await sim.getByRole('radio', { name: 'Ethyl', exact: true }).click()
      await page.waitForTimeout(250)
      await expect(sim.locator('[aria-live="polite"]')).toContainText('(C₂H₅)₃N')
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-ethyl-gas-${scheme}.png` })
      await expectCleanSim(sim, `ethyl-gas (${scheme})`)

      // State 3: Aqueous Aryl vs Aralkyl
      await sim.getByRole('radio', { name: 'Aqueous (H₂O)', exact: true }).click()
      await sim.getByRole('radio', { name: 'Aryl', exact: true }).click()
      await page.waitForTimeout(250)
      await expect(sim.locator('[aria-live="polite"]')).toContainText('4.70')
      await sim.getByRole('button', { name: 'C₆H₅NH₂', exact: true }).click()
      await expect(sim.locator('[aria-live="polite"]')).toContainText('9.38')
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-aryl-${scheme}.png` })
      await expectCleanSim(sim, `aryl (${scheme})`)

      // State 4: Substituted Anilines (-NO2 withdrawing)
      await sim.getByRole('radio', { name: 'Substituted', exact: true }).click()
      await sim.getByRole('button', { name: '−NO₂', exact: true }).click()
      await page.waitForTimeout(250)
      await expect(sim.locator('[aria-live="polite"]')).toContainText('Much weaker than aniline')
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-substituted-${scheme}.png` })
      await expectCleanSim(sim, `substituted (${scheme})`)

      // State 5: Acid-Base Extraction Bench (HCl + NaOH steps)
      await sim.getByRole('radio', { name: 'Extraction Bench', exact: true }).click()
      await sim.getByRole('radio', { name: '2. + dil. HCl', exact: true }).click()
      await page.waitForTimeout(250)
      await expect(sim.locator('[aria-live="polite"]')).toContainText('C₆H₅NH₃⁺Cl⁻')
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-extract-hcl-${scheme}.png` })
      await expectCleanSim(sim, `extract-hcl (${scheme})`)

      await sim.getByRole('radio', { name: '3. + NaOH', exact: true }).click()
      await page.waitForTimeout(250)
      await expect(sim.locator('[aria-live="polite"]')).toContainText('regenerated')
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-extract-naoh-${scheme}.png` })
      await expectCleanSim(sim, `extract-naoh (${scheme})`)

      expect(errors).toEqual([])
    })
  })
}

test(`${TAG} mobile 390x844 has zero horizontal overflow`, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const errors = watchErrors(page)
  await page.goto(LESSON_URL)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expectNoSidewaysScroll(page)

  const sim = page.locator(`[data-simulation="${SIM_NAME}"]`)
  await sim.scrollIntoViewIfNeeded()
  await page.waitForTimeout(300)
  await sim.screenshot({ path: `test-results/screens/${TAG}-sim-mobile.png` })
  await expectNoSidewaysScroll(page)
  expect(errors).toEqual([])
})
