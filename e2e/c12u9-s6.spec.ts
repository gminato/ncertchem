import fs from 'node:fs'
import path from 'node:path'
import { test, expect, type Page } from '@playwright/test'
import {
  expectCleanSvg,
  expectNoSidewaysScroll,
  smallHtmlText,
  watchErrors,
} from './support/svg-audit'

const URL_PATH = '/class-12/unit-9/12-9-6-7-electrophilic-substitution'
const SCREEN_DIR = path.join('test-results', 'screens', 'c12u9-s6')

async function waitForScrolly(page: Page, animation: string) {
  await page.waitForLoadState('load')
  await page.evaluate(() => document.fonts.ready)
  const root = page.locator(`[data-animation="${animation}"]`)
  await expect(root.locator('[data-scrolly-step][data-active="true"]')).toHaveCount(1)
  return root
}

async function gotoStep(page: Page, animation: string, index: number) {
  await page
    .locator(`[data-animation="${animation}"] [data-scrolly-step]`)
    .nth(index)
    .evaluate((el) => {
      el.scrollIntoView({ block: 'center', behavior: 'instant' })
    })
  await expect(
    page.locator(`[data-animation="${animation}"] [data-scrolly-step]`).nth(index),
  ).toHaveAttribute('data-active', 'true')
}

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`Class 12 Unit 9 Section 9.6.7 (${scheme})`, () => {
    test.use({ colorScheme: scheme, viewport: { width: 1440, height: 900 } })

    test(`audits all Scrolly steps and Aniline EAS Lab states (${scheme})`, async ({ page }) => {
      test.setTimeout(120_000)
      fs.mkdirSync(SCREEN_DIR, { recursive: true })
      const errors = watchErrors(page)

      await page.goto(URL_PATH)
      await expect(page.getByRole('heading', { level: 1 })).toContainText(
        'Electrophilic Substitution of Aniline',
      )

      // Scrolly 1: aniline-bromination-protection (5 steps)
      await waitForScrolly(page, 'aniline-bromination-protection')
      const scrolly1 = page.locator('[data-animation="aniline-bromination-protection"]')
      await expect(scrolly1.locator('[data-scrolly-step]')).toHaveCount(5)
      for (let i = 0; i < 5; i++) {
        await gotoStep(page, 'aniline-bromination-protection', i)
        await page.waitForTimeout(350)
        const visual = scrolly1.locator('[data-testid="scrolly-visual"]')
        const svg = visual.locator('svg[role="img"]')
        await expectCleanSvg(svg, { minPx: 13 }, `bromination step ${i + 1} (${scheme})`)
        if (scheme === 'light' || i === 0 || i === 2) {
          await visual.screenshot({
            path: path.join(SCREEN_DIR, `scrolly1-step${i + 1}-${scheme}.png`),
          })
        }
      }

      // Scrolly 2: aniline-acid-lewis-traps (5 steps)
      await waitForScrolly(page, 'aniline-acid-lewis-traps')
      const scrolly2 = page.locator('[data-animation="aniline-acid-lewis-traps"]')
      await expect(scrolly2.locator('[data-scrolly-step]')).toHaveCount(5)
      for (let i = 0; i < 5; i++) {
        await gotoStep(page, 'aniline-acid-lewis-traps', i)
        await page.waitForTimeout(350)
        const visual = scrolly2.locator('[data-testid="scrolly-visual"]')
        const svg = visual.locator('svg[role="img"]')
        await expectCleanSvg(svg, { minPx: 13 }, `acid-lewis step ${i + 1} (${scheme})`)
        if (scheme === 'light' || i === 1 || i === 4) {
          await visual.screenshot({
            path: path.join(SCREEN_DIR, `scrolly2-step${i + 1}-${scheme}.png`),
          })
        }
      }

      // Flagship Simulation: aniline-eas-lab
      const sim = page.locator('[data-simulation="aniline-eas-lab"]')
      await sim.scrollIntoViewIfNeeded()
      await page.waitForTimeout(250)

      const auditSimSvgs = async (label: string) => {
        const svgs = sim.locator('svg[role="img"]')
        const count = await svgs.count()
        expect(count, `Expected at least 1 SVG in ${label}`).toBeGreaterThanOrEqual(1)
        for (let k = 0; k < count; k++) {
          await expectCleanSvg(svgs.nth(k), { minPx: 14 }, `${label} svg[${k}] (${scheme})`)
        }
        const smallHtml = await smallHtmlText(sim, 13)
        expect.soft(smallHtml, `Small HTML text in ${label} (${scheme})`).toEqual([])
      }

      // State 1: Direct Bromination (default)
      await auditSimSvgs('sim-bromination-direct')
      await sim.screenshot({
        path: path.join(SCREEN_DIR, `sim-bromination-direct-${scheme}.png`),
      })

      // State 2: Protected Bromination + Electronic State
      await sim.locator('[data-route="protected"]').click()
      await sim.getByRole('button', { name: '2. Brominate' }).click()
      await sim.getByRole('switch', { name: 'Show Electronic State' }).click()
      await page.waitForTimeout(200)
      await auditSimSvgs('sim-bromination-protected-electronic')
      if (scheme === 'light') {
        await sim.screenshot({
          path: path.join(SCREEN_DIR, `sim-bromination-protected-${scheme}.png`),
        })
      }

      // State 3: Direct Nitration (51/47/2 chart)
      await sim.getByRole('switch', { name: 'Show Electronic State' }).click()
      await sim.locator('[data-reaction="nitration"]').click()
      await sim.locator('[data-route="direct"]').click()
      await page.waitForTimeout(200)
      await auditSimSvgs('sim-nitration-direct')
      await sim.screenshot({
        path: path.join(SCREEN_DIR, `sim-nitration-direct-${scheme}.png`),
      })

      // State 3b: Protected Nitration (step 2: p-nitroacetanilide)
      await sim.locator('[data-route="protected"]').click()
      await sim.getByRole('button', { name: '2. Nitrate' }).click()
      await page.waitForTimeout(200)
      await auditSimSvgs('sim-nitration-protected')
      if (scheme === 'light') {
        await sim.screenshot({
          path: path.join(SCREEN_DIR, `sim-nitration-protected-${scheme}.png`),
        })
      }

      // State 4: Sulphonation (all 3 steps including anilinium hydrogensulphate & zwitterion)
      await sim.locator('[data-reaction="sulphonation"]').click()
      await page.waitForTimeout(200)
      await auditSimSvgs('sim-sulphonation-salt')
      if (scheme === 'light') {
        await sim.screenshot({
          path: path.join(SCREEN_DIR, `sim-sulphonation-salt-${scheme}.png`),
        })
      }
      await sim.getByRole('button', { name: '2. Heat' }).click()
      await page.waitForTimeout(200)
      await auditSimSvgs('sim-sulphonation-heat')
      if (scheme === 'light') {
        await sim.screenshot({
          path: path.join(SCREEN_DIR, `sim-sulphonation-heat-${scheme}.png`),
        })
      }
      await sim.getByRole('button', { name: '3. Zwitterion' }).click()
      await page.waitForTimeout(200)
      await auditSimSvgs('sim-sulphonation-zwitterion')
      if (scheme === 'light') {
        await sim.screenshot({
          path: path.join(SCREEN_DIR, `sim-sulphonation-zwitterion-${scheme}.png`),
        })
      }

      // State 5: Friedel-Crafts blocked + Electronic State
      await sim.locator('[data-reaction="friedel-crafts"]').click()
      await sim.getByRole('switch', { name: 'Show Electronic State' }).click()
      await page.waitForTimeout(200)
      await auditSimSvgs('sim-friedel-crafts-blocked')
      await sim.screenshot({
        path: path.join(SCREEN_DIR, `sim-friedel-crafts-${scheme}.png`),
      })

      await expectNoSidewaysScroll(page)
      expect(errors, `Console/page errors (${scheme})`).toEqual([])
    })
  })
}

test.describe('Class 12 Unit 9 Section 9.6.7 (desktop 1280x900 math layout)', () => {
  test.use({ viewport: { width: 1280, height: 900 } })

  test('renders all KaTeX display equations without horizontal clipping', async ({ page }) => {
    fs.mkdirSync(SCREEN_DIR, { recursive: true })
    const errors = watchErrors(page)

    await page.goto(URL_PATH)
    await page.waitForLoadState('load')
    await page.evaluate(() => document.fonts.ready)

    const overflowed = await page.evaluate(() => {
      const bad: string[] = []
      document.querySelectorAll('.katex-display').forEach((el, idx) => {
        if (el.scrollWidth > el.clientWidth + 1) {
          bad.push(`katex[${idx}] scrollWidth=${el.scrollWidth} > clientWidth=${el.clientWidth}`)
        }
      })
      return bad
    })
    expect(overflowed).toEqual([])

    const displays = page.locator('.katex-display')
    await displays.nth(1).scrollIntoViewIfNeeded()
    await displays.nth(1).screenshot({ path: path.join(SCREEN_DIR, 'mdx-eq-bromination-protected.png') })
    await displays.nth(4).scrollIntoViewIfNeeded()
    await displays.nth(4).screenshot({ path: path.join(SCREEN_DIR, 'mdx-eq-nitration-protected.png') })

    await expectNoSidewaysScroll(page)
    expect(errors).toEqual([])
  })
})

test.describe('Class 12 Unit 9 Section 9.6.7 (mobile 390x844)', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('renders cleanly with zero horizontal overflow on mobile', async ({ page }) => {
    fs.mkdirSync(SCREEN_DIR, { recursive: true })
    const errors = watchErrors(page)

    await page.goto(URL_PATH)
    await page.waitForLoadState('load')
    await page.evaluate(() => document.fonts.ready)
    await expectNoSidewaysScroll(page)

    const sim = page.locator('[data-simulation="aniline-eas-lab"]')
    await sim.scrollIntoViewIfNeeded()
    await sim.locator('[data-reaction="nitration"]').click()
    await page.waitForTimeout(250)
    await expectNoSidewaysScroll(page)
    await sim.screenshot({ path: path.join(SCREEN_DIR, 'sim-mobile-390.png') })

    const smallHtml = await smallHtmlText(sim, 13)
    expect(smallHtml).toEqual([])
    expect(errors).toEqual([])
  })
})
