'use client'

import { useEffect, useRef, useState } from 'react'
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
import { OCTA_VERTS, project3D } from './complex-geometry'
import { geometricStepVisual } from './isomer-steps'
import {
  OctahedralComplex,
  SquarePlanarComplex,
  TONE,
  TetrahedralComplex,
  type LigandStyle,
} from './ComplexDiagrams'

export interface GeometricalIsomerBuilderProps {
  step: number
  reducedMotion: boolean
}

const W = 540
const H = 450

const LIG_X: LigandStyle = { label: 'X', fill: TONE.x }
const LIG_L: LigandStyle = { label: 'L', fill: TONE.l }
const LIG_A: LigandStyle = { label: 'A', fill: TONE.a }
const LIG_B: LigandStyle = { label: 'B', fill: TONE.b }
const LIG_a: LigandStyle = { label: 'a', fill: TONE.x }
const LIG_b: LigandStyle = { label: 'b', fill: TONE.l }
const LIG_N: LigandStyle = { label: 'N', fill: TONE.en }

function StepSquareCisTrans({ play, reducedMotion }: { play: number; reducedMotion: boolean }) {
  const leftIn = reducedMotion ? 1 : smooth01(segmentProgress(play, 0, 0.38))
  const rightIn = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.14, 0.54))
  const swapT = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.36, 0.92))
  const showSwap = !reducedMotion && swapT > 0.02 && swapT < 0.98

  // Right card corners: top-right (458, 162) <-> bottom-right (458, 278)
  const pTopRight = { x: 458, y: 162 }
  const pBotRight = { x: 458, y: 278 }
  const ctrlRight = { x: 494, y: 220 }
  const ctrlInner = { x: 424, y: 220 }
  const movingX = quadPoint(pTopRight, ctrlRight, pBotRight, swapT)
  const movingL = quadPoint(pBotRight, ctrlInner, pTopRight, swapT)

  return (
    <g>
      <text x={W / 2} y={32} textAnchor="middle" fontSize={18} fontWeight={700} fill={TONE.fg}>
        Square planar [MX2L2]
      </text>
      <text x={W / 2} y={56} textAnchor="middle" fontSize={16} fill={TONE.muted}>
        Example: [Pt(NH3)2Cl2] (NCERT Fig. 5.2)
      </text>

      {/* Left card: cis */}
      <g opacity={0.25 + 0.75 * leftIn}>
        <rect x={20} y={76} width={240} height={310} rx={12} fill={TONE.raised} stroke={TONE.guide} strokeWidth={1.5} />
        <SquarePlanarComplex
          cx={140}
          cy={220}
          radius={58}
          metal="Pt"
          ligands={[LIG_X, LIG_X, LIG_L, LIG_L]}
          highlightPair={[0, 1]}
          angleLabel="90 deg"
          fontSize={16}
        />
        <text x={140} y={342} textAnchor="middle" fontSize={18} fontWeight={700} fill={TONE.fg}>
          cis
        </text>
        <text x={140} y={366} textAnchor="middle" fontSize={16} fill={TONE.muted}>
          Two X on adjacent corners
        </text>
      </g>

      {/* Right card: trans */}
      <g opacity={0.25 + 0.75 * rightIn}>
        <rect x={280} y={76} width={240} height={310} rx={12} fill={TONE.raised} stroke={TONE.guide} strokeWidth={1.5} />
        <SquarePlanarComplex
          cx={400}
          cy={220}
          radius={58}
          metal="Pt"
          ligands={[LIG_X, LIG_L, LIG_X, LIG_L]}
          highlightPair={[0, 2]}
          angleLabel="180 deg"
          fontSize={16}
        />
        {showSwap && (
          <g>
            <path
              d={`M ${pTopRight.x} ${pTopRight.y} Q ${ctrlRight.x} ${ctrlRight.y} ${pBotRight.x} ${pBotRight.y}`}
              fill="none"
              stroke={TONE.x}
              strokeWidth={2}
              strokeDasharray="4 3"
              opacity={0.75}
            />
            <path
              d={`M ${pBotRight.x} ${pBotRight.y} Q ${ctrlInner.x} ${ctrlInner.y} ${pTopRight.x} ${pTopRight.y}`}
              fill="none"
              stroke={TONE.l}
              strokeWidth={2}
              strokeDasharray="4 3"
              opacity={0.75}
            />
            <circle cx={movingX.x} cy={movingX.y} r={14} fill={TONE.x} stroke={TONE.surface} strokeWidth={2} />
            <text x={movingX.x} y={movingX.y + 5} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--accent-fg)">
              X
            </text>
            <circle cx={movingL.x} cy={movingL.y} r={14} fill={TONE.l} stroke={TONE.surface} strokeWidth={2} />
            <text x={movingL.x} y={movingL.y + 5} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--accent-fg)">
              L
            </text>
          </g>
        )}
        <text x={400} y={342} textAnchor="middle" fontSize={18} fontWeight={700} fill={TONE.fg}>
          trans
        </text>
        <text x={400} y={366} textAnchor="middle" fontSize={16} fill={TONE.muted}>
          Two X on opposite corners
        </text>
      </g>

      <text x={W / 2} y={422} textAnchor="middle" fontSize={16} fill={TONE.muted}>
        Green = X (Cl), Blue = L (NH3)
      </text>
    </g>
  )
}

function StepSquareMabxl({ play, cycle, reducedMotion }: { play: number; cycle: number; reducedMotion: boolean }) {
  const configs: ReadonlyArray<{
    cx: number
    ligands: readonly [LigandStyle, LigandStyle, LigandStyle, LigandStyle]
    caption: string
    opp: string
  }> = [
    { cx: 96, ligands: [LIG_A, LIG_B, LIG_X, LIG_L], caption: 'cis', opp: 'A opp X' },
    { cx: 270, ligands: [LIG_A, LIG_X, LIG_B, LIG_L], caption: 'cis', opp: 'A opp B' },
    { cx: 444, ligands: [LIG_A, LIG_B, LIG_L, LIG_X], caption: 'trans', opp: 'A opp L' },
  ]
  const pulse = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * 2 * Math.PI)

  return (
    <g>
      <text x={24} y={34} fontSize={18} fontWeight={700} fill={TONE.fg}>
        Square planar [MABXL]
      </text>
      <rect
        x={392}
        y={14}
        width={128}
        height={32}
        rx={16}
        fill={TONE.accent}
        fillOpacity={0.12 + 0.06 * pulse}
        stroke={TONE.accent}
        strokeWidth={1.6}
      />
      <text x={456} y={36} textAnchor="middle" fontSize={16} fontWeight={700} fill={TONE.accent}>
        Count: 3
      </text>
      <text x={24} y={62} fontSize={16} fill={TONE.muted}>
        Fix A at top-left and pick which partner sits opposite A
      </text>

      {configs.map((cfg, idx) => {
        const cardIn = reducedMotion ? 1 : smooth01(segmentProgress(play, idx * 0.14, idx * 0.14 + 0.54))
        const dy = reducedMotion ? 0 : lerp(8, 0, cardIn)
        return (
          <g key={idx} opacity={0.2 + 0.8 * cardIn} transform={`translate(0 ${dy.toFixed(1)})`}>
            <rect
              x={cfg.cx - 80}
              y={86}
              width={160}
              height={286}
              rx={12}
              fill={TONE.raised}
              stroke={TONE.guide}
              strokeWidth={1.5}
            />
            <SquarePlanarComplex
              cx={cfg.cx}
              cy={208}
              radius={44}
              metal="M"
              ligands={cfg.ligands}
              highlightPair={[0, 2]}
              fontSize={16}
            />
            <text x={cfg.cx} y={322} textAnchor="middle" fontSize={18} fontWeight={700} fill={TONE.fg}>
              {cfg.caption}
            </text>
            <text x={cfg.cx} y={348} textAnchor="middle" fontSize={16} fill={TONE.muted}>
              {cfg.opp}
            </text>
          </g>
        )
      })}

      <text x={W / 2} y={414} textAnchor="middle" fontSize={16} fill={TONE.muted}>
        Three distinct partners opposite A give two cis and one trans isomer.
      </text>
    </g>
  )
}

function StepTetrahedral({
  play,
  active,
  paused,
  reducedMotion,
}: {
  play: number
  active: boolean
  paused: boolean
  reducedMotion: boolean
}) {
  const [yaw, setYaw] = useState(24)
  const phaseRef = useRef(0)

  useEffect(() => {
    if (reducedMotion || !active || paused) return
    let raf = 0
    let last = performance.now()
    let phase = phaseRef.current
    const tick = (t: number) => {
      const dt = Math.min(0.1, (t - last) / 1000)
      last = t
      phase += dt * 0.55
      phaseRef.current = phase
      setYaw(24 + SMath.sin(phase) * 55)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [active, paused, reducedMotion])

  const renderedYaw = reducedMotion ? 24 : yaw
  const cardsIn = reducedMotion ? 1 : smooth01(segmentProgress(play, 0, 0.48))
  const bannerIn = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.3, 0.8))

  return (
    <g>
      <text x={W / 2} y={32} textAnchor="middle" fontSize={18} fontWeight={700} fill={TONE.fg}>
        Tetrahedral [MX2L2]
      </text>
      <text x={W / 2} y={56} textAnchor="middle" fontSize={16} fill={TONE.muted}>
        Rotating returns the same relative arrangement
      </text>

      {/* Left: rotating tetrahedron */}
      <g opacity={0.25 + 0.75 * cardsIn}>
        <rect x={18} y={76} width={258} height={290} rx={12} fill={TONE.raised} stroke={TONE.guide} strokeWidth={1.5} />
        <TetrahedralComplex
          cx={147}
          cy={218}
          radius={76}
          metal="M"
          ligands={[LIG_X, LIG_X, LIG_L, LIG_L]}
          yawDeg={renderedYaw}
          pitchDeg={14}
          fontSize={16}
        />
        <text x={147} y={346} textAnchor="middle" fontSize={16} fill={TONE.muted}>
          3D rotation gives same isomer
        </text>
      </g>

      {/* Right: all 6 vertex pairs joined */}
      <g opacity={0.25 + 0.75 * cardsIn}>
        <rect x={290} y={76} width={232} height={290} rx={12} fill={TONE.raised} stroke={TONE.guide} strokeWidth={1.5} />
        <TetrahedralComplex
          cx={406}
          cy={212}
          radius={70}
          metal="M"
          ligands={[LIG_X, LIG_X, LIG_L, LIG_L]}
          yawDeg={18}
          pitchDeg={16}
          showAllEdges
          fontSize={16}
        />
        <text x={406} y={322} textAnchor="middle" fontSize={16} fontWeight={700} fill={TONE.fg}>
          6 of 6 pairs adjacent
        </text>
        <text x={406} y={346} textAnchor="middle" fontSize={16} fill={TONE.muted}>
          Every angle is 109.5 deg
        </text>
      </g>

      {/* Bottom note */}
      <g opacity={0.3 + 0.7 * bannerIn}>
        <rect x={100} y={386} width={340} height={44} rx={10} fill={TONE.caution} fillOpacity={0.14} stroke={TONE.caution} strokeWidth={1.6} />
        <text x={W / 2} y={414} textAnchor="middle" fontSize={17} fontWeight={700} fill={TONE.fg}>
          No geometrical isomers
        </text>
      </g>
    </g>
  )
}

function StepOctaCisTrans({ play, reducedMotion }: { play: number; reducedMotion: boolean }) {
  const topIn = reducedMotion ? 1 : smooth01(segmentProgress(play, 0, 0.45))
  const botIn = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.22, 0.72))
  const swapT = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.34, 0.92))
  const showSwap = !reducedMotion && swapT > 0.02 && swapT < 0.98

  // In top-right card (cx=400, cy=124, radius=56), X moves from vertex 3 (front-right) to vertex 1 (bottom)
  const pV3 = project3D(OCTA_VERTS[3], 400, 124, 56)
  const pV1 = project3D(OCTA_VERTS[1], 400, 124, 56)
  const ctrl = { x: pV3.x + 28, y: (pV3.y + pV1.y) / 2 + 12 }
  const movingX = quadPoint(pV3, ctrl, pV1, swapT)

  return (
    <g>
      <text x={W / 2} y={28} textAnchor="middle" fontSize={17} fontWeight={700} fill={TONE.fg}>
        Octahedral [MX2L4] and [MX2(L-L)2]
      </text>

      {/* Top row: [MX2L4] */}
      <g opacity={0.25 + 0.75 * topIn}>
        <rect x={16} y={42} width={248} height={192} rx={10} fill={TONE.raised} stroke={TONE.guide} strokeWidth={1.4} />
        <OctahedralComplex
          cx={140}
          cy={124}
          radius={56}
          metal="Co"
          ligands={[LIG_X, LIG_L, LIG_L, LIG_X, LIG_L, LIG_L]}
          highlightPair={[0, 3]}
          fontSize={16}
        />
        <text x={140} y={222} textAnchor="middle" fontSize={16} fontWeight={700} fill={TONE.fg}>
          cis-[MX2L4] (90 deg)
        </text>

        <rect x={276} y={42} width={248} height={192} rx={10} fill={TONE.raised} stroke={TONE.guide} strokeWidth={1.4} />
        <OctahedralComplex
          cx={400}
          cy={124}
          radius={56}
          metal="Co"
          ligands={[LIG_X, LIG_X, LIG_L, LIG_L, LIG_L, LIG_L]}
          highlightPair={[0, 1]}
          fontSize={16}
        />
        {showSwap && (
          <g>
            <path
              d={`M ${pV3.x.toFixed(1)} ${pV3.y.toFixed(1)} Q ${ctrl.x.toFixed(1)} ${ctrl.y.toFixed(1)} ${pV1.x.toFixed(1)} ${pV1.y.toFixed(1)}`}
              fill="none"
              stroke={TONE.x}
              strokeWidth={2}
              strokeDasharray="4 3"
            />
            <circle cx={movingX.x} cy={movingX.y} r={12} fill={TONE.x} stroke={TONE.surface} strokeWidth={2} />
            <text x={movingX.x} y={movingX.y + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--accent-fg)">
              X
            </text>
          </g>
        )}
        <text x={400} y={222} textAnchor="middle" fontSize={16} fontWeight={700} fill={TONE.fg}>
          trans-[MX2L4] (180 deg)
        </text>
      </g>

      {/* Bottom row: [MX2(L-L)2] with en arcs */}
      <g opacity={0.2 + 0.8 * botIn}>
        <rect x={16} y={246} width={248} height={192} rx={10} fill={TONE.raised} stroke={TONE.guide} strokeWidth={1.4} />
        <OctahedralComplex
          cx={140}
          cy={328}
          radius={54}
          metal="Co"
          ligands={[LIG_X, LIG_N, LIG_N, LIG_X, LIG_N, LIG_N]}
          chelates={[
            { from: 1, to: 2, label: 'en' },
            { from: 4, to: 5, label: 'en' },
          ]}
          fontSize={16}
        />
        <text x={140} y={426} textAnchor="middle" fontSize={16} fontWeight={700} fill={TONE.fg}>
          cis-[MX2(en)2]
        </text>

        <rect x={276} y={246} width={248} height={192} rx={10} fill={TONE.raised} stroke={TONE.guide} strokeWidth={1.4} />
        <OctahedralComplex
          cx={400}
          cy={328}
          radius={54}
          metal="Co"
          ligands={[LIG_X, LIG_X, LIG_N, LIG_N, LIG_N, LIG_N]}
          chelates={[
            { from: 2, to: 3, label: 'en' },
            { from: 4, to: 5, label: 'en' },
          ]}
          fontSize={16}
        />
        <text x={400} y={426} textAnchor="middle" fontSize={16} fontWeight={700} fill={TONE.fg}>
          trans-[MX2(en)2]
        </text>
      </g>
    </g>
  )
}

function StepFacMer({ play, reducedMotion }: { play: number; reducedMotion: boolean }) {
  const leftIn = reducedMotion ? 1 : smooth01(segmentProgress(play, 0, 0.4))
  const rightIn = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.16, 0.56))
  const swapT = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.36, 0.92))
  const showSwap = !reducedMotion && swapT > 0.02 && swapT < 0.98

  // In mer (cx=400, cy=214, radius=74), ligand 'a' moves from vertex 2 (front-left) to vertex 1 (bottom)
  const pV2 = project3D(OCTA_VERTS[2], 400, 214, 74)
  const pV1 = project3D(OCTA_VERTS[1], 400, 214, 74)
  const ctrlA = { x: pV2.x - 16, y: pV1.y + 8 }
  const ctrlB = { x: pV1.x + 18, y: pV2.y + 24 }
  const movingA = quadPoint(pV2, ctrlA, pV1, swapT)
  const movingB = quadPoint(pV1, ctrlB, pV2, swapT)

  return (
    <g>
      <text x={W / 2} y={32} textAnchor="middle" fontSize={18} fontWeight={700} fill={TONE.fg}>
        Octahedral [Ma3b3]: fac and mer
      </text>
      <text x={W / 2} y={56} textAnchor="middle" fontSize={16} fill={TONE.muted}>
        Example: [Co(NH3)3(NO2)3] (NCERT Fig. 5.5)
      </text>

      {/* Left: fac */}
      <g opacity={0.25 + 0.75 * leftIn}>
        <rect x={18} y={76} width={244} height={316} rx={12} fill={TONE.raised} stroke={TONE.guide} strokeWidth={1.5} />
        <OctahedralComplex
          cx={140}
          cy={214}
          radius={74}
          metal="Co"
          ligands={[LIG_a, LIG_b, LIG_a, LIG_a, LIG_b, LIG_b]}
          shadedFace={[0, 2, 3]}
          fontSize={16}
        />
        <text x={140} y={342} textAnchor="middle" fontSize={18} fontWeight={700} fill={TONE.fg}>
          fac (facial)
        </text>
        <text x={140} y={368} textAnchor="middle" fontSize={16} fill={TONE.muted}>
          Three a on one face
        </text>
      </g>

      {/* Right: mer */}
      <g opacity={0.25 + 0.75 * rightIn}>
        <rect x={278} y={76} width={244} height={316} rx={12} fill={TONE.raised} stroke={TONE.guide} strokeWidth={1.5} />
        <OctahedralComplex
          cx={400}
          cy={214}
          radius={74}
          metal="Co"
          ligands={[LIG_a, LIG_a, LIG_b, LIG_a, LIG_b, LIG_b]}
          meridianTriple={[0, 3, 1]}
          fontSize={16}
        />
        {showSwap && (
          <g>
            <path
              d={`M ${pV2.x.toFixed(1)} ${pV2.y.toFixed(1)} Q ${ctrlA.x.toFixed(1)} ${ctrlA.y.toFixed(1)} ${pV1.x.toFixed(1)} ${pV1.y.toFixed(1)}`}
              fill="none"
              stroke={TONE.x}
              strokeWidth={2}
              strokeDasharray="4 3"
            />
            <circle cx={movingA.x} cy={movingA.y} r={14} fill={TONE.x} stroke={TONE.surface} strokeWidth={2} />
            <text x={movingA.x} y={movingA.y + 5} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--accent-fg)">
              a
            </text>
            <circle cx={movingB.x} cy={movingB.y} r={14} fill={TONE.l} stroke={TONE.surface} strokeWidth={2} />
            <text x={movingB.x} y={movingB.y + 5} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--accent-fg)">
              b
            </text>
          </g>
        )}
        <text x={400} y={342} textAnchor="middle" fontSize={18} fontWeight={700} fill={TONE.fg}>
          mer (meridional)
        </text>
        <text x={400} y={368} textAnchor="middle" fontSize={16} fill={TONE.muted}>
          Three a along meridian
        </text>
      </g>

      <text x={W / 2} y={424} textAnchor="middle" fontSize={16} fill={TONE.muted}>
        Green = a (NH3), Blue = b (NO2)
      </text>
    </g>
  )
}

export function GeometricalIsomerBuilder({ step, reducedMotion }: GeometricalIsomerBuilderProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const [replayTick, setReplayTick] = useState(0)
  const [pausedState, setPausedState] = useState<{ step: number; paused: boolean }>({ step, paused: false })

  const visual = geometricStepVisual(step)
  const paused = pausedState.step === step ? pausedState.paused : false

  const play = useProgressPlay(`${visual}-${replayTick}`, reducedMotion, 2.15)
  const cycle = useAmbientCycle(isActive && !paused && !reducedMotion, reducedMotion, 3.8, 0.35)

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        role="img"
        aria-label="Geometrical isomerism in square planar MX2L2 and MABXL, tetrahedral MX2L2, octahedral MX2L4 and MX2(L-L)2, and fac/mer Ma3b3 complexes"
        className={motionStyles.scrollySvg}
      >
        {visual === 'sq-cis-trans' && <StepSquareCisTrans play={play} reducedMotion={reducedMotion} />}
        {visual === 'sq-mabxl' && <StepSquareMabxl play={play} cycle={cycle} reducedMotion={reducedMotion} />}
        {visual === 'tetrahedral' && (
          <StepTetrahedral play={play} active={isActive} paused={paused} reducedMotion={reducedMotion} />
        )}
        {visual === 'oct-cis-trans' && <StepOctaCisTrans play={play} reducedMotion={reducedMotion} />}
        {visual === 'oct-fac-mer' && <StepFacMer play={play} reducedMotion={reducedMotion} />}
      </svg>

      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>
          {visual === 'sq-cis-trans'
            ? 'Swap adjacent (90°) and opposite (180°) corners in square planar [MX₂L₂]'
            : visual === 'sq-mabxl'
              ? 'Three distinct partners opposite A yield 2 cis and 1 trans isomer'
              : visual === 'tetrahedral'
                ? 'All 6 vertex pairs are equivalent at 109.5°'
                : visual === 'oct-cis-trans'
                  ? 'Octahedral 90° (cis) vs 180° (trans) ligand placement'
                  : 'Face-sharing (fac) vs meridian-sharing (mer) arrangement'}
        </p>
        <div className={motionStyles.scrollyBtnGroup}>
          {visual === 'tetrahedral' && (
            <button
              type="button"
              className={motionStyles.scrollyBtn}
              aria-pressed={paused}
              onClick={() => setPausedState({ step, paused: !paused })}
            >
              {paused ? 'Resume rotation' : 'Pause rotation'}
            </button>
          )}
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            onClick={() => setReplayTick((t) => t + 1)}
          >
            Replay step
          </button>
        </div>
      </div>
    </div>
  )
}
