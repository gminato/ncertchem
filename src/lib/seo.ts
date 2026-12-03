import { BRAND, pageTitle, SITE_URL } from './brand'

/** Default SERP meta description ceiling so snippets stay crisp on desktop search results. */
export const META_DESCRIPTION_MAX = 160

/** Shared homepage title and description used by root metadata and `/` page metadata. */
export const HOME_TITLE = `${BRAND} — Class 11 & 12 NCERT Chemistry Animations & Simulations`
export const HOME_DESCRIPTION =
  'Visual-first NCERT Class 11 & 12 Chemistry across all 19 Units: interactive Animations, Simulations, and Checks mapped Section by Section, with Free Sections.'

/** Stable publication date so sitemap `<lastmod>` stays deterministic across serverless builds. */
export const SITEMAP_LAST_MODIFIED = new Date('2026-12-03T00:00:00.000Z')

/**
 * Collapses whitespace and trims a meta description cleanly at a word boundary so it never
 * truncates mid-word or exceeds `maxLength`.
 */
export function trimDescription(text: string, maxLength = META_DESCRIPTION_MAX): string {
  const normalized = text.replace(/\s+/g, ' ').trim()
  if (normalized.length <= maxLength) return normalized

  const slice = normalized.slice(0, maxLength - 1)
  const lastSpace = slice.lastIndexOf(' ')
  const cut = lastSpace > Math.floor(maxLength * 0.6) ? slice.slice(0, lastSpace) : slice
  return `${cut.replace(/[,;:\-–—.\s]+$/, '')}…`
}

/**
 * Serializes JSON-LD safely for inline `<script type="application/ld+json">` tags,
 * escaping `<` as `\u003c` per Next.js's JSON-LD security guide.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

/** Builds an absolute canonical URL on `SITE_URL` from a site-relative path. */
export function absoluteUrl(pathname: string): string {
  if (pathname === '/' || pathname === '') return SITE_URL
  return `${SITE_URL}${pathname.startsWith('/') ? pathname : `/${pathname}`}`
}

/**
 * SEO-friendly page title for a Unit (chapter) page, keeping the NCERT chapter title first
 * while adding Class & Unit context for search results.
 */
export function unitPageTitle(cls: number, unit: number, title: string): string {
  return pageTitle(`${title} (Class ${cls} Unit ${unit})`)
}

/**
 * SEO-friendly page title for a Section page. Short or generic titles (like "Nomenclature" or
 * "Physical Properties") gain Class and NCERT Section context; already-long titles stay concise.
 */
export function sectionPageTitle(cls: number, section: string, title: string): string {
  if (title.length <= 44) {
    return pageTitle(`${title} (Class ${cls} §${section})`)
  }
  return pageTitle(title)
}

export interface SectionDescriptionInput {
  cls: number
  unit: number
  section: string
  title: string
  access: 'free' | 'paid'
  summary?: string
}

/** Builds a concise (<= 160 char) SERP meta description for a Section page. */
export function sectionMetaDescription({
  cls,
  unit,
  section,
  title,
  access,
  summary,
}: SectionDescriptionInput): string {
  const accessLabel = access === 'free' ? 'Free Section' : 'Paid Section'
  const prefix = `NCERT Class ${cls} Chemistry, Unit ${unit}, Section ${section} (${accessLabel}): `
  const cleanSummary = summary?.trim()
  if (cleanSummary) {
    return trimDescription(`${prefix}${cleanSummary}`, META_DESCRIPTION_MAX)
  }
  return trimDescription(
    `${prefix}${title} with interactive Animations and Simulations on ${BRAND}.`,
    META_DESCRIPTION_MAX
  )
}
