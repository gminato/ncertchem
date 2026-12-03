'use client'

import React, { useRef, useState } from 'react'
import {
  CFT_COLOR,
  ElectronSpinArrow,
  EnergyAxis,
  OrbitalLevelSet,
  SplitDoubleArrow,
  fillSubshellSlots,
  formatOctahedralConfig,
  toSuperscript,
} from './cft-svg-helpers'
import { highLowStepState, type D4ToD7Entry } from './cft-high-low-steps'
import { SMath } from '@/lib/stable-math'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  lerp,
  quadPoint,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
  useTween,
} from '../motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'

export interface CftHighLowSpinProps {
  step: number
  reducedMotion: boolean
}

const W = 540
const H = 456

/** Side comparison bars for Δo vs P on the right of steps 1, 2, 3. */
function DeltaVsPairingBars({
  deltaFrac,
  pairingFrac,
  highlight,
  pulse,
}: {
  deltaFrac: number
  pairingFrac: number
  highlight: 'none' | 'delta' | 'pairing'
  pulse: number
}) {
  const baseY = 304
  const maxH = 176
  const deltaH = Math.round(deltaFrac * maxH)
  const pairH = Math.round(pairingFrac * maxH)
  const barW = 46
  const xDelta = 382
  const xPair = 452

  return (
    <g>
      <text x={440} y={64} textAnchor="middle" fontSize={16} fontWeight={600} fill={CFT_COLOR.fg}>
        Compare costs
      </text>
      <line x1={364} y1={baseY} x2={514} y2={baseY} stroke={CFT_COLOR.subtle} strokeWidth={1.5} />

      {/* Δo bar */}
      <rect
        x={xDelta}
        y={baseY - deltaH}
        width={barW}
        height={deltaH}
        rx={6}
        fill={highlight === 'delta' ? CFT_COLOR.success : CFT_COLOR.highRepulsion}
        fillOpacity={highlight === 'delta' ? 0.24 + 0.16 * pulse : 0.24}
        stroke={highlight === 'delta' ? CFT_COLOR.success : CFT_COLOR.highRepulsion}
        strokeWidth={highlight === 'delta' ? 2.4 + 0.6 * pulse : 1.8}
      />
      <text x={xDelta + barW / 2} y={baseY + 22} textAnchor="middle" fontSize={16} fontWeight={700} fill={CFT_COLOR.fg}>
        Δo
      </text>

      {/* P bar */}
      <rect
        x={xPair}
        y={baseY - pairH}
        width={barW}
        height={pairH}
        rx={6}
        fill={highlight === 'pairing' ? CFT_COLOR.success : CFT_COLOR.pairing}
        fillOpacity={highlight === 'pairing' ? 0.24 + 0.16 * pulse : 0.24}
        stroke={highlight === 'pairing' ? CFT_COLOR.success : CFT_COLOR.pairing}
        strokeWidth={highlight === 'pairing' ? 2.4 + 0.6 * pulse : 1.8}
      />
      <text x={xPair + barW / 2} y={baseY + 22} textAnchor="middle" fontSize={16} fontWeight={700} fill={CFT_COLOR.fg}>
        P
      </text>

      {/* Verdict text */}
      <text x={440} y={356} textAnchor="middle" fontSize={15} fontWeight={600} fill={highlight === 'none' ? CFT_COLOR.muted : CFT_COLOR.success}>
        {highlight === 'none' && 'Shorter bar wins'}
        {highlight === 'delta' && 'Δo < P (climb)'}
        {highlight === 'pairing' && 'Δo > P (pair)'}
      </text>
    </g>
  )
}

/** Compact cell for one d^n configuration in Step 4 (d4 to d7 grid). */
function CompactConfigCell({
  cx,
  topY,
  t2g,
  eg,
  unpaired,
  opacity = 1,
}: {
  cx: number
  topY: number
  t2g: number
  eg: number
  unpaired: number
  opacity?: number
}) {
  const egSlots = fillSubshellSlots(eg, 2)
  const t2gSlots = fillSubshellSlots(t2g, 3)
  return (
    <g opacity={opacity}>
      <OrbitalLevelSet
        cx={cx}
        y={topY + 28}
        slots={2}
        slotWidth={24}
        slotGap={8}
        stroke={CFT_COLOR.highRepulsion}
        electrons={egSlots}
        arrowHeight={22}
      />
      <OrbitalLevelSet
        cx={cx}
        y={topY + 74}
        slots={3}
        slotWidth={22}
        slotGap={6}
        stroke={CFT_COLOR.lowRepulsion}
        electrons={t2gSlots}
        arrowHeight={22}
      />
      <text x={cx} y={topY + 106} textAnchor="middle" fontSize={15} fontWeight={600} fill={CFT_COLOR.fg}>
        {unpaired} unpaired
      </text>
    </g>
  )
}

function GridStepView({
  grid,
  play,
  reducedMotion,
}: {
  grid: readonly D4ToD7Entry[]
  play: number
  reducedMotion: boolean
}) {
  const colXs = [92, 210, 328, 446]
  return (
    <g>
      <text x={W / 2} y={32} textAnchor="middle" fontSize={16} fontWeight={600} fill={CFT_COLOR.fg}>
        High spin vs low spin across d⁴ to d⁷
      </text>

      {/* Column headers */}
      {grid.map((entry, i) => (
        <text key={entry.d} x={colXs[i]} y={60} textAnchor="middle" fontSize={17} fontWeight={700} fill={CFT_COLOR.accent}>
          {`d${toSuperscript(entry.d)}`}
        </text>
      ))}

      {/* Row 1: Weak field (high spin) */}
      <rect x={20} y={72} width={500} height={148} rx={10} fill={CFT_COLOR.raised} stroke={CFT_COLOR.border} strokeWidth={1.2} />
      <text x={32} y={94} fontSize={15} fontWeight={600} fill={CFT_COLOR.highRepulsion}>
        Weak field (high spin, Δo &lt; P)
      </text>
      {grid.map((entry, i) => {
        const op = reducedMotion ? 1 : smooth01(segmentProgress(play, i * 0.14, i * 0.14 + 0.42))
        return (
          <CompactConfigCell
            key={`w-${entry.d}`}
            cx={colXs[i]}
            topY={102}
            t2g={entry.weak.t2g}
            eg={entry.weak.eg}
            unpaired={entry.weak.unpaired}
            opacity={op}
          />
        )
      })}

      {/* Row 2: Strong field (low spin) */}
      <rect x={20} y={232} width={500} height={148} rx={10} fill={CFT_COLOR.raised} stroke={CFT_COLOR.border} strokeWidth={1.2} />
      <text x={32} y={254} fontSize={15} fontWeight={600} fill={CFT_COLOR.lowRepulsion}>
        Strong field (low spin, Δo &gt; P)
      </text>
      {grid.map((entry, i) => {
        const op = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.1 + i * 0.14, 0.1 + i * 0.14 + 0.42))
        return (
          <CompactConfigCell
            key={`s-${entry.d}`}
            cx={colXs[i]}
            topY={262}
            t2g={entry.strong.t2g}
            eg={entry.strong.eg}
            unpaired={entry.strong.unpaired}
            opacity={op}
          />
        )
      })}

      {/* Bottom note */}
      <text x={W / 2} y={416} textAnchor="middle" fontSize={15} fill={CFT_COLOR.muted}>
        Strong field always gives fewer unpaired electrons
      </text>
    </g>
  )
}

export function CftHighLowSpin({ step, reducedMotion }: CftHighLowSpinProps) {
  const s = highLowStepState(step)
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const [replay, setReplay] = useState({ step: s.index, tick: 0 })

  const play = useProgressPlay(`${s.index}-${replay.step === s.index ? replay.tick : 0}`, reducedMotion, 1.95)
  const cycle = useAmbientCycle(isActive && !reducedMotion, reducedMotion, 3.8, 0.35)
  const tweened = useTween(
    {
      gapScale: s.gapScale,
      deltaBar: s.deltaBar,
      pairingBar: s.pairingBar,
    },
    reducedMotion,
    1.15,
  )

  const pulse = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)
  const showBars = s.kind !== 'd1-to-d3'
  const diagCx = showBars ? 190 : 284
  const baryY = 216
  const gapPx = Math.round(132 * tweened.gapScale)
  const egY = Math.round(baryY - 0.6 * gapPx)
  const t2gY = Math.round(baryY + 0.4 * gapPx)

  // Sequential electron placement via useProgressPlay
  const animActive = !reducedMotion && play < 0.999
  let t2gCount = s.config.t2g
  let egCount = s.config.eg
  let flyingElectron: { x: number; y: number; dir: 'up' | 'down' } | null = null

  if (animActive) {
    if (s.kind === 'd1-to-d3') {
      // Sequential 1 -> 2 -> 3 into t2g
      t2gCount = (play >= 0.18 ? 1 : 0) + (play >= 0.48 ? 1 : 0) + (play >= 0.78 ? 1 : 0)
    } else if (s.kind === 'weak-high-spin') {
      // 3 into t2g first, then 4th climbs to eg slot 0
      t2gCount = (play >= 0.1 ? 1 : 0) + (play >= 0.24 ? 1 : 0) + (play >= 0.38 ? 1 : 0)
      if (play < 0.92) {
        egCount = 0
        if (play >= 0.46) {
          const climbT = smooth01(segmentProgress(play, 0.46, 0.92))
          // eg slot 0 center: diagCx - (44 + 16)/2 = diagCx - 30
          const pos = quadPoint(
            { x: diagCx - 48, y: baryY },
            { x: diagCx - 48, y: egY + 12 },
            { x: diagCx - 30, y: egY - 2 },
            climbT,
          )
          flyingElectron = { x: pos.x, y: pos.y, dir: 'up' }
        }
      }
    } else if (s.kind === 'strong-low-spin') {
      // 3 into t2g first, then 4th pairs spin-down in t2g slot 0
      const baseThree = (play >= 0.1 ? 1 : 0) + (play >= 0.24 ? 1 : 0) + (play >= 0.38 ? 1 : 0)
      if (play < 0.92) {
        t2gCount = baseThree
        if (play >= 0.46) {
          const pairT = smooth01(segmentProgress(play, 0.46, 0.92))
          // t2g slot 0 center: diagCx - (40 + 12) = diagCx - 52, paired down sits at +6
          const pos = quadPoint(
            { x: diagCx - 48, y: baryY },
            { x: diagCx - 42, y: (baryY + t2gY) / 2 },
            { x: diagCx - 46, y: t2gY - 2 },
            pairT,
          )
          flyingElectron = { x: pos.x, y: pos.y, dir: 'down' }
        }
      }
    }
  }

  const t2gSlots = fillSubshellSlots(t2gCount, 3)
  const egSlots = fillSubshellSlots(egCount, 2)

  const heading =
    s.kind === 'd1-to-d3'
      ? 'First three electrons (d¹ to d³)'
      : s.kind === 'fourth-choice'
        ? 'Fourth electron: two possible routes'
        : s.kind === 'weak-high-spin'
          ? 'Weak field: high spin (d⁴)'
          : 'Strong field: low spin (d⁴)'

  const barHighlight =
    s.kind === 'weak-high-spin' ? 'delta' : s.kind === 'strong-low-spin' ? 'pairing' : 'none'

  const bobY = reducedMotion ? 0 : SMath.sin(cycle * Math.PI * 2) * 3

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        height="100%"
        role="img"
        aria-label={s.ariaLabel}
        className={motionStyles.scrollySvg}
      >
        {s.kind === 'd4-to-d7-grid' ? (
          <GridStepView grid={s.grid} play={play} reducedMotion={reducedMotion} />
        ) : (
          <>
            <text x={showBars ? 190 : W / 2} y={36} textAnchor="middle" fontSize={16} fontWeight={600} fill={CFT_COLOR.fg}>
              {heading}
            </text>

            <EnergyAxis x={36} yTop={56} yBottom={344} />

            {/* Barycentre dashed line */}
            <line
              x1={56}
              y1={baryY}
              x2={showBars ? 332 : 478}
              y2={baryY}
              stroke={CFT_COLOR.subtle}
              strokeWidth={1.4}
              strokeDasharray="6 5"
            />

            {/* Δo arrow */}
            <SplitDoubleArrow x={76} yTop={egY} yBottom={t2gY} color={CFT_COLOR.fg} />
            <text x={86} y={baryY - 6} fontSize={16} fontWeight={700} fill={CFT_COLOR.fg}>
              Δo
            </text>

            {/* Upper eg set */}
            <OrbitalLevelSet
              cx={diagCx}
              y={egY}
              slots={2}
              slotWidth={44}
              slotGap={16}
              stroke={CFT_COLOR.highRepulsion}
              electrons={egSlots}
              arrowHeight={30}
            />
            <text x={diagCx + 68} y={egY + 5} fontSize={17} fontWeight={700} fill={CFT_COLOR.highRepulsion}>
              eg
            </text>

            {/* Lower t2g set */}
            <OrbitalLevelSet
              cx={diagCx}
              y={t2gY}
              slots={3}
              slotWidth={40}
              slotGap={12}
              stroke={CFT_COLOR.lowRepulsion}
              electrons={t2gSlots}
              arrowHeight={30}
            />
            <text x={diagCx + 86} y={t2gY + 5} fontSize={17} fontWeight={700} fill={CFT_COLOR.lowRepulsion}>
              t₂g
            </text>

            {/* Flying 4th electron during sequential fill animation */}
            {flyingElectron && (
              <g>
                <circle
                  cx={flyingElectron.x}
                  cy={flyingElectron.y}
                  r={14}
                  fill={CFT_COLOR.accentSoft}
                  stroke={CFT_COLOR.accent}
                  strokeWidth={1.5}
                />
                <ElectronSpinArrow
                  x={flyingElectron.x}
                  cy={flyingElectron.y}
                  height={24}
                  direction={flyingElectron.dir}
                  color={CFT_COLOR.accent}
                />
              </g>
            )}

            {/* Step 1: hovering 4th electron with two dashed routes */}
            {s.kind === 'fourth-choice' && (
              <g>
                {/* Hovering 4th electron */}
                <g transform={`translate(0, ${bobY.toFixed(1)})`}>
                  <circle cx={diagCx - 48} cy={baryY} r={16} fill={CFT_COLOR.accentSoft} stroke={CFT_COLOR.accent} strokeWidth={1.6} />
                  <ElectronSpinArrow x={diagCx - 48} cy={baryY} height={22} direction="up" color={CFT_COLOR.accent} />
                </g>

                {/* Dashed path UP to eg */}
                <path
                  d={`M ${diagCx - 42} ${baryY - 18} Q ${diagCx - 42} ${egY + 12} ${diagCx - 24} ${egY + 6}`}
                  fill="none"
                  stroke={CFT_COLOR.highRepulsion}
                  strokeWidth={2}
                  strokeDasharray="5 4"
                  className={!reducedMotion ? motionStyles.flowDash : undefined}
                />
                <text x={diagCx + 42} y={egY + 34} fontSize={15} fontWeight={600} fill={CFT_COLOR.highRepulsion}>
                  cost Δo
                </text>

                {/* Dashed path DOWN to pair in t2g */}
                <path
                  d={`M ${diagCx - 42} ${baryY + 18} Q ${diagCx - 42} ${t2gY - 18} ${diagCx - 44} ${t2gY - 12}`}
                  fill="none"
                  stroke={CFT_COLOR.pairing}
                  strokeWidth={2}
                  strokeDasharray="5 4"
                  className={!reducedMotion ? motionStyles.flowDash : undefined}
                />
                <text x={diagCx + 42} y={t2gY - 26} fontSize={15} fontWeight={600} fill={CFT_COLOR.pairing}>
                  cost P
                </text>
              </g>
            )}

            {/* Right panel: Δo vs P bars (Steps 1, 2, 3) */}
            {showBars && (
              <>
                <line x1={348} y1={42} x2={348} y2={364} stroke={CFT_COLOR.border} strokeWidth={1.2} />
                <DeltaVsPairingBars
                  deltaFrac={tweened.deltaBar}
                  pairingFrac={tweened.pairingBar}
                  highlight={barHighlight}
                  pulse={pulse}
                />
              </>
            )}

            {/* Bottom readout card */}
            <rect x={24} y={380} width={492} height={60} rx={10} fill={CFT_COLOR.raised} stroke={CFT_COLOR.border} strokeWidth={1.2} />
            {s.kind === 'd1-to-d3' && (
              <>
                <text x={W / 2} y={405} textAnchor="middle" fontSize={16} fontWeight={600} fill={CFT_COLOR.fg}>
                  {`${formatOctahedralConfig(s.config.t2g, s.config.eg)}  ·  ${s.config.unpaired} unpaired electrons`}
                </text>
                <text x={W / 2} y={428} textAnchor="middle" fontSize={15} fill={CFT_COLOR.muted}>
                  Hund&apos;s rule: identical arrangement in weak or strong fields
                </text>
              </>
            )}
            {s.kind === 'fourth-choice' && (
              <>
                <text x={W / 2} y={405} textAnchor="middle" fontSize={16} fontWeight={600} fill={CFT_COLOR.fg}>
                  Climb to eg (cost Δo) or pair in t₂g (cost P)?
                </text>
                <text x={W / 2} y={428} textAnchor="middle" fontSize={15} fill={CFT_COLOR.muted}>
                  The fourth electron takes whichever route costs less energy
                </text>
              </>
            )}
            {s.kind === 'weak-high-spin' && (
              <>
                <text x={W / 2} y={405} textAnchor="middle" fontSize={16} fontWeight={600} fill={CFT_COLOR.highRepulsion}>
                  {`${formatOctahedralConfig(s.config.t2g, s.config.eg)}  ·  ${s.config.unpaired} unpaired  ·  High spin`}
                </text>
                <text x={W / 2} y={428} textAnchor="middle" fontSize={15} fill={CFT_COLOR.muted}>
                  Weak field (Δo &lt; P): cheaper to occupy eg than to pair
                </text>
              </>
            )}
            {s.kind === 'strong-low-spin' && (
              <>
                <text x={W / 2} y={405} textAnchor="middle" fontSize={16} fontWeight={600} fill={CFT_COLOR.lowRepulsion}>
                  {`${formatOctahedralConfig(s.config.t2g, s.config.eg)}  ·  ${s.config.unpaired} unpaired  ·  Low spin`}
                </text>
                <text x={W / 2} y={428} textAnchor="middle" fontSize={15} fill={CFT_COLOR.muted}>
                  Strong field (Δo &gt; P): cheaper to pair in t₂g than to climb
                </text>
              </>
            )}
          </>
        )}
      </svg>

      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>
          {s.kind === 'd1-to-d3' && 'Step 1: First three electrons fill t₂g singly with parallel spins'}
          {s.kind === 'fourth-choice' && 'Step 2: Comparing splitting cost Δo against pairing cost P'}
          {s.kind === 'weak-high-spin' && 'Step 3: Δo < P sends the 4th electron into eg (high spin)'}
          {s.kind === 'strong-low-spin' && 'Step 4: Δo > P pairs the 4th electron in t₂g (low spin)'}
          {s.kind === 'd4-to-d7-grid' && 'Step 5: Weak vs strong field occupations across d⁴ to d⁷'}
        </p>
        <div className={motionStyles.scrollyBtnGroup}>
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            onClick={() => setReplay((prev) => ({ step: s.index, tick: prev.tick + 1 }))}
          >
            Replay filling
          </button>
        </div>
      </div>
    </div>
  )
}
