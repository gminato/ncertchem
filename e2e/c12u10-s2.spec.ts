import { test, expect, type Locator } from '@playwright/test'
import { watchErrors, expectCleanSvg, expectNoSidewaysScroll, smallHtmlText } from './support/svg-audit'

const SLUG = '12-10-1-2-fructose-disaccharides-and-polysaccharides'
const SIM = 'carbohydrate-linkage-lab'
const TAG = 'c12u10-s2'

const SCROLLYS = [
  { name: 'fructose-furanose-cyclisation', tag: 'fru', steps: 4 },
  { name: 'disaccharide-glycosidic-linkages', tag: 'dis', steps: 4 },
  { name: 'polysaccharide-architecture', tag: 'poly', steps: 4 },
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
      await page.goto(`/class-12/unit-10/${SLUG}`)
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
    name: 'mode1-fructose-haworth-beta',
    act: async () => {},
    says: 'β-D-(−)-Fructofuranose',
  },
  {
    name: 'mode1-fructose-open-compare-glc',
    act: async (sim) => {
      await sim.getByRole('radio', { name: 'Open-chain Fischer' }).click()
      await sim.getByRole('switch', { name: /Compare with Glucopyranose/i }).click()
    },
    says: 'Pyran (5 C + 1 O',
  },
  {
    name: 'mode1-fructose-cyclic-fischer-alpha',
    act: async (sim) => {
      await sim.getByRole('switch', { name: /Compare with Glucopyranose/i }).click()
      await sim.getByRole('radio', { name: 'Cyclic Fischer' }).click()
      await sim.getByRole('radio', { name: 'α-D-(−)-Fructofuranose' }).click()
    },
    says: 'α-D-(−)-Fructofuranose',
  },
  {
    name: 'mode2-sucrose-intact',
    act: async (sim) => {
      await sim.getByRole('radio', { name: '2. Disaccharides & Invert Sugar' }).click()
    },
    says: 'Non-reducing sugar',
  },
  {
    name: 'mode2-sucrose-invert-sugar',
    act: async (sim) => {
      const slider = sim.getByRole('slider', { name: /Hydrolysis Progress/i })
      await slider.fill('100')
    },
    says: 'invert sugar',
  },
  {
    name: 'mode2-maltose',
    act: async (sim) => {
      await sim.getByRole('radio', { name: 'Maltose' }).click()
    },
    says: 'Maltose. Reducing sugar',
  },
  {
    name: 'mode2-lactose',
    act: async (sim) => {
      await sim.getByRole('radio', { name: 'Lactose' }).click()
    },
    says: 'Lactose. Reducing sugar',
  },
  {
    name: 'mode3-amylose',
    act: async (sim) => {
      await sim.getByRole('radio', { name: '3. Polysaccharide Builder' }).click()
    },
    says: 'Amylose',
  },
  {
    name: 'mode3-amylopectin',
    act: async (sim) => {
      await sim.getByRole('button', { name: 'Amylopectin', exact: true }).click()
    },
    says: 'Amylopectin',
  },
  {
    name: 'mode3-glycogen',
    act: async (sim) => {
      await sim.getByRole('button', { name: 'Glycogen', exact: true }).click()
    },
    says: 'Glycogen',
  },
  {
    name: 'mode3-cellulose',
    act: async (sim) => {
      await sim.getByRole('button', { name: 'Cellulose', exact: true }).click()
    },
    says: 'Cellulose',
  },
  {
    name: 'mode3-synthetic-beta-branched',
    act: async (sim) => {
      await sim.getByRole('radio', { name: 'Moderate C1-C6' }).click()
    },
    says: 'Synthetic β-Branched Contrast',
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
      await page.waitForTimeout(250)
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

  await page.goto(`/class-12/unit-10/${SLUG}`)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expectNoSidewaysScroll(page)
  await page.screenshot({ path: `test-results/screens/${TAG}-lesson-mobile.png` })

  await page.goto(`/dev/sim/${SIM}`)
  const sim = page.locator(`[data-simulation="${SIM}"]`)
  await expect(sim).toBeVisible()
  await expectNoSidewaysScroll(page)
  await sim.screenshot({ path: `test-results/screens/${TAG}-sim-mobile.png` })
})
