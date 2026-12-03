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
import { chiralityStepVisual } from './isomer-steps'
import { OctahedralComplex, TONE, type ChelateArcSpec, type LigandStyle } from './ComplexDiagrams'

export interface ChiralityMirrorProps {
  step: number
  reducedMotion: boolean
}

const W = 540
const H = 450

const LIG_N: LigandStyle = { label: 'N', fill: TONE.en }
const LIG_CL: LigandStyle = { label: 'Cl', fill: TONE.x }

const TRIS_LIGANDS: readonly [LigandStyle, LigandStyle, LigandStyle, LigandStyle, LigandStyle, LigandStyle] = [
  LIG_N, LIG_N, LIG_N, LIG_N, LIG_N, LIG_N,
]

/** Three en arcs spanning adjacent vertices in a clockwise propeller twist. */
const TRIS_CHELATES: readonly ChelateArcSpec[] = [
  { from: 0, to: 2, label: 'en' },
  { from: 3, to: 4, label: 'en' },
  { from: 1, to: 5, label: 'en' },
]

function StepPropellers({
  play,
  cycle,
  reducedMotion,
}: {
  play: number
  cycle: number
  reducedMotion: boolean
}) {
  const pulse = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * 2 * Math.PI)
  const leftIn = reducedMotion ? 1 : smooth01(segmentProgress(play, 0, 0.38))
  const reflectIn = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.22, 0.88))
  const rightX = reducedMotion ? 406 : lerp(336, 406, reflectIn)
  const shimmerY = lerp(118, 356, cycle)

  return (
    <g>
      <text x={W / 2} y={32} textAnchor="middle" fontSize={18} fontWeight={700} fill={TONE.fg}>
        Optical isomers of [Co(en)₃]³⁺
      </text>
      <text x={W / 2} y={56} textAnchor="middle" fontSize={16} fill={TONE.muted}>
        Mirror-image propellers (NCERT Fig. 5.6)
      </text>

      {/* Left propeller: d */}
      <g opacity={0.25 + 0.75 * leftIn}>
        <OctahedralComplex
          cx={134}
          cy={226}
          radius={72}
          metal="Co"
          ligands={TRIS_LIGANDS}
          chelates={TRIS_CHELATES}
          fontSize={16}
        />
        <text x={134} y={350} textAnchor="middle" fontSize={18} fontWeight={700} fill={TONE.fg}>
          d (dextro)
        </text>
        <text x={134} y={374} textAnchor="middle" fontSize={16} fill={TONE.muted}>
          Clockwise twist
        </text>
      </g>

      {/* Central mirror line with shimmer */}
      {!reducedMotion && (
        <rect
          x={W / 2 - 4}
          y={114}
          width={8}
          height={262}
          rx={4}
          fill={TONE.accent}
          fillOpacity={0.07 + 0.08 * pulse}
        />
      )}
      <line
        x1={W / 2}
        y1={84}
        x2={W / 2}
        y2={376}
        stroke={TONE.accent}
        strokeWidth={2.4}
        strokeDasharray="8 6"
        opacity={reducedMotion ? 1 : 0.65 + 0.35 * pulse}
      />
      {!reducedMotion && (
        <circle cx={W / 2} cy={shimmerY} r={4} fill={TONE.accent} opacity={0.55 + 0.45 * pulse} />
      )}
      <rect x={W / 2 - 38} y={84} width={76} height={28} rx={14} fill={TONE.surface} stroke={TONE.accent} strokeWidth={1.6} />
      <text x={W / 2} y={104} textAnchor="middle" fontSize={16} fontWeight={700} fill={TONE.accent}>
        Mirror
      </text>

      {/* Right propeller: l */}
      <g opacity={0.2 + 0.8 * reflectIn}>
        <OctahedralComplex
          cx={rightX}
          cy={226}
          radius={72}
          metal="Co"
          ligands={TRIS_LIGANDS}
          chelates={TRIS_CHELATES}
          mirrored
          fontSize={16}
        />
        <text x={406} y={350} textAnchor="middle" fontSize={18} fontWeight={700} fill={TONE.fg}>
          l (laevo)
        </text>
        <text x={406} y={374} textAnchor="middle" fontSize={16} fill={TONE.muted}>
          Anticlockwise twist
        </text>
      </g>

      <text x={W / 2} y={420} textAnchor="middle" fontSize={16} fill={TONE.muted}>
        Three didentate en rings wrap round Co in opposite senses.
      </text>
    </g>
  )
}

function StepSuperimpose({
  play,
  cycle,
  reducedMotion,
}: {
  play: number
  cycle: number
  reducedMotion: boolean
}) {
  const glideT = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.08, 0.78))
  const ghostX = 136 + glideT * (382 - 136)
  const pulse = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * 2 * Math.PI)
  const settled = reducedMotion || glideT >= 0.96

  const mismatchChelates: readonly ChelateArcSpec[] = TRIS_CHELATES.map((c, idx) => ({
    ...c,
    highlight: idx !== 1,
    tone: idx !== 1 ? TONE.enMismatch : TONE.en,
  }))

  return (
    <g>
      <text x={W / 2} y={32} textAnchor="middle" fontSize={18} fontWeight={700} fill={TONE.fg}>
        Try to superimpose d onto l
      </text>
      <text x={W / 2} y={56} textAnchor="middle" fontSize={16} fill={TONE.muted}>
        Slide and rotate: the en rings fail to match
      </text>

      {/* Left origin outline */}
      <OctahedralComplex
        cx={136}
        cy={216}
        radius={66}
        metal="Co"
        ligands={TRIS_LIGANDS}
        chelates={TRIS_CHELATES}
        opacity={0.35}
        fontSize={16}
      />

      {/* Slide arrow */}
      <line x1={210} y1={216} x2={290} y2={216} stroke={TONE.accent} strokeWidth={2.4} strokeDasharray="5 4" />
      <polygon points="296,216 284,209 284,223" fill={TONE.accent} />

      {/* Target l complex */}
      <OctahedralComplex
        cx={382}
        cy={216}
        radius={66}
        metal="Co"
        ligands={TRIS_LIGANDS}
        chelates={TRIS_CHELATES}
        mirrored
        fontSize={16}
      />

      {/* Sliding translucent copy of d with glowing mismatched arcs */}
      <OctahedralComplex
        cx={ghostX}
        cy={216}
        radius={66}
        metal="Co"
        ligands={TRIS_LIGANDS}
        chelates={mismatchChelates}
        opacity={reducedMotion ? 0.78 : settled ? 0.68 + 0.14 * pulse : 0.78}
        fontSize={16}
      />

      {/* Result banner */}
      <g opacity={reducedMotion ? 1 : 0.35 + 0.65 * smooth01(segmentProgress(play, 0.55, 0.92))}>
        <rect
          x={86}
          y={356}
          width={368}
          height={58}
          rx={12}
          fill={TONE.enMismatch}
          fillOpacity={settled && !reducedMotion ? 0.12 + 0.06 * pulse : 0.14}
          stroke={TONE.enMismatch}
          strokeWidth={1.8}
        />
        <text x={W / 2} y={382} textAnchor="middle" fontSize={18} fontWeight={700} fill={TONE.fg}>
          Not superimposable: chiral
        </text>
        <text x={W / 2} y={404} textAnchor="middle" fontSize={16} fill={TONE.muted}>
          Glowing arcs clash however you rotate the copy
        </text>
      </g>
    </g>
  )
}

function PolarimeterCell({
  cx,
  title,
  angleDeg,
  targetSign,
  readout,
  tone,
}: {
  cx: number
  title: string
  angleDeg: number
  targetSign: number
  readout: string
  tone: string
}) {
  const cy = 266
  const r = 46
  const rad = ((angleDeg - 90) * Math.PI) / 180
  const dx = SMath.cos(rad) * (r - 8)
  const dy = SMath.sin(rad) * (r - 8)
  return (
    <g>
      <rect x={cx - 76} y={144} width={152} height={248} rx={12} fill={TONE.raised} stroke={TONE.guide} strokeWidth={1.5} />
      <text x={cx} y={176} textAnchor="middle" fontSize={17} fontWeight={700} fill={TONE.fg}>
        {title}
      </text>
      {/* Dial circle */}
      <circle cx={cx} cy={cy} r={r} fill={TONE.surface} stroke={TONE.bond} strokeWidth={1.8} />
      {/* Incident vertical plane */}
      <line x1={cx} y1={cy - r + 6} x2={cx} y2={cy + r - 6} stroke={TONE.muted} strokeWidth={1.8} strokeDasharray="4 4" />
      {/* Rotated plane */}
      <line x1={cx - dx} y1={cy - dy} x2={cx + dx} y2={cy + dy} stroke={tone} strokeWidth={3.4} strokeLinecap="round" />
      <circle cx={cx + dx} cy={cy + dy} r={4.5} fill={tone} />
      <text x={cx} y={344} textAnchor="middle" fontSize={17} fontWeight={700} fill={tone}>
        {readout}
      </text>
      <text x={cx} y={372} textAnchor="middle" fontSize={16} fill={TONE.muted}>
        {targetSign === 0 ? 'Unrotated' : targetSign > 0 ? 'Tilts right' : 'Tilts left'}
      </text>
    </g>
  )
}

function StepPolarimeter({ play, reducedMotion }: { play: number; reducedMotion: boolean }) {
  const rotT = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.12, 0.86))
  const mixT = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.45, 0.96))

  return (
    <g>
      <text x={W / 2} y={34} textAnchor="middle" fontSize={18} fontWeight={700} fill={TONE.fg}>
        Plane-polarised light in a polarimeter
      </text>
      <text x={W / 2} y={60} textAnchor="middle" fontSize={16} fill={TONE.muted}>
        Enantiomers rotate the plane by equal and opposite angles
      </text>

      {/* Legend */}
      <line x1={128} y1={104} x2={164} y2={104} stroke={TONE.muted} strokeWidth={2} strokeDasharray="4 4" />
      <text x={174} y={110} fontSize={16} fill={TONE.muted}>
        Incident plane
      </text>
      <line x1={314} y1={104} x2={350} y2={104} stroke={TONE.accent} strokeWidth={3.4} />
      <text x={360} y={110} fontSize={16} fill={TONE.fg}>
        Emergent plane
      </text>

      <PolarimeterCell cx={96} title="d solution" angleDeg={32 * rotT} targetSign={1} readout="+θ" tone={TONE.accent} />
      <PolarimeterCell cx={270} title="l solution" angleDeg={-32 * rotT} targetSign={-1} readout="-θ" tone={TONE.b} />
      <g opacity={reducedMotion ? 1 : 0.35 + 0.65 * mixT}>
        <PolarimeterCell cx={444} title="Equal d + l" angleDeg={0} targetSign={0} readout="0°" tone={TONE.success} />
      </g>

      <text x={W / 2} y={424} textAnchor="middle" fontSize={16} fill={TONE.muted}>
        Equal amounts of d and l cancel out: zero net rotation.
      </text>
    </g>
  )
}

function StepCisVsTransPt({
  play,
  cycle,
  reducedMotion,
}: {
  play: number
  cycle: number
  reducedMotion: boolean
}) {
  const pulse = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * 2 * Math.PI)
  const topIn = reducedMotion ? 1 : smooth01(segmentProgress(play, 0, 0.48))
  const botIn = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.25, 0.78))

  const cisLigands: readonly [LigandStyle, LigandStyle, LigandStyle, LigandStyle, LigandStyle, LigandStyle] = [
    LIG_CL, LIG_N, LIG_N, LIG_CL, LIG_N, LIG_N,
  ]
  const cisChelates: readonly ChelateArcSpec[] = [
    { from: 1, to: 2, label: 'en' },
    { from: 4, to: 5, label: 'en' },
  ]
  const transLigands: readonly [LigandStyle, LigandStyle, LigandStyle, LigandStyle, LigandStyle, LigandStyle] = [
    LIG_CL, LIG_CL, LIG_N, LIG_N, LIG_N, LIG_N,
  ]
  const transChelates: readonly ChelateArcSpec[] = [
    { from: 2, to: 3, label: 'en' },
    { from: 4, to: 5, label: 'en' },
  ]

  return (
    <g>
      <text x={W / 2} y={28} textAnchor="middle" fontSize={17} fontWeight={700} fill={TONE.fg}>
        [PtCl₂(en)₂]²⁺: cis vs trans (NCERT Fig. 5.7)
      </text>

      {/* Top box: cis pair (chiral) */}
      <g opacity={0.25 + 0.75 * topIn}>
        <rect x={16} y={42} width={508} height={192} rx={12} fill={TONE.raised} stroke={TONE.en} strokeWidth={1.6} />
        <OctahedralComplex cx={136} cy={126} radius={52} metal="Pt" ligands={cisLigands} chelates={cisChelates} fontSize={16} />
        <line
          x1={270}
          y1={56}
          x2={270}
          y2={190}
          stroke={TONE.accent}
          strokeWidth={2}
          strokeDasharray="6 4"
          opacity={reducedMotion ? 1 : 0.6 + 0.4 * pulse}
        />
        <OctahedralComplex cx={404} cy={126} radius={52} metal="Pt" ligands={cisLigands} chelates={cisChelates} mirrored fontSize={16} />
        <text x={44} y={70} fontSize={16} fontWeight={700} fill={TONE.en}>
          d
        </text>
        <text x={496} y={70} textAnchor="end" fontSize={16} fontWeight={700} fill={TONE.en}>
          l
        </text>
        <text x={W / 2} y={222} textAnchor="middle" fontSize={16} fontWeight={700} fill={TONE.fg}>
          cis: chiral, optically active (non-superimposable)
        </text>
      </g>

      {/* Bottom box: trans (achiral with mirror plane) */}
      <g opacity={0.2 + 0.8 * botIn}>
        <rect x={16} y={246} width={508} height={192} rx={12} fill={TONE.raised} stroke={TONE.guide} strokeWidth={1.6} />
        <OctahedralComplex
          cx={176}
          cy={330}
          radius={52}
          metal="Pt"
          ligands={transLigands}
          chelates={transChelates}
          showMirrorPlane
          fontSize={16}
        />
        <text x={388} y={310} textAnchor="middle" fontSize={17} fontWeight={700} fill={TONE.fg}>
          trans: achiral
        </text>
        <text x={388} y={336} textAnchor="middle" fontSize={16} fill={TONE.muted}>
          Dashed mirror plane cuts
        </text>
        <text x={388} y={360} textAnchor="middle" fontSize={16} fill={TONE.muted}>
          both Cl and Pt: matches
        </text>
        <text x={388} y={384} textAnchor="middle" fontSize={16} fill={TONE.muted}>
          its own reflection.
        </text>
      </g>
    </g>
  )
}

export function ChiralityMirror({ step, reducedMotion }: ChiralityMirrorProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const [replayTick, setReplayTick] = useState(0)

  const visual = chiralityStepVisual(step)
  const play = useProgressPlay(`${visual}-${replayTick}`, reducedMotion, 2.15)
  const cycle = useAmbientCycle(isActive && !reducedMotion, reducedMotion, 3.8, 0.35)

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        role="img"
        aria-label="Optical isomerism: d and l propellers of [Co(en)3]3+, non-superimposability, polarised light rotation, and cis versus trans [PtCl2(en)2]2+"
        className={motionStyles.scrollySvg}
      >
        {visual === 'propellers' && <StepPropellers play={play} cycle={cycle} reducedMotion={reducedMotion} />}
        {visual === 'superimpose' && <StepSuperimpose play={play} cycle={cycle} reducedMotion={reducedMotion} />}
        {visual === 'polarimeter' && <StepPolarimeter play={play} reducedMotion={reducedMotion} />}
        {visual === 'cis-vs-trans' && <StepCisVsTransPt play={play} cycle={cycle} reducedMotion={reducedMotion} />}
      </svg>

      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>
          {visual === 'propellers'
            ? 'Mirror reflection reverses propeller handedness (d ↔ l)'
            : visual === 'superimpose'
              ? 'Superposition test: sliding d onto l fails to align the chelate rings'
              : visual === 'polarimeter'
                ? 'Equal and opposite optical rotations (+θ and −θ) cancel to 0°'
                : 'cis-[PtCl₂(en)₂]²⁺ lacks a symmetry plane; trans has one'}
        </p>
        <div className={motionStyles.scrollyBtnGroup}>
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            onClick={() => setReplayTick((t) => t + 1)}
          >
            Replay check
          </button>
        </div>
      </div>
    </div>
  )
}
