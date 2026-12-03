import type { Metadata, ResolvingMetadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { sections } from '#site/content'
import { AccessBadge } from '@/components/ui/AccessBadge'
import { SiteHeader } from '@/components/ui/SiteHeader'
import { SectionRowStatus } from '@/components/progress/SectionRowStatus'
import { UnitProgressLine } from '@/components/progress/UnitProgressLine'
import { findUnit, UNITS, type UnitInfo } from '@/content/units'
import { BRAND, SITE_URL } from '@/lib/brand'
import { absoluteUrl, serializeJsonLd, trimDescription, unitPageTitle } from '@/lib/seo'
import { parseSegment, sectionsForUnit } from '@/lib/unit-nav'
import styles from './unit.module.css'

interface UnitParams {
  cls: string
  unit: string
}

interface ResolvedUnit {
  cls: number
  unit: number
  info: UnitInfo
}

function resolveUnit(params: UnitParams): ResolvedUnit | undefined {
  const cls = parseSegment(params.cls, 'class-')
  const unit = parseSegment(params.unit, 'unit-')
  if (cls === null || unit === null) return undefined
  const info = findUnit(cls, unit)
  return info ? { cls, unit, info } : undefined
}

export function generateStaticParams(): UnitParams[] {
  return UNITS.map((u) => ({ cls: `class-${u.class}`, unit: `unit-${u.unit}` }))
}

export async function generateMetadata(
  { params }: { params: Promise<UnitParams> },
  parent?: ResolvingMetadata
): Promise<Metadata> {
  const resolved = resolveUnit(await params)
  if (!resolved) return {}

  const list = sectionsForUnit(sections, resolved.cls, resolved.unit)
  const freeCount = list.filter((s) => s.access === 'free').length
  const title = unitPageTitle(resolved.cls, resolved.unit, resolved.info.title)
  const url = `/class-${resolved.cls}/unit-${resolved.unit}`
  const countsClause =
    list.length > 0
      ? `${list.length} Sections (${freeCount} Free) with interactive Animations and Simulations.`
      : 'Interactive Animations and Simulations mapped Section by Section to NCERT.'
  const description = trimDescription(
    `NCERT Class ${resolved.cls} Chemistry, Unit ${resolved.unit}: ${resolved.info.title} — ${countsClause}`
  )
  const previousImages = parent ? (await parent).openGraph?.images : undefined

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      type: 'website',
      locale: 'en_IN',
      siteName: BRAND,
      url,
      title,
      description,
      ...(previousImages?.length ? { images: previousImages } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      ...(previousImages?.length ? { images: previousImages } : {}),
    },
  }
}

export default async function UnitPage({ params }: { params: Promise<UnitParams> }) {
  const resolved = resolveUnit(await params)
  if (!resolved) notFound()

  const { cls, unit, info } = resolved
  const list = sectionsForUnit(sections, cls, unit)
  const unitUrl = absoluteUrl(`/class-${cls}/unit-${unit}`)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: SITE_URL,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: `Class ${cls} Unit ${unit}: ${info.title}`,
            item: unitUrl,
          },
        ],
      },
      {
        '@type': 'Course',
        name: `Class ${cls} Unit ${unit}: ${info.title}`,
        description: `NCERT Class ${cls} Chemistry, Unit ${unit}: ${info.title} — interactive Animations, Simulations, and Checks.`,
        url: unitUrl,
        inLanguage: 'en-IN',
        educationalLevel: `Class ${cls}`,
        provider: {
          '@type': 'EducationalOrganization',
          name: BRAND,
          url: SITE_URL,
        },
        hasPart: list.map((section) => ({
          '@type': 'LearningResource',
          name: `Section ${section.section}: ${section.title}`,
          url: absoluteUrl(`/class-${section.class}/unit-${section.unit}/${section.slug}`),
          isAccessibleForFree: section.access === 'free',
        })),
      },
    ],
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <SiteHeader />

      <main className={styles.page}>
        <header className={styles.head}>
          <p className={styles.eyebrow}>
            <Link href="/#syllabus" style={{ color: 'inherit', textDecoration: 'none' }}>
              Class {cls}
            </Link>{' '}
            · Unit {unit}
          </p>
          <h1 className={styles.title}>{info.title}</h1>
          {list.length > 0 && (
            <UnitProgressLine
              sections={list.map((s) => ({ slug: s.slug, checkNumbers: s.checkNumbers }))}
            />
          )}
        </header>

        {list.length > 0 ? (
          <ol className={styles.list} aria-label="Sections">
            {list.map((section) => (
              <li key={section.slug}>
                <Link
                  href={`/class-${section.class}/unit-${section.unit}/${section.slug}`}
                  className={styles.row}
                >
                  <span className={styles.number}>{section.section}</span>
                  <span className={styles.text}>
                    <span className={styles.rowTitle}>{section.title}</span>
                    {section.summary && <span className={styles.rowSummary}>{section.summary}</span>}
                  </span>
                  <span className={styles.access}>
                    <AccessBadge access={section.access} />
                  </span>
                  <span className={styles.status}>
                    <SectionRowStatus slug={section.slug} checkNumbers={section.checkNumbers} />
                  </span>
                  <span className={styles.arrow} aria-hidden="true">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        ) : (
          <p className={styles.empty}>The Sections of this Unit are being written.</p>
        )}
      </main>
    </>
  )
}
