'use client'

import { useRef, useState } from 'react'
import { SkeletalFormula, along, boundingBox, drawingFrame, freeAngle, layout2D, shrinkFor, type Frame } from '@/components/organic'
import { ROLE_TONE } from '@/components/vocab/organic6'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  lerp,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
} from '@/components/animations/c12-unit6/scrolly-motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'
import { classifyHalideSmiles } from '@/lib/chem/haloalkanes'
import type { MolGraph } from '@/lib/chem/molecule-graph'
import { parseSmiles } from '@/lib/chem/molecule-parse'
import { describeStep, clampStep, FRAME_ATTACH, FRAME_SMILES } from './halide-classes-steps'
import { SMath } from '@/lib/stable-math'

export interface HalideClassesProps {
  /** 0-based Step index from the Scrolly. */
  step: number
  /** Jumps directly to the settled final state when reduced motion is preferred. */
  reducedMotion: boolean
}

const W = 580
const H = 400

/** A drawing fills at most this share of its column (the visual bar: 60 to 75 %). */
const FILL = 0.66
/** Atom labels are 0.36 × scale: 40 gives 14-unit labels, which render at 13 px or more in a 3-column panel (R4). */
const MIN_SCALE = 40
const MAX_SCALE = 96
/** Highlight wash radius in scale units: small, so it sits under the carbon and not over a C=C stroke (A3). */
const WASH = 0.24

const FRAME = parseSmiles(FRAME_SMILES)

const LAYOUT = {
  1: { cy: 150, maxH: 230, nameY: 300, classY: 328, formulaY: 354, badgeY: 382, font: 16, formulaFont: 15 },
  2: { cy: 112, maxH: 196, nameY: 236, classY: 262, formulaY: 288, badgeY: 318, font: 15, formulaFont: 14 },
  3: { cy: 112, maxH: 196, nameY: 236, classY: 262, formulaY: 288, badgeY: 318, font: 14, formulaFont: 14 },
} as const

/** The scale at which this molecule's skeleton fills its column, kept between the label floor and the cap. */
function fitScale(graph: MolGraph, colW: number, maxH: number): number {
  const box = boundingBox(layout2D(graph))
  const fit = Math.min(MAX_SCALE, (FILL * colW) / Math.max(box.width, 1), maxH / Math.max(box.height, 1))
  return Math.max(MIN_SCALE, Math.round(fit))
}

/** Position of the Br attachment (interpolated when sliding from `fromAtom` to `atom`). */
function bromineCoords(frame: Frame, atom: number, scale: number, fromAtom: number | undefined, slideT: number) {
  const p1 = frame.points[atom]
  const th1 = freeAngle(frame.points, frame.adj, atom, [])
  const q1 = { x: p1.x + scale * SMath.cos(th1), y: p1.y + scale * SMath.sin(th1) }
  if (fromAtom === undefined || slideT >= 1) {
    return { p: p1, q: q1, dist: scale }
  }
  const p0 = frame.points[fromAtom]
  const th0 = freeAngle(frame.points, frame.adj, fromAtom, [])
  const q0 = { x: p0.x + scale * SMath.cos(th0), y: p0.y + scale * SMath.sin(th0) }
  const p = { x: lerp(p0.x, p1.x, slideT), y: lerp(p0.y, p1.y, slideT) }
  const q = { x: lerp(q0.x, q1.x, slideT), y: lerp(q0.y, q1.y, slideT) }
  const dist = Math.max(1, Math.hypot(q.x - p.x, q.y - p.y))
  return { p, q, dist }
}

/** The bromine of a frame panel: drawn like SkeletalFormula draws a halogen, on the frame's own atom positions. */
function BromineOnFrame({
  frame,
  atom,
  scale,
  fromAtom,
  slideT,
  growT,
}: {
  frame: Frame
  atom: number
  scale: number
  fromAtom?: number
  slideT: number
  growT: number
}) {
  const { p, q, dist } = bromineCoords(frame, atom, scale, fromAtom, slideT)
  const targetRatio = 1 - shrinkFor('Br', scale) / dist
  const end = along(p, q, lerp(0.18, targetRatio, growT))
  const textPt = along(p, q, lerp(0.55, 1, growT))
  return (
    <g>
      <line
        x1={p.x}
        y1={p.y}
        x2={end.x}
        y2={end.y}
        stroke="var(--fg)"
        strokeWidth={Math.max(1.6, 0.045 * scale)}
        strokeLinecap="round"
        opacity={Math.min(1, growT * 2.5)}
      />
      <text
        x={textPt.x}
        y={textPt.y}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={Math.round(0.36 * scale)}
        fontFamily="var(--font-sans)"
        fill="var(--atom-hal)"
        opacity={smooth01(segmentProgress(growT, 0.25, 0.9))}
      >
        Br
      </text>
    </g>
  )
}

/** One scale for every panel of a frame Step, fitted to the frame plus the bromine on each of its atoms. */
function fitFrame(attach: readonly number[], colW: number, maxH: number): number {
  const unit = drawingFrame(FRAME, 1)
  const pts = [...unit.points]
  for (const atom of attach) {
    const p = unit.points[atom]
    const th = freeAngle(unit.points, unit.adj, atom, [])
    pts.push({ x: p.x + SMath.cos(th), y: p.y + SMath.sin(th) })
  }
  const xs = pts.map((p) => p.x)
  const ys = pts.map((p) => p.y)
  const w = Math.max(...xs) - Math.min(...xs) + 1
  const h = Math.max(...ys) - Math.min(...ys) + 1
  return Math.max(MIN_SCALE, Math.round(Math.min(MAX_SCALE, (FILL * colW) / w, maxH / h)))
}

function hybridisationText(h: 'sp3' | 'sp2'): string {
  return h === 'sp3' ? 'sp³' : 'sp²'
}

export function HalideClasses({ step, reducedMotion }: HalideClassesProps) {
  const s = clampStep(step)
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const [replayTick, setReplayTick] = useState(0)
  const [selection, setSelection] = useState<{ step: number; card: number | null; spotlight: boolean }>({
    step: s,
    card: null,
    spotlight: false,
  })

  const activeCard = selection.step === s ? selection.card : null
  const spotlight = selection.step === s ? selection.spotlight : false

  const enterProgress = useProgressPlay(`${s}-${replayTick}`, reducedMotion, 0.95)
  const pulsePhase = useAmbientCycle(isActive, reducedMotion, 2.8, 0.25)
  const pulseWave = reducedMotion ? 0 : SMath.sin(pulsePhase * Math.PI * 2)

  const panels = describeStep(s)
  const count = panels.length as 1 | 2 | 3
  const layout = LAYOUT[count]
  const colW = W / count
  const attach = FRAME_ATTACH[s] as readonly number[] | undefined
  const frameScale = attach ? fitFrame(attach, colW, layout.maxH) : 0
  const label = panels.map((p) => `${p.name}, ${p.classLabel}`).join('; ')
  const slideFrom = s === 1 ? FRAME_ATTACH[0][0] : undefined
  const slideT = s === 1 ? smooth01(segmentProgress(enterProgress, 0.08, 0.85)) : 1

  const toggleCard = (i: number) => {
    setSelection((prev) => ({
      step: s,
      card: prev.step === s && prev.card === i ? null : i,
      spotlight: prev.step === s ? prev.spotlight : false,
    }))
  }

  const toggleSpotlight = () => {
    setSelection((prev) => ({
      step: s,
      card: prev.step === s ? prev.card : null,
      spotlight: prev.step === s ? !prev.spotlight : true,
    }))
  }

  const focusedPanel = activeCard !== null ? panels[activeCard] : panels[0]
  const focusedClass = classifyHalideSmiles(focusedPanel.smiles).halides[0]
  const hintText =
    spotlight || activeCard !== null
      ? `${focusedPanel.name}: C–X carbon is ${hybridisationText(focusedClass.hybridisation)}${
          focusedClass.decidingNeighbour !== null ? ', next to an sp² carbon' : ''
        }.`
      : 'Click any structure to inspect its C–X carbon, or spotlight sp³ / sp².'

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        role="img"
        aria-label={label}
        className={motionStyles.scrollySvg}
      >
        {panels.map((p, i) => {
          const cx = colW * (i + 0.5)
          const graph = attach ? FRAME : p.graph
          const scale = attach ? frameScale : fitScale(p.graph, colW, layout.maxH)
          const wash = attach ? [attach[i]] : p.highlight
          const frame = drawingFrame(graph, scale)
          const classification = classifyHalideSmiles(p.smiles)

          const panelEnter = smooth01(segmentProgress(enterProgress, i * 0.12, 0.58 + i * 0.12))
          const isSelected = activeCard === i
          const dimFactor = activeCard !== null && !isSelected ? 0.42 : 1
          const panelOpacity = panelEnter * dimFactor
          const panelDy = reducedMotion ? 0 : lerp(8, 0, panelEnter)
          const growT = s === 0 ? smooth01(segmentProgress(enterProgress, 0.15, 0.78)) : 1
          const showRoles = spotlight || isSelected

          return (
            <g
              key={p.smiles}
              className={motionStyles.clickable}
              opacity={panelOpacity}
              transform={`translate(0, ${panelDy})`}
              role="button"
              tabIndex={0}
              aria-pressed={isSelected}
              aria-label={`Inspect ${p.name}, ${p.classLabel}`}
              onClick={() => toggleCard(i)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  toggleCard(i)
                }
              }}
            >
              {isSelected && (
                <rect
                  x={colW * i + 6}
                  y={8}
                  width={colW - 12}
                  height={H - 16}
                  rx={12}
                  fill="var(--accent-soft)"
                  fillOpacity={0.22}
                  stroke="var(--accent)"
                  strokeWidth={1.5}
                />
              )}
              <g transform={`translate(${cx}, ${layout.cy})`}>
                {wash.map((atom) => {
                  const pt =
                    slideFrom !== undefined && slideT < 1
                      ? {
                          x: lerp(frame.points[slideFrom].x, frame.points[atom].x, slideT),
                          y: lerp(frame.points[slideFrom].y, frame.points[atom].y, slideT),
                        }
                      : frame.points[atom]
                  const baseR = WASH * scale
                  const haloR = baseR * (1 + (reducedMotion ? 0 : 0.14 * pulseWave))
                  return (
                    <g key={`w-${atom}`}>
                      {!reducedMotion && (
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={baseR * (1.42 + 0.18 * pulseWave)}
                          fill="var(--highlight)"
                          opacity={0.24 - 0.1 * pulseWave}
                        />
                      )}
                      <circle cx={pt.x} cy={pt.y} r={haloR} fill="var(--highlight)" />
                    </g>
                  )
                })}
                {showRoles &&
                  !attach &&
                  classification.halides.map((h) => (
                    <g key={`role-${h.carbon}`}>
                      {h.decidingNeighbour !== null && (
                        <circle
                          cx={frame.points[h.decidingNeighbour].x}
                          cy={frame.points[h.decidingNeighbour].y}
                          r={WASH * scale * (1.45 + 0.08 * pulseWave)}
                          fill="none"
                          stroke={ROLE_TONE.sp2}
                          strokeWidth={2.2}
                          strokeDasharray="5 4"
                        />
                      )}
                      <circle
                        cx={frame.points[h.carbon].x}
                        cy={frame.points[h.carbon].y}
                        r={WASH * scale * (1.45 + 0.08 * pulseWave)}
                        fill="none"
                        stroke={ROLE_TONE[h.hybridisation]}
                        strokeWidth={2.5}
                      />
                    </g>
                  ))}
                {showRoles && attach && (
                  <circle
                    cx={
                      slideFrom !== undefined && slideT < 1
                        ? lerp(frame.points[slideFrom].x, frame.points[attach[i]].x, slideT)
                        : frame.points[attach[i]].x
                    }
                    cy={
                      slideFrom !== undefined && slideT < 1
                        ? lerp(frame.points[slideFrom].y, frame.points[attach[i]].y, slideT)
                        : frame.points[attach[i]].y
                    }
                    r={WASH * scale * (1.45 + 0.08 * pulseWave)}
                    fill="none"
                    stroke={ROLE_TONE.sp3}
                    strokeWidth={2.5}
                  />
                )}
                <SkeletalFormula
                  graph={graph}
                  scale={scale}
                  overlay={
                    attach ? (
                      <BromineOnFrame
                        frame={frame}
                        atom={attach[i]}
                        scale={scale}
                        fromAtom={slideFrom}
                        slideT={slideT}
                        growT={growT}
                      />
                    ) : undefined
                  }
                />
              </g>
              <text x={cx} y={layout.nameY} textAnchor="middle" fontSize={layout.font} fill="var(--fg)">
                {p.name}
              </text>
              <text x={cx} y={layout.classY} textAnchor="middle" fontSize={layout.font} fill="var(--accent)">
                {p.classLabel}
              </text>
              <text x={cx} y={layout.formulaY} textAnchor="middle" fontSize={layout.formulaFont} fill="var(--fg-muted)">
                {p.formula}
              </text>
              {showRoles && (
                <text
                  x={cx}
                  y={layout.badgeY}
                  textAnchor="middle"
                  fontSize={14}
                  fontWeight={600}
                  fill={ROLE_TONE[classification.halides[0].hybridisation]}
                >
                  {`C–X: ${hybridisationText(classification.halides[0].hybridisation)}${
                    classification.halides[0].decidingNeighbour !== null ? ' · next: sp²' : ''
                  }`}
                </text>
              )}
            </g>
          )
        })}
      </svg>

      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>{hintText}</p>
        <div className={motionStyles.scrollyBtnGroup}>
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            aria-pressed={spotlight}
            onClick={toggleSpotlight}
          >
            Spotlight sp³ / sp²
          </button>
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            onClick={() => setReplayTick((t) => t + 1)}
          >
            Replay
          </button>
        </div>
      </div>
    </div>
  )
}
