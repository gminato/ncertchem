'use client'

import { Suspense, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import {
  classifyLinkNavigation,
  createNavigationProgressController,
  IDLE_SNAPSHOT,
} from './navigation-progress'
import styles from './NavigationProgress.module.css'

const getServerSnapshot = () => IDLE_SNAPSHOT

function NavigationProgressBar() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const search = searchParams.toString()
  const routeKey = search ? `${pathname}?${search}` : pathname

  const [controller] = useState(createNavigationProgressController)
  const snapshot = useSyncExternalStore(
    controller.subscribe,
    controller.getSnapshot,
    getServerSnapshot
  )

  const committedRouteRef = useRef(routeKey)

  useEffect(() => {
    if (committedRouteRef.current !== routeKey) {
      committedRouteRef.current = routeKey
      controller.complete()
    }
  }, [routeKey, controller])

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const target = event.target
      if (!(target instanceof Element)) return
      const anchor = target.closest('a[href]')
      if (!(anchor instanceof HTMLAnchorElement)) return

      const kind = classifyLinkNavigation(
        {
          button: event.button,
          metaKey: event.metaKey,
          ctrlKey: event.ctrlKey,
          shiftKey: event.shiftKey,
          altKey: event.altKey,
          defaultPrevented: event.defaultPrevented,
          href: anchor.getAttribute('href'),
          target: anchor.getAttribute('target'),
          download: anchor.hasAttribute('download'),
          rel: anchor.getAttribute('rel'),
        },
        window.location.href
      )

      if (kind === 'navigate') {
        controller.start()
      } else if (kind === 'same-route') {
        controller.complete()
      }
    }

    const handlePopState = () => {
      const current = `${window.location.pathname}${window.location.search}`
      if (current !== committedRouteRef.current) {
        controller.start()
      }
    }

    document.addEventListener('click', handleClick, { capture: true })
    window.addEventListener('popstate', handlePopState)

    return () => {
      document.removeEventListener('click', handleClick, { capture: true })
      window.removeEventListener('popstate', handlePopState)
      controller.destroy()
    }
  }, [controller])

  if (snapshot.phase === 'idle') {
    return null
  }

  const percent = Math.round(snapshot.progress * 100)
  const trackClass = [
    styles.track,
    snapshot.phase === 'completing' ? styles.completing : '',
    snapshot.phase === 'fading' ? styles.fading : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div
      className={trackClass}
      role="progressbar"
      aria-label="Loading page"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      data-testid="navigation-progress"
      data-phase={snapshot.phase}
    >
      <div
        className={styles.bar}
        style={{ transform: `scaleX(${snapshot.progress})` }}
      />
    </div>
  )
}

/**
 * Slim progress bar fixed along the top edge of the viewport whenever a
 * client-side route navigation is in flight (such as opening a Unit or Section).
 */
export function NavigationProgress() {
  return (
    <Suspense fallback={null}>
      <NavigationProgressBar />
    </Suspense>
  )
}
