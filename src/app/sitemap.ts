import type { MetadataRoute } from 'next'
import { sections } from '#site/content'
import { UNITS } from '@/content/units'
import { SITE_URL } from '@/lib/brand'
import { SITEMAP_LAST_MODIFIED } from '@/lib/seo'

export default function sitemap(): MetadataRoute.Sitemap {
  const coreEntries: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: SITEMAP_LAST_MODIFIED,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/pricing`,
      lastModified: SITEMAP_LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified: SITEMAP_LAST_MODIFIED,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified: SITEMAP_LAST_MODIFIED,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ]

  const unitEntries: MetadataRoute.Sitemap = [...UNITS]
    .sort((a, b) => a.class - b.class || a.unit - b.unit)
    .map((u) => ({
      url: `${SITE_URL}/class-${u.class}/unit-${u.unit}`,
      lastModified: SITEMAP_LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.8,
    }))

  const sectionEntries: MetadataRoute.Sitemap = [...sections]
    .sort(
      (a, b) =>
        a.class - b.class ||
        a.unit - b.unit ||
        a.order - b.order ||
        a.slug.localeCompare(b.slug)
    )
    .map((s) => ({
      url: `${SITE_URL}/class-${s.class}/unit-${s.unit}/${s.slug}`,
      lastModified: SITEMAP_LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: s.access === 'free' ? 0.9 : 0.6,
    }))

  return [...coreEntries, ...unitEntries, ...sectionEntries]
}
