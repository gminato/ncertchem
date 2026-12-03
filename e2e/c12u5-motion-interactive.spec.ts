import { expect, test } from '@playwright/test'
import { expectCleanSvg, smallHtmlText, watchErrors } from './support/svg-audit'

test.describe('Unit 5 live animations & interactive controls', () => {
  test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' })

  test('Unit 5 Scrolly panels animate live and respond to interactive controls', async ({ page }) => {
    test.setTimeout(90_000)
    const errors = watchErrors(page)

    // 5.1 WernerCobaltAmmine toolbar spotlight + replay
    await page.goto('/class-12/unit-5/12-5-1-werners-theory')
    const scrolly1 = page.locator('[data-animation="werner-cobalt-ammine"]')
    await expect(scrolly1).toBeVisible()
    await scrolly1.locator('[data-scrolly-step]').nth(1).evaluate((el) => el.scrollIntoView({ block: 'center' }))
    await page.waitForTimeout(250)
    await scrolly1.getByRole('button', { name: 'Inner sphere' }).click()
    await expect(scrolly1.getByRole('button', { name: 'Inner sphere' })).toHaveAttribute('aria-pressed', 'true')
    await scrolly1.getByRole('button', { name: 'Replay step' }).click()
    await page.waitForTimeout(450)
    await expectCleanSvg(scrolly1.locator('svg').first(), { minPx: 14 }, 'werner-cobalt-ammine')

    // 5.5.4 CftOctahedralSplitting live GSAP splitting & replay
    await page.goto('/class-12/unit-5/12-5-5-4-crystal-field-theory')
    const scrolly6 = page.locator('[data-animation="cft-octahedral-splitting"]')
    await expect(scrolly6).toBeVisible()
    await scrolly6.locator('[data-scrolly-step]').nth(2).evaluate((el) => el.scrollIntoView({ block: 'center' }))
    const svg6 = scrolly6.locator('svg').first()
    const snapA = await svg6.innerHTML()
    await page.waitForTimeout(350)
    const snapB = await svg6.innerHTML()
    expect(snapB).not.toBe(snapA)
    await scrolly6.getByRole('button', { name: 'Replay splitting' }).click()
    await page.waitForTimeout(450)
    await expectCleanSvg(svg6, { minPx: 14 }, 'cft-octahedral-splitting')

    // 5.6 CarbonylSynergicBonding live electron-flow SVG updates
    await page.goto('/class-12/unit-5/12-5-6-metal-carbonyls')
    const scrolly8 = page.locator('[data-animation="carbonyl-synergic-bonding"]')
    await expect(scrolly8).toBeVisible()
    await scrolly8.locator('[data-scrolly-step]').nth(1).evaluate((el) => el.scrollIntoView({ block: 'center' }))
    const svg8 = scrolly8.locator('svg').first()
    const carbA = await svg8.innerHTML()
    await page.waitForTimeout(250)
    const carbB = await svg8.innerHTML()
    expect(carbB).not.toBe(carbA)
    await expectCleanSvg(svg8, { minPx: 14 }, 'carbonyl-synergic-bonding')

    expect(errors).toEqual([])
  })

  test('Unit 5 Simulations animate live on interaction with no SVG overflow', async ({ page }) => {
    test.setTimeout(90_000)
    const errors = watchErrors(page)

    // 5.1 Werner Precipitation Lab live ion drift + precipitation replay
    await page.goto('/dev/sim/werner-precipitation-lab')
    const sim1 = page.locator('[data-simulation="werner-precipitation-lab"]')
    await expect(sim1).toBeVisible()
    const wA = await sim1.locator('svg[role="img"]').first().innerHTML()
    await page.waitForTimeout(250)
    const wB = await sim1.locator('svg[role="img"]').first().innerHTML()
    expect(wB).not.toBe(wA)
    await sim1.getByRole('button', { name: 'Add AgNO₃ (excess, cold)' }).click()
    await sim1.getByRole('button', { name: 'Replay precipitation' }).click()
    await page.waitForTimeout(400)
    for (const svg of await sim1.locator('svg[role="img"]').all()) {
      await expectCleanSvg(svg, { minPx: 14 }, 'werner-precipitation-lab')
    }
    expect(await smallHtmlText(sim1, 14)).toEqual([])

    // 5.5.4 Crystal Field Splitting Lab replay + SVG audit
    await page.goto('/dev/sim/crystal-field-splitting-lab')
    const sim6 = page.locator('[data-simulation="crystal-field-splitting-lab"]')
    await expect(sim6).toBeVisible()
    await sim6.getByRole('button', { name: 'Replay filling' }).click()
    await page.waitForTimeout(450)
    for (const svg of await sim6.locator('svg[role="img"]').all()) {
      await expectCleanSvg(svg, { minPx: 14 }, 'crystal-field-splitting-lab')
    }
    expect(await smallHtmlText(sim6, 14)).toEqual([])

    // 5.6 Carbonyl Explorer live synergic electron flow + pulse
    await page.goto('/dev/sim/carbonyl-explorer')
    const sim8 = page.locator('[data-simulation="carbonyl-explorer"]')
    await expect(sim8).toBeVisible()
    const cA = await sim8.locator('svg[role="img"]').first().innerHTML()
    await page.waitForTimeout(250)
    const cB = await sim8.locator('svg[role="img"]').first().innerHTML()
    expect(cB).not.toBe(cA)
    await sim8.getByRole('button', { name: 'Pulse synergic flow' }).click()
    for (const svg of await sim8.locator('svg[role="img"]').all()) {
      await expectCleanSvg(svg, { minPx: 14 }, 'carbonyl-explorer')
    }
    expect(await smallHtmlText(sim8, 14)).toEqual([])

    expect(errors).toEqual([])
  })
})
