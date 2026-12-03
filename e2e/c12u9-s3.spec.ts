import { test, expect, type Locator } from '@playwright/test'
import { watchErrors, expectCleanSvg, expectNoSidewaysScroll, smallHtmlText } from './support/svg-audit'

const SLUG = '12-9-5-physical-properties'
const LESSON_URL = `/class-12/unit-9/${SLUG}`
const SIM = 'amine-properties-lab'
const TAG = 'c12u9-s3'

const SCROLLIES = [
  { animation: 'amine-hbond-network', steps: 4, tag: 'hbond' },
  { animation: 'amine-bp-solubility-trends', steps: 4, tag: 'trends' },
] as const

async function auditSimStage(sim: Locator, where: string) {
  const svgs = await sim.locator('svg[role="img"]').all()
  expect(svgs.length).toBeGreaterThanOrEqual(2)
  for (const svg of svgs) {
    if (!(await svg.isVisible())) continue
    await expectCleanSvg(svg, { minPx: 14 }, where)
  }
  expect(await smallHtmlText(sim, 13), `Small HTML text at ${where}`).toEqual([])
}

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`${TAG} Lesson Scrolly (${scheme})`, () => {
    test.use({ viewport: { width: 1440, height: 900 }, colorScheme: scheme, reducedMotion: 'reduce' })

    test('renders all Scrolly steps cleanly with zero console or KaTeX errors', async ({ page }) => {
      test.setTimeout(180_000)
      const errors = watchErrors(page)
      await page.goto(LESSON_URL)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

      for (const sc of SCROLLIES) {
        const scrolly = page.locator(`[data-animation="${sc.animation}"]`)
        const steps = scrolly.locator('[data-scrolly-step]')
        await expect(steps).toHaveCount(sc.steps)
        for (let k = 0; k < sc.steps; k++) {
          await steps.nth(k).scrollIntoViewIfNeeded()
          await page.waitForTimeout(700)
          const panel = scrolly.locator('svg').first()
          await expect(panel).toBeVisible()
          await panel.screenshot({
            path: `test-results/screens/${TAG}-${sc.tag}-step${k + 1}-${scheme}.png`,
          })
          await expectCleanSvg(panel, { minPx: 13 }, `${sc.animation} Step ${k + 1} (${scheme})`)
        }
      }

      if (await page.locator('.katex-display').count()) {
        await expect(page.locator('.katex-error')).toHaveCount(0)
      }
      expect(errors).toEqual([])
    })
  })

  test.describe(`${TAG} Simulation (${scheme})`, () => {
    test.use({ viewport: { width: 1440, height: 900 }, colorScheme: scheme, reducedMotion: 'reduce' })

    test('drives boiling point and water solubility states cleanly', async ({ page }) => {
      test.setTimeout(180_000)
      const errors = watchErrors(page)
      await page.goto(`/dev/sim/${SIM}`)
      const sim = page.locator(`[data-simulation="${SIM}"]`)
      await expect(sim).toBeVisible()
      const live = sim.locator('[aria-live="polite"]')

      // State 1: Default (Butan-1-amine at 298 K, liquid)
      await expect(live).toContainText('Butan-1-amine')
      await expect(live).toContainText('350.8 K')
      await expect(live).toContainText('Liquid')
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-default-${scheme}.png` })
      await auditSimStage(sim, `sim default (${scheme})`)

      // State 2: Isomeric Amines Only + 360 K (Butan-1-amine boils into vapour)
      await sim.getByRole('radiogroup', { name: 'Compound filter' }).getByRole('radio', { name: 'Isomeric Amines Only (73 u)' }).click()
      await sim.getByRole('button', { name: '360 K' }).click()
      await expect(live).toContainText('Gas (vapour) at 360 K')
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-vapour360-${scheme}.png` })
      await auditSimStage(sim, `sim vapour 360 K (${scheme})`)

      // State 3: All 5 + Butan-1-ol at 360 K (stays liquid because b.p. 390.3 K)
      await sim.getByRole('radiogroup', { name: 'Compound filter' }).getByRole('radio', { name: 'All 5 (72-74 u)' }).click()
      await sim.getByRole('radiogroup', { name: 'Table 9.2 compound' }).getByRole('radio', { name: /Butan-1-ol/ }).click()
      await expect(live).toContainText('390.3 K')
      await expect(live).toContainText('Liquid at 360 K')
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-alcohol360-${scheme}.png` })
      await auditSimStage(sim, `sim alcohol 360 K (${scheme})`)

      // State 4: Water Solubility mode -> Aniline -> Stored in air
      await sim.getByRole('radiogroup', { name: 'Lab mode' }).getByRole('radio', { name: 'Water Solubility & Polarity' }).click()
      await sim.getByRole('radiogroup', { name: 'Compound for water solubility' }).getByRole('radio', { name: /Aniline/ }).click()
      await expect(live).toContainText('colourless')
      await sim.getByRole('radiogroup', { name: 'Aniline storage condition' }).getByRole('radio', { name: /Stored in air/ }).click()
      await expect(live).toContainText('atmospheric oxidation')
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-aniline-air-${scheme}.png` })
      await auditSimStage(sim, `sim aniline air (${scheme})`)

      // State 5: Water Solubility mode -> Butan-1-ol benchmark
      await sim.getByRole('radiogroup', { name: 'Compound for water solubility' }).getByRole('radio', { name: /Butan-1-ol/ }).click()
      await expect(live).toContainText('EN(O) = 3.5')
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-sol-alcohol-${scheme}.png` })
      await auditSimStage(sim, `sim solubility alcohol (${scheme})`)

      await expect(sim.locator('.katex-error')).toHaveCount(0)
      expect(errors).toEqual([])
    })
  })
}

test(`${TAG} Mobile 390x844 has no sideways scroll and renders cleanly`, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(LESSON_URL)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expectNoSidewaysScroll(page)

  const sim = page.locator(`[data-simulation="${SIM}"]`)
  await sim.scrollIntoViewIfNeeded()
  await page.waitForTimeout(400)
  await expect(sim).toBeVisible()
  await sim.screenshot({ path: `test-results/screens/${TAG}-mobile-sim.png` })
  await expectNoSidewaysScroll(page)
})
