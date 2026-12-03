'use client'

import Link from 'next/link'
import { SiteHeader } from '@/components/ui/SiteHeader'
import styles from './not-found.module.css'

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <>
      <SiteHeader />

      <main className={styles.page}>
        <div className={styles.column}>
          <header className={styles.head}>
            <p className={styles.eyebrow}>Something went wrong</p>
            <h1 className={styles.title}>We could not load this page</h1>
            <p className={styles.lede}>
              Please try again. If this keeps happening, you can head back to the Syllabus Map.
            </p>
          </header>

          <div className={styles.ctaRow}>
            <button
              type="button"
              onClick={reset}
              className={`${styles.cta} ${styles.ctaPrimary}`}
            >
              Try again
            </button>
            <Link href="/#syllabus" className={`${styles.cta} ${styles.ctaSecondary}`}>
              See the Syllabus Map
            </Link>
          </div>
        </div>
      </main>
    </>
  )
}
