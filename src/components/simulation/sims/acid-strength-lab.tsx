'use client'

import { useRef, useState } from 'react'
import { Button, Segmented } from '@/components/controls'
import { Sub } from '@/components/animations/c12-unit1/ChemSvg'
import {
  lerp,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
  useTween,
} from '@/components/animations/c12-unit6/motion'
import { SimulationControls } from '@/components/simulation/Simulation'
import type { SimulationProps } from '@/components/simulation/registry'
import { useIsActive } from '@/components/simulation/useIsActive'
import { SUBSTITUENT_ACIDITY_ORDER } from '@/lib/chem/ncert-c12-unit8-data'
import {
  PKA_AXIS,
  RULER_ACIDS,
  STRIP,
  TUBE_SAMPLES,
  fizzes,
  formatPka,
  pkaRow,
  rulerX,
  stripRank,
  substituentFormula,
  tubeEquation,
  type RulerAcid,
  type SubGroup,
  type SubPosition,
  type TubeSample,
} from '@/lib/chem/acid-strength-lab'
import { SMath } from '@/lib/stable-math'
import styles from './acid-strength-lab.module.css'

const L = 50
const RW = 460
const AX = 170
const X = (v: number) => rulerX(v, L, RW)
const FONT = 'var(--font-sans)'

/** NCERT's band cut-offs (pKa 1, 5, 15), as in pkaBand in the data lib. */
const BANDS = [
  { name: 'strong', from: PKA_AXIS.min, to: 1, centre: -3.5, opacity: 0.22 },
  { name: 'moderately strong', from: 1, to: 5, centre: 3, opacity: 0.15 },
  { name: 'weak', from: 5, to: 15, centre: 10, opacity: 0.09 },
  { name: 'extremely weak', from: 15, to: PKA_AXIS.max, centre: 16.5, opacity: 0.04 },
] as const
const TICKS = [-8, -4, 0, 4, 8, 12, 16]
const tick = (v: number) => (v < 0 ? `−${Math.abs(v)}` : String(v))

const TUBE_PATH = 'M 205 40 L 215 40 L 215 190 Q 215 226 250 226 L 310 226 Q 345 226 345 190 L 345 40 L 355 40'
const LIQUID_PATH = 'M 217 150 L 217 190 Q 217 224 250 224 L 310 224 Q 343 224 343 190 L 343 150 Z'
const BUBBLES: readonly [number, number][] = [
  [240, 190], [262, 202], [300, 186], [322, 200], [250, 164], [290, 172], [318, 160], [272, 212], [306, 210],
]

const STRIP_TOP = 56
const STRIP_STEP = 18

function RulerDrawing({ acid, reducedMotion }: { acid: RulerAcid; reducedMotion: boolean }) {
  const chosen = pkaRow(acid)
  const hcl = pkaRow('Hydrochloric acid')
  const phenol = pkaRow('Phenol')
  const ethanol = pkaRow('Ethanol')
  const tweened = useTween({ markerX: X(chosen.pKa) }, reducedMotion, 0.55, 'power2.out')
  const mx = tweened.markerX

  return (
    <svg viewBox="0 0 560 270" role="img" aria-label={`pKₐ ruler: ${acid} at ${formatPka(chosen.pKa)}`} className={styles.drawing} data-testid="acid-ruler">
      <text x={L} y={30} fontSize={16} fontFamily={FONT} fill="var(--fg-muted)">
        NCERT pK<Sub>a</Sub> values, lower = stronger
      </text>
      {BANDS.map((b) => (
        <rect key={b.name} x={X(b.from)} y={AX - 14} width={X(b.to) - X(b.from)} height={28} fill="var(--accent)" fillOpacity={b.opacity} />
      ))}
      <line x1={X(PKA_AXIS.min)} x2={X(PKA_AXIS.max)} y1={AX} y2={AX} stroke="var(--fg-muted)" strokeWidth={1.5} />
      {TICKS.map((v) => (
        <g key={v}>
          <line x1={X(v)} x2={X(v)} y1={AX + 14} y2={AX + 20} stroke="var(--fg-muted)" strokeWidth={1.5} />
          <text x={X(v)} y={AX + 44} textAnchor="middle" fontSize={16} fontFamily={FONT} fill="var(--fg-muted)">
            {tick(v)}
          </text>
        </g>
      ))}
      {BANDS.map((b) => (
        <text key={`${b.name}-label`} x={X(b.centre)} y={AX + 80} textAnchor="middle" fontSize={16} fontFamily={FONT} fill="var(--fg)">
          {b.name}
        </text>
      ))}
      <circle cx={X(hcl.pKa)} cy={AX} r={6} fill="var(--fg-muted)" />
      <text x={L} y={AX - 34} fontSize={16} fontFamily={FONT} fill="var(--fg-muted)">{`HCl ${formatPka(hcl.pKa)}`}</text>
      <circle cx={X(phenol.pKa)} cy={AX} r={6} fill="var(--fg-muted)" />
      <text x={X(phenol.pKa)} y={AX - 34} textAnchor="middle" fontSize={16} fontFamily={FONT} fill="var(--fg-muted)">{`Phenol ${formatPka(phenol.pKa)}`}</text>
      <circle cx={X(ethanol.pKa)} cy={AX} r={6} fill="var(--fg-muted)" />
      <text x={X(ethanol.pKa)} y={AX - 66} textAnchor="middle" fontSize={16} fontFamily={FONT} fill="var(--fg-muted)">{`Ethanol ${formatPka(ethanol.pKa, ethanol.approx)}`}</text>
      <line x1={mx} x2={mx} y1={72} y2={AX - 12} stroke="var(--accent)" strokeWidth={1.5} strokeDasharray="4 4" />
      <text x={mx} y={62} textAnchor="middle" fontSize={18} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
        {`${acid}: pKₐ ${formatPka(chosen.pKa)}`}
      </text>
      <circle cx={mx} cy={AX} r={9} fill="var(--accent)" />
    </svg>
  )
}

function SubstituentDrawing({
  group,
  position,
  cycle,
  reducedMotion,
}: {
  group: SubGroup
  position: SubPosition
  cycle: number
  reducedMotion: boolean
}) {
  const formula = substituentFormula(group, position)
  const rank = stripRank(formula)
  const targetY = rank !== null ? STRIP_TOP + (rank - 1) * STRIP_STEP - 13 : -40
  const tweened = useTween({ barY: targetY }, reducedMotion, 0.45, 'power2.out')
  const strengthIdx = SUBSTITUENT_ACIDITY_ORDER.indexOf(group)
  const arrowDotX = lerp(310, 148, cycle)

  return (
    <svg viewBox="0 0 560 364" role="img" aria-label={`NCERT series, strongest first, with ${formula ?? 'no entry'} marked`} className={styles.drawing} data-testid="acid-series">
      <text x={24} y={30} fontSize={16} fontFamily={FONT} fill="var(--fg-muted)">Strongest first (1 = strongest)</text>
      {rank !== null && (
        <rect x={24} y={tweened.barY} width={512} height={18} rx={4} fill="var(--accent-soft)" />
      )}
      {STRIP.map((e, i) => {
        const y = STRIP_TOP + i * STRIP_STEP
        const isChosen = i + 1 === rank
        return (
          <g key={e.formula}>
            <text x={70} y={y} textAnchor="end" fontSize={16} fontFamily={FONT} fill="var(--fg-muted)">{i + 1}</text>
            <text x={96} y={y} fontSize={16} fontFamily={FONT} fontWeight={isChosen ? 600 : 400} fill={isChosen ? 'var(--fg)' : 'var(--fg-muted)'}>
              {e.formula}
            </text>
            {isChosen && (
              <text x={520} y={y} textAnchor="end" fontSize={16} fontFamily={FONT} fontWeight={600} fill="var(--accent)">your case</text>
            )}
            {e.formula === 'CH₃COOH' && (
              <text x={520} y={y} textAnchor="end" fontSize={16} fontFamily={FONT} fill="var(--fg-muted)">reference</text>
            )}
          </g>
        )
      })}

      {/* Animated -I inductive pull chain below the strip */}
      <rect x={24} y={288} width={512} height={66} rx={10} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.2} />
      <text x={118} y={334} textAnchor="middle" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--delta-minus)">
        {group}
      </text>
      <text x={236} y={334} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
        {position === 'alpha' ? '— CH₂ —' : '— CH₂–CH₂ —'}
      </text>
      <text x={356} y={334} textAnchor="middle" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        COOH
      </text>
      <line x1={320} y1={308} x2={150} y2={308} stroke="var(--delta-minus)" strokeWidth={2.2} strokeLinecap="round" />
      <polygon points="138,308 152,302 152,314" fill="var(--delta-minus)" />
      {!reducedMotion && <circle cx={arrowDotX} cy={308} r={3.8} fill="var(--accent)" />}
      <text x={516} y={316} textAnchor="end" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--delta-minus)">
        {`−I pull (${position === 'alpha' ? 'strong, α' : 'weaker, β'})`}
      </text>
      <text x={516} y={338} textAnchor="end" fontSize={14} fontFamily={FONT} fill="var(--fg-muted)">
        {`Rank ${strengthIdx + 1}/${SUBSTITUENT_ACIDITY_ORDER.length} in −I series`}
      </text>
    </svg>
  )
}

function TubeDrawing({
  sample,
  cycle,
  reducedMotion,
}: {
  sample: TubeSample
  cycle: number
  reducedMotion: boolean
}) {
  const label = TUBE_SAMPLES.find((s) => s.id === sample)?.label ?? ''
  const eq = tubeEquation(sample)
  const fizz = fizzes(sample)

  return (
    <svg viewBox="0 0 560 270" role="img" aria-label={`${label} with NaHCO₃: ${fizz ? 'fizz' : 'no fizz'}`} className={styles.drawing} data-testid="acid-tube">
      <text x={280} y={26} textAnchor="middle" fontSize={18} fontWeight={600} fontFamily={FONT} fill="var(--fg)">{`${label} + NaHCO₃`}</text>
      <path d={TUBE_PATH} fill="none" stroke="var(--border)" strokeWidth={3} />
      <path d={LIQUID_PATH} fill="var(--liquid)" stroke="var(--liquid-edge)" strokeWidth={1.5} />
      {fizz &&
        BUBBLES.map(([x, baseY], idx) => {
          const offset = reducedMotion ? 0 : ((cycle + idx * 0.13) % 1) * 62
          const y = reducedMotion ? baseY : 216 - ((216 - baseY + offset) % 64)
          const r = reducedMotion ? 4.5 : 3.8 + 1.2 * SMath.sin((cycle + idx * 0.2) * Math.PI * 2)
          return (
            <circle
              key={`${x}-${baseY}`}
              cx={x}
              cy={y}
              r={r}
              fill="var(--bubble-fill)"
              stroke="var(--fg-muted)"
              strokeWidth={1}
            />
          )
        })}
      {fizz && !reducedMotion && (
        <g>
          {[0, 1, 2].map((i) => {
            const p = (cycle + i * 0.33) % 1
            const gy = lerp(142, 68, p)
            const gx = 262 + i * 20 + SMath.sin(p * Math.PI * 2) * 5
            return (
              <circle
                key={`gas-${i}`}
                cx={gx}
                cy={gy}
                r={3.5}
                fill="var(--bubble-fill)"
                stroke="var(--accent)"
                strokeWidth={1.2}
                opacity={1 - p * 0.7}
              />
            )
          })}
        </g>
      )}
      <text x={380} y={120} fontSize={18} fontWeight={600} fontFamily={FONT} fill={fizz ? 'var(--fg)' : 'var(--fg-muted)'}>
        {fizz ? 'CO₂ gas: yes' : 'No fizz'}
      </text>
      <text x={380} y={146} fontSize={16} fontFamily={FONT} fill="var(--fg-muted)">{fizz ? 'the test for COOH' : 'no CO₂ from phenol'}</text>
      <text x={280} y={252} textAnchor="middle" fontSize={16} fontFamily={FONT} fill="var(--fg)">
        {eq ?? 'Phenol gives no CO₂ with NaHCO₃'}
      </text>
    </svg>
  )
}

function ResonanceDimerDrawing({
  cycle,
  play,
  reducedMotion,
  selectedCard,
  onSelectCard,
}: {
  cycle: number
  play: number
  reducedMotion: boolean
  selectedCard: 'carboxylate' | 'phenoxide' | 'dimer' | null
  onSelectCard: (c: 'carboxylate' | 'phenoxide' | 'dimer') => void
}) {
  const osc = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)
  const pulseBoost = reducedMotion ? 0 : SMath.sin(play * Math.PI) * 3.5
  const phenSites: readonly [number, number][] = [
    [280, 76],
    [308, 122],
    [280, 170],
    [252, 122],
  ]
  const activePhenIdx = reducedMotion ? 0 : Math.floor(cycle * 4) % 4
  const activePhen = phenSites[activePhenIdx]

  const hexPts = Array.from({ length: 6 }, (_, k) => {
    const a = ((-90 + k * 60) * Math.PI) / 180
    return { x: 280 + 32 * SMath.cos(a), y: 138 + 32 * SMath.sin(a) }
  })

  return (
    <svg
      viewBox="0 0 560 250"
      role="img"
      aria-label="Symmetric carboxylate charge oscillation compared with phenoxide resonance and cyclic dimer"
      className={styles.drawing}
      data-testid="acid-resonance"
    >
      {/* Card 1: Symmetric carboxylate */}
      <rect
        x={14}
        y={14}
        width={172}
        height={222}
        rx={10}
        fill="var(--surface)"
        stroke={selectedCard === 'carboxylate' ? 'var(--accent)' : 'var(--border)'}
        strokeWidth={selectedCard === 'carboxylate' ? 2.2 : 1.2}
        className={styles.clickable}
        role="button"
        tabIndex={0}
        aria-label="Focus symmetric carboxylate resonance"
        onClick={() => onSelectCard('carboxylate')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onSelectCard('carboxylate')
          }
        }}
      />
      <text x={100} y={36} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
        RCOO⁻ (2 equal O)
      </text>
      <circle
        cx={134}
        cy={90}
        r={14 + 4 * osc + pulseBoost}
        fill="var(--delta-minus)"
        fillOpacity={0.14 + 0.16 * osc}
        stroke="var(--delta-minus)"
        strokeWidth={1.4}
      />
      <circle
        cx={134}
        cy={162}
        r={14 + 4 * (1 - osc) + pulseBoost}
        fill="var(--delta-minus)"
        fillOpacity={0.14 + 0.16 * (1 - osc)}
        stroke="var(--delta-minus)"
        strokeWidth={1.4}
      />
      <text x={44} y={126} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
        R
      </text>
      <line x1={56} y1={126} x2={78} y2={126} stroke="var(--fg)" strokeWidth={2.2} />
      <text x={90} y={126} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
        C
      </text>
      <line x1={100} y1={118} x2={122} y2={100} stroke="var(--fg)" strokeWidth={2.2} />
      <line x1={104} y1={122} x2={126} y2={104} stroke="var(--accent)" strokeWidth={1.8} strokeDasharray="3 3" />
      <line x1={100} y1={134} x2={122} y2={152} stroke="var(--fg)" strokeWidth={2.2} />
      <line x1={104} y1={130} x2={126} y2={148} stroke="var(--accent)" strokeWidth={1.8} strokeDasharray="3 3" />
      <text x={134} y={90} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--delta-minus)">
        O
      </text>
      <text x={134} y={162} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--delta-minus)">
        O
      </text>
      <text x={100} y={214} textAnchor="middle" fontSize={14} fontFamily={FONT} fill="var(--success)">
        50% / 50% on O
      </text>

      {/* Card 2: Unstabilised phenoxide */}
      <rect
        x={194}
        y={14}
        width={172}
        height={222}
        rx={10}
        fill="var(--surface)"
        stroke={selectedCard === 'phenoxide' ? 'var(--accent)' : 'var(--border)'}
        strokeWidth={selectedCard === 'phenoxide' ? 2.2 : 1.2}
        className={styles.clickable}
        role="button"
        tabIndex={0}
        aria-label="Focus phenoxide ring delocalisation"
        onClick={() => onSelectCard('phenoxide')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onSelectCard('phenoxide')
          }
        }}
      />
      <text x={280} y={36} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
        C₆H₅O⁻ (ring C⁻)
      </text>
      <circle
        cx={activePhen[0]}
        cy={activePhen[1]}
        r={11 + pulseBoost * 0.7}
        fill="var(--ox)"
        fillOpacity={0.22}
        stroke="var(--ox)"
        strokeWidth={1.5}
      />
      <polygon
        points={hexPts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}
        fill="none"
        stroke="var(--fg)"
        strokeWidth={2}
      />
      <circle cx={280} cy={138} r={19} fill="none" stroke="var(--fg-muted)" strokeWidth={1.5} strokeDasharray="4 3" />
      <line x1={280} y1={106} x2={280} y2={88} stroke="var(--fg)" strokeWidth={2} />
      <text x={280} y={76} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
        O⁻
      </text>
      <text x={280} y={214} textAnchor="middle" fontSize={14} fontFamily={FONT} fill="var(--ox)">
        O⁻ + ortho/para C⁻
      </text>

      {/* Card 3: Vapour-phase cyclic dimer */}
      <rect
        x={374}
        y={14}
        width={172}
        height={222}
        rx={10}
        fill="var(--surface)"
        stroke={selectedCard === 'dimer' ? 'var(--accent)' : 'var(--border)'}
        strokeWidth={selectedCard === 'dimer' ? 2.2 : 1.2}
        className={styles.clickable}
        role="button"
        tabIndex={0}
        aria-label="Focus cyclic hydrogen-bonded dimer"
        onClick={() => onSelectCard('dimer')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onSelectCard('dimer')
          }
        }}
      />
      <text x={460} y={36} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
        Vapour-phase dimer
      </text>
      <text x={404} y={132} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
        RC
      </text>
      <line x1={408} y1={118} x2={414} y2={104} stroke="var(--fg)" strokeWidth={2} />
      <line x1={414} y1={120} x2={420} y2={106} stroke="var(--fg)" strokeWidth={2} />
      <text x={420} y={92} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
        O
      </text>
      <line x1={414} y1={144} x2={428} y2={160} stroke="var(--fg)" strokeWidth={2} />
      <text x={436} y={170} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
        OH
      </text>

      <text x={516} y={132} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
        CR
      </text>
      <line x1={506} y1={118} x2={492} y2={102} stroke="var(--fg)" strokeWidth={2} />
      <text x={484} y={92} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
        HO
      </text>
      <line x1={506} y1={144} x2={500} y2={158} stroke="var(--fg)" strokeWidth={2} />
      <line x1={512} y1={146} x2={506} y2={160} stroke="var(--fg)" strokeWidth={2} />
      <text x={500} y={170} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
        O
      </text>

      <line
        x1={434}
        y1={92}
        x2={466}
        y2={92}
        stroke="var(--accent)"
        strokeWidth={2}
        strokeDasharray="4 4"
        strokeDashoffset={reducedMotion ? 0 : -cycle * 24}
      />
      <line
        x1={454}
        y1={170}
        x2={486}
        y2={170}
        stroke="var(--accent)"
        strokeWidth={2}
        strokeDasharray="4 4"
        strokeDashoffset={reducedMotion ? 0 : cycle * 24}
      />
      <text x={460} y={214} textAnchor="middle" fontSize={14} fontFamily={FONT} fill="var(--accent)">
        2 cyclic H-bonds
      </text>
    </svg>
  )
}

export function AcidStrengthLab({ reducedMotion }: SimulationProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)

  const [acid, setAcid] = useState<RulerAcid>('Acetic acid')
  const [group, setGroup] = useState<SubGroup>('Cl')
  const [position, setPosition] = useState<SubPosition>('alpha')
  const [sample, setSample] = useState<TubeSample>('acetic')
  const [pulseTick, setPulseTick] = useState(0)
  const [selectedCard, setSelectedCard] = useState<'carboxylate' | 'phenoxide' | 'dimer' | null>(null)

  const cycle = useAmbientCycle(isActive && !reducedMotion, reducedMotion, 2.8, 0.35)
  const play = useProgressPlay(`pulse-${pulseTick}`, reducedMotion, 0.9)

  const chosen = pkaRow(acid)
  const phenol = pkaRow('Phenol')
  const ethanol = pkaRow('Ethanol')
  const formula = substituentFormula(group, position)
  const rank = stripRank(formula)
  const sampleLabel = TUBE_SAMPLES.find((s) => s.id === sample)?.label ?? ''

  const rulerText = `${acid} has pKₐ ${formatPka(chosen.pKa)}, a ${chosen.band} acid. It is ${chosen.pKa < phenol.pKa ? 'stronger' : 'weaker'} than phenol (pKₐ ${formatPka(phenol.pKa)}) and ${chosen.pKa < ethanol.pKa ? 'stronger' : 'weaker'} than ethanol (pKₐ ${formatPka(ethanol.pKa, ethanol.approx)}).`
  const where = position === 'alpha' ? 'on the carbon next to COOH (α)' : 'one carbon further from COOH (β)'
  const subText = formula
    ? `${group} ${where}: ${formula} is number ${rank} of the ${STRIP.length} entries shown, strongest first.`
    : `NCERT's series lists no acid for ${group} ${where}, so no rank is shown.`
  const tubeText = fizzes(sample)
    ? `${sampleLabel} gives CO₂ with NaHCO₃: a fizz, the test for COOH.`
    : `${sampleLabel} gives no fizz with NaHCO₃: phenol does not give CO₂ in this test.`

  return (
    <div ref={rootRef} className={styles.root} data-testid="acid-strength-lab">
      <section className={styles.panel} aria-label="Acid on the pKₐ ruler">
        <h3 className={styles.heading}>1. An acid on the pKₐ ruler</h3>
        <RulerDrawing acid={acid} reducedMotion={reducedMotion} />
      </section>
      <section className={styles.panel} aria-label="Substituent on the acid">
        <h3 className={styles.heading}>2. A group on the acetic acid chain</h3>
        <SubstituentDrawing group={group} position={position} cycle={cycle} reducedMotion={reducedMotion} />
      </section>
      <section className={styles.panel} aria-label="Test tube with sodium hydrogencarbonate">
        <h3 className={styles.heading}>3. Test tube with NaHCO₃</h3>
        <TubeDrawing sample={sample} cycle={cycle} reducedMotion={reducedMotion} />
      </section>
      <section className={styles.panel} aria-label="Conjugate base resonance and vapour-phase dimer">
        <h3 className={styles.heading}>4. Carboxylate symmetry, phenoxide &amp; vapour dimer</h3>
        <ResonanceDimerDrawing
          cycle={cycle}
          play={play}
          reducedMotion={reducedMotion}
          selectedCard={selectedCard}
          onSelectCard={(card) => setSelectedCard((prev) => (prev === card ? null : card))}
        />
      </section>
      <p className={styles.summary} aria-live="polite">{`${rulerText} ${subText} ${tubeText}`}</p>
      <SimulationControls>
        <div className={styles.controls}>
          <Segmented
            label="Acid on the ruler"
            options={RULER_ACIDS.map((a) => ({ value: a, label: a }))}
            value={acid}
            onChange={setAcid}
          />
          <div className={styles.group} role="group" aria-label="Group on the chain">
            {SUBSTITUENT_ACIDITY_ORDER.map((g) => (
              <Button
                key={g}
                type="button"
                variant={g === group ? 'primary' : 'secondary'}
                aria-pressed={g === group}
                onClick={() => setGroup(g)}
              >
                {g}
              </Button>
            ))}
          </div>
          <Segmented
            label="Place of the group"
            options={[
              { value: 'alpha', label: 'α, next to COOH' },
              { value: 'beta', label: 'β, one further' },
            ]}
            value={position}
            onChange={setPosition}
          />
          <Segmented
            label="Sample in the test tube"
            options={TUBE_SAMPLES.map((s) => ({ value: s.id, label: s.label }))}
            value={sample}
            onChange={setSample}
          />
          <Button type="button" variant="primary" onClick={() => setPulseTick((n) => n + 1)}>
            Pulse resonance
          </Button>
        </div>
      </SimulationControls>
    </div>
  )
}
