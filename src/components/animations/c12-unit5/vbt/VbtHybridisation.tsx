'use client'

import { useRef, useState, type ReactNode } from 'react'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  lerp,
  quadPoint,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
} from '../motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'
import { SMath } from '@/lib/stable-math'
import { CoordinationGeometry } from './CoordinationGeometry'
import { VbtOrbitalDiagram, computeBoxPositions } from './VbtOrbitalDiagram'
import { STEP_COUNT, VBT_STEPS, clampStep, type OrbitalSchemeSpec, type VbtBox } from './vbt-steps'

export interface VbtHybridisationProps {
  /** 0-based Step index from Scrolly. */
  step: number
  /** Skip transitions when reduced motion is requested. */
  reducedMotion: boolean
}

const W = 600
const H = 540
const METAL_COLOR = 'var(--electron)'
const LIGAND_COLOR = 'var(--orbital-pos)'

function Text({
  x,
  y,
  children,
  size = 18,
  anchor = 'start',
  weight = 400,
  muted = false,
  fill,
}: {
  x: number
  y: number
  children: ReactNode
  size?: number
  anchor?: 'start' | 'middle' | 'end'
  weight?: number
  muted?: boolean
  fill?: string
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      style={{
        fill: fill ?? (muted ? 'var(--fg-muted)' : 'var(--fg)'),
        fontFamily: 'var(--font-sans)',
        fontSize: size,
        fontWeight: weight,
      }}
    >
      {children}
    </text>
  )
}

function LegendRow({ y }: { y: number }) {
  return (
    <g>
      <line x1={28} x2={28} y1={y - 12} y2={y + 2} style={{ stroke: METAL_COLOR, strokeWidth: 2.4, strokeLinecap: 'round' }} />
      <path d={`M24,${y - 8} L28,${y - 12} L32,${y - 8}`} fill="none" style={{ stroke: METAL_COLOR, strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' }} />
      <Text x={40} y={y} size={18} muted>
        Metal 3d electron
      </Text>

      <line x1={232} x2={232} y1={y - 12} y2={y + 2} style={{ stroke: LIGAND_COLOR, strokeWidth: 2.4, strokeLinecap: 'round' }} />
      <path d={`M228,${y - 8} L232,${y - 12} L236,${y - 8}`} fill="none" style={{ stroke: LIGAND_COLOR, strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' }} />
      <line x1={242} x2={242} y1={y - 12} y2={y + 2} style={{ stroke: LIGAND_COLOR, strokeWidth: 2.4, strokeLinecap: 'round' }} />
      <path d={`M238,${y - 2} L242,${y + 2} L246,${y - 2}`} fill="none" style={{ stroke: LIGAND_COLOR, strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' }} />
      <Text x={256} y={y} size={18} muted>
        Donated ligand electron pair
      </Text>
    </g>
  )
}

/** Builds animated orbital boxes for the free Co3+ ground state. */
function animatedFreeCoBoxes(spec: OrbitalSchemeSpec, play: number, reducedMotion: boolean): readonly VbtBox[] {
  if (reducedMotion || play >= 0.96) return spec.boxes
  const thresholds = [0.06, 0.2, 0.34, 0.48, 0.62, 0.78]
  return spec.boxes.map((box, idx) => {
    if (idx > 4) return box
    const hasUp = play >= thresholds[idx]
    const hasDown = idx === 0 && play >= thresholds[5]
    return {
      up: hasUp ? box.up : undefined,
      down: hasDown ? box.down : undefined,
      highlight: hasUp && !hasDown && Boolean(box.highlight),
    }
  })
}

/** Builds animated boxes showing 3d pairing compression followed by staggered ligand donation. */
function animatedComplexBoxes(spec: OrbitalSchemeSpec, play: number, reducedMotion: boolean): readonly VbtBox[] {
  if (reducedMotion || play >= 0.98) return spec.boxes

  const isCoPairing = spec.id === 'co-nh3-6'
  const isNiPairing = spec.id === 'ni-cn-4'
  const paired = play >= 0.38

  // Before pairing completes, show Hund ground-state 3d arrangement
  const prePair3d: VbtBox[] | null = !paired
    ? isCoPairing
      ? [
          { up: 'metal', down: 'metal' },
          { up: 'metal', highlight: true },
          { up: 'metal', highlight: true },
          { up: 'metal', highlight: true },
          { up: 'metal', highlight: true },
        ]
      : isNiPairing
        ? [
            { up: 'metal', down: 'metal' },
            { up: 'metal', down: 'metal' },
            { up: 'metal', down: 'metal' },
            { up: 'metal', highlight: true },
            { up: 'metal', highlight: true },
          ]
        : null
    : null

  const bracket = spec.bracket
  return spec.boxes.map((box, idx) => {
    if (prePair3d && idx < 5) {
      return prePair3d[idx]
    }
    if (bracket && idx >= bracket.startIndex && idx <= bracket.endIndex) {
      const k = idx - bracket.startIndex
      const donDone = play >= 0.64 + k * 0.05
      return donDone ? box : {}
    }
    return box
  })
}

/** Renders curved 3d pairing compression arrows or high-spin preservation pulse, plus ligand donation arrows. */
function HybridOverlay({
  spec,
  x,
  y,
  boxSize,
  play,
  cycle,
  reducedMotion,
  arrowTopOffset,
}: {
  spec: OrbitalSchemeSpec
  x: number
  y: number
  boxSize: number
  play: number
  cycle: number
  reducedMotion: boolean
  arrowTopOffset: number
}) {
  if (reducedMotion) return null

  const { rects } = computeBoxPositions(spec.show4d, boxSize)
  const pulse = 0.5 + 0.5 * SMath.sin(cycle * 2 * Math.PI)
  const bracket = spec.bracket

  const isCoPairing = spec.id === 'co-nh3-6'
  const isNiPairing = spec.id === 'ni-cn-4'
  const pairArcT = smooth01(segmentProgress(play, 0.08, 0.38))
  const showPairCompression = (isCoPairing || isNiPairing) && pairArcT > 0.02 && pairArcT < 0.98

  const selectT = smooth01(segmentProgress(play, 0.36, 0.62))
  const showSelectSweep = bracket !== null && selectT > 0.02 && selectT < 0.98

  const bLeft = bracket ? x + rects[bracket.startIndex].x - 4 : 0
  const bRight = bracket ? x + rects[bracket.endIndex].x + boxSize + 4 : 0

  return (
    <g>
      {/* 3d pairing compression push (strong-field ligand compression) */}
      {showPairCompression && isCoPairing && (
        <g>
          {[
            { from: 3, to: 1 },
            { from: 4, to: 2 },
          ].map(({ from, to }, idx) => {
            const p0 = { x: x + rects[from].x + boxSize / 2, y: y - 4 }
            const p2 = { x: x + rects[to].x + boxSize / 2, y: y - 4 }
            const ctrl = { x: (p0.x + p2.x) / 2, y: y - 34 }
            const dot = quadPoint(p0, ctrl, p2, pairArcT)
            return (
              <g key={`pair-${idx}`}>
                <path
                  d={`M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} Q ${ctrl.x.toFixed(1)} ${ctrl.y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`}
                  fill="none"
                  stroke={METAL_COLOR}
                  strokeWidth={2.2}
                  strokeDasharray="4 3"
                />
                <circle cx={dot.x} cy={dot.y} r={4.5} fill={METAL_COLOR} />
              </g>
            )
          })}
        </g>
      )}

      {showPairCompression && isNiPairing && (
        <g>
          {(() => {
            const p0 = { x: x + rects[4].x + boxSize / 2, y: y - 4 }
            const p2 = { x: x + rects[3].x + boxSize / 2, y: y - 4 }
            const ctrl = { x: (p0.x + p2.x) / 2, y: y - 30 }
            const dot = quadPoint(p0, ctrl, p2, pairArcT)
            return (
              <>
                <path
                  d={`M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} Q ${ctrl.x.toFixed(1)} ${ctrl.y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`}
                  fill="none"
                  stroke={METAL_COLOR}
                  strokeWidth={2.2}
                  strokeDasharray="4 3"
                />
                <circle cx={dot.x} cy={dot.y} r={4.5} fill={METAL_COLOR} />
              </>
            )
          })()}
        </g>
      )}

      {/* High-spin 3d preservation pulse */}
      {!isCoPairing && !isNiPairing && spec.unpaired > 0 && play < 0.42 && (
        <rect
          x={x + rects[0].x - 3}
          y={y - 3}
          width={rects[4].x + boxSize - rects[0].x + 6}
          height={boxSize + 6}
          rx={6}
          fill="none"
          stroke={METAL_COLOR}
          strokeWidth={2}
          strokeDasharray="5 3"
          opacity={0.45 + 0.45 * pulse}
        />
      )}

      {/* Hybrid orbital selection sweep */}
      {showSelectSweep && bracket && (
        <rect
          x={bLeft}
          y={y - 5}
          width={Math.max(8, (bRight - bLeft) * selectT)}
          height={boxSize + 10}
          rx={7}
          fill={LIGAND_COLOR}
          fillOpacity={0.14}
          stroke={LIGAND_COLOR}
          strokeWidth={2.2}
        />
      )}

      {/* Sequential ligand lone-pair donation arrows entering vacant hybrid orbitals */}
      {bracket &&
        Array.from({ length: bracket.endIndex - bracket.startIndex + 1 }, (_, k) => {
          const boxIdx = bracket.startIndex + k
          const r = rects[boxIdx]
          if (!r) return null
          const donT = smooth01(segmentProgress(play, 0.46 + k * 0.05, 0.72 + k * 0.05))
          if (donT <= 0.02 || donT >= 0.98) return null
          const cx = x + r.x + boxSize / 2
          const startY = y - arrowTopOffset
          const endY = y - 2
          const curY = lerp(startY, endY, donT)
          return (
            <g key={`don-${boxIdx}`}>
              <line
                x1={cx}
                y1={startY}
                x2={cx}
                y2={curY}
                stroke={LIGAND_COLOR}
                strokeWidth={2.2}
                strokeLinecap="round"
              />
              <circle cx={cx - 3.2} cy={curY} r={2.8} fill={LIGAND_COLOR} />
              <circle cx={cx + 3.2} cy={curY} r={2.8} fill={LIGAND_COLOR} />
            </g>
          )
        })}

      {/* Ambient subtle pulse on active hybrid region once settled */}
      {bracket && play >= 0.95 && (
        <rect
          x={bLeft}
          y={y - 4}
          width={bRight - bLeft}
          height={boxSize + 8}
          rx={6}
          fill="none"
          stroke={LIGAND_COLOR}
          strokeWidth={1.6}
          opacity={0.25 + 0.35 * pulse}
        />
      )}
    </g>
  )
}

function FreeIonScene({
  spec,
  play,
  cycle,
  reducedMotion,
}: {
  spec: OrbitalSchemeSpec
  play: number
  cycle: number
  reducedMotion: boolean
}) {
  const boxSize = 34
  const { rects, totalWidth } = computeBoxPositions(true, boxSize)
  const startX = Math.round((W - totalWidth) / 2)
  const boxes = animatedFreeCoBoxes(spec, play, reducedMotion)
  const pulse = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * 2 * Math.PI)

  return (
    <g>
      <VbtOrbitalDiagram boxes={boxes} show4d={true} bracket={null} x={startX} y={132} boxSize={boxSize} fontSize={18} />

      {!reducedMotion && play > 0.7 && (
        <rect
          x={startX + rects[1].x - 3}
          y={129}
          width={rects[4].x + boxSize - rects[1].x + 6}
          height={boxSize + 6}
          rx={6}
          fill="none"
          stroke={METAL_COLOR}
          strokeWidth={1.8}
          opacity={0.25 + 0.45 * pulse}
        />
      )}

      {/* Highlight callout under the 4 singly occupied 3d boxes */}
      <rect
        x={24}
        y={224}
        width={W - 48}
        height={176}
        rx={12}
        style={{ fill: 'var(--surface)', stroke: 'var(--border)', strokeWidth: 1.5 }}
      />
      <Text x={44} y={260} size={20} weight={700}>
        Free Co³⁺ valence shell: [Ar] 3d⁶ 4s⁰ 4p⁰ 4d⁰
      </Text>
      <Text x={44} y={294} size={18} muted>
        Hund&apos;s rule places four electrons singly across 3d orbitals.
      </Text>
      <Text x={44} y={324} size={18} muted>
        No pair of vacant inner 3d orbitals is open yet.
      </Text>
      <Text x={44} y={362} size={18} weight={600} fill={METAL_COLOR}>
        Unpaired electrons: n = 4  |  Paramagnetic (μ = 4.90 BM)
      </Text>

      <LegendRow y={474} />
    </g>
  )
}

function SingleComplexScene({
  spec,
  play,
  cycle,
  reducedMotion,
}: {
  spec: OrbitalSchemeSpec
  play: number
  cycle: number
  reducedMotion: boolean
}) {
  const boxSize = spec.show4d ? 34 : 44
  const { totalWidth } = computeBoxPositions(spec.show4d, boxSize)
  const startX = Math.round((W - totalWidth) / 2)
  const boxes = animatedComplexBoxes(spec, play, reducedMotion)
  const showBracket = reducedMotion || play >= 0.4
  const geomLabel =
    spec.geometry === 'octahedral'
      ? 'Octahedral'
      : spec.geometry === 'square-planar'
        ? 'Square planar'
        : 'Tetrahedral'
  const geomReveal = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.55, 0.95))

  return (
    <g>
      <VbtOrbitalDiagram
        boxes={boxes}
        show4d={spec.show4d}
        bracket={showBracket ? spec.bracket : null}
        x={startX}
        y={122}
        boxSize={boxSize}
        fontSize={18}
      />

      <HybridOverlay
        spec={spec}
        x={startX}
        y={122}
        boxSize={boxSize}
        play={play}
        cycle={cycle}
        reducedMotion={reducedMotion}
        arrowTopOffset={34}
      />

      {/* Divider */}
      <line x1={24} x2={W - 24} y1={232} y2={232} style={{ stroke: 'var(--border)', strokeWidth: 1.5 }} />

      {/* Left: Coordination geometry */}
      {spec.geometry !== 'none' && (
        <g opacity={0.3 + 0.7 * geomReveal}>
          <CoordinationGeometry
            geometry={spec.geometry}
            metalLabel={spec.metalLabel}
            ligandLabel={spec.ligandLabel}
            cx={134}
            cy={352}
            radius={68}
            fontSize={18}
          />
        </g>
      )}

      {/* Right: Summary card */}
      <rect
        x={256}
        y={254}
        width={328}
        height={208}
        rx={12}
        style={{ fill: 'var(--surface)', stroke: 'var(--border)', strokeWidth: 1.5 }}
      />
      <Text x={274} y={290} size={21} weight={700}>
        {spec.formula}
      </Text>
      <Text x={274} y={322} size={18} weight={600} fill={LIGAND_COLOR}>
        {`${spec.hybridisation}  |  ${geomLabel}`}
      </Text>
      <Text x={274} y={356} size={18}>
        {`Unpaired electrons: n = ${spec.unpaired}`}
      </Text>
      <Text x={274} y={386} size={18}>
        {`Spin-only μ = ${spec.muText}`}
      </Text>
      <Text x={274} y={416} size={18} weight={600} fill={spec.unpaired > 0 ? METAL_COLOR : 'var(--success)'}>
        {spec.magnetism}
      </Text>
      <Text x={274} y={446} size={18} muted>
        {spec.spinLabel}
      </Text>

      <LegendRow y={506} />
    </g>
  )
}

function DualTetrahedralScene({
  top,
  bottom,
  play,
  cycle,
  reducedMotion,
}: {
  top: OrbitalSchemeSpec
  bottom: OrbitalSchemeSpec
  play: number
  cycle: number
  reducedMotion: boolean
}) {
  const boxSize = 36
  const rows: { spec: OrbitalSchemeSpec; y0: number }[] = [
    { spec: top, y0: 96 },
    { spec: bottom, y0: 304 },
  ]
  const showBracket = reducedMotion || play >= 0.38

  return (
    <g>
      {rows.map(({ spec, y0 }) => {
        const boxes = animatedComplexBoxes(spec, play, reducedMotion)
        const diagY = y0 + 66
        return (
          <g key={spec.id}>
            <rect
              x={16}
              y={y0}
              width={W - 32}
              height={190}
              rx={12}
              style={{ fill: 'var(--surface)', stroke: 'var(--border)', strokeWidth: 1.5 }}
            />
            <Text x={32} y={y0 + 28} size={19} weight={700}>
              {`${spec.formula}  (${spec.metalLabel})`}
            </Text>
            <Text
              x={32}
              y={y0 + 174}
              size={18}
              weight={600}
              fill={spec.unpaired > 0 ? METAL_COLOR : 'var(--success)'}
            >
              {`${spec.magnetism}  |  ${spec.spinLabel}`}
            </Text>

            <VbtOrbitalDiagram
              boxes={boxes}
              show4d={false}
              bracket={showBracket ? spec.bracket : null}
              x={32}
              y={diagY}
              boxSize={boxSize}
              fontSize={18}
            />

            <HybridOverlay
              spec={spec}
              x={32}
              y={diagY}
              boxSize={boxSize}
              play={play}
              cycle={cycle}
              reducedMotion={reducedMotion}
              arrowTopOffset={26}
            />

            <CoordinationGeometry
              geometry="tetrahedral"
              metalLabel={spec.metalLabel}
              ligandLabel={spec.ligandLabel}
              cx={492}
              cy={y0 + 96}
              radius={58}
              fontSize={18}
            />
          </g>
        )
      })}
      <LegendRow y={522} />
    </g>
  )
}

/**
 * Scrolly Animation for Section 5.5.1-5.5.3: Valence Bond Theory hybridisation and geometry.
 */
export function VbtHybridisation({ step, reducedMotion }: VbtHybridisationProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const [replayTick, setReplayTick] = useState(0)

  const s = clampStep(step)
  const current = VBT_STEPS[s]

  const play = useProgressPlay(`${s}-${replayTick}`, reducedMotion, 2.4)
  const cycle = useAmbientCycle(isActive && !reducedMotion, reducedMotion, 3.8, 0.35)

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        role="img"
        aria-label={current.ariaLabel}
        className={motionStyles.scrollySvg}
      >
        {/* Header */}
        <Text x={24} y={36} size={22} weight={700}>
          {current.title}
        </Text>
        <Text x={24} y={64} size={18} muted>
          {current.subtitle}
        </Text>

        {s === 0 && <FreeIonScene spec={current.primary} play={play} cycle={cycle} reducedMotion={reducedMotion} />}
        {(s === 1 || s === 2 || s === 4) && (
          <SingleComplexScene spec={current.primary} play={play} cycle={cycle} reducedMotion={reducedMotion} />
        )}
        {s === 3 && current.secondary && (
          <DualTetrahedralScene
            top={current.primary}
            bottom={current.secondary}
            play={play}
            cycle={cycle}
            reducedMotion={reducedMotion}
          />
        )}
      </svg>

      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>
          {s === 0
            ? `Step 1 of ${STEP_COUNT}: Hund's rule filling in free Co³⁺`
            : s === 1
              ? 'Strong-field NH₃ compresses 3d⁶ electrons to vacate two inner 3d orbitals (d²sp³)'
              : s === 2
                ? 'Weak-field F⁻ leaves 3d⁶ high-spin and donates into outer 4d (sp³d²)'
                : s === 3
                  ? 'sp³ tetrahedral: 3d⁸ paramagnetic [NiCl₄]²⁻ vs 3d¹⁰ diamagnetic [Ni(CO)₄]'
                  : 'Strong-field CN⁻ pairs 3d⁸ electrons, vacating one 3d orbital for dsp²'}
        </p>
        <div className={motionStyles.scrollyBtnGroup}>
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            onClick={() => setReplayTick((t) => t + 1)}
          >
            Replay hybridisation
          </button>
        </div>
      </div>
    </div>
  )
}
