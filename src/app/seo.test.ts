import type { ResolvedMetadata } from 'next'
import { describe, it, expect, vi } from 'vitest'

// `.velite/sections.json` is ~87 MB of unminified compiled MDX, which exceeds Vite's JSON
// transform string limit in Vitest (and `.velite/` is gitignored on fresh checkouts).
// Load the exact published Section metadata directly from `content/**/*.mdx` frontmatter.
vi.mock('#site/content', async () => {
  const fs = await import('node:fs')
  const path = await import('node:path')
  const { fileURLToPath } = await import('node:url')

  const contentDir = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    '../../content'
  )

  function walkMdx(dir: string): string[] {
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) return walkMdx(full)
      return entry.name.endsWith('.mdx') ? [full] : []
    })
  }

  function parseFrontmatter(file: string) {
    const raw = fs.readFileSync(file, 'utf8')
    const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)
    const out: Record<string, string> = {}
    for (const line of (match?.[1] ?? '').split(/\r?\n/)) {
      const idx = line.indexOf(':')
      if (idx === -1) continue
      const key = line.slice(0, idx).trim()
      let val = line.slice(idx + 1).trim()
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, '\\')
      }
      out[key] = val
    }
    return {
      class: Number(out.class) as 11 | 12,
      unit: Number(out.unit),
      section: out.section,
      order: Number(out.order),
      title: out.title,
      summary: out.summary,
      slug: out.slug,
      access: out.access as 'free' | 'paid',
      ncert: out.ncert,
      simulations: 0,
      animations: 0,
      checks: 0,
      checkNumbers: [] as string[],
      hookBody: '',
      body: '',
    }
  }

  return {
    sections: walkMdx(contentDir).map(parseFrontmatter),
  }
})

// Avoid pulling Next.js Google fonts, Vercel Analytics, or WebGL Simulation bundles into Node tests.
vi.mock('next/font/google', () => ({
  Newsreader: () => ({ variable: '--font-serif' }),
  Inter: () => ({ variable: '--font-sans' }),
  JetBrains_Mono: () => ({ variable: '--font-mono' }),
}))
vi.mock('@vercel/analytics/next', () => ({ Analytics: () => null }))
vi.mock('katex/dist/katex.min.css', () => ({}))
vi.mock('@/components/simulation', () => ({ Simulation: () => null }))
vi.mock('@/components/section', () => ({
  Hook: () => null,
  KeyIdeas: () => null,
  Scrolly: () => null,
  Step: () => null,
}))
vi.mock('@/components/landing/SimulationShowcase', () => ({ SimulationShowcase: () => null }))
vi.mock('@/components/landing/HeroAnimation', () => ({ HeroAnimation: () => null }))

import { sections } from '#site/content'
import { UNITS } from '@/content/units'
import { BRAND, SITE_URL } from '@/lib/brand'
import {
  HOME_DESCRIPTION,
  HOME_TITLE,
  META_DESCRIPTION_MAX,
  sectionPageTitle,
  SITEMAP_LAST_MODIFIED,
  unitPageTitle,
} from '@/lib/seo'
import robots from './robots'
import sitemap from './sitemap'
import manifest from './manifest'
import OpenGraphImage, {
  alt as ogAlt,
  contentType as ogContentType,
  size as ogSize,
} from './opengraph-image'
import AppleIcon, {
  contentType as appleContentType,
  size as appleSize,
} from './apple-icon'
import { metadata as rootMetadata, viewport as rootViewport } from './layout'
import { generateMetadata as generateHomeMetadata } from './page'
import { generateMetadata as generateUnitMetadata } from './[cls]/[unit]/page'
import { generateMetadata as generateSectionMetadata } from './[cls]/[unit]/[slug]/page'
import { generateMetadata as generateTermsMetadata } from './terms/page'
import { generateMetadata as generatePrivacyMetadata } from './privacy/page'
import { metadata as accountMetadata } from './account/page'
import { metadata as notFoundMetadata } from './not-found'

describe('Published Free and Paid access distribution', () => {
  it('ensures every Unit across Class 11 and Class 12 has both Free and Paid Sections', () => {
    let totalFree = 0
    let totalPaid = 0

    for (const unit of UNITS) {
      const unitSections = sections.filter(
        (s) => s.class === unit.class && s.unit === unit.unit
      )
      expect(unitSections.length, `Class ${unit.class} Unit ${unit.unit}`).toBeGreaterThan(0)
      const freeCount = unitSections.filter((s) => s.access === 'free').length
      const paidCount = unitSections.filter((s) => s.access === 'paid').length
      expect(freeCount, `Class ${unit.class} Unit ${unit.unit} needs Free Sections`).toBeGreaterThan(0)
      expect(paidCount, `Class ${unit.class} Unit ${unit.unit} needs Paid Sections`).toBeGreaterThan(0)
      totalFree += freeCount
      totalPaid += paidCount
    }

    const freeRatio = totalFree / (totalFree + totalPaid)
    expect(freeRatio).toBeGreaterThanOrEqual(0.32)
    expect(freeRatio).toBeLessThanOrEqual(0.45)
  })
})

describe('Root layout and homepage metadata', () => {
  it('does not leak homepage canonical or openGraph.url to child routes from layout.tsx', () => {
    expect(rootMetadata.metadataBase?.toString()).toBe(`${SITE_URL}/`)
    expect(rootMetadata.alternates).toBeUndefined()
    expect(rootMetadata.openGraph && 'url' in rootMetadata.openGraph ? rootMetadata.openGraph.url : undefined).toBeUndefined()
    expect(String(rootMetadata.description ?? '').length).toBeLessThanOrEqual(META_DESCRIPTION_MAX)
    expect(rootViewport.themeColor).toBeDefined()
  })

  it('sets canonical, OpenGraph, Twitter, and inherited images on the home page', async () => {
    const parent = Promise.resolve({
      openGraph: { images: [{ url: `${SITE_URL}/opengraph-image` }] },
    } as unknown as ResolvedMetadata)

    const meta = await generateHomeMetadata({}, parent)
    expect(meta.title).toBe(HOME_TITLE)
    expect(meta.description).toBe(HOME_DESCRIPTION)
    expect(String(meta.description).length).toBeLessThanOrEqual(META_DESCRIPTION_MAX)
    expect(meta.alternates?.canonical).toBe('/')
    expect(meta.openGraph).toMatchObject({
      url: '/',
      siteName: BRAND,
      locale: 'en_IN',
      images: [{ url: `${SITE_URL}/opengraph-image` }],
    })
    expect(meta.twitter).toMatchObject({
      card: 'summary_large_image',
      images: [{ url: `${SITE_URL}/opengraph-image` }],
    })
  })
})

describe('robots.ts', () => {
  const config = robots()

  it('allows crawling the site while disallowing internal and Account routes', () => {
    const rule = Array.isArray(config.rules) ? config.rules[0] : config.rules
    expect(rule).toBeDefined()
    expect(rule.userAgent).toBe('*')
    expect(rule.allow).toBe('/')
    expect(rule.disallow).toEqual(['/api/', '/dev/', '/account', '/vocab'])
  })

  it('declares the canonical sitemap and host', () => {
    expect(config.sitemap).toBe(`${SITE_URL}/sitemap.xml`)
    expect(config.host).toBe(SITE_URL)
  })
})

describe('sitemap.ts', () => {
  const entries = sitemap()
  const byUrl = new Map(entries.map((entry) => [entry.url, entry]))

  it('includes core routes with lastModified, priorities, and change frequencies', () => {
    expect(byUrl.get(SITE_URL)).toEqual({
      url: SITE_URL,
      lastModified: SITEMAP_LAST_MODIFIED,
      changeFrequency: 'weekly',
      priority: 1.0,
    })
    expect(byUrl.get(`${SITE_URL}/pricing`)).toEqual({
      url: `${SITE_URL}/pricing`,
      lastModified: SITEMAP_LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.8,
    })
    expect(byUrl.get(`${SITE_URL}/terms`)).toEqual({
      url: `${SITE_URL}/terms`,
      lastModified: SITEMAP_LAST_MODIFIED,
      changeFrequency: 'yearly',
      priority: 0.3,
    })
    expect(byUrl.get(`${SITE_URL}/privacy`)).toEqual({
      url: `${SITE_URL}/privacy`,
      lastModified: SITEMAP_LAST_MODIFIED,
      changeFrequency: 'yearly',
      priority: 0.3,
    })
  })

  it('includes every Unit from UNITS with lastModified', () => {
    expect(UNITS.length).toBe(19)
    for (const unit of UNITS) {
      const url = `${SITE_URL}/class-${unit.class}/unit-${unit.unit}`
      expect(byUrl.get(url)).toEqual({
        url,
        lastModified: SITEMAP_LAST_MODIFIED,
        changeFrequency: 'monthly',
        priority: 0.8,
      })
    }
  })

  it('includes all 189 published Sections with both Free (0.9) and Paid (0.6) priorities', () => {
    expect(sections).toHaveLength(189)
    let highPriority = 0
    let paidPriority = 0

    for (const section of sections) {
      const url = `${SITE_URL}/class-${section.class}/unit-${section.unit}/${section.slug}`
      const expectedPriority = section.access === 'free' ? 0.9 : 0.6
      if (expectedPriority === 0.9) highPriority++
      else paidPriority++

      expect(byUrl.get(url)).toEqual({
        url,
        lastModified: SITEMAP_LAST_MODIFIED,
        changeFrequency: 'monthly',
        priority: expectedPriority,
      })
    }

    expect(highPriority).toBeGreaterThan(0)
    expect(paidPriority).toBeGreaterThan(0)
  })

  it('contains valid ncertchem.com URLs with no duplicates and no internal routes', () => {
    const expectedTotal = 4 + UNITS.length + sections.length
    expect(entries).toHaveLength(expectedTotal)
    expect(byUrl.size).toBe(entries.length)

    for (const entry of entries) {
      const parsed = new URL(entry.url)
      expect(parsed.origin).toBe(SITE_URL)
      expect(parsed.pathname).not.toMatch(/^\/(api|dev|account|vocab)(\/|$)/)
    }
  })

  it('is deterministically sorted across Units and Sections', () => {
    const secondRun = sitemap()
    expect(entries.map((e) => e.url)).toEqual(secondRun.map((e) => e.url))

    const unitUrls = entries
      .slice(4, 4 + UNITS.length)
      .map((entry) => entry.url)
    expect(unitUrls[0]).toBe(`${SITE_URL}/class-11/unit-1`)
    expect(unitUrls[unitUrls.length - 1]).toBe(`${SITE_URL}/class-12/unit-10`)

    const sectionUrls = entries
      .slice(4 + UNITS.length)
      .map((entry) => entry.url)
    expect(sectionUrls[0]).toMatch(new RegExp(`^${SITE_URL}/class-11/unit-1/`))
    expect(sectionUrls[sectionUrls.length - 1]).toMatch(
      new RegExp(`^${SITE_URL}/class-12/unit-10/`)
    )
  })
})

describe('manifest.ts, opengraph-image.tsx, and apple-icon.tsx', () => {
  it('exposes a valid web app manifest', () => {
    const m = manifest()
    expect(m.short_name).toBe(BRAND)
    expect(m.start_url).toBe('/')
    expect(m.icons?.length).toBeGreaterThanOrEqual(2)
  })

  it('exports Next.js 16 image metadata and renders a valid 1200x630 PNG', async () => {
    expect(ogSize).toEqual({ width: 1200, height: 630 })
    expect(ogContentType).toBe('image/png')
    expect(ogAlt).toContain(BRAND)

    const response = OpenGraphImage()
    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toContain('image/png')

    const bytes = new Uint8Array(await response.arrayBuffer())
    expect(bytes.byteLength).toBeGreaterThan(1000)
    expect(Array.from(bytes.slice(0, 8))).toEqual([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    ])
  })

  it('renders a valid 180x180 PNG Apple touch icon', async () => {
    expect(appleSize).toEqual({ width: 180, height: 180 })
    expect(appleContentType).toBe('image/png')

    const response = AppleIcon()
    expect(response.status).toBe(200)
    const bytes = new Uint8Array(await response.arrayBuffer())
    expect(Array.from(bytes.slice(0, 8))).toEqual([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    ])
  })
})

describe('Legal and internal route metadata', () => {
  it('gives /terms and /privacy their own canonical URLs and OpenGraph/Twitter tags', async () => {
    const parent = Promise.resolve({
      openGraph: { images: [{ url: `${SITE_URL}/opengraph-image` }] },
    } as unknown as ResolvedMetadata)

    const terms = await generateTermsMetadata({}, parent)
    expect(terms.alternates?.canonical).toBe('/terms')
    expect(String(terms.description).length).toBeLessThanOrEqual(META_DESCRIPTION_MAX)
    expect(terms.openGraph).toMatchObject({
      url: '/terms',
      images: [{ url: `${SITE_URL}/opengraph-image` }],
    })
    expect(terms.twitter).toMatchObject({
      card: 'summary_large_image',
      images: [{ url: `${SITE_URL}/opengraph-image` }],
    })

    const privacy = await generatePrivacyMetadata({}, parent)
    expect(privacy.alternates?.canonical).toBe('/privacy')
    expect(String(privacy.description).length).toBeLessThanOrEqual(META_DESCRIPTION_MAX)
    expect(privacy.openGraph).toMatchObject({
      url: '/privacy',
      images: [{ url: `${SITE_URL}/opengraph-image` }],
    })
    expect(privacy.twitter).toMatchObject({
      card: 'summary_large_image',
      images: [{ url: `${SITE_URL}/opengraph-image` }],
    })
  })

  it('marks /account and 404 pages noindex/nofollow', () => {
    expect(accountMetadata.robots).toEqual({ index: false, follow: false })
    expect(notFoundMetadata.robots).toEqual({ index: false, follow: false })
  })
})

describe('Unit page generateMetadata', () => {
  it('returns canonical, OpenGraph, Twitter, and concise NCERT Chemistry description for all 19 Units', async () => {
    for (const unit of UNITS) {
      const meta = await generateUnitMetadata({
        params: Promise.resolve({ cls: `class-${unit.class}`, unit: `unit-${unit.unit}` }),
      })

      const expectedTitle = unitPageTitle(unit.class, unit.unit, unit.title)
      const expectedUrl = `/class-${unit.class}/unit-${unit.unit}`

      expect(meta.title).toBe(expectedTitle)
      expect(meta.description).toContain(`NCERT Class ${unit.class} Chemistry`)
      expect(meta.description).toContain(`Unit ${unit.unit}`)
      expect(meta.description).toContain(unit.title)
      expect(String(meta.description).length).toBeLessThanOrEqual(META_DESCRIPTION_MAX)
      expect(meta.alternates?.canonical).toBe(expectedUrl)

      expect(meta.openGraph).toMatchObject({
        type: 'website',
        locale: 'en_IN',
        siteName: BRAND,
        url: expectedUrl,
        title: expectedTitle,
        description: meta.description,
      })

      expect(meta.twitter).toMatchObject({
        card: 'summary_large_image',
        title: expectedTitle,
        description: meta.description,
      })
    }
  })

  it('preserves parent OpenGraph and Twitter images when parent metadata is supplied', async () => {
    const parent = Promise.resolve({
      openGraph: {
        images: [{ url: `${SITE_URL}/opengraph-image` }],
      },
    } as unknown as ResolvedMetadata)

    const meta = await generateUnitMetadata(
      { params: Promise.resolve({ cls: 'class-12', unit: 'unit-1' }) },
      parent
    )

    expect(meta.openGraph?.images).toEqual([{ url: `${SITE_URL}/opengraph-image` }])
    expect(meta.twitter?.images).toEqual([{ url: `${SITE_URL}/opengraph-image` }])
  })

  it('returns an empty metadata object for unknown or invalid Units', async () => {
    expect(
      await generateUnitMetadata({
        params: Promise.resolve({ cls: 'class-11', unit: 'unit-99' }),
      })
    ).toEqual({})

    expect(
      await generateUnitMetadata({
        params: Promise.resolve({ cls: 'invalid', unit: 'unit-1' }),
      })
    ).toEqual({})
  })
})

describe('Section page generateMetadata', () => {
  it('returns concise (<= 160 char) descriptions, canonicals, and titles across all 189 Sections', async () => {
    for (const target of sections) {
      const meta = await generateSectionMetadata({
        params: Promise.resolve({
          cls: `class-${target.class}`,
          unit: `unit-${target.unit}`,
          slug: target.slug,
        }),
      })

      const expectedTitle = sectionPageTitle(target.class, target.section, target.title)
      const expectedUrl = `/class-${target.class}/unit-${target.unit}/${target.slug}`
      const expectedAccess = target.access === 'free' ? 'Free Section' : 'Paid Section'

      expect(meta.title).toBe(expectedTitle)
      expect(meta.description).toContain(`NCERT Class ${target.class} Chemistry`)
      expect(meta.description).toContain(`Unit ${target.unit}`)
      expect(meta.description).toContain(`Section ${target.section}`)
      expect(meta.description).toContain(expectedAccess)
      expect(
        String(meta.description).length,
        `${target.slug} description exceeds ${META_DESCRIPTION_MAX} chars`
      ).toBeLessThanOrEqual(META_DESCRIPTION_MAX)
      expect(meta.alternates?.canonical).toBe(expectedUrl)
      expect(meta.openGraph).toMatchObject({
        type: 'article',
        locale: 'en_IN',
        siteName: BRAND,
        url: expectedUrl,
      })
    }
  })

  it('describes Paid Sections accurately and handles missing summaries', async () => {
    const target = sections.find((entry) => entry.slug === '2-4-bohr-model')
    expect(target).toBeDefined()
    if (!target) return

    const originalAccess = target.access
    const originalSummary = target.summary
    try {
      target.access = 'paid'
      target.summary = undefined
      const meta = await generateSectionMetadata({
        params: Promise.resolve({
          cls: `class-${target.class}`,
          unit: `unit-${target.unit}`,
          slug: target.slug,
        }),
      })
      expect(meta.description).toContain('Paid Section')
      expect(meta.description).toContain(target.title)
      expect(meta.description).toContain('Animations')
      expect(meta.description).toContain('Simulations')
      expect(String(meta.description).length).toBeLessThanOrEqual(META_DESCRIPTION_MAX)
    } finally {
      target.access = originalAccess
      target.summary = originalSummary
    }
  })

  it('preserves parent OpenGraph and Twitter images when parent metadata is supplied', async () => {
    const parent = Promise.resolve({
      openGraph: {
        images: [{ url: `${SITE_URL}/opengraph-image` }],
      },
    } as unknown as ResolvedMetadata)

    const meta = await generateSectionMetadata(
      {
        params: Promise.resolve({
          cls: 'class-11',
          unit: 'unit-2',
          slug: '2-4-bohr-model',
        }),
      },
      parent
    )

    expect(meta.openGraph?.images).toEqual([{ url: `${SITE_URL}/opengraph-image` }])
    expect(meta.twitter?.images).toEqual([{ url: `${SITE_URL}/opengraph-image` }])
  })

  it('returns an empty metadata object for unknown or mismatched Sections', async () => {
    expect(
      await generateSectionMetadata({
        params: Promise.resolve({
          cls: 'class-11',
          unit: 'unit-2',
          slug: 'does-not-exist',
        }),
      })
    ).toEqual({})

    expect(
      await generateSectionMetadata({
        params: Promise.resolve({
          cls: 'class-12',
          unit: 'unit-2',
          slug: '2-4-bohr-model',
        }),
      })
    ).toEqual({})

    expect(
      await generateSectionMetadata({
        params: Promise.resolve({
          cls: 'bad',
          unit: 'unit-2',
          slug: '2-4-bohr-model',
        }),
      })
    ).toEqual({})
  })
})
