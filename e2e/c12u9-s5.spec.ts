import { test, expect, type Locator } from '@playwright/test'
import { watchErrors, expectCleanSvg, expectNoSidewaysScroll, smallHtmlText } from './support/svg-audit'

const SLUG = '12-9-6-2-reactions-of-amines'
const SIM = 'amine-reaction-workbench'
const TAG = 'c12u9-s5'

const SCROLLIES = [
  { name: 'amine-alkylation-acylation', steps: 4, tag: 's1' },
  { name: 'amine-diagnostic-tests', steps: 5, tag: 's2' },
] as const

async function expectCleanSim(sim: Locator, where: string) {
  for (const svg of await sim.locator('svg[role="img"]').all()) {
    if (!(await svg.isVisible())) continue
    await expectCleanSvg(svg, { minPx: 14 }, where)
  }
  expect(await smallHtmlText(sim, 13), `HTML text under 13px at ${where}`).toEqual([])
}

const radio = (sim: Locator, group: string, name: string) =>
  sim.getByRole('radiogroup', { name: group }).getByRole('radio', { name })

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`${TAG} Scrolly Animations (${scheme})`, () => {
    test.use({ viewport: { width: 1440, height: 900 }, colorScheme: scheme, reducedMotion: 'reduce' })

    test('all Scrolly steps render cleanly with zero overlaps or clipping', async ({ page }) => {
      test.setTimeout(180_000)
      const errors = watchErrors(page)
      await page.goto(`/class-12/unit-9/${SLUG}`)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

      for (const spec of SCROLLIES) {
        const scrolly = page.locator(`[data-animation="${spec.name}"]`)
        const steps = scrolly.locator('[data-scrolly-step]')
        await expect(steps).toHaveCount(spec.steps)
        for (let k = 0; k < spec.steps; k++) {
          await steps.nth(k).scrollIntoViewIfNeeded()
          await page.waitForTimeout(500)
          const panel = scrolly.locator('svg[role="img"]').first()
          await expect(panel).toBeVisible()
          await panel.screenshot({
            path: `test-results/screens/${TAG}-${spec.tag}-step${k + 1}-${scheme}.png`,
          })
          await expectCleanSvg(panel, { minPx: 13 }, `${spec.name} Step ${k + 1} (${scheme})`)
        }
      }

      if (await page.locator('.katex-display').count()) {
        await expect(page.locator('.katex-error')).toHaveCount(0)
      }
      expect(errors).toEqual([])
    })
  })

  test.describe(`${TAG} Simulation Workbench (${scheme})`, () => {
    test.use({ viewport: { width: 1440, height: 900 }, colorScheme: scheme, reducedMotion: 'reduce' })

    test('interactive workbench states pass SVG & HTML audits', async ({ page }) => {
      test.setTimeout(180_000)
      const errors = watchErrors(page)
      await page.goto(`/dev/sim/${SIM}`)
      const sim = page.locator(`[data-simulation="${SIM}"]`)
      await expect(sim).toBeVisible()

      // State 1: Default (Ethanamine + Hinsberg, KOH off -> flip KOH on)
      await expect(sim.getByTestId('workbench-live')).toContainText('N-Ethylbenzenesulphonamide')
      await sim.getByRole('switch', { name: /Add Aqueous Alkali/i }).click()
      await expect(sim.getByTestId('workbench-status')).toContainText('Soluble in Aqueous Alkali')
      await page.waitForTimeout(300)
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-hinsberg-1deg-${scheme}.png` })
      await expectCleanSim(sim, `hinsberg-1deg (${scheme})`)

      // State 2: Aniline + Nitrous Acid at 273-278 K (Ice bath)
      await radio(sim, 'Substrate Amine', 'C₆H₅NH₂ (1° Ar)').click()
      await radio(sim, 'Reagent System', 'Nitrous Acid (NaNO₂ + HCl)').click()
      await expect(sim.getByTestId('workbench-status')).toContainText('Stable Diazonium Salt')
      await page.waitForTimeout(300)
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-nitrous-aniline-${scheme}.png` })
      await expectCleanSim(sim, `nitrous-aniline (${scheme})`)

      // State 3: Ethanamine + Carbylamine (positive foul odour)
      await radio(sim, 'Substrate Amine', 'C₂H₅NH₂ (1°)').click()
      await radio(sim, 'Reagent System', 'Carbylamine Test (CHCl₃ + 3 KOH)').click()
      await expect(sim.getByTestId('workbench-status')).toContainText('Positive 1° Amine Test')
      await page.waitForTimeout(300)
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-carbylamine-${scheme}.png` })
      await expectCleanSim(sim, `carbylamine (${scheme})`)

      // State 4: Tertiary amine + Acylation (No Acylation)
      await radio(sim, 'Substrate Amine', '(C₂H₅)₃N (3°)').click()
      await radio(sim, 'Reagent System', 'Acylation (CH₃COCl / (CH₃CO)₂O)').click()
      await expect(sim.getByTestId('workbench-status')).toContainText('No Acylation')
      await page.waitForTimeout(300)
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-3deg-no-acyl-${scheme}.png` })
      await expectCleanSim(sim, `3deg-no-acyl (${scheme})`)

      // State 5: Aniline + Hinsberg + KOH (addAlkali remains ON from State 1; soluble salt C6H5SO2N-(Ph) K+)
      await radio(sim, 'Substrate Amine', 'C₆H₅NH₂ (1° Ar)').click()
      await radio(sim, 'Reagent System', 'Hinsberg Test (C₆H₅SO₂Cl)').click()
      await expect(sim.getByRole('switch', { name: /Add Aqueous Alkali/i })).toBeChecked()
      await expect(sim.getByTestId('workbench-status')).toContainText('Soluble in Aqueous Alkali')
      await page.waitForTimeout(300)
      await expectCleanSim(sim, `hinsberg-aniline-${scheme}`)

      expect(errors).toEqual([])
    })
  })
}

test(`${TAG} Mobile 390x844 has zero horizontal overflow (lesson + sim)`, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(`/class-12/unit-9/${SLUG}`)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expectNoSidewaysScroll(page)
  await page.screenshot({ path: `test-results/screens/${TAG}-mobile-lesson.png` })

  await page.goto(`/dev/sim/${SIM}`)
  const sim = page.locator(`[data-simulation="${SIM}"]`)
  await expect(sim).toBeVisible()
  await expectNoSidewaysScroll(page)
  await sim.screenshot({ path: `test-results/screens/${TAG}-mobile-sim.png` })
})
