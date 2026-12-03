'use client'

import { useRef, useState, type ReactNode } from 'react'
import {
  lerp,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
  useTween,
} from '@/components/animations/c12-unit6/scrolly-motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'
import { useIsActive } from '@/components/simulation/useIsActive'
import { SkeletalFormula } from '@/components/organic'
import { ROLE_TONE } from '@/components/vocab/organic6'
import { parseSmiles } from '@/lib/chem/molecule-parse'
import { SMath } from '@/lib/stable-math'
import { SMILES } from './acid-derivatives-steps'

export interface AcidDerivativesScrollyProps {
  /** 0-based Step index from Scrolly. */
  step: number
  reducedMotion: boolean
}

/** One viewBox for every Step. Skeletal drawings use SCALE 46: labels 0.36 × 46 ≈ 16.6 units. */
const W = 580
const H = 384
const SCALE = 46
const FONT = 'var(--font-sans)'
const INK = 'var(--fg)'
const MUTED = 'var(--fg-muted)'
const ACCENT = 'var(--accent)'
const DELTA = ROLE_TONE.electrophilicCarbon

function T({
  x,
  y,
  children,
  size = 16,
  fill = INK,
  weight,
  anchor = 'middle',
  opacity = 1,
}: {
  x: number
  y: number
  children: ReactNode
  size?: number
  fill?: string
  weight?: number
  anchor?: 'start' | 'middle' | 'end'
  opacity?: number
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontSize={size}
      fontWeight={weight}
      fill={fill}
      fontFamily={FONT}
      opacity={opacity}
    >
      {children}
    </text>
  )
}

function Mol({ smiles, x, y, opacity = 1 }: { smiles: string; x: number; y: number; opacity?: number }) {
  return (
    <g opacity={opacity}>
      <SkeletalFormula graph={parseSmiles(smiles)} scale={SCALE} x={x} y={y} />
    </g>
  )
}

/** Straight reaction arrow with a filled head and optional animated progress dot. */
function Arrow({
  x1,
  x2,
  y,
  progress = 1,
  reducedMotion,
}: {
  x1: number
  x2: number
  y: number
  progress?: number
  reducedMotion: boolean
}) {
  const h = 9
  const p = smooth01(progress)
  const tipX = lerp(x1 + 10, x2, p)
  return (
    <g stroke={INK} fill={INK} strokeWidth={2}>
      <line x1={x1} y1={y} x2={Math.max(x1, tipX - h)} y2={y} />
      <polygon points={`${tipX},${y} ${tipX - h * 1.4},${y - h * 0.7} ${tipX - h * 1.4},${y + h * 0.7}`} stroke="none" />
      {!reducedMotion && p > 0.05 && p < 0.98 && <circle cx={tipX - h * 0.4} cy={y} r={3.5} fill={ACCENT} stroke="none" />}
    </g>
  )
}

function GasStream({
  cx,
  baseY,
  topY,
  label,
  cycle,
  reducedMotion,
  tone = ACCENT,
}: {
  cx: number
  baseY: number
  topY: number
  label: string
  cycle: number
  reducedMotion: boolean
  tone?: string
}) {
  return (
    <g>
      {!reducedMotion &&
        [0, 1, 2].map((i) => {
          const p = (cycle + i * 0.33) % 1
          const by = lerp(baseY, topY, p)
          const bx = cx + (i - 1) * 14 + SMath.sin(p * Math.PI * 2) * 4
          return (
            <circle
              key={`g-${i}`}
              cx={bx}
              cy={by}
              r={3.2}
              fill="var(--bubble-fill)"
              stroke={tone}
              strokeWidth={1.3}
              opacity={0.9 - p * 0.65}
            />
          )
        })}
      <T x={cx} y={(baseY + topY) / 2 - 4} size={14} weight={600} fill={tone}>
        {label}
      </T>
    </g>
  )
}

function Caption({ lines }: { lines: readonly string[] }) {
  return (
    <g>
      {lines.map((line, i) => (
        <T key={line} x={W / 2} y={338 + i * 24} size={16} fill={i === 0 ? INK : MUTED}>
          {line}
        </T>
      ))}
    </g>
  )
}

function Step1({ play, cycle, reducedMotion }: { play: number; cycle: number; reducedMotion: boolean }) {
  const arrowP = reducedMotion ? 1 : segmentProgress(play, 0.05, 0.55)
  const prodOp = reducedMotion ? 1 : lerp(0.2, 1, smooth01(segmentProgress(play, 0.35, 0.9)))
  const cleaveOp = reducedMotion ? 0.35 : 0.35 + 0.5 * SMath.sin(cycle * Math.PI * 2)

  return (
    <g>
      <T x={150} y={170} size={22}>2 CH₃COOH</T>
      <line x1={180} y1={146} x2={180} y2={184} stroke="var(--rev)" strokeWidth={2} strokeDasharray="3 3" opacity={cleaveOp} />
      <Arrow x1={220} x2={330} y={170} progress={arrowP} reducedMotion={reducedMotion} />
      <T x={275} y={150} size={15}>H₂SO₄ or P₂O₅, Δ</T>
      <Mol smiles={SMILES.anhydride} x={445} y={170} opacity={prodOp} />
      <T x={445} y={250} size={18} opacity={prodOp}>+ H₂O</T>
      {!reducedMotion && prodOp > 0.7 && (
        <GasStream cx={520} baseY={256} topY={210} label="−H₂O ↑" cycle={cycle} reducedMotion={reducedMotion} tone="var(--heat)" />
      )}
      <Caption lines={['The C–OH bond of one acid breaks', 'Water is the second product']} />
    </g>
  )
}

function Step2({ play, cycle, reducedMotion }: { play: number; cycle: number; reducedMotion: boolean }) {
  const arrowP = reducedMotion ? 1 : segmentProgress(play, 0.05, 0.55)
  const prodOp = reducedMotion ? 1 : lerp(0.2, 1, smooth01(segmentProgress(play, 0.35, 0.9)))
  const catPulse = reducedMotion ? 0 : 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)

  return (
    <g>
      <T x={140} y={160} size={20}>CH₃COOH + CH₃OH</T>
      <Arrow x1={250} x2={330} y={160} progress={arrowP} reducedMotion={reducedMotion} />
      <rect
        x={236}
        y={114}
        width={108}
        height={28}
        rx={8}
        fill="var(--accent-soft)"
        fillOpacity={0.35 + 0.35 * catPulse}
        stroke={ACCENT}
        strokeWidth={1.2}
      />
      <T x={290} y={133} size={15} weight={600} fill={ACCENT}>conc. H₂SO₄</T>
      <Mol smiles={SMILES.methylEthanoate} x={445} y={160} opacity={prodOp} />
      <T x={445} y={240} size={18} opacity={prodOp}>+ H₂O</T>
      <Caption lines={['The acid is a catalyst: it starts the reaction', 'and is recovered at the end']} />
    </g>
  )
}

/** x of the down-arrows between stage rows: 20 units left of the formulas (which start at x 96), so no arrow crosses a formula. */
const STAGE_ARROW_X = 76

const STAGES: readonly { y: number; text: ReactNode; label: string }[] = [
  {
    y: 84,
    text: (
      <>
        CH₃<tspan fill={DELTA}>C</tspan>(=OH⁺)OH
      </>
    ),
    label: '1  H⁺ on the C=O oxygen',
  },
  {
    y: 138,
    text: (
      <>
        CH₃<tspan fill={DELTA}>C</tspan>(OH)₂OCH₃
      </>
    ),
    label: '2  CH₃OH adds to C',
  },
  {
    y: 192,
    text: (
      <>
        CH₃<tspan fill={DELTA}>C</tspan>(OH)(OH₂⁺)OCH₃
      </>
    ),
    label: '3  H⁺ shifts: –OH → –OH₂⁺',
  },
  {
    y: 246,
    text: (
      <>
        CH₃<tspan fill={DELTA}>C</tspan>(OH)=O⁺CH₃
      </>
    ),
    label: '4  water leaves',
  },
  {
    y: 300,
    text: 'CH₃COOCH₃ + H⁺',
    label: '5  H⁺ lost: ester',
  },
]

function Step3({
  play,
  reducedMotion,
  activeStage,
  onSelectStage,
}: {
  play: number
  reducedMotion: boolean
  activeStage: number | null
  onSelectStage: (idx: number) => void
}) {
  const focusIdx = activeStage ?? 0
  const tweened = useTween({ boxY: STAGES[focusIdx].y - 21 }, reducedMotion, 0.35, 'power2.out')

  return (
    <g>
      {activeStage !== null && (
        <rect x={88} y={tweened.boxY} width={468} height={34} rx={8} fill="var(--accent-soft)" stroke={ACCENT} strokeWidth={1.3} />
      )}
      {STAGES.map((s, i) => {
        const rowOp = reducedMotion ? 1 : lerp(0.22, 1, smooth01(segmentProgress(play, i * 0.14, i * 0.14 + 0.38)))
        const isSel = activeStage === i
        return (
          <g
            key={s.label}
            opacity={activeStage !== null && !isSel ? 0.55 : rowOp}
            className={motionStyles.clickable}
            role="button"
            tabIndex={0}
            aria-label={`Highlight stage ${s.label}`}
            onClick={() => onSelectStage(i)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onSelectStage(i)
              }
            }}
          >
            <T x={96} y={s.y} size={19} anchor="start" fill={isSel ? ACCENT : INK} weight={isSel ? 600 : 400}>
              {s.text}
            </T>
            <T x={330} y={s.y} size={15} anchor="start" fill={isSel ? INK : MUTED}>
              {s.label}
            </T>
            {i < STAGES.length - 1 ? (
              <g stroke={MUTED} fill={MUTED} strokeWidth={2}>
                <line x1={STAGE_ARROW_X} y1={s.y + 14} x2={STAGE_ARROW_X} y2={STAGES[i + 1].y - 17} />
                <polygon
                  points={`${STAGE_ARROW_X},${STAGES[i + 1].y - 8} ${STAGE_ARROW_X - 4.5},${STAGES[i + 1].y - 17} ${STAGE_ARROW_X + 4.5},${STAGES[i + 1].y - 17}`}
                  stroke="none"
                />
              </g>
            ) : null}
          </g>
        )
      })}
      <Caption lines={['Protonation makes the carbonyl C more positive']} />
    </g>
  )
}

type HalideReagent = 'socl2' | 'pcl5' | 'pcl3'

function Step4({
  play,
  cycle,
  reducedMotion,
  activeReagent,
  onSelectReagent,
}: {
  play: number
  cycle: number
  reducedMotion: boolean
  activeReagent: HalideReagent
  onSelectReagent: (r: HalideReagent) => void
}) {
  const arrowP = reducedMotion ? 1 : segmentProgress(play, 0.05, 0.55)
  const prodOp = reducedMotion ? 1 : lerp(0.25, 1, smooth01(segmentProgress(play, 0.35, 0.88)))
  const rows: readonly { id: HalideReagent; y: number; text: string }[] = [
    { id: 'pcl5', y: 224, text: 'PCl₅: also POCl₃ + HCl' },
    { id: 'pcl3', y: 250, text: 'PCl₃: also H₃PO₃, stays in the mixture' },
    { id: 'socl2', y: 276, text: 'SOCl₂: also SO₂ + HCl, both gases' },
  ]

  return (
    <g>
      <T x={120} y={160} size={19}>CH₃CH₂CH₂COOH</T>
      <Arrow x1={216} x2={330} y={160} progress={arrowP} reducedMotion={reducedMotion} />
      <T x={268} y={128} size={15}>PCl₅, PCl₃</T>
      <T x={268} y={146} size={15}>or SOCl₂</T>
      <Mol smiles={SMILES.butanoylChloride} x={445} y={160} opacity={prodOp} />

      {activeReagent === 'socl2' && (
        <GasStream cx={268} baseY={104} topY={62} label="SO₂ ↑ + HCl ↑" cycle={cycle} reducedMotion={reducedMotion} tone={ACCENT} />
      )}
      {activeReagent === 'pcl5' && (
        <GasStream cx={268} baseY={104} topY={62} label="HCl ↑ + POCl₃" cycle={cycle} reducedMotion={reducedMotion} tone="var(--ox)" />
      )}
      {activeReagent === 'pcl3' && (
        <T x={268} y={84} size={14} weight={600} fill="var(--ox)">H₃PO₃ stays in flask</T>
      )}

      {rows.map((r) => {
        const isSel = r.id === activeReagent
        return (
          <g
            key={r.id}
            className={motionStyles.clickable}
            role="button"
            tabIndex={0}
            aria-label={`Select reagent ${r.text}`}
            onClick={() => onSelectReagent(r.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onSelectReagent(r.id)
              }
            }}
          >
            {isSel && <rect x={16} y={r.y - 16} width={356} height={24} rx={6} fill="var(--accent-soft)" />}
            <T x={24} y={r.y} size={16} anchor="start" weight={isSel ? 600 : 400} fill={isSel ? ACCENT : INK}>
              {r.text}
            </T>
          </g>
        )
      })}
      <Caption lines={['The –OH of the acid is replaced by –Cl']} />
    </g>
  )
}

function Step5({
  play,
  cycle,
  reducedMotion,
  showPhthalimide,
}: {
  play: number
  cycle: number
  reducedMotion: boolean
  showPhthalimide: boolean
}) {
  const step1P = reducedMotion ? 1 : segmentProgress(play, 0.05, 0.45)
  const step2P = reducedMotion ? 1 : segmentProgress(play, 0.45, 0.95)

  if (showPhthalimide) {
    const ringPts = (cx: number, cy: number, r: number) =>
      Array.from({ length: 6 }, (_, k) => {
        const a = ((-90 + k * 60) * Math.PI) / 180
        return { x: cx + r * SMath.cos(a), y: cy + r * SMath.sin(a) }
      })
    const leftRing = ringPts(108, 178, 36)
    const rightRing = ringPts(394, 178, 36)

    return (
      <g>
        <polygon points={leftRing.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')} fill="none" stroke={INK} strokeWidth={2.2} />
        <circle cx={108} cy={178} r={21} fill="none" stroke={MUTED} strokeWidth={1.6} />
        <line x1={leftRing[1].x} y1={leftRing[1].y} x2={166} y2={146} stroke={INK} strokeWidth={2} />
        <line x1={leftRing[2].x} y1={leftRing[2].y} x2={166} y2={210} stroke={INK} strokeWidth={2} />
        <T x={172} y={144} size={15} anchor="start" weight={600}>COOH</T>
        <T x={172} y={214} size={15} anchor="start" weight={600}>COOH</T>
        <T x={118} y={258} size={15} fill={MUTED}>Phthalic acid + 2 NH₃</T>

        <Arrow x1={238} x2={316} y={178} progress={step1P} reducedMotion={reducedMotion} />
        <T x={277} y={158} size={14} weight={600} fill="var(--heat)">Δ, −2 H₂O</T>
        <T x={277} y={200} size={14} fill={MUTED}>−NH₃ ↑</T>
        {!reducedMotion && step2P > 0.4 && (
          <GasStream cx={277} baseY={132} topY={82} label="−H₂O ↑" cycle={cycle} reducedMotion={reducedMotion} tone="var(--heat)" />
        )}

        <g opacity={smooth01(step2P)}>
          <polygon points={rightRing.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')} fill="none" stroke={INK} strokeWidth={2.2} />
          <circle cx={394} cy={178} r={21} fill="none" stroke={MUTED} strokeWidth={1.6} />
          {/* 5-membered cyclic imide ring fused at rightRing[1] and rightRing[2] */}
          <polyline
            points={`${rightRing[1].x.toFixed(1)},${rightRing[1].y.toFixed(1)} 466,148 492,178 466,208 ${rightRing[2].x.toFixed(1)},${rightRing[2].y.toFixed(1)}`}
            fill="none"
            stroke={ACCENT}
            strokeWidth={2.4}
          />
          <T x={466} y={128} size={14} weight={600}>=O</T>
          <T x={508} y={178} size={15} weight={700} fill="var(--atom-n)">NH</T>
          <T x={466} y={230} size={14} weight={600}>=O</T>
          <T x={428} y={266} size={15} weight={600} fill={ACCENT}>Phthalimide (cyclised)</T>
        </g>

        <Caption lines={['Strong heating drives off water and ammonia', 'Phthalic acid cyclises to phthalimide']} />
      </g>
    )
  }

  return (
    <g>
      <T x={150} y={150} size={19}>CH₃CH₂COOH + NH₃</T>
      <Arrow x1={262} x2={322} y={150} progress={step1P} reducedMotion={reducedMotion} />
      <T x={470} y={150} size={18} opacity={smooth01(step1P)}>CH₃CH₂COO⁻ NH₄⁺</T>
      <g stroke="var(--heat)" fill="var(--heat)" strokeWidth={2} opacity={smooth01(step2P)}>
        <line x1={470} y1={168} x2={470} y2={204} />
        <polygon points="470,207 465.5,197.5 474.5,197.5" stroke="none" />
      </g>
      <T x={482} y={200} size={15} anchor="start" fill="var(--heat)" weight={600}>heat, Δ</T>
      <Mol smiles={SMILES.propanamide} x={400} y={262} opacity={smooth01(step2P)} />
      <T x={505} y={266} size={18} opacity={smooth01(step2P)}>+ H₂O</T>
      {!reducedMotion && step2P > 0.6 && (
        <GasStream cx={536} baseY={246} topY={204} label="−H₂O ↑" cycle={cycle} reducedMotion={reducedMotion} tone="var(--heat)" />
      )}
      <Caption lines={['The salt forms first; the amide needs heating', 'The amide N comes from the ammonia']} />
    </g>
  )
}

function Step6({
  play,
  cycle,
  reducedMotion,
  showKolbe,
}: {
  play: number
  cycle: number
  reducedMotion: boolean
  showKolbe: boolean
}) {
  const arrow1P = reducedMotion ? 1 : segmentProgress(play, 0.05, 0.5)
  const prod1Op = reducedMotion ? 1 : lerp(0.25, 1, smooth01(segmentProgress(play, 0.35, 0.85)))
  const arrow2P = reducedMotion ? 1 : segmentProgress(play, 0.25, 0.72)
  const prod2Op = reducedMotion ? 1 : lerp(0.25, 1, smooth01(segmentProgress(play, 0.52, 0.96)))

  return (
    <g>
      <Mol smiles={SMILES.pentanoicAcid} x={135} y={120} />
      <Arrow x1={252} x2={328} y={120} progress={arrow1P} reducedMotion={reducedMotion} />
      <Mol smiles={SMILES.pentanol} x={445} y={120} opacity={prod1Op} />
      <T x={290} y={182} size={15}>LiAlH₄ or B₂H₆, then H₃O⁺</T>
      <T x={290} y={204} size={15} fill={MUTED}>NaBH₄: no reaction</T>

      {showKolbe ? (
        <g>
          <T x={130} y={274} size={17}>2 RCOO⁻ Na⁺ + 2 H₂O</T>
          <Arrow x1={234} x2={320} y={270} progress={arrow2P} reducedMotion={reducedMotion} />
          <T x={277} y={300} size={14} weight={600} fill={ACCENT}>Electrolysis (Kolbe)</T>
          <T x={445} y={274} size={17} weight={600} opacity={prod2Op}>R–R + 2 CO₂ ↑ + H₂ ↑</T>
          {!reducedMotion && prod2Op > 0.6 && (
            <GasStream cx={456} baseY={252} topY={210} label="CO₂ ↑" cycle={cycle} reducedMotion={reducedMotion} tone={ACCENT} />
          )}
          <Caption lines={['Kolbe electrolysis couples two R groups with CO₂ gas loss']} />
        </g>
      ) : (
        <g>
          <T x={130} y={274} size={17}>CH₃(CH₂)₄COONa</T>
          <Arrow x1={228} x2={310} y={270} progress={arrow2P} reducedMotion={reducedMotion} />
          <T x={270} y={300} size={14}>NaOH : CaO (3 : 1), Δ</T>
          <Mol smiles={SMILES.pentane} x={445} y={270} opacity={prod2Op} />
          {!reducedMotion && prod2Op > 0.6 && (
            <GasStream cx={270} baseY={252} topY={216} label="−CO₂ / Na₂CO₃" cycle={cycle} reducedMotion={reducedMotion} tone="var(--ox)" />
          )}
          <Caption lines={['C₆ salt → C₅ hydrocarbon: one carbon fewer']} />
        </g>
      )}
    </g>
  )
}

const TITLES: Readonly<Record<number, string>> = {
  1: 'Two acids lose water: an anhydride',
  2: 'Esterification with an acid catalyst',
  3: 'The mechanism, stage by stage',
  4: 'The OH swapped for Cl',
  5: 'Ammonia: salt, then amide on heating',
  6: 'The COOH carbon: reduction and decarboxylation',
}

export function AcidDerivativesScrolly({ step, reducedMotion }: AcidDerivativesScrollyProps) {
  const index = Math.min(Math.max(Math.round(step), 0), 5)
  const number = index + 1
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)

  const [replay, setReplay] = useState<{ step: number; tick: number }>({ step: -1, tick: 0 })
  const [stageState, setStageState] = useState<{ step: number; stage: number | null }>({ step: -1, stage: null })
  const [halideState, setHalideState] = useState<{ step: number; reagent: HalideReagent }>({ step: -1, reagent: 'socl2' })
  const [phthalimideState, setPhthalimideState] = useState<{ step: number; on: boolean }>({ step: -1, on: false })
  const [kolbeState, setKolbeState] = useState<{ step: number; on: boolean }>({ step: -1, on: false })

  const activeStage = stageState.step === index ? stageState.stage : null
  const activeHalide = halideState.step === index ? halideState.reagent : 'socl2'
  const showPhthalimide = phthalimideState.step === index ? phthalimideState.on : false
  const showKolbe = kolbeState.step === index ? kolbeState.on : false

  const playTick = replay.step === index ? replay.tick : 0
  const play = useProgressPlay(`${index}-${playTick}-${activeHalide}-${showPhthalimide}-${showKolbe}`, reducedMotion, 1.1)
  const cycle = useAmbientCycle(isActive && !reducedMotion, reducedMotion, 2.8, 0.35)

  const handleRun = () => {
    setReplay((prev) => ({ step: index, tick: prev.step === index ? prev.tick + 1 : 1 }))
  }

  const hint =
    index === 2
      ? 'Click any stage 1–5 to highlight that step in the mechanism.'
      : index === 3
        ? 'Click SOCl₂, PCl₅, or PCl₃ to compare by-products and gas streams.'
        : index === 4
          ? 'Switch to phthalimide cyclisation or run the heating step.'
          : index === 5
            ? 'Compare soda-lime decarboxylation with Kolbe CO₂ electrolysis.'
            : 'Click Run reaction to replay the bond cleavage and product formation.'

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Acid derivatives, Step ${number} of 6: ${TITLES[number] ?? ''}`}
        data-step={step}
        className={motionStyles.scrollySvg}
      >
        <T x={W / 2} y={34} size={18} weight={600}>
          {TITLES[number] ?? ''}
        </T>
        {number === 1 && <Step1 play={play} cycle={cycle} reducedMotion={reducedMotion} />}
        {number === 2 && <Step2 play={play} cycle={cycle} reducedMotion={reducedMotion} />}
        {number === 3 && (
          <Step3
            play={play}
            reducedMotion={reducedMotion}
            activeStage={activeStage}
            onSelectStage={(s) => setStageState({ step: index, stage: activeStage === s ? null : s })}
          />
        )}
        {number === 4 && (
          <Step4
            play={play}
            cycle={cycle}
            reducedMotion={reducedMotion}
            activeReagent={activeHalide}
            onSelectReagent={(r) => setHalideState({ step: index, reagent: r })}
          />
        )}
        {number === 5 && <Step5 play={play} cycle={cycle} reducedMotion={reducedMotion} showPhthalimide={showPhthalimide} />}
        {number === 6 && <Step6 play={play} cycle={cycle} reducedMotion={reducedMotion} showKolbe={showKolbe} />}
      </svg>

      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>{hint}</p>
        <div className={motionStyles.scrollyBtnGroup}>
          {number === 5 && (
            <button
              type="button"
              className={motionStyles.scrollyBtn}
              aria-pressed={showPhthalimide}
              onClick={() => setPhthalimideState({ step: index, on: !showPhthalimide })}
            >
              Phthalimide (−H₂O)
            </button>
          )}
          {number === 6 && (
            <button
              type="button"
              className={motionStyles.scrollyBtn}
              aria-pressed={showKolbe}
              onClick={() => setKolbeState({ step: index, on: !showKolbe })}
            >
              Kolbe CO₂ ↑
            </button>
          )}
          <button type="button" className={motionStyles.scrollyBtn} onClick={handleRun}>
            Run reaction
          </button>
        </div>
      </div>
    </div>
  )
}
