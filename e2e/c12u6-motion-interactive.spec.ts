import { expect, test } from '@playwright/test'
import { expectCleanSvg, smallHtmlText, watchErrors } from './support/svg-audit'

test.describe('Unit 6 live animations & interactive controls', () => {
  test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' })

  test('Scrolly panels animate live and respond to interactive toolbar controls', async ({ page }) => {
    test.setTimeout(60_000)
    const errors = watchErrors(page)

    // Section 6.1: HalideClasses interactive spotlight + replay
    await page.goto('/class-12/unit-6/12-6-1-classification')
    const scrolly1 = page.locator('[data-animation="halide-classes"]')
    await expect(scrolly1).toBeVisible()
    await scrolly1.locator('[data-scrolly-step]').first().evaluate((el) => el.scrollIntoView({ block: 'center' }))
    await page.waitForTimeout(150)
    await scrolly1.getByRole('button', { name: 'Spotlight sp³ / sp²' }).click()
    await expect(scrolly1.getByRole('button', { name: 'Spotlight sp³ / sp²' })).toHaveAttribute('aria-pressed', 'true')
    await scrolly1.getByRole('button', { name: 'Replay' }).click()
    await expectCleanSvg(scrolly1.locator('svg').first(), { minPx: 13 }, 'halide-classes')

    // Section 6.3: CarbonHalogenBond interactive focus + Replay (scroll to Step 1 so F/Cl/Br/I rows are visible)
    await page.goto('/class-12/unit-6/12-6-3-nature-of-the-c-x-bond')
    const scrolly3 = page.locator('[data-animation="carbon-halogen-bond"]')
    await expect(scrolly3).toBeVisible()
    await scrolly3.locator('[data-scrolly-step]').nth(1).evaluate((el) => el.scrollIntoView({ block: 'center' }))
    await page.waitForTimeout(200)
    await scrolly3.getByRole('button', { name: 'I', exact: true }).click()
    await expect(scrolly3.getByRole('button', { name: 'I', exact: true })).toHaveAttribute('aria-pressed', 'true')
    await expect(scrolly3).toContainText('CH₃–I: 214 pm')
    await expectCleanSvg(scrolly3.locator('svg').first(), { minPx: 13 }, 'carbon-halogen-bond')

    // Section 6.8: Sn2Sn1Scrolly continuously morphs StereoCentre invert/SVG between frames
    await page.goto('/class-12/unit-6/12-6-7-1-sn2-and-sn1-mechanisms')
    const scrolly8 = page.locator('[data-animation="sn2-sn1"]')
    const steps8 = scrolly8.locator('[data-scrolly-step]')
    await steps8.nth(1).scrollIntoViewIfNeeded()
    const svg8 = scrolly8.locator('svg').first()
    const snapA = await svg8.innerHTML()
    await page.waitForTimeout(350)
    const snapB = await svg8.innerHTML()
    expect(snapB).not.toBe(snapA)
    await expectCleanSvg(svg8, { minPx: 13 }, 'sn2-sn1')

    expect(errors).toEqual([])
  })

  test('Simulations animate live on play/interaction with no SVG overflow', async ({ page }) => {
    const errors = watchErrors(page)

    // Substitution Race live collision chamber & replay
    await page.goto('/dev/sim/substitution-race')
    const sim8 = page.locator('[data-simulation="substitution-race"]')
    await expect(sim8).toBeVisible()
    await sim8.getByRole('radio', { name: 'Methyl' }).click()
    const frameA = await sim8.locator('svg[role="img"]').last().innerHTML()
    await page.waitForTimeout(250)
    const frameB = await sim8.locator('svg[role="img"]').last().innerHTML()
    expect(frameB).not.toBe(frameA)
    await sim8.getByRole('button', { name: 'Replay reaction' }).click()
    for (const svg of await sim8.locator('svg[role="img"]').all()) {
      await expectCleanSvg(svg, { minPx: 14 }, 'substitution-race')
    }
    expect(await smallHtmlText(sim8, 14)).toEqual([])

    // Stereo Outcomes live mechanism replay + Polarimeter dial
    await page.goto('/dev/sim/stereo-outcomes')
    const sim9 = page.locator('[data-simulation="stereo-outcomes"]')
    await expect(sim9).toBeVisible()
    await sim9.getByRole('button', { name: 'Replay mechanism' }).click()
    await page.waitForTimeout(600)
    for (const svg of await sim9.locator('svg[role="img"]').all()) {
      await expectCleanSvg(svg, { minPx: 14 }, 'stereo-outcomes')
    }
    expect(await smallHtmlText(sim9, 14)).toEqual([])

    // CX Bond Explorer live dipole pulse + cycle F->I
    await page.goto('/dev/sim/c-x-bond-explorer')
    const sim3 = page.locator('[data-simulation="c-x-bond-explorer"]')
    await expect(sim3).toBeVisible()
    await sim3.getByRole('button', { name: 'Cycle F → I' }).click()
    await expect(sim3.locator('[aria-live="polite"]')).toContainText('CH₃–Br')
    await sim3.getByRole('button', { name: 'Pulse dipole' }).click()
    for (const svg of await sim3.locator('svg[role="img"]').all()) {
      await expectCleanSvg(svg, { minPx: 14 }, 'c-x-bond-explorer')
    }
    expect(await smallHtmlText(sim3, 14)).toEqual([])

    expect(errors).toEqual([])
  })
})
