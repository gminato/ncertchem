import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  classifyLinkNavigation,
  createNavigationProgressController,
  type LinkClickInfo,
} from './navigation-progress'

function baseClick(overrides: Partial<LinkClickInfo> = {}): LinkClickInfo {
  return {
    button: 0,
    metaKey: false,
    ctrlKey: false,
    shiftKey: false,
    altKey: false,
    defaultPrevented: false,
    href: '/class-11/unit-1',
    target: null,
    download: false,
    rel: null,
    ...overrides,
  }
}

describe('classifyLinkNavigation', () => {
  const home = 'https://ncertchem.com/'
  const unit = 'https://ncertchem.com/class-11/unit-1'

  it('triggers navigation for internal Unit and Section routes', () => {
    expect(classifyLinkNavigation(baseClick({ href: '/class-11/unit-1' }), home)).toBe('navigate')
    expect(
      classifyLinkNavigation(
        baseClick({ href: '/class-11/unit-1/1-1-importance-of-chemistry' }),
        unit
      )
    ).toBe('navigate')
  })

  it('triggers navigation for cross-route links with hashes or query changes', () => {
    expect(classifyLinkNavigation(baseClick({ href: '/#syllabus' }), unit)).toBe('navigate')
    expect(classifyLinkNavigation(baseClick({ href: '/pricing?ref=ABC123' }), home)).toBe('navigate')
    expect(
      classifyLinkNavigation(
        baseClick({ href: '/pricing?ref=XYZ999' }),
        'https://ncertchem.com/pricing?ref=ABC123'
      )
    ).toBe('navigate')
  })

  it('ignores in-page hash anchors', () => {
    expect(classifyLinkNavigation(baseClick({ href: '#syllabus' }), home)).toBe('ignore')
    expect(classifyLinkNavigation(baseClick({ href: '/#syllabus' }), home)).toBe('ignore')
    expect(classifyLinkNavigation(baseClick({ href: '#inside-a-section' }), `${home}#syllabus`)).toBe(
      'ignore'
    )
  })

  it('classifies clicking the exact current route as same-route', () => {
    expect(classifyLinkNavigation(baseClick({ href: '/' }), home)).toBe('same-route')
    expect(classifyLinkNavigation(baseClick({ href: '/class-11/unit-1' }), unit)).toBe('same-route')
  })

  it('ignores modified clicks, non-primary buttons, and prevented events', () => {
    expect(classifyLinkNavigation(baseClick({ button: 1 }), home)).toBe('ignore')
    expect(classifyLinkNavigation(baseClick({ metaKey: true }), home)).toBe('ignore')
    expect(classifyLinkNavigation(baseClick({ ctrlKey: true }), home)).toBe('ignore')
    expect(classifyLinkNavigation(baseClick({ shiftKey: true }), home)).toBe('ignore')
    expect(classifyLinkNavigation(baseClick({ altKey: true }), home)).toBe('ignore')
    expect(classifyLinkNavigation(baseClick({ defaultPrevented: true }), home)).toBe('ignore')
  })

  it('ignores external links, non-self targets, downloads, and mailto links', () => {
    expect(classifyLinkNavigation(baseClick({ href: 'https://example.com' }), home)).toBe('ignore')
    expect(classifyLinkNavigation(baseClick({ href: 'mailto:support@ncertchem.com' }), home)).toBe(
      'ignore'
    )
    expect(classifyLinkNavigation(baseClick({ target: '_blank' }), home)).toBe('ignore')
    expect(classifyLinkNavigation(baseClick({ download: true }), home)).toBe('ignore')
    expect(classifyLinkNavigation(baseClick({ rel: 'noopener external' }), home)).toBe('ignore')
    expect(classifyLinkNavigation(baseClick({ href: '' }), home)).toBe('ignore')
  })
})

describe('createNavigationProgressController', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('starts idle and advances smoothly during loading without reaching 100%', () => {
    const controller = createNavigationProgressController()
    const updates: number[] = []
    controller.subscribe(() => updates.push(controller.getSnapshot().progress))

    expect(controller.getSnapshot()).toEqual({ phase: 'idle', progress: 0 })

    controller.start()
    const initial = controller.getSnapshot()
    expect(initial.phase).toBe('loading')
    expect(initial.progress).toBeGreaterThan(0)
    expect(initial.progress).toBeLessThan(0.5)

    vi.advanceTimersByTime(180 * 10)
    const mid = controller.getSnapshot()
    expect(mid.phase).toBe('loading')
    expect(mid.progress).toBeGreaterThan(initial.progress)
    expect(mid.progress).toBeLessThanOrEqual(0.92)
    expect(updates.length).toBeGreaterThan(2)

    controller.destroy()
  })

  it('completes to 100%, fades out, and returns to idle', () => {
    const controller = createNavigationProgressController({
      completeHoldMs: 180,
      fadeDurationMs: 220,
    })

    controller.start()
    controller.complete()
    expect(controller.getSnapshot()).toEqual({ phase: 'completing', progress: 1 })

    vi.advanceTimersByTime(180)
    expect(controller.getSnapshot()).toEqual({ phase: 'fading', progress: 1 })

    vi.advanceTimersByTime(220)
    expect(controller.getSnapshot()).toEqual({ phase: 'idle', progress: 0 })

    controller.destroy()
  })

  it('cancels pending fade timers if a new navigation starts immediately', () => {
    const controller = createNavigationProgressController({
      completeHoldMs: 180,
      fadeDurationMs: 220,
    })

    controller.start()
    controller.complete()
    vi.advanceTimersByTime(180)
    expect(controller.getSnapshot().phase).toBe('fading')

    controller.start()
    expect(controller.getSnapshot().phase).toBe('loading')

    vi.advanceTimersByTime(500)
    expect(controller.getSnapshot().phase).toBe('loading')

    controller.destroy()
  })

  it('auto-completes via safety timeout if navigation stalls', () => {
    const controller = createNavigationProgressController({
      safetyTimeoutMs: 5_000,
      completeHoldMs: 100,
      fadeDurationMs: 100,
    })

    controller.start()
    vi.advanceTimersByTime(5_000)
    expect(controller.getSnapshot()).toEqual({ phase: 'completing', progress: 1 })

    vi.advanceTimersByTime(200)
    expect(controller.getSnapshot()).toEqual({ phase: 'idle', progress: 0 })

    controller.destroy()
  })

  it('ignores complete() when already idle', () => {
    const controller = createNavigationProgressController()
    const listener = vi.fn()
    controller.subscribe(listener)

    controller.complete()
    expect(listener).not.toHaveBeenCalled()
    expect(controller.getSnapshot()).toEqual({ phase: 'idle', progress: 0 })
  })
})
