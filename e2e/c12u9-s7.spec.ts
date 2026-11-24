import { test, expect, type Locator } from '@playwright/test'
import {
  watchErrors,
  expectCleanSvg,
  expectNoSidewaysScroll,
  smallHtmlText,
} from './support/svg-audit'

const SECTION_URL = '/class-12/unit-9/12-9-7-diazonium-salts-and-stability'
const RESONANCE_ANIM = 'diazonium-resonance-stability'
const PATHWAY_ANIM = 'diazotisation-pathway'
const SIM = 'diazonium-prep-and-stability-lab'

async function expectCleanSimulation(sim: Locator, where: string) {
  for (const svg of await sim.locator('svg[role="img"]').all()) {
    if (!(await svg.isVisible())) continue
    await expectCleanSvg(svg, { minPx: 14 }, where)
  }
  expect(await smallHtmlText(sim, 13), `HTML text <13px at ${where}`).toEqual([])
}

const SIM_STATES: { name: string; act: (sim: Locator) => Promise<void> }[] = [
  {
    name: 'default-cold-cl',
    act: async (sim) => {
      await expect(sim.getByTestId('lab-status')).toContainText('Stable cold aqueous')
      await expect(sim.getByTestId('lab-resonance')).toContainText('4 contributors')
      await expect(sim.getByTestId('lab-equation')).toContainText('C₆H₅N₂⁺Cl⁻')
    },
  },
  {
    name: 'zero-hcl',
    act: async (sim) => {
      await sim.getByRole('radio', { name: '0 equiv HCl' }).click()
      await expect(sim.getByTestId('lab-status')).toContainText('No HNO₂ formed')
      await expect(sim.getByTestId('lab-resonance')).toContainText('0 ring delocalisation')
    },
  },
  {
    name: 'one-hcl',
    act: async (sim) => {
      await sim.getByRole('radio', { name: '1 equiv HCl' }).click()
      await expect(sim.getByTestId('lab-status')).toContainText('Incomplete')
      await expect(sim.getByTestId('lab-equation')).toContainText('HNO₂ + NaCl')
    },
  },
  {
    name: 'ethanamine-collapse',
    act: async (sim) => {
      await sim.getByRole('radio', { name: '2 equiv HCl' }).click()
      await sim.getByRole('radio', { name: /Ethanamine/ }).click()
      await expect(sim.getByTestId('lab-status')).toContainText('Immediate collapse')
      await expect(sim.getByTestId('lab-resonance')).toContainText('0 ring delocalisation')
      await expect(sim.getByTestId('lab-equation')).toContainText('C₂H₅OH + N₂↑')
    },
  },
  {
    name: 'aniline-warm-hydrolysis',
    act: async (sim) => {
      await sim.getByRole('radio', { name: /Aniline/ }).click()
      await sim.getByRole('button', { name: '298 K room temp' }).click()
      await expect(sim.getByTestId('lab-status')).toContainText('Reacts with water on warming')
      await expect(sim.getByTestId('lab-equation')).toContainText('C₆H₅OH + N₂↑')
    },
  },
  {
    name: 'aniline-dry-hazard',
    act: async (sim) => {
      await sim.getByRole('radio', { name: 'Cl⁻ dried solid' }).click()
      await expect(sim.getByTestId('lab-status')).toContainText('Dry solid decomposes easily')
      await expect(sim.getByTestId('lab-solubility')).toContainText('decomposes easily when dried')
    },
  },
  {
    name: 'aniline-bf4-room-temp',
    act: async (sim) => {
      await sim.getByRole('radio', { name: /BF₄⁻/ }).click()
      await expect(sim.getByTestId('lab-status')).toContainText('stable at room temperature')
      await expect(sim.getByTestId('lab-solubility')).toContainText('Water insoluble')
      await expect(sim.getByTestId('lab-equation')).toContainText('C₆H₅N₂⁺BF₄⁻')
    },
  },
  {
    name: 'aniline-frozen-slush',
    act: async (sim) => {
      await sim.getByRole('radio', { name: 'Cl⁻ in aqueous solution' }).click()
      await sim.getByLabel('Bath temperature').fill('270')
      await expect(sim.getByTestId('lab-status')).toContainText('Below 273 K')
    },
  },
]

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`U9-S7 Diazonium Scrolly animations (${scheme})`, () => {
    test.use({ viewport: { width: 1440, height: 900 }, colorScheme: scheme, reducedMotion: 'reduce' })

    test('renders all steps of both Scrolly animations cleanly with >=13px SVG text', async ({ page }) => {
      test.setTimeout(180_000)
      const errors = watchErrors(page)
      await page.goto(SECTION_URL)
      await expect(page.getByRole('heading', { level: 1 })).toContainText('Diazonium Salts')

      const scrolly1 = page.locator(`[data-animation="${RESONANCE_ANIM}"]`)
      const steps1 = scrolly1.locator('[data-scrolly-step]')
      await expect(steps1).toHaveCount(5)
      for (let k = 0; k < 5; k++) {
        await steps1.nth(k).scrollIntoViewIfNeeded()
        await page.waitForTimeout(450)
        const svg = scrolly1.locator('svg').first()
        await expect(svg).toBeVisible()
        await expect(svg).toHaveAttribute('data-step', String(k))
        await svg.screenshot({ path: `test-results/screens/c12u9-s7-res-step${k + 1}-${scheme}.png` })
        await expectCleanSvg(svg, { minPx: 13 }, `Resonance Step ${k + 1} (${scheme})`)
      }

      const scrolly2 = page.locator(`[data-animation="${PATHWAY_ANIM}"]`)
      const steps2 = scrolly2.locator('[data-scrolly-step]')
      await expect(steps2).toHaveCount(4)
      for (let k = 0; k < 4; k++) {
        await steps2.nth(k).scrollIntoViewIfNeeded()
        await page.waitForTimeout(450)
        const svg = scrolly2.locator('svg').first()
        await expect(svg).toBeVisible()
        await expect(svg).toHaveAttribute('data-step', String(k))
        await svg.screenshot({ path: `test-results/screens/c12u9-s7-path-step${k + 1}-${scheme}.png` })
        await expectCleanSvg(svg, { minPx: 13 }, `Pathway Step ${k + 1} (${scheme})`)
      }

      await expect(page.locator(`[data-simulation="${SIM}"]`)).toBeVisible()
      await expect(page.locator('.katex-error')).toHaveCount(0)
      expect(errors).toEqual([])
    })
  })

  test.describe(`U9-S7 Diazonium Simulation (${scheme})`, () => {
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
        await sim.screenshot({ path: `test-results/screens/c12u9-s7-sim-${state.name}-${scheme}.png` })
        await expectCleanSimulation(sim, `${state.name} (${scheme})`)
      }

      await expect(sim.locator('.katex-error')).toHaveCount(0)
      expect(errors).toEqual([])
    })
  })
}

test.describe('U9-S7 mobile 390x844 layout', () => {
  test.use({ viewport: { width: 390, height: 844 }, colorScheme: 'light', reducedMotion: 'reduce' })

  test('has zero horizontal overflow across section and simulation', async ({ page }) => {
    test.setTimeout(120_000)
    const errors = watchErrors(page)
    await page.goto(SECTION_URL)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expectNoSidewaysScroll(page)

    const scrolly1 = page.locator(`[data-animation="${RESONANCE_ANIM}"]`)
    await scrolly1.locator('[data-scrolly-step]').nth(4).scrollIntoViewIfNeeded()
    await page.waitForTimeout(350)
    await scrolly1.locator('[data-testid="scrolly-visual"]').screenshot({
      path: 'test-results/screens/c12u9-s7-mobile-res.png',
    })
    await expectNoSidewaysScroll(page)

    const scrolly2 = page.locator(`[data-animation="${PATHWAY_ANIM}"]`)
    await scrolly2.locator('[data-scrolly-step]').nth(3).scrollIntoViewIfNeeded()
    await page.waitForTimeout(350)
    await scrolly2.locator('[data-testid="scrolly-visual"]').screenshot({
      path: 'test-results/screens/c12u9-s7-mobile-path.png',
    })
    await expectNoSidewaysScroll(page)

    const sim = page.locator(`[data-simulation="${SIM}"]`)
    await sim.scrollIntoViewIfNeeded()
    await page.waitForTimeout(250)
    await sim.screenshot({ path: 'test-results/screens/c12u9-s7-mobile-sim.png' })
    for (const svg of await sim.locator('svg[role="img"]').all()) {
      if (!(await svg.isVisible())) continue
      await expectCleanSvg(svg, { minPx: 13 }, 'mobile sim')
    }
    await expectNoSidewaysScroll(page)

    expect(errors).toEqual([])
  })
})
