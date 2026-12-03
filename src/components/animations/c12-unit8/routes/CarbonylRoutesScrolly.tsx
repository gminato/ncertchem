'use client'

import { useRef, useState } from 'react'
import {
  ReactionScheme,
  SkeletalFormula,
  layoutReactionScheme,
  reactionSchemeSize,
  skeletalBounds,
} from '@/components/organic'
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
import { parseSmiles } from '@/lib/chem/molecule-parse'
import { unit8Name } from '@/lib/chem/ncert-c12-unit8-data'
import { SMath } from '@/lib/stable-math'
import {
  CAPTION_GAP,
  CAPTION_H,
  DROP_LEN,
  NAME_BASELINE,
  ROUTE_STEPS,
  ROW_GAP,
  layoutRow,
  routeScheme,
  step6Heights,
  step6Parts,
  step6Scale,
  type RouteArrow,
  type RouteBlock,
  type RouteSpecies,
} from './carbonyl-routes-steps'

export interface CarbonylRoutesScrollyProps {
  /** 0-based Step index from Scrolly. */
  step: number
  reducedMotion: boolean
}

/** One viewBox for every Step, so the panel keeps the same size as the reader scrolls. */
const W = 580
const H = 680
/** Nothing is drawn closer than EDGE to the viewBox edge. */
const EDGE = 12
/** Inset of each column's content from its slot, so a scheme never runs into the next column. */
const PAD = 12
const LABEL_H = 26
const GAP = 26
const INK = 'var(--fg-muted)'
const FG = 'var(--fg)'
const ACCENT = 'var(--accent)'
/** Step 1 stacks each alcohol above its product, so the down arrow reads top to bottom. */
const STACK_SCALE = 52
/** Step 1: the top of each molecule sits this far below the block's top, under its caption. */
const STACK_TOP = 52

/** Staggered quadratic-Bezier electron/reagent tracers along a horizontal or vertical arrow. */
function ArrowTracers({
  x1,
  y1,
  x2,
  y2,
  arcOffset,
  cycle,
  visible,
  reducedMotion,
}: {
  x1: number
  y1: number
  x2: number
  y2: number
  arcOffset: { dx: number; dy: number }
  cycle: number
  visible: boolean
  reducedMotion: boolean
}) {
  if (!visible || reducedMotion) return null
  const p0 = { x: x1, y: y1 }
  const p2 = { x: x2, y: y2 }
  const p1 = {
    x: Math.max(EDGE + 4, Math.min(W - EDGE - 4, (x1 + x2) / 2 + arcOffset.dx)),
    y: Math.max(EDGE + 4, Math.min(H - EDGE - 4, (y1 + y2) / 2 + arcOffset.dy)),
  }
  const offsets = [0, 0.34, 0.68]
  return (
    <g>
      {offsets.map((off, idx) => {
        const t = (cycle + off) % 1
        const pt = quadPoint(p0, p1, p2, t)
        const fade = SMath.sin(t * Math.PI)
        return (
          <circle
            key={idx}
            cx={pt.x}
            cy={pt.y}
            r={idx === 0 ? 4 : 3.2}
            fill={ACCENT}
            opacity={0.85 * fade}
          />
        )
      })}
    </g>
  )
}

/** Columns share the width; each column's content sits PAD inside its slot. */
function slotsFor(count: number) {
  const slotWidth = (W - 2 * EDGE) / count
  return Array.from({ length: count }, (_, c) => ({ x: EDGE + c * slotWidth + PAD, width: slotWidth - 2 * PAD }))
}

/**
 * Step 1 geometry, relative to the block's top. Each molecule's drawing is measured, so its name sits
 * NAME_BASELINE below the molecule's lowest atom label, whatever the molecule.
 */
function stackLayout(block: RouteBlock) {
  const [reactants, , products] = block.sequence as readonly [readonly RouteSpecies[], RouteArrow, readonly RouteSpecies[]]
  const from = skeletalBounds(parseSmiles(reactants[0].smiles ?? ''), STACK_SCALE)
  const to = skeletalBounds(parseSmiles(products[0].smiles ?? ''), STACK_SCALE)
  const yFrom = STACK_TOP - from.y
  const nameFrom = yFrom + from.y + from.height + NAME_BASELINE
  const yArrowTop = nameFrom + 16
  const yArrowTip = yArrowTop + 64
  const yTo = yArrowTip + 12 - to.y
  const nameTo = yTo + to.y + to.height + NAME_BASELINE
  return { yFrom, nameFrom, yArrowTop, yArrowTip, yTo, nameTo, height: nameTo + 4 }
}

/** One alcohol, a DOWN arrow with its reagent, and the product, centred on `cx` from `top`. */
function StackedBlock({
  block,
  cx,
  top,
  progress,
  cycle,
  pulseWave,
  reducedMotion,
  highlighted,
  dimmed,
  onSelect,
}: {
  block: RouteBlock
  cx: number
  top: number
  progress: number
  cycle: number
  pulseWave: number
  reducedMotion: boolean
  highlighted: boolean
  dimmed: boolean
  onSelect: () => void
}) {
  const [reactants, arrow, products] = block.sequence as readonly [readonly RouteSpecies[], RouteArrow, readonly RouteSpecies[]]
  const from = reactants[0]
  const to = products[0]
  const s = stackLayout(block)
  const [head, tail] = block.label.split(' gives ')

  const fromP = smooth01(segmentProgress(progress, 0.0, 0.36))
  const arrowP = smooth01(segmentProgress(progress, 0.28, 0.64))
  const toP = smooth01(segmentProgress(progress, 0.56, 0.94))
  const arrowEnd = lerp(top + s.yArrowTop, top + s.yArrowTip - 6, arrowP)
  const baseOpacity = dimmed ? 0.4 : 1

  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={`Focus ${block.label}`}
      className={motionStyles.clickable}
      opacity={baseOpacity}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect()
        }
      }}
    >
      {highlighted && (
        <rect
          x={cx - 126}
          y={top - 6}
          width={252}
          height={s.height + 12}
          rx={12}
          fill="var(--accent-soft)"
          fillOpacity={0.28}
          stroke={ACCENT}
          strokeWidth={1.4}
        />
      )}
      <text x={cx} y={top + 16} fontSize={15} fontFamily="var(--font-sans)" fill={INK} textAnchor="middle">
        {head}
      </text>
      {tail ? (
        <text x={cx} y={top + 16 + 20} fontSize={15} fontFamily="var(--font-sans)" fill={INK} textAnchor="middle">
          {`gives ${tail}`}
        </text>
      ) : null}
      <g opacity={fromP}>
        <SkeletalFormula graph={parseSmiles(from.smiles ?? '')} scale={STACK_SCALE} x={cx} y={top + s.yFrom} />
        <text x={cx} y={top + s.nameFrom} fontSize={15} fontFamily="var(--font-sans)" fill={INK} textAnchor="middle">
          {unit8Name(from.smiles ?? '')}
        </text>
      </g>
      <g opacity={arrowP}>
        {!reducedMotion && (
          <circle
            cx={cx + 26}
            cy={top + (s.yArrowTop + s.yArrowTip) / 2}
            r={16 + 3 * pulseWave}
            fill={ACCENT}
            fillOpacity={0.14 * pulseWave}
          />
        )}
        <line x1={cx} y1={top + s.yArrowTop} x2={cx} y2={arrowEnd} stroke={INK} strokeWidth={2} />
        <polygon
          points={`${cx - 6},${top + s.yArrowTip - 10} ${cx + 6},${top + s.yArrowTip - 10} ${cx},${top + s.yArrowTip}`}
          fill={INK}
          opacity={segmentProgress(arrowP, 0.72, 1)}
        />
        <text x={cx + 14} y={top + (s.yArrowTop + s.yArrowTip) / 2 + 5} fontSize={16} fontFamily="var(--font-sans)" fill={FG}>
          {arrow.reagents}
        </text>
      </g>
      <ArrowTracers
        x1={cx}
        y1={top + s.yArrowTop + 4}
        x2={cx}
        y2={top + s.yArrowTip - 10}
        arcOffset={{ dx: -22, dy: 0 }}
        cycle={cycle}
        visible={arrowP > 0.75}
        reducedMotion={reducedMotion}
      />
      <g opacity={toP}>
        <SkeletalFormula graph={parseSmiles(to.smiles ?? '')} scale={STACK_SCALE} x={cx} y={top + s.yTo} />
        <text x={cx} y={top + s.nameTo} fontSize={15} fontFamily="var(--font-sans)" fill={INK} textAnchor="middle">
          {unit8Name(to.smiles ?? '')}
        </text>
      </g>
    </g>
  )
}

/** One Step 6 row: each molecule centred on the row's centre line, its name under it; arrows with reagents above and conditions below. */
function RowDrawing({
  row,
  top,
  scale,
  progress,
  startWindow,
  endWindow,
  cycle,
  pulseWave,
  reducedMotion,
}: {
  row: ReturnType<typeof layoutRow>
  top: number
  scale: number
  progress: number
  startWindow: number
  endWindow: number
  cycle: number
  pulseWave: number
  reducedMotion: boolean
}) {
  const cy = top + row.centre
  const count = Math.max(1, row.items.length)
  return (
    <g>
      {row.items.map((item, i) => {
        const cx = EDGE + item.x + item.width / 2
        const localStart = lerp(startWindow, endWindow, i / count)
        const localEnd = lerp(startWindow, endWindow, Math.min(1, (i + 1.2) / count))
        const itemP = smooth01(segmentProgress(progress, localStart, localEnd))
        if (item.kind === 'arrow') {
          const x1 = EDGE + item.x
          const x2 = x1 + item.width
          const tipX = lerp(x1, x2 - 6, itemP)
          return (
            <g key={i} opacity={itemP}>
              {!reducedMotion && (
                <ellipse
                  cx={cx}
                  cy={cy - 14}
                  rx={42 + 4 * pulseWave}
                  ry={14}
                  fill={ACCENT}
                  fillOpacity={0.12 * pulseWave}
                />
              )}
              <line x1={x1} y1={cy} x2={tipX} y2={cy} stroke={INK} strokeWidth={2} />
              <polygon
                points={`${x2 - 10},${cy - 6} ${x2 - 10},${cy + 6} ${x2},${cy}`}
                fill={INK}
                opacity={segmentProgress(itemP, 0.7, 1)}
              />
              {item.reagents ? (
                <text x={cx} y={cy - 14} fontSize={16} fontFamily="var(--font-sans)" fill={FG} textAnchor="middle">
                  {item.reagents}
                </text>
              ) : null}
              {item.conditions ? (
                <text x={cx} y={cy + 22} fontSize={16} fontFamily="var(--font-sans)" fill={INK} textAnchor="middle">
                  {item.conditions}
                </text>
              ) : null}
              <ArrowTracers
                x1={x1 + 4}
                y1={cy}
                x2={x2 - 8}
                y2={cy}
                arcOffset={{ dx: 0, dy: -26 }}
                cycle={cycle}
                visible={itemP > 0.75}
                reducedMotion={reducedMotion}
              />
            </g>
          )
        }
        if (item.kind === 'text') {
          return (
            <text
              key={i}
              x={cx}
              y={cy}
              dominantBaseline="central"
              fontSize={22}
              fontFamily="var(--font-sans)"
              fill={FG}
              textAnchor="middle"
              opacity={itemP}
            >
              {item.text}
            </text>
          )
        }
        return (
          <g key={i} opacity={itemP}>
            <SkeletalFormula graph={parseSmiles(item.smiles ?? '')} scale={scale} x={cx} y={cy - item.by - item.height / 2} />
            {item.tag ? (
              <text x={cx} y={cy + row.hMax / 2 + NAME_BASELINE} fontSize={15} fontFamily="var(--font-sans)" fill={INK} textAnchor="middle">
                {item.tag}
              </text>
            ) : null}
          </g>
        )
      })}
    </g>
  )
}

/**
 * Step 6, top to bottom: the Stephen caption; row A1 (nitrile, SnCl₂ + HCl, imine); row A2, an arrow
 * dropping from under the imine with H₃O⁺ beside it, to pentanal; the DIBAL-H caption; row B.
 */
function Step6({
  scale,
  progress,
  cycle,
  pulseWave,
  reducedMotion,
  focusRoute,
  onSelectRoute,
}: {
  scale: number
  progress: number
  cycle: number
  pulseWave: number
  reducedMotion: boolean
  focusRoute: number | null
  onSelectRoute: (idx: number) => void
}) {
  const { a1, hydrolysisArrow, product, b } = step6Parts()
  const heights = step6Heights(scale)
  const rowA1Layout = layoutRow(a1, scale)
  const rowBLayout = layoutRow(b, scale)
  const captionA = EDGE
  const rowA1 = captionA + CAPTION_H + CAPTION_GAP
  const rowA2 = rowA1 + heights.a1
  const captionB = rowA2 + heights.hydrolysis + ROW_GAP
  const rowB = captionB + CAPTION_H + CAPTION_GAP

  const imine = rowA1Layout.items[2]
  const cx = EDGE + imine.x + imine.width / 2
  const productGraph = parseSmiles(product.smiles ?? '')
  const bounds = skeletalBounds(productGraph, scale)
  const tip = rowA2 + CAPTION_GAP + DROP_LEN
  const drawTop = tip + 8

  const dropP = smooth01(segmentProgress(progress, 0.34, 0.54))
  const prodAP = smooth01(segmentProgress(progress, 0.48, 0.66))
  const dropEnd = lerp(rowA2 + CAPTION_GAP, tip - 6, dropP)

  const aOpacity = focusRoute === 1 ? 0.38 : 1
  const bOpacity = focusRoute === 0 ? 0.38 : 1

  return (
    <g>
      <g
        role="button"
        tabIndex={0}
        aria-label="Focus Route A Stephen reaction"
        className={motionStyles.clickable}
        opacity={aOpacity}
        onClick={() => onSelectRoute(0)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onSelectRoute(0)
          }
        }}
      >
        {focusRoute === 0 && (
          <rect
            x={EDGE - 4}
            y={captionA - 4}
            width={W - 2 * EDGE + 8}
            height={captionB - captionA - 4}
            rx={10}
            fill="var(--accent-soft)"
            fillOpacity={0.22}
            stroke={ACCENT}
            strokeWidth={1.3}
          />
        )}
        <text x={EDGE} y={captionA + 12} fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill={focusRoute === 0 ? ACCENT : INK}>
          Route A: Stephen reaction
        </text>
        <RowDrawing
          row={rowA1Layout}
          top={rowA1}
          scale={scale}
          progress={progress}
          startWindow={0.0}
          endWindow={0.38}
          cycle={cycle}
          pulseWave={pulseWave}
          reducedMotion={reducedMotion}
        />
        <g opacity={dropP}>
          <line x1={cx} y1={rowA2 + CAPTION_GAP} x2={cx} y2={dropEnd} stroke={INK} strokeWidth={2} />
          <polygon
            points={`${cx - 6},${tip - 10} ${cx + 6},${tip - 10} ${cx},${tip}`}
            fill={INK}
            opacity={segmentProgress(dropP, 0.72, 1)}
          />
          <text x={cx + 14} y={rowA2 + CAPTION_GAP + DROP_LEN / 2 + 5} fontSize={16} fontFamily="var(--font-sans)" fill={FG}>
            {hydrolysisArrow.reagents}
          </text>
        </g>
        <ArrowTracers
          x1={cx}
          y1={rowA2 + CAPTION_GAP + 4}
          x2={cx}
          y2={tip - 10}
          arcOffset={{ dx: -18, dy: 0 }}
          cycle={cycle}
          visible={dropP > 0.75}
          reducedMotion={reducedMotion}
        />
        <g opacity={prodAP}>
          <SkeletalFormula graph={productGraph} scale={scale} x={cx} y={drawTop - bounds.y} />
          <text x={cx} y={drawTop + bounds.height + NAME_BASELINE} fontSize={15} fontFamily="var(--font-sans)" fill={INK} textAnchor="middle">
            {unit8Name(product.smiles ?? '')}
          </text>
        </g>
      </g>

      <g
        role="button"
        tabIndex={0}
        aria-label="Focus Route B DIBAL-H reduction"
        className={motionStyles.clickable}
        opacity={bOpacity}
        onClick={() => onSelectRoute(1)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onSelectRoute(1)
          }
        }}
      >
        {focusRoute === 1 && (
          <rect
            x={EDGE - 4}
            y={captionB - 4}
            width={W - 2 * EDGE + 8}
            height={rowBLayout.height + CAPTION_H + CAPTION_GAP + 8}
            rx={10}
            fill="var(--accent-soft)"
            fillOpacity={0.22}
            stroke={ACCENT}
            strokeWidth={1.3}
          />
        )}
        <text x={EDGE} y={captionB + 12} fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill={focusRoute === 1 ? ACCENT : INK}>
          Route B: DIBAL-H
        </text>
        <RowDrawing
          row={rowBLayout}
          top={rowB}
          scale={scale}
          progress={progress}
          startWindow={0.55}
          endWindow={0.96}
          cycle={cycle}
          pulseWave={pulseWave}
          reducedMotion={reducedMotion}
        />
      </g>
    </g>
  )
}

function hintForStep(index: number, focusRoute: number | null): string {
  if (index === 0) {
    return focusRoute === 0
      ? 'Primary alcohol oxidises to an aldehyde.'
      : focusRoute === 1
        ? 'Secondary alcohol oxidises to a ketone.'
        : 'Click either alcohol oxidation path or press Run route.'
  }
  if (index === 1) return 'Volatile alcohol vapours dehydrogenate over Ag or Cu, releasing H₂.'
  if (index === 2) return 'Ozonolysis cleaves C=C into carbonyl products using O₃ then Zn/H₂O.'
  if (index === 3) {
    return focusRoute === 0
      ? 'Hydration of ethyne yields ethanal.'
      : focusRoute === 1
        ? 'Hydration of an internal alkyne yields a ketone.'
        : 'Click ethyne or but-2-yne hydration to spotlight that route.'
  }
  if (index === 4) return 'Rosenmund reduction stops at the aldehyde on Pd–BaSO₄.'
  return focusRoute === 0
    ? 'Stephen reduction: nitrile → imine (SnCl₂ + HCl) → aldehyde (H₃O⁺).'
    : focusRoute === 1
      ? 'DIBAL-H reduces nitriles selectively at low temperature, followed by H₂O.'
      : 'Click Route A or Route B to compare nitrile reductions.'
}

export function CarbonylRoutesScrolly({ step, reducedMotion }: CarbonylRoutesScrollyProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const index = Math.min(ROUTE_STEPS.length - 1, Math.max(0, Math.round(step)))
  const [replayTick, setReplayTick] = useState(0)
  const [focusState, setFocusState] = useState<{ step: number; route: number | null }>({
    step: index,
    route: null,
  })
  const focusRoute = focusState.step === index ? focusState.route : null

  const toggleRoute = (routeIdx: number) => {
    setFocusState((prev) => ({
      step: index,
      route: prev.step === index && prev.route === routeIdx ? null : routeIdx,
    }))
  }

  const progress = useProgressPlay(`${index}-${replayTick}`, reducedMotion, 1.2)
  const cycle = useAmbientCycle(isActive, reducedMotion, 2.8, 0.35)
  const pulseWave = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)

  const stepData = ROUTE_STEPS[index]
  const slots = slotsFor(stepData.columns.length)
  const stacked = index === 0
  const isStep6 = index === ROUTE_STEPS.length - 1

  const columns = stepData.columns.map((blocks, c) => {
    const slot = slots[c]
    const placed = blocks.map((block) => {
      const scheme = routeScheme(block.sequence)
      const height = stacked ? stackLayout(block).height : LABEL_H + reactionSchemeSize(scheme, slot.width).height
      return { block, scheme, height }
    })
    const total = placed.reduce((sum, p) => sum + p.height, 0) + GAP * (placed.length - 1)
    return { placed, top: (H - total) / 2 }
  })

  const multiRoute = index === 0 || index === 3 || index === 5
  const routeButtons =
    index === 0
      ? ['Primary', 'Secondary']
      : index === 3
        ? ['Ethyne', 'But-2-yne']
        : index === 5
          ? ['Stephen', 'DIBAL-H']
          : []

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Preparation of aldehydes and ketones, Step ${index + 1} of ${ROUTE_STEPS.length}`}
        data-step={index}
        className={motionStyles.scrollySvg}
      >
        {isStep6 ? (
          <Step6
            scale={step6Scale()}
            progress={progress}
            cycle={cycle}
            pulseWave={pulseWave}
            reducedMotion={reducedMotion}
            focusRoute={focusRoute}
            onSelectRoute={toggleRoute}
          />
        ) : (
          columns.map((column, c) => {
            const slot = slots[c]
            let y = column.top
            return column.placed.map((p, i) => {
              const top = y
              y += p.height + GAP
              const routeIdx = stacked ? c : i
              const isHighlighted = focusRoute === routeIdx
              const isDimmed = focusRoute !== null && !isHighlighted
              if (stacked) {
                return (
                  <StackedBlock
                    key={`${c}-${i}`}
                    block={p.block}
                    cx={slot.x + slot.width / 2}
                    top={top}
                    progress={progress}
                    cycle={cycle}
                    pulseWave={pulseWave}
                    reducedMotion={reducedMotion}
                    highlighted={isHighlighted}
                    dimmed={isDimmed}
                    onSelect={() => toggleRoute(routeIdx)}
                  />
                )
              }
              const schemeLayout = layoutReactionScheme(p.scheme, slot.width)
              const blockCount = column.placed.length
              const winStart = blockCount > 1 ? i * 0.38 : 0
              const winEnd = blockCount > 1 ? 0.62 + i * 0.38 : 1
              const localP = smooth01(segmentProgress(progress, winStart, winEnd))
              const schemeY = top + LABEL_H
              const arrowItems = schemeLayout.items.filter((it) => it.kind === 'arrow')

              return (
                <g
                  key={`${c}-${i}`}
                  role={blockCount > 1 ? 'button' : undefined}
                  tabIndex={blockCount > 1 ? 0 : undefined}
                  aria-label={blockCount > 1 ? `Focus ${p.block.label}` : undefined}
                  className={blockCount > 1 ? motionStyles.clickable : undefined}
                  opacity={isDimmed ? 0.4 : 1}
                  onClick={blockCount > 1 ? () => toggleRoute(routeIdx) : undefined}
                  onKeyDown={
                    blockCount > 1
                      ? (e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            toggleRoute(routeIdx)
                          }
                        }
                      : undefined
                  }
                >
                  {isHighlighted && (
                    <rect
                      x={slot.x - 6}
                      y={top - 6}
                      width={slot.width + 12}
                      height={p.height + 12}
                      rx={12}
                      fill="var(--accent-soft)"
                      fillOpacity={0.24}
                      stroke={ACCENT}
                      strokeWidth={1.3}
                    />
                  )}
                  <text
                    x={slot.x}
                    y={top + 16}
                    fontSize={15}
                    fontWeight={isHighlighted ? 600 : 400}
                    fontFamily="var(--font-sans)"
                    fill={isHighlighted ? ACCENT : INK}
                  >
                    {p.block.label}
                  </text>
                  {!reducedMotion &&
                    arrowItems.map((arr, ai) => {
                      const cx = slot.x + arr.x + arr.width / 2
                      const ay = schemeY + arr.y
                      return (
                        <g key={`glow-${ai}`}>
                          <ellipse
                            cx={cx}
                            cy={ay - 20}
                            rx={Math.max(36, arr.width * 0.42)}
                            ry={14}
                            fill={ACCENT}
                            fillOpacity={0.14 * pulseWave * localP}
                          />
                          <ArrowTracers
                            x1={slot.x + arr.x + 4}
                            y1={ay}
                            x2={slot.x + arr.x + arr.width - 8}
                            y2={ay}
                            arcOffset={{ dx: 0, dy: -26 }}
                            cycle={cycle}
                            visible={localP > 0.45}
                            reducedMotion={reducedMotion}
                          />
                        </g>
                      )
                    })}
                  <ReactionScheme
                    sequence={p.scheme}
                    maxWidth={slot.width}
                    x={slot.x}
                    y={schemeY}
                    progress={localP}
                  />
                </g>
              )
            })
          })
        )}
      </svg>

      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>{hintForStep(index, focusRoute)}</p>
        <div className={motionStyles.scrollyBtnGroup}>
          {multiRoute && (
            <>
              <button
                type="button"
                className={motionStyles.scrollyBtn}
                aria-pressed={focusRoute === null}
                onClick={() => setFocusState({ step: index, route: null })}
              >
                Both
              </button>
              {routeButtons.map((label, rIdx) => (
                <button
                  key={label}
                  type="button"
                  className={motionStyles.scrollyBtn}
                  aria-pressed={focusRoute === rIdx}
                  onClick={() => toggleRoute(rIdx)}
                >
                  {label}
                </button>
              ))}
            </>
          )}
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            onClick={() => setReplayTick((t) => t + 1)}
          >
            Run route
          </button>
        </div>
      </div>
    </div>
  )
}
