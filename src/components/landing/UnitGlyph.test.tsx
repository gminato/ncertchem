import fs from 'node:fs'
import path from 'node:path'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { UNITS } from '@/content/units'
import { UnitGlyph } from './UnitGlyph'

const TOKENS_CSS = fs.readFileSync(path.resolve(process.cwd(), 'src/styles/tokens.css'), 'utf8')

/** Extracts every unique CSS custom property referenced via `var(--...)`. */
function referencedTokens(markup: string): string[] {
  const matches = markup.matchAll(/var\((--[a-z0-9-]+)\)/gi)
  return [...new Set(Array.from(matches, (m) => m[1]))]
}

/** Collects all CSS custom property definitions inside blocks matching a selector. */
function tokensInBlocks(css: string, selector: string): Set<string> {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const blockRegex = new RegExp(`${escaped}\\s*\\{([^}]*)\\}`, 'g')
  const defined = new Set<string>()
  for (const match of css.matchAll(blockRegex)) {
    for (const prop of match[1].matchAll(/(--[a-z0-9-]+)\s*:/gi)) {
      defined.add(prop[1])
    }
  }
  return defined
}

describe('UnitGlyph', () => {
  it('renders a 64x64 decorative SVG glyph for every Unit in the Syllabus Map', () => {
    for (const info of UNITS) {
      const html = renderToStaticMarkup(<UnitGlyph cls={info.class} unit={info.unit} />)
      expect(html, `Class ${info.class} Unit ${info.unit} (${info.title})`).toMatch(
        /^<svg[^>]*viewBox="0 0 64 64"[^>]*aria-hidden="true"/
      )
      expect(html, `Class ${info.class} Unit ${info.unit} should contain drawing elements`).toMatch(
        /<(path|circle|rect|line|polygon)\b/
      )
      expect(html, `Class ${info.class} Unit ${info.unit} should stay text-free`).not.toContain('<text')
    }
  })

  it('uses only CSS colour tokens defined in light and dark themes in tokens.css', () => {
    const lightTokens = tokensInBlocks(TOKENS_CSS, '[data-theme="light"]')
    const darkTokens = tokensInBlocks(TOKENS_CSS, '[data-theme="dark"]')
    const mediaDarkTokens = tokensInBlocks(TOKENS_CSS, ':root:not([data-theme="light"])')

    for (const info of UNITS) {
      const html = renderToStaticMarkup(<UnitGlyph cls={info.class} unit={info.unit} />)
      const tokens = referencedTokens(html)
      expect(tokens.length, `Class ${info.class} Unit ${info.unit} should use design tokens`).toBeGreaterThan(0)
      for (const token of tokens) {
        expect(lightTokens.has(token), `missing light token ${token} (Class ${info.class} Unit ${info.unit})`).toBe(
          true
        )
        expect(darkTokens.has(token), `missing dark token ${token} (Class ${info.class} Unit ${info.unit})`).toBe(true)
        expect(
          mediaDarkTokens.has(token),
          `missing prefers-color-scheme dark token ${token} (Class ${info.class} Unit ${info.unit})`
        ).toBe(true)
      }
    }
  })

  it('returns nothing for an unknown unit number', () => {
    expect(renderToStaticMarkup(<UnitGlyph cls={11} unit={99} />)).toBe('')
    expect(renderToStaticMarkup(<UnitGlyph cls={12} unit={99} />)).toBe('')
  })
})
