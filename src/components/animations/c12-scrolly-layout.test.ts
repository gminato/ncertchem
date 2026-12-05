import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const ANIMATIONS_DIR = path.dirname(fileURLToPath(import.meta.url))
const SECTION_DIR = path.resolve(ANIMATIONS_DIR, '../section')

interface RegisteredC12Animation {
  key: string
  componentName: string
  filePath: string
  relPath: string
}

function getRegisteredC12Animations(): RegisteredC12Animation[] {
  const registryPath = path.join(ANIMATIONS_DIR, 'registry.ts')
  const registrySrc = fs.readFileSync(registryPath, 'utf8')

  const imports = new Map<string, { importPath: string; origName: string }>()
  for (const m of registrySrc.matchAll(/import\s+\{([^}]+)\}\s+from\s+['"]([^'"]+)['"]/g)) {
    const importPath = m[2]
    for (const rawItem of m[1].split(',')) {
      const item = rawItem.trim()
      if (!item) continue
      if (item.includes(' as ')) {
        const [origName, alias] = item.split(' as ').map((s) => s.trim())
        imports.set(alias, { importPath, origName })
      } else {
        imports.set(item, { importPath, origName: item })
      }
    }
  }

  const entries: RegisteredC12Animation[] = []
  for (const m of registrySrc.matchAll(/['"]([^'"]+)['"]\s*:\s*([A-Za-z0-9_]+)/g)) {
    const key = m[1]
    const alias = m[2]
    const imp = imports.get(alias)
    if (!imp || !imp.importPath.includes('c12-unit')) continue
    const filePath = path.resolve(ANIMATIONS_DIR, `${imp.importPath}.tsx`)
    const relPath = path.relative(ANIMATIONS_DIR, filePath)
    entries.push({ key, componentName: imp.origName, filePath, relPath })
  }

  return entries
}

function extractRootSvgTags(src: string, componentName: string): string[] {
  const fnMatch = src.match(new RegExp(`export\\s+function\\s+${componentName}\\b`))
  const tail = fnMatch && fnMatch.index !== undefined ? src.slice(fnMatch.index) : src
  const scan = (text: string) => {
    const tags: string[] = []
    for (const m of text.matchAll(/<svg\b[^>]*>/gs)) {
      const tag = m[0].replace(/\s+/g, ' ')
      // Ignore tiny inline icon/marker SVGs if any (all main stages carry viewBox)
      if (tag.includes('viewBox')) tags.push(tag)
    }
    return tags
  }
  const tailTags = scan(tail)
  return tailTags.length > 0 ? tailTags : scan(src)
}

describe('Class 12 Scrolly responsive layout containment', () => {
  it('Scrolly.module.css constrains and centers .visualPanel on narrow screens', () => {
    const css = fs.readFileSync(path.join(SECTION_DIR, 'Scrolly.module.css'), 'utf8')
    const narrowIdx = css.indexOf('@media (max-width: 959.98px)')
    expect(narrowIdx).toBeGreaterThan(-1)
    const narrowBlock = css.slice(narrowIdx)
    expect(narrowBlock).toContain('overflow: hidden')
    expect(narrowBlock).toContain('display: flex')
    expect(narrowBlock).toContain('align-items: center')
    expect(narrowBlock).toContain('justify-content: center')
  })

  it('c12-unit6/motion.module.css constrains .scrollyWrap and .scrollySvg on narrow screens', () => {
    const css = fs.readFileSync(path.join(ANIMATIONS_DIR, 'c12-unit6/motion.module.css'), 'utf8')
    const narrowIdx = css.indexOf('@media (max-width: 959.98px)')
    expect(narrowIdx).toBeGreaterThan(-1)
    const narrowBlock = css.slice(narrowIdx)
    expect(narrowBlock).toContain('grid-template-rows: minmax(0, 1fr) auto')
    expect(narrowBlock).toContain('height: 100%')
    expect(narrowBlock).toContain('max-height: 100%')
    expect(narrowBlock).toContain('min-height: 0')
  })

  it('every registered c12-unit animation constrains its root <svg> for small and medium viewports', () => {
    const entries = getRegisteredC12Animations()
    expect(entries.length).toBe(142)

    const violations: string[] = []

    for (const entry of entries) {
      const src = fs.readFileSync(entry.filePath, 'utf8')
      const svgTags = extractRootSvgTags(src, entry.componentName)
      if (svgTags.length === 0) {
        violations.push(`${entry.relPath} (${entry.key}): no root <svg> found`)
        continue
      }

      const usesMotionCss = src.includes('motion.module.css') && src.includes('scrollyWrap') && src.includes('scrollySvg')
      const usesStageCss = src.includes('c12-stage.module.css') && src.includes('.svg')

      // Check local CSS module .drawing if referenced
      let hasConstrainedLocalDrawing = false
      const cssImport = src.match(/from\s+['"]([^'"]+\.module\.css)['"]/)
      if (cssImport && !cssImport[1].includes('motion.module.css') && !cssImport[1].includes('c12-stage.module.css')) {
        const cssPath = path.resolve(path.dirname(entry.filePath), cssImport[1])
        if (fs.existsSync(cssPath)) {
          const cssTxt = fs.readFileSync(cssPath, 'utf8')
          if (/\.drawing\s*\{[^}]*(?:height:\s*100%|max-height:\s*100%)/.test(cssTxt)) {
            hasConstrainedLocalDrawing = true
          }
        }
      }

      for (const tag of svgTags) {
        // Inline height: 'auto' without maxHeight: '100%' overrides CSS media queries and breaks narrow viewports
        const hasInlineHeightAuto = /height\s*:\s*['"]auto['"]/.test(tag)
        const hasInlineMaxHeight100 = /maxHeight\s*:\s*['"]100%['"]/.test(tag)
        if (hasInlineHeightAuto && !hasInlineMaxHeight100) {
          violations.push(`${entry.relPath} (${entry.key}): inline height:'auto' without maxHeight:'100%'`)
          continue
        }

        const ok =
          usesMotionCss ||
          (usesStageCss && /\bclassName=/.test(tag)) ||
          (hasConstrainedLocalDrawing && /\bclassName=/.test(tag)) ||
          hasInlineMaxHeight100

        if (!ok) {
          violations.push(`${entry.relPath} (${entry.key}): root <svg> lacks responsive height constraint`)
        }
      }
    }

    expect(violations).toEqual([])
  })
})
