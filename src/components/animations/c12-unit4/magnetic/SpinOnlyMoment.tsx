'use client'

import type { ReactNode } from 'react'
import { TestTube } from '@/components/organic/lab/TestTube'
import { ConfigurationBoxes, MagnetBalance, SERIES_TONE } from '@/components/vocab/dblock'
import { PlotFrame, usePlotScale } from '@/components/vocab/kinetics'
import { formatMoment, spinOnlyMoment } from '@/lib/chem/dblock'
import {
  CR3_CONFIG,
  CR3_N,
  DIAMAGNETIC_PULL,
  FE2_CONFIG,
  FE2_PULL,
  clampStep,
  observedLadder,
  spinOnlyLadder,
  STEP_ARIA,
  type LadderPoint,
  type ObservedPoint,
} from './magnetic-steps'
import { easeOutCubic, staggerProgress, subProgress, useAmbientLoop, useStepSweep } from '../shared/motion'
import { SMath } from '@/lib/stable-math'
import stageStyles from '@/components/animations/c12-stage.module.css'

export interface SpinOnlyMomentProps {
  /** 0-based Step index from Scrolly. */
  step: number
  reducedMotion?: boolean
}

const W = 580
const H = 540
const TONE = SERIES_TONE['3d']
const INK = 'var(--fg)'
const MUTED = 'var(--fg-muted)'
const LADDER = spinOnlyLadder()
const OBSERVED = observedLadder()
/** Measured points sit this far (in d units) to the right of their calculated point. */
const OBSERVED_OFFSET = 0.36

/** A text label in the panel. Ion charges and subscripts are Unicode (never caret notation). */
function Label({
  x,
  y,
  children,
  size = 16,
  anchor = 'start',
  weight = 400,
  muted = false,
  opacity = 1,
}: {
  x: number
  y: number
  children: ReactNode
  size?: number
  anchor?: 'start' | 'middle' | 'end'
  weight?: number
  muted?: boolean
  opacity?: number
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      opacity={opacity}
      style={{ fill: muted ? MUTED : INK, fontFamily: 'var(--font-sans)', fontSize: size, fontWeight: weight }}
    >
      {children}
    </text>
  )
}

/** Step 1: iron(II) smoothly drawn into the field, zinc(II) weakly pushed out. */
function BalanceScene({ sweep, phase, ambientOn }: { sweep: number; phase: number; ambientOn: boolean }) {
  const pullP = easeOutCubic(subProgress(sweep, 0.08, 0.82))
  const bob = ambientOn ? 0.025 * SMath.sin(phase * 2 * Math.PI) * pullP : 0
  const fePull = FE2_PULL * pullP + bob
  const znPull = DIAMAGNETIC_PULL * pullP
  const noteP = easeOutCubic(subProgress(sweep, 0.45, 0.95))

  return (
    <g>
      <g transform="translate(-15 40) scale(1.15)">
        <MagnetBalance pull={fePull} />
      </g>
      <g transform="translate(275 40) scale(1.15)">
        <MagnetBalance pull={znPull} />
      </g>
      <Label x={146} y={352} size={18} anchor="middle" weight={700}>
        Fe²⁺ (n = 4)
      </Label>
      <Label x={146} y={378} anchor="middle" muted>
        iron(II) sulphate
      </Label>
      <Label x={436} y={352} size={18} anchor="middle" weight={700}>
        Zn²⁺ (n = 0)
      </Label>
      <Label x={436} y={378} anchor="middle" muted>
        zinc(II) sulphate
      </Label>
      <Label x={290} y={404} size={15} anchor="middle" muted opacity={noteP}>
        Schematic, not to scale.
      </Label>
      <Label x={290} y={450} size={18} anchor="middle" opacity={noteP}>
        Same balance, same magnet, different electrons.
      </Label>
      <Label x={290} y={480} anchor="middle" muted opacity={noteP}>
        Apparent weight rises for the iron sample only.
      </Label>
    </g>
  )
}

const RESPONSES = [
  {
    name: 'Diamagnetic',
    line1: 'all electrons paired',
    line2: 'weakly pushed out of the field',
    pull: -0.35,
  },
  {
    name: 'Paramagnetic',
    line1: 'unpaired electrons',
    line2: 'drawn into the field',
    pull: 0.5,
  },
  {
    name: 'Ferromagnetic',
    line1: 'very strong pull',
    line2: 'extreme form of paramagnetism',
    pull: 1,
  },
] as const

/** Step 2: three rows, each tube sliding from the rest line along a horizontal arrow. */
function ResponsesScene({ sweep }: { sweep: number }) {
  const REST_X = 330
  return (
    <g>
      {RESPONSES.map((row, k) => {
        const rowP = easeOutCubic(staggerProgress(sweep, k, RESPONSES.length, 0.45))
        const slideP = easeOutCubic(subProgress(rowP, 0.18, 0.95))
        const y0 = 16 + k * 172
        const dx = row.pull * 70 * slideP
        const cx = REST_X + dx
        return (
          <g key={row.name} opacity={rowP}>
            <Label x={10} y={y0 + 34} size={20} weight={700}>
              {row.name}
            </Label>
            <Label x={10} y={y0 + 66} muted>
              {row.line1}
            </Label>
            <Label x={10} y={y0 + 92} muted>
              {row.line2}
            </Label>
            <line
              x1={REST_X}
              x2={REST_X}
              y1={y0 + 14}
              y2={y0 + 150}
              style={{ stroke: 'var(--fg-subtle)', strokeWidth: 1.5, strokeDasharray: '4 5' }}
            />
            <rect x={446} y={y0 + 14} width={14} height={140} rx={4} style={{ fill: 'var(--spec-red)' }} />
            <g transform={`translate(${cx - 11.2} ${y0 + 20}) scale(0.8)`}>
              <TestTube liquidLevel={0} precipitate={{ color: TONE, amount: 0.8, outline: true }} progress={1} />
            </g>
            <line
              x1={REST_X}
              x2={cx}
              y1={y0 + 160}
              y2={y0 + 160}
              style={{ stroke: TONE, strokeWidth: 3, strokeLinecap: 'round' }}
            />
            <circle cx={cx} cy={y0 + 160} r={4.5} style={{ fill: TONE }} />
          </g>
        )
      })}
      <Label x={446} y={20} anchor="middle" size={15} muted>
        field
      </Label>
    </g>
  )
}

/** Step 3: a paired orbital (spins cancel) beside single electrons (net moment). Fe²⁺ 3d⁶. */
function PairScene({ sweep, phase, ambientOn }: { sweep: number; phase: number; ambientOn: boolean }) {
  const boxP = easeOutCubic(subProgress(sweep, 0, 0.5))
  const textP = easeOutCubic(subProgress(sweep, 0.35, 0.95))
  const pulse = ambientOn ? 0.5 + 0.5 * SMath.sin(phase * 2 * Math.PI) : 0.5

  return (
    <g>
      <Label x={20} y={36} size={22} weight={700} opacity={boxP}>
        Fe²⁺  {FE2_CONFIG.display}
      </Label>
      <g opacity={boxP} transform={`translate(0 ${(1 - boxP) * 8})`}>
        <ConfigurationBoxes
          config={FE2_CONFIG.terms.map((t) => ({ subshell: t.subshell, electrons: t.electrons }))}
          highlight={{ subshell: '3d', orbitals: [0] }}
          x={20}
          y={96}
          width={540}
          maxSize={92}
        />
        <rect
          x={24}
          y={92}
          width={98}
          height={98}
          rx={10}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={2}
          strokeOpacity={0.25 + 0.35 * pulse}
        />
      </g>
      <Label x={20} y={290} size={20} opacity={textP}>
        The outlined orbital holds a pair: opposite spins cancel.
      </Label>
      <Label x={20} y={324} size={20} opacity={subProgress(sweep, 0.48, 0.95)}>
        The four single electrons each act as a magnet.
      </Label>
      <Label x={20} y={358} size={20} muted opacity={subProgress(sweep, 0.58, 1)}>
        Only unpaired electrons leave a net moment.
      </Label>
      <Label x={20} y={402} size={18} muted opacity={subProgress(sweep, 0.7, 1)}>
        Orbital motion adds almost nothing in these compounds,
      </Label>
      <Label x={20} y={428} size={18} muted opacity={subProgress(sweep, 0.75, 1)}>
        so the spins decide the response.
      </Label>
    </g>
  )
}

/** Step 4: Cr³⁺ 3d³, three parallel spins, and the formula worked in full. */
function CountScene({ sweep }: { sweep: number }) {
  const n = CR3_N
  const nn2 = n * (n + 2)
  const mu3 = formatMoment(spinOnlyMoment(n))
  const mu1 = formatMoment(spinOnlyMoment(1))
  const boxP = easeOutCubic(subProgress(sweep, 0, 0.5))
  const formulaP = easeOutCubic(subProgress(sweep, 0.35, 0.78))
  const workP = easeOutCubic(subProgress(sweep, 0.55, 0.98))

  return (
    <g>
      <Label x={20} y={36} size={22} weight={700} opacity={boxP}>
        Cr³⁺  {CR3_CONFIG.display}
      </Label>
      <g opacity={boxP} transform={`translate(0 ${(1 - boxP) * 8})`}>
        <ConfigurationBoxes
          config={CR3_CONFIG.terms.map((t) => ({ subshell: t.subshell, electrons: t.electrons }))}
          x={20}
          y={96}
          width={540}
          maxSize={92}
        />
      </g>
      <Label x={20} y={290} size={24} weight={700} opacity={formulaP}>
        μ = √(n(n + 2)) BM
      </Label>
      <Label x={20} y={330} size={21} opacity={workP}>
        {`n = ${n}:  √(${n} × ${n + 2}) = √${nn2} = ${mu3} BM`}
      </Label>
      <Label x={20} y={364} size={18} muted opacity={subProgress(sweep, 0.68, 1)}>
        {`One unpaired electron (n = 1): √3 = ${mu1} BM`}
      </Label>
      <Label x={20} y={414} size={18} muted opacity={subProgress(sweep, 0.76, 1)}>
        The moment grows with the count of unpaired spins.
      </Label>
    </g>
  )
}

/** d6 to d9 fall away to the right, and their measured bars sit just right of each point, so their labels go left and below. */
const FALLING_FROM = 6
const FALLING_TO = 9

/** Ti³⁺ (d1) rises to the right under its own measured point, so its label goes right and below the line. */
function labelPlacement(d: number, px: number, py: number): { x: number; y: number; anchor: 'start' | 'middle' | 'end' } {
  if (d >= FALLING_FROM && d <= FALLING_TO) return { x: px - 12, y: py + 10, anchor: 'end' }
  if (d === 1) return { x: px + 10, y: py + 20, anchor: 'start' }
  return { x: px, y: py - 13, anchor: 'middle' }
}

/** The points and bars drawn inside the PlotFrame, tracing smoothly from d¹ to d¹⁰. */
function Hill({ sweep }: { sweep: number }) {
  const s = usePlotScale()
  const path = LADDER.map((p, i) => `${i === 0 ? 'M' : 'L'}${s.x(p.d).toFixed(2)} ${s.y(p.mu).toFixed(2)}`).join(' ')
  const curveP = easeOutCubic(subProgress(sweep, 0, 0.72))

  return (
    <g>
      <path
        d={path}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - curveP}
        style={{ fill: 'none', stroke: TONE, strokeWidth: 3, strokeLinejoin: 'round' }}
      />
      {LADDER.map((p: LadderPoint, i) => {
        const dotP = easeOutCubic(staggerProgress(subProgress(sweep, 0.05, 0.78), i, LADDER.length, 0.22))
        const pos = labelPlacement(p.d, s.x(p.d), s.y(p.mu))
        return (
          <g key={p.d} opacity={dotP}>
            <circle cx={s.x(p.d)} cy={s.y(p.mu)} r={6 * (0.3 + 0.7 * dotP)} style={{ fill: TONE }} />
            <text
              x={pos.x}
              y={pos.y}
              textAnchor={pos.anchor}
              style={{ fill: INK, fontFamily: 'var(--font-sans)', fontSize: 15, fontWeight: 600 }}
            >
              {p.label}
            </text>
          </g>
        )
      })}
      {OBSERVED.map((o: ObservedPoint, i) => {
        const obsP = easeOutCubic(staggerProgress(subProgress(sweep, 0.45, 0.98), i, OBSERVED.length, 0.25))
        const x = s.x(o.d + OBSERVED_OFFSET)
        if (o.range) {
          return (
            <g key={`${o.d}-${o.ion}`} opacity={obsP}>
              <line x1={x} x2={x} y1={s.y(o.lo)} y2={s.y(o.hi)} style={{ stroke: TONE, strokeWidth: 2.5 }} />
              <line x1={x - 5} x2={x + 5} y1={s.y(o.lo)} y2={s.y(o.lo)} style={{ stroke: TONE, strokeWidth: 2.5 }} />
              <line x1={x - 5} x2={x + 5} y1={s.y(o.hi)} y2={s.y(o.hi)} style={{ stroke: TONE, strokeWidth: 2.5 }} />
            </g>
          )
        }
        return (
          <circle
            key={`${o.d}-${o.ion}`}
            cx={x}
            cy={s.y(o.lo)}
            r={5.5}
            opacity={obsP}
            style={{ fill: 'var(--surface)', stroke: TONE, strokeWidth: 2.5 }}
          />
        )
      })}
    </g>
  )
}

/** Step 5: the hill from d¹ to d¹⁰, calculated points joined, measured values beside them. */
function HillScene({ sweep }: { sweep: number }) {
  const legendP = easeOutCubic(subProgress(sweep, 0.55, 1))
  return (
    <g>
      <PlotFrame
        x={78}
        y={24}
        width={470}
        height={330}
        domain={{ xMin: 0.5, xMax: 10.6, yMin: 0, yMax: 6.5 }}
        xTicks={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]}
        yTicks={[0, 1, 2, 3, 4, 5, 6]}
        yTickFormat={(v) => String(v)}
        xTitle="Number of d electrons"
        yTitle="μ / BM"
      >
        <Hill sweep={sweep} />
      </PlotFrame>
      <g opacity={legendP}>
        <circle cx={92} cy={432} r={6} style={{ fill: TONE }} />
        <Label x={106} y={437} size={16}>
          spin-only, calculated: √(n(n + 2)) BM
        </Label>
        <circle cx={92} cy={462} r={5.5} style={{ fill: 'var(--surface)', stroke: TONE, strokeWidth: 2.5 }} />
        <Label x={106} y={467} size={16}>
          measured, Table 4.7 (bar = range)
        </Label>
        <Label x={20} y={500} size={16} muted>
          Points are joined only within the spin-only series.
        </Label>
      </g>
    </g>
  )
}

/** The panel: GSAP-tweened physical responses, orbital highlights, and curve tracing. */
export function SpinOnlyMoment({ step, reducedMotion = false }: SpinOnlyMomentProps) {
  const s = clampStep(step)
  const sweep = useStepSweep(s, reducedMotion, 1.2)
  const phase = useAmbientLoop(s === 0 || s === 2, reducedMotion, 3.0, 0)

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={STEP_ARIA[s]} data-step={s} className={stageStyles.svg}>
      {s === 0 && <BalanceScene sweep={sweep} phase={phase} ambientOn={!reducedMotion} />}
      {s === 1 && <ResponsesScene sweep={sweep} />}
      {s === 2 && <PairScene sweep={sweep} phase={phase} ambientOn={!reducedMotion} />}
      {s === 3 && <CountScene sweep={sweep} />}
      {s === 4 && <HillScene sweep={sweep} />}
    </svg>
  )
}
