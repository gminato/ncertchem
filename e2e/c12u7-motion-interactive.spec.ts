import { expect, test } from '@playwright/test'
import { expectCleanSvg, smallHtmlText, watchErrors } from './support/svg-audit'

test.describe('Unit 7 live animations & interactive controls', () => {
  test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' })

  test('Unit 7 Scrolly panels animate live and respond to interactive controls', async ({ page }) => {
    test.setTimeout(90_000)
    const errors = watchErrors(page)

    // 7.3 FunctionalGroupStructures live angle/length tween + Polarity toggle & Replay
    await page.goto('/class-12/unit-7/12-7-3-structures-of-functional-groups')
    const scrolly3 = page.locator('[data-animation="functional-group-structures"]')
    await expect(scrolly3).toBeVisible()
    await scrolly3.locator('[data-scrolly-step]').nth(1).evaluate((el) => el.scrollIntoView({ block: 'center' }))
    const svg3 = scrolly3.locator('svg').first()
    const snapA = await svg3.innerHTML()
    await page.waitForTimeout(350)
    const snapB = await svg3.innerHTML()
    expect(snapB).not.toBe(snapA)
    await scrolly3.getByRole('button', { name: 'Replay' }).click()
    await page.waitForTimeout(450)
    await expectCleanSvg(svg3, { minPx: 14 }, 'functional-group-structures')

    // 7.4.4 EthanolDehydration live protonation/bubbles & replay
    await page.goto('/class-12/unit-7/12-7-4-4-cleavage-of-c-o-bond')
    const scrolly8 = page.locator('[data-animation="ethanol-dehydration-mechanism"]')
    await expect(scrolly8).toBeVisible()
    await scrolly8.locator('[data-scrolly-step]').nth(1).evaluate((el) => el.scrollIntoView({ block: 'center' }))
    const svg8 = scrolly8.locator('svg').first()
    const dehA = await svg8.innerHTML()
    await page.waitForTimeout(300)
    const dehB = await svg8.innerHTML()
    expect(dehB).not.toBe(dehA)
    await scrolly8.getByRole('button', { name: 'Replay step' }).click()
    await page.waitForTimeout(450)
    await expectCleanSvg(svg8, { minPx: 14 }, 'ethanol-dehydration-mechanism')

    // 7.6.3 AnisoleResonanceEas live resonance electron loop & replay
    await page.goto('/class-12/unit-7/12-7-6-3-chemical-reactions-of-ethers')
    const scrolly12 = page.locator('[data-animation="anisole-resonance-eas"]')
    await expect(scrolly12).toBeVisible()
    await scrolly12.locator('[data-scrolly-step]').nth(0).evaluate((el) => el.scrollIntoView({ block: 'center' }))
    const svg12 = scrolly12.locator('svg').first()
    const anisoleA = await svg12.innerHTML()
    await page.waitForTimeout(300)
    const anisoleB = await svg12.innerHTML()
    expect(anisoleB).not.toBe(anisoleA)
    await scrolly12.getByRole('button', { name: 'Replay step' }).click()
    await page.waitForTimeout(450)
    await expectCleanSvg(svg12, { minPx: 14 }, 'anisole-resonance-eas')

    expect(errors).toEqual([])
  })

  test('Unit 7 Simulations animate live on interaction with no SVG overflow', async ({ page }) => {
    test.setTimeout(90_000)
    const errors = watchErrors(page)

    // 7.3 Functional Group Geometry Lab live lone-pair drift + Pulse geometry
    await page.goto('/dev/sim/functional-group-geometry-lab')
    const sim3 = page.locator('[data-simulation="functional-group-geometry-lab"]')
    await expect(sim3).toBeVisible()
    const gA = await sim3.locator('svg[role="img"]').first().innerHTML()
    await page.waitForTimeout(250)
    const gB = await sim3.locator('svg[role="img"]').first().innerHTML()
    expect(gB).not.toBe(gA)
    await sim3.getByRole('button', { name: 'Pulse geometry' }).click()
    await page.waitForTimeout(400)
    for (const svg of await sim3.locator('svg[role="img"]').all()) {
      await expectCleanSvg(svg, { minPx: 14 }, 'functional-group-geometry-lab')
    }
    expect(await smallHtmlText(sim3, 14)).toEqual([])

    // 7.4.4 Acidity & Esterification Lab live resonance/equilibrium + Replay reaction
    await page.goto('/dev/sim/acidity-esterification-lab')
    const sim7 = page.locator('[data-simulation="acidity-esterification-lab"]')
    await expect(sim7).toBeVisible()
    await sim7.getByRole('button', { name: 'Replay reaction' }).click()
    await page.waitForTimeout(450)
    for (const svg of await sim7.locator('svg[role="img"]').all()) {
      await expectCleanSvg(svg, { minPx: 14 }, 'acidity-esterification-lab')
    }
    expect(await smallHtmlText(sim7, 14)).toEqual([])

    // 7.6.1 Ether Synthesis & Properties Lab live curved arrows + Run route
    await page.goto('/dev/sim/ether-synthesis-and-properties-lab')
    const sim11 = page.locator('[data-simulation="ether-synthesis-and-properties-lab"]')
    await expect(sim11).toBeVisible()
    const eA = await sim11.locator('svg[role="img"]').first().innerHTML()
    await page.waitForTimeout(250)
    const eB = await sim11.locator('svg[role="img"]').first().innerHTML()
    expect(eB).not.toBe(eA)
    await sim11.getByRole('button', { name: 'Run route' }).click()
    await page.waitForTimeout(450)
    for (const svg of await sim11.locator('svg[role="img"]').all()) {
      await expectCleanSvg(svg, { minPx: 14 }, 'ether-synthesis-and-properties-lab')
    }
    expect(await smallHtmlText(sim11, 14)).toEqual([])

    expect(errors).toEqual([])
  })
})
