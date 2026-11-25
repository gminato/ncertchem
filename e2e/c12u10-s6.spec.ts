import fs from 'node:fs'
import path from 'node:path'
import { test, expect, type Locator, type Page } from '@playwright/test'
import {
  expectCleanSvg,
  expectNoSidewaysScroll,
  smallHtmlText,
  watchErrors,
} from './support/svg-audit'

const URL_PATH = '/class-12/unit-10/12-10-4-vitamins'
const SCREEN_DIR = path.join('test-results', 'screens', 'c12u10-s6')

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

async function auditSimSvgs(sim: Locator, label: string, scheme: string) {
  const svgs = sim.locator('svg[role="img"]')
  const count = await svgs.count()
  expect(count, `Expected at least 1 SVG in ${label}`).toBeGreaterThanOrEqual(1)
  for (let k = 0; k < count; k++) {
    await expectCleanSvg(svgs.nth(k), { minPx: 14 }, `${label} svg[${k}] (${scheme})`)
  }
  const smallHtml = await smallHtmlText(sim, 13)
  expect.soft(smallHtml, `Small HTML text in ${label} (${scheme})`).toEqual([])
}

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`Class 12 Unit 10 Section 10.4 (${scheme})`, () => {
    test.use({
      colorScheme: scheme,
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce',
    })

    test(`audits all Scrolly steps and Vitamin Diagnostics Lab (${scheme})`, async ({ page }) => {
      test.setTimeout(180_000)
      fs.mkdirSync(SCREEN_DIR, { recursive: true })
      const errors = watchErrors(page)

      await page.goto(URL_PATH)
      await expect(page.getByRole('heading', { level: 1 })).toContainText(
        'Vitamins: Classification, Sources and Deficiency Diseases',
      )
      await expect(page.locator('.katex-error')).toHaveCount(0)

      // Scrolly 1: vitamin-solubility-storage (4 steps)
      await waitForScrolly(page, 'vitamin-solubility-storage')
      const scrolly1 = page.locator('[data-animation="vitamin-solubility-storage"]')
      await expect(scrolly1.locator('[data-scrolly-step]')).toHaveCount(4)
      for (let i = 0; i < 4; i++) {
        await gotoStep(page, 'vitamin-solubility-storage', i)
        await page.waitForTimeout(300)
        const visual = scrolly1.locator('[data-testid="scrolly-visual"]')
        const svg = visual.locator('svg[role="img"]')
        await expectCleanSvg(svg, { minPx: 13 }, `solubility-storage step ${i + 1} (${scheme})`)
        if (i === 2) {
          await expect(svg).toContainText('B₁₂*')
          await expect(svg).toContainText('*Except B₁₂')
          await expect(svg.locator('line[y1="174"][marker-end="url(#sol-arrow-water)"]')).toHaveCount(4)
          await expect(svg.locator('line[x1="327"][y1="174"]')).toHaveCount(0)
        }
        if (scheme === 'light' || i === 0 || i === 3) {
          await visual.screenshot({
            path: path.join(SCREEN_DIR, `scrolly1-step${i + 1}-${scheme}.png`),
          })
        }
      }

      // Scrolly 2: vitamin-deficiency-body-map (4 steps)
      await waitForScrolly(page, 'vitamin-deficiency-body-map')
      const scrolly2 = page.locator('[data-animation="vitamin-deficiency-body-map"]')
      await expect(scrolly2.locator('[data-scrolly-step]')).toHaveCount(4)
      for (let i = 0; i < 4; i++) {
        await gotoStep(page, 'vitamin-deficiency-body-map', i)
        await page.waitForTimeout(300)
        const visual = scrolly2.locator('[data-testid="scrolly-visual"]')
        const svg = visual.locator('svg[role="img"]')
        await expectCleanSvg(svg, { minPx: 13 }, `deficiency-map step ${i + 1} (${scheme})`)
        if (i === 3) {
          await expect(svg).toContainText('Sources: exposure to sunlight, fish, and egg yolk')
          await expect(svg).not.toContainText('→ Vit D')
        }
        if (scheme === 'light' || i === 2 || i === 3) {
          await visual.screenshot({
            path: path.join(SCREEN_DIR, `scrolly2-step${i + 1}-${scheme}.png`),
          })
        }
      }

      // Flagship Simulation: vitamin-clinic-diagnostics
      const sim = page.locator('[data-simulation="vitamin-clinic-diagnostics"]')
      await sim.scrollIntoViewIfNeeded()
      await page.waitForTimeout(250)

      // State 1: Default Vitamin A (Deficient, Day 20)
      await expect(sim.locator('[aria-live="polite"]')).toContainText('Not specified in Table 10.3')
      await expect(sim.locator('[aria-live="polite"]')).toContainText('Xerophthalmia')
      await expect(sim.getByTestId('metabolic-stage-svg')).toContainText('Urine washout: None')
      await auditSimSvgs(sim, 'sim-vitA-default', scheme)
      await sim.screenshot({
        path: path.join(SCREEN_DIR, `sim-vitA-default-${scheme}.png`),
      })

      // State 1b: Scrub Days slider to 85 d on Vitamin A -> Deficiency Risk triggers
      const daysSlider = sim.getByRole('slider', { name: 'Days elapsed' })
      await daysSlider.fill('85')
      await page.waitForTimeout(150)
      await expect(sim.locator('[aria-live="polite"]')).toContainText('Deficiency Risk')
      await auditSimSvgs(sim, 'sim-vitA-day85-deficiency', scheme)
      await daysSlider.fill('20')

      // Check remaining 8 vitamins so every organ illustration & source strip passes SVG audit
      const otherChips = [
        'B₁ (Thiamine)',
        'B₂ (Riboflavin)',
        'B₆ (Pyridoxine)',
        'Vit B₁₂',
        'C (Ascorbic acid)',
        'Vit D',
        'Vit E',
        'Vit K',
      ]
      for (const chip of otherChips) {
        await sim.getByRole('button', { name: chip, exact: true }).click()
        await page.waitForTimeout(120)
        await auditSimSvgs(sim, `sim-chip-${chip}`, scheme)
      }

      // State 2: Water-soluble filter -> Vitamin C rapid depletion
      await sim.getByRole('radio', { name: 'Water-Soluble (5)', exact: true }).click()
      await sim.getByRole('button', { name: 'C (Ascorbic acid)', exact: true }).click()
      await page.waitForTimeout(200)
      await expect(sim.locator('[aria-live="polite"]')).toContainText('Deficiency Risk')
      await expect(sim.locator('[aria-live="polite"]')).toContainText('Scurvy')
      await auditSimSvgs(sim, 'sim-vitC-washout', scheme)
      await sim.screenshot({
        path: path.join(SCREEN_DIR, `sim-vitC-washout-${scheme}.png`),
      })

      // State 3: Vitamin B12 exception under same Water-Soluble filter
      await sim.getByRole('button', { name: 'Vit B₁₂', exact: true }).click()
      await page.waitForTimeout(200)
      await expect(sim.locator('[aria-live="polite"]')).toContainText('Water-soluble exception: stored in body')
      await expect(sim.locator('[aria-live="polite"]')).toContainText('Pernicious anaemia')
      await auditSimSvgs(sim, 'sim-vitB12-exception', scheme)
      if (scheme === 'light') {
        await sim.screenshot({
          path: path.join(SCREEN_DIR, `sim-vitB12-exception-${scheme}.png`),
        })
      }

      // State 4: Fat-soluble filter -> Vitamin D + Excess Pills (>300%)
      await sim.getByRole('radio', { name: 'Fat-Soluble (4)', exact: true }).click()
      await sim.getByRole('button', { name: 'Vit D', exact: true }).click()
      await sim.getByRole('radio', { name: 'Excess Pills (>300%)', exact: true }).click()
      await page.waitForTimeout(200)
      await expect(sim.locator('[aria-live="polite"]')).toContainText('Excess Lipid Accumulation')
      await expect(sim.locator('[aria-live="polite"]')).toContainText('without medical advice')
      await expect(sim.getByTestId('metabolic-stage-svg')).toContainText('Urine washout: None')
      await auditSimSvgs(sim, 'sim-vitD-excess', scheme)
      await sim.screenshot({
        path: path.join(SCREEN_DIR, `sim-vitD-excess-${scheme}.png`),
      })
      await daysSlider.fill('90')
      await page.waitForTimeout(120)
      await expect(sim.getByTestId('metabolic-stage-svg')).toContainText('Reserve: 185% | Urine washout: None')
      await auditSimSvgs(sim, 'sim-vitD-excess-day90', scheme)

      // State 5: Clinical Case Triage mode (starts unselected/disabled; solve Case 5 B12 exception; resets on Next Case)
      await sim.getByRole('radio', { name: 'Clinical Case Triage', exact: true }).click()
      await page.waitForTimeout(200)
      const checkBtn = sim.getByRole('button', { name: 'Check Diagnosis', exact: true })
      await expect(checkBtn).toBeDisabled()
      await expect(
        sim.getByRole('group', { name: 'Identify deficient vitamin' }).locator('[aria-pressed="true"]'),
      ).toHaveCount(0)
      await expect(
        sim.getByRole('group', { name: 'Classify solubility and storage' }).locator('[aria-pressed="true"]'),
      ).toHaveCount(0)
      await expect(
        sim.getByRole('group', { name: 'Select dietary remedy' }).locator('[aria-pressed="true"]'),
      ).toHaveCount(0)
      await auditSimSvgs(sim, 'sim-triage-case1', scheme)
      await sim.getByRole('button', { name: 'Case 5', exact: true }).click()
      await page.waitForTimeout(150)
      await expect(checkBtn).toBeDisabled()

      await sim
        .getByRole('group', { name: 'Identify deficient vitamin' })
        .getByRole('button', { name: 'Vit B₁₂', exact: true })
        .click()
      await expect(checkBtn).toBeDisabled()
      await sim
        .getByRole('group', { name: 'Classify solubility and storage' })
        .getByRole('button', { name: 'Water-soluble (exception: stored in body)', exact: true })
        .click()
      await expect(checkBtn).toBeDisabled()
      await sim
        .getByRole('group', { name: 'Select dietary remedy' })
        .getByRole('button', { name: 'Meat, fish, egg, and curd', exact: true })
        .click()
      await expect(checkBtn).toBeEnabled()
      await checkBtn.click()
      await page.waitForTimeout(200)

      await expect(sim.locator('[aria-live="polite"]')).toContainText('Vitamin: Correct')
      await expect(sim.locator('[aria-live="polite"]')).toContainText('Storage: Correct')
      await expect(sim.locator('[aria-live="polite"]')).toContainText('Sources: Correct')
      await auditSimSvgs(sim, 'sim-triage-case5-solved', scheme)
      await sim.screenshot({
        path: path.join(SCREEN_DIR, `sim-triage-case5-solved-${scheme}.png`),
      })

      await sim.getByRole('button', { name: 'Next Case', exact: true }).first().click()
      await page.waitForTimeout(150)
      await expect(checkBtn).toBeDisabled()
      await expect(
        sim.getByRole('group', { name: 'Identify deficient vitamin' }).locator('[aria-pressed="true"]'),
      ).toHaveCount(0)
      await expect(
        sim.getByRole('group', { name: 'Classify solubility and storage' }).locator('[aria-pressed="true"]'),
      ).toHaveCount(0)
      await expect(
        sim.getByRole('group', { name: 'Select dietary remedy' }).locator('[aria-pressed="true"]'),
      ).toHaveCount(0)

      await expectNoSidewaysScroll(page)
      expect(errors, `Console/page errors (${scheme})`).toEqual([])
    })
  })
}

test.describe('Class 12 Unit 10 Section 10.4 (mobile 390x844)', () => {
  test.use({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })

  test('renders cleanly with zero horizontal overflow on mobile', async ({ page }) => {
    fs.mkdirSync(SCREEN_DIR, { recursive: true })
    const errors = watchErrors(page)

    await page.goto(URL_PATH)
    await page.waitForLoadState('load')
    await page.evaluate(() => document.fonts.ready)
    await expectNoSidewaysScroll(page)

    const sim = page.locator('[data-simulation="vitamin-clinic-diagnostics"]')
    await sim.scrollIntoViewIfNeeded()
    await page.waitForTimeout(250)
    await expectNoSidewaysScroll(page)
    await sim.screenshot({ path: path.join(SCREEN_DIR, 'sim-mobile-metabolic-390.png') })

    await sim.getByRole('radio', { name: 'Clinical Case Triage', exact: true }).click()
    await page.waitForTimeout(250)
    await expectNoSidewaysScroll(page)
    await sim.screenshot({ path: path.join(SCREEN_DIR, 'sim-mobile-triage-390.png') })

    const smallHtml = await smallHtmlText(sim, 13)
    expect(smallHtml).toEqual([])
    expect(errors).toEqual([])
  })
})
