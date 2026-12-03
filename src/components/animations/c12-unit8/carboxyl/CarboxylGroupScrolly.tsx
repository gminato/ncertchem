'use client'

import { useRef, useState } from 'react'
import {
  CurvedArrow,
  lonePairPoint,
  SkeletalFormula,
  skeletalFrame,
} from '@/components/organic'
import {
  lerp,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
} from '@/components/animations/c12-unit6/scrolly-motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'
import { useIsActive } from '@/components/simulation/useIsActive'
import { parseSmiles } from '@/lib/chem/molecule-parse'
import {
  ACETIC_ACID,
  ACID_ANHYDRIDE,
  ACYL_CHLORIDE,
  AMIDE,
  BENZOIC_ACID,
  commonNameOf,
  ESTER,
  HEPTANEDIOIC_ACID,
  iupacOf,
  METHYLPENTANOIC_ACID,
  PHTHALIC_ACID,
  RESONANCE_NEUTRAL,
  RESONANCE_ZWITTERION,
  SOURCE_NOTES,
} from './carboxyl-steps'
import { SMath } from '@/lib/stable-math'

// One viewBox for every Step, so the panel keeps its size as the reader scrolls.
const W = 560
const H = 420
const FG = 'var(--fg)'
const MUTED = 'var(--fg-muted)'
const DIM = 'var(--fg-subtle)'
const ACCENT = 'var(--accent)'
const E_ARROW = 'var(--e-arrow)'
const STEP_COUNT = 6

interface Pt {
  x: number
  y: number
}

const mid = (a: Pt, b: Pt): Pt => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })

const S1 = 56
const S2 = 70
const S4 = 50
const S5 = 40
const S6 = 44

const GRAPH_ACETIC = parseSmiles(ACETIC_ACID)
const FRAME_STEP1 = skeletalFrame(GRAPH_ACETIC, S1)
const GRAPH_RES_A = parseSmiles(RESONANCE_NEUTRAL)
const FRAME_RES_A = skeletalFrame(GRAPH_RES_A, S2)
const GRAPH_METHYLPENT = parseSmiles(METHYLPENTANOIC_ACID)
const FRAME_STEP4 = skeletalFrame(GRAPH_METHYLPENT, S4)

/** A drawn molecule at a centre (cx, cy), with the same frame used for its arrows and arcs. */
function Mol({
  smiles,
  cx,
  cy,
  scale,
  highlightAtoms,
  locants,
  partialCharges,
  innerCircles,
  showLonePairs = true,
}: {
  smiles: string
  cx: number
  cy: number
  scale: number
  highlightAtoms?: readonly number[]
  locants?: readonly { atom: number; label: string }[]
  partialCharges?: readonly { atom: number; label: string }[]
  innerCircles?: boolean
  showLonePairs?: boolean
}) {
  const graph = parseSmiles(smiles)
  return (
    <SkeletalFormula
      graph={graph}
      x={cx}
      y={cy}
      scale={scale}
      showLonePairs={showLonePairs}
      highlightAtoms={highlightAtoms}
      locants={locants}
      partialCharges={partialCharges}
      innerCircles={innerCircles}
    />
  )
}

/** Short arc between two bonds at atom `c`, with its angle label on the bisector. Frame coordinates. */
function bondArc(c: Pt, a: Pt, b: Pt, r: number): { d: string; label: Pt } {
  const ta = SMath.atan2(a.y - c.y, a.x - c.x)
  const tb = SMath.atan2(b.y - c.y, b.x - c.x)
  let delta = tb - ta
  while (delta > Math.PI) delta -= 2 * Math.PI
  while (delta <= -Math.PI) delta += 2 * Math.PI
  const sweep = delta > 0 ? 1 : 0
  const p1 = { x: c.x + r * SMath.cos(ta), y: c.y + r * SMath.sin(ta) }
  const p2 = { x: c.x + r * SMath.cos(tb), y: c.y + r * SMath.sin(tb) }
  const tm = ta + delta / 2
  const label = { x: c.x + (r + 24) * SMath.cos(tm), y: c.y + (r + 24) * SMath.sin(tm) }
  return { d: `M ${p1.x} ${p1.y} A ${r} ${r} 0 0 ${sweep} ${p2.x} ${p2.y}`, label }
}

interface StepViewProps {
  progress: number
  cycle: number
  reducedMotion: boolean
  activeFocus: string | null
  onToggleFocus: (key: string) => void
}

/** Step 1: acetic acid with its carboxyl group in full, the three bonds at about 120 degrees. */
function Step1({ progress, cycle, reducedMotion }: StepViewProps) {
  const P = FRAME_STEP1.points
  const arc = bondArc(P[1], P[2], P[3], 30)
  const cx = 280
  const cy = 200
  const arcP = smooth01(segmentProgress(progress, 0.12, 0.72))
  const pulse = reducedMotion ? 0 : (SMath.sin(cycle * Math.PI * 2) + 1) / 2

  return (
    <g>
      <circle
        cx={cx + P[1].x}
        cy={cy + P[1].y}
        r={18 + pulse * 4}
        fill="var(--accent-soft)"
        stroke={ACCENT}
        strokeWidth={1.6}
        opacity={0.4 + pulse * 0.35}
      />
      <Mol
        smiles={ACETIC_ACID}
        cx={cx}
        cy={cy}
        scale={S1}
        highlightAtoms={[1]}
        partialCharges={[
          { atom: 1, label: 'δ+' },
          { atom: 3, label: 'δ−' },
        ]}
      />
      <g transform={`translate(${cx} ${cy})`}>
        <path
          d={arc.d}
          fill="none"
          stroke={ACCENT}
          strokeWidth={2.2}
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={1 - arcP}
        />
        <text
          x={arc.label.x}
          y={arc.label.y}
          fontSize={18}
          fontWeight={600}
          fontFamily="var(--font-sans)"
          fill={FG}
          textAnchor="middle"
          dominantBaseline="middle"
          opacity={smooth01(segmentProgress(arcP, 0.35, 1))}
        >
          120°
        </text>
      </g>
      <text
        x={280}
        y={372}
        fontSize={18}
        fontFamily="var(--font-sans)"
        fill={MUTED}
        textAnchor="middle"
      >
        CH₃COOH: carboxyl carbon with C=O, –OH and CH₃
      </text>
    </g>
  )
}

/** Step 2: -COOH lone-pair resonance reducing carbonyl δ⁺ electrophilicity. */
function Step2({ progress, cycle, reducedMotion, activeFocus, onToggleFocus }: StepViewProps) {
  const P = FRAME_RES_A.points
  const ax = 140
  const ay = 200
  const bx = 420
  const lone = lonePairPoint(P[2], Math.PI / 2, 28)

  const arrow1P = smooth01(segmentProgress(progress, 0.08, 0.52))
  const arrow2P = smooth01(segmentProgress(progress, 0.28, 0.78))
  const rightP = smooth01(segmentProgress(progress, 0.35, 0.88))
  const pulse = reducedMotion ? 0.5 : (SMath.sin(cycle * Math.PI * 2) + 1) / 2

  // Electrophilicity δ+ shrinks/softens as lone-pair donation progresses
  const electrophileReduction = reducedMotion ? 1 : smooth01(segmentProgress(progress, 0.25, 0.88))
  const deltaR = lerp(22, 13, electrophileReduction) + pulse * 1.8
  const leftOp = activeFocus === 'zwitterion' ? 0.38 : 1
  const rightOp = activeFocus === 'neutral' ? 0.38 : lerp(0.18, 1, rightP)

  return (
    <g>
      <text
        x={W / 2}
        y={40}
        fontSize={16}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill={E_ARROW}
        textAnchor="middle"
      >
        –OH lone-pair resonance reduces carbonyl δ⁺
      </text>

      <g
        opacity={leftOp}
        className={motionStyles.clickable}
        onClick={() => onToggleFocus('neutral')}
        role="button"
        tabIndex={0}
        aria-label="Focus neutral resonance contributor"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onToggleFocus('neutral')
          }
        }}
      >
        <circle
          cx={ax + P[1].x}
          cy={ay + P[1].y}
          r={deltaR}
          fill="var(--caution-soft)"
          stroke="var(--delta-plus)"
          strokeWidth={1.6}
          opacity={lerp(0.85, 0.35, electrophileReduction)}
        />
        <g transform={`translate(${ax} ${ay})`}>
          <CurvedArrow from={lone} to={mid(P[1], P[2])} gap={6} bend={-0.7} progress={arrow1P} />
          <CurvedArrow
            from={mid(P[1], P[3])}
            to={lonePairPoint(P[3], -Math.PI / 4, 18)}
            gap={4}
            bend={0.5}
            progress={arrow2P}
          />
        </g>
        <Mol
          smiles={RESONANCE_NEUTRAL}
          cx={ax}
          cy={ay}
          scale={S2}
          highlightAtoms={[1]}
          partialCharges={[{ atom: 1, label: 'δ+' }]}
        />
        <text x={ax} y={346} fontSize={18} fontFamily="var(--font-sans)" fill={FG} textAnchor="middle">
          neutral form
        </text>
      </g>

      <g opacity={0.45 + pulse * 0.55}>
        <line x1={232} y1={ay} x2={328} y2={ay} stroke={MUTED} strokeWidth={2} />
        <polygon points={`226,${ay} 240,${ay - 7} 240,${ay + 7}`} fill={MUTED} />
        <polygon points={`334,${ay} 320,${ay - 7} 320,${ay + 7}`} fill={MUTED} />
        <text x={280} y={ay - 16} fontSize={16} fontFamily="var(--font-sans)" fill={MUTED} textAnchor="middle">
          resonance
        </text>
      </g>

      <g
        opacity={rightOp}
        className={motionStyles.clickable}
        onClick={() => onToggleFocus('zwitterion')}
        role="button"
        tabIndex={0}
        aria-label="Focus charge-separated resonance contributor"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onToggleFocus('zwitterion')
          }
        }}
      >
        <Mol smiles={RESONANCE_ZWITTERION} cx={bx} cy={ay} scale={S2} highlightAtoms={[2, 3]} />
        <text x={bx} y={346} fontSize={18} fontFamily="var(--font-sans)" fill={FG} textAnchor="middle">
          charge-separated form
        </text>
      </g>

      <text x={W / 2} y={392} fontSize={15} fontFamily="var(--font-sans)" fill={MUTED} textAnchor="middle">
        Carbonyl carbon is less electrophilic than in aldehydes or ketones
      </text>
    </g>
  )
}

/** Step 3: three acids, their sources and the Latin words behind their common names. */
const CONDENSED = ['HCOOH', 'CH₃COOH', 'CH₃CH₂CH₂COOH'] as const

function Step3({ progress, activeFocus, onToggleFocus }: StepViewProps) {
  return (
    <g>
      {SOURCE_NOTES.map((note, i) => {
        const y = 105 + i * 105
        const rowP = smooth01(segmentProgress(progress, i * 0.16, i * 0.16 + 0.45))
        const selected = activeFocus === note.smiles
        const op = activeFocus && !selected ? 0.4 : lerp(0.15, 1, rowP)
        return (
          <g
            key={note.smiles}
            opacity={op}
            transform={`translate(0, ${lerp(8, 0, rowP)})`}
            className={motionStyles.clickable}
            onClick={() => onToggleFocus(note.smiles)}
            role="button"
            tabIndex={0}
            aria-label={`Highlight ${commonNameOf(note.smiles) ?? note.latin}`}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onToggleFocus(note.smiles)
              }
            }}
          >
            {i > 0 ? <line x1={40} x2={520} y1={y - 52} y2={y - 52} stroke={DIM} strokeWidth={1} /> : null}
            <rect
              x={36}
              y={y - 40}
              width={488}
              height={84}
              rx={10}
              fill={selected ? 'var(--accent-soft)' : 'transparent'}
              stroke={selected ? ACCENT : 'transparent'}
              strokeWidth={1.5}
            />
            <text x={58} y={y + 8} fontSize={25} fontWeight={600} fontFamily="var(--font-sans)" fill={FG}>
              {CONDENSED[i]}
            </text>
            <text x={294} y={y - 4} fontSize={20} fontWeight={600} fontFamily="var(--font-sans)" fill={FG}>
              {commonNameOf(note.smiles) ?? ''}
            </text>
            <text x={294} y={y + 24} fontSize={16} fontFamily="var(--font-sans)" fill={MUTED}>
              from {note.source} (Latin {note.latin})
            </text>
          </g>
        )
      })}
    </g>
  )
}

/** Step 4: 3-methylpentanoic acid with sequential 1..N locant numbering from the carboxyl carbon. */
function Step4({ progress, cycle, reducedMotion }: StepViewProps) {
  const locants = [
    { atom: 5, label: '1' },
    { atom: 4, label: '2' },
    { atom: 2, label: '3' },
    { atom: 1, label: '4' },
    { atom: 0, label: '5' },
  ] as const

  const cx = 280
  const cy = 170
  const pulse = reducedMotion ? 0 : (SMath.sin(cycle * Math.PI * 2) + 1) / 2

  const revealedLocants = reducedMotion
    ? locants
    : locants.filter((_, i) => segmentProgress(progress, 0.08 + i * 0.14, 0.24 + i * 0.14) > 0.25)

  // Highlight numbered carbons sequentially (C1 first, up to all 5)
  const highlighted = revealedLocants.map((l) => l.atom)
  const activeIdx = Math.max(0, revealedLocants.length - 1)
  const activePt = FRAME_STEP4.points[locants[activeIdx].atom]
  const fullName = iupacOf(METHYLPENTANOIC_ACID)
  const oicSplit = fullName.indexOf('oic acid')
  const suffixOp = smooth01(segmentProgress(progress, 0.65, 1))

  return (
    <g>
      <text x={280} y={40} fontSize={16} fontWeight={600} fontFamily="var(--font-sans)" fill={ACCENT} textAnchor="middle">
        Number longest chain 1 → {locants.length} from –COOH
      </text>

      <circle
        cx={cx + activePt.x}
        cy={cy + activePt.y}
        r={14 + pulse * 4}
        fill="var(--accent-soft)"
        stroke={ACCENT}
        strokeWidth={2}
        opacity={0.75}
      />

      <Mol
        smiles={METHYLPENTANOIC_ACID}
        cx={cx}
        cy={cy}
        scale={S4}
        locants={revealedLocants}
        highlightAtoms={highlighted.length > 0 ? highlighted : [5]}
      />

      <text x={280} y={336} fontSize={22} fontWeight={600} fontFamily="var(--font-sans)" fill={FG} textAnchor="middle">
        {oicSplit > 0 ? (
          <>
            <tspan>{fullName.slice(0, oicSplit)}</tspan>
            <tspan fill={suffixOp > 0.4 ? ACCENT : FG}>{fullName.slice(oicSplit)}</tspan>
          </>
        ) : (
          fullName
        )}
      </text>
      <text x={280} y={370} fontSize={16} fontFamily="var(--font-sans)" fill={MUTED} textAnchor="middle">
        the carboxyl carbon is always carbon 1
      </text>
    </g>
  )
}

/** Step 5: a dicarboxylic acid, a ring acid and the ring diacid, each with its name. */
function Step5({ progress, reducedMotion, activeFocus, onToggleFocus }: StepViewProps) {
  const p1 = smooth01(segmentProgress(progress, 0.06, 0.45))
  const p2 = smooth01(segmentProgress(progress, 0.25, 0.68))
  const p3 = smooth01(segmentProgress(progress, 0.44, 0.9))

  const phthalicLocants = [
    { atom: 3, label: '1' },
    { atom: 8, label: '2' },
  ].filter((_, i) => reducedMotion || segmentProgress(progress, 0.55 + i * 0.16, 0.72 + i * 0.16) > 0.3)

  return (
    <g>
      <g
        opacity={activeFocus && activeFocus !== 'diacid' ? 0.38 : lerp(0.15, 1, p1)}
        className={motionStyles.clickable}
        onClick={() => onToggleFocus('diacid')}
      >
        <Mol smiles={HEPTANEDIOIC_ACID} cx={280} cy={70} scale={S5} />
        <text x={280} y={150} fontSize={18} fontWeight={600} fontFamily="var(--font-sans)" fill={FG} textAnchor="middle">
          {iupacOf(HEPTANEDIOIC_ACID)}
        </text>
      </g>

      <g
        opacity={activeFocus && activeFocus !== 'benzoic' ? 0.38 : lerp(0.15, 1, p2)}
        className={motionStyles.clickable}
        onClick={() => onToggleFocus('benzoic')}
      >
        <Mol smiles={BENZOIC_ACID} cx={150} cy={262} scale={S5} innerCircles />
        <text x={150} y={370} fontSize={18} fontWeight={600} fontFamily="var(--font-sans)" fill={FG} textAnchor="middle">
          {iupacOf(BENZOIC_ACID)}
        </text>
      </g>

      <g
        opacity={activeFocus && activeFocus !== 'phthalic' ? 0.38 : lerp(0.15, 1, p3)}
        className={motionStyles.clickable}
        onClick={() => onToggleFocus('phthalic')}
      >
        <Mol
          smiles={PHTHALIC_ACID}
          cx={410}
          cy={262}
          scale={S5}
          innerCircles
          locants={phthalicLocants}
        />
        <text x={410} y={370} fontSize={16} fontWeight={600} fontFamily="var(--font-sans)" fill={FG} textAnchor="middle">
          {iupacOf(PHTHALIC_ACID)}
        </text>
        <text x={410} y={394} fontSize={16} fontFamily="var(--font-sans)" fill={MUTED} textAnchor="middle">
          phthalic acid
        </text>
      </g>
    </g>
  )
}

/** Step 6: the four derivatives, each with its CH₃CO– group highlighted. */
function Step6({ progress, activeFocus, onToggleFocus }: StepViewProps) {
  const cells: { smiles: string; cx: number; cy: number; acyl: readonly number[]; label: string }[] = [
    { smiles: ACYL_CHLORIDE, cx: 140, cy: 96, acyl: [0, 1, 2], label: 'acyl chloride' },
    { smiles: ACID_ANHYDRIDE, cx: 420, cy: 96, acyl: [0, 1, 2], label: 'acid anhydride' },
    { smiles: ESTER, cx: 140, cy: 300, acyl: [3, 4, 5], label: 'ester (R = ethyl)' },
    { smiles: AMIDE, cx: 420, cy: 300, acyl: [0, 1, 3], label: 'amide' },
  ]
  return (
    <g>
      {cells.map((c, i) => {
        const cellP = smooth01(segmentProgress(progress, i * 0.14, i * 0.14 + 0.5))
        const selected = activeFocus === c.smiles
        const op = activeFocus && !selected ? 0.4 : lerp(0.15, 1, cellP)
        return (
          <g
            key={c.smiles}
            opacity={op}
            transform={`translate(0, ${lerp(8, 0, cellP)})`}
            className={motionStyles.clickable}
            onClick={() => onToggleFocus(c.smiles)}
            role="button"
            tabIndex={0}
            aria-label={`Highlight ${c.label}`}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onToggleFocus(c.smiles)
              }
            }}
          >
            <rect
              x={c.cx - 118}
              y={c.cy - 76}
              width={236}
              height={178}
              rx={12}
              fill={selected ? 'var(--accent-soft)' : 'var(--surface-raised)'}
              stroke={selected ? ACCENT : 'var(--border)'}
              strokeWidth={selected ? 2 : 1}
            />
            <Mol smiles={c.smiles} cx={c.cx} cy={c.cy} scale={S6} highlightAtoms={c.acyl} />
            <text x={c.cx} y={c.cy + 80} fontSize={18} fontWeight={600} fontFamily="var(--font-sans)" fill={FG} textAnchor="middle">
              {c.label}
            </text>
          </g>
        )
      })}
    </g>
  )
}

const VIEWS = [Step1, Step2, Step3, Step4, Step5, Step6] as const

const ALT: readonly string[] = [
  'Acetic acid with its carboxyl group drawn in full',
  'Two resonance forms of the carboxyl group',
  'Formic, acetic and butyric acids with their sources',
  '3-methylpentanoic acid, numbered from the carboxyl carbon',
  'Heptanedioic, benzoic and phthalic acids',
  'Acyl chloride, acid anhydride, ester and amide of one acyl group',
]

/** Scrolly visual for Class 12 Unit 8 Section 6: the carboxyl group, its naming and its derivatives. */
export function CarboxylGroupScrolly({ step, reducedMotion = false }: { step: number; reducedMotion?: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const index = Math.min(STEP_COUNT - 1, Math.max(0, Math.round(step)))
  const [replayCount, setReplayCount] = useState(0)
  const [focusState, setFocusState] = useState<{ step: number; key: string | null }>({
    step: index,
    key: null,
  })
  const activeFocus = focusState.step === index ? focusState.key : null

  const progress = useProgressPlay(`${index}-${replayCount}`, reducedMotion, 1.2)
  const cycle = useAmbientCycle(isActive, reducedMotion, 2.8, 0.35)

  const toggleFocus = (key: string) => {
    setFocusState((prev) => ({
      step: index,
      key: prev.step === index && prev.key === key ? null : key,
    }))
  }

  const View = VIEWS[index]

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg
        className={motionStyles.scrollySvg}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`${ALT[index]}, Step ${index + 1} of ${STEP_COUNT}`}
        data-step={index}
      >
        <View
          progress={progress}
          cycle={cycle}
          reducedMotion={reducedMotion}
          activeFocus={activeFocus}
          onToggleFocus={toggleFocus}
        />
      </svg>

      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>
          {index === 1
            ? 'Click either resonance form to compare.'
            : index === 3
              ? 'Watch locants trace 1 → N from –COOH.'
              : index === 5
                ? 'Click a derivative card to isolate its acyl group.'
                : 'Replay to trace the step animation.'}
        </p>
        <div className={motionStyles.scrollyBtnGroup}>
          {index === 1 && (
            <>
              <button
                type="button"
                className={motionStyles.scrollyBtn}
                aria-pressed={activeFocus === 'neutral'}
                onClick={() => toggleFocus('neutral')}
              >
                Neutral
              </button>
              <button
                type="button"
                className={motionStyles.scrollyBtn}
                aria-pressed={activeFocus === 'zwitterion'}
                onClick={() => toggleFocus('zwitterion')}
              >
                Charge-separated
              </button>
            </>
          )}
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            onClick={() => setReplayCount((c) => c + 1)}
          >
            {index === 3 ? 'Trace numbering' : 'Replay'}
          </button>
        </div>
      </div>
    </div>
  )
}
