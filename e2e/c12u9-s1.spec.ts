import { test, expect, type Locator } from '@playwright/test'
import { watchErrors, expectCleanSvg, expectNoSidewaysScroll, smallHtmlText } from './support/svg-audit'

const SLUG = '12-9-1-structure-classification-and-nomenclature'
const SIM = 'amine-classifier-namer'
const TAG = 'c12u9-s1'

const SCROLLYS = [
  { name: 'amine-pyramidal-classification', tag: 'pyr', steps: 5 },
  { name: 'amine-nomenclature-rules', tag: 'nom', steps: 5 },
] as const

async function expectCleanSim(sim: Locator, where: string) {
  for (const svg of await sim.locator('svg[role="img"]').all()) {
    if (!(await svg.isVisible())) continue
    await expectCleanSvg(svg, { minPx: 14 }, where)
  }
  expect(await smallHtmlText(sim, 13), `HTML text < 13px at ${where}`).toEqual([])
}

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`${TAG} Scrollys (${scheme})`, () => {
    test.use({ viewport: { width: 1440, height: 900 }, colorScheme: scheme, reducedMotion: 'reduce' })

    test('every Scrolly step renders cleanly', async ({ page }) => {
      test.setTimeout(180_000)
      const errors = watchErrors(page)
      await page.goto(`/class-12/unit-9/${SLUG}`)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

      for (const sc of SCROLLYS) {
        const scrolly = page.locator(`[data-animation="${sc.name}"]`)
        const steps = scrolly.locator('[data-scrolly-step]')
        await expect(steps).toHaveCount(sc.steps)
        for (let k = 0; k < sc.steps; k++) {
          await steps.nth(k).scrollIntoViewIfNeeded()
          await page.waitForTimeout(700)
          const panel = scrolly.locator('svg').first()
          await expect(panel).toBeVisible()
          await panel.screenshot({ path: `test-results/screens/${TAG}-${sc.tag}-step${k + 1}-${scheme}.png` })
          await expectCleanSvg(panel, { minPx: 13 }, `${sc.name} Step ${k + 1} (${scheme})`)
        }
      }

      if (await page.locator('.katex-display').count()) {
        await expect(page.locator('.katex-error')).toHaveCount(0)
      }
      expect(errors).toEqual([])
    })
  })
}

const SIM_STATES: { name: string; act: (sim: Locator) => Promise<void>; says: string }[] = [
  {
    name: 'default-trimethylamine',
    act: async () => {},
    says: 'N,N-Dimethylmethanamine',
  },
  {
    name: 'propan-2-amine',
    act: async (sim) => {
      await sim.getByRole('button', { name: 'Propan-2-amine', exact: true }).click()
    },
    says: 'Propan-2-amine',
  },
  {
    name: 'hexane-1-6-diamine',
    act: async (sim) => {
      await sim.getByRole('button', { name: 'Hexane-1,6-diamine', exact: true }).click()
    },
    says: 'Hexane-1,6-diamine',
  },
  {
    name: '2-methylaniline',
    act: async (sim) => {
      await sim.getByRole('button', { name: '2-Methylaniline', exact: true }).click()
    },
    says: '2-Methylaniline',
  },
  {
    name: 'custom-aryl-mixed',
    act: async (sim) => {
      await sim.getByLabel('Bond 1 on N').selectOption('methyl')
      await sim.getByLabel('Bond 2 on N').selectOption('ethyl')
      await sim.getByLabel('Bond 3 on N').selectOption('phenyl')
    },
    says: 'N-Ethyl-N-methylbenzenamine',
  },
]

for (const scheme of ['light', 'dark'] as const) {
  test(`${TAG} Simulation (${scheme})`, async ({ page }) => {
    test.setTimeout(180_000)
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' })
    const errors = watchErrors(page)
    await page.goto(`/dev/sim/${SIM}`)
    const sim = page.locator(`[data-simulation="${SIM}"]`)
    await expect(sim).toBeVisible()

    for (const state of SIM_STATES) {
      await state.act(sim)
      await expect(sim.locator('[aria-live="polite"]')).toContainText(state.says)
      await page.waitForTimeout(300)
      await sim.screenshot({ path: `test-results/screens/${TAG}-sim-${state.name}-${scheme}.png` })
      await expectCleanSim(sim, `${state.name} (${scheme})`)
    }

    await expect(sim.locator('.katex-error')).toHaveCount(0)
    expect(errors).toEqual([])
  })
}

test(`${TAG} Mobile 390px has no horizontal overflow`, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })

  await page.goto(`/class-12/unit-9/${SLUG}`)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expectNoSidewaysScroll(page)
  await page.screenshot({ path: `test-results/screens/${TAG}-lesson-mobile.png` })

  await page.goto(`/dev/sim/${SIM}`)
  const sim = page.locator(`[data-simulation="${SIM}"]`)
  await expect(sim).toBeVisible()
  await expectNoSidewaysScroll(page)
  await sim.screenshot({ path: `test-results/screens/${TAG}-sim-mobile.png` })
})
