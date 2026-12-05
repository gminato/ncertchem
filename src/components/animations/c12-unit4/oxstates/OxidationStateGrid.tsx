'use client'

import { SERIES_TONE } from '@/components/vocab/dblock/tones'
import { P_BLOCK_STEP_OF_TWO_EXAMPLE } from '@/lib/chem/dblock-series-data'
import {
  METALS,
  MN_RUNGS,
  MN_TOKEN_SUBSHELLS,
  STATE_ROWS,
  endNotes,
  getOxStateStep,
  gridCells,
  group6Cells,
  mnRemovedTokens,
  mnRungs,
  stateCounts,
} from './oxstates-steps'
import { easeOutCubic, staggerProgress, subProgress, useStepSweep } from '../shared/motion'
import stageStyles from '@/components/animations/c12-stage.module.css'

export interface OxidationStateGridProps {
  /** 0-based Step index from Scrolly. */
  step: number
  reducedMotion?: boolean
}

const W = 580
const H = 500

/* Grid (Steps 1 to 3): ten metal columns, charges +7 (top) to +1. */
const COL_X0 = 64
const COL_W = 50
const CELL_W = 44
const CELL_H = 28
const ROW_TOP = 56
const ROW_STEP = 34
const BAR_BASE = 404
const BAR_UNIT = 13
const BAR_W = 22

/* Ladders (Steps 4 to 6). */
const AXIS_X = 60
const AXIS_TOP = 60
const AXIS_BOTTOM = 380
const UNIT = 40

const TEXT = { fontSize: 14, fill: 'var(--fg)' } as const
const MUTED = { fontSize: 14, fill: 'var(--fg-muted)' } as const

function colX(i: number): number {
  return COL_X0 + COL_W / 2 + i * COL_W
}

function rowY(state: number): number {
  return ROW_TOP + (7 - state) * ROW_STEP
}

/** y of a charge on the shared ladder scale (0 at the bottom, 8 at the top). */
function ladderY(state: number): number {
  return AXIS_BOTTOM - state * UNIT
}

function Grid({ fill, animateFill, sweep }: { fill: boolean; animateFill: boolean; sweep: number }) {
  const counts = stateCounts()
  const tone = SERIES_TONE['3d']
  return (
    <g>
      {METALS.map((metal, i) => {
        const cx = colX(i)
        const cells = gridCells(metal)
        const common = new Set(cells.filter((c) => c.common).map((c) => c.state))
        const filled = new Set(cells.map((c) => c.state))
        const colP = animateFill ? easeOutCubic(staggerProgress(sweep, i, METALS.length, 0.34)) : 1
        const ledgerP = !fill ? easeOutCubic(staggerProgress(sweep, i, METALS.length, 0.35)) : 1
        const barH = counts[i]! * BAR_UNIT * (animateFill ? colP : 1)

        return (
          <g key={metal} opacity={ledgerP}>
            <text x={cx} y={ROW_TOP - 12} textAnchor="middle" {...TEXT} fontWeight={600}>
              {metal}
            </text>
            <g>
              {STATE_ROWS.map((state) => {
                const y = rowY(state)
                const isFilled = fill && filled.has(state)
                const isCommon = common.has(state)
                return (
                  <g key={state}>
                    <rect
                      x={cx - CELL_W / 2}
                      y={y}
                      width={CELL_W}
                      height={CELL_H}
                      rx={6}
                      fill="none"
                      stroke="var(--border)"
                      strokeWidth={1}
                    />
                    {isFilled && (
                      <rect
                        x={cx - CELL_W / 2}
                        y={y}
                        width={CELL_W}
                        height={CELL_H}
                        rx={6}
                        fill={tone}
                        fillOpacity={colP}
                        stroke={isCommon ? 'var(--fg)' : tone}
                        strokeWidth={isCommon ? 3 : 1}
                        strokeOpacity={colP}
                      />
                    )}
                  </g>
                )
              })}
              {counts && fill && (
                <rect
                  x={cx - BAR_W / 2}
                  y={BAR_BASE - barH}
                  width={BAR_W}
                  height={Math.max(0, barH)}
                  rx={3}
                  fill={tone}
                  fillOpacity={0.55}
                />
              )}
            </g>
            {counts && fill && (
              <text
                x={cx}
                y={BAR_BASE - counts[i]! * BAR_UNIT - 6}
                textAnchor="middle"
                {...TEXT}
                opacity={subProgress(colP, 0.55, 1)}
              >
                {counts[i]}
              </text>
            )}
          </g>
        )
      })}
      {counts && fill && (
        <text x={52} y={BAR_BASE - 4} textAnchor="end" {...MUTED} opacity={animateFill ? subProgress(sweep, 0.1, 0.4) : 1}>
          states
        </text>
      )}
      {STATE_ROWS.map((state) => (
        <text key={state} x={52} y={rowY(state) + CELL_H / 2 + 5} textAnchor="end" {...TEXT}>
          {`+${state}`}
        </text>
      ))}
    </g>
  )
}

function EndsFrame({ sweep }: { sweep: number }) {
  const frameP = easeOutCubic(subProgress(sweep, 0.05, 0.65))
  const noteP = easeOutCubic(subProgress(sweep, 0.5, 0.95))
  return (
    <g>
      {['Sc', 'Zn'].map((metal) => {
        const i = METALS.indexOf(metal as (typeof METALS)[number])
        const cx = colX(i)
        return (
          <rect
            key={metal}
            x={cx - COL_W / 2 + 2}
            y={ROW_TOP - 28}
            width={COL_W - 4}
            height={BAR_BASE - ROW_TOP + 32}
            rx={8}
            fill="var(--accent)"
            fillOpacity={0.07 * frameP}
            stroke="var(--accent)"
            strokeWidth={2}
            strokeDasharray="5 4"
            strokeOpacity={frameP}
          />
        )
      })}
      {endNotes().map((note, k) => (
        <text
          key={note.symbol}
          x={k === 0 ? COL_X0 : 564}
          y={446}
          textAnchor={k === 0 ? 'start' : 'end'}
          {...TEXT}
          opacity={noteP}
        >
          {`${note.symbol} ${note.config}: only +${note.state}`}
        </text>
      ))}
    </g>
  )
}

function MnLadder({ sweep }: { sweep: number }) {
  const tone = SERIES_TONE['3d']
  const tokenX = (j: number) => 112 + j * 28
  const rungs = mnRungs()
  const axisP = easeOutCubic(subProgress(sweep, 0, 0.35))
  const noteP = easeOutCubic(subProgress(sweep, 0.65, 1))

  return (
    <g>
      <text x={48} y={40} {...TEXT} fontWeight={600}>
        Mn
      </text>
      <text x={tokenX(0.5)} y={40} textAnchor="middle" {...MUTED}>
        4s
      </text>
      <text x={tokenX(4)} y={40} textAnchor="middle" {...MUTED}>
        3d
      </text>
      {rungs.map((rung, i) => {
        const p = easeOutCubic(staggerProgress(sweep, i, rungs.length, 0.38))
        const cy = 96 + i * 56
        const removed = mnRemovedTokens(rung.state)
        return (
          <g key={rung.state} opacity={p} transform={`translate(0 ${(1 - p) * 8})`}>
            <text x={84} y={cy + 5} textAnchor="end" {...TEXT}>
              {`+${rung.state}`}
            </text>
            {MN_TOKEN_SUBSHELLS.map((sub, j) => {
              const isGone = j < removed
              const fillColour = sub === '4s' ? 'var(--accent)' : tone
              const leaveP = isGone ? easeOutCubic(subProgress(p, 0.2, 0.9)) : 0
              return (
                <g key={j}>
                  <circle
                    cx={tokenX(j)}
                    cy={cy}
                    r={10 * (1 - 0.15 * leaveP)}
                    fill={fillColour}
                    fillOpacity={1 - leaveP}
                    stroke={isGone ? 'var(--fg-subtle)' : fillColour}
                    strokeWidth={isGone ? 1.5 : 1}
                    strokeDasharray={isGone && leaveP > 0.4 ? '3 3' : undefined}
                  />
                </g>
              )
            })}
            <text x={312} y={cy + 5} {...TEXT}>
              {`${rung.label}  ${rung.config}`}
            </text>
          </g>
        )
      })}
      <line
        x1={96}
        y1={96}
        x2={96}
        y2={376}
        stroke="var(--border)"
        strokeWidth={2}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - axisP}
      />
      <text x={48} y={440} {...MUTED} opacity={noteP}>
        Each rung removes one more token; dashed tokens have gone.
      </text>
    </g>
  )
}

function Axis() {
  return (
    <g>
      <line x1={AXIS_X} y1={AXIS_TOP} x2={AXIS_X} y2={AXIS_BOTTOM} stroke="var(--border)" strokeWidth={1.5} />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
        <g key={s}>
          <line x1={AXIS_X - 5} y1={ladderY(s)} x2={AXIS_X} y2={ladderY(s)} stroke="var(--border)" />
          <text x={AXIS_X - 9} y={ladderY(s) + 5} textAnchor="end" {...MUTED}>
            {s}
          </text>
        </g>
      ))}
      <text x={48} y={40} {...MUTED}>
        oxidation state
      </text>
    </g>
  )
}

function TinLadder({ sweep }: { sweep: number }) {
  const mnX0 = 120
  const snX0 = 330
  const rungLength = 80
  const noteP = easeOutCubic(subProgress(sweep, 0.65, 1))
  return (
    <g>
      <Axis />
      {MN_RUNGS.map((s, i) => {
        const p = easeOutCubic(staggerProgress(subProgress(sweep, 0, 0.72), i, MN_RUNGS.length, 0.42))
        return (
          <g key={`mn${s}`} opacity={p}>
            <line
              x1={mnX0}
              x2={mnX0 + rungLength * p}
              y1={ladderY(s)}
              y2={ladderY(s)}
              stroke={SERIES_TONE['3d']}
              strokeWidth={4}
              strokeLinecap="round"
            />
            <text x={mnX0 + rungLength + 8} y={ladderY(s) + 5} {...TEXT} opacity={subProgress(p, 0.5, 1)}>
              {`+${s}`}
            </text>
          </g>
        )
      })}
      {P_BLOCK_STEP_OF_TWO_EXAMPLE.states.map((s, i) => {
        const p = easeOutCubic(
          staggerProgress(subProgress(sweep, 0.25, 0.9), i, P_BLOCK_STEP_OF_TWO_EXAMPLE.states.length, 0.55)
        )
        return (
          <g key={`sn${s}`} opacity={p}>
            <line
              x1={snX0}
              x2={snX0 + rungLength * p}
              y1={ladderY(s)}
              y2={ladderY(s)}
              stroke="var(--fg-muted)"
              strokeWidth={4}
              strokeLinecap="round"
            />
            <text x={snX0 + rungLength + 8} y={ladderY(s) + 5} {...TEXT} opacity={subProgress(p, 0.5, 1)}>
              {`+${s}`}
            </text>
          </g>
        )
      })}
      <text x={mnX0 + rungLength / 2} y={414} textAnchor="middle" {...TEXT} fontWeight={600}>
        Mn
      </text>
      <text x={snX0 + rungLength / 2} y={414} textAnchor="middle" {...TEXT} fontWeight={600}>
        {P_BLOCK_STEP_OF_TWO_EXAMPLE.symbol}
      </text>
      <text x={48} y={446} {...MUTED} opacity={noteP}>
        Mn: a rung at every unit. Sn: rungs two units apart.
      </text>
    </g>
  )
}

function Group6({ sweep }: { sweep: number }) {
  const cells = group6Cells()
  const titleP = easeOutCubic(subProgress(sweep, 0, 0.4))
  return (
    <g>
      <Axis />
      <text x={290} y={100} textAnchor="middle" {...TEXT} opacity={titleP}>
        The +6 state grows more stable down the group
      </text>
      {cells.map((cell, i) => {
        const p = easeOutCubic(staggerProgress(subProgress(sweep, 0.15, 0.95), i, cells.length, 0.5))
        const cx = 170 + i * 130
        const y = ladderY(6)
        return (
          <g key={cell.symbol} opacity={p} transform={`translate(0 ${(1 - p) * 10})`}>
            <line
              x1={cx - 45}
              x2={cx + 45}
              y1={y}
              y2={y}
              stroke={SERIES_TONE['3d']}
              strokeWidth={6}
              strokeLinecap="round"
            />
            <text x={cx} y={y - 12} textAnchor="middle" {...TEXT}>
              +6
            </text>
            <text x={cx} y={414} textAnchor="middle" {...TEXT} fontWeight={600}>
              {cell.symbol}
            </text>
            <text x={cx} y={436} textAnchor="middle" {...TEXT}>
              {cell.species}
            </text>
            <text x={cx} y={458} textAnchor="middle" {...MUTED}>
              {cell.strongOxidant ? 'strong oxidant' : 'not a strong oxidant'}
            </text>
          </g>
        )
      })}
    </g>
  )
}

export function OxidationStateGrid({ step, reducedMotion = false }: OxidationStateGridProps) {
  const s = getOxStateStep(step)
  const sweep = useStepSweep(step, reducedMotion, 1.2)
  const animateFill = s.fill && !s.ends && !s.mnLadder && !s.tinLadder && !s.group6

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Oxidation states of the first-row d-block metals" data-step={step} className={stageStyles.svg}>
      {s.mnLadder ? (
        <MnLadder sweep={sweep} />
      ) : s.tinLadder ? (
        <TinLadder sweep={sweep} />
      ) : s.group6 ? (
        <Group6 sweep={sweep} />
      ) : (
        <g>
          <Grid fill={s.fill} animateFill={animateFill} sweep={sweep} />
          {s.ends && <EndsFrame sweep={sweep} />}
        </g>
      )}
    </svg>
  )
}
