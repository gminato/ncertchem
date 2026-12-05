'use client'

import type { ReactNode } from 'react'
import {
  ION_COLOUR_TOKEN,
  Oxoanion,
  SPECTRAL_TOKEN,
  oxoanionBounds,
  type OxoanionKind,
} from '@/components/vocab/dblock'
import {
  CHROMATE_CR_STATE,
  DICHROMATE_CHANGE,
  NEUTRAL_CHANGE,
  OXO_STEP_COUNT,
  PERMANGANATE_CHANGE,
  countWord,
  equationText,
  eVoltOf,
  getOxoStepState,
  signedState,
} from './oxoanion-steps'
import { easeOutCubic, staggerProgress, subProgress, useAmbientLoop, useStepSweep } from '../shared/motion'
import { SMath } from '@/lib/stable-math'
import stageStyles from '@/components/animations/c12-stage.module.css'

export interface OxoanionChemistryProps {
  /** 0-based Step index from Scrolly. */
  step: number
  reducedMotion?: boolean
}

const W = 580
const H = 480

const TEXT_STYLE = { fill: 'var(--fg)', fontFamily: 'var(--font-sans)' } as const
const MUTED_STYLE = { fill: 'var(--fg-muted)', fontFamily: 'var(--font-sans)' } as const

/** Beaker geometry shared by the three solution scenes. */
const BEAKER = { x: 350, y: 110, width: 190, height: 190 }

/** Place an oxoanion so the middle of its drawing sits at (cx, cy). */
function placeAt(kind: OxoanionKind, cx: number, cy: number): { x: number; y: number } {
  const b = oxoanionBounds(kind)
  return { x: cx - (b.minX + b.maxX) / 2, y: cy - (b.minY + b.maxY) / 2 }
}

function Caption({
  x,
  y,
  children,
  muted = false,
  size = 14,
  opacity = 1,
}: {
  x: number
  y: number
  children: ReactNode
  muted?: boolean
  size?: number
  opacity?: number
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      fontSize={size}
      opacity={opacity}
      style={muted ? MUTED_STYLE : TEXT_STYLE}
    >
      {children}
    </text>
  )
}

/** Electron dots travelling smoothly into the oxoanion one after another. */
function Electrons({
  points,
  count,
  sweep,
}: {
  points: Array<[number, number]>
  count: number
  sweep: number
}) {
  return (
    <g aria-hidden="true">
      {points.map(([x, y], i) => {
        if (i >= count) return null
        const p = easeOutCubic(staggerProgress(subProgress(sweep, 0.1, 0.72), i, points.length, 0.38))
        const tx = x + (1 - p) * 28
        return (
          <g key={i} opacity={p}>
            <circle cx={tx} cy={y} r={7.5} style={{ fill: 'var(--electron)', fillOpacity: 0.2 }} />
            <circle cx={tx} cy={y} r={5} style={{ fill: 'var(--fg)' }} />
          </g>
        )
      })}
    </g>
  )
}

/** Solution beaker whose liquid blends smoothly from `base` to `overlay` as `blend` rises 0→1. */
function Beaker({
  base,
  overlay,
  blend,
  clearOverlay = false,
}: {
  base: string
  overlay?: string
  blend: number
  clearOverlay?: boolean
}) {
  const { x, y, width, height } = BEAKER
  return (
    <g aria-hidden="true">
      <rect x={x + 2} y={y + 40} width={width - 4} height={height - 42} rx={12} style={{ fill: base }} />
      {overlay !== undefined && (
        <rect
          x={x + 2}
          y={y + 40}
          width={width - 4}
          height={height - 42}
          rx={12}
          style={{
            fill: clearOverlay ? 'var(--bg)' : overlay,
            opacity: blend * (clearOverlay ? 0.94 : 1),
          }}
        />
      )}
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={14}
        style={{ fill: 'none', stroke: 'var(--fg-muted)', strokeWidth: 2.5 }}
      />
    </g>
  )
}

function Scene({
  step,
  sweep,
  phase,
  ambientOn,
}: {
  step: number
  sweep: number
  phase: number
  ambientOn: boolean
}) {
  const state = getOxoStepState(step)
  const { scene, electrons } = state

  if (scene === 'ph') {
    const chromate = placeAt('cro4', 130, 200)
    const dichromate = placeAt('cr2o7', 450, 200)
    const leftP = easeOutCubic(subProgress(sweep, 0, 0.45))
    const rightP = easeOutCubic(subProgress(sweep, 0.25, 0.78))
    const eqShift = ambientOn ? SMath.sin(phase * 2 * Math.PI) * 4 : 0

    return (
      <>
        <Caption x={290} y={34}>{equationText('chromate-dichromate-acid')}</Caption>
        <Caption x={290} y={58} muted>{equationText('dichromate-chromate-base')}</Caption>
        <g opacity={leftP} transform={`translate(${(1 - leftP) * -10} 0)`}>
          <Oxoanion kind="cro4" x={chromate.x} y={chromate.y} tint="cro4" />
        </g>
        <g opacity={rightP} transform={`translate(${(1 - rightP) * 10} 0)`}>
          <Oxoanion kind="cr2o7" x={dichromate.x} y={dichromate.y} tint="cr2o7" />
        </g>
        <text x={290 + eqShift} y={212} textAnchor="middle" fontSize={30} style={TEXT_STYLE} opacity={rightP}>⇌</text>
        <Caption x={290} y={176} muted opacity={rightP}>acid (H⁺)</Caption>
        <Caption x={290} y={250} muted opacity={rightP}>alkali (OH⁻)</Caption>
        <Caption x={130} y={390} opacity={leftP}>chromate: yellow</Caption>
        <Caption x={450} y={390} opacity={rightP}>dichromate: orange</Caption>
        <Caption x={290} y={430} muted opacity={subProgress(sweep, 0.55, 1)}>Two tetrahedra share one oxygen (the bridge).</Caption>
        <Caption x={290} y={454} muted opacity={subProgress(sweep, 0.65, 1)}>{`Chromium is ${signedState(CHROMATE_CR_STATE)} in both forms.`}</Caption>
      </>
    )
  }

  if (scene === 'dichromate') {
    const d = placeAt('cr2o7', 150, 172)
    const dots: Array<[number, number]> = [
      [262, 150], [290, 150], [318, 150], [262, 176], [290, 176], [318, 176],
    ]
    const hPoints = Array.from({ length: 14 }, (_, i) => [40 + (i % 7) * 44, i < 7 ? 318 : 358] as const)
    const fePoints = Array.from({ length: 6 }, (_, i) => 60 + i * 88)
    const colourBlend = easeOutCubic(subProgress(sweep, 0.52, 0.96))
    const done = colourBlend > 0.6
    const shownCount = Math.round(electrons * subProgress(sweep, 0.1, 0.72))

    return (
      <>
        <Caption x={290} y={34}>{equationText('dichromate-acid-half')}</Caption>
        <Caption x={290} y={58} muted>{`E° = +${eVoltOf('dichromate-acid-half').toFixed(2)} V`}</Caption>
        <Oxoanion kind="cr2o7" x={d.x} y={d.y} tint="cr2o7" />
        <Electrons points={dots} count={electrons} sweep={sweep} />
        <Caption x={290} y={206} muted>{`${shownCount}e⁻ in`}</Caption>
        <Beaker base={ION_COLOUR_TOKEN.cr2o7} overlay={SPECTRAL_TOKEN.green} blend={colourBlend} />
        <Caption x={445} y={326}>orange → green</Caption>
        <Caption x={445} y={350} muted>chromium(III) species form</Caption>
        <Caption x={445} y={372} muted>{done
          ? `Cr ${signedState(DICHROMATE_CHANGE.from)} → ${signedState(DICHROMATE_CHANGE.to)} in each ion`
          : `Cr ${signedState(DICHROMATE_CHANGE.from)}`}</Caption>
        <Caption x={190} y={296} muted>14H⁺</Caption>
        {hPoints.map(([x, y], i) => {
          const hp = easeOutCubic(staggerProgress(subProgress(sweep, 0, 0.45), i, hPoints.length, 0.4))
          return (
            <g key={i} opacity={hp}>
              <circle cx={x} cy={y} r={13} style={{ fill: 'var(--surface-2, var(--bg))', stroke: 'var(--fg-muted)' }} />
              <text x={x} y={y + 5} textAnchor="middle" fontSize={14} style={TEXT_STYLE}>H⁺</text>
            </g>
          )
        })}
        <Caption x={290} y={410} muted>{equationText('dichromate-iron-half')}</Caption>
        {fePoints.map((x, i) => {
          const fp = easeOutCubic(staggerProgress(subProgress(sweep, 0.05, 0.55), i, fePoints.length, 0.45))
          return (
            <g key={i} opacity={fp}>
              <circle cx={x} cy={440} r={14} style={{ fill: ION_COLOUR_TOKEN.fe2, stroke: 'var(--fg-muted)' }} />
              <text x={x} y={468} textAnchor="middle" fontSize={14} style={TEXT_STYLE}>Fe²⁺</text>
            </g>
          )
        })}
      </>
    )
  }

  if (scene === 'permanganate') {
    const m = placeAt('mno4', 150, 180)
    const dots: Array<[number, number]> = [[262, 150], [290, 150], [318, 150], [276, 176], [304, 176]]
    const colourBlend = easeOutCubic(subProgress(sweep, 0.5, 0.96))
    const shownCount = Math.round(electrons * subProgress(sweep, 0.1, 0.72))

    return (
      <>
        <Caption x={290} y={34}>{equationText('permanganate-to-mn2plus-half')}</Caption>
        <Caption x={290} y={58} muted>{`E° = +${eVoltOf('permanganate-to-mn2plus-half').toFixed(2)} V`}</Caption>
        <Oxoanion kind="mno4" x={m.x} y={m.y} tint="mno4" />
        <Electrons points={dots} count={electrons} sweep={sweep} />
        <Caption x={290} y={206} muted>{`${shownCount}e⁻ in`}</Caption>
        <Beaker base={ION_COLOUR_TOKEN.mno4} overlay={ION_COLOUR_TOKEN.mn2} blend={colourBlend} />
        <Caption x={445} y={326}>purple → pale pink</Caption>
        <Caption x={445} y={350} muted>{`Mn ${signedState(PERMANGANATE_CHANGE.from)} → Mn²⁺ (${signedState(PERMANGANATE_CHANGE.to)})`}</Caption>
        <Caption x={290} y={430} muted opacity={subProgress(sweep, 0.55, 1)}>
          {`Mn goes from ${signedState(PERMANGANATE_CHANGE.from)} to ${signedState(PERMANGANATE_CHANGE.to)}: ${countWord(PERMANGANATE_CHANGE.electronsPerMetal)} electrons per MnO₄⁻.`}
        </Caption>
      </>
    )
  }

  if (scene === 'neutral') {
    const m = placeAt('mno4', 150, 180)
    const dots: Array<[number, number]> = [[262, 150], [290, 150], [318, 150]]
    const clearBlend = easeOutCubic(subProgress(sweep, 0.48, 0.9))
    const settleP = easeOutCubic(subProgress(sweep, 0.55, 0.98))
    const settleY = BEAKER.y + BEAKER.height - 46 - (1 - settleP) * 44
    const shownCount = Math.round(electrons * subProgress(sweep, 0.1, 0.72))

    return (
      <>
        <Caption x={290} y={34}>{equationText('permanganate-iodide-neutral')}</Caption>
        <Caption x={290} y={58} muted>{`Neutral solution: Mn ${signedState(NEUTRAL_CHANGE.from)} → ${signedState(NEUTRAL_CHANGE.to)}, ${countWord(NEUTRAL_CHANGE.electronsPerMetal)} electrons per MnO₄⁻`}</Caption>
        <Oxoanion kind="mno4" x={m.x} y={m.y} tint="mno4" />
        <Electrons points={dots} count={electrons} sweep={sweep} />
        <Caption x={290} y={206} muted>{`${shownCount}e⁻ in`}</Caption>
        <Beaker
          base={ION_COLOUR_TOKEN.mno4}
          overlay={ION_COLOUR_TOKEN.mno4}
          blend={clearBlend}
          clearOverlay
        />
        <rect
          x={BEAKER.x + 4}
          y={settleY}
          width={BEAKER.width - 8}
          height={40}
          rx={10}
          style={{ fill: ION_COLOUR_TOKEN.mno2, opacity: settleP }}
        />
        <Caption x={445} y={326} opacity={settleP}>brown MnO₂ settles</Caption>
        <Caption x={445} y={350} muted opacity={settleP}>MnO₂ (solid)</Caption>
        <Caption x={290} y={414} muted opacity={subProgress(sweep, 0.55, 1)}>Iodide and thiosulphate both give this brown solid:</Caption>
        <Caption x={290} y={438} muted opacity={subProgress(sweep, 0.65, 1)}>{equationText('permanganate-thiosulphate-neutral')}</Caption>
      </>
    )
  }

  // 'pair': manganate and permanganate side by side with subtle magnetic field contrast.
  const green = placeAt('mno4-2', 150, 190)
  const purple = placeAt('mno4', 430, 190)
  const pairP = easeOutCubic(subProgress(sweep, 0, 0.6))
  const bob = ambientOn ? 4 * SMath.sin(phase * 2 * Math.PI) : 0

  return (
    <>
      <Caption x={290} y={34}>Manganate and permanganate</Caption>
      <g opacity={pairP} transform={`translate(0 ${bob})`}>
        <Oxoanion kind="mno4-2" x={green.x} y={green.y} tint="mno4-2" />
      </g>
      <g opacity={pairP} transform={`translate(0 ${-bob * 0.6})`}>
        <Oxoanion kind="mno4" x={purple.x} y={purple.y} tint="mno4" />
      </g>
      <Caption x={150} y={370} opacity={subProgress(sweep, 0.3, 0.8)}>green, one unpaired e⁻</Caption>
      <Caption x={150} y={394} muted opacity={subProgress(sweep, 0.4, 0.85)}>drawn slightly into a field</Caption>
      <Caption x={430} y={370} opacity={subProgress(sweep, 0.3, 0.8)}>purple, no unpaired e⁻</Caption>
      <Caption x={430} y={394} muted opacity={subProgress(sweep, 0.4, 0.85)}>pushed out of a field</Caption>
      <Caption x={290} y={444} muted opacity={subProgress(sweep, 0.6, 1)}>The purple of MnO₄⁻ is not a d–d colour.</Caption>
    </>
  )
}

/** Oxoanion Scrolly: GSAP-driven electron arrival, solution colour transitions, and MnO₂ settling. */
export function OxoanionChemistry({ step, reducedMotion = false }: OxoanionChemistryProps) {
  const index = Math.min(Math.max(Math.round(step), 0), OXO_STEP_COUNT - 1)
  const sweep = useStepSweep(index, reducedMotion, 1.35)
  const phase = useAmbientLoop(index === 0 || index === 4, reducedMotion, 3.0, 0)

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label="Chromate, dichromate and permanganate drawings for this Step"
      className={stageStyles.svg}
      data-step={index}
    >
      <Scene step={index} sweep={sweep} phase={phase} ambientOn={!reducedMotion} />
    </svg>
  )
}
