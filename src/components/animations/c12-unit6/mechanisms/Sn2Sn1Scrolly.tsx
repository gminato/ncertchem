'use client'

import { useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Sup } from '@/components/animations/c12-unit1/ChemSvg'
import {
  chargeText,
  CurvedArrow,
  drawingFrame,
  type Frame,
  lonePairPoint,
  outwardAngle,
  SkeletalFormula,
} from '@/components/organic'
import { HALOGEN_TONE, MechanismProfile, PlanarCation, ROLE_TONE, StereoCentre, stereoLayout } from '@/components/vocab/organic6'
import { linear, profileY, type Point as KinPoint } from '@/components/vocab/kinetics/geometry'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  lerp,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
  useTween,
} from '@/components/animations/c12-unit6/scrolly-motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'
import { formulaUnicode } from '@/lib/chem/haloalkanes'
import { parseSmiles } from '@/lib/chem/molecule-parse'
import type { MolGraph } from '@/lib/chem/molecule-graph'
import { SMath } from '@/lib/stable-math'
import {
  ALLYL_CATION_FORMS,
  BENZYL_CATION_FORMS,
  type ChargedForm,
  FORMULAS,
  NAMES,
  SN2_STRIP,
  SN2_SN1_BEATS,
  sn2BarHeight,
} from './sn2-sn1-steps'

export interface Sn2Sn1ScrollyProps {
  /** 0-based Step index from Scrolly. */
  step: number
  reducedMotion: boolean
}

/** One viewBox for every Step, so the panel keeps the same size as the reader scrolls. */
const W = 580
const H = 660
const PROFILE_Y = 360
const INK = 'var(--fg)'
const MUTED = 'var(--fg-muted)'
const BAR_MAX = 190
const BAR_BASE = 470
/** Highlight of the reacting carbon in the resonance forms: a tint of the accent, readable in both themes. */
const CATION_HIGHLIGHT: CSSProperties = { ['--highlight' as string]: 'color-mix(in srgb, var(--accent) 26%, transparent)' }

const STRIP_GRAPHS = SN2_STRIP.map((row) => parseSmiles(row.smiles))
const ALLYL_GRAPHS = ALLYL_CATION_FORMS.map((f) => parseSmiles(f.smiles))
const BENZYL_GRAPHS = BENZYL_CATION_FORMS.map((f) => parseSmiles(f.smiles))

const PROFILE_LEVELS = {
  'one-step': [0.3, 0.95, 0.12],
  'two-step': [0.3, 0.95, 0.6, 0.8, 0.12],
} as const

function profilePoint(kind: keyof typeof PROFILE_LEVELS, x0: number, y0: number, coord: number): KinPoint {
  const levels = [...PROFILE_LEVELS[kind]]
  const epX = x0 + 60
  const epY = y0 + 10
  const epW = 560 - 60 - 12
  const epH = 300 - 10 - 44
  const lo = Math.min(...levels)
  const hi = Math.max(...levels)
  const span = hi - lo || 1
  const eMax = hi + 0.16 * span
  const toY = linear([lo, eMax], [epY + epH - 28, epY + 8]).to
  const toX = (f: number) => epX + f * epW
  const n = levels.length
  const stationary = levels.map((e, i) => ({
    x: toX(0.2 + ((0.7 - 0.2) * i) / (n - 1)),
    y: toY(e),
  }))
  const main: KinPoint[] = [
    { x: toX(0.02), y: toY(levels[0]) },
    ...stationary,
    { x: toX(0.86), y: toY(levels[levels.length - 1]) },
  ]
  const px = toX(lerp(0.06, 0.82, coord))
  return { x: px, y: profileY(main, px) }
}

function ProfileBead({ pt, pulse }: { pt: KinPoint; pulse: number }) {
  return (
    <g>
      <circle cx={pt.x} cy={pt.y} r={9 + 3 * pulse} fill="var(--accent)" fillOpacity={0.22} />
      <circle cx={pt.x} cy={pt.y} r={5.5} fill="var(--accent)" stroke="var(--surface)" strokeWidth={2} />
    </g>
  )
}

function Caption({ x, y, children, fill = INK }: { x: number; y: number; children: ReactNode; fill?: string }) {
  return (
    <text x={x} y={y} textAnchor="middle" fontSize={15} fill={fill}>
      {children}
    </text>
  )
}

type Sn2MorphState = {
  invert: number
  inBond: number
  outBond: number
  coord: number
}

const SN2_STEP_TARGETS: readonly Sn2MorphState[] = [
  { invert: 0, inBond: 0, outBond: 1, coord: 0.1 },
  { invert: 0.5, inBond: 0.5, outBond: 0.5, coord: 0.5 },
  { invert: 1, inBond: 1, outBond: 0, coord: 0.9 },
]

function Sn2ContinuousView({
  stepIndex,
  morph,
  play,
  cycle,
  reducedMotion,
}: {
  stepIndex: 0 | 1 | 2
  morph: Sn2MorphState
  play: number
  cycle: number
  reducedMotion: boolean
}) {
  const pulse = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * 2 * Math.PI)
  const left = stereoLayout({ invert: morph.invert, mirror: false, cx: 280, cy: 170, length: 112 }).left
  const showSeparateApproach = morph.inBond <= 0.08
  const showSeparateLeaving = morph.outBond <= 0.08
  const showBracket = Math.abs(morph.invert - 0.5) < 0.14
  const approachShift = stepIndex === 0 ? (1 - smooth01(segmentProgress(play, 0, 0.75))) * 28 : 0
  const arrowP = stepIndex === 0 ? smooth01(segmentProgress(play, 0.15, 0.88)) : 1
  const leavingShift = showSeparateLeaving ? lerp(0, 26, smooth01(segmentProgress(morph.coord, 0.72, 0.9))) : 0

  const bead = profilePoint('one-step', 10, PROFILE_Y, morph.coord)

  const headline =
    stepIndex === 0
      ? `${NAMES.methylBromide} (CH₃Br) with HO⁻ from the side away from Br`
      : stepIndex === 1
        ? 'Transition state ‡: carbon bonded to five atoms'
        : `${NAMES.methanol} (CH₃OH) + Br⁻`

  const subline =
    stepIndex === 0
      ? 'The lone pair on oxygen moves to the carbon'
      : stepIndex === 1
        ? 'Both bonds are partial, so both are drawn dashed'
        : 'Backside attack inverts the three hydrogens like an umbrella'

  return (
    <g>
      <StereoCentre
        x={10}
        y={0}
        umbrella={[{ label: 'H' }, { label: 'H' }, { label: 'H' }]}
        incoming={
          showSeparateApproach
            ? undefined
            : {
                label: morph.inBond > 0.85 ? 'HO' : <>HO<Sup>δ−</Sup></>,
                tone: ROLE_TONE.nucleophile,
                bondOrder: morph.inBond,
              }
        }
        leaving={
          showSeparateLeaving
            ? undefined
            : {
                label: morph.outBond > 0.88 ? 'Br' : <>Br<Sup>δ−</Sup></>,
                tone: HALOGEN_TONE.Br,
                bondOrder: morph.outBond,
              }
        }
        invert={morph.invert}
        bracketTS={showBracket}
      />

      {showSeparateApproach && (
        <g>
          <circle cx={10 + left.x - approachShift} cy={left.y} r={11} fill={ROLE_TONE.nucleophile} />
          <text
            x={10 + left.x - 17 - approachShift}
            y={left.y}
            textAnchor="end"
            dominantBaseline="central"
            fontSize={17}
            fontWeight={600}
            fontFamily="var(--font-sans)"
            fill={ROLE_TONE.nucleophile}
          >
            HO⁻
          </text>
          <CurvedArrow from={{ x: 122, y: 102 }} to={{ x: 268, y: 146 }} bend={-0.25} progress={arrowP} />
        </g>
      )}

      {showSeparateLeaving && (
        <g>
          <circle cx={402 + leavingShift} cy={170} r={10} fill={HALOGEN_TONE.Br} />
          <text
            x={418 + leavingShift}
            y={170}
            textAnchor="start"
            dominantBaseline="central"
            fontSize={17}
            fontWeight={600}
            fontFamily="var(--font-sans)"
            fill={HALOGEN_TONE.Br}
          >
            Br⁻
          </text>
        </g>
      )}

      <Caption x={W / 2} y={316}>{headline}</Caption>
      <Caption x={W / 2} y={340} fill={MUTED}>{subline}</Caption>
      <MechanismProfile kind="one-step" x={10} y={PROFILE_Y} />
      <ProfileBead pt={bead} pulse={pulse} />
    </g>
  )
}

function CrowdingStrip({ play }: { play: number }) {
  const base = BAR_BASE
  const colW = W / SN2_STRIP.length
  return (
    <g>
      {SN2_STRIP.map((row, i) => {
        const cx = colW * i + colW / 2
        const targetH = sn2BarHeight(row.relativeRate, BAR_MAX)
        const barP = smooth01(segmentProgress(play, i * 0.1, i * 0.1 + 0.65))
        const h = targetH * barP
        return (
          <g key={row.smiles}>
            <SkeletalFormula graph={STRIP_GRAPHS[i]} scale={44} x={cx} y={160} />
            <Caption x={cx} y={236}>{row.unicode}</Caption>
            <rect
              x={cx - 26}
              y={base - h}
              width={52}
              height={Math.max(h, 0)}
              rx={3}
              fill={row.relativeRate > 0 ? ROLE_TONE.nucleophile : MUTED}
            />
            <g opacity={0.25 + 0.75 * barP}>
              <Caption x={cx} y={base - h - 10}>{row.display}</Caption>
            </g>
            <Caption x={cx} y={base + 22} fill={MUTED}>{row.degree}</Caption>
          </g>
        )
      })}
      <line x1={20} y1={base} x2={W - 20} y2={base} stroke="var(--bond)" strokeWidth={1.5} />
      <Caption x={W / 2} y={H - 60}>Relative SN2 rate (ethyl bromide = 1)</Caption>
      <Caption x={W / 2} y={H - 34} fill={MUTED}>More groups around the carbon, slower SN2</Caption>
    </g>
  )
}

function Sn1Ionisation({ play, cycle, reducedMotion }: { play: number; cycle: number; reducedMotion: boolean }) {
  const pulse = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * 2 * Math.PI)
  const dissocT = smooth01(segmentProgress(play, 0, 0.72))
  const brX = lerp(332, 466, dissocT)
  const brY = 176
  const coord = lerp(0.1, 0.5, smooth01(play))
  const bead = profilePoint('two-step', 10, PROFILE_Y, coord)
  const faceOpacity = smooth01(segmentProgress(play, 0.45, 0.95)) * (0.6 + 0.4 * pulse)

  return (
    <g>
      <PlanarCation x={10} y={-4} />

      {/* Departing Br⁻ along C–Br dissociation axis */}
      <g opacity={0.3 + 0.7 * dissocT}>
        <line
          x1={314}
          y1={brY}
          x2={brX - 16}
          y2={brY}
          stroke={HALOGEN_TONE.Br}
          strokeWidth={2.2}
          strokeDasharray="5 5"
        />
        <circle cx={brX} cy={brY} r={10} fill={HALOGEN_TONE.Br} />
        <text
          x={brX + 16}
          y={brY}
          textAnchor="start"
          dominantBaseline="central"
          fontSize={16}
          fontWeight={600}
          fill={HALOGEN_TONE.Br}
        >
          Br⁻
        </text>
      </g>

      {/* Dual-face exposure indicators above and below the empty p orbital */}
      <g opacity={faceOpacity} stroke={ROLE_TONE.nucleophile} strokeWidth={2.2} fill="none">
        <path d="M 290 36 L 290 78 M 283 70 L 290 79 L 297 70" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M 290 312 L 290 270 M 283 278 L 290 269 L 297 278" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      <Caption x={W / 2} y={346}>
        {`${formulaUnicode(FORMULAS.tertButylBromide)} → (CH₃)₃C⁺ + Br⁻ (${NAMES.tertButylBromide})`}
      </Caption>
      <MechanismProfile kind="two-step" x={10} y={PROFILE_Y} />
      <ProfileBead pt={bead} pulse={pulse} />
    </g>
  )
}

/**
 * The +-bearing contributors of a resonance row, joined by double-headed arrows. The + is drawn
 * touching its carbon: the charge is taken off the graph and a ⊕ disc is placed on that atom.
 */
function ChargedRow({
  forms,
  graphs,
  cx,
  cy,
  scale,
  gap,
  activeIdx,
  reducedMotion,
}: {
  forms: readonly ChargedForm[]
  graphs: readonly MolGraph[]
  cx: number
  cy: number
  scale: number
  gap: number
  activeIdx: number
  reducedMotion: boolean
}) {
  const frames: Frame[] = graphs.map((g) => drawingFrame(g, scale))
  const widths = frames.map((f) => f.bounds.width)
  const rowW = widths.reduce((s, w) => s + w, 0) + gap * (forms.length - 1)
  const starts = widths.map((_, i) => cx - rowW / 2 + widths.slice(0, i).reduce((s, w) => s + w + gap, 0))
  const centres = widths.map((w, i) => starts[i] + w / 2)
  return (
    <g style={CATION_HIGHLIGHT}>
      {forms.map((f, i) => {
        const g = graphs[i]
        const bare: MolGraph = { ...g, atoms: g.atoms.map((a, j) => (j === f.cation ? { ...a, charge: 0 } : a)) }
        const fr = frames[i]
        const at = fr.points[f.cation]
        const th = outwardAngle(fr.points, fr.adj, f.cation)
        const r = 0.22 * scale
        const c = lonePairPoint(at, th, r + 2)
        const isFocus = reducedMotion || i === activeIdx
        return (
          <g key={f.smiles} opacity={isFocus ? 1 : 0.62}>
            <SkeletalFormula
              graph={bare}
              scale={scale}
              x={centres[i]}
              y={cy}
              highlightAtoms={[f.cation]}
              overlay={
                <g>
                  {isFocus && !reducedMotion && (
                    <circle cx={c.x} cy={c.y} r={r + 4} fill="var(--accent)" fillOpacity={0.22} />
                  )}
                  <circle
                    cx={c.x}
                    cy={c.y}
                    r={r}
                    fill="var(--surface)"
                    stroke={isFocus ? 'var(--accent)' : 'var(--fg)'}
                    strokeWidth={isFocus ? 1.8 : 1.2}
                  />
                  <text
                    x={c.x}
                    y={c.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={15}
                    fontWeight={600}
                    fontFamily="var(--font-sans)"
                    fill="var(--fg)"
                  >
                    {chargeText(1)}
                  </text>
                </g>
              }
            />
          </g>
        )
      })}
      {centres.slice(0, -1).map((c, i) => {
        const left = c + widths[i] / 2
        const right = centres[i + 1] - widths[i + 1] / 2
        const mx = (left + right) / 2
        const half = (right - left) * 0.3
        return (
          <g key={`ra-${i}`} stroke="var(--fg-muted)" fill="var(--fg-muted)" strokeWidth={2} transform={`translate(0 ${cy})`}>
            <line x1={mx - half} y1={0} x2={mx + half} y2={0} strokeLinecap="round" />
            <polygon points={`${mx - half - 3},0 ${mx - half + 9},-6 ${mx - half + 9},6`} stroke="none" />
            <polygon points={`${mx + half + 3},0 ${mx + half - 9},-6 ${mx + half - 9},6`} stroke="none" />
          </g>
        )
      })}
    </g>
  )
}

function Sn1AttackAndResonance({ cycle, reducedMotion }: { cycle: number; reducedMotion: boolean }) {
  const allylIdx = Math.floor(cycle * ALLYL_CATION_FORMS.length) % ALLYL_CATION_FORMS.length
  const benzylIdx = Math.floor(cycle * BENZYL_CATION_FORMS.length) % BENZYL_CATION_FORMS.length
  const p = reducedMotion ? 0.5 : cycle
  const topY = lerp(74, 108, p)
  const botY = lerp(286, 252, p)

  return (
    <g>
      <PlanarCation x={10} y={0} attackTop attackBottom nucleophile="HO⁻" />
      {!reducedMotion && (
        <g>
          <circle cx={290} cy={topY} r={4.5} fill={ROLE_TONE.nucleophile} fillOpacity={0.85} />
          <circle cx={290} cy={botY} r={4.5} fill={ROLE_TONE.nucleophile} fillOpacity={0.85} />
        </g>
      )}
      <ChargedRow
        forms={ALLYL_CATION_FORMS}
        graphs={ALLYL_GRAPHS}
        cx={W / 2}
        cy={430}
        scale={30}
        gap={44}
        activeIdx={allylIdx}
        reducedMotion={reducedMotion}
      />
      <Caption x={W / 2} y={478} fill={MUTED}>allylic cation: the + moves between the two ends</Caption>
      <ChargedRow
        forms={BENZYL_CATION_FORMS}
        graphs={BENZYL_GRAPHS}
        cx={W / 2}
        cy={548}
        scale={30}
        gap={30}
        activeIdx={benzylIdx}
        reducedMotion={reducedMotion}
      />
      <Caption x={W / 2} y={600} fill={MUTED}>benzylic cation: the + also sits on the ring, ortho and para</Caption>
      <Caption x={W / 2} y={636} fill={MUTED}>Charge spread over the allyl or ring carbons</Caption>
    </g>
  )
}

export function Sn2Sn1Scrolly({ step, reducedMotion }: Sn2Sn1ScrollyProps) {
  const index = Math.min(SN2_SN1_BEATS.length - 1, Math.max(0, Math.round(step)))
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const [replay, setReplay] = useState<{ step: number; tick: number }>({ step: -1, tick: 0 })

  const sn2Target = index <= 2 ? SN2_STEP_TARGETS[index] : SN2_STEP_TARGETS[0]
  const tweened = useTween(sn2Target, reducedMotion, 0.85, 'power2.inOut')
  const play = useProgressPlay(`${index}-${replay.tick}`, reducedMotion, 1.2)
  const cycle = useAmbientCycle(isActive && !reducedMotion, reducedMotion, 2.8, 0.35)

  let sn2Morph = tweened
  if (index <= 2 && replay.step === index && !reducedMotion && play < 0.999) {
    const start = SN2_STEP_TARGETS[0]
    const easeP = smooth01(play)
    sn2Morph = {
      invert: lerp(start.invert, sn2Target.invert, easeP),
      inBond: lerp(start.inBond, sn2Target.inBond, easeP),
      outBond: lerp(start.outBond, sn2Target.outBond, easeP),
      coord: lerp(start.coord, sn2Target.coord, easeP),
    }
  }

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`SN2 and SN1 mechanisms, Step ${index + 1} of ${SN2_SN1_BEATS.length}`}
        data-step={index}
        className={motionStyles.scrollySvg}
      >
        {index <= 2 && (
          <Sn2ContinuousView
            stepIndex={index as 0 | 1 | 2}
            morph={sn2Morph}
            play={play}
            cycle={cycle}
            reducedMotion={reducedMotion}
          />
        )}
        {index === 3 && <CrowdingStrip play={play} />}
        {index === 4 && <Sn1Ionisation play={play} cycle={cycle} reducedMotion={reducedMotion} />}
        {index === 5 && <Sn1AttackAndResonance cycle={cycle} reducedMotion={reducedMotion} />}
      </svg>

      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>
          {index <= 2
            ? 'SN2 reaction coordinate: bond formation, inversion and energy curve'
            : index === 3
              ? 'Fig. 6.3 relative SN2 rates'
              : index === 4
                ? 'SN1 step 1: rate-determining C–Br ionisation'
                : 'SN1 dual-face capture and carbocation resonance'}
        </p>
        <div className={motionStyles.scrollyBtnGroup}>
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            onClick={() => setReplay((prev) => ({ step: index, tick: prev.tick + 1 }))}
          >
            Replay step
          </button>
        </div>
      </div>
    </div>
  )
}
