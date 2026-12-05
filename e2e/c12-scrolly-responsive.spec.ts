import fs from 'node:fs'
import path from 'node:path'
import { test, expect } from '@playwright/test'
import { watchErrors, expectNoSidewaysScroll } from './support/svg-audit'

const VIEWPORTS = [
  { name: 'sm-375', width: 375, height: 667 },
  { name: 'sm-390', width: 390, height: 844 },
  { name: 'md-720', width: 720, height: 900 },
  { name: 'md-900', width: 900, height: 700 },
] as const

const UNIT_SECTIONS: ReadonlyArray<{ unit: string; urls: readonly string[] }> = [
  {
    unit: 'class-11-unit-1-reference',
    urls: ['/class-11/unit-1/1-2-nature-of-matter'],
  },
  {
    unit: 'class-12-unit-1',
    urls: [
      '/class-12/unit-1/12-1-1-types-of-solutions',
      '/class-12/unit-1/12-1-4-vapour-pressure-liquid-solutions',
      '/class-12/unit-1/12-1-6-4-osmosis-and-reverse-osmosis',
    ],
  },
  {
    unit: 'class-12-unit-2',
    urls: [
      '/class-12/unit-2/12-2-1-electrochemical-cells',
      '/class-12/unit-2/12-2-2-galvanic-cells',
      '/class-12/unit-2/12-2-4-conductance-of-electrolytic-solutions',
      '/class-12/unit-2/12-2-6-batteries',
    ],
  },
  {
    unit: 'class-12-unit-3',
    urls: [
      '/class-12/unit-3/12-3-1-rate-of-a-chemical-reaction',
      '/class-12/unit-3/12-3-2-rate-law-and-rate-constant',
      '/class-12/unit-3/12-3-3-1-zero-order-reactions',
      '/class-12/unit-3/12-3-4-1-effect-of-catalyst',
    ],
  },
  {
    unit: 'class-12-unit-4',
    urls: [
      '/class-12/unit-4/12-4-1-position-and-electronic-configurations',
      '/class-12/unit-4/12-4-3-10-colour-complexes-catalysis-and-alloys',
      '/class-12/unit-4/12-4-3-4-oxidation-states',
      '/class-12/unit-4/12-4-5-the-lanthanoids',
    ],
  },
  {
    unit: 'class-12-unit-5',
    urls: [
      '/class-12/unit-5/12-5-1-werners-theory',
      '/class-12/unit-5/12-5-3-nomenclature',
      '/class-12/unit-5/12-5-5-4-crystal-field-theory',
      '/class-12/unit-5/12-5-7-importance-and-applications',
    ],
  },
  {
    unit: 'class-12-unit-6',
    urls: [
      '/class-12/unit-6/12-6-1-classification',
      '/class-12/unit-6/12-6-4-preparation-of-haloalkanes',
      '/class-12/unit-6/12-6-7-1-elimination-and-reactions-with-metals',
      '/class-12/unit-6/12-6-7-1-nucleophilic-substitution',
    ],
  },
  {
    unit: 'class-12-unit-7',
    urls: [
      '/class-12/unit-7/12-7-1-classification',
      '/class-12/unit-7/12-7-3-structures-of-functional-groups',
      '/class-12/unit-7/12-7-4-3-physical-properties',
      '/class-12/unit-7/12-7-4-4-reactions-of-phenols',
      '/class-12/unit-7/12-7-6-1-preparation-and-properties-of-ethers',
    ],
  },
  {
    unit: 'class-12-unit-8',
    urls: [
      '/class-12/unit-8/12-8-1-nomenclature-and-structure-of-carbonyl-group',
      '/class-12/unit-8/12-8-4-1-nucleophilic-addition',
      '/class-12/unit-8/12-8-4-4-reactions-due-to-alpha-hydrogen',
      '/class-12/unit-8/12-8-6-nomenclature-and-structure-of-carboxyl-group',
      '/class-12/unit-8/12-8-8-physical-properties-and-acidity',
    ],
  },
  {
    unit: 'class-12-unit-9',
    urls: [
      '/class-12/unit-9/12-9-1-structure-classification-and-nomenclature',
      '/class-12/unit-9/12-9-6-1-basic-character-of-amines',
      '/class-12/unit-9/12-9-7-diazonium-salts-and-stability',
    ],
  },
  {
    unit: 'class-12-unit-10',
    urls: [
      '/class-12/unit-10/12-10-1-carbohydrates-and-glucose',
      '/class-12/unit-10/12-10-2-3-structure-and-denaturation-of-proteins',
      '/class-12/unit-10/12-10-5-nucleic-acids',
    ],
  },
]

test.describe('Class 12 Scrolly containment on small and medium devices', () => {
  for (const group of UNIT_SECTIONS) {
    test(`${group.unit}: all Scrolly visuals stay inside panel with zero overflow`, async ({ page }) => {
      test.setTimeout(180_000)
      const errors = watchErrors(page)

      for (const url of group.urls) {
        const resp = await page.goto(url, { waitUntil: 'load' })
        expect(resp?.status(), `Expected 200 for ${url}`).toBe(200)
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

        for (const vp of VIEWPORTS) {
          await page.setViewportSize({ width: vp.width, height: vp.height })
          await page.waitForTimeout(120)

          const report = await page.evaluate(() => {
            const scrollys = Array.from(document.querySelectorAll('[data-animation]'))
            return scrollys.map((sc) => {
              const anim = sc.getAttribute('data-animation') ?? 'unknown'
              const panel = sc.querySelector('[data-testid="scrolly-visual"]') as HTMLElement | null
              if (!panel) return { anim, error: 'missing scrolly-visual panel' }

              const p = panel.getBoundingClientRect()
              const issues: string[] = []
              if (p.width <= 0 || p.height <= 0) {
                issues.push(`panel has empty box ${p.width}x${p.height}`)
              }
              if (panel.scrollHeight > panel.clientHeight + 2) {
                issues.push(`panel scrollHeight (${panel.scrollHeight}) > clientHeight (${panel.clientHeight})`)
              }
              if (panel.scrollWidth > panel.clientWidth + 1) {
                issues.push(`panel scrollWidth (${panel.scrollWidth}) > clientWidth (${panel.clientWidth})`)
              }

              const checkInside = (name: string, el: Element | null) => {
                if (!el) return
                const r = el.getBoundingClientRect()
                if (r.width <= 0 || r.height <= 0) {
                  issues.push(`${name} has empty box ${r.width}x${r.height}`)
                  return
                }
                if (r.bottom > p.bottom + 1) issues.push(`${name} overflows bottom by ${(r.bottom - p.bottom).toFixed(1)}px`)
                if (r.top < p.top - 1) issues.push(`${name} overflows top by ${(p.top - r.top).toFixed(1)}px`)
                if (r.left < p.left - 1) issues.push(`${name} overflows left by ${(p.left - r.left).toFixed(1)}px`)
                if (r.right > p.right + 1) issues.push(`${name} overflows right by ${(r.right - p.right).toFixed(1)}px`)
              }

              checkInside('child', panel.firstElementChild)
              checkInside('svg', panel.querySelector('svg'))
              const toolbar = panel.querySelector('[class*="scrollyToolbar"]')
              if (toolbar) checkInside('toolbar', toolbar)

              return { anim, issues }
            })
          })

          expect(report.length, `Expected at least one Scrolly on ${url}`).toBeGreaterThan(0)
          for (const item of report) {
            expect(item.issues ?? [item.error], `${url} [${item.anim}] at ${vp.name}`).toEqual([])
          }

          if (vp.width >= 390) {
            await expectNoSidewaysScroll(page)
          }
        }
      }

      expect(errors).toEqual([])
    })
  }

  test('captures visual verification screenshots at small and medium viewports', async ({ page }) => {
    const screenDir = path.join('test-results', 'screens')
    fs.mkdirSync(screenDir, { recursive: true })

    const shots = [
      {
        url: '/class-12/unit-1/12-1-1-types-of-solutions',
        anim: 'solutions-nine-types',
        width: 720,
        height: 900,
        file: 'responsive-c12u1-720x900.png',
      },
      {
        url: '/class-12/unit-1/12-1-1-types-of-solutions',
        anim: 'solutions-nine-types',
        width: 390,
        height: 844,
        file: 'responsive-c12u1-390x844.png',
      },
      {
        url: '/class-12/unit-5/12-5-1-werners-theory',
        anim: 'werner-cobalt-ammine',
        width: 720,
        height: 900,
        file: 'responsive-c12u5-720x900.png',
      },
      {
        url: '/class-12/unit-5/12-5-1-werners-theory',
        anim: 'werner-cobalt-ammine',
        width: 375,
        height: 667,
        file: 'responsive-c12u5-375x667.png',
      },
    ]

    for (const s of shots) {
      await page.setViewportSize({ width: s.width, height: s.height })
      await page.goto(s.url, { waitUntil: 'load' })
      await page.evaluate(() => document.fonts.ready)
      const scrolly = page.locator(`[data-animation="${s.anim}"]`)
      await scrolly.locator('[data-scrolly-step]').first().scrollIntoViewIfNeeded()
      await page.waitForTimeout(450)
      await page.screenshot({ path: path.join(screenDir, s.file) })
    }
  })
})
