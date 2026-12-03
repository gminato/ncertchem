'use client'

import { useRef, useState } from 'react'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  lerp,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
} from '../motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'
import { SMath } from '@/lib/stable-math'
import { familyTreeStepVisual, type FamilyTreeVisual } from './isomer-steps'
import { TONE } from './ComplexDiagrams'

export interface IsomerFamilyTreeProps {
  step: number
  reducedMotion: boolean
}

const W = 540
const H = 450

const STRUCTURAL_CHIPS = [
  { name: 'Linkage', section: '5.4.3', cue: 'Swap donor atom' },
  { name: 'Coordination', section: '5.4.4', cue: 'Swap between metals' },
  { name: 'Ionisation', section: '5.4.5', cue: 'Swap with counter ion' },
  { name: 'Solvate', section: '5.4.6', cue: 'Water inside vs lattice' },
] as const

/** Miniature square planar cis/trans icon (no tiny text). */
function GeoThumb({ x, y }: { x: number; y: number }) {
  const drawMini = (cx: number, cy: number, trans: boolean) => {
    const r = 13
    const corners = [
      { dx: -r, dy: -r, isX: true },
      { dx: r, dy: -r, isX: !trans },
      { dx: r, dy: r, isX: trans },
      { dx: -r, dy: r, isX: false },
    ]
    return (
      <g>
        {corners.map((c, i) => (
          <line key={i} x1={cx} y1={cy} x2={cx + c.dx} y2={cy + c.dy} stroke={TONE.bond} strokeWidth={1.6} />
        ))}
        <circle cx={cx} cy={cy} r={4.5} fill={TONE.metal} />
        {corners.map((c, i) => (
          <circle key={`d-${i}`} cx={cx + c.dx} cy={cy + c.dy} r={4} fill={c.isX ? TONE.x : TONE.l} />
        ))}
      </g>
    )
  }
  return (
    <g>
      {drawMini(x + 20, y + 20, false)}
      {drawMini(x + 62, y + 20, true)}
    </g>
  )
}

/** Miniature mirror-image propeller icon (no tiny text). */
function OpticalThumb({ x, y }: { x: number; y: number }) {
  const drawProp = (cx: number, cy: number, flip: number) => (
    <g>
      <circle cx={cx} cy={cy} r={4.5} fill={TONE.metal} />
      <path
        d={`M ${cx} ${cy - 14} Q ${cx + flip * 16} ${cy - 8} ${cx + flip * 12} ${cy + 4}`}
        fill="none"
        stroke={TONE.en}
        strokeWidth={2.4}
        strokeLinecap="round"
      />
      <path
        d={`M ${cx - flip * 12} ${cy + 4} Q ${cx - flip * 10} ${cy + 16} ${cx + flip * 4} ${cy + 14}`}
        fill="none"
        stroke={TONE.en}
        strokeWidth={2.4}
        strokeLinecap="round"
      />
      <path
        d={`M ${cx} ${cy - 14} Q ${cx - flip * 16} ${cy - 6} ${cx - flip * 12} ${cy + 4}`}
        fill="none"
        stroke={TONE.accent}
        strokeWidth={2.2}
        strokeLinecap="round"
      />
    </g>
  )
  return (
    <g>
      {drawProp(x + 20, y + 20, 1)}
      <line x1={x + 41} y1={y + 4} x2={x + 41} y2={y + 36} stroke={TONE.muted} strokeWidth={1.6} strokeDasharray="3 3" />
      {drawProp(x + 62, y + 20, -1)}
    </g>
  )
}

/** Interpolates a point along the orthogonal 3-segment tree connector. */
function branchConnectorPoint(leftSide: boolean, t: number): { x: number; y: number } {
  const targetX = leftSide ? 136 : 404
  if (t <= 0.14) {
    return { x: 270, y: lerp(76, 96, t / 0.14) }
  }
  if (t <= 0.88) {
    return { x: lerp(270, targetX, (t - 0.14) / 0.74), y: 96 }
  }
  return { x: targetX, y: lerp(96, 112, (t - 0.88) / 0.12) }
}

export function IsomerFamilyTree({ step, reducedMotion }: IsomerFamilyTreeProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const [replayTick, setReplayTick] = useState(0)
  const [focusState, setFocusState] = useState<{ step: number; branch: FamilyTreeVisual | null }>({
    step,
    branch: null,
  })

  const stepVisual = familyTreeStepVisual(step)
  const visual = focusState.step === step && focusState.branch !== null ? focusState.branch : stepVisual

  const play = useProgressPlay(`${visual}-${replayTick}`, reducedMotion, 1.95)
  const cycle = useAmbientCycle(isActive && !reducedMotion, reducedMotion, 3.8, 0.35)
  const pulse = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * 2 * Math.PI)

  const stereoActive = visual === 'stereo'
  const structActive = visual === 'structural'
  const showStereoChips = visual === 'stereo' || visual === 'structural'
  const showStructChips = visual === 'structural'

  const rootReveal = smooth01(segmentProgress(play, 0, 0.28))
  const branchDraw = smooth01(segmentProgress(play, 0.14, 0.52))
  const leftPanelReveal = smooth01(segmentProgress(play, 0.28, 0.62))
  const rightPanelReveal = smooth01(segmentProgress(play, 0.32, 0.66))

  const stereoTargetOpacity = visual === 'overview' ? 0.55 : stereoActive ? 1 : 0.62
  const structTargetOpacity = visual === 'overview' ? 0.55 : structActive ? 1 : 0.48
  const stereoOpacity = reducedMotion ? stereoTargetOpacity : stereoTargetOpacity * (0.25 + 0.75 * leftPanelReveal)
  const structOpacity = reducedMotion ? structTargetOpacity : structTargetOpacity * (0.25 + 0.75 * rightPanelReveal)

  const leftPanelShiftY = reducedMotion ? 0 : lerp(6, 0, leftPanelReveal)
  const rightPanelShiftY = reducedMotion ? 0 : lerp(6, 0, rightPanelReveal)

  const toggleBranch = (target: 'stereo' | 'structural') => {
    setFocusState((prev) => {
      const current = prev.step === step && prev.branch !== null ? prev.branch : stepVisual
      return { step, branch: current === target ? stepVisual : target }
    })
    setReplayTick((t) => t + 1)
  }

  const activePulseDot =
    !reducedMotion && (stereoActive || structActive) ? branchConnectorPoint(stereoActive, cycle) : null

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        role="img"
        aria-label="Classification of coordination compound isomers into stereoisomers (geometrical and optical) and structural isomers (linkage, coordination, ionisation, and solvate)"
        className={motionStyles.scrollySvg}
      >
        {/* Top root card */}
        <g opacity={reducedMotion ? 1 : 0.35 + 0.65 * rootReveal}>
          <rect
            x={60}
            y={14}
            width={420}
            height={62}
            rx={12}
            fill={TONE.raised}
            stroke={TONE.accent}
            strokeWidth={2}
          />
          <text x={W / 2} y={40} textAnchor="middle" fontSize={17} fontWeight={700} fill={TONE.fg}>
            Same formula, different arrangement
          </text>
          <text x={W / 2} y={64} textAnchor="middle" fontSize={16} fill={TONE.muted}>
            Two principal isomer families
          </text>
        </g>

        {/* Branch connectors drawing outward */}
        <path
          d="M 270 76 L 270 96 L 136 96 L 136 112"
          fill="none"
          stroke={stereoActive ? TONE.accent : TONE.bond}
          strokeWidth={stereoActive ? 2.6 + 0.6 * pulse : 1.8}
          pathLength={1}
          strokeDasharray="1"
          strokeDashoffset={reducedMotion ? 0 : 1 - branchDraw}
          strokeLinecap="round"
        />
        <path
          d="M 270 76 L 270 96 L 404 96 L 404 112"
          fill="none"
          stroke={structActive ? TONE.b : TONE.bond}
          strokeWidth={structActive ? 2.6 + 0.6 * pulse : 1.8}
          pathLength={1}
          strokeDasharray="1"
          strokeDashoffset={reducedMotion ? 0 : 1 - branchDraw}
          strokeLinecap="round"
        />

        {activePulseDot && branchDraw > 0.92 && (
          <circle
            cx={activePulseDot.x}
            cy={activePulseDot.y}
            r={4.2}
            fill={stereoActive ? TONE.accent : TONE.b}
            opacity={0.7 + 0.3 * pulse}
          />
        )}

        {/* Left panel: Stereoisomers (clickable) */}
        <g
          opacity={stereoOpacity}
          transform={`translate(0 ${leftPanelShiftY.toFixed(1)})`}
          className={motionStyles.clickable}
          onClick={() => toggleBranch('stereo')}
        >
          <rect
            x={14}
            y={112}
            width={246}
            height={324}
            rx={12}
            fill={TONE.surface}
            stroke={stereoActive ? TONE.accent : TONE.bond}
            strokeWidth={stereoActive ? 2.4 + 0.5 * pulse : 1.4}
          />
          <rect
            x={14}
            y={112}
            width={246}
            height={60}
            rx={12}
            fill={TONE.accent}
            fillOpacity={stereoActive ? 0.14 + 0.06 * pulse : 0.06}
          />
          <text x={137} y={138} textAnchor="middle" fontSize={17} fontWeight={700} fill={TONE.fg}>
            Stereoisomers
          </text>
          <text x={137} y={160} textAnchor="middle" fontSize={16} fill={TONE.muted}>
            Same bonds, diff. space
          </text>

          {showStereoChips && (
            <g>
              {/* Geometrical chip */}
              <g opacity={reducedMotion ? 1 : 0.15 + 0.85 * smooth01(segmentProgress(play, 0.38, 0.72))}>
                <rect
                  x={26}
                  y={186}
                  width={222}
                  height={110}
                  rx={10}
                  fill={TONE.raised}
                  stroke={TONE.accent}
                  strokeWidth={stereoActive ? 1.8 : 1.4}
                />
                <text x={38} y={212} fontSize={17} fontWeight={700} fill={TONE.fg}>
                  Geometrical
                </text>
                <text x={236} y={212} textAnchor="end" fontSize={16} fontWeight={600} fill={TONE.accent}>
                  5.4.1
                </text>
                <text x={38} y={236} fontSize={16} fill={TONE.muted}>
                  cis / trans, fac / mer
                </text>
                <GeoThumb x={94} y={248} />
              </g>

              {/* Optical chip */}
              <g opacity={reducedMotion ? 1 : 0.15 + 0.85 * smooth01(segmentProgress(play, 0.54, 0.9))}>
                <rect
                  x={26}
                  y={310}
                  width={222}
                  height={110}
                  rx={10}
                  fill={TONE.raised}
                  stroke={TONE.en}
                  strokeWidth={stereoActive ? 1.8 : 1.4}
                />
                <text x={38} y={336} fontSize={17} fontWeight={700} fill={TONE.fg}>
                  Optical
                </text>
                <text x={236} y={336} textAnchor="end" fontSize={16} fontWeight={600} fill={TONE.en}>
                  5.4.2
                </text>
                <text x={38} y={360} fontSize={16} fill={TONE.muted}>
                  Mirror pair (d and l)
                </text>
                <OpticalThumb x={94} y={372} />
              </g>
            </g>
          )}
        </g>

        {/* Right panel: Structural isomers (clickable) */}
        <g
          opacity={structOpacity}
          transform={`translate(0 ${rightPanelShiftY.toFixed(1)})`}
          className={motionStyles.clickable}
          onClick={() => toggleBranch('structural')}
        >
          <rect
            x={276}
            y={112}
            width={250}
            height={324}
            rx={12}
            fill={TONE.surface}
            stroke={structActive ? TONE.b : TONE.bond}
            strokeWidth={structActive ? 2.4 + 0.5 * pulse : 1.4}
          />
          <rect
            x={276}
            y={112}
            width={250}
            height={60}
            rx={12}
            fill={TONE.b}
            fillOpacity={structActive ? 0.16 + 0.06 * pulse : 0.06}
          />
          <text x={401} y={138} textAnchor="middle" fontSize={17} fontWeight={700} fill={TONE.fg}>
            Structural isomers
          </text>
          <text x={401} y={160} textAnchor="middle" fontSize={16} fill={TONE.muted}>
            Different bonds
          </text>

          {showStructChips &&
            STRUCTURAL_CHIPS.map((chip, idx) => {
              const cy = 184 + idx * 60
              const chipP = smooth01(segmentProgress(play, 0.38 + idx * 0.1, 0.7 + idx * 0.09))
              return (
                <g key={chip.name} opacity={reducedMotion ? 1 : 0.1 + 0.9 * chipP}>
                  <rect
                    x={288}
                    y={cy}
                    width={226}
                    height={52}
                    rx={9}
                    fill={TONE.raised}
                    stroke={TONE.b}
                    strokeWidth={1.4}
                  />
                  <text x={298} y={cy + 22} fontSize={16} fontWeight={700} fill={TONE.fg}>
                    {chip.name}
                  </text>
                  <text x={504} y={cy + 22} textAnchor="end" fontSize={16} fontWeight={600} fill={TONE.b}>
                    {chip.section}
                  </text>
                  <text x={298} y={cy + 44} fontSize={16} fill={TONE.muted}>
                    {chip.cue}
                  </text>
                </g>
              )
            })}
        </g>
      </svg>

      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>
          {stereoActive
            ? 'Stereoisomers: same connectivity, different 3D arrangement (click a family to inspect)'
            : structActive
              ? 'Structural isomers: different donor bonds or sphere composition'
              : 'Click Stereoisomers or Structural isomers to expand a branch'}
        </p>
        <div className={motionStyles.scrollyBtnGroup}>
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            aria-pressed={stereoActive}
            onClick={() => toggleBranch('stereo')}
          >
            Stereoisomers
          </button>
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            aria-pressed={structActive}
            onClick={() => toggleBranch('structural')}
          >
            Structural
          </button>
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            onClick={() => {
              setFocusState({ step, branch: null })
              setReplayTick((t) => t + 1)
            }}
          >
            Replay step
          </button>
        </div>
      </div>
    </div>
  )
}
