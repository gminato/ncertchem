import { test, expect, type Locator } from '@playwright/test'
import {
  watchErrors,
  expectCleanSvg,
  expectNoSidewaysScroll,
  smallHtmlText,
} from './support/svg-audit'

const SLUG = '12-10-5-nucleic-acids'
const URL_PATH = `/class-12/unit-10/${SLUG}`
const SCROLLY_BLOCKS = 'nucleic-acid-building-blocks'
const SCROLLY_HELIX = 'dna-helix-and-rna-types'
const SIM_NAME = 'nucleic-acid-builder-and-duplex-lab'

async function assertCleanSimulation(sim: Locator, where: string) {
  for (const svg of await sim.locator('svg[role="img"]').all()) {
    if (!(await svg.isVisible())) continue
    await expectCleanSvg(svg, { minPx: 14 }, where)
  }
  expect(await smallHtmlText(sim, 13), `Small HTML text at ${where}`).toEqual([])
}

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`Unit 10 Section 10.5 Nucleic Acids (${scheme})`, () => {
    test.use({ viewport: { width: 1440, height: 900 }, colorScheme: scheme, reducedMotion: 'reduce' })

    test('renders both Scrolly animations and flagship Simulation cleanly across all states', async ({ page }) => {
      test.setTimeout(180_000)
      const errors = watchErrors(page)

      await page.goto(URL_PATH)
      await expect(page.getByRole('heading', { level: 1 })).toContainText('Nucleic Acids')

      // 1. Scrolly 1: nucleic-acid-building-blocks (5 steps)
      const scrolly1 = page.locator(`[data-animation="${SCROLLY_BLOCKS}"]`)
      await expect(scrolly1).toBeVisible()
      const steps1 = scrolly1.locator('[data-scrolly-step]')
      await expect(steps1).toHaveCount(5)

      for (let k = 0; k < 5; k++) {
        await steps1.nth(k).scrollIntoViewIfNeeded()
        await page.waitForTimeout(350)
        const svg = scrolly1.getByTestId('scrolly-visual').locator('svg[role="img"]').first()
        await expect(svg).toBeVisible()
        await expect(svg).toHaveAttribute('data-step', String(k))
        await svg.screenshot({
          path: `test-results/screens/c12u10-s7-blocks-step${k + 1}-${scheme}.png`,
        })
        await expectCleanSvg(svg, { minPx: 13 }, `Building Blocks Step ${k + 1} (${scheme})`)
      }

      // 2. Scrolly 2: dna-helix-and-rna-types (4 steps)
      const scrolly2 = page.locator(`[data-animation="${SCROLLY_HELIX}"]`)
      await expect(scrolly2).toBeVisible()
      const steps2 = scrolly2.locator('[data-scrolly-step]')
      await expect(steps2).toHaveCount(4)

      for (let k = 0; k < 4; k++) {
        await steps2.nth(k).scrollIntoViewIfNeeded()
        await page.waitForTimeout(350)
        const svg = scrolly2.getByTestId('scrolly-visual').locator('svg[role="img"]').first()
        await expect(svg).toBeVisible()
        await expect(svg).toHaveAttribute('data-step', String(k))
        await svg.screenshot({
          path: `test-results/screens/c12u10-s7-helix-step${k + 1}-${scheme}.png`,
        })
        await expectCleanSvg(svg, { minPx: 13 }, `Helix & RNA Step ${k + 1} (${scheme})`)
      }

      // 3. Simulation: nucleic-acid-builder-and-duplex-lab
      const sim = page.locator(`[data-simulation="${SIM_NAME}"]`)
      await sim.scrollIntoViewIfNeeded()
      await expect(sim).toBeVisible()

      // Mode 1: Default DNA Nucleotide
      await expect(sim.getByTestId('lab-sugar-readout')).toContainText('β-D-2-deoxyribose')
      await expect(sim.getByTestId('lab-c2-diff')).toContainText('-H')
      await sim.screenshot({ path: `test-results/screens/c12u10-s7-sim-builder-dna-${scheme}.png` })
      await assertCleanSimulation(sim, `Mode 1 DNA nucleotide (${scheme})`)

      // Toggle to RNA + Pentose Sugar stage
      await sim.getByRole('radiogroup', { name: 'Nucleic Acid Type' }).getByRole('radio', { name: /RNA/ }).click()
      await sim.getByRole('button', { name: 'Pentose Sugar' }).click()
      await expect(sim.getByTestId('lab-sugar-readout')).toContainText('C₅H₁₀O₅')
      await expect(sim.getByTestId('lab-c2-diff')).toContainText('-OH')
      await sim.screenshot({ path: `test-results/screens/c12u10-s7-sim-builder-rna-sugar-${scheme}.png` })
      await assertCleanSimulation(sim, `Mode 1 RNA sugar (${scheme})`)

      // Nucleoside stage with Uracil (U)
      await sim.getByRole('button', { name: "Nucleoside (1'-Base)" }).click()
      await sim.getByRole('button', { name: 'U (Uracil)' }).click()
      await expect(sim.getByTestId('lab-base-class')).toContainText('Uracil (U)')
      await assertCleanSimulation(sim, `Mode 1 RNA Uracil nucleoside (${scheme})`)

      // Switch back to DNA & inspect Dinucleotide stage (5'-3' linkage)
      await sim.getByRole('radiogroup', { name: 'Nucleic Acid Type' }).getByRole('radio', { name: /DNA/ }).click()
      await sim.getByRole('button', { name: "Dinucleotide (5'-3' Linkage)" }).click()
      await sim.getByRole('group', { name: 'Base 1 selection' }).getByRole('button', { name: 'G (Guanine)' }).click()
      await sim.getByRole('group', { name: 'Base 2 selection' }).getByRole('button', { name: 'C (Cytosine)' }).click()
      await expect(sim.getByTestId('lab-linkage-summary')).toContainText("C-3' to lower C-5'")
      await sim.screenshot({ path: `test-results/screens/c12u10-s7-sim-builder-dinuc-${scheme}.png` })
      await assertCleanSimulation(sim, `Mode 1 DNA dinucleotide (${scheme})`)

      // Mode 2: DNA Duplex & Self-Duplication
      await sim.getByRole('radiogroup', { name: 'Lab Mode' }).getByRole('radio', { name: 'DNA Duplex & Self-Duplication' }).click()
      await expect(sim.getByTestId('lab-duplex-sequences')).toContainText("5'-AGTCGA-3'")
      await expect(sim.getByTestId('lab-duplex-sequences')).toContainText("3'-TCAGCT-5'")
      await expect(sim.getByTestId('lab-hbond-counts')).toContainText('Total: 15 H-bonds')
      await sim.screenshot({ path: `test-results/screens/c12u10-s7-sim-duplex-default-${scheme}.png` })
      await assertCleanSimulation(sim, `Mode 2 DNA duplex default (${scheme})`)

      // Preset AT-rich & GC-rich + cycle base
      await sim.getByRole('button', { name: "AT-rich 5'-AATTAA-3'" }).click()
      await expect(sim.getByTestId('lab-hbond-counts')).toContainText('Total: 12 H-bonds')
      await assertCleanSimulation(sim, `Mode 2 AT-rich (${scheme})`)

      await sim.getByRole('button', { name: "GC-rich 5'-GCGCGC-3'" }).click()
      await expect(sim.getByTestId('lab-hbond-counts')).toContainText('Total: 18 H-bonds')

      // Toggle H-bonds & Rung detail OFF then ON
      const rungToggle = sim.getByRole('switch', { name: 'Show H-bonds & Purine/Pyrimidine Rungs' })
      await rungToggle.click()
      await assertCleanSimulation(sim, `Mode 2 schematic rungs off (${scheme})`)
      await rungToggle.click()

      // Unzipping slider -> 50% fork and 100% daughter duplexes
      const slider = sim.getByRole('slider', { name: 'Self-Duplication Unzipping' })
      await slider.fill('50')
      await expect(sim.getByTestId('lab-replication-status')).toContainText('3/6 pairs')
      await sim.screenshot({ path: `test-results/screens/c12u10-s7-sim-duplex-fork-${scheme}.png` })
      await assertCleanSimulation(sim, `Mode 2 fork 50% (${scheme})`)

      await slider.fill('100')
      await expect(sim.getByTestId('lab-replication-status')).toContainText('two identical daughter DNA duplexes')
      await sim.screenshot({ path: `test-results/screens/c12u10-s7-sim-duplex-100-${scheme}.png` })
      await assertCleanSimulation(sim, `Mode 2 replication 100% (${scheme})`)

      // Mode 3: RNA Folding & DNA Fingerprinting
      await sim.getByRole('radiogroup', { name: 'Lab Mode' }).getByRole('radio', { name: 'RNA Folding & DNA Fingerprinting' }).click()
      await expect(sim.getByTestId('lab-rna-alphabet')).toContainText('A, G, C, U')
      await sim.screenshot({ path: `test-results/screens/c12u10-s7-sim-rna-hairpin-${scheme}.png` })
      await assertCleanSimulation(sim, `Mode 3 m-RNA hairpin (${scheme})`)

      await sim.getByRole('switch', { name: 'Hairpin Self-Folding (A=U, G≡C)' }).click()
      await sim.getByRole('radiogroup', { name: 'RNA Functional Class' }).getByRole('radio', { name: 'r-RNA' }).click()
      await expect(sim.getByTestId('lab-rna-role')).toContainText('ribosomal')
      await sim.screenshot({ path: `test-results/screens/c12u10-s7-sim-rna-rrna-${scheme}.png` })
      await assertCleanSimulation(sim, `Mode 3 r-RNA linear (${scheme})`)

      await sim.getByRole('radiogroup', { name: 'RNA Functional Class' }).getByRole('radio', { name: 't-RNA' }).click()
      await expect(sim.getByTestId('lab-rna-role')).toContainText('amino acid')
      await sim.screenshot({ path: `test-results/screens/c12u10-s7-sim-rna-trna-${scheme}.png` })
      await assertCleanSimulation(sim, `Mode 3 t-RNA linear (${scheme})`)

      // Fingerprinting submode
      await sim.getByRole('radiogroup', { name: 'Module View' }).getByRole('radio', { name: 'DNA Fingerprinting' }).click()
      await expect(sim.getByTestId('lab-fp-verdict')).toContainText('Suspect B')
      await sim.screenshot({ path: `test-results/screens/c12u10-s7-sim-fp-forensic-${scheme}.png` })
      await assertCleanSimulation(sim, `Mode 3 Forensic default (${scheme})`)

      await sim.getByRole('radiogroup', { name: 'Cell Tissue Source' }).getByRole('radio', { name: 'Hair root' }).click()
      await expect(sim.getByTestId('lab-fp-cell-invariance')).toContainText('Hair follicle cell')
      await expect(sim.getByTestId('lab-fp-verdict')).toContainText('Suspect B')
      await assertCleanSimulation(sim, `Mode 3 Forensic Hair root (${scheme})`)

      await sim.getByRole('radiogroup', { name: 'DNA Fingerprinting Case' }).getByRole('radio', { name: 'Disaster Victim ID' }).click()
      await expect(sim.getByTestId('lab-fp-verdict')).toContainText('Family B')
      await sim.screenshot({ path: `test-results/screens/c12u10-s7-sim-fp-victim-${scheme}.png` })
      await assertCleanSimulation(sim, `Mode 3 Victim ID (${scheme})`)

      // KaTeX checks & zero errors
      await expect(page.locator('.katex').first()).toBeAttached()
      await expect(page.locator('.katex-error')).toHaveCount(0)
      expect(errors).toEqual([])
    })
  })
}

test('Section 10.5 renders cleanly at mobile 390x844 with zero horizontal overflow', async ({ page }) => {
  test.setTimeout(120_000)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
  const errors = watchErrors(page)

  await page.goto(URL_PATH)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expectNoSidewaysScroll(page)

  const scrolly1 = page.locator(`[data-animation="${SCROLLY_BLOCKS}"]`)
  await scrolly1.locator('[data-scrolly-step]').nth(4).scrollIntoViewIfNeeded()
  await page.waitForTimeout(350)
  await scrolly1.getByTestId('scrolly-visual').screenshot({
    path: 'test-results/screens/c12u10-s7-mobile-blocks.png',
  })

  const scrolly2 = page.locator(`[data-animation="${SCROLLY_HELIX}"]`)
  await scrolly2.locator('[data-scrolly-step]').nth(2).scrollIntoViewIfNeeded()
  await page.waitForTimeout(350)
  await scrolly2.getByTestId('scrolly-visual').screenshot({
    path: 'test-results/screens/c12u10-s7-mobile-helix.png',
  })

  const sim = page.locator(`[data-simulation="${SIM_NAME}"]`)
  await sim.scrollIntoViewIfNeeded()
  await page.waitForTimeout(300)
  await sim.screenshot({ path: 'test-results/screens/c12u10-s7-mobile-sim-builder.png' })

  await sim.getByRole('radiogroup', { name: 'Lab Mode' }).getByRole('radio', { name: 'DNA Duplex & Self-Duplication' }).click()
  await sim.getByRole('slider', { name: 'Self-Duplication Unzipping' }).fill('50')
  await sim.screenshot({ path: 'test-results/screens/c12u10-s7-mobile-sim-duplex.png' })

  await sim.getByRole('radiogroup', { name: 'Lab Mode' }).getByRole('radio', { name: 'RNA Folding & DNA Fingerprinting' }).click()
  await sim.getByRole('radiogroup', { name: 'Module View' }).getByRole('radio', { name: 'DNA Fingerprinting' }).click()
  await sim.screenshot({ path: 'test-results/screens/c12u10-s7-mobile-sim-fp.png' })

  await expectNoSidewaysScroll(page)
  expect(errors).toEqual([])
})
