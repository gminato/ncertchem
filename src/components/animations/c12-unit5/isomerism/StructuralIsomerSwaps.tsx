'use client'

import { useRef, useState } from 'react'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  quadPoint,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
} from '../motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'
import { SMath } from '@/lib/stable-math'
import { structuralStepVisual } from './isomer-steps'
import { OctahedralComplex, TONE, type LigandStyle } from './ComplexDiagrams'

export interface StructuralIsomerSwapsProps {
  step: number
  reducedMotion: boolean
}

const W = 540
const H = 450

const LIG_NH3: LigandStyle = { label: 'N', fill: TONE.l }
const LIG_CN: LigandStyle = { label: 'CN', fill: TONE.b }
const LIG_H2O: LigandStyle = { label: 'O', fill: TONE.accent }
const LIG_CL: LigandStyle = { label: 'Cl', fill: TONE.x }
const LIG_SO4: LigandStyle = { label: 'SO₄', fill: TONE.yellow }
const LIG_BR: LigandStyle = { label: 'Br', fill: TONE.b }
const LIG_ONO: LigandStyle = { label: 'O', fill: TONE.red }
const LIG_NO2: LigandStyle = { label: 'N', fill: TONE.yellow }

function StepLinkage({
  play,
  cycle,
  reducedMotion,
}: {
  play: number
  cycle: number
  reducedMotion: boolean
}) {
  const pulse = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * 2 * Math.PI)
  const swapT = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.14, 0.88))
  const rightIn = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.28, 0.92))
  const showFlight = !reducedMotion && swapT > 0.02 && swapT < 0.98

  // Top ligand on Co sits at (129, 140) on left and (411, 140) on right
  const p0 = { x: 129, y: 140 }
  const ctrl = { x: 270, y: 92 }
  const p2 = { x: 411, y: 140 }
  const carrier = quadPoint(p0, ctrl, p2, swapT)
  const ambientBead = !reducedMotion ? quadPoint({ x: 248, y: 188 }, { x: 270, y: 162 }, { x: 292, y: 188 }, cycle) : null

  return (
    <g>
      <text x={W / 2} y={32} textAnchor="middle" fontSize={18} fontWeight={700} fill={TONE.fg}>
        Linkage isomerism (5.4.3)
      </text>
      <text x={W / 2} y={56} textAnchor="middle" fontSize={16} fill={TONE.muted}>
        Ambidentate nitrite flips its donor atom on Co
      </text>

      {/* Left: Red O-bound (-ONO) */}
      <rect x={16} y={76} width={226} height={290} rx={12} fill={TONE.red} fillOpacity={0.1} stroke={TONE.red} strokeWidth={2} />
      <OctahedralComplex
        cx={129}
        cy={198}
        radius={58}
        metal="Co"
        ligands={[LIG_ONO, LIG_NH3, LIG_NH3, LIG_NH3, LIG_NH3, LIG_NH3]}
        fontSize={16}
      />
      <text x={129} y={306} textAnchor="middle" fontSize={17} fontWeight={700} fill={TONE.fg}>
        Co-ONO (red)
      </text>
      <text x={129} y={332} textAnchor="middle" fontSize={16} fill={TONE.muted}>
        Bound through O
      </text>
      <text x={129} y={356} textAnchor="middle" fontSize={16} fill={TONE.muted}>
        [Co(NH₃)₅(ONO)]Cl₂
      </text>

      {/* Center flip arrow */}
      <path d="M 248 188 Q 270 162 292 188" fill="none" stroke={TONE.fg} strokeWidth={2.4} opacity={0.7 + 0.3 * pulse} />
      <polygon points="295,191 284,187 291,179" fill={TONE.fg} />
      <path d="M 292 214 Q 270 240 248 214" fill="none" stroke={TONE.fg} strokeWidth={2.4} opacity={0.7 + 0.3 * pulse} />
      <polygon points="245,211 256,215 249,223" fill={TONE.fg} />
      <text x={W / 2} y={156} textAnchor="middle" fontSize={16} fontWeight={700} fill={TONE.fg}>
        Flip
      </text>
      {ambientBead && <circle cx={ambientBead.x} cy={ambientBead.y} r={3.6} fill={TONE.yellow} />}

      {/* Right: Yellow N-bound (-NO2) */}
      <g opacity={0.25 + 0.75 * rightIn}>
        <rect x={298} y={76} width={226} height={290} rx={12} fill={TONE.yellow} fillOpacity={0.14} stroke={TONE.yellow} strokeWidth={2} />
        <OctahedralComplex
          cx={411}
          cy={198}
          radius={58}
          metal="Co"
          ligands={[LIG_NO2, LIG_NH3, LIG_NH3, LIG_NH3, LIG_NH3, LIG_NH3]}
          fontSize={16}
        />
        <text x={411} y={306} textAnchor="middle" fontSize={17} fontWeight={700} fill={TONE.fg}>
          Co-NO₂ (yellow)
        </text>
        <text x={411} y={332} textAnchor="middle" fontSize={16} fill={TONE.muted}>
          Bound through N
        </text>
        <text x={411} y={356} textAnchor="middle" fontSize={16} fill={TONE.muted}>
          [Co(NH₃)₅(NO₂)]Cl₂
        </text>
      </g>

      {showFlight && (
        <g>
          <path
            d={`M ${p0.x} ${p0.y} Q ${ctrl.x} ${ctrl.y} ${p2.x} ${p2.y}`}
            fill="none"
            stroke={TONE.yellow}
            strokeWidth={2.2}
            strokeDasharray="5 4"
            opacity={0.75}
          />
          <circle
            cx={carrier.x}
            cy={carrier.y}
            r={14}
            fill={swapT < 0.5 ? TONE.red : TONE.yellow}
            stroke={TONE.surface}
            strokeWidth={2}
          />
          <text x={carrier.x} y={carrier.y + 5} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--accent-fg)">
            {swapT < 0.5 ? 'O' : 'N'}
          </text>
        </g>
      )}

      <text x={W / 2} y={414} textAnchor="middle" fontSize={16} fill={TONE.muted}>
        Five blue dots = NH₃; top ligand flips between O and N.
      </text>
    </g>
  )
}

function StepCoordination({
  play,
  cycle,
  reducedMotion,
}: {
  play: number
  cycle: number
  reducedMotion: boolean
}) {
  const sixNH3: readonly [LigandStyle, LigandStyle, LigandStyle, LigandStyle, LigandStyle, LigandStyle] = [
    LIG_NH3, LIG_NH3, LIG_NH3, LIG_NH3, LIG_NH3, LIG_NH3,
  ]
  const sixCN: readonly [LigandStyle, LigandStyle, LigandStyle, LigandStyle, LigandStyle, LigandStyle] = [
    LIG_CN, LIG_CN, LIG_CN, LIG_CN, LIG_CN, LIG_CN,
  ]

  const swapT = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.14, 0.88))
  const botIn = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.35, 0.95))
  const showFlight = !reducedMotion && swapT > 0.02 && swapT < 0.98

  // Curved crossing trajectories from top complexes to bottom swapped complexes
  const nh3Pt = quadPoint({ x: 136, y: 158 }, { x: 245, y: 218 }, { x: 350, y: 262 }, swapT)
  const cnPt = quadPoint({ x: 404, y: 158 }, { x: 295, y: 218 }, { x: 190, y: 262 }, swapT)
  const beadL = !reducedMotion ? quadPoint({ x: 190, y: 204 }, { x: 270, y: 206 }, { x: 340, y: 234 }, cycle) : null
  const beadR = !reducedMotion ? quadPoint({ x: 350, y: 204 }, { x: 270, y: 206 }, { x: 200, y: 234 }, cycle) : null

  return (
    <g>
      <text x={W / 2} y={24} textAnchor="middle" fontSize={18} fontWeight={700} fill={TONE.fg}>
        Coordination isomerism (5.4.4)
      </text>

      {/* Top pair */}
      <rect x={18} y={36} width={236} height={164} rx={10} fill={TONE.raised} stroke={TONE.l} strokeWidth={1.6} />
      <OctahedralComplex cx={136} cy={106} radius={54} yawDeg={12} pitchDeg={28} metal="Co" ligands={sixNH3} fontSize={16} />
      <text x={136} y={190} textAnchor="middle" fontSize={16} fontWeight={700} fill={TONE.fg}>
        [Co(NH₃)₆]³⁺
      </text>

      <rect x={286} y={36} width={236} height={164} rx={10} fill={TONE.raised} stroke={TONE.b} strokeWidth={1.6} />
      <OctahedralComplex cx={404} cy={106} radius={54} yawDeg={12} pitchDeg={28} metal="Cr" ligands={sixCN} fontSize={16} />
      <text x={404} y={190} textAnchor="middle" fontSize={16} fontWeight={700} fill={TONE.fg}>
        [Cr(CN)₆]³⁻
      </text>

      {/* Swap arrows */}
      <path d="M 190 204 Q 270 206 340 234" fill="none" stroke={TONE.l} strokeWidth={2.4} />
      <polygon points="346,236 334,237 337,228" fill={TONE.l} />
      <path d="M 350 204 Q 270 206 200 234" fill="none" stroke={TONE.b} strokeWidth={2.4} />
      <polygon points="194,236 206,237 203,228" fill={TONE.b} />
      {beadL && <circle cx={beadL.x} cy={beadL.y} r={3.5} fill={TONE.l} />}
      {beadR && <circle cx={beadR.x} cy={beadR.y} r={3.5} fill={TONE.b} />}

      <rect x={W / 2 - 64} y={206} width={128} height={26} rx={13} fill={TONE.surface} stroke={TONE.guide} strokeWidth={1.2} />
      <text x={W / 2} y={224} textAnchor="middle" fontSize={16} fontWeight={700} fill={TONE.fg}>
        Swap ligands
      </text>

      {/* Bottom pair */}
      <g opacity={0.25 + 0.75 * botIn}>
        <rect x={18} y={240} width={236} height={164} rx={10} fill={TONE.raised} stroke={TONE.l} strokeWidth={1.6} />
        <OctahedralComplex cx={136} cy={310} radius={54} yawDeg={12} pitchDeg={28} metal="Cr" ligands={sixNH3} fontSize={16} />
        <text x={136} y={394} textAnchor="middle" fontSize={16} fontWeight={700} fill={TONE.fg}>
          [Cr(NH₃)₆]³⁺
        </text>

        <rect x={286} y={240} width={236} height={164} rx={10} fill={TONE.raised} stroke={TONE.b} strokeWidth={1.6} />
        <OctahedralComplex cx={404} cy={310} radius={54} yawDeg={12} pitchDeg={28} metal="Co" ligands={sixCN} fontSize={16} />
        <text x={404} y={394} textAnchor="middle" fontSize={16} fontWeight={700} fill={TONE.fg}>
          [Co(CN)₆]³⁻
        </text>
      </g>

      {showFlight && (
        <g>
          <circle cx={nh3Pt.x} cy={nh3Pt.y} r={14} fill={TONE.l} stroke={TONE.surface} strokeWidth={2} />
          <text x={nh3Pt.x} y={nh3Pt.y + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--accent-fg)">
            N
          </text>
          <circle cx={cnPt.x} cy={cnPt.y} r={15} fill={TONE.b} stroke={TONE.surface} strokeWidth={2} />
          <text x={cnPt.x} y={cnPt.y + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--accent-fg)">
            CN
          </text>
        </g>
      )}

      <text x={W / 2} y={432} textAnchor="middle" fontSize={16} fill={TONE.muted}>
        Overall formula count is unchanged: 1 Co, 1 Cr, 6 NH₃, 6 CN⁻.
      </text>
    </g>
  )
}

function StepIonisation({
  play,
  cycle,
  reducedMotion,
}: {
  play: number
  cycle: number
  reducedMotion: boolean
}) {
  const swapT = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.14, 0.88))
  const rightIn = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.34, 0.94))
  const showFlight = !reducedMotion && swapT > 0.02 && swapT < 0.98

  // Upper arc: SO4^2- exits left sphere (106, 130) to right counter ion (488, 178)
  const so4P0 = { x: 106, y: 130 }
  const so4Ctrl = { x: 297, y: 74 }
  const so4P2 = { x: 488, y: 178 }
  const so4Pos = quadPoint(so4P0, so4Ctrl, so4P2, swapT)

  // Lower arc: Br- enters from left counter ion (218, 178) to right sphere (376, 130)
  const brP0 = { x: 218, y: 178 }
  const brCtrl = { x: 297, y: 246 }
  const brP2 = { x: 376, y: 130 }
  const brPos = quadPoint(brP0, brCtrl, brP2, swapT)

  const pulse = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * 2 * Math.PI)

  return (
    <g>
      <text x={W / 2} y={32} textAnchor="middle" fontSize={18} fontWeight={700} fill={TONE.fg}>
        Ionisation isomerism (5.4.5)
      </text>
      <text x={W / 2} y={56} textAnchor="middle" fontSize={16} fill={TONE.muted}>
        A ligand and counter ion swap across the bracket
      </text>

      {/* Left complex */}
      <rect x={16} y={76} width={238} height={292} rx={12} fill={TONE.raised} stroke={TONE.guide} strokeWidth={1.5} />
      <rect x={28} y={90} width={156} height={176} rx={10} fill={TONE.surface} stroke={TONE.accent} strokeWidth={2} />
      <OctahedralComplex
        cx={106}
        cy={178}
        radius={48}
        metal="Co"
        ligands={[LIG_SO4, LIG_NH3, LIG_NH3, LIG_NH3, LIG_NH3, LIG_NH3]}
        fontSize={16}
      />
      <circle cx={218} cy={178} r={22} fill={TONE.b} />
      <text x={218} y={184} textAnchor="middle" fontSize={16} fontWeight={700} fill="var(--accent-fg)">
        Br⁻
      </text>
      <text x={135} y={300} textAnchor="middle" fontSize={16} fontWeight={700} fill={TONE.fg}>
        [Co(NH₃)₅(SO₄)]Br
      </text>
      <text x={135} y={328} textAnchor="middle" fontSize={16} fill={TONE.muted}>
        Free ion in water:
      </text>
      <text x={135} y={352} textAnchor="middle" fontSize={16} fontWeight={700} fill={TONE.b}>
        Br⁻ (gives AgBr)
      </text>

      {/* Center swap arrow */}
      <line x1={258} y1={178} x2={282} y2={178} stroke={TONE.fg} strokeWidth={2.6} opacity={0.7 + 0.3 * pulse} />
      <polygon points="285,178 275,172 275,184" fill={TONE.fg} />

      {/* Right complex */}
      <g opacity={0.25 + 0.75 * rightIn}>
        <rect x={286} y={76} width={238} height={292} rx={12} fill={TONE.raised} stroke={TONE.guide} strokeWidth={1.5} />
        <rect x={298} y={90} width={156} height={176} rx={10} fill={TONE.surface} stroke={TONE.accent} strokeWidth={2} />
        <OctahedralComplex
          cx={376}
          cy={178}
          radius={48}
          metal="Co"
          ligands={[LIG_BR, LIG_NH3, LIG_NH3, LIG_NH3, LIG_NH3, LIG_NH3]}
          fontSize={16}
        />
        <circle cx={488} cy={178} r={26} fill={TONE.yellow} />
        <text x={488} y={184} textAnchor="middle" fontSize={16} fontWeight={700} fill="var(--accent-fg)">
          SO₄²⁻
        </text>
        <text x={405} y={300} textAnchor="middle" fontSize={16} fontWeight={700} fill={TONE.fg}>
          [Co(NH₃)₅Br]SO₄
        </text>
        <text x={405} y={328} textAnchor="middle" fontSize={16} fill={TONE.muted}>
          Free ion in water:
        </text>
        <text x={405} y={352} textAnchor="middle" fontSize={16} fontWeight={700} fill={TONE.yellow}>
          SO₄²⁻ (gives BaSO₄)
        </text>
      </g>

      {showFlight && (
        <g>
          <path
            d={`M ${so4P0.x} ${so4P0.y} Q ${so4Ctrl.x} ${so4Ctrl.y} ${so4P2.x} ${so4P2.y}`}
            fill="none"
            stroke={TONE.yellow}
            strokeWidth={2.2}
            strokeDasharray="5 4"
            opacity={0.75}
          />
          <path
            d={`M ${brP0.x} ${brP0.y} Q ${brCtrl.x} ${brCtrl.y} ${brP2.x} ${brP2.y}`}
            fill="none"
            stroke={TONE.b}
            strokeWidth={2.2}
            strokeDasharray="5 4"
            opacity={0.75}
          />
          <circle cx={so4Pos.x} cy={so4Pos.y} r={19} fill={TONE.yellow} stroke={TONE.surface} strokeWidth={2} />
          <text x={so4Pos.x} y={so4Pos.y + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--accent-fg)">
            SO₄²⁻
          </text>
          <circle cx={brPos.x} cy={brPos.y} r={16} fill={TONE.b} stroke={TONE.surface} strokeWidth={2} />
          <text x={brPos.x} y={brPos.y + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--accent-fg)">
            Br⁻
          </text>
        </g>
      )}

      <text x={W / 2} y={414} textAnchor="middle" fontSize={16} fill={TONE.muted}>
        Only the ion outside the bracket reacts in precipitation tests.
      </text>
    </g>
  )
}

function StepSolvate({
  play,
  cycle,
  reducedMotion,
}: {
  play: number
  cycle: number
  reducedMotion: boolean
}) {
  const swapT = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.14, 0.88))
  const rightIn = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.34, 0.94))
  const showFlight = !reducedMotion && swapT > 0.02 && swapT < 0.98

  // Upper arc: H2O moves from left sphere (105, 129) to right lattice (488, 214)
  const h2oP0 = { x: 105, y: 129 }
  const h2oCtrl = { x: 296, y: 82 }
  const h2oP2 = { x: 488, y: 214 }
  const h2oPos = quadPoint(h2oP0, h2oCtrl, h2oP2, swapT)

  // Lower arc: Cl- moves from left lattice (216, 142) to right sphere (377, 129)
  const clP0 = { x: 216, y: 142 }
  const clCtrl = { x: 296, y: 224 }
  const clP2 = { x: 377, y: 129 }
  const clPos = quadPoint(clP0, clCtrl, clP2, swapT)

  const pulse = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * 2 * Math.PI)

  return (
    <g>
      <text x={W / 2} y={32} textAnchor="middle" fontSize={18} fontWeight={700} fill={TONE.fg}>
        Solvate (hydrate) isomerism (5.4.6)
      </text>
      <text x={W / 2} y={56} textAnchor="middle" fontSize={16} fill={TONE.muted}>
        Water moves from the sphere into the crystal lattice
      </text>

      {/* Left: Violet [Cr(H2O)6]Cl3 */}
      <rect x={16} y={76} width={236} height={292} rx={12} fill={TONE.violet} fillOpacity={0.12} stroke={TONE.violet} strokeWidth={2} />
      <rect x={28} y={90} width={154} height={172} rx={10} fill={TONE.surface} stroke={TONE.violet} strokeWidth={1.8} />
      <OctahedralComplex
        cx={105}
        cy={176}
        radius={47}
        metal="Cr"
        ligands={[LIG_H2O, LIG_H2O, LIG_H2O, LIG_H2O, LIG_H2O, LIG_H2O]}
        fontSize={16}
      />
      <text x={216} y={142} textAnchor="middle" fontSize={16} fontWeight={700} fill={TONE.x}>
        Cl⁻
      </text>
      <text x={216} y={178} textAnchor="middle" fontSize={16} fontWeight={700} fill={TONE.x}>
        Cl⁻
      </text>
      <text x={216} y={214} textAnchor="middle" fontSize={16} fontWeight={700} fill={TONE.x}>
        Cl⁻
      </text>
      <text x={134} y={298} textAnchor="middle" fontSize={16} fontWeight={700} fill={TONE.fg}>
        [Cr(H₂O)₆]Cl₃
      </text>
      <text x={134} y={324} textAnchor="middle" fontSize={16} fontWeight={700} fill={TONE.violet}>
        Violet (3 free Cl⁻)
      </text>
      <text x={134} y={350} textAnchor="middle" fontSize={16} fill={TONE.muted}>
        0 lattice H₂O
      </text>

      {/* Center swap arrow */}
      <line x1={256} y1={176} x2={282} y2={176} stroke={TONE.fg} strokeWidth={2.6} opacity={0.7 + 0.3 * pulse} />
      <polygon points="285,176 275,170 275,182" fill={TONE.fg} />

      {/* Right: Grey-green [Cr(H2O)5Cl]Cl2.H2O */}
      <g opacity={0.25 + 0.75 * rightIn}>
        <rect x={288} y={76} width={236} height={292} rx={12} fill={TONE.greyGreen} fillOpacity={0.14} stroke={TONE.greyGreen} strokeWidth={2} />
        <rect x={300} y={90} width={154} height={172} rx={10} fill={TONE.surface} stroke={TONE.greyGreen} strokeWidth={1.8} />
        <OctahedralComplex
          cx={377}
          cy={176}
          radius={47}
          metal="Cr"
          ligands={[LIG_CL, LIG_H2O, LIG_H2O, LIG_H2O, LIG_H2O, LIG_H2O]}
          fontSize={16}
        />
        <text x={488} y={142} textAnchor="middle" fontSize={16} fontWeight={700} fill={TONE.x}>
          Cl⁻
        </text>
        <text x={488} y={178} textAnchor="middle" fontSize={16} fontWeight={700} fill={TONE.x}>
          Cl⁻
        </text>
        <text x={488} y={214} textAnchor="middle" fontSize={16} fontWeight={700} fill={TONE.accent}>
          H₂O
        </text>
        <text x={406} y={298} textAnchor="middle" fontSize={16} fontWeight={700} fill={TONE.fg}>
          [Cr(H₂O)₅Cl]Cl₂·H₂O
        </text>
        <text x={406} y={324} textAnchor="middle" fontSize={16} fontWeight={700} fill={TONE.greyGreen}>
          Grey-green (2 free Cl⁻)
        </text>
        <text x={406} y={350} textAnchor="middle" fontSize={16} fill={TONE.muted}>
          1 lattice H₂O
        </text>
      </g>

      {showFlight && (
        <g>
          <path
            d={`M ${h2oP0.x} ${h2oP0.y} Q ${h2oCtrl.x} ${h2oCtrl.y} ${h2oP2.x} ${h2oP2.y}`}
            fill="none"
            stroke={TONE.accent}
            strokeWidth={2.2}
            strokeDasharray="5 4"
            opacity={0.75}
          />
          <path
            d={`M ${clP0.x} ${clP0.y} Q ${clCtrl.x} ${clCtrl.y} ${clP2.x} ${clP2.y}`}
            fill="none"
            stroke={TONE.x}
            strokeWidth={2.2}
            strokeDasharray="5 4"
            opacity={0.75}
          />
          <circle cx={h2oPos.x} cy={h2oPos.y} r={16} fill={TONE.accent} stroke={TONE.surface} strokeWidth={2} />
          <text x={h2oPos.x} y={h2oPos.y + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--accent-fg)">
            H₂O
          </text>
          <circle cx={clPos.x} cy={clPos.y} r={15} fill={TONE.x} stroke={TONE.surface} strokeWidth={2} />
          <text x={clPos.x} y={clPos.y + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--accent-fg)">
            Cl⁻
          </text>
        </g>
      )}

      <text x={W / 2} y={414} textAnchor="middle" fontSize={16} fill={TONE.muted}>
        One H₂O leaves the bracket and one Cl⁻ enters it.
      </text>
    </g>
  )
}

export function StructuralIsomerSwaps({ step, reducedMotion }: StructuralIsomerSwapsProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const [replayTick, setReplayTick] = useState(0)

  const visual = structuralStepVisual(step)
  const play = useProgressPlay(`${visual}-${replayTick}`, reducedMotion, 2.15)
  const cycle = useAmbientCycle(isActive && !reducedMotion, reducedMotion, 3.8, 0.35)

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        role="img"
        aria-label="Structural isomerism swaps: linkage (-ONO vs -NO2), coordination ([Co(NH3)6][Cr(CN)6]), ionisation ([Co(NH3)5(SO4)]Br), and solvate ([Cr(H2O)6]Cl3)"
        className={motionStyles.scrollySvg}
      >
        {visual === 'linkage' && <StepLinkage play={play} cycle={cycle} reducedMotion={reducedMotion} />}
        {visual === 'coordination' && <StepCoordination play={play} cycle={cycle} reducedMotion={reducedMotion} />}
        {visual === 'ionisation' && <StepIonisation play={play} cycle={cycle} reducedMotion={reducedMotion} />}
        {visual === 'solvate' && <StepSolvate play={play} cycle={cycle} reducedMotion={reducedMotion} />}
      </svg>

      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>
          {visual === 'linkage'
            ? 'Ambidentate NO₂⁻ swaps between O-donor and N-donor binding'
            : visual === 'coordination'
              ? 'NH₃ and CN⁻ swap completely between the Co and Cr centres'
              : visual === 'ionisation'
                ? 'SO₄²⁻ and Br⁻ trade places across the coordination sphere bracket'
                : 'H₂O moves into the crystal lattice while Cl⁻ enters the sphere'}
        </p>
        <div className={motionStyles.scrollyBtnGroup}>
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            onClick={() => setReplayTick((t) => t + 1)}
          >
            Replay swap
          </button>
        </div>
      </div>
    </div>
  )
}
