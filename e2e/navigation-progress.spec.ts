import { expect, test } from '@playwright/test'

test.describe('Top navigation progress bar', () => {
  test('appears at the top of the viewport while a Section loads, then clears', async ({
    page,
  }) => {
    await page.goto('/class-11/unit-1')

    let releaseSection!: () => void
    const sectionPending = new Promise<void>((resolve) => {
      releaseSection = resolve
    })

    await page.route('**/class-11/unit-1/*', async (route) => {
      await sectionPending
      await route.continue()
    })

    const bar = page.getByRole('progressbar', { name: 'Loading page' })
    await expect(bar).toHaveCount(0)

    const firstSection = page.getByRole('list', { name: 'Sections' }).getByRole('link').first()
    const targetHref = await firstSection.getAttribute('href')
    expect(targetHref).toBeTruthy()

    await firstSection.click()

    await expect(bar).toBeVisible()
    const box = await bar.boundingBox()
    expect(box).not.toBeNull()
    expect(box!.y).toBe(0)
    expect(box!.width).toBeGreaterThan(200)

    const initialValue = Number(await bar.getAttribute('aria-valuenow'))
    expect(initialValue).toBeGreaterThan(0)
    expect(initialValue).toBeLessThan(100)

    // Allow the bar to trickle while the server response is still pending.
    await page.waitForTimeout(450)
    const midValue = Number(await bar.getAttribute('aria-valuenow'))
    expect(midValue).toBeGreaterThan(initialValue)
    expect(midValue).toBeLessThan(100)

    releaseSection()

    await expect(page).toHaveURL(new RegExp(`${targetHref}$`))
    await expect(bar).toHaveCount(0, { timeout: 3000 })
  })

  test('appears when clicking a Unit card from the home page', async ({ page }) => {
    let releaseUnit!: () => void
    const unitPending = new Promise<void>((resolve) => {
      releaseUnit = resolve
    })

    await page.route('**/class-11/unit-2*', async (route) => {
      await unitPending
      await route.continue()
    })

    await page.goto('/')

    const bar = page.getByRole('progressbar', { name: 'Loading page' })
    await expect(bar).toHaveCount(0)

    const unitCard = page
      .getByRole('list', { name: 'Class 11 Units' })
      .getByRole('link', { name: /Unit 2/ })
    await unitCard.click()

    await expect(bar).toBeVisible()
    const box = await bar.boundingBox()
    expect(box).not.toBeNull()
    expect(box!.y).toBe(0)

    releaseUnit()

    await expect(page).toHaveURL(/\/class-11\/unit-2$/)
    await expect(bar).toHaveCount(0, { timeout: 3000 })
  })

  test('does not trigger for in-page anchor links on the home page', async ({ page }) => {
    await page.goto('/')

    const bar = page.getByRole('progressbar', { name: 'Loading page' })
    await expect(bar).toHaveCount(0)

    await page
      .getByRole('navigation', { name: 'On this page' })
      .getByRole('link', { name: 'Syllabus Map' })
      .click()

    await expect(bar).toHaveCount(0)
  })
})
