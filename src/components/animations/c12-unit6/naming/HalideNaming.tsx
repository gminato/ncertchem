'use client'

import { useRef, useState, type ReactNode } from 'react'
import { SkeletalFormula, drawingFrame, lonePairPoint, freeAngle, type SkeletalMark } from '@/components/organic'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  lerp,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
} from '@/components/animations/c12-unit6/scrolly-motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'
import { parseSmiles } from '@/lib/chem/molecule-parse'
import { SMath } from '@/lib/stable-math'
import type { MolGraph } from '@/lib/chem/molecule-graph'
import {
  GEM_COMMON,
  GEM_SMILES,
  LONG_BR_CARBON,
  LONG_CHAIN,
  LONG_METHYL_CARBON,
  LONG_SMILES,
  META_SMILES,
  ORTHO_SMILES,
  PARA_SMILES,
  SEC_BUTYL_BR,
  SEC_BUTYL_COMMON,
  SEC_BUTYL_SMILES,
  TABLE_ROW_COMMONS,
  VIC_COMMON,
  VIC_SMILES,
  alphabeticalPrefixes,
  chainLocants,
  isLowerSet,
  nameOf,
  tableRow,
} from './naming-steps'

export interface HalideNamingProps {
  /** 0-based Step index from the Scrolly. */
  step: number
  reducedMotion: boolean
}

type DirectionChoice = 'both' | 'left' | 'right'

const W = 580
const H = 400
const FG = 'var(--fg)'
const MUTED = 'var(--fg-muted)'
const ACCENT = 'var(--accent)'

/** Parsed once: the drawings never change. */
const SEC = parseSmiles(SEC_BUTYL_SMILES)
const LONG: MolGraph = parseSmiles(LONG_SMILES)
const ORTHO = parseSmiles(ORTHO_SMILES)
const META = parseSmiles(META_SMILES)
const PARA = parseSmiles(PARA_SMILES)
const GEM = parseSmiles(GEM_SMILES)
const VIC = parseSmiles(VIC_SMILES)

/** Locants of the Step 3 count: from the left (chain carbon 1 first) and from the right. */
const LOCANTS = chainLocants(LONG_CHAIN, [LONG_BR_CARBON, LONG_METHYL_CARBON])
const LEFT_WINS = isLowerSet(LOCANTS.left, LOCANTS.right)
/** Locant of each substituent counted from the left (the numbers the name uses). */
const BR_LOCANT = chainLocants(LONG_CHAIN, [LONG_BR_CARBON]).left[0]
const METHYL_LOCANT = chainLocants(LONG_CHAIN, [LONG_METHYL_CARBON]).left[0]

const LONG_STEP2_FRAME = drawingFrame(LONG, 80)
const LONG_STEP3_FRAME = drawingFrame(LONG, 46)

function Text({
  x,
  y,
  size = 16,
  fill = FG,
  anchor = 'middle',
  weight,
  opacity = 1,
  children,
}: {
  x: number
  y: number
  size?: number
  fill?: string
  anchor?: 'start' | 'middle' | 'end'
  weight?: number
  opacity?: number
  children: ReactNode
}) {
  return (
    <text x={x} y={y} fontSize={size} fill={fill} textAnchor={anchor} fontWeight={weight} opacity={opacity}>
      {children}
    </text>
  )
}

/** Step 1: the common name (group plus halide) and the IUPAC name (halo-substituted alkane), over one drawing. */
function StepOne({ progress, pulseWave, reducedMotion }: { progress: number; pulseWave: number; reducedMotion: boolean }) {
  const leftP = smooth01(segmentProgress(progress, 0, 0.35))
  const rightP = smooth01(segmentProgress(progress, 0.25, 0.62))
  const molP = smooth01(segmentProgress(progress, 0.1, 0.52))
  const footP = smooth01(segmentProgress(progress, 0.6, 0.95))
  const secFrame = drawingFrame(SEC, 78)
  const brPt = secFrame.points[SEC_BUTYL_BR]

  return (
    <>
      <g opacity={leftP}>
        <Text x={145} y={40} size={14} fill={MUTED}>common name</Text>
        <Text x={145} y={70} size={22} weight={600}>{SEC_BUTYL_COMMON}</Text>
      </g>
      <g opacity={rightP}>
        <Text x={435} y={40} size={14} fill={MUTED}>IUPAC name</Text>
        <Text x={435} y={70} size={22} weight={600}>{nameOf(SEC_BUTYL_SMILES)}</Text>
      </g>
      <line
        x1={290}
        x2={290}
        y1={92}
        y2={lerp(92, 300, molP)}
        stroke={MUTED}
        strokeWidth={1}
        strokeDasharray="4 6"
        opacity={molP}
      />
      <g opacity={molP} transform={`translate(0, ${reducedMotion ? 0 : lerp(8, 0, molP)})`}>
        {!reducedMotion && (
          <circle
            cx={290 + brPt.x}
            cy={212 + brPt.y}
            r={28 + 5 * pulseWave}
            fill="var(--highlight)"
            opacity={0.35 - 0.14 * pulseWave}
          />
        )}
        <SkeletalFormula graph={SEC} scale={78} x={290} y={212} highlightAtoms={[SEC_BUTYL_BR]} />
      </g>
      <Text x={290} y={362} size={16} fill={MUTED} opacity={footP}>
        The bromine sits on the second carbon of a butane chain.
      </Text>
    </>
  )
}

/** Step 2: the longest unbroken carbon chain, highlighted sequentially; the methyl stays outside it. */
function StepTwo({ progress, pulseWave, reducedMotion }: { progress: number; pulseWave: number; reducedMotion: boolean }) {
  const n = LONG_CHAIN.length
  const visibleCount = reducedMotion
    ? n
    : Math.max(0, Math.min(n, Math.floor(segmentProgress(progress, 0.08, 0.72) * n + 0.999)))
  const activeChain = LONG_CHAIN.slice(0, visibleCount)
  const textP = smooth01(segmentProgress(progress, 0.55, 0.92))
  const subP = smooth01(segmentProgress(progress, 0.68, 1))

  return (
    <>
      <SkeletalFormula
        graph={LONG}
        scale={80}
        x={290}
        y={175}
        highlightAtoms={activeChain}
        overlay={
          <>
            {LONG_CHAIN.map((atom, i) => {
              const p = smooth01(segmentProgress(progress, 0.08 + i * 0.1, 0.24 + i * 0.1))
              if (p <= 0.02) return null
              const pt = LONG_STEP2_FRAME.points[atom]
              const th = freeAngle(LONG_STEP2_FRAME.points, LONG_STEP2_FRAME.adj, atom, [])
              const c = lonePairPoint(pt, th, 0.58 * 80)
              return (
                <g key={`c-${atom}`} opacity={p}>
                  {!reducedMotion && i === visibleCount - 1 && progress < 0.95 && (
                    <circle cx={pt.x} cy={pt.y} r={30 + 4 * pulseWave} fill="none" stroke={ACCENT} strokeWidth={2} />
                  )}
                  <text
                    x={c.x}
                    y={c.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={16}
                    fontWeight={600}
                    fill={ACCENT}
                  >
                    {i + 1}
                  </text>
                </g>
              )
            })}
          </>
        }
      />
      <Text x={290} y={320} size={20} weight={600} opacity={textP}>
        Longest chain: six carbons, so the parent is hexane.
      </Text>
      <Text x={290} y={352} size={16} fill={MUTED} opacity={subP}>
        The bromine and the methyl are substituents hanging off it.
      </Text>
    </>
  )
}

/** Animated sequential locant marks over the Step 3 drawing. */
function SequentialLocants({
  chain,
  fromRight,
  progress,
  reducedMotion,
  accentWinner,
}: {
  chain: readonly number[]
  fromRight: boolean
  progress: number
  reducedMotion: boolean
  accentWinner: boolean
}) {
  const n = chain.length
  const scale = 46
  return (
    <g>
      {chain.map((atom, idx) => {
        const orderIndex = fromRight ? n - 1 - idx : idx
        const locNum = orderIndex + 1
        const p = reducedMotion ? 1 : smooth01(segmentProgress(progress, orderIndex * 0.09, orderIndex * 0.09 + 0.18))
        if (p <= 0.02) return null
        const pt = LONG_STEP3_FRAME.points[atom]
        const th = freeAngle(LONG_STEP3_FRAME.points, LONG_STEP3_FRAME.adj, atom, [])
        const c = lonePairPoint(pt, th, 0.66 * scale)
        const isSub = atom === LONG_BR_CARBON || atom === LONG_METHYL_CARBON
        const popScale = reducedMotion ? 1 : lerp(0.65, 1, p)
        return (
          <g key={`seq-${atom}`} opacity={p} transform={`translate(${c.x}, ${c.y}) scale(${popScale})`}>
            <text
              x={0}
              y={0}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={15}
              fontWeight={isSub ? 700 : 500}
              fill={isSub && accentWinner ? ACCENT : 'var(--locant)'}
            >
              {locNum}
            </text>
          </g>
        )
      })}
    </g>
  )
}

/** Step 3: number the chain from each end sequentially and compare the locant sets. */
function StepThree({
  progress,
  pulseWave,
  reducedMotion,
  direction,
}: {
  progress: number
  pulseWave: number
  reducedMotion: boolean
  direction: DirectionChoice
}) {
  const setText = (set: number[]) => `{${set.join(', ')}}`
  const compareP = smooth01(segmentProgress(progress, 0.56, 0.92))
  const footP = smooth01(segmentProgress(progress, 0.72, 1))
  const leftOpacity = direction === 'right' ? 0.35 : 1
  const rightOpacity = direction === 'left' ? 0.35 : 1
  const winPulseScale = reducedMotion ? 1 : 1 + 0.035 * pulseWave

  return (
    <>
      <g opacity={leftOpacity}>
        <Text x={150} y={40} size={18} fill={MUTED}>count from the left</Text>
        <SkeletalFormula
          graph={LONG}
          scale={46}
          x={150}
          y={150}
          highlightAtoms={[LONG_BR_CARBON, LONG_METHYL_CARBON]}
          overlay={
            <SequentialLocants
              chain={LONG_CHAIN}
              fromRight={false}
              progress={progress}
              reducedMotion={reducedMotion}
              accentWinner={LEFT_WINS}
            />
          }
        />
        <g
          opacity={compareP}
          transform={`translate(150, 280) scale(${LEFT_WINS ? winPulseScale : 1}) translate(-150, -280)`}
        >
          {LEFT_WINS && !reducedMotion && compareP > 0.8 && (
            <rect
              x={94}
              y={250}
              width={112}
              height={42}
              rx={12}
              fill="var(--accent-soft)"
              fillOpacity={0.28 + 0.16 * pulseWave}
              stroke={ACCENT}
              strokeWidth={1.5}
              strokeOpacity={0.55 + 0.25 * pulseWave}
            />
          )}
          <Text x={150} y={280} size={26} weight={700} fill={LEFT_WINS ? ACCENT : MUTED}>
            {setText(LOCANTS.left)}
          </Text>
        </g>
        <Text x={150} y={318} size={16} fill={LEFT_WINS ? ACCENT : MUTED} opacity={compareP}>
          {LEFT_WINS ? 'lower set: this one wins' : 'higher set: dropped'}
        </Text>
      </g>

      <g opacity={rightOpacity}>
        <Text x={430} y={40} size={18} fill={MUTED}>count from the right</Text>
        <SkeletalFormula
          graph={LONG}
          scale={46}
          x={430}
          y={150}
          highlightAtoms={[LONG_BR_CARBON, LONG_METHYL_CARBON]}
          overlay={
            <SequentialLocants
              chain={LONG_CHAIN}
              fromRight={true}
              progress={progress}
              reducedMotion={reducedMotion}
              accentWinner={!LEFT_WINS}
            />
          }
        />
        <g
          opacity={compareP}
          transform={`translate(430, 280) scale(${!LEFT_WINS ? winPulseScale : 1}) translate(-430, -280)`}
        >
          <Text x={430} y={280} size={26} weight={700} fill={LEFT_WINS ? MUTED : ACCENT}>
            {setText(LOCANTS.right)}
          </Text>
        </g>
        <Text x={430} y={318} size={16} fill={LEFT_WINS ? MUTED : ACCENT} opacity={compareP}>
          {LEFT_WINS ? 'higher set: dropped' : 'lower set: this one wins'}
        </Text>
      </g>

      <Text x={290} y={372} size={16} fill={MUTED} opacity={footP}>
        Compare the sets number by number; the first difference decides.
      </Text>
    </>
  )
}

/** Step 4: the assembled name, its locants on the drawing, and the alphabetical order of prefixes. */
function StepFour({ progress, reducedMotion }: { progress: number; reducedMotion: boolean }) {
  const marks: SkeletalMark[] = [
    { atom: LONG_BR_CARBON, label: String(BR_LOCANT) },
    { atom: LONG_METHYL_CARBON, label: String(METHYL_LOCANT) },
  ]
  const molP = smooth01(segmentProgress(progress, 0, 0.45))
  const alphaP = smooth01(segmentProgress(progress, 0.3, 0.72))
  const titleP = smooth01(segmentProgress(progress, 0.5, 0.9))
  const footP = smooth01(segmentProgress(progress, 0.68, 1))

  return (
    <>
      <g opacity={titleP} transform={`translate(0, ${reducedMotion ? 0 : lerp(-6, 0, titleP)})`}>
        <Text x={290} y={56} size={30} weight={700}>{nameOf(LONG_SMILES)}</Text>
      </g>
      <g opacity={molP}>
        <SkeletalFormula
          graph={LONG}
          scale={70}
          x={290}
          y={190}
          locants={progress > 0.35 ? marks : []}
          highlightAtoms={[LONG_BR_CARBON, LONG_METHYL_CARBON]}
        />
      </g>
      <Text x={290} y={330} size={18} fill={ACCENT} opacity={alphaP}>
        {alphabeticalPrefixes(['methyl', 'bromo']).join(', then ')}
      </Text>
      <Text x={290} y={362} size={16} fill={MUTED} opacity={footP}>
        Each locant goes in front of its prefix; the parent name closes the word.
      </Text>
    </>
  )
}

/** Step 5: ortho, meta and para dichlorobenzene, with their IUPAC locants. */
function StepFive({
  progress,
  reducedMotion,
  focusIsomer,
  onSelectIsomer,
}: {
  progress: number
  reducedMotion: boolean
  focusIsomer: string | null
  onSelectIsomer: (label: string) => void
}) {
  const cols: Array<{ x: number; g: MolGraph; smiles: string; label: string; tone: string }> = [
    { x: 105, g: ORTHO, smiles: ORTHO_SMILES, label: 'ortho', tone: ACCENT },
    { x: 290, g: META, smiles: META_SMILES, label: 'meta', tone: FG },
    { x: 475, g: PARA, smiles: PARA_SMILES, label: 'para', tone: FG },
  ]
  const footP = smooth01(segmentProgress(progress, 0.65, 1))

  return (
    <>
      {cols.map((c, i) => {
        const colP = smooth01(segmentProgress(progress, i * 0.14, 0.56 + i * 0.14))
        const isSelected = focusIsomer === c.label
        const dim = focusIsomer !== null && !isSelected ? 0.38 : 1
        return (
          <g
            key={c.label}
            className={motionStyles.clickable}
            opacity={colP * dim}
            transform={`translate(0, ${reducedMotion ? 0 : lerp(10, 0, colP)})`}
            role="button"
            tabIndex={0}
            aria-pressed={isSelected}
            aria-label={`Highlight ${c.label}, ${nameOf(c.smiles)}`}
            onClick={() => onSelectIsomer(c.label)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onSelectIsomer(c.label)
              }
            }}
          >
            {isSelected && (
              <rect
                x={c.x - 86}
                y={24}
                width={172}
                height={284}
                rx={12}
                fill="var(--accent-soft)"
                fillOpacity={0.22}
                stroke={ACCENT}
                strokeWidth={1.5}
              />
            )}
            <SkeletalFormula graph={c.g} scale={38} x={c.x} y={140} />
            <Text x={c.x} y={262} size={20} weight={600} fill={isSelected ? ACCENT : c.tone}>{c.label}</Text>
            <Text x={c.x} y={292} size={16}>{nameOf(c.smiles)}</Text>
          </g>
        )
      })}
      <Text x={290} y={345} size={16} fill={MUTED} opacity={footP}>One halogen needs no number on the ring.</Text>
      <Text x={290} y={372} size={16} fill={MUTED} opacity={footP}>Two halogens: 1,2 is ortho, 1,3 meta and 1,4 para.</Text>
    </>
  )
}

/** Step 6: gem and vic dihalides, then three Table 6.1 rows (common name, then the namer's IUPAC name). */
function StepSix({ progress, reducedMotion }: { progress: number; reducedMotion: boolean }) {
  const gemP = smooth01(segmentProgress(progress, 0, 0.42))
  const vicP = smooth01(segmentProgress(progress, 0.16, 0.56))
  const tableHeadP = smooth01(segmentProgress(progress, 0.36, 0.65))

  return (
    <>
      <g opacity={gemP} transform={`translate(0, ${reducedMotion ? 0 : lerp(8, 0, gemP)})`}>
        <SkeletalFormula graph={GEM} scale={52} x={145} y={100} />
        <Text x={145} y={172} size={16} fill={MUTED}>gem: both Cl on one carbon</Text>
        <Text x={145} y={200} size={20} weight={600}>{nameOf(GEM_SMILES)}</Text>
        <Text x={145} y={226} size={16}>{GEM_COMMON}</Text>
      </g>
      <g opacity={vicP} transform={`translate(0, ${reducedMotion ? 0 : lerp(8, 0, vicP)})`}>
        <SkeletalFormula graph={VIC} scale={52} x={435} y={100} />
        <Text x={435} y={172} size={16} fill={MUTED}>vic: Cl on neighbouring carbons</Text>
        <Text x={435} y={200} size={20} weight={600}>{nameOf(VIC_SMILES)}</Text>
        <Text x={435} y={226} size={16}>{VIC_COMMON}</Text>
      </g>
      <line x1={40} x2={lerp(40, 540, tableHeadP)} y1={254} y2={254} stroke={MUTED} strokeWidth={1} opacity={tableHeadP} />
      <Text x={40} y={284} size={15} fill={MUTED} anchor="start" opacity={tableHeadP}>
        Table 6.1: common name, then IUPAC
      </Text>
      {TABLE_ROW_COMMONS.map((common, i) => {
        const y = 314 + i * 30
        const rowP = smooth01(segmentProgress(progress, 0.46 + i * 0.14, 0.72 + i * 0.14))
        return (
          <g key={common} opacity={rowP} transform={`translate(${reducedMotion ? 0 : lerp(-10, 0, rowP)}, 0)`}>
            <Text x={40} y={y} size={17} anchor="start">{common}</Text>
            <Text x={262} y={y} size={17} anchor="start" fill={MUTED}>→</Text>
            <Text x={290} y={y} size={17} anchor="start" weight={600}>{nameOf(tableRow(common).smiles)}</Text>
          </g>
        )
      })}
    </>
  )
}

const STEP_LABELS: readonly string[] = [
  'Two names for one molecule: sec-butyl bromide and 2-bromobutane',
  'The longest chain of 2-bromo-4-methylhexane is hexane',
  'Locant sets counted from the left and from the right',
  'The assembled name of 2-bromo-4-methylhexane',
  'Ortho, meta and para dichlorobenzene with IUPAC locants',
  'gem and vic dichloroethanes, and three Table 6.1 rows',
]

/** One SVG per Scrolly Step with smooth reveal, sequential numbering, and interactive direction controls. */
export function HalideNaming({ step, reducedMotion }: HalideNamingProps) {
  const s = Math.min(Math.max(Math.floor(step), 0), STEP_LABELS.length - 1)
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const [replayTick, setReplayTick] = useState(0)
  const [ui, setUi] = useState<{ step: number; direction: DirectionChoice; isomer: string | null }>({
    step: s,
    direction: 'both',
    isomer: null,
  })

  const direction = ui.step === s ? ui.direction : 'both'
  const focusIsomer = ui.step === s ? ui.isomer : null

  const progress = useProgressPlay(`${s}-${replayTick}`, reducedMotion, 1.3)
  const pulsePhase = useAmbientCycle(isActive, reducedMotion, 2.5, 0.25)
  const pulseWave = reducedMotion ? 0 : SMath.sin(pulsePhase * Math.PI * 2)

  const setDirection = (dir: DirectionChoice) => {
    setUi({ step: s, direction: dir, isomer: null })
    setReplayTick((t) => t + 1)
  }

  const toggleIsomer = (label: string) => {
    setUi((prev) => ({
      step: s,
      direction: 'both',
      isomer: prev.step === s && prev.isomer === label ? null : label,
    }))
  }

  const leftSet = `{${LOCANTS.left.join(', ')}}`
  const rightSet = `{${LOCANTS.right.join(', ')}}`

  const hintText =
    s === 2
      ? direction === 'both'
        ? `Compare numbering from each end: ${leftSet} vs ${rightSet}.`
        : direction === 'left'
          ? `Left numbering gives ${leftSet} (wins at the first point of difference).`
          : `Right numbering gives ${rightSet} (higher first locant).`
      : s === 4
        ? focusIsomer
          ? `Showing ${focusIsomer}-dichlorobenzene.`
          : 'Click ortho, meta or para to spotlight its locants.'
        : STEP_LABELS[s]

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        role="img"
        aria-label={STEP_LABELS[s]}
        className={motionStyles.scrollySvg}
      >
        {s === 0 && <StepOne progress={progress} pulseWave={pulseWave} reducedMotion={reducedMotion} />}
        {s === 1 && <StepTwo progress={progress} pulseWave={pulseWave} reducedMotion={reducedMotion} />}
        {s === 2 && (
          <StepThree
            progress={progress}
            pulseWave={pulseWave}
            reducedMotion={reducedMotion}
            direction={direction}
          />
        )}
        {s === 3 && <StepFour progress={progress} reducedMotion={reducedMotion} />}
        {s === 4 && (
          <StepFive
            progress={progress}
            reducedMotion={reducedMotion}
            focusIsomer={focusIsomer}
            onSelectIsomer={toggleIsomer}
          />
        )}
        {s === 5 && <StepSix progress={progress} reducedMotion={reducedMotion} />}
      </svg>

      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>{hintText}</p>
        <div className={motionStyles.scrollyBtnGroup}>
          {s === 2 && (
            <>
              <button
                type="button"
                className={motionStyles.scrollyBtn}
                aria-pressed={direction === 'both'}
                onClick={() => setDirection('both')}
              >
                Both
              </button>
              <button
                type="button"
                className={motionStyles.scrollyBtn}
                aria-pressed={direction === 'left'}
                onClick={() => setDirection('left')}
              >
                Left {leftSet}
              </button>
              <button
                type="button"
                className={motionStyles.scrollyBtn}
                aria-pressed={direction === 'right'}
                onClick={() => setDirection('right')}
              >
                Right {rightSet}
              </button>
            </>
          )}
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            onClick={() => setReplayTick((t) => t + 1)}
          >
            Replay
          </button>
        </div>
      </div>
    </div>
  )
}
