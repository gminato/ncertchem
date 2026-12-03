'use client'

import React, { useRef, useState } from 'react'
import {
  CFT_COLOR,
  DOrbitalIcon,
  EnergyAxis,
  OrbitalLevelSet,
  SplitDoubleArrow,
} from './cft-svg-helpers'
import { octahedralStepState } from './cft-octahedral-steps'
import { SMath } from '@/lib/stable-math'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  clamp01,
  lerp,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
  useTween,
} from '../motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'

export interface CftOctahedralSplittingProps {
  step: number
  reducedMotion: boolean
}

const W = 540
const H = 456

/**
 * Left schematic: spherical field (step 0) transitioning to 6 octahedral ligands on +-x, +-y, +-z (steps 1-3).
 */
function OctahedralGeometryPanel({
  sphereOpacity,
  ligandProgress,
  highlightRepulsion,
  cycle,
  reducedMotion,
}: {
  sphereOpacity: number
  ligandProgress: number
  highlightRepulsion: boolean
  cycle: number
  reducedMotion: boolean
}) {
  const cx = 114
  const cy = 224
  const pulse = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)

  // 3D-projected octahedral ligand positions around (cx, cy):
  // +z (top), -z (bottom), +x (front-right), -x (back-left), +y (back-right), -y (front-left)
  const verts = [
    { id: '+z', dx: 0, dy: -66, label: '+z' },
    { id: '-z', dx: 0, dy: 66, label: '-z' },
    { id: '+x', dx: 54, dy: 20, label: '+x' },
    { id: '-x', dx: -54, dy: -20, label: '-x' },
    { id: '+y', dx: 48, dy: -22, label: '+y' },
    { id: '-y', dx: -48, dy: 22, label: '-y' },
  ]

  const slideFactor = 1 + (1 - ligandProgress) * 0.35
  const showSphere = sphereOpacity > 0.05

  return (
    <g>
      <text x={cx} y={36} textAnchor="middle" fontSize={16} fontWeight={600} fill={CFT_COLOR.fg}>
        {showSphere ? 'Spherical field' : 'Octahedral field'}
      </text>

      {/* Spherical negative charge shell (Step 0) */}
      <g opacity={sphereOpacity}>
        <circle
          cx={cx}
          cy={cy}
          r={76}
          fill={CFT_COLOR.ligand}
          fillOpacity={0.09 + 0.05 * pulse}
          stroke={CFT_COLOR.ligand}
          strokeWidth={2}
          strokeDasharray="6 5"
        />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
          const rotOffset = reducedMotion ? 0 : cycle * 22
          const rad = ((deg + rotOffset) * Math.PI) / 180
          const px = cx + 76 * SMath.cos(rad)
          const py = cy + 76 * SMath.sin(rad)
          return (
            <g key={deg}>
              <circle cx={px} cy={py} r={8.5} fill={CFT_COLOR.surface} stroke={CFT_COLOR.ligand} strokeWidth={1.5} />
              <text x={px} y={py + 5} textAnchor="middle" fontSize={15} fontWeight={700} fill={CFT_COLOR.ligand}>
                −
              </text>
            </g>
          )
        })}
        <text x={cx} y={336} textAnchor="middle" fontSize={15} fill={CFT_COLOR.muted}>
          Uniform negative
        </text>
        <text x={cx} y={356} textAnchor="middle" fontSize={15} fill={CFT_COLOR.muted}>
          shell around Mⁿ⁺
        </text>
      </g>

      {/* Octahedral axes, equatorial square, and 6 ligands (Steps 1-3) */}
      <g opacity={clamp01(ligandProgress * 1.4)}>
        {/* Subtle equatorial plane */}
        <polygon
          points={`${cx + 54},${cy + 20} ${cx + 48},${cy - 22} ${cx - 54},${cy - 20} ${cx - 48},${cy + 22}`}
          fill={CFT_COLOR.accentSoft}
          stroke={CFT_COLOR.subtle}
          strokeWidth={1.2}
          strokeDasharray="4 3"
        />
        {/* Axes through metal */}
        {verts.map((v) => (
          <line
            key={`ax-${v.id}`}
            x1={cx}
            y1={cy}
            x2={cx + v.dx}
            y2={cy + v.dy}
            stroke={highlightRepulsion ? CFT_COLOR.highRepulsion : CFT_COLOR.subtle}
            strokeWidth={highlightRepulsion ? 2.2 : 1.5}
            strokeOpacity={highlightRepulsion ? 0.6 + 0.35 * pulse : 0.75}
          />
        ))}

        {/* Pulsing repulsion highlight lobes on axes in Step 1 */}
        {highlightRepulsion && (
          <g>
            <ellipse
              cx={cx}
              cy={cy - 34}
              rx={9.5 + 1.5 * pulse}
              ry={21 + 2 * pulse}
              fill={CFT_COLOR.highRepulsion}
              fillOpacity={0.18 + 0.24 * pulse}
              stroke={CFT_COLOR.highRepulsion}
              strokeWidth={1.6}
              strokeOpacity={0.6 + 0.35 * pulse}
            />
            <ellipse
              cx={cx}
              cy={cy + 34}
              rx={9.5 + 1.5 * pulse}
              ry={21 + 2 * pulse}
              fill={CFT_COLOR.highRepulsion}
              fillOpacity={0.18 + 0.24 * pulse}
              stroke={CFT_COLOR.highRepulsion}
              strokeWidth={1.6}
              strokeOpacity={0.6 + 0.35 * pulse}
            />
            <ellipse
              cx={cx + 28}
              cy={cy + 10}
              rx={19 + 2 * pulse}
              ry={8.5 + 1.4 * pulse}
              fill={CFT_COLOR.highRepulsion}
              fillOpacity={0.18 + 0.24 * pulse}
              stroke={CFT_COLOR.highRepulsion}
              strokeWidth={1.6}
              strokeOpacity={0.6 + 0.35 * pulse}
              transform={`rotate(20, ${cx + 28}, ${cy + 10})`}
            />
            <ellipse
              cx={cx - 28}
              cy={cy - 10}
              rx={19 + 2 * pulse}
              ry={8.5 + 1.4 * pulse}
              fill={CFT_COLOR.highRepulsion}
              fillOpacity={0.18 + 0.24 * pulse}
              stroke={CFT_COLOR.highRepulsion}
              strokeWidth={1.6}
              strokeOpacity={0.6 + 0.35 * pulse}
              transform={`rotate(20, ${cx - 28}, ${cy - 10})`}
            />
          </g>
        )}

        {/* Six ligand spheres with pulsing repulsion indicator rings */}
        {verts.map((v) => {
          const lx = cx + v.dx * slideFactor
          const ly = cy + v.dy * slideFactor
          return (
            <g key={`lig-${v.id}`} transform={`translate(${lx.toFixed(1)}, ${ly.toFixed(1)})`}>
              {highlightRepulsion && (
                <circle
                  r={14.5 + 3 * pulse}
                  fill="none"
                  stroke={CFT_COLOR.highRepulsion}
                  strokeWidth={1.4}
                  strokeOpacity={0.65 - 0.4 * pulse}
                />
              )}
              <circle r={12.5} fill={CFT_COLOR.ligand} fillOpacity={0.2} stroke={CFT_COLOR.ligand} strokeWidth={2} />
              <text x={0} y={5} textAnchor="middle" fontSize={15} fontWeight={700} fill={CFT_COLOR.ligand}>
                L
              </text>
            </g>
          )
        })}

        <text x={cx} y={336} textAnchor="middle" fontSize={15} fill={CFT_COLOR.muted}>
          6 ligands along
        </text>
        <text x={cx} y={356} textAnchor="middle" fontSize={15} fill={CFT_COLOR.muted}>
          ±x, ±y, ±z axes
        </text>
      </g>

      {/* Central metal ion Mⁿ⁺ */}
      <circle cx={cx} cy={cy} r={19} fill={CFT_COLOR.metal} fillOpacity={0.24} stroke={CFT_COLOR.metal} strokeWidth={2.2} />
      <text x={cx} y={cy + 5.5} textAnchor="middle" fontSize={16} fontWeight={700} fill={CFT_COLOR.fg}>
        M
      </text>
    </g>
  )
}

export function CftOctahedralSplitting({ step, reducedMotion }: CftOctahedralSplittingProps) {
  const s = octahedralStepState(step)
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const [replay, setReplay] = useState({ step: s.index, tick: 0 })

  const play = useProgressPlay(`${s.index}-${replay.step === s.index ? replay.tick : 0}`, reducedMotion, 1.85)
  const cycle = useAmbientCycle(isActive && !reducedMotion, reducedMotion, 3.8, 0.35)
  const tweened = useTween(
    {
      split: s.splitFraction,
      ligand: s.ligandProgress,
      sphere: s.showSphere ? 1 : 0,
    },
    reducedMotion,
    1.25,
  )

  const isReplay = replay.step === s.index && replay.tick > 0 && !reducedMotion && play < 0.999
  const effSplit = isReplay ? lerp(0, s.splitFraction, smooth01(segmentProgress(play, 0.12, 0.95))) : tweened.split
  const effLigand =
    isReplay && s.ligandProgress > 0
      ? lerp(0, s.ligandProgress, smooth01(segmentProgress(play, 0, 0.6)))
      : tweened.ligand
  const effSphere = isReplay && s.showSphere ? smooth01(segmentProgress(play, 0, 0.55)) : tweened.sphere

  const baryY = 236
  const fullGap = 175 // px for Δo
  const egY = baryY - effSplit * s.egShift * fullGap
  const t2gY = baryY - effSplit * s.t2gShift * fullGap // t2gShift is -0.4, so +0.4 * fullGap
  const labelAlpha = reducedMotion ? 1 : clamp01((effSplit - 0.25) / 0.45)

  const diagCx = 360
  const pulse = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)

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
        {/* Left: geometry panel */}
        <OctahedralGeometryPanel
          sphereOpacity={effSphere}
          ligandProgress={effLigand}
          highlightRepulsion={s.highlightRepulsion}
          cycle={cycle}
          reducedMotion={reducedMotion}
        />

        {/* Divider */}
        <line x1={212} y1={28} x2={212} y2={382} stroke={CFT_COLOR.border} strokeWidth={1.2} />

        {/* Right: Energy level diagram */}
        <EnergyAxis x={238} yTop={56} yBottom={360} />

        {/* Step 0: Degenerate 5 d-orbitals */}
        {s.kind === 'spherical' && (
          <g>
            <text x={diagCx} y={36} textAnchor="middle" fontSize={16} fontWeight={600} fill={CFT_COLOR.fg}>
              Five degenerate d orbitals
            </text>
            <line x1={256} y1={baryY} x2={514} y2={baryY} stroke={CFT_COLOR.subtle} strokeWidth={1.5} strokeDasharray="5 4" />
            <OrbitalLevelSet cx={385} y={baryY} slots={5} slotWidth={36} slotGap={10} stroke={CFT_COLOR.fg} />
            {/* Five d-orbital icons above the degenerate line */}
            <DOrbitalIcon cx={293} cy={176} r={16} angleDeg={45} color={CFT_COLOR.lowRepulsion} />
            <DOrbitalIcon cx={339} cy={176} r={16} angleDeg={45} color={CFT_COLOR.lowRepulsion} />
            <DOrbitalIcon cx={385} cy={176} r={16} angleDeg={45} color={CFT_COLOR.lowRepulsion} />
            <DOrbitalIcon cx={431} cy={176} r={16} angleDeg={0} color={CFT_COLOR.highRepulsion} />
            <DOrbitalIcon cx={477} cy={176} r={16} variant="dz2" color={CFT_COLOR.highRepulsion} />

            <text x={385} y={266} textAnchor="middle" fontSize={15} fill={CFT_COLOR.muted}>
              dxy, dyz, dxz, dx²−y², dz²
            </text>
            <text x={385} y={294} textAnchor="middle" fontSize={15} fill={CFT_COLOR.fg}>
              All five sit at the same energy
            </text>
          </g>
        )}

        {/* Step 1: Six ligands arrive - repulsion comparison */}
        {s.kind === 'ligands-arrive' && (
          <g>
            <text x={382} y={36} textAnchor="middle" fontSize={16} fontWeight={600} fill={CFT_COLOR.fg}>
              Two repulsion groups
            </text>

            {/* Upper card: axis-pointing orbitals */}
            <rect
              x={258}
              y={64}
              width={262}
              height={128}
              rx={10}
              fill={CFT_COLOR.highRepulsion}
              fillOpacity={0.07 + 0.06 * pulse}
              stroke={CFT_COLOR.highRepulsion}
              strokeWidth={1.6 + 0.5 * pulse}
            />
            <DOrbitalIcon cx={304} cy={112} r={20} angleDeg={0} color={CFT_COLOR.highRepulsion} />
            <DOrbitalIcon cx={358} cy={112} r={20} variant="dz2" color={CFT_COLOR.highRepulsion} />
            <text x={392} y={104} fontSize={16} fontWeight={700} fill={CFT_COLOR.highRepulsion}>
              dx²−y², dz²
            </text>
            <text x={392} y={126} fontSize={15} fill={CFT_COLOR.fg}>
              Along axes
            </text>
            <text x={389} y={172} textAnchor="middle" fontSize={15} fontWeight={600} fill={CFT_COLOR.highRepulsion}>
              Strong repulsion: energy rises
            </text>

            {/* Lower card: in-between orbitals */}
            <rect
              x={258}
              y={214}
              width={262}
              height={136}
              rx={10}
              fill={CFT_COLOR.lowRepulsion}
              fillOpacity={0.09}
              stroke={CFT_COLOR.lowRepulsion}
              strokeWidth={1.6}
            />
            <DOrbitalIcon cx={294} cy={262} r={18} angleDeg={45} color={CFT_COLOR.lowRepulsion} />
            <DOrbitalIcon cx={336} cy={262} r={18} angleDeg={45} color={CFT_COLOR.lowRepulsion} />
            <DOrbitalIcon cx={378} cy={262} r={18} angleDeg={45} color={CFT_COLOR.lowRepulsion} />
            <text x={406} y={254} fontSize={16} fontWeight={700} fill={CFT_COLOR.lowRepulsion}>
              dxy, dyz, dxz
            </text>
            <text x={406} y={276} fontSize={15} fill={CFT_COLOR.fg}>
              Between axes
            </text>
            <text x={389} y={326} textAnchor="middle" fontSize={15} fontWeight={600} fill={CFT_COLOR.lowRepulsion}>
              Weak repulsion: energy drops
            </text>
          </g>
        )}

        {/* Steps 2 & 3: Split levels + optional shift balance brackets */}
        {(s.kind === 'levels-split' || s.kind === 'energy-balance') && (
          <g>
            <text x={382} y={36} textAnchor="middle" fontSize={16} fontWeight={600} fill={CFT_COLOR.fg}>
              {s.showShiftBrackets ? 'Barycentre energy balance' : 'Octahedral splitting (Δo)'}
            </text>

            {/* Dashed barycentre line */}
            <line x1={256} y1={baryY} x2={516} y2={baryY} stroke={CFT_COLOR.subtle} strokeWidth={1.6} strokeDasharray="6 5" />
            <text x={346} y={baryY - 8} textAnchor="middle" fontSize={15} fill={CFT_COLOR.muted}>
              Barycentre
            </text>

            {/* Upper eg level (+3/5 Δo) */}
            <OrbitalLevelSet
              cx={346}
              y={egY}
              slots={2}
              slotWidth={42}
              slotGap={12}
              stroke={CFT_COLOR.highRepulsion}
            />
            <text x={346} y={egY - 14} textAnchor="middle" fontSize={15} fill={CFT_COLOR.highRepulsion} opacity={labelAlpha}>
              dx²−y², dz²
            </text>
            <text x={410} y={egY + 5} fontSize={17} fontWeight={700} fill={CFT_COLOR.highRepulsion} opacity={labelAlpha}>
              eg
            </text>

            {/* Lower t2g level (-2/5 Δo) */}
            <OrbitalLevelSet
              cx={346}
              y={t2gY}
              slots={3}
              slotWidth={36}
              slotGap={10}
              stroke={CFT_COLOR.lowRepulsion}
            />
            <text x={346} y={t2gY + 24} textAnchor="middle" fontSize={15} fill={CFT_COLOR.lowRepulsion} opacity={labelAlpha}>
              dxy, dyz, dxz
            </text>
            <text x={426} y={t2gY + 5} fontSize={17} fontWeight={700} fill={CFT_COLOR.lowRepulsion} opacity={labelAlpha}>
              t₂g
            </text>

            {/* Shift arrows from barycentre */}
            <SplitDoubleArrow x={450} yTop={egY} yBottom={baryY} color={CFT_COLOR.highRepulsion} />
            <text x={460} y={(egY + baryY) / 2 + 5} fontSize={15} fontWeight={600} fill={CFT_COLOR.highRepulsion} opacity={labelAlpha}>
              +3/5 Δo
            </text>

            <SplitDoubleArrow x={450} yTop={baryY} yBottom={t2gY} color={CFT_COLOR.lowRepulsion} />
            <text x={460} y={(baryY + t2gY) / 2 + 5} fontSize={15} fontWeight={600} fill={CFT_COLOR.lowRepulsion} opacity={labelAlpha}>
              −2/5 Δo
            </text>

            {/* Total Δo double arrow on the left of the levels */}
            <SplitDoubleArrow x={264} yTop={egY} yBottom={t2gY} color={CFT_COLOR.fg} />
            <text x={274} y={egY + 34} fontSize={17} fontWeight={700} fill={CFT_COLOR.fg} opacity={labelAlpha}>
              Δo
            </text>
          </g>
        )}

        {/* Bottom summary bar */}
        {s.showShiftBrackets ? (
          <g>
            <rect
              x={24}
              y={390}
              width={492}
              height={52}
              rx={10}
              fill={CFT_COLOR.raised}
              stroke={CFT_COLOR.border}
              strokeWidth={1.2}
            />
            <text x={W / 2} y={412} textAnchor="middle" fontSize={15} fontWeight={600} fill={CFT_COLOR.fg}>
              2 × (+3/5 Δo) + 3 × (−2/5 Δo) = +6/5 Δo − 6/5 Δo = 0
            </text>
            <text x={W / 2} y={434} textAnchor="middle" fontSize={15} fill={CFT_COLOR.muted}>
              Total shift is zero: the average energy is conserved
            </text>
          </g>
        ) : (
          <g>
            <rect
              x={24}
              y={396}
              width={492}
              height={44}
              rx={10}
              fill={CFT_COLOR.raised}
              stroke={CFT_COLOR.border}
              strokeWidth={1.2}
            />
            <text x={W / 2} y={423} textAnchor="middle" fontSize={15} fill={CFT_COLOR.muted}>
              {s.kind === 'spherical' && 'Spherical field raises all 5 d orbitals equally (degenerate)'}
              {s.kind === 'ligands-arrive' && 'Six point charges break spherical symmetry into two sets'}
              {s.kind === 'levels-split' && 'Octahedral splitting: eg rises by 3/5 Δo, t₂g drops by 2/5 Δo'}
            </text>
          </g>
        )}
      </svg>

      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>
          {s.kind === 'spherical' && 'Step 1: Uniform spherical field keeps all 5 d orbitals degenerate'}
          {s.kind === 'ligands-arrive' && 'Step 2: Six axial ligands repel dx²−y² and dz² more strongly'}
          {s.kind === 'levels-split' && 'Step 3: Splitting into lower t₂g and upper eg separated by Δo'}
          {s.kind === 'energy-balance' && 'Step 4: Barycentre energy is conserved across all 5 orbitals'}
        </p>
        <div className={motionStyles.scrollyBtnGroup}>
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            onClick={() => setReplay((prev) => ({ step: s.index, tick: prev.tick + 1 }))}
          >
            Replay splitting
          </button>
        </div>
      </div>
    </div>
  )
}
