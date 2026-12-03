import { test, expect, type Locator } from '@playwright/test'
import {
  watchErrors,
  expectCleanSvg,
  expectNoSidewaysScroll,
  smallHtmlText,
} from './support/svg-audit'

const SLUG = '12-10-2-1-amino-acids'
const LESSON_URL = `/class-12/unit-10/${SLUG}`
const SIM_NAME = 'amino-acid-zwitterion-lab'
const TAG = 'c12u10-s3'

const SCROLLYS = [
  { name: 'amino-acid-architecture-and-chirality', tag: 'arch', steps: 5 },
  { name: 'zwitterion-amphoteric-equilibrium', tag: 'zwit', steps: 5 },
] as const

async function expectCleanSim(sim: Locator, where: string) {
  for (const svg of await sim.locator('svg[role="img"]').all()) {
    if (!(await svg.isVisible())) continue
    await expectCleanSvg(svg, { minPx: 14 }, `Sim SVG at ${where}`)
  }
  expect(await smallHtmlText(sim, 13), `Small HTML text at ${where}`).toEqual([])
}

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`${TAG} Scrollys (${scheme})`, () => {
    test.use({ viewport: { width: 1440, height: 900 }, colorScheme: scheme, reducedMotion: 'reduce' })

    test('renders all Scrolly steps cleanly with zero SVG/KaTeX/console errors', async ({ page }) => {
      test.setTimeout(180_000)
      const errors = watchErrors(page)
      await page.goto(LESSON_URL)
      await expect(page.getByRole('heading', { level: 1 })).toContainText('Amino Acids and Zwitterions')

      for (const sc of SCROLLYS) {
        const scrolly = page.locator(`[data-animation="${sc.name}"]`)
        const steps = scrolly.locator('[data-scrolly-step]')
        await expect(steps).toHaveCount(sc.steps)
        for (let k = 0; k < sc.steps; k++) {
          await steps.nth(k).scrollIntoViewIfNeeded()
          await page.waitForTimeout(450)
          const svg = scrolly.locator('svg').first()
          await expect(svg).toBeVisible()
          await svg.screenshot({ path: `test-results/screens/${TAG}-${sc.tag}-step${k + 1}-${scheme}.png` })
          await expectCleanSvg(svg, { minPx: 13 }, `${sc.name} Step ${k + 1} (${scheme})`)
        }
      }

      await expect(page.locator('.katex-error')).toHaveCount(0)
      expect(errors).toEqual([])
    })
  })

  test.describe(`${TAG} Simulation (${scheme})`, () => {
    test.use({ viewport: { width: 1440, height: 900 }, colorScheme: scheme, reducedMotion: 'reduce' })

    test('exercises all key Simulation states cleanly', async ({ page }) => {
      test.setTimeout(180_000)
      const errors = watchErrors(page)
      await page.goto(LESSON_URL)
      const sim = page.locator(`[data-simulation="${SIM_NAME}"]`)
      await sim.scrollIntoViewIfNeeded()
      await expect(sim).toBeVisible()

      // State 1: Default Glycine zwitterion at pH 7.0
      await page.waitForTimeout(250)
      await expect(sim.locator('[aria-live="polite"]')).toContainText('Zwitterion (net 0)')
      await expect(sim.locator('[aria-live="polite"]')).toContainText('Achiral')
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-gly-zwitterion-${scheme}.png` })
      await expectCleanSim(sim, `gly-zwitterion (${scheme})`)

      // State 2: Acidic shift via + Add HCl (H+) reagent bench (7.0 -> 4.5 -> 2.0)
      const addHclBtn = sim.getByRole('button', { name: '+ Add HCl (H⁺)', exact: true })
      await addHclBtn.click()
      await addHclBtn.click()
      await page.waitForTimeout(200)
      await expect(sim.locator('[aria-live="polite"]')).toContainText('Cation (+1)')
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-gly-acid-cation-${scheme}.png` })
      await expectCleanSim(sim, `gly-acid-cation (${scheme})`)

      // State 3: Strong Base preset (pH 12.0 -> Anion)
      await sim.getByRole('button', { name: 'Strong Base (pH 12.0)', exact: true }).click()
      await page.waitForTimeout(200)
      await expect(sim.locator('[aria-live="polite"]')).toContainText('Anion (−1)')
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-gly-base-anion-${scheme}.png` })
      await expectCleanSim(sim, `gly-base-anion (${scheme})`)

      // State 4: Acidic filter -> Aspartic acid at pH 12.0 (-2 Dianion)
      await sim.getByRole('button', { name: 'Acidic (2)', exact: true }).click()
      await sim.getByRole('button', { name: /Aspartic acid/ }).click()
      await page.waitForTimeout(200)
      await expect(sim.locator('[aria-live="polite"]')).toContainText('Dianion (−2)')
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-asp-dianion-${scheme}.png` })
      await expectCleanSim(sim, `asp-dianion (${scheme})`)

      // State 5: Basic filter -> Lysine at pH 1.5 (+2 Dication)
      await sim.getByRole('button', { name: 'Basic (3)', exact: true }).click()
      await sim.getByRole('button', { name: /Lysine/ }).click()
      await sim.getByRole('button', { name: 'Acidic (pH 1.5)', exact: true }).click()
      await page.waitForTimeout(200)
      await expect(sim.locator('[aria-live="polite"]')).toContainText('Dication (+2)')
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-lys-dication-${scheme}.png` })
      await expectCleanSim(sim, `lys-dication (${scheme})`)

      // State 6: Basic +1 cation & Arg at pH 12.0 zwitterion + Tyr dianion & Titration band
      await sim.getByRole('button', { name: 'All (20)', exact: true }).click()
      await sim.getByRole('button', { name: 'Reset to pH 7.0', exact: true }).click()
      await sim.getByRole('button', { name: /Arginine/ }).click()
      await page.waitForTimeout(150)
      await expect(sim.locator('[aria-live="polite"]')).toContainText('Arg(0) + H⁺ ⇌ Arg(+1 cation)')
      await sim.getByRole('button', { name: 'Strong Base (pH 12.0)', exact: true }).click()
      await page.waitForTimeout(150)
      await expect(sim.locator('[aria-live="polite"]')).toContainText('Arg(+1) + OH⁻ ⇌ Arg(0 zwitterion) + H₂O')

      await sim.getByRole('button', { name: /Tyrosine/ }).click()
      await page.waitForTimeout(200)
      await expect(sim.locator('[aria-live="polite"]')).toContainText('Dianion (−2)')
      await expect(sim.locator('[aria-live="polite"]')).toContainText('Tyr(−1) + OH⁻ ⇌ Tyr(−2 dianion) + H₂O')
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-tyr-dianion-${scheme}.png` })
      await expectCleanSim(sim, `tyr-dianion (${scheme})`)

      // State 7: All (20) -> Tryptophan (bicyclic indole ring) at pH 7.0
      await sim.getByRole('button', { name: 'Reset to pH 7.0', exact: true }).click()
      await sim.getByRole('button', { name: /Tryptophan/ }).click()
      await page.waitForTimeout(200)
      await expect(sim.locator('[aria-live="polite"]')).toContainText('Trp')
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-trp-ionic-${scheme}.png` })
      await expectCleanSim(sim, `trp-ionic (${scheme})`)

      // State 8: Fischer L-Projection & Chirality on Proline (cyclic Footnote a) and Glycine (mirror plane)
      await sim.getByRole('radio', { name: 'Fischer L-Projection & Chirality', exact: true }).click()
      await sim.getByRole('button', { name: /Proline/ }).click()
      await page.waitForTimeout(200)
      await expect(sim.locator('[aria-live="polite"]')).toContainText('L-configuration')
      await expect(sim.getByTestId('amino-acid-structure-svg')).toContainText('COO⁻ᵃ')
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-pro-fischer-${scheme}.png` })
      await expectCleanSim(sim, `pro-fischer (${scheme})`)

      await sim.getByRole('button', { name: /Glycine/ }).click()
      await page.waitForTimeout(200)
      await expect(sim.locator('[aria-live="polite"]')).toContainText('Achiral')
      await expect(sim.getByTestId('amino-acid-structure-svg')).toContainText('COO⁻')
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-gly-fischer-${scheme}.png` })
      await expectCleanSim(sim, `gly-fischer (${scheme})`)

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
  await page.screenshot({ path: `test-results/screens/${TAG}-lesson-mobile.png` })

  const sim = page.locator(`[data-simulation="${SIM_NAME}"]`)
  await sim.scrollIntoViewIfNeeded()
  await page.waitForTimeout(300)
  await expectNoSidewaysScroll(page)
  await sim.screenshot({ path: `test-results/screens/${TAG}-sim-mobile.png` })
  expect(errors).toEqual([])
})
