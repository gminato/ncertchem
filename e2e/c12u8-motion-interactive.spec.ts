import { expect, test } from '@playwright/test'
import { expectCleanSvg, smallHtmlText, watchErrors } from './support/svg-audit'

test.describe('Unit 8 live animations & interactive controls', () => {
  test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' })

  test('Unit 8 Scrolly panels animate live and respond to interactive controls', async ({ page }) => {
    test.setTimeout(90_000)
    const errors = watchErrors(page)

    // 12-8-1 CarbonylScrolly live C=O polarity / numbering + toolbar controls
    await page.goto('/class-12/unit-8/12-8-1-nomenclature-and-structure-of-carbonyl-group')
    const scrolly1 = page.locator('[data-animation="carbonyl-group"]')
    await expect(scrolly1).toBeVisible()
    await scrolly1.locator('[data-scrolly-step]').nth(1).evaluate((el) => el.scrollIntoView({ block: 'center' }))
    await page.waitForTimeout(250)
    const replay1 = scrolly1.getByRole('button', { name: /Replay/i })
    await expect(replay1).toBeVisible()
    await replay1.click()
    await page.waitForTimeout(450)
    await expectCleanSvg(scrolly1.locator('svg').first(), { minPx: 13 }, 'carbonyl-group')

    // 12-8-4-1 NucleophilicAdditionScrolly live tetrahedral morph & nucleophile packet
    await page.goto('/class-12/unit-8/12-8-4-1-nucleophilic-addition')
    const scrolly5 = page.locator('[data-animation="nucleophilic-addition"]')
    await expect(scrolly5).toBeVisible()
    await scrolly5.locator('[data-scrolly-step]').nth(0).evaluate((el) => el.scrollIntoView({ block: 'center' }))
    const svg5 = scrolly5.locator('svg').first()
    const snapA = await svg5.innerHTML()
    await page.waitForTimeout(300)
    const snapB = await svg5.innerHTML()
    expect(snapB).not.toBe(snapA)
    await scrolly5.getByRole('button', { name: /Replay/i }).click()
    await page.waitForTimeout(450)
    await expectCleanSvg(svg5, { minPx: 13 }, 'nucleophilic-addition')

    // 12-8-8 AcidStrengthScrolly live carboxylate resonance charge oscillation
    await page.goto('/class-12/unit-8/12-8-8-physical-properties-and-acidity')
    const scrolly12 = page.locator('[data-animation="acid-strength"]')
    await expect(scrolly12).toBeVisible()
    await scrolly12.locator('[data-scrolly-step]').nth(1).evaluate((el) => el.scrollIntoView({ block: 'center' }))
    const svg12 = scrolly12.locator('svg').first()
    const acidA = await svg12.innerHTML()
    await page.waitForTimeout(300)
    const acidB = await svg12.innerHTML()
    expect(acidB).not.toBe(acidA)
    await expectCleanSvg(svg12, { minPx: 13 }, 'acid-strength')

    expect(errors).toEqual([])
  })

  test('Unit 8 Simulations animate live on interaction with no SVG overflow', async ({ page }) => {
    test.setTimeout(90_000)
    const errors = watchErrors(page)

    // Carbonyl BP Ladder live tween + Pulse attractions
    await page.goto('/dev/sim/carbonyl-bp-ladder')
    const sim4 = page.locator('[data-simulation="carbonyl-bp-ladder"]')
    await expect(sim4).toBeVisible()
    const pulse4 = sim4.getByRole('button', { name: /Pulse|Replay/i })
    await expect(pulse4).toBeVisible()
    await pulse4.click()
    await page.waitForTimeout(400)
    for (const svg of await sim4.locator('svg[role="img"]').all()) {
      await expectCleanSvg(svg, { minPx: 14 }, 'carbonyl-bp-ladder')
    }
    expect(await smallHtmlText(sim4, 14)).toEqual([])

    // Nucleophilic Addition Lab live attack morph
    await page.goto('/dev/sim/nucleophilic-addition-lab')
    const sim5 = page.locator('[data-simulation="nucleophilic-addition-lab"]')
    await expect(sim5).toBeVisible()
    const svg5 = sim5.locator('svg[role="img"]').first()
    const nA = await svg5.innerHTML()
    await page.waitForTimeout(250)
    const nB = await svg5.innerHTML()
    expect(nB).not.toBe(nA)
    await sim5.getByRole('button', { name: /Replay/i }).click()
    await page.waitForTimeout(450)
    for (const svg of await sim5.locator('svg[role="img"]').all()) {
      await expectCleanSvg(svg, { minPx: 14 }, 'nucleophilic-addition-lab')
    }
    expect(await smallHtmlText(sim5, 14)).toEqual([])

    // Acid Strength Lab live carboxylate resonance oscillation
    await page.goto('/dev/sim/acid-strength-lab')
    const sim12 = page.locator('[data-simulation="acid-strength-lab"]')
    await expect(sim12).toBeVisible()
    const svg12 = sim12.locator('svg[role="img"]').first()
    const aA = await svg12.innerHTML()
    await page.waitForTimeout(250)
    const aB = await svg12.innerHTML()
    expect(aB).not.toBe(aA)
    await sim12.getByRole('button', { name: /Pulse|Replay/i }).click()
    await page.waitForTimeout(400)
    for (const svg of await sim12.locator('svg[role="img"]').all()) {
      await expectCleanSvg(svg, { minPx: 14 }, 'acid-strength-lab')
    }
    expect(await smallHtmlText(sim12, 14)).toEqual([])

    expect(errors).toEqual([])
  })
})
