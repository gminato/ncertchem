'use client'

import { useRef, useState } from 'react'
import { ReactionScheme, SkeletalFormula } from '@/components/organic'
import {
  lerp,
  quadPoint,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
} from '@/components/animations/c12-unit6/scrolly-motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'
import { useIsActive } from '@/components/simulation/useIsActive'
import { parseSmiles } from '@/lib/chem/molecule-parse'
import { SMath } from '@/lib/stable-math'
import {
  ACID_ROUTE_MOLECULES,
  ACID_ROUTE_ROW_GAP,
  ACID_ROUTE_SCALES,
  ACID_ROUTE_SCHEME_WIDTH,
  ACID_ROUTE_STEPS,
  ACID_ROUTE_VIEW_HEIGHT,
  ACID_ROUTE_VIEW_WIDTH,
  placeColumn,
  rowHeight,
  toSchemePath,
} from './acid-routes-steps'

export interface AcidRoutesScrollyProps {
  /** 0-based Step index from Scrolly. */
  step: number
  /** True when reduced motion is requested. */
  reducedMotion?: boolean
}

const STEP_HEADINGS = [
  'Oxidation of a 1° alcohol → carboxylic acid',
  'Side-chain oxidation on benzene → benzoic acid',
  'Nitrile hydrolysis through the amide (NH₃ ↑)',
  'Grignard reagent + dry ice (CO₂) → +1 carbon acid',
  'Acyl chloride and anhydride hydrolysis',
  'Ester hydrolysis: acidic vs basic workup',
] as const

/**
 * The six routes to a carboxylic acid, one reaction per Step. Steps with rows are drawn with the
 * shared ReactionScheme; Step 3 is a vertical column of skeletal molecules joined by down-arrows.
 */
export function AcidRoutesScrolly({ step, reducedMotion = false }: AcidRoutesScrollyProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const index = Math.min(Math.max(0, Math.round(step)), ACID_ROUTE_STEPS.length - 1)
  const [runTick, setRunTick] = useState(0)
  const [rowFocusState, setRowFocusState] = useState<{ step: number; idx: number | null }>({
    step: index,
    idx: null,
  })
  const activeRow = rowFocusState.step === index ? rowFocusState.idx : null

  const progress = useProgressPlay(`${index}-${runTick}`, reducedMotion, 1.25)
  const cycle = useAmbientCycle(isActive, reducedMotion, 2.8, 0.35)
  const pulse = reducedMotion ? 0 : (SMath.sin(cycle * Math.PI * 2) + 1) / 2

  const current = ACID_ROUTE_STEPS[index]
  const cx = ACID_ROUTE_VIEW_WIDTH / 2

  const paths = current.rows.map(toSchemePath)
  const heights = paths.map((path) => rowHeight(path))
  const contentHeight =
    heights.reduce((sum, h) => sum + h, 0) + ACID_ROUTE_ROW_GAP * Math.max(0, heights.length - 1)
  const firstTop = (ACID_ROUTE_VIEW_HEIGHT - contentHeight) / 2
  const tops = heights.map(
    (_, i) => firstTop + heights.slice(0, i).reduce((sum, h) => sum + h + ACID_ROUTE_ROW_GAP, 0),
  )
  const column = current.column ? placeColumn(current.column) : []

  const toggleRow = (idx: number) => {
    setRowFocusState((prev) => ({
      step: index,
      idx: prev.step === index && prev.idx === idx ? null : idx,
    }))
  }

  // Oxidation [O] trajectory for Steps 0 and 1
  const oxT = reducedMotion ? 0.5 : smooth01(segmentProgress(progress, 0.14, 0.72))
  const oxPt = quadPoint({ x: 158, y: 204 }, { x: cx, y: 146 }, { x: 402, y: 204 }, oxT)

  // Grignard CO₂ capture trajectory for Step 3
  const grigT = reducedMotion ? 0.75 : smooth01(segmentProgress(progress, 0.45, 0.92))
  const grigPt = quadPoint({ x: 162, y: 584 }, { x: 204, y: 554 }, { x: 244, y: 584 }, grigT)

  const rowCount = paths.length

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg
        className={motionStyles.scrollySvg}
        viewBox={`0 0 ${ACID_ROUTE_VIEW_WIDTH} ${ACID_ROUTE_VIEW_HEIGHT}`}
        role="img"
        aria-label={current.label}
        data-step={index}
      >
        {/* Top step heading */}
        <text
          x={cx}
          y={44}
          textAnchor="middle"
          fontSize={18}
          fontWeight={600}
          fontFamily="var(--font-sans)"
          fill="var(--fg)"
        >
          {STEP_HEADINGS[index]}
        </text>

        {/* Oxidation mechanism arc for Steps 0 and 1 */}
        {(index === 0 || index === 1) && (
          <g>
            <path
              d="M 158 204 Q 280 146 402 204"
              fill="none"
              stroke="var(--ox)"
              strokeWidth={2.2}
              strokeDasharray="6 5"
              className={reducedMotion ? undefined : motionStyles.flowDash}
            />
            <polygon points="406,208 394,204 401,195" fill="var(--ox)" />
            <circle
              cx={oxPt.x}
              cy={oxPt.y}
              r={18 + pulse * 1.6}
              fill="var(--surface)"
              stroke="var(--ox)"
              strokeWidth={2}
            />
            <text
              x={oxPt.x}
              y={oxPt.y + 1}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={15}
              fontWeight={700}
              fontFamily="var(--font-sans)"
              fill="var(--ox)"
            >
              [O]
            </text>
            <text
              x={cx}
              y={566}
              textAnchor="middle"
              fontSize={16}
              fontFamily="var(--font-sans)"
              fill="var(--fg-muted)"
            >
              {index === 0
                ? 'Primary –CH₂OH is oxidised all the way to –COOH'
                : 'Whole alkyl side chain (with benzylic H) becomes –COOH'}
            </text>
          </g>
        )}

        {/* ReactionScheme rows (Steps 0, 1, 3, 4, 5) */}
        {paths.map((path, i) => {
          const rowStart = rowCount > 1 ? i * 0.22 : 0.04
          const rowEnd = rowCount > 1 ? Math.min(1, rowStart + 0.56) : 0.9
          const rowP = reducedMotion ? 1 : segmentProgress(progress, rowStart, rowEnd)
          const rowOp = activeRow !== null && activeRow !== i ? 0.36 : 1
          const schemeX = (ACID_ROUTE_VIEW_WIDTH - ACID_ROUTE_SCHEME_WIDTH) / 2
          return (
            <g
              key={`${current.label}-${i}`}
              opacity={rowOp}
              className={rowCount > 1 ? motionStyles.clickable : undefined}
              onClick={rowCount > 1 ? () => toggleRow(i) : undefined}
            >
              {rowCount > 1 && (
                <rect
                  x={10}
                  y={tops[i] - 10}
                  width={ACID_ROUTE_VIEW_WIDTH - 20}
                  height={heights[i] + 20}
                  rx={12}
                  fill={activeRow === i ? 'var(--accent-soft)' : 'transparent'}
                  stroke={activeRow === i ? 'var(--accent)' : 'transparent'}
                  strokeWidth={1.5}
                />
              )}
              <ReactionScheme
                sequence={path}
                maxWidth={ACID_ROUTE_SCHEME_WIDTH}
                scales={ACID_ROUTE_SCALES}
                progress={rowP}
                x={schemeX}
                y={tops[i]}
              />
            </g>
          )
        })}

        {/* Vertical nitrile -> amide -> acid column (Step 2) */}
        {column.map(({ piece, top, height }, i) => {
          const pieceStart = i * 0.16
          const pieceP = reducedMotion ? 1 : smooth01(segmentProgress(progress, pieceStart, pieceStart + 0.3))
          if ('arrow' in piece) {
            const y1 = top
            const y2 = top + height
            const mid = (y1 + y2) / 2
            const curY2 = lerp(y1, y2, pieceP)
            const headOp = segmentProgress(pieceP, 0.65, 1)
            const hasNh3 = Boolean(piece.note?.includes('NH₃'))
            const nh3Rise = reducedMotion ? 0.6 : (cycle + 0.3) % 1
            const nh3Pt = quadPoint(
              { x: 454, y: mid + 24 },
              { x: 468, y: mid },
              { x: 456, y: mid - 30 },
              nh3Rise,
            )
            return (
              <g key={`arrow-${i}`} opacity={lerp(0.15, 1, pieceP)}>
                <line
                  x1={cx}
                  x2={cx}
                  y1={y1}
                  y2={Math.max(y1, curY2 - 9)}
                  stroke="var(--fg-muted)"
                  strokeWidth={2}
                  strokeLinecap="round"
                />
                {headOp > 0.05 && (
                  <path
                    d={`M ${cx - 6} ${curY2 - 9} L ${cx} ${curY2} L ${cx + 6} ${curY2 - 9}`}
                    fill="none"
                    stroke="var(--fg-muted)"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity={headOp}
                  />
                )}
                <text
                  x={cx + 14}
                  y={mid}
                  dominantBaseline="central"
                  fontSize={14}
                  fontFamily="var(--font-sans)"
                  fill="var(--fg)"
                >
                  {piece.arrow}
                </text>
                {piece.note && (
                  <text
                    x={cx + 14}
                    y={mid + 20}
                    dominantBaseline="central"
                    fontSize={14}
                    fontWeight={600}
                    fontFamily="var(--font-sans)"
                    fill="var(--accent)"
                  >
                    {piece.note}
                  </text>
                )}
                {hasNh3 && pieceP > 0.45 && (
                  <g opacity={reducedMotion ? 0.9 : SMath.sin(nh3Rise * Math.PI) * 0.95}>
                    <rect
                      x={nh3Pt.x - 32}
                      y={nh3Pt.y - 14}
                      width={64}
                      height={28}
                      rx={14}
                      fill="var(--surface)"
                      stroke="var(--accent)"
                      strokeWidth={1.6}
                    />
                    <text
                      x={nh3Pt.x}
                      y={nh3Pt.y + 1}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize={14}
                      fontWeight={700}
                      fontFamily="var(--font-sans)"
                      fill="var(--accent)"
                    >
                      NH₃ ↑
                    </text>
                  </g>
                )}
              </g>
            )
          }

          const molFocus = activeRow !== null && activeRow !== i ? 0.36 : 1
          return (
            <g
              key={`mol-${i}`}
              opacity={lerp(0.15, 1, pieceP) * molFocus}
              className={motionStyles.clickable}
              onClick={() => toggleRow(i)}
            >
              <SkeletalFormula
                graph={parseSmiles(ACID_ROUTE_MOLECULES[piece.mol].smiles)}
                scale={ACID_ROUTE_SCALES[0]}
                x={cx}
                y={top + height / 2}
                highlightAtoms={piece.highlight}
              />
            </g>
          )
        })}

        {/* Grignard + dry ice CO₂ nucleophilic capture panel (Step 3) */}
        {index === 3 && (
          <g opacity={smooth01(segmentProgress(progress, 0.35, 0.78))}>
            <rect
              x={28}
              y={516}
              width={504}
              height={132}
              rx={14}
              fill="var(--surface-raised)"
              stroke="var(--border)"
              strokeWidth={1.2}
            />
            <text
              x={cx}
              y={542}
              textAnchor="middle"
              fontSize={15}
              fontWeight={600}
              fontFamily="var(--font-sans)"
              fill="var(--fg)"
            >
              Dry-ice CO₂ capture: nucleophilic attack on C=O
            </text>

            <text
              x={108}
              y={598}
              textAnchor="middle"
              fontSize={16}
              fontWeight={600}
              fontFamily="var(--font-sans)"
              fill="var(--red)"
            >
              C₄H₉–MgBr
            </text>
            <text
              x={108}
              y={622}
              textAnchor="middle"
              fontSize={14}
              fontFamily="var(--font-sans)"
              fill="var(--delta-minus)"
            >
              R δ− nucleophile
            </text>

            <path
              d="M 162 584 Q 204 554 244 584"
              fill="none"
              stroke="var(--e-arrow)"
              strokeWidth={2}
              strokeDasharray="5 4"
              className={reducedMotion ? undefined : motionStyles.flowDash}
            />
            <circle cx={grigPt.x} cy={grigPt.y} r={5} fill="var(--e-arrow)" />

            <text
              x={278}
              y={598}
              textAnchor="middle"
              fontSize={16}
              fontWeight={700}
              fontFamily="var(--font-sans)"
              fill="var(--accent)"
            >
              O=C=O
            </text>
            <text
              x={278}
              y={622}
              textAnchor="middle"
              fontSize={14}
              fontFamily="var(--font-sans)"
              fill="var(--delta-plus)"
            >
              C δ+ electrophile
            </text>

            <line x1={322} y1={594} x2={372} y2={594} stroke="var(--fg-muted)" strokeWidth={2} />
            <polygon points="378,594 366,588 366,600" fill="var(--fg-muted)" />
            <text
              x={348}
              y={578}
              textAnchor="middle"
              fontSize={14}
              fontFamily="var(--font-sans)"
              fill="var(--fg-muted)"
            >
              H₃O⁺
            </text>

            <text
              x={452}
              y={598}
              textAnchor="middle"
              fontSize={16}
              fontWeight={600}
              fontFamily="var(--font-sans)"
              fill="var(--fg)"
            >
              C₄H₉–COOH
            </text>
            <text
              x={452}
              y={622}
              textAnchor="middle"
              fontSize={14}
              fontWeight={600}
              fontFamily="var(--font-sans)"
              fill="var(--accent)"
            >
              +1 carbon added
            </text>
          </g>
        )}

        <title>{current.label}</title>
      </svg>

      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>
          {rowCount > 1
            ? 'Click any row to highlight that pathway.'
            : index === 2
              ? 'Click a stage to inspect nitrile → amide → acid.'
              : 'Run synthesis to trace the conversion.'}
        </p>
        <div className={motionStyles.scrollyBtnGroup}>
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            onClick={() => setRunTick((t) => t + 1)}
          >
            Run synthesis
          </button>
        </div>
      </div>
    </div>
  )
}
