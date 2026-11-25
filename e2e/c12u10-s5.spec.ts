import { test, expect, type Locator } from '@playwright/test'
import {
  watchErrors,
  expectCleanSvg,
  expectNoSidewaysScroll,
  smallHtmlText,
} from './support/svg-audit'

const SECTION_URL = '/class-12/unit-10/12-10-3-enzymes'
const ANIM_SPEC = 'enzyme-specificity-and-naming'
const ANIM_MECH = 'enzyme-mechanism-and-ea'
const SIM = 'enzyme-catalysis-lab'
const TAG = 'c12u10-s5'

async function expectCleanSimulation(sim: Locator, where: string, minSvgPx = 14) {
  for (const svg of await sim.locator('svg[role="img"]').all()) {
    if (!(await svg.isVisible())) continue
    await expectCleanSvg(svg, { minPx: minSvgPx }, `Sim SVG at ${where}`)
  }
  expect(await smallHtmlText(sim, 13), `Small HTML text at ${where}`).toEqual([])
}

const SIM_STATES: { name: string; act: (sim: Locator) => Promise<void> }[] = [
  {
    name: 'default-sucrose-sucrase',
    act: async (sim) => {
      await expect(sim.getByTestId('lab-match-badge')).toContainText('Matched: Sucrase')
      await expect(sim.getByTestId('lab-fold-status')).toContainText('Native globular fold')
      await expect(sim.getByTestId('metric-ea')).toContainText('2.15 kJ mol⁻¹')
      await expect(sim.getByTestId('metric-ea')).toContainText('6.22 kJ mol⁻¹')
      await expect(sim.getByTestId('metric-ea')).toContainText('4.07 kJ mol⁻¹')
    },
  },
  {
    name: 'sucrose-sucrase-release',
    act: async (sim) => {
      await sim.getByRole('radio', { name: '3. E + P (Release)' }).click()
      await expect(sim.getByTestId('lab-explanation')).toContainText('Glucose')
      await expect(sim.getByTestId('metric-turnover')).toContainText('2 substrate cycles')
    },
  },
  {
    name: 'sucrose-maltase-mismatch',
    act: async (sim) => {
      await sim.getByRole('radio', { name: 'Maltase' }).click()
      await expect(sim.getByTestId('lab-match-badge')).toContainText('Rejected: Active-site mismatch')
      await expect(sim.getByTestId('metric-turnover')).toContainText('0% relative rate')
    },
  },
  {
    name: 'maltose-maltase-match',
    act: async (sim) => {
      await sim.getByRole('radio', { name: 'Maltose + H₂O (Disaccharide)' }).click()
      await expect(sim.getByTestId('lab-match-badge')).toContainText('Matched: Maltase')
      await expect(sim.getByTestId('lab-equation')).toContainText('2 C₆H₁₂O₆')
    },
  },
  {
    name: 'redox-oxidoreductase-match',
    act: async (sim) => {
      await sim.getByRole('radio', { name: 'Redox Pair: S₁(red) + S₂(ox)' }).click()
      await sim.getByRole('radio', { name: 'Oxidoreductase' }).click()
      await sim.getByRole('radio', { name: '2. ES (Complex)' }).click()
      await expect(sim.getByTestId('lab-match-badge')).toContainText('Matched: Oxidoreductase (reaction)')
      await expect(sim.getByTestId('lab-equation')).toContainText('S₁(ox) + S₂(red)')
      await expect(sim.getByTestId('metric-turnover')).toContainText('0 substrate cycles')
    },
  },
  {
    name: 'thermal-denaturation',
    act: async (sim) => {
      await sim.getByRole('radio', { name: 'Sucrose + H₂O (Disaccharide)' }).click()
      await sim.getByRole('radio', { name: 'Sucrase' }).click()
      await sim.getByRole('button', { name: 'Boil (355 K)' }).click()
      await expect(sim.getByTestId('lab-match-badge')).toContainText('Blocked: Denatured active site')
      await expect(sim.getByTestId('lab-fold-status')).toContainText('2°/3° lost, 1° intact')
      await expect(sim.getByTestId('metric-turnover')).toContainText('0% relative rate')
    },
  },
  {
    name: 'acid-catalyst-non-protein',
    act: async (sim) => {
      await sim.getByRole('button', { name: 'Strong acid (pH 2.0)' }).click()
      await expect(sim.getByTestId('lab-match-badge')).toContainText('Blocked: Denatured active site')
      await sim.getByRole('radio', { name: 'Acid catalyst (H⁺)' }).click()
      await expect(sim.getByTestId('lab-match-badge')).toContainText('Broad acid catalyst: H⁺')
      await expect(sim.getByTestId('lab-fold-status')).toContainText('Small H⁺ ion')
    },
  },
]

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`U10-S5 Enzymes Scrolly animations (${scheme})`, () => {
    test.use({ viewport: { width: 1440, height: 900 }, colorScheme: scheme, reducedMotion: 'reduce' })

    test('renders all steps of both Scrolly animations cleanly with zero SVG/KaTeX/console errors', async ({ page }) => {
      test.setTimeout(180_000)
      const errors = watchErrors(page)
      await page.goto(SECTION_URL)
      await expect(page.getByRole('heading', { level: 1 })).toContainText('Enzymes')

      const scrolly1 = page.locator(`[data-animation="${ANIM_SPEC}"]`)
      const steps1 = scrolly1.locator('[data-scrolly-step]')
      await expect(steps1).toHaveCount(4)
      for (let k = 0; k < 4; k++) {
        await steps1.nth(k).scrollIntoViewIfNeeded()
        await page.waitForTimeout(450)
        const svg = scrolly1.locator('svg').first()
        await expect(svg).toBeVisible()
        await expect(svg).toHaveAttribute('data-step', String(k))
        await svg.screenshot({ path: `test-results/screens/${TAG}-scrolly1-step${k + 1}-${scheme}.png` })
        await expectCleanSvg(svg, { minPx: 13 }, `Scrolly1 Step ${k + 1} (${scheme})`)
      }

      const scrolly2 = page.locator(`[data-animation="${ANIM_MECH}"]`)
      const steps2 = scrolly2.locator('[data-scrolly-step]')
      await expect(steps2).toHaveCount(4)
      for (let k = 0; k < 4; k++) {
        await steps2.nth(k).scrollIntoViewIfNeeded()
        await page.waitForTimeout(450)
        const svg = scrolly2.locator('svg').first()
        await expect(svg).toBeVisible()
        await expect(svg).toHaveAttribute('data-step', String(k))
        await svg.screenshot({ path: `test-results/screens/${TAG}-scrolly2-step${k + 1}-${scheme}.png` })
        await expectCleanSvg(svg, { minPx: 13 }, `Scrolly2 Step ${k + 1} (${scheme})`)
      }

      await expect(page.locator(`[data-simulation="${SIM}"]`)).toBeVisible()
      await expect(page.locator('.katex-error')).toHaveCount(0)
      expect(errors).toEqual([])
    })
  })

  test.describe(`U10-S5 Enzyme Catalysis Lab Simulation (${scheme})`, () => {
    test.use({ viewport: { width: 1440, height: 900 }, colorScheme: scheme, reducedMotion: 'reduce' })

    test('passes SVG and HTML audits across all key states', async ({ page }) => {
      test.setTimeout(180_000)
      const errors = watchErrors(page)
      await page.goto(`/dev/sim/${SIM}`)
      const sim = page.locator(`[data-simulation="${SIM}"]`)
      await expect(sim).toBeVisible()

      for (const state of SIM_STATES) {
        await state.act(sim)
        await page.waitForTimeout(250)
        await sim.screenshot({ path: `test-results/screens/${TAG}-sim-${state.name}-${scheme}.png` })
        await expectCleanSimulation(sim, `${state.name} (${scheme})`, 14)
      }

      await expect(sim.locator('.katex-error')).toHaveCount(0)
      expect(errors).toEqual([])
    })
  })
}

test.describe('U10-S5 mobile 390x844 layout', () => {
  test.use({ viewport: { width: 390, height: 844 }, colorScheme: 'light', reducedMotion: 'reduce' })

  test('has zero horizontal overflow across section and simulation', async ({ page }) => {
    test.setTimeout(120_000)
    const errors = watchErrors(page)
    await page.goto(SECTION_URL)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expectNoSidewaysScroll(page)

    const scrolly1 = page.locator(`[data-animation="${ANIM_SPEC}"]`)
    await scrolly1.locator('[data-scrolly-step]').nth(3).scrollIntoViewIfNeeded()
    await page.waitForTimeout(350)
    await scrolly1.locator('[data-testid="scrolly-visual"]').screenshot({
      path: `test-results/screens/${TAG}-mobile-scrolly1.png`,
    })
    await expectNoSidewaysScroll(page)

    const scrolly2 = page.locator(`[data-animation="${ANIM_MECH}"]`)
    await scrolly2.locator('[data-scrolly-step]').nth(2).scrollIntoViewIfNeeded()
    await page.waitForTimeout(350)
    await scrolly2.locator('[data-testid="scrolly-visual"]').screenshot({
      path: `test-results/screens/${TAG}-mobile-scrolly2.png`,
    })
    await expectNoSidewaysScroll(page)

    const sim = page.locator(`[data-simulation="${SIM}"]`)
    await sim.scrollIntoViewIfNeeded()
    await page.waitForTimeout(250)
    await sim.screenshot({ path: `test-results/screens/${TAG}-mobile-sim.png` })
    await expectCleanSimulation(sim, 'mobile sim', 13)
    await expectNoSidewaysScroll(page)

    expect(errors).toEqual([])
  })
})
