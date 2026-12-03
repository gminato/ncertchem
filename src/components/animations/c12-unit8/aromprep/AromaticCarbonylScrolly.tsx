'use client'

import { useRef, useState, type ReactNode } from 'react'
import { ReactionScheme, layoutReactionScheme } from '@/components/organic'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  lerp,
  quadPoint,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
} from '@/components/animations/c12-unit6/scrolly-motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'
import { CARBONYL_PREPARATIONS } from '@/lib/chem/ncert-c12-unit8-data'
import { SMath } from '@/lib/stable-math'
import { ACETOPHENONE_NAME, AROMPREP_STEPS, aromprepStepBlocks, blockGap } from './aromprep-steps'

export interface AromaticCarbonylScrollyProps {
  /** 0-based Step index from Scrolly. */
  step: number
  reducedMotion?: boolean
}

/** One viewBox for every Step, so the panel keeps the same size as the reader scrolls. */
const W = 580
const H = 720
const CAPTION_Y = H - 34
const LABEL_SIZE = 15
const LABEL_LINE = 22
/** Labelled route rows (Steps 6 and 7) start 28 units from the top; other Steps are centred. */
const ROUTE_TOP = 28
const INK = 'var(--fg)'
const MUTED = 'var(--fg-muted)'
const ACCENT = 'var(--accent)'

/** Bottom caption of a Step, by 0-based index (none for the other Steps). */
function captionFor(index: number): string | undefined {
  if (index === 3) return CARBONYL_PREPARATIONS.sideChainChlorination.note
  if (index === 6) return `All three give ${ACETOPHENONE_NAME}`
  return undefined
}

function Caption({ x, y, children, fill = MUTED }: { x: number; y: number; children: ReactNode; fill?: string }) {
  return (
    <text x={x} y={y} textAnchor="middle" fontSize={LABEL_SIZE} fontFamily="var(--font-sans)" fill={fill}>
      {children}
    </text>
  )
}

function hintForStep(index: number, focusRoute: number | null): string {
  switch (index) {
    case 0:
      return 'Strong oxidants carry toluene straight past benzaldehyde to benzoic acid.'
    case 1:
      return 'Étard: CrO₂Cl₂ precipitates a brown chromium complex, then H₃O⁺ hydrolyses it.'
    case 2:
      return 'CrO₃ in acetic anhydride traps the aldehyde as benzylidene diacetate.'
    case 3:
      return 'Side-chain chlorination (hν) yields benzal chloride, hydrolysed at 373 K.'
    case 4:
      return 'Gattermann–Koch inserts CO and HCl onto benzene with AlCl₃ / CuCl.'
    case 5:
      return focusRoute === 0
        ? 'Route (a): dialkylcadmium converts an acyl chloride cleanly to a ketone.'
        : focusRoute === 1
          ? 'Route (b): Grignard addition to a nitrile, then H₃O⁺, yields a ketone.'
          : 'Click route (a) or (b) to compare these two ketone syntheses.'
    default:
      return 'Friedel–Crafts acylation: ring π electrons attack the CH₃CO⁺–AlCl₃ complex.'
  }
}

export function AromaticCarbonylScrolly({ step, reducedMotion = false }: AromaticCarbonylScrollyProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const index = Math.min(AROMPREP_STEPS.length - 1, Math.max(0, Math.round(step)))

  const [replayTick, setReplayTick] = useState(0)
  const [focusState, setFocusState] = useState<{ step: number; route: number | null }>({
    step: index,
    route: null,
  })
  const focusRoute = focusState.step === index ? focusState.route : null

  const toggleRoute = (rIdx: number) => {
    setFocusState((prev) => ({
      step: index,
      route: prev.step === index && prev.route === rIdx ? null : rIdx,
    }))
  }

  const progress = useProgressPlay(`${index}-${replayTick}`, reducedMotion, 1.25)
  const cycle = useAmbientCycle(isActive, reducedMotion, 2.8, 0.35)
  const pulseWave = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)

  const blocks = aromprepStepBlocks(index)
  const gap = blockGap(blocks)
  const anchored = blocks.length > 1 && blocks.some((b) => b.label !== undefined)
  const totalHeight = blocks.reduce((sum, b) => sum + b.height + (b.label ? LABEL_LINE : 0), 0) + gap * (blocks.length - 1)
  // Labelled route rows start near the top; every other Step is centred in the space above the caption.
  let y = anchored ? ROUTE_TOP : (CAPTION_Y - 40 - totalHeight) / 2

  const lines: ReactNode[] = []
  blocks.forEach((block, i) => {
    const x = (W - block.width) / 2
    const rowTop = y
    const isMulti = blocks.length > 1
    const isHighlighted = focusRoute === i
    const isDimmed = isMulti && focusRoute !== null && !isHighlighted
    const winStart = isMulti ? i * 0.35 : 0
    const winEnd = isMulti ? 0.65 + i * 0.35 : 1
    const localP = smooth01(segmentProgress(progress, winStart, winEnd))

    const labelEl = block.label ? (
      <text
        x={x}
        y={y + LABEL_SIZE}
        fontSize={LABEL_SIZE}
        fontWeight={isHighlighted ? 600 : 400}
        fontFamily="var(--font-sans)"
        fill={isHighlighted ? ACCENT : INK}
      >
        {block.label}
      </text>
    ) : null

    if (block.label) y += LABEL_LINE
    const schemeY = y
    const layout = layoutReactionScheme(block.path, block.width, block.scales)
    const arrowItems = layout.items.filter((it) => it.kind === 'arrow')
    const speciesItems = layout.items.filter((it) => it.kind === 'species')
    const blockH = block.height + (block.label ? LABEL_LINE : 0)

    // Étard complex precipitation coordinates (Step 1 = index 1, intermediate species at element 2)
    const etardComplex = index === 1 ? speciesItems[1] : undefined
    const etardComplexCx = etardComplex ? x + etardComplex.x + etardComplex.width / 2 : 0
    const etardComplexCy = etardComplex ? schemeY + etardComplex.y : 0
    const precipDrop = smooth01(segmentProgress(localP, 0.35, 0.72))

    // Gattermann–Koch (Step 4 = index 4): CO & HCl insertion from reactant cluster toward product
    const gkBenzene = index === 4 ? speciesItems[0] : undefined
    const gkProduct = index === 4 ? speciesItems[speciesItems.length - 1] : undefined

    // Friedel–Crafts (Step 6 = index 6): Benzene ring attack arc
    const fcBenzene = index === 6 ? speciesItems[0] : undefined
    const fcArrow = index === 6 ? arrowItems[0] : undefined
    const fcProduct = index === 6 ? speciesItems[speciesItems.length - 1] : undefined

    lines.push(
      <g
        key={`block-${i}`}
        role={isMulti ? 'button' : undefined}
        tabIndex={isMulti ? 0 : undefined}
        aria-label={isMulti && block.label ? `Focus ${block.label}` : undefined}
        className={isMulti ? motionStyles.clickable : undefined}
        opacity={isDimmed ? 0.38 : 1}
        onClick={isMulti ? () => toggleRoute(i) : undefined}
        onKeyDown={
          isMulti
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  toggleRoute(i)
                }
              }
            : undefined
        }
      >
        {isHighlighted && (
          <rect
            x={Math.max(8, x - 6)}
            y={Math.max(8, rowTop - 6)}
            width={Math.min(W - 16, block.width + 12)}
            height={blockH + 12}
            rx={12}
            fill="var(--accent-soft)"
            fillOpacity={0.22}
            stroke={ACCENT}
            strokeWidth={1.4}
          />
        )}
        {labelEl}

        {/* Catalyst / reagent shimmer halos behind arrows */}
        {!reducedMotion &&
          arrowItems.map((arr, ai) => {
            const acx = x + arr.x + arr.width / 2
            const acy = schemeY + arr.y
            return (
              <ellipse
                key={`cat-${ai}`}
                cx={acx}
                cy={Math.max(18, acy - 20)}
                rx={Math.max(38, arr.width * 0.44)}
                ry={14}
                fill={ACCENT}
                fillOpacity={0.14 * pulseWave * localP}
              />
            )
          })}

        {/* Étard chromium complex precipitation tray & settling granules */}
        {index === 1 && etardComplex && precipDrop > 0.05 && (
          <g opacity={precipDrop}>
            <ellipse
              cx={etardComplexCx}
              cy={Math.min(H - 50, etardComplexCy + 28)}
              rx={Math.min(82, etardComplex.width * 0.48)}
              ry={10}
              fill="var(--ox, #b45309)"
              fillOpacity={0.22 + (reducedMotion ? 0 : 0.1 * pulseWave)}
            />
            {[-28, -10, 8, 26].map((dx, gi) => {
              const fall = reducedMotion ? 1 : (cycle + gi * 0.25) % 1
              const gy = etardComplexCy + 14 + lerp(0, 14, fall)
              return (
                <circle
                  key={`cr-${gi}`}
                  cx={etardComplexCx + dx}
                  cy={Math.min(H - 46, gy)}
                  r={2.8}
                  fill="var(--ox, #b45309)"
                  opacity={reducedMotion ? 0.65 : 0.8 * SMath.sin(fall * Math.PI)}
                />
              )
            })}
          </g>
        )}

        {/* Step 0 overshoot warning pulse on the passing benzaldehyde intermediate */}
        {index === 0 && !reducedMotion && speciesItems[1] && localP > 0.45 && (
          <circle
            cx={x + speciesItems[1].x + speciesItems[1].width / 2}
            cy={schemeY + speciesItems[1].y}
            r={30 + 5 * pulseWave}
            fill="none"
            stroke="var(--ox, #b45309)"
            strokeDasharray="4 4"
            strokeWidth={1.6}
            opacity={0.55 * pulseWave}
          />
        )}

        {/* Base ReactionScheme */}
        <g transform={`translate(${x} ${schemeY})`}>
          <ReactionScheme
            sequence={block.path}
            maxWidth={block.width}
            scales={block.scales}
            x={0}
            y={0}
            progress={localP}
          />
        </g>

        {/* Staggered quadPoint tracers across arrows */}
        {!reducedMotion &&
          arrowItems.map((arr, ai) => {
            const threshold = 0.25 + ai * 0.35
            if (localP < threshold) return null
            const ax0 = x + arr.x + 6
            const ax1 = x + arr.x + arr.width - 8
            const ay = schemeY + arr.y
            const acx = (ax0 + ax1) / 2
            return [0, 0.34, 0.68].map((off, ti) => {
              const t = (cycle + off) % 1
              const pt = quadPoint(
                { x: ax0, y: ay },
                { x: acx, y: Math.max(12, ay - 26) },
                { x: ax1, y: ay },
                t,
              )
              return (
                <circle
                  key={`tr-${ai}-${ti}`}
                  cx={pt.x}
                  cy={pt.y}
                  r={ti === 0 ? 4 : 3.2}
                  fill={ACCENT}
                  opacity={0.85 * SMath.sin(t * Math.PI)}
                />
              )
            })
          })}

        {/* Gattermann–Koch CO/HCl insertion arc from reagent cluster to benzaldehyde */}
        {index === 4 && !reducedMotion && gkBenzene && gkProduct && localP > 0.45 && (
          <g>
            {[0, 0.5].map((off, gi) => {
              const t = (cycle + off) % 1
              const pt = quadPoint(
                { x: x + gkBenzene.x + gkBenzene.width + 44, y: schemeY + gkBenzene.y },
                { x: W / 2, y: Math.max(16, schemeY + gkBenzene.y - 46) },
                { x: x + gkProduct.x + 26, y: schemeY + gkProduct.y - 12 },
                t,
              )
              return (
                <circle
                  key={`gk-${gi}`}
                  cx={pt.x}
                  cy={pt.y}
                  r={3.6}
                  fill={ACCENT}
                  opacity={0.85 * SMath.sin(t * Math.PI)}
                />
              )
            })}
          </g>
        )}

        {/* Friedel–Crafts acylation quadPoint ring attack arc */}
        {index === 6 && fcBenzene && fcArrow && fcProduct && localP > 0.35 && (
          <g>
            <circle
              cx={x + fcBenzene.x + fcBenzene.width / 2}
              cy={schemeY + fcBenzene.y}
              r={22 + (reducedMotion ? 0 : 4 * pulseWave)}
              fill={ACCENT}
              fillOpacity={0.14 + (reducedMotion ? 0 : 0.1 * pulseWave)}
            />
            {!reducedMotion &&
              [0, 0.48].map((off, fi) => {
                const t = (cycle + off) % 1
                const p0 = { x: x + fcBenzene.x + fcBenzene.width * 0.72, y: schemeY + fcBenzene.y - 8 }
                const p1 = {
                  x: x + fcArrow.x + fcArrow.width * 0.5,
                  y: Math.max(14, schemeY + fcArrow.y - 52),
                }
                const p2 = { x: x + fcProduct.x + fcProduct.width * 0.45, y: schemeY + fcProduct.y - 14 }
                const pt = quadPoint(p0, p1, p2, t)
                return (
                  <circle
                    key={`fc-${fi}`}
                    cx={pt.x}
                    cy={pt.y}
                    r={4}
                    fill={ACCENT}
                    opacity={0.9 * SMath.sin(t * Math.PI)}
                  />
                )
              })}
          </g>
        )}
      </g>,
    )

    y += block.height + gap
  })

  const caption = captionFor(index)

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Routes to aromatic aldehydes and ketones, Step ${index + 1} of ${AROMPREP_STEPS.length}`}
        data-step={index}
        className={motionStyles.scrollySvg}
      >
        {lines}
        {caption && <Caption x={W / 2} y={CAPTION_Y}>{caption}</Caption>}
      </svg>

      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>{hintForStep(index, focusRoute)}</p>
        <div className={motionStyles.scrollyBtnGroup}>
          {index === 5 && (
            <>
              <button
                type="button"
                className={motionStyles.scrollyBtn}
                aria-pressed={focusRoute === null}
                onClick={() => setFocusState({ step: index, route: null })}
              >
                Both
              </button>
              <button
                type="button"
                className={motionStyles.scrollyBtn}
                aria-pressed={focusRoute === 0}
                onClick={() => toggleRoute(0)}
              >
                (a) R₂Cd
              </button>
              <button
                type="button"
                className={motionStyles.scrollyBtn}
                aria-pressed={focusRoute === 1}
                onClick={() => toggleRoute(1)}
              >
                (b) Grignard
              </button>
            </>
          )}
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            onClick={() => setReplayTick((t) => t + 1)}
          >
            Run synthesis
          </button>
        </div>
      </div>
    </div>
  )
}
