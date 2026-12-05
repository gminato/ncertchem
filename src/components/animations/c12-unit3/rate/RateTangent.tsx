'use client'

import type { ReactNode } from 'react'
import {
  PlotCurve,
  PlotFrame,
  PlotLine,
  PlotPoint,
  VocabDefs,
  makePlotScale,
} from '@/components/vocab'
import {
  EXAMPLE_T_MAX,
  READOUTS,
  TANGENT_T,
  concA,
  concB,
  getRateStepState,
  stoichiometryRates,
  tangentSlopeAt,
  type RateStepState,
} from './rate-steps'
import { useTweenedNumber } from './useTweenedNumber'
import stageStyles from '@/components/animations/c12-stage.module.css'

export interface RateTangentProps {
  step: number
  reducedMotion: boolean
}

const SVG_W = 580
const SVG_H = 440
const FRAME = { x: 76, y: 24, width: 472, height: 300 }
const DOMAIN = { xMin: 0, xMax: EXAMPLE_T_MAX, yMin: 0, yMax: 0.1 }
const X_TICKS = [0, 100, 200, 300, 400, 500, 600]
const Y_TICKS = [0, 0.02, 0.04, 0.06, 0.08, 0.1]
const SCALE = makePlotScale(DOMAIN, { left: FRAME.x, top: FRAME.y, width: FRAME.width, height: FRAME.height })
/** The chord and its end markers use the ink tone, so they stand apart from the blue [A] curve. */
const CHORD_TONE = 'neutral' as const
/** Card bars are in ×10⁻⁴ mol L⁻¹ s⁻¹ on one shared scale that holds the largest rate (1.21 × 10⁻⁴) with room to spare. */
const CARD_UNIT = 1e-4
const CARD_MAX = 1.5

/** Symbols in UI text: KaTeX italic through the .sym class. */
function Sym({ children }: { children: ReactNode }) {
  return <tspan className="sym">{children}</tspan>
}

const TEXT = { fontFamily: 'var(--font-sans)' } as const

/** The plot: curves, the chord or tangent, and the direct labels. */
function PlotScene({ state, t1, t2 }: { state: RateStepState; t1: number; t2: number }) {
  return (
    <PlotFrame
      x={FRAME.x}
      y={FRAME.y}
      width={FRAME.width}
      height={FRAME.height}
      domain={DOMAIN}
      xTicks={X_TICKS}
      yTicks={Y_TICKS}
      yTickFormat={(v) => v.toFixed(2)}
      xTitle="t / s"
      yTitle="[A] / mol L⁻¹"
    >
      <PlotCurve fn={concA} from={0} to={EXAMPLE_T_MAX} tone="reactant" width={3} />
      <PlotCurve fn={concB} from={0} to={EXAMPLE_T_MAX} tone="product" width={3} />
      <text x={SCALE.x(58)} y={SCALE.y(0.0965)} fontSize={16} fill="var(--kin-reactant)" style={TEXT}>
        <Sym>[A]</Sym>
      </text>
      <text x={SCALE.x(500)} y={SCALE.y(0.0745)} fontSize={16} fill="var(--kin-product)" style={TEXT}>
        <Sym>[B]</Sym>
      </text>
      {state.tangent ? (
        <g>
          <PlotLine through={{ x: TANGENT_T, y: concA(TANGENT_T) }} slope={tangentSlopeAt(TANGENT_T)} tone={CHORD_TONE} width={2.4} />
          <PlotPoint at={{ x: TANGENT_T, y: concA(TANGENT_T) }} tone={CHORD_TONE} />
        </g>
      ) : (
        <g>
          {state.ghostChord ? (
            <g opacity={0.6}>
              <PlotLine from={{ x: 200, y: concA(200) }} to={{ x: 300, y: concA(300) }} tone={CHORD_TONE} width={2.4} dashed />
              <PlotPoint at={{ x: 200, y: concA(200) }} tone={CHORD_TONE} />
              <PlotPoint at={{ x: 300, y: concA(300) }} tone={CHORD_TONE} />
            </g>
          ) : null}
          <PlotLine from={{ x: t1, y: concA(t1) }} to={{ x: t2, y: concA(t2) }} tone={CHORD_TONE} width={2.8} />
          <PlotPoint at={{ x: t1, y: concA(t1) }} tone={CHORD_TONE} />
          <PlotPoint at={{ x: t2, y: concA(t2) }} tone={CHORD_TONE} />
        </g>
      )}
    </PlotFrame>
  )
}

/** Readout rows under the plot (Steps 1–3). */
function PlotReadouts({ step }: { step: number }) {
  const rows: ReactNode[] = step === 0
    ? [
        <tspan key="a">Average rate over 0–500 s</tspan>,
        <tspan key="b" fill="var(--accent)" fontSize={18}>= {READOUTS.avgFull} mol L⁻¹ s⁻¹</tspan>,
      ]
    : step === 1
      ? [
          <tspan key="a">Faint chord, 200–300 s: {READOUTS.avgShort}</tspan>,
          <tspan key="b" fill="var(--accent)" fontSize={18}>Bold chord, 240–260 s: {READOUTS.avgNarrow} mol L⁻¹ s⁻¹</tspan>,
        ]
      : [
          <tspan key="a">Instantaneous rate at 250 s = −slope</tspan>,
          <tspan key="b" fill="var(--accent)" fontSize={18}>
            slope {READOUTS.tangentSlope}, so rate = +{READOUTS.instant} mol L⁻¹ s⁻¹
          </tspan>,
        ]
  return (
    <g fontSize={16} fill="var(--fg)" style={TEXT}>
      <text x={FRAME.x} y={392}>{rows[0]}</text>
      <text x={FRAME.x} y={418}>{rows[1]}</text>
    </g>
  )
}

const METER_TONE = {
  reactant: 'var(--kin-reactant)',
  product: 'var(--kin-product)',
  accent: 'var(--accent)',
} as const

/** One bar on the card's shared scale. It draws no ticks: the scale is drawn once under the stack. */
function CardBar({
  x,
  y,
  width,
  height,
  value,
  max,
  label,
  valueText,
  tone,
}: {
  x: number
  y: number
  width: number
  height: number
  value: number
  max: number
  label: ReactNode
  valueText: string
  tone: keyof typeof METER_TONE
}) {
  const frac = Math.min(1, Math.max(0, value / max))
  const barY = y + 30
  return (
    <g aria-hidden="true">
      <text x={x} y={y + 18} fontSize={15} fill="var(--fg)">
        {label}
      </text>
      <text x={x + width} y={y + 18} textAnchor="end" fontSize={15} fill="var(--fg)" style={{ fontVariantNumeric: 'tabular-nums' }}>
        {valueText}
      </text>
      <rect x={x} y={barY} width={width} height={height} rx={height / 2} fill="var(--surface-raised)" stroke="var(--kin-grid)" />
      <rect x={x} y={barY} width={Math.max(height, frac * width)} height={height} rx={height / 2} fill={METER_TONE[tone]} fillOpacity={0.9} />
    </g>
  )
}

/** The stoichiometry card for 3A → 2B (Steps 4–5). Its rates come from the lib at 250 s. */
function StoichiometryCard({ units }: { units: boolean }) {
  const rates = stoichiometryRates()
  const meters = [
    { y: 108, label: <>Reaction rate</>, speciesRate: rates.reaction, text: READOUTS.reaction, tone: 'accent' as const },
    { y: 184, label: <>−d<Sym>[A]</Sym>/dt</>, speciesRate: -rates.dA, text: READOUTS.dA, tone: 'reactant' as const },
    { y: 260, label: <>d<Sym>[B]</Sym>/dt</>, speciesRate: rates.dB, text: READOUTS.dB, tone: 'product' as const },
  ]
  return (
    <g>
      <text x={290} y={58} textAnchor="middle" fontSize={28} fill="var(--fg)" style={TEXT}>
        3<Sym>A</Sym> → 2<Sym>B</Sym>
      </text>
      <text x={290} y={86} textAnchor="middle" fontSize={16} fill="var(--fg-muted)" style={TEXT}>
        One reaction rate sits behind every species
      </text>
      {meters.map((m) => (
        <CardBar
          key={m.text}
          x={110}
          y={m.y}
          width={360}
          height={22}
          value={m.speciesRate / CARD_UNIT}
          max={CARD_MAX}
          label={m.label}
          valueText={`${m.text} mol L⁻¹ s⁻¹`}
          tone={m.tone}
        />
      ))}
      <g style={TEXT} fill="var(--fg-muted)" fontSize={14}>
        <text x={110} y={336}>0</text>
        <text x={290} y={336} textAnchor="middle">Bars share one scale</text>
        <text x={470} y={336} textAnchor="end">{CARD_MAX} × 10⁻⁴</text>
      </g>
      <text x={290} y={382} textAnchor="middle" fontSize={17} fill="var(--fg)" style={TEXT}>
        Rate = −(1/3) d<Sym>[A]</Sym>/dt = (1/2) d<Sym>[B]</Sym>/dt
      </text>
      {units ? (
        <g style={TEXT}>
          <rect x={60} y={396} width={230} height={40} rx={10} fill="var(--surface-raised)" stroke="var(--kin-grid)" />
          <text x={175} y={414} textAnchor="middle" fontSize={16} fill="var(--fg)">Molar: mol L⁻¹ s⁻¹</text>
          <text x={175} y={431} textAnchor="middle" fontSize={14} fill="var(--fg-muted)">concentration ÷ time</text>
          <rect x={300} y={396} width={230} height={40} rx={10} fill="var(--surface-raised)" stroke="var(--kin-grid)" />
          <text x={415} y={414} textAnchor="middle" fontSize={16} fill="var(--fg)">Gas: atm s⁻¹</text>
          <text x={415} y={431} textAnchor="middle" fontSize={14} fill="var(--fg-muted)">partial pressure ÷ time</text>
        </g>
      ) : null}
    </g>
  )
}

export function RateTangent({ step, reducedMotion }: RateTangentProps) {
  const state = getRateStepState(step)
  const t1 = useTweenedNumber(state.t1, reducedMotion)
  const t2 = useTweenedNumber(state.t2, reducedMotion)
  const isCard = state.index >= 3

  return (
    <svg
      viewBox={`0 0 ${SVG_W} ${SVG_H}`}
      className={stageStyles.svg}
      role="img"
      aria-label={state.ariaLabel}
    >
      <VocabDefs idPrefix="rate" />
      {isCard ? (
        <StoichiometryCard units={state.index === 4} />
      ) : (
        <g>
          <PlotScene state={state} t1={t1} t2={t2} />
          <PlotReadouts step={state.index} />
        </g>
      )}
    </svg>
  )
}
