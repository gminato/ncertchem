'use client'

import { useId } from 'react'
import {
  ColourWheel,
  ION_COLOUR_TOKEN,
  MetalLattice,
  SERIES_TONE,
  SolutionColour,
  SPECTRAL_KEYS,
  SPECTRAL_TOKEN,
  type SpectralKey,
} from '@/components/vocab/dblock'
import { VocabDefs } from '@/components/vocab'
import { colourStepState, type ColourStep } from './colour-steps'
import { easeOutCubic, staggerProgress, subProgress, useAmbientLoop, useStepSweep } from '../shared/motion'
import { SMath } from '@/lib/stable-math'
import stageStyles from '@/components/animations/c12-stage.module.css'

export interface DdColourScrollyProps {
  /** 0-based Step index from Scrolly. */
  step: number
  reducedMotion?: boolean
}

const W = 580
const H = 460
const MUTED = 'var(--fg-muted)'
const FG = 'var(--fg)'
const TEXT_SIZE = 15
const ARROW = 'c7-arrow'

function Arrowhead() {
  return (
    <defs>
      <marker id={ARROW} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M0 0 L10 5 L0 10 z" fill={MUTED} />
      </marker>
    </defs>
  )
}

function AbsorbScene({ s, sweep, phase, ambientOn }: {
  s: Extract<ColourStep, { kind: 'absorb' }>
  sweep: number
  phase: number
  ambientOn: boolean
}) {
  const stripX = 40
  const stripW = 500
  const segW = stripW / SPECTRAL_KEYS.length
  const absorbedIndex = SPECTRAL_KEYS.indexOf(s.absorbed)
  const seenIndex = SPECTRAL_KEYS.indexOf(s.seen)
  const beakerP = easeOutCubic(subProgress(sweep, 0, 0.4))
  const wheelP = easeOutCubic(subProgress(sweep, 0.35, 0.85))
  const absorbP = easeOutCubic(subProgress(sweep, 0.25, 0.78))
  const labelP = easeOutCubic(subProgress(sweep, 0.6, 1))
  const shimmer = ambientOn ? 0.85 + 0.15 * SMath.sin(phase * 2 * Math.PI) : 1

  return (
    <>
      <g opacity={beakerP}>
        <SolutionColour x={0} y={30} width={190} ion={s.key} light label="Cu²⁺(aq)" />
        {/* Animated photon shimmer on transmitted beam */}
        {ambientOn && (
          <circle
            cx={140 + ((phase * 36) % 32)}
            cy={118}
            r={3.5}
            fill="var(--spec-blue)"
            opacity={shimmer * 0.75 * beakerP}
          />
        )}
      </g>
      <g opacity={wheelP} transform={`translate(355 150) scale(${0.86 + 0.14 * wheelP}) translate(-355 -150)`}>
        <ColourWheel cx={355} cy={150} radius={70} absorbed={s.absorbed} seen={s.seen} />
      </g>
      <text x={stripX} y={316} fill={FG} fontSize={TEXT_SIZE}>
        White light, split into its colours
      </text>
      {SPECTRAL_KEYS.map((key: SpectralKey, i) => {
        const x = stripX + i * segW
        const isAbsorbed = i === absorbedIndex
        const bandP = easeOutCubic(staggerProgress(subProgress(sweep, 0.1, 0.65), i, SPECTRAL_KEYS.length, 0.3))
        return isAbsorbed ? (
          <g key={key}>
            <rect
              x={x}
              y={328}
              width={segW}
              height={40}
              fill={SPECTRAL_TOKEN[key]}
              opacity={(1 - absorbP) * bandP}
            />
            <rect
              data-band="absorbed"
              x={x}
              y={328}
              width={segW}
              height={40}
              fill="none"
              stroke={MUTED}
              strokeDasharray="4 3"
              strokeWidth={2}
              opacity={absorbP}
            />
          </g>
        ) : (
          <rect key={key} x={x} y={328} width={segW} height={40} fill={SPECTRAL_TOKEN[key]} opacity={bandP} />
        )
      })}
      <text
        x={stripX + (absorbedIndex + 0.5) * segW}
        y={392}
        textAnchor="middle"
        fill={FG}
        fontSize={TEXT_SIZE}
        opacity={labelP}
      >
        absorbed
      </text>
      <text
        x={stripX + (seenIndex + 0.5) * segW}
        y={392}
        textAnchor="middle"
        fill={FG}
        fontSize={TEXT_SIZE}
        opacity={labelP}
      >
        seen
      </text>
    </>
  )
}

function LadderScene({ s, sweep, phase, ambientOn }: {
  s: Extract<ColourStep, { kind: 'ladder' }>
  sweep: number
  phase: number
  ambientOn: boolean
}) {
  const uid = useId().replace(/:/g, '')
  const waveClipId = `ddc-wave-${uid}`
  const left = 170
  const right = 410
  const upperY = 130
  const lowerY = 300
  const mid = (left + right) / 2
  const waveY = 215
  const waveStart = 20
  const waveEnd = 148

  const waveP = easeOutCubic(subProgress(sweep, 0.05, 0.45))
  const jumpP = easeOutCubic(subProgress(sweep, 0.45, 0.88))
  const noteP = easeOutCubic(subProgress(sweep, 0.65, 1))

  // Build wavy photon with slight ambient phase oscillation when active
  const phaseShift = ambientOn ? phase * 2 * Math.PI : 0
  let wave = `M ${waveStart} ${waveY}`
  for (let x = waveStart; x <= waveEnd; x += 4) {
    const y = waveY + 9 * SMath.sin(((x - waveStart) / 14) * Math.PI - phaseShift)
    wave += ` L ${x} ${y.toFixed(1)}`
  }

  const startEy = lowerY - 16
  const endEy = upperY + 28
  const ey = startEy + (endEy - startEy) * jumpP

  return (
    <>
      <defs>
        <clipPath id={waveClipId}>
          <rect x={waveStart - 4} y={waveY - 16} width={(waveEnd - waveStart + 10) * waveP} height={32} />
        </clipPath>
      </defs>
      <text x={W / 2} y={62} textAnchor="middle" fill={FG} fontSize={TEXT_SIZE}>
        One {s.ion}(aq) ion, zoomed in
      </text>
      <path d={wave} fill="none" stroke="var(--spec-orange)" strokeWidth={3} clipPath={`url(#${waveClipId})`} />
      <text x={20} y={180} fill={MUTED} fontSize={TEXT_SIZE} opacity={waveP}>
        photon of the gap energy
      </text>
      <line x1={left} y1={upperY} x2={right} y2={upperY} stroke={FG} strokeWidth={3} />
      <line x1={left} y1={lowerY} x2={right} y2={lowerY} stroke={FG} strokeWidth={3} />
      <text x={right + 16} y={upperY + 5} fill={FG} fontSize={TEXT_SIZE}>
        upper d level
      </text>
      <text x={right + 16} y={lowerY + 5} fill={FG} fontSize={TEXT_SIZE}>
        lower d level
      </text>
      {/* Origin ghost so the learner sees both start and excited states */}
      <circle cx={mid} cy={startEy} r={12} fill="none" stroke="var(--accent)" strokeWidth={1.6} strokeDasharray="3 3" opacity={0.45 * jumpP} />
      <line
        x1={mid}
        y1={lowerY - 34}
        x2={mid}
        y2={upperY + 10}
        stroke={MUTED}
        strokeWidth={2.5}
        strokeDasharray="6 5"
        markerEnd={`url(#${ARROW})`}
        opacity={subProgress(sweep, 0.35, 0.7)}
      />
      <circle cx={mid} cy={ey} r={20} fill="url(#ddc-electron-glow)" opacity={0.75} />
      <circle cx={mid} cy={ey} r={12} fill="var(--accent)" />
      <text x={mid} y={ey + 4} textAnchor="middle" fill="var(--accent-fg)" fontSize={14}>
        e⁻
      </text>
      <text x={mid + 14} y={(lowerY + upperY) / 2 + 5} fill={FG} fontSize={TEXT_SIZE}>
        gap
      </text>
      <text x={W / 2} y={400} textAnchor="middle" fill={MUTED} fontSize={TEXT_SIZE} opacity={noteP}>
        Simplified two-level picture; no splitting theory
      </text>
    </>
  )
}

function ColourlessScene({ s, sweep }: { s: Extract<ColourStep, { kind: 'colourless' }>; sweep: number }) {
  const width = 190
  const noteP = easeOutCubic(subProgress(sweep, 0.55, 1))
  return (
    <>
      {s.ions.map((ion, i) => {
        const p = easeOutCubic(staggerProgress(sweep, i, s.ions.length, 0.45))
        const x = i * 195
        return (
          <g key={ion.label} opacity={p} transform={`translate(0 ${(1 - p) * 10})`}>
            <SolutionColour x={x} y={20} width={width} ion={ion.key} light label={ion.label} />
            <text x={x + width / 2} y={262} textAnchor="middle" fill={FG} fontSize={TEXT_SIZE}>
              d electrons: {ion.dCount}
            </text>
          </g>
        )
      })}
      <g opacity={noteP}>
        <text x={W / 2} y={340} textAnchor="middle" fill={MUTED} fontSize={TEXT_SIZE}>
          A full or empty d shell gives no d–d jump,
        </text>
        <text x={W / 2} y={366} textAnchor="middle" fill={MUTED} fontSize={TEXT_SIZE}>
          so white light passes through unchanged.
        </text>
      </g>
    </>
  )
}

/** Quadratic Bezier evaluation for smooth ambient catalytic cycle tracer. */
function quadPoint(p0: [number, number], p1: [number, number], p2: [number, number], t: number): [number, number] {
  const mt = 1 - t
  return [
    mt * mt * p0[0] + 2 * mt * t * p1[0] + t * t * p2[0],
    mt * mt * p0[1] + 2 * mt * t * p1[1] + t * t * p2[1],
  ]
}

function LoopScene({ s, sweep, phase, ambientOn }: {
  s: Extract<ColourStep, { kind: 'loop' }>
  sweep: number
  phase: number
  ambientOn: boolean
}) {
  const arc1P = easeOutCubic(subProgress(sweep, 0.1, 0.55))
  const arc2P = easeOutCubic(subProgress(sweep, 0.48, 0.92))
  const overallP = easeOutCubic(subProgress(sweep, 0.65, 1))

  const [orbX, orbY] =
    phase < 0.5
      ? quadPoint([182, 170], [290, 50], [398, 170], phase * 2)
      : quadPoint([398, 210], [290, 330], [182, 210], (phase - 0.5) * 2)

  return (
    <>
      <path
        d="M 182 170 Q 290 50 398 170"
        fill="none"
        stroke={MUTED}
        strokeWidth={2.5}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - arc1P}
        markerEnd={arc1P > 0.85 ? `url(#${ARROW})` : undefined}
      />
      <path
        d="M 398 210 Q 290 330 182 210"
        fill="none"
        stroke={MUTED}
        strokeWidth={2.5}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - arc2P}
        markerEnd={arc2P > 0.85 ? `url(#${ARROW})` : undefined}
      />
      {ambientOn && arc2P > 0.9 && (
        <circle cx={orbX} cy={orbY} r={5.5} fill="var(--accent)" opacity={0.85} />
      )}
      <text x={290} y={70} textAnchor="middle" fill={FG} fontSize={TEXT_SIZE} opacity={arc1P}>
        {s.step1}
      </text>
      <text x={290} y={302} textAnchor="middle" fill={FG} fontSize={TEXT_SIZE} opacity={arc2P}>
        {s.step2}
      </text>
      <g>
        <circle cx={140} cy={190} r={40} fill={ION_COLOUR_TOKEN.fe3} stroke={MUTED} strokeWidth={1.5} />
        <text x={140} y={196} textAnchor="middle" fill={FG} fontSize={17}>
          Fe³⁺
        </text>
      </g>
      <g>
        <circle cx={440} cy={190} r={40} fill={ION_COLOUR_TOKEN.fe2} stroke={MUTED} strokeWidth={1.5} />
        <text x={440} y={196} textAnchor="middle" fill={FG} fontSize={17}>
          Fe²⁺
        </text>
      </g>
      <g opacity={overallP}>
        <text x={W / 2} y={384} textAnchor="middle" fill={FG} fontSize={TEXT_SIZE}>
          Overall: {s.overall}
        </text>
        <text x={W / 2} y={414} textAnchor="middle" fill={MUTED} fontSize={TEXT_SIZE}>
          Fe³⁺ starts and ends each cycle unchanged.
        </text>
      </g>
    </>
  )
}

function LatticeScene({ s, sweep }: { s: Extract<ColourStep, { kind: 'lattice' }>; sweep: number }) {
  const host = SERIES_TONE['3d']
  const hostP = easeOutCubic(subProgress(sweep, 0, 0.45))
  const guestP = easeOutCubic(subProgress(sweep, 0.38, 0.88))
  const noteP = easeOutCubic(subProgress(sweep, 0.62, 1))

  return (
    <>
      <g opacity={hostP}>
        <MetalLattice x={30} y={120} rows={5} cols={6} tone={host} />
        <MetalLattice x={310} y={120} rows={5} cols={6} tone={host} />
      </g>
      <g opacity={guestP} transform={`translate(0 ${(1 - guestP) * -10})`}>
        <MetalLattice x={30} y={120} rows={5} cols={6} tone={host} interstitial={s.interstitial} />
      </g>
      <g opacity={guestP}>
        <MetalLattice x={310} y={120} rows={5} cols={6} tone={host} alloy={{ symbol: s.alloySymbol, tone: 'var(--spec-blue)' }} />
      </g>
      <text x={150} y={100} textAnchor="middle" fill={FG} fontSize={TEXT_SIZE}>
        {s.interstitialFormula}: C in the holes
      </text>
      <text x={430} y={100} textAnchor="middle" fill={FG} fontSize={TEXT_SIZE}>
        Brass: Zn in a Cu lattice
      </text>
      <g opacity={noteP}>
        <text x={150} y={370} textAnchor="middle" fill={MUTED} fontSize={TEXT_SIZE}>
          Interstitial: small atoms fill holes
        </text>
        <text x={430} y={370} textAnchor="middle" fill={MUTED} fontSize={TEXT_SIZE}>
          Alloy: some sites are swapped
        </text>
      </g>
    </>
  )
}

function describe(s: ColourStep): string {
  switch (s.kind) {
    case 'absorb':
      return `Cu²⁺(aq) beaker: ${s.absorbed} band absorbed, ${s.seen} seen`
    case 'ladder':
      return 'Two d levels with an electron jumping across a photon-sized gap'
    case 'colourless':
      return 'Zn²⁺, Sc³⁺ and Ti⁴⁺ beakers: all light passes through'
    case 'loop':
      return 'Iron(III) and iron(II) catalytic loop for iodide and peroxodisulphate'
    case 'lattice':
      return 'Metal lattice with C in the holes (TiC), and a brass alloy lattice'
  }
}

/** Section 7 Scrolly: animated absorption, d-d promotion, catalytic cycle, and lattices. */
export function DdColourScrolly({ step, reducedMotion = false }: DdColourScrollyProps) {
  const s = colourStepState(step)
  const sweep = useStepSweep(step, reducedMotion, 1.25)
  const phase = useAmbientLoop(s.kind === 'absorb' || s.kind === 'ladder' || s.kind === 'loop', reducedMotion, 2.8, 0)

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={describe(s)} data-step={step} className={stageStyles.svg}>
      <VocabDefs idPrefix="ddc" />
      <Arrowhead />
      {s.kind === 'absorb' && <AbsorbScene s={s} sweep={sweep} phase={phase} ambientOn={!reducedMotion} />}
      {s.kind === 'ladder' && <LadderScene s={s} sweep={sweep} phase={phase} ambientOn={!reducedMotion} />}
      {s.kind === 'colourless' && <ColourlessScene s={s} sweep={sweep} />}
      {s.kind === 'loop' && <LoopScene s={s} sweep={sweep} phase={phase} ambientOn={!reducedMotion} />}
      {s.kind === 'lattice' && <LatticeScene s={s} sweep={sweep} />}
    </svg>
  )
}
