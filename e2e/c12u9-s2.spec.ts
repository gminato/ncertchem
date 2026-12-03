import { expect, test } from '@playwright/test'
import {
  expectCleanSvg,
  expectNoSidewaysScroll,
  smallHtmlText,
  watchErrors,
} from './support/svg-audit'

const URL = '/class-12/unit-9/12-9-4-preparation-of-amines'
const TAG = 'c12u9-s2'

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`${TAG} desktop (${scheme})`, () => {
    test.use({ viewport: { width: 1440, height: 900 }, colorScheme: scheme, reducedMotion: 'reduce' })

    test('both Scrolly animations and flagship Simulation render cleanly', async ({ page }) => {
      test.setTimeout(180_000)
      const errors = watchErrors(page)
      await page.goto(URL)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

      // Scrolly 1: amine-nitro-and-ammonolysis (4 steps)
      const scrolly1 = page.locator('[data-animation="amine-nitro-and-ammonolysis"]')
      const steps1 = scrolly1.locator('[data-scrolly-step]')
      await expect(steps1).toHaveCount(4)
      for (let k = 0; k < 4; k++) {
        await steps1.nth(k).scrollIntoViewIfNeeded()
        await page.waitForTimeout(500)
        const svg = scrolly1.locator('svg').first()
        await expect(svg).toBeVisible()
        if (scheme === 'light' || k === 0 || k === 2) {
          await svg.screenshot({ path: `test-results/screens/${TAG}-scrolly1-step${k + 1}-${scheme}.png` })
        }
        await expectCleanSvg(svg, { minPx: 13 }, `Scrolly1 Step ${k + 1} (${scheme})`)
      }

      // Scrolly 2: amine-carbon-chain-routes (5 steps)
      const scrolly2 = page.locator('[data-animation="amine-carbon-chain-routes"]')
      const steps2 = scrolly2.locator('[data-scrolly-step]')
      await expect(steps2).toHaveCount(5)
      for (let k = 0; k < 5; k++) {
        await steps2.nth(k).scrollIntoViewIfNeeded()
        await page.waitForTimeout(500)
        const svg = scrolly2.locator('svg').first()
        await expect(svg).toBeVisible()
        if (scheme === 'light' || k === 2 || k === 4) {
          await svg.screenshot({ path: `test-results/screens/${TAG}-scrolly2-step${k + 1}-${scheme}.png` })
        }
        await expectCleanSvg(svg, { minPx: 13 }, `Scrolly2 Step ${k + 1} (${scheme})`)
      }

      // Simulation: amine-prep-workbench (controls are portaled into the enclosing <section>)
      const simInner = page.getByTestId('amine-prep-workbench')
      const sim = page.locator('section', { has: simInner }).first()
      await sim.scrollIntoViewIfNeeded()
      await expect(simInner).toBeVisible()
      const simSvg = simInner.getByTestId('amine-prep-svg')

      // State 1: Nitro reduction (default Fe + HCl)
      await expectCleanSvg(simSvg, { minPx: 14 }, `Sim Nitro Fe+HCl (${scheme})`)
      expect(await smallHtmlText(sim, 13)).toEqual([])
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-nitro-${scheme}.png` })

      // State 2: Ammonolysis (1:1 mixture -> Large excess NH3)
      await sim.getByRole('button', { name: '2. Ammonolysis' }).click()
      await expect(sim.getByTestId('workbench-verdict')).toContainText('Mixture')
      await expectCleanSvg(simSvg, { minPx: 14 }, `Sim Ammonolysis 1:1 (${scheme})`)
      if (scheme === 'light') {
        await sim.screenshot({ path: `test-results/screens/${TAG}-sim-ammonolysis-${scheme}.png` })
      }
      await sim.getByRole('radio', { name: /Large excess/i }).click()
      await expect(sim.getByTestId('workbench-verdict')).toContainText('1° major')
      await expectCleanSvg(simSvg, { minPx: 14 }, `Sim Ammonolysis Excess (${scheme})`)

      // State 3: Gabriel phthalimide blocked aryl halide
      await sim.getByRole('button', { name: '5. Gabriel' }).click()
      await sim.getByLabel('Substrate').selectOption('gabriel-bromobenzene')
      await expect(sim.getByTestId('workbench-verdict')).toContainText('Blocked')
      await expectCleanSvg(simSvg, { minPx: 14 }, `Sim Gabriel Blocked (${scheme})`)
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-gabriel-blocked-${scheme}.png` })

      // State 4: Hoffmann bromamide
      await sim.getByRole('button', { name: '6. Hoffmann' }).click()
      await expect(sim.getByTestId('workbench-equation')).toContainText('4 NaOH')
      await expectCleanSvg(simSvg, { minPx: 14 }, `Sim Hoffmann (${scheme})`)

      // State 5: Target Amine Planner mode
      await sim.getByRole('radio', { name: 'Target Amine Planner' }).click()
      await sim.getByLabel('Target amine').selectOption('aniline')
      await sim.getByRole('button', { name: /Benzamide/i }).click()
      await expect(sim.getByTestId('workbench-verdict')).toContainText('Clean synthesis of Aniline')
      await expectCleanSvg(simSvg, { minPx: 14 }, `Sim Planner Aniline (${scheme})`)
      if (scheme === 'light') {
        await sim.screenshot({ path: `test-results/screens/${TAG}-sim-planner-${scheme}.png` })
      }

      if (await page.locator('.katex-display').count()) {
        await expect(page.locator('.katex-error')).toHaveCount(0)
      }
      expect(errors).toEqual([])
    })
  })
}

test(`${TAG} mobile 390x844 has no sideways scroll`, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const errors = watchErrors(page)
  await page.goto(URL)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expectNoSidewaysScroll(page)

  const sim = page.getByTestId('amine-prep-workbench')
  await sim.scrollIntoViewIfNeeded()
  await expect(sim).toBeVisible()
  await sim.screenshot({ path: `test-results/screens/${TAG}-sim-mobile.png` })
  expect(errors).toEqual([])
})
