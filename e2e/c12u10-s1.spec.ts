import { test, expect, type Locator } from '@playwright/test'
import { watchErrors, expectCleanSvg, expectNoSidewaysScroll, smallHtmlText } from './support/svg-audit'

const SLUG = '12-10-1-carbohydrates-and-glucose'
const SIM = 'monosaccharide-structure-ring-lab'
const TAG = 'c12u10-s1'

const SCROLLYS = [
  { name: 'carbohydrate-classification-matrix', tag: 'class', steps: 4 },
  { name: 'glucose-structure-and-dl', tag: 'glc', steps: 5 },
  { name: 'cyclic-pyranose-and-furanose', tag: 'cyc', steps: 5 },
] as const

async function expectCleanSim(sim: Locator, where: string) {
  for (const svg of await sim.locator('svg[role="img"]').all()) {
    if (!(await svg.isVisible())) continue
    await expectCleanSvg(svg, { minPx: 14 }, where)
  }
  expect(await smallHtmlText(sim, 13), `HTML text < 13px at ${where}`).toEqual([])
}

const radio = (sim: Locator, group: string, name: string) =>
  sim.getByRole('radiogroup', { name: group }).getByRole('radio', { name })

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`${TAG} Scrollys (${scheme})`, () => {
    test.use({ viewport: { width: 1440, height: 900 }, colorScheme: scheme, reducedMotion: 'reduce' })

    test('all Scrolly steps render cleanly with zero overlaps or clipping', async ({ page }) => {
      test.setTimeout(180_000)
      const errors = watchErrors(page)
      await page.goto(`/class-12/unit-10/${SLUG}`)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

      for (const sc of SCROLLYS) {
        const scrolly = page.locator(`[data-animation="${sc.name}"]`)
        const steps = scrolly.locator('[data-scrolly-step]')
        await expect(steps).toHaveCount(sc.steps)
        for (let k = 0; k < sc.steps; k++) {
          await steps.nth(k).scrollIntoViewIfNeeded()
          await page.waitForTimeout(500)
          const panel = scrolly.locator('svg[role="img"]').first()
          await expect(panel).toBeVisible()
          await panel.screenshot({
            path: `test-results/screens/${TAG}-${sc.tag}-step${k + 1}-${scheme}.png`,
          })
          await expectCleanSvg(panel, { minPx: 13 }, `${sc.name} Step ${k + 1} (${scheme})`)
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

    test('key cyclic and reagent states pass SVG & HTML audits', async ({ page }) => {
      test.setTimeout(180_000)
      const errors = watchErrors(page)
      await page.goto(`/dev/sim/${SIM}`)
      const sim = page.locator(`[data-simulation="${SIM}"]`)
      await expect(sim).toBeVisible()

      // State 1: Default alpha-D-(+)-Glucopyranose
      await expect(sim.getByTestId('readout-name')).toContainText('α-D-(+)-Glucopyranose')
      await expect(sim.getByTestId('readout-melting')).toContainText('419 K')
      await page.waitForTimeout(250)
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-alpha-glc-${scheme}.png` })
      await expectCleanSim(sim, `alpha-glc (${scheme})`)

      // State 2: Open-Chain Fischer Glucose
      await radio(sim, 'Form Selector', 'Open-Chain Fischer').click()
      await expect(sim.getByTestId('readout-name')).toContainText('Open-chain Structure I')
      await page.waitForTimeout(250)
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-open-glc-${scheme}.png` })
      await expectCleanSim(sim, `open-glc (${scheme})`)

      // State 3: Equilibrium & Crystallisation at 371 K (beta 423 K)
      await radio(sim, 'Form Selector', 'Equilibrium & Crystallisation').click()
      await radio(sim, 'Crystallisation Temperature', '371 K (hot sat. aq.)').click()
      await expect(sim.getByTestId('readout-melting')).toContainText('423 K')
      await page.waitForTimeout(250)
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-eq-371k-${scheme}.png` })
      await expectCleanSim(sim, `eq-371k (${scheme})`)

      // State 4: Fructose beta-D-(-)-Fructofuranose & Equilibrium
      await radio(sim, 'Sugar Selector', 'D-(−)-Fructose (Ketohexose)').click()
      await radio(sim, 'Form Selector', 'β-Anomer (Cyclic)').click()
      await expect(sim.getByTestId('readout-name')).toContainText('β-D-(−)-Fructofuranose')
      await expect(sim.getByTestId('readout-ring')).toContainText('Furan')
      await page.waitForTimeout(250)
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-beta-fru-${scheme}.png` })
      await expectCleanSim(sim, `beta-fru (${scheme})`)

      await radio(sim, 'Form Selector', 'Equilibrium & Crystallisation').click()
      await expect(sim.getByTestId('readout-name')).toContainText('Fructofuranose')
      await page.waitForTimeout(250)
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-eq-fru-${scheme}.png` })
      await expectCleanSim(sim, `eq-fru (${scheme})`)

      // State 5: D/L-Glyceraldehyde Reference
      await radio(sim, 'Sugar Selector', 'D/L-Glyceraldehyde Reference').click()
      await expect(sim.getByTestId('readout-name')).toContainText('Glyceraldehyde')
      await page.waitForTimeout(250)
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-glyceraldehyde-${scheme}.png` })
      await expectCleanSim(sim, `glyceraldehyde (${scheme})`)

      // State 6: Reagent Mode — Glucose + HI, Delta -> n-Hexane
      await radio(sim, 'Lab Mode', 'Structure Proof Reagents').click()
      await radio(sim, 'Reagent Selector', 'HI, Δ (prolonged heating)').click()
      await expect(sim.getByTestId('lab-status')).toContainText('Unbranched Chain Proven')
      await page.waitForTimeout(250)
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-reagent-hi-${scheme}.png` })
      await expectCleanSim(sim, `reagent-hi (${scheme})`)

      // State 7: Reagent Mode — Glucose Pentaacetate + NH2OH -> No Reaction; + HI -> Harsh Acid Hydrolysis
      await radio(sim, 'Substrate', 'Glucose Pentaacetate').click()
      await radio(sim, 'Reagent Selector', 'NH₂OH (hydroxylamine)').click()
      await expect(sim.getByTestId('lab-status')).toContainText('No Free –CHO')
      await page.waitForTimeout(250)
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-penta-nh2oh-${scheme}.png` })
      await expectCleanSim(sim, `penta-nh2oh (${scheme})`)

      await radio(sim, 'Reagent Selector', 'HI, Δ (prolonged heating)').click()
      await expect(sim.getByTestId('lab-status')).toContainText('Ester Hydrolysis')
      await page.waitForTimeout(250)
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-penta-hi-${scheme}.png` })
      await expectCleanSim(sim, `penta-hi (${scheme})`)

      // State 8: Reagent Mode — Glucose + Br2 water -> Gluconic acid
      await radio(sim, 'Substrate', 'D-(+)-Glucose').click()
      await radio(sim, 'Reagent Selector', 'Br₂ water (mild oxidation)').click()
      await expect(sim.getByTestId('lab-status')).toContainText('Gluconic Acid')
      await page.waitForTimeout(250)
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-reagent-br2-${scheme}.png` })
      await expectCleanSim(sim, `reagent-br2 (${scheme})`)

      // State 9: Reagent Mode — Glucose + Acetic anhydride -> Glucose pentaacetate
      await radio(sim, 'Reagent Selector', '(CH₃CO)₂O (acetic anhydride)').click()
      await expect(sim.getByTestId('lab-status')).toContainText('Pentaacetate')
      await page.waitForTimeout(250)
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-reagent-ac2o-${scheme}.png` })
      await expectCleanSim(sim, `reagent-ac2o (${scheme})`)

      // State 10: Reagent Mode — Glucose + Tollens' / Fehling's -> Positive Reducing Sugar
      await radio(sim, 'Reagent Selector', "Tollens' / Fehling's reagent").click()
      await expect(sim.getByTestId('lab-status')).toContainText('Reducing Sugar')
      await page.waitForTimeout(250)
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-tollens-${scheme}.png` })
      await expectCleanSim(sim, `tollens (${scheme})`)

      await expect(sim.locator('.katex-error')).toHaveCount(0)
      expect(errors).toEqual([])
    })
  })
}

test(`${TAG} Mobile 390x844 has zero horizontal overflow (lesson + sim)`, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })

  await page.goto(`/class-12/unit-10/${SLUG}`)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expectNoSidewaysScroll(page)
  await page.screenshot({ path: `test-results/screens/${TAG}-mobile-lesson.png` })

  await page.goto(`/dev/sim/${SIM}`)
  const sim = page.locator(`[data-simulation="${SIM}"]`)
  await expect(sim).toBeVisible()
  await expectNoSidewaysScroll(page)
  await sim.screenshot({ path: `test-results/screens/${TAG}-mobile-sim.png` })
})
