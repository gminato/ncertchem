'use client'

import { useRef, useState } from 'react'
import { Button, Segmented } from '@/components/controls'
import type { SimulationProps } from '@/components/simulation/registry'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  clamp01,
  lerp,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
} from '@/components/animations/c12-unit6/motion'
import { Sup } from '@/components/animations/c12-unit1/ChemSvg'
import {
  HALOGEN_TONE,
  MECHANISM_PROFILE_SIZE,
  MechanismProfile,
  PLANAR_CATION_SIZE,
  PlanarCation,
  ROLE_TONE,
  STEREO_SIZE,
  StereoCentre,
  type StereoGroup,
} from '@/components/vocab/organic6'
import { linear, profileY, type Point as KinPoint } from '@/components/vocab/kinetics/geometry'
import {
  fig63Entry,
  rateFactor,
  raceSubstrates,
  rateLaw,
  type Mechanism,
  type RaceSubstrate,
  type SubstrateId,
} from '@/lib/chem/substitution-race'
import { NCERT_FIG_6_3_SN2_RELATIVE_RATE } from '@/lib/chem/ncert-c12-unit6-data'
import { SMath } from '@/lib/stable-math'
import styles from './substitution-race.module.css'

const SUBSTRATES = raceSubstrates()

const SUBSTRATE_OPTIONS: { value: SubstrateId; label: string }[] = [
  { value: 'methyl', label: 'Methyl' },
  { value: 'primary', label: '1°' },
  { value: 'secondary', label: '2°' },
  { value: 'tertiary', label: '3°' },
  { value: 'allylic', label: 'Allylic' },
  { value: 'benzylic', label: 'Benzylic' },
]

const MECHANISM_OPTIONS: { value: Mechanism; label: string }[] = [
  { value: 'SN2', label: 'SN2 view' },
  { value: 'SN1', label: 'SN1 view' },
]

const MULTIPLIER_OPTIONS: { value: '1' | '2' | '3'; label: string }[] = [
  { value: '1', label: '×1' },
  { value: '2', label: '×2' },
  { value: '3', label: '×3' },
]

/** The three groups that stay on carbon while the leaving group is away (the drawing's umbrella). */
const KEPT_GROUPS: Record<SubstrateId, readonly [string, string, string]> = {
  methyl: ['H', 'H', 'H'],
  primary: ['H', 'H', 'CH₃'],
  secondary: ['H', 'CH₃', 'CH₃'],
  tertiary: ['CH₃', 'CH₃', 'CH₃'],
  allylic: ['H', 'H', 'CH=CH₂'],
  benzylic: ['H', 'H', 'C₆H₅'],
}

const INTERMEDIATE_LABEL_X = 300
const INTERMEDIATE_LABEL_Y = 66

const SN1_ORDER = 'tertiary > secondary > primary > methyl'

const PROFILE_LEVELS = {
  'one-step': [0.3, 0.95, 0.12],
  'two-step': [0.3, 0.95, 0.6, 0.8, 0.12],
} as const

function profileBeadPoint(kind: keyof typeof PROFILE_LEVELS, coord: number): KinPoint {
  const levels = [...PROFILE_LEVELS[kind]]
  const epX = 60
  const epY = 10
  const epW = MECHANISM_PROFILE_SIZE.width - 60 - 12
  const epH = MECHANISM_PROFILE_SIZE.height - 10 - 44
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

function sameDegree(sub: RaceSubstrate, degree: string) {
  return sub.kind === 'alkyl' && sub.degree === degree
}

function CollisionFlaskStrip({
  rx,
  nu,
  factor,
  negligibleSn2,
  phase,
  reducedMotion,
}: {
  rx: number
  nu: number
  factor: number
  negligibleSn2: boolean
  phase: number
  reducedMotion: boolean
}) {
  const rxCount = rx * 3
  const nuCount = nu * 3
  const p = reducedMotion ? 0.35 : phase

  const rxParticles = Array.from({ length: rxCount }, (_, i) => {
    const seedX = i * 1.37 + 0.4
    const seedY = i * 2.11 + 0.9
    const freqX = 1 + (i % 3)
    const freqY = 1 + ((i + 1) % 2)
    return {
      x: 280 + 216 * SMath.sin(freqX * p * 2 * Math.PI + seedX),
      y: 75 + 24 * SMath.cos(freqY * p * 2 * Math.PI + seedY),
    }
  })

  const nuParticles = Array.from({ length: nuCount }, (_, i) => {
    const seedX = i * 1.73 + 2.1
    const seedY = i * 1.49 + 0.3
    const freqX = 1 + ((i + 1) % 3)
    const freqY = 1 + (i % 2)
    return {
      x: 280 + 216 * SMath.cos(freqX * p * 2 * Math.PI + seedX),
      y: 75 + 24 * SMath.sin(freqY * p * 2 * Math.PI + seedY),
    }
  })

  const flashCount = negligibleSn2 ? 2 : Math.min(6, factor)
  const flashes = Array.from({ length: flashCount }, (_, i) => {
    const localP = (p * (negligibleSn2 ? 1 : 1.5) + i / Math.max(1, flashCount)) % 1
    const cx = 76 + ((i * 89 + 41) % 408)
    const cy = 56 + ((i * 23 + 11) % 38)
    const r = lerp(5, 13, localP)
    const op = reducedMotion ? 0.45 : Math.max(0.12, 1 - localP)
    return { cx, cy, r, op }
  })

  return (
    <svg
      className={styles.svg}
      viewBox="0 0 560 128"
      role="img"
      aria-label={`Collision chamber with ${rx}× RX and ${nu}× Nu⁻ particles`}
    >
      <text x={14} y={20} fontSize={15} fontWeight={600} fill="var(--fg)">
        {`Collision chamber · [RX] ×${rx} · [Nu⁻] ×${nu} · ${negligibleSn2 ? 'steric block (rate ≈ 0)' : `rate ×${factor}`}`}
      </text>
      <rect
        x={14}
        y={32}
        width={532}
        height={86}
        rx={12}
        fill="var(--surface-raised)"
        stroke="var(--border-strong)"
        strokeWidth={1.6}
      />
      {flashes.map((f, i) => (
        <circle
          key={`fl-${i}`}
          cx={f.cx}
          cy={f.cy}
          r={f.r}
          fill="none"
          stroke={negligibleSn2 ? ROLE_TONE.leavingGroup : 'var(--success)'}
          strokeWidth={2.2}
          opacity={f.op}
        />
      ))}
      {rxParticles.map((pt, i) => (
        <circle
          key={`rx-${i}`}
          cx={pt.x}
          cy={pt.y}
          r={6}
          fill={ROLE_TONE.electrophilicCarbon}
          stroke="var(--surface)"
          strokeWidth={1.2}
        />
      ))}
      {nuParticles.map((pt, i) => (
        <circle
          key={`nu-${i}`}
          cx={pt.x}
          cy={pt.y}
          r={5.2}
          fill={ROLE_TONE.nucleophile}
          stroke="var(--surface)"
          strokeWidth={1.2}
        />
      ))}
    </svg>
  )
}

export function SubstitutionRace({ reducedMotion }: SimulationProps) {
  const [substrateId, setSubstrateId] = useState<SubstrateId>('tertiary')
  const [mechanism, setMechanism] = useState<Mechanism>('SN2')
  const [rxMult, setRxMult] = useState<'1' | '2' | '3'>('1')
  const [nuMult, setNuMult] = useState<'1' | '2' | '3'>('1')
  const [replayTick, setReplayTick] = useState(0)

  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)

  const play = useProgressPlay(`${substrateId}-${mechanism}-${rxMult}-${nuMult}-${replayTick}`, reducedMotion, 1.4)
  const cycle = useAmbientCycle(isActive && !reducedMotion, reducedMotion, 2.8, 0.35)

  const sub = SUBSTRATES.find((s) => s.id === substrateId) ?? SUBSTRATES[3]
  const rx = Number(rxMult)
  const nu = Number(nuMult)
  const factor = rateFactor(mechanism, rx, nu)
  const fig = fig63Entry(sub.kind, sub.degree)
  const others = KEPT_GROUPS[sub.id]
  const halogenLabel: StereoGroup = {
    label: (
      <>
        {sub.halogen}
        <Sup>δ−</Sup>
      </>
    ),
    tone: HALOGEN_TONE[sub.halogen],
    bondOrder: 0.5,
  }

  const rateText =
    mechanism === 'SN2'
      ? `${rateLaw('SN2')}. [RX] × ${rx} and [Nu⁻] × ${nu} make the rate ×${factor}.`
      : `${rateLaw('SN1')}. The nucleophile is not in the rate law, so the rate is ×${factor} whatever [Nu⁻] is.`
  // Fig. 6.3 gives ≈ 0 for a tertiary halide, so an SN2 product is not shown for it.
  const negligibleSn2 = mechanism === 'SN2' && fig !== null && fig.relativeRate === 0
  const productText = negligibleSn2
    ? 'SN2 product: negligible (Fig. 6.3 rate ≈ 0).'
    : `Product with HO⁻: ${sub.product.label}.`
  const figText = fig ? `Relative SN2 rate (Fig. 6.3): ${fig.display}.` : ''

  const liveSummary = [`${sub.label}, ${mechanism} view.`, rateText, figText, productText].filter(Boolean).join(' ')

  // Continuous reaction progress: runs once cleanly on change/replay, then continues smoothly via ambient cycle
  const animT = reducedMotion
    ? 0.5
    : play < 0.999
      ? smooth01(play)
      : cycle < 0.82
        ? smooth01(cycle / 0.82)
        : 1

  const bounce = reducedMotion ? 0 : Math.abs(SMath.sin(animT * 2 * Math.PI))
  const sn2Invert = negligibleSn2 ? 0.12 * bounce : animT
  const sn2InBond = reducedMotion ? 0.5 : clamp01(animT * 1.15)
  const sn2OutBond = reducedMotion ? 0.5 : clamp01(1 - animT * 1.15)
  const showBracketTS = negligibleSn2 ? false : reducedMotion || Math.abs(sn2Invert - 0.5) < 0.16

  const sn2Coord = negligibleSn2
    ? 0.08 + 0.16 * bounce
    : reducedMotion
      ? 0.5
      : lerp(0.06, 0.84, animT)
  const sn1Coord = reducedMotion ? 0.5 : lerp(0.06, 0.84, animT)
  const bead = profileBeadPoint(mechanism === 'SN2' ? 'one-step' : 'two-step', mechanism === 'SN2' ? sn2Coord : sn1Coord)
  const beadPulse = reducedMotion ? 0.45 : 0.5 + 0.5 * SMath.sin(cycle * 2 * Math.PI)

  const recoilX = -26 * (1 - bounce)
  const sn1TopY = lerp(74, 108, cycle)
  const sn1BotY = lerp(286, 252, cycle)

  return (
    <div ref={rootRef} className={styles.lab}>
      <div className={styles.controls}>
        <Segmented label="Substrate" options={SUBSTRATE_OPTIONS} value={substrateId} onChange={setSubstrateId} />
        <Segmented label="Mechanism view" options={MECHANISM_OPTIONS} value={mechanism} onChange={setMechanism} />
        <Segmented label="[RX] multiplier" options={MULTIPLIER_OPTIONS} value={rxMult} onChange={setRxMult} />
        <Segmented label="[Nu⁻] multiplier" options={MULTIPLIER_OPTIONS} value={nuMult} onChange={setNuMult} />
        <Button variant="secondary" onClick={() => setReplayTick((t) => t + 1)}>
          Replay reaction
        </Button>
      </div>

      <div className={styles.stage}>
        <p className={styles.caption}>
          {sub.label}, {sub.formula}, with HO⁻: {mechanism === 'SN2' ? 'one step, attack from the back' : 'two steps, through a planar carbocation'}
        </p>
        {mechanism === 'SN2' ? (
          <>
            <svg
              className={styles.svg}
              viewBox={`0 0 ${STEREO_SIZE.width} ${STEREO_SIZE.height}`}
              role="img"
              aria-label={`Transition state of the SN2 reaction of ${sub.label} with hydroxide`}
            >
              {negligibleSn2 ? (
                <>
                  <StereoCentre
                    umbrella={[{ label: others[0] }, { label: others[1] }, { label: others[2] }]}
                    leaving={{ ...halogenLabel, bondOrder: 1 }}
                    invert={sn2Invert}
                  />
                  {/* Approaching HO⁻ recoiling off the crowded tertiary umbrella */}
                  <g transform={`translate(${recoilX} 0)`}>
                    <circle cx={168} cy={170} r={11} fill={ROLE_TONE.nucleophile} />
                    <text
                      x={151}
                      y={170}
                      textAnchor="end"
                      dominantBaseline="central"
                      fontSize={17}
                      fontWeight={600}
                      fontFamily="var(--font-sans)"
                      fill={ROLE_TONE.nucleophile}
                    >
                      HO⁻
                    </text>
                  </g>
                  <path
                    d="M 218 118 Q 192 170 218 222"
                    fill="none"
                    stroke={ROLE_TONE.leavingGroup}
                    strokeWidth={2.5}
                    strokeDasharray="5 4"
                  />
                  <text x={156} y={42} textAnchor="middle" fontSize={15} fontWeight={600} fill={ROLE_TONE.leavingGroup}>
                    steric block
                  </text>
                </>
              ) : (
                <StereoCentre
                  umbrella={[{ label: others[0] }, { label: others[1] }, { label: others[2] }]}
                  incoming={{
                    label: sn2InBond > 0.85 ? 'HO' : <>HO<Sup>δ−</Sup></>,
                    tone: ROLE_TONE.nucleophile,
                    bondOrder: sn2InBond,
                  }}
                  leaving={sn2OutBond > 0.05 ? { ...halogenLabel, bondOrder: sn2OutBond } : undefined}
                  invert={sn2Invert}
                  bracketTS={showBracketTS}
                />
              )}
            </svg>
            <svg
              className={styles.svg}
              viewBox={`0 0 ${MECHANISM_PROFILE_SIZE.width} ${MECHANISM_PROFILE_SIZE.height}`}
              role="img"
              aria-label="One-step energy profile: one hump, the transition state"
            >
              <MechanismProfile kind="one-step" />
              <circle cx={bead.x} cy={bead.y} r={9 + 3 * beadPulse} fill="var(--accent)" fillOpacity={0.22} />
              <circle cx={bead.x} cy={bead.y} r={5.5} fill="var(--accent)" stroke="var(--surface)" strokeWidth={2} />
            </svg>
          </>
        ) : (
          <>
            <svg
              className={styles.svg}
              viewBox={`0 0 ${PLANAR_CATION_SIZE.width} ${PLANAR_CATION_SIZE.height}`}
              role="img"
              aria-label={`Planar carbocation from ${sub.label}, attacked from both faces`}
            >
              <PlanarCation groups={[others[0], others[1], others[2]]} attackTop attackBottom nucleophile="HO⁻" />
              {!reducedMotion && (
                <g>
                  <circle cx={280} cy={sn1TopY} r={5} fill={ROLE_TONE.nucleophile} fillOpacity={0.85} />
                  <circle cx={280} cy={sn1BotY} r={5} fill={ROLE_TONE.nucleophile} fillOpacity={0.85} />
                </g>
              )}
            </svg>
            <svg
              className={styles.svg}
              viewBox={`0 0 ${MECHANISM_PROFILE_SIZE.width} ${MECHANISM_PROFILE_SIZE.height}`}
              role="img"
              aria-label="Two-step energy profile: two humps with the carbocation in the valley"
            >
              <MechanismProfile kind="two-step" intermediateLabel={null} />
              {/* Above the valley and clear of both humps (the valley sits near x 280 in this box). */}
              <text x={INTERMEDIATE_LABEL_X} y={INTERMEDIATE_LABEL_Y} textAnchor="middle" fontSize={15} fill="var(--fg)">
                intermediate
              </text>
              <circle cx={bead.x} cy={bead.y} r={9 + 3 * beadPulse} fill="var(--accent)" fillOpacity={0.22} />
              <circle cx={bead.x} cy={bead.y} r={5.5} fill="var(--accent)" stroke="var(--surface)" strokeWidth={2} />
            </svg>
          </>
        )}

        <CollisionFlaskStrip
          rx={rx}
          nu={nu}
          factor={factor}
          negligibleSn2={negligibleSn2}
          phase={cycle}
          reducedMotion={reducedMotion}
        />
        <ul className={styles.flaskLegend} aria-label="Collision chamber key">
          <li>
            <span className={styles.swatch} style={{ background: ROLE_TONE.electrophilicCarbon }} /> RX substrate
          </li>
          <li>
            <span className={styles.swatch} style={{ background: ROLE_TONE.nucleophile }} /> Nu⁻ nucleophile
          </li>
          <li>
            <span
              className={styles.swatch}
              style={{ border: `2px solid ${negligibleSn2 ? ROLE_TONE.leavingGroup : 'var(--success)'}` }}
            />{' '}
            {negligibleSn2 ? 'blocked collision' : 'productive collision'}
          </li>
        </ul>
      </div>

      <div className={styles.readout}>
        <p className={styles.rate}>{rateText}</p>
        {mechanism === 'SN2' ? (
          <div className={styles.bars}>
            {NCERT_FIG_6_3_SN2_RELATIVE_RATE.map((row) => {
              const active = sameDegree(sub, row.degree)
              const width = Math.max((row.relativeRate / NCERT_FIG_6_3_SN2_RELATIVE_RATE[0].relativeRate) * 100, 0.5)
              return (
                <div key={row.degree} className={active ? styles.barRowActive : styles.barRow}>
                  <span className={styles.barName}>{row.unicode}</span>
                  <span className={styles.barTrack}>
                    <span className={styles.barFill} style={{ width: `${row.relativeRate === 0 ? 0 : width}%` }} />
                  </span>
                  <span className={styles.barValue}>{row.display}</span>
                </div>
              )
            })}
            {fig ? null : (
              <p className={styles.note}>
                Allylic and benzylic halides are not in Fig. 6.3, so no SN2 number is shown for them.
              </p>
            )}
          </div>
        ) : (
          <p className={styles.note}>
            The valley between the two humps is the planar carbocation. Carbocation stability: {SN1_ORDER}. Allylic and benzylic cations are resonance-stabilised (see the Scrolly), so these halides react very readily by SN1.
          </p>
        )}
        <p className={styles.product}>{productText}</p>
      </div>

      <p className={styles.srOnly} aria-live="polite">
        {liveSummary}
      </p>
    </div>
  )
}
