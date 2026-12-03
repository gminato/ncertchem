'use client'

import { useRef, useState } from 'react'
import {
  HALOGEN_TONE,
  PlanarCation,
  Polarimeter,
  ROLE_TONE,
  StereoCentre,
} from '@/components/vocab/organic6'
import { SkeletalFormula } from '@/components/organic'
import { Sup } from '@/components/animations/c12-unit1/ChemSvg'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  clamp01,
  lerp,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
  useTween,
} from '@/components/animations/c12-unit6/scrolly-motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'
import { parseSmiles } from '@/lib/chem/molecule-parse'
import { stereocentres } from '@/lib/chem/haloalkanes'
import { SMath } from '@/lib/stable-math'
import {
  BROMOOCTANE,
  CHLOROPENTANE,
  METHYLBUTANOL,
  METHYLBUTYL_CHLORIDE,
  OCTANOL,
  PHENYLETHANOL,
  STEP_COUNT,
  clampStep,
  stereoName,
} from './stereo-steps'

export interface ChiralitySubstitutionProps {
  /** 0-based Step index from Scrolly. */
  step: number
  reducedMotion?: boolean
}

const CAPTION = {
  fontSize: 15,
  fontFamily: 'var(--font-sans)',
  fill: 'var(--fg-muted, var(--fg))',
} as const

const SKELETAL_SCALE = 42
const RETENTION_Y = 150

/** Stacked drawings are scaled so the 560-wide box keeps them legible (labels stay ≥ 13 px rendered). */
const STACK_SCALE = 0.75
const STACK_X = (560 - 560 * STACK_SCALE) / 2
const POLARIMETER_STEP_Y = 270
const POLARIMETER_CAPTION_DY = 236

const REACTANT_RETENTION = parseSmiles(METHYLBUTANOL)
const PRODUCT_RETENTION = parseSmiles(METHYLBUTYL_CHLORIDE)
const STEREO_RETENTION = stereocentres(REACTANT_RETENTION)

function wavePath(x0: number, x1: number, yCenter: number, amp: number, phase: number): string {
  const pts: string[] = []
  const steps = 20
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const x = lerp(x0, x1, t)
    const y = yCenter + amp * SMath.sin(t * 4 * Math.PI - phase * 2 * Math.PI)
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`)
  }
  return pts.join(' ')
}

/** One polarimeter, scaled into the panel, with its own caption under it and an oscillating light wave. */
function PolarimeterBlock({
  y,
  angle,
  sampleLabel,
  caption,
  cycle,
  reducedMotion,
}: {
  y: number
  angle: number
  sampleLabel: string
  caption: string
  cycle: number
  reducedMotion: boolean
}) {
  const phase = reducedMotion ? 0 : cycle
  const afterAmp = 10 * Math.max(0.45, SMath.cos((angle * Math.PI) / 180))
  return (
    <g>
      <g transform={`translate(${STACK_X} ${y}) scale(${STACK_SCALE})`}>
        <Polarimeter angle={Math.round(angle)} fillTone="liquid" sampleLabel={sampleLabel} />
        <path
          d={wavePath(156, 224, 180, 10, phase)}
          fill="none"
          stroke="var(--e-arrow)"
          strokeWidth={1.8}
          strokeOpacity={0.75}
        />
        <path
          d={wavePath(396, 496, 180, afterAmp, phase)}
          fill="none"
          stroke="var(--e-arrow)"
          strokeWidth={1.8}
          strokeOpacity={0.75}
        />
      </g>
      <text x={280} y={y + POLARIMETER_CAPTION_DY} textAnchor="middle" {...CAPTION} fill="var(--fg)">
        {caption}
      </text>
    </g>
  )
}

/** Step 1: an achiral liquid leaves the plane where it was; a chiral (+) sample turns the analyser clockwise. */
function PolarimeterStep({
  posAngle,
  cycle,
  reducedMotion,
}: {
  posAngle: number
  cycle: number
  reducedMotion: boolean
}) {
  return (
    <svg
      className={motionStyles.scrollySvg}
      viewBox={`0 0 560 ${POLARIMETER_STEP_Y + POLARIMETER_CAPTION_DY + 14}`}
      role="img"
      aria-label="Two polarimeters: an achiral liquid leaves the plane unchanged, a chiral (+) sample needs the analyser turned clockwise"
    >
      <PolarimeterBlock
        y={0}
        angle={0}
        sampleLabel="achiral liquid"
        caption="achiral liquid: α = 0°, the analyser blocks the light as it is"
        cycle={cycle}
        reducedMotion={reducedMotion}
      />
      <PolarimeterBlock
        y={POLARIMETER_STEP_Y}
        angle={posAngle}
        sampleLabel="chiral (+)"
        caption="chiral (+) sample: clockwise (+), the analyser turns to the right"
        cycle={cycle}
        reducedMotion={reducedMotion}
      />
    </svg>
  )
}

/** Step 2: a stereocentre with four different arms and its mirror image. */
function PairStep({ play, cycle, reducedMotion }: { play: number; cycle: number; reducedMotion: boolean }) {
  const arms = {
    umbrella: [
      { label: 'H' },
      { label: 'CH₃', tone: ROLE_TONE.sp3 },
      { label: 'C₃H₇', tone: ROLE_TONE.base },
    ] as const,
    axial: { label: 'Cl', tone: HALOGEN_TONE.Cl },
  }
  const mirrorReveal = smooth01(segmentProgress(play, 0.15, 0.9))
  const pulse = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * 2 * Math.PI)
  return (
    <svg
      className={motionStyles.scrollySvg}
      viewBox="0 0 560 720"
      role="img"
      aria-label="2-chloropentane with four different arms, beside its non-superimposable mirror image"
    >
      <StereoCentre umbrella={arms.umbrella} axial={arms.axial} />
      <line
        x1={70}
        y1={350}
        x2={490}
        y2={350}
        stroke="var(--accent)"
        strokeWidth={1.6}
        strokeDasharray="6 6"
        opacity={0.35 + 0.4 * pulse}
      />
      <g opacity={0.25 + 0.75 * mirrorReveal}>
        <StereoCentre y={352} umbrella={arms.umbrella} axial={arms.axial} mirror />
      </g>
      <text x={280} y={712} textAnchor="middle" {...CAPTION}>
        top: {stereoName(CHLOROPENTANE)} · bottom: its mirror image
      </text>
    </svg>
  )
}

/** Step 3: equal and opposite rotations cancel, so the racemic mixture reads zero. */
function RacemicStep({
  posAngle,
  negAngle,
  mixAngle,
  cycle,
  reducedMotion,
}: {
  posAngle: number
  negAngle: number
  mixAngle: number
  cycle: number
  reducedMotion: boolean
}) {
  return (
    <svg
      className={motionStyles.scrollySvg}
      viewBox={`0 0 560 ${2 * POLARIMETER_STEP_Y + POLARIMETER_CAPTION_DY + 54}`}
      role="img"
      aria-label="Equal (+) and (−) enantiomers tilt the plane by the same angle in opposite directions; the racemic mixture reads zero"
    >
      <PolarimeterBlock
        y={0}
        angle={posAngle}
        sampleLabel="(+) enantiomer"
        caption="(+): clockwise, the plane tilts to the right"
        cycle={cycle}
        reducedMotion={reducedMotion}
      />
      <PolarimeterBlock
        y={POLARIMETER_STEP_Y}
        angle={negAngle}
        sampleLabel="(−) enantiomer"
        caption="(−): anticlockwise, the plane tilts to the left"
        cycle={cycle}
        reducedMotion={reducedMotion}
      />
      <PolarimeterBlock
        y={2 * POLARIMETER_STEP_Y}
        angle={mixAngle}
        sampleLabel="(±) mixture"
        caption="equal (+) and (−): the rotations cancel, α = 0°"
        cycle={cycle}
        reducedMotion={reducedMotion}
      />
    </svg>
  )
}

/** Step 4: retention. The stereocentre's four arms are untouched. */
function RetentionStep({ play, cycle, reducedMotion }: { play: number; cycle: number; reducedMotion: boolean }) {
  const leftX = 150
  const rightX = 410
  const prodOpacity = 0.25 + 0.75 * smooth01(segmentProgress(play, 0.2, 0.9))
  const pulse = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * 2 * Math.PI)
  return (
    <svg
      className={motionStyles.scrollySvg}
      viewBox={`0 0 560 ${RETENTION_Y + 150}`}
      role="img"
      aria-label="2-methylbutan-1-ol gives 1-chloro-2-methylbutane with the stereocentre unchanged"
    >
      <circle cx={leftX + 10} cy={RETENTION_Y} r={16 + 3 * pulse} fill="var(--accent)" fillOpacity={0.12} />
      <SkeletalFormula
        graph={REACTANT_RETENTION}
        scale={SKELETAL_SCALE}
        x={leftX}
        y={RETENTION_Y}
        highlightAtoms={[...STEREO_RETENTION, 4]}
      />
      <g opacity={prodOpacity}>
        <SkeletalFormula
          graph={PRODUCT_RETENTION}
          scale={SKELETAL_SCALE}
          x={rightX}
          y={RETENTION_Y}
          highlightAtoms={[...STEREO_RETENTION, 4]}
        />
      </g>
      <text x={280} y={RETENTION_Y} textAnchor="middle" fontSize={30} fontFamily="var(--font-sans)" fill="var(--fg)">
        →
      </text>
      <text x={leftX} y={RETENTION_Y + 84} textAnchor="middle" {...CAPTION} fill="var(--fg)">
        {stereoName(METHYLBUTANOL)}
      </text>
      <text x={rightX} y={RETENTION_Y + 84} textAnchor="middle" {...CAPTION} fill="var(--fg)">
        {stereoName(METHYLBUTYL_CHLORIDE)}
      </text>
      <text x={280} y={RETENTION_Y + 128} textAnchor="middle" {...CAPTION}>
        Cl arrives and OH leaves at the CH₂ carbon
      </text>
    </svg>
  )
}

/** Step 5: SN2. Hydroxide attacks from the back; the transition state, then the inverted product. */
function InversionStep({ play, reducedMotion }: { play: number; reducedMotion: boolean }) {
  const umbrella = [{ label: 'H' }, { label: 'CH₃', tone: ROLE_TONE.sp3 }, { label: 'C₆H₁₃', tone: ROLE_TONE.base }] as const
  const productY = 300
  const tsT = reducedMotion ? 1 : smooth01(segmentProgress(play, 0, 0.55))
  const invT = reducedMotion ? 1 : smooth01(play)
  const leavingOrder = clamp01(1 - invT * 1.55)
  const incomingOrder = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.25, 0.95))

  return (
    <svg
      className={motionStyles.scrollySvg}
      viewBox="0 0 560 600"
      role="img"
      aria-label="SN2 of 2-bromooctane: hydroxide attacks from the back through a transition state, and the product octan-2-ol is inverted"
    >
      <g transform={`translate(${STACK_X} 0) scale(${STACK_SCALE})`}>
        <StereoCentre
          umbrella={umbrella}
          incoming={{
            label: (
              <>
                HO<Sup>δ−</Sup>
              </>
            ),
            tone: ROLE_TONE.nucleophile,
            bondOrder: 0.5 * tsT,
          }}
          leaving={{
            label: (
              <>
                Br<Sup>δ−</Sup>
              </>
            ),
            tone: HALOGEN_TONE.Br,
            bondOrder: lerp(1, 0.5, tsT),
          }}
          invert={0.5 * tsT}
          bracketTS={reducedMotion || play > 0.35}
        />
      </g>
      <text x={280} y={272} textAnchor="middle" {...CAPTION} fill="var(--fg)">
        {stereoName(BROMOOCTANE)} → ‡ transition state, in square brackets
      </text>
      <g transform={`translate(${STACK_X} ${productY}) scale(${STACK_SCALE})`}>
        <StereoCentre
          umbrella={umbrella}
          incoming={{
            label: invT > 0.85 ? 'OH' : <>HO<Sup>δ−</Sup></>,
            tone: ROLE_TONE.nucleophile,
            bondOrder: incomingOrder,
          }}
          leaving={
            leavingOrder > 0.05 && !reducedMotion
              ? { label: 'Br', tone: HALOGEN_TONE.Br, bondOrder: leavingOrder }
              : undefined
          }
          invert={invT}
        />
      </g>
      <text x={280} y={productY + 272} textAnchor="middle" {...CAPTION} fill="var(--fg)">
        {stereoName(OCTANOL)}: OH on the far side of where Br was
      </text>
    </svg>
  )
}

/** Step 6: SN1. Water attacks the flat carbocation from both faces; the two products are a racemic pair. */
function RacemisationStep({ play, cycle, reducedMotion }: { play: number; cycle: number; reducedMotion: boolean }) {
  const umbrella = [{ label: 'H' }, { label: 'CH₃', tone: ROLE_TONE.sp3 }, { label: 'C₆H₅', tone: ROLE_TONE.base }] as const
  const productY = 290
  const mirrorY = 560
  const prodReveal = reducedMotion ? 1 : 0.22 + 0.78 * smooth01(segmentProgress(play, 0.3, 0.95))
  const topY = lerp(74, 108, cycle)
  const botY = lerp(286, 252, cycle)

  return (
    <svg
      className={motionStyles.scrollySvg}
      viewBox="0 0 560 830"
      role="img"
      aria-label="SN1 of 1-bromo-1-phenylethane: water attacks the planar carbocation from both faces, giving a 50 to 50 racemic pair of 1-phenylethanol"
    >
      <g transform={`translate(${STACK_X} 0) scale(${STACK_SCALE})`}>
        <PlanarCation
          groups={['CH₃', 'H', 'C₆H₅']}
          attackTop
          attackBottom
          nucleophile="H₂O"
        />
        {!reducedMotion && (
          <g>
            <circle cx={280} cy={topY} r={5} fill={ROLE_TONE.nucleophile} fillOpacity={0.85} />
            <circle cx={280} cy={botY} r={5} fill={ROLE_TONE.nucleophile} fillOpacity={0.85} />
          </g>
        )}
      </g>
      <g transform={`translate(${STACK_X} ${productY}) scale(${STACK_SCALE})`} opacity={prodReveal}>
        <StereoCentre umbrella={umbrella} axial={{ label: 'OH', tone: ROLE_TONE.nucleophile }} />
      </g>
      <g transform={`translate(${STACK_X} ${mirrorY}) scale(${STACK_SCALE})`} opacity={prodReveal}>
        {/* Swapping two arms on the same carbon gives the other enantiomer. */}
        <StereoCentre umbrella={[umbrella[0], umbrella[2], umbrella[1]]} axial={{ label: 'OH', tone: ROLE_TONE.nucleophile }} />
      </g>
      <text x={280} y={814} textAnchor="middle" {...CAPTION} fill="var(--fg)">
        {stereoName(PHENYLETHANOL)}: 50 : 50, racemic
      </text>
    </svg>
  )
}

/** Steps 1-6 draw their own panel; each keeps its viewBox fixed so labels stay in scale. */
export function ChiralitySubstitution({ step, reducedMotion = false }: ChiralitySubstitutionProps) {
  const s = clampStep(step)
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const [replayTick, setReplayTick] = useState(0)

  const play = useProgressPlay(`${s}-${replayTick}`, reducedMotion, 1.4)
  const cycle = useAmbientCycle(isActive && !reducedMotion, reducedMotion, 2.6, 0.35)

  const posTarget = reducedMotion ? 25 : play < 0.14 ? 0 : 25
  const negTarget = reducedMotion ? -25 : play < 0.14 ? 0 : -25
  const mixTarget = reducedMotion ? 0 : play < 0.34 ? 25 : play < 0.68 ? -25 : 0
  const dial = useTween({ pos: posTarget, neg: negTarget, mix: mixTarget }, reducedMotion, 0.45, 'power2.inOut')

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      {s === 0 && <PolarimeterStep posAngle={dial.pos} cycle={cycle} reducedMotion={reducedMotion} />}
      {s === 1 && <PairStep play={play} cycle={cycle} reducedMotion={reducedMotion} />}
      {s === 2 && (
        <RacemicStep
          posAngle={dial.pos}
          negAngle={dial.neg}
          mixAngle={dial.mix}
          cycle={cycle}
          reducedMotion={reducedMotion}
        />
      )}
      {s === 3 && <RetentionStep play={play} cycle={cycle} reducedMotion={reducedMotion} />}
      {s === 4 && <InversionStep play={play} reducedMotion={reducedMotion} />}
      {s === 5 && <RacemisationStep play={play} cycle={cycle} reducedMotion={reducedMotion} />}

      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>
          {s === 0 || s === 2
            ? 'Polarimeter rotation and plane-polarised wave'
            : s === 4
              ? 'SN2 umbrella inversion through the transition state'
              : s === 5
                ? 'SN1 dual-face attack on the planar carbocation'
                : `Step ${s + 1} of ${STEP_COUNT}`}
        </p>
        <div className={motionStyles.scrollyBtnGroup}>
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
