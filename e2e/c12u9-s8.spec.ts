import { test, expect, type Locator } from '@playwright/test'
import {
  watchErrors,
  expectCleanSvg,
  expectNoSidewaysScroll,
  smallHtmlText,
} from './support/svg-audit'

const SLUG = '12-9-9-reactions-of-diazonium-salts'
const URL_PATH = `/class-12/unit-9/${SLUG}`
const SCROLLY_DISPLACEMENT = 'diazonium-n2-displacement'
const SCROLLY_COUPLING = 'azo-coupling-and-synthesis'
const SIM_NAME = 'diazonium-reaction-workbench'

async function assertCleanSimulation(sim: Locator, where: string) {
  for (const svg of await sim.locator('svg[role="img"]').all()) {
    if (!(await svg.isVisible())) continue
    await expectCleanSvg(svg, { minPx: 14 }, where)
  }
  expect(await smallHtmlText(sim, 13), `Small HTML text at ${where}`).toEqual([])
}

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`Section 9.9-9.10 Diazonium Salts (${scheme})`, () => {
    test.use({ viewport: { width: 1440, height: 900 }, colorScheme: scheme, reducedMotion: 'reduce' })

    test('renders both Scrolly animations and Simulation cleanly across all states', async ({ page }) => {
      test.setTimeout(180_000)
      const errors = watchErrors(page)

      await page.goto(URL_PATH)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

      // 1. Scrolly 1: diazonium-n2-displacement (5 steps)
      const scrollyDisp = page.locator(`[data-animation="${SCROLLY_DISPLACEMENT}"]`)
      await expect(scrollyDisp).toBeVisible()
      const dispSteps = scrollyDisp.locator('[data-scrolly-step]')
      await expect(dispSteps).toHaveCount(5)

      for (let k = 0; k < 5; k++) {
        await dispSteps.nth(k).scrollIntoViewIfNeeded()
        await page.waitForTimeout(350)
        const visualPanel = scrollyDisp.getByTestId('scrolly-visual')
        const svg = visualPanel.locator('svg[role="img"]').first()
        await expect(svg).toBeVisible()
        await expect(svg).toHaveAttribute('data-step', String(k))
        await svg.screenshot({
          path: `test-results/screens/c12u9-s8-disp-step${k + 1}-${scheme}.png`,
        })
        await expectCleanSvg(svg, { minPx: 13 }, `Displacement Step ${k + 1} (${scheme})`)
      }

      // 2. Scrolly 2: azo-coupling-and-synthesis (4 steps)
      const scrollyCoupling = page.locator(`[data-animation="${SCROLLY_COUPLING}"]`)
      await expect(scrollyCoupling).toBeVisible()
      const couplingSteps = scrollyCoupling.locator('[data-scrolly-step]')
      await expect(couplingSteps).toHaveCount(4)

      for (let k = 0; k < 4; k++) {
        await couplingSteps.nth(k).scrollIntoViewIfNeeded()
        await page.waitForTimeout(350)
        const visualPanel = scrollyCoupling.getByTestId('scrolly-visual')
        const svg = visualPanel.locator('svg[role="img"]').first()
        await expect(svg).toBeVisible()
        await expect(svg).toHaveAttribute('data-step', String(k))
        await svg.screenshot({
          path: `test-results/screens/c12u9-s8-coupling-step${k + 1}-${scheme}.png`,
        })
        await expectCleanSvg(svg, { minPx: 13 }, `Coupling Step ${k + 1} (${scheme})`)
      }

      // 3. Simulation: diazonium-reaction-workbench
      const sim = page.locator(`[data-simulation="${SIM_NAME}"]`)
      await sim.scrollIntoViewIfNeeded()
      await expect(sim).toBeVisible()

      // Default: Sandmeyer Cu2Cl2/HCl
      await expect(sim.getByTestId('workbench-status-badge')).toContainText('Sandmeyer')
      await expect(sim.getByTestId('workbench-products')).toContainText('Chlorobenzene')
      await sim.screenshot({ path: `test-results/screens/c12u9-s8-sim-sandmeyer-${scheme}.png` })
      await assertCleanSimulation(sim, `Sandmeyer default (${scheme})`)

      // Sandmeyer CuCN/KCN (check feature strip renders cleanly without truncation)
      await sim.getByRole('button', { name: 'CuCN / KCN' }).click()
      await expect(sim.getByTestId('workbench-products')).toContainText('Benzonitrile')
      await expect(sim.getByTestId('bench-stage-svg')).not.toContainText('...')
      await assertCleanSimulation(sim, `Sandmeyer CuCN/KCN (${scheme})`)

      // Gattermann Cu / HCl
      await sim.getByRole('button', { name: 'Cu / HCl', exact: true }).click()
      await expect(sim.getByTestId('workbench-status-badge')).toContainText('Gattermann')
      await expect(sim.getByTestId('workbench-products')).toContainText('CuX')
      await assertCleanSimulation(sim, `Gattermann Cu/HCl (${scheme})`)

      // Fluoride via HBF4 + Δ, then test cold precipitate state
      await sim.getByRole('button', { name: 'HBF₄ + Δ' }).click()
      await expect(sim.getByTestId('workbench-products')).toContainText('Fluorobenzene')
      await expect(sim.getByTestId('workbench-products')).toContainText('BF₃')
      await sim.screenshot({ path: `test-results/screens/c12u9-s8-sim-fluoride-heat-${scheme}.png` })
      await assertCleanSimulation(sim, `Fluorobenzene heat (${scheme})`)

      await sim.getByRole('radiogroup', { name: 'Temperature Condition' }).getByRole('radio', { name: '273-278 K (ice-cold)' }).click()
      await expect(sim.getByTestId('workbench-products')).toContainText('fluoroborate')
      await assertCleanSimulation(sim, `Fluoroborate cold ppt (${scheme})`)

      // Hydrolysis at 283 K vs cold chloride vs insoluble fluoroborate & heated fluoroborate (HBF4)
      await sim.getByRole('button', { name: 'H₂O (warm)' }).click()
      await expect(sim.getByTestId('workbench-products')).toContainText('Phenol')
      await sim.screenshot({ path: `test-results/screens/c12u9-s8-sim-hydrolysis-283k-${scheme}.png` })
      await assertCleanSimulation(sim, `Hydrolysis 283 K (${scheme})`)

      await sim.getByRole('radiogroup', { name: 'Diazonium Substrate' }).getByRole('radio', { name: 'C₆H₅N₂⁺BF₄⁻ (ppt.)' }).click()
      await expect(sim.getByTestId('workbench-status-badge')).toContainText('No hydrolysis')
      await assertCleanSimulation(sim, `Fluoroborate water stability (${scheme})`)

      await sim.getByRole('radiogroup', { name: 'Temperature Condition' }).getByRole('radio', { name: 'Δ (strong heat)' }).click()
      await expect(sim.getByTestId('workbench-products')).toContainText('HBF₄')
      await expect(sim.getByTestId('workbench-products')).not.toContainText('HCl')
      await assertCleanSimulation(sim, `Fluoroborate thermal hydrolysis (${scheme})`)

      // Tolyl substrate + Ethanol reduction (CH3CHO oxidation)
      await sim.getByRole('radiogroup', { name: 'Diazonium Substrate' }).getByRole('radio', { name: 'p-CH₃C₆H₄N₂⁺Cl⁻ (aq.)' }).click()
      await sim.getByRole('button', { name: 'CH₃CH₂OH' }).click()
      await expect(sim.getByTestId('workbench-products')).toContainText('Toluene')
      await expect(sim.getByTestId('workbench-products')).toContainText('CH₃CHO')
      await sim.screenshot({ path: `test-results/screens/c12u9-s8-sim-tolyl-etoh-${scheme}.png` })
      await assertCleanSimulation(sim, `Tolyl ethanol reduction (${scheme})`)

      // Azo coupling with Phenol (OH-) -> Orange dye & Aniline (H+) -> Yellow dye
      await sim.getByRole('button', { name: 'Phenol (OH⁻)' }).click()
      await expect(sim.getByTestId('workbench-status-badge')).toContainText('Orange dye')
      await sim.screenshot({ path: `test-results/screens/c12u9-s8-sim-azo-orange-${scheme}.png` })
      await assertCleanSimulation(sim, `Azo orange dye (${scheme})`)

      await sim.getByRole('radiogroup', { name: 'Diazonium Substrate' }).getByRole('radio', { name: 'C₆H₅N₂⁺Cl⁻ (cold aq.)' }).click()
      await sim.getByRole('button', { name: 'Aniline (H⁺)' }).click()
      await expect(sim.getByTestId('workbench-status-badge')).toContainText('Yellow dye')
      await expect(sim.getByTestId('workbench-products')).toContainText('p-Aminoazobenzene')
      await sim.screenshot({ path: `test-results/screens/c12u9-s8-sim-azo-yellow-${scheme}.png` })
      await assertCleanSimulation(sim, `Azo yellow dye (${scheme})`)

      // Mode 2: Synthesis Planner
      await sim.getByRole('radiogroup', { name: 'Workbench Mode' }).getByRole('radio', { name: 'Synthesis Planner' }).click()
      await expect(sim.getByTestId('planner-title')).toContainText('3,5-dibromotoluene')
      await expect(sim.getByTestId('planner-stage-svg')).not.toContainText('...')

      // Step 1 wrong detour
      await sim.getByRole('button', { name: 'NaNO₂ / HCl (273-278 K)' }).click()
      await expect(sim.getByTestId('planner-feedback')).toContainText('meta-deactivating')
      await assertCleanSimulation(sim, `Planner toluidine Step 1 detour (${scheme})`)

      // Step 2 long wrong detour ("Unchanged 2,6-dibromo-4-methylaniline")
      const step2Group = sim.getByRole('group', { name: 'Step 2 reagent options' })
      await step2Group.getByRole('button', { name: 'H₃PO₂ + H₂O' }).click()
      await expect(sim.getByTestId('planner-stage-svg')).toContainText('Unchanged 2,6-dibromo-')
      await sim.screenshot({ path: `test-results/screens/c12u9-s8-sim-planner-detour-${scheme}.png` })
      await assertCleanSimulation(sim, `Planner toluidine Step 2 long detour (${scheme})`)

      // Step 2 correct intermediate ("2,6-Dibromo-4-methylbenzenediazonium Cl⁻")
      await step2Group.getByRole('button', { name: 'NaNO₂ + HCl (273-278 K)' }).click()
      await expect(sim.getByTestId('planner-stage-svg')).toContainText('methylbenzenediazonium Cl⁻')
      await assertCleanSimulation(sim, `Planner toluidine Step 2 verified (${scheme})`)

      // Autofill correct 3-step conversion (inspects Step 3 with benzenediazonium precursor in left slot)
      await sim.getByRole('button', { name: 'Autofill Correct Route' }).click()
      await expect(sim.getByTestId('planner-status-badge')).toContainText('3/3 Steps Verified')
      await expect(sim.getByTestId('planner-stage-svg')).toContainText('methylbenzenediazonium Cl⁻')
      await sim.screenshot({ path: `test-results/screens/c12u9-s8-sim-planner-toluidine-${scheme}.png` })
      await assertCleanSimulation(sim, `Planner toluidine solved (${scheme})`)

      // Challenge 2: Nitrobenzene -> Benzonitrile
      await sim.getByRole('button', { name: 'Nitrobenzene → Benzonitrile' }).click()
      await expect(sim.getByTestId('planner-stage-svg')).not.toContainText('...')
      await assertCleanSimulation(sim, `Planner benzonitrile unsolved (${scheme})`)
      await sim.getByRole('button', { name: 'Autofill Correct Route' }).click()
      await expect(sim.getByTestId('planner-status-badge')).toContainText('3/3 Steps Verified')
      await assertCleanSimulation(sim, `Planner benzonitrile solved (${scheme})`)

      // Challenge 3: Aniline -> Fluorobenzene (long detour "Uncontrolled / failed fluorination" + Steps 1-3)
      await sim.getByRole('button', { name: 'Aniline → Fluorobenzene' }).click()
      await expect(sim.getByTestId('planner-stage-svg')).not.toContainText('...')
      await sim.getByRole('button', { name: 'F₂ / FeCl₃' }).click()
      await expect(sim.getByTestId('planner-stage-svg')).toContainText('Uncontrolled / failed')
      await assertCleanSimulation(sim, `Planner fluorobenzene Step 1 long detour (${scheme})`)
      await sim.getByRole('group', { name: 'Step 2 reagent options' }).getByRole('button', { name: 'HBF₄ (fluoroboric acid)' }).click()
      await assertCleanSimulation(sim, `Planner fluorobenzene Step 2 (${scheme})`)
      await sim.getByRole('button', { name: 'Autofill Correct Route' }).click()
      await expect(sim.getByTestId('planner-status-badge')).toContainText('3/3 Steps Verified')
      await assertCleanSimulation(sim, `Planner fluorobenzene solved (${scheme})`)

      // Challenge 4: Nitrobenzene -> p-Hydroxyazobenzene (long detour "p-Aminoazobenzene (yellow dye)" + solved)
      await sim.getByRole('button', { name: 'Nitrobenzene → p-Hydroxyazobenzene' }).click()
      await expect(sim.getByTestId('planner-stage-svg')).not.toContainText('...')
      await sim.getByRole('group', { name: 'Step 3 reagent options' }).getByRole('button', { name: 'Aniline + H⁺' }).click()
      await expect(sim.getByTestId('planner-stage-svg')).toContainText('p-Aminoazobenzene')
      await assertCleanSimulation(sim, `Planner orange dye Step 3 long detour (${scheme})`)
      await sim.getByRole('button', { name: 'Autofill Correct Route' }).click()
      await expect(sim.getByTestId('planner-status-badge')).toContainText('3/3 Steps Verified')
      await sim.screenshot({ path: `test-results/screens/c12u9-s8-sim-planner-dye-${scheme}.png` })
      await assertCleanSimulation(sim, `Planner orange dye solved (${scheme})`)

      // KaTeX checks & zero errors
      await expect(page.locator('.katex-display').first()).toBeAttached()
      await expect(page.locator('.katex-error')).toHaveCount(0)
      expect(errors).toEqual([])
    })
  })
}

test('Section 9.9-9.10 renders cleanly at mobile 390x844 with zero horizontal overflow', async ({ page }) => {
  test.setTimeout(120_000)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
  const errors = watchErrors(page)

  await page.goto(URL_PATH)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expectNoSidewaysScroll(page)

  const scrollyDisp = page.locator(`[data-animation="${SCROLLY_DISPLACEMENT}"]`)
  await scrollyDisp.locator('[data-scrolly-step]').nth(1).scrollIntoViewIfNeeded()
  await page.waitForTimeout(350)
  await scrollyDisp.getByTestId('scrolly-visual').screenshot({
    path: 'test-results/screens/c12u9-s8-mobile-disp.png',
  })

  const scrollyCoupling = page.locator(`[data-animation="${SCROLLY_COUPLING}"]`)
  await scrollyCoupling.locator('[data-scrolly-step]').nth(1).scrollIntoViewIfNeeded()
  await page.waitForTimeout(350)
  await scrollyCoupling.getByTestId('scrolly-visual').screenshot({
    path: 'test-results/screens/c12u9-s8-mobile-coupling.png',
  })

  const sim = page.locator(`[data-simulation="${SIM_NAME}"]`)
  await sim.scrollIntoViewIfNeeded()
  await page.waitForTimeout(300)
  await sim.getByRole('button', { name: 'Phenol (OH⁻)' }).click()
  await sim.screenshot({ path: 'test-results/screens/c12u9-s8-mobile-sim-bench.png' })

  await sim.getByRole('radiogroup', { name: 'Workbench Mode' }).getByRole('radio', { name: 'Synthesis Planner' }).click()
  await sim.getByRole('button', { name: 'Autofill Correct Route' }).click()
  await sim.screenshot({ path: 'test-results/screens/c12u9-s8-mobile-sim-planner.png' })

  await expectNoSidewaysScroll(page)
  expect(errors).toEqual([])
})
