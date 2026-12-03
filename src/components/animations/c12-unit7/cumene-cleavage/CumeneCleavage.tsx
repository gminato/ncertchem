'use client'

import { useRef, useState, type ReactNode } from 'react'
import { CurvedArrow } from '@/components/organic'
import { curvedArrowGeometry } from '@/components/organic/arrows'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  quadPoint,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
} from '@/components/animations/c12-unit6/scrolly-motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'
import { SMath } from '@/lib/stable-math'
import { AromaticRing, StraightArrow, TagPill } from '../phenol-prep/PhenolChemSvg'
import { CUMENE_STEP_COUNT, cumeneStepMeta } from './cumene-steps'

export interface CumeneCleavageProps {
  step: number
  reducedMotion: boolean
}

const W = 640
const H = 540

function Frame({ title, captions, children }: { title: string; captions: readonly string[]; children: ReactNode }) {
  return (
    <>
      <text
        x={W / 2}
        y={36}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={20}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--fg)"
      >
        {title}
      </text>
      {children}
      {captions.map((line, i) => (
        <text
          key={i}
          x={W / 2}
          y={H - 48 + i * 24}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={17}
          fontFamily="var(--font-sans)"
          fill="var(--fg-muted)"
        >
          {line}
        </text>
      ))}
    </>
  )
}

function StepCumene({
  progress,
  cycle,
  reducedMotion,
}: {
  progress: number
  cycle: number
  reducedMotion: boolean
}) {
  const rx = 225
  const ry = 355
  const r = 62
  const cx = rx
  const cy = 224
  const cardP = smooth01(segmentProgress(progress, 0.18, 0.78))
  const haloOpacity = reducedMotion ? 0.9 : 0.65 + 0.35 * SMath.sin(cycle * Math.PI * 2)

  return (
    <Frame
      title="1. Cumene: the reactive 3° benzylic C–H bond"
      captions={[
        'Two –CH₃ groups and a phenyl ring flank the 3° C–H.',
        'That benzylic C–H bond is the selective O₂ site.',
      ]}
    >
      <AromaticRing
        x={rx}
        y={ry}
        r={r}
        variant="kekule"
        caption="Cumene (isopropylbenzene)"
      />
      {/* C(ring) to C(benzylic) bond */}
      <line x1={rx} y1={ry - r} x2={cx} y2={cy + 16} stroke="var(--fg)" strokeWidth={2.8} strokeLinecap="round" />

      {/* Methyl left-up */}
      <line x1={cx - 12} y1={cy - 8} x2={166} y2={188} stroke="var(--fg)" strokeWidth={2.8} strokeLinecap="round" />
      <text x={138} y={172} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        CH₃
      </text>

      {/* Methyl up */}
      <line x1={cx} y1={cy - 16} x2={cx} y2={150} stroke="var(--fg)" strokeWidth={2.8} strokeLinecap="round" />
      <text x={cx} y={130} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        CH₃
      </text>

      {/* Highlighted C-H bond */}
      <line
        x1={cx + 15}
        y1={cy}
        x2={308}
        y2={cy}
        stroke="var(--highlight)"
        strokeWidth={18}
        strokeLinecap="round"
        opacity={haloOpacity}
      />
      <line x1={cx + 15} y1={cy} x2={304} y2={cy} stroke="var(--fg)" strokeWidth={3} strokeLinecap="round" />

      <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        C
      </text>
      <text x={324} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--ox)">
        H
      </text>

      {/* Callout card */}
      <g opacity={0.25 + 0.75 * cardP}>
        <line
          x1={342}
          y1={cy}
          x2={382}
          y2={cy}
          stroke="var(--ox)"
          strokeWidth={2}
          strokeDasharray="5 4"
          className={reducedMotion ? undefined : motionStyles.flowDash}
        />
        <rect x={382} y={176} width={226} height={96} rx={12} fill="var(--surface-raised)" stroke="var(--ox)" strokeWidth={1.6} />
        <text x={495} y={208} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--ox)">
          3° benzylic C–H
        </text>
        <text x={495} y={240} textAnchor="middle" dominantBaseline="central" fontSize={17} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
          target for O₂ insertion
        </text>
      </g>
    </Frame>
  )
}

function StepHydroperoxide({
  progress,
  cycle,
  reducedMotion,
}: {
  progress: number
  cycle: number
  reducedMotion: boolean
}) {
  const rx = 185
  const ry = 355
  const r = 60
  const cx = rx
  const cy = 224
  const o1 = { x: 274, y: 198 }
  const o2 = { x: 356, y: 234 }
  const hPos = { x: 432, y: 202 }

  const insertP = smooth01(segmentProgress(progress, 0.08, 0.56))
  const peroxideP = smooth01(segmentProgress(progress, 0.42, 0.95))
  const o2Phase = (cycle * 1.35) % 1
  const o2Pt = quadPoint({ x: 430, y: 118 }, { x: 386, y: 132 }, { x: 344, y: 162 }, o2Phase)
  const o2Fade = o2Phase < 0.14 ? o2Phase / 0.14 : o2Phase > 0.85 ? (1 - o2Phase) / 0.15 : 1

  return (
    <Frame
      title="2. Air oxidation builds cumene hydroperoxide"
      captions={[
        'O₂ from air inserts into the benzylic C–H bond.',
        'The weak O–O peroxide linkage primes cleavage.',
      ]}
    >
      <AromaticRing
        x={rx}
        y={ry}
        r={r}
        variant="kekule"
        caption="Cumene hydroperoxide"
      />
      <line x1={rx} y1={ry - r} x2={cx} y2={cy + 16} stroke="var(--fg)" strokeWidth={2.8} strokeLinecap="round" />

      <line x1={cx - 12} y1={cy - 8} x2={132} y2={188} stroke="var(--fg)" strokeWidth={2.8} strokeLinecap="round" />
      <text x={106} y={172} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        CH₃
      </text>

      <line x1={cx} y1={cy - 16} x2={cx} y2={150} stroke="var(--fg)" strokeWidth={2.8} strokeLinecap="round" />
      <text x={cx} y={130} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        CH₃
      </text>

      {/* Weak O-O zone box */}
      <rect
        x={248}
        y={168}
        width={136}
        height={92}
        rx={12}
        fill="var(--caution-soft)"
        stroke="var(--caution)"
        strokeWidth={1.6}
        strokeDasharray="6 4"
        className={reducedMotion ? undefined : motionStyles.flowDash}
        opacity={0.25 + 0.75 * peroxideP}
      />

      {/* C - O - O - H bonds */}
      <g opacity={0.3 + 0.7 * peroxideP}>
        <line x1={cx + 15} y1={cy - 4} x2={o1.x - 16} y2={o1.y + 4} stroke="var(--fg)" strokeWidth={2.8} strokeLinecap="round" />
        <line x1={o1.x + 15} y1={o1.y + 7} x2={o2.x - 15} y2={o2.y - 7} stroke="var(--atom-o)" strokeWidth={3} strokeLinecap="round" />
        <line x1={o2.x + 15} y1={o2.y - 6} x2={hPos.x - 15} y2={hPos.y + 6} stroke="var(--fg)" strokeWidth={2.8} strokeLinecap="round" />
      </g>

      <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        C
      </text>
      <text x={o1.x} y={o1.y} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--atom-o)" opacity={0.3 + 0.7 * peroxideP}>
        O
      </text>
      <text x={o2.x} y={o2.y} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--atom-o)" opacity={0.3 + 0.7 * peroxideP}>
        O
      </text>
      <text x={hPos.x} y={hPos.y} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        H
      </text>

      {/* Incoming O2 cue + moving O2 molecule packet */}
      <TagPill
        x={495}
        y={104}
        text="O₂ (from air)"
        width={142}
        fill="var(--accent-soft)"
        stroke="var(--accent)"
        textColor="var(--accent)"
      />
      <StraightArrow x1={432} y1={116} x2={342} y2={162} color="var(--accent)" opacity={0.35 + 0.65 * insertP} />
      {!reducedMotion && insertP > 0.4 && (
        <g opacity={Math.max(0.15, o2Fade)}>
          <line x1={o2Pt.x - 5} y1={o2Pt.y} x2={o2Pt.x + 5} y2={o2Pt.y} stroke="var(--atom-o)" strokeWidth={2.2} />
          <circle cx={o2Pt.x - 5} cy={o2Pt.y} r={3.6} fill="var(--atom-o)" />
          <circle cx={o2Pt.x + 5} cy={o2Pt.y} r={3.6} fill="var(--atom-o)" />
        </g>
      )}

      <text x={316} y={284} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--caution)" opacity={0.3 + 0.7 * peroxideP}>
        weak O–O bond
      </text>
      <text x={495} y={355} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)" opacity={0.3 + 0.7 * peroxideP}>
        C₆H₅–C(CH₃)₂–O–O–H
      </text>
    </Frame>
  )
}

function StepCleavage({
  progress,
  cycle,
  reducedMotion,
}: {
  progress: number
  cycle: number
  reducedMotion: boolean
}) {
  const rx = 165
  const ry = 356
  const r = 56
  const cx = rx
  const cy = 224
  const o1 = { x: 256, y: 196 }
  const o2 = { x: 356, y: 226 }

  const protonP = smooth01(segmentProgress(progress, 0.05, 0.36))
  const shiftP = smooth01(segmentProgress(progress, 0.28, 0.76))
  const cleaveP = smooth01(segmentProgress(progress, 0.56, 0.96))

  const shiftFrom = { x: rx, y: 270 }
  const shiftTo = { x: o1.x - 4, y: o1.y + 14 }
  const shiftGeo = curvedArrowGeometry(shiftFrom, shiftTo, { bend: 0.42, gap: 4, headSize: 12 })
  const shiftPhase = (cycle * 1.4) % 1
  const shiftPt = quadPoint(shiftGeo.start, shiftGeo.control, shiftGeo.shaftEnd, shiftPhase)
  const shiftFade = shiftPhase < 0.12 ? shiftPhase / 0.12 : shiftPhase > 0.86 ? (1 - shiftPhase) / 0.14 : 1

  const cleaveFrom = { x: 292, y: 209 }
  const cleaveTo = { x: 342, y: 210 }
  const cleaveGeo = curvedArrowGeometry(cleaveFrom, cleaveTo, { bend: -0.55, gap: 4, headSize: 12 })
  const cleavePt = quadPoint(cleaveGeo.start, cleaveGeo.control, cleaveGeo.shaftEnd, (shiftPhase + 0.25) % 1)

  return (
    <Frame
      title="3. Dilute acid triggers O–O cleavage & phenyl shift"
      captions={[
        'Acid protonates outer O, forming a H₂O leaving group.',
        'Phenyl shifts onto O as the weak O–O bond cleaves.',
      ]}
    >
      <AromaticRing
        x={rx}
        y={ry}
        r={r}
        variant="kekule"
        highlightRing
        caption="Phenyl shifts onto O"
      />
      {/* Migrating C(ring)-C bond highlighted */}
      <line x1={rx} y1={ry - r} x2={cx} y2={cy + 16} stroke="var(--highlight)" strokeWidth={12} strokeLinecap="round" />
      <line x1={rx} y1={ry - r} x2={cx} y2={cy + 16} stroke="var(--fg)" strokeWidth={2.8} strokeLinecap="round" />

      <line x1={cx - 12} y1={cy - 8} x2={114} y2={188} stroke="var(--fg)" strokeWidth={2.8} strokeLinecap="round" />
      <text x={90} y={172} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        CH₃
      </text>

      <line x1={cx} y1={cy - 16} x2={cx} y2={150} stroke="var(--fg)" strokeWidth={2.8} strokeLinecap="round" />
      <text x={cx} y={130} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        CH₃
      </text>

      {/* C - O1 - OH2+ */}
      <line x1={cx + 15} y1={cy - 4} x2={o1.x - 15} y2={o1.y + 4} stroke="var(--fg)" strokeWidth={2.8} strokeLinecap="round" />
      <line
        x1={o1.x + 15}
        y1={o1.y + 5}
        x2={o2.x - 32}
        y2={o2.y - 8}
        stroke="var(--atom-o)"
        strokeWidth={2.8}
        strokeLinecap="round"
        strokeDasharray="5 4"
        className={reducedMotion ? undefined : motionStyles.flowDash}
      />

      <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        C
      </text>
      <text x={o1.x} y={o1.y} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--atom-o)">
        O
      </text>
      <text x={o2.x + 6} y={o2.y} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--accent)" opacity={0.35 + 0.65 * protonP}>
        OH₂⁺
      </text>

      {/* Protonation cue */}
      <TagPill
        x={368}
        y={96}
        text="H⁺ / H₂O"
        width={114}
        fill="var(--accent-soft)"
        stroke="var(--accent)"
        textColor="var(--accent)"
      />
      <StraightArrow x1={368} y1={118} x2={368} y2={204} color="var(--accent)" opacity={0.35 + 0.65 * protonP} />

      {/* Electron-pushing curved arrows for 1,2-phenyl shift & O-O cleavage */}
      <CurvedArrow
        from={shiftFrom}
        to={shiftTo}
        bend={0.42}
        progress={shiftP}
        headSize={12}
      />
      <CurvedArrow
        from={cleaveFrom}
        to={cleaveTo}
        bend={-0.55}
        progress={cleaveP}
        headSize={12}
      />
      {!reducedMotion && shiftP > 0.55 && (
        <g opacity={Math.max(0.15, shiftFade)}>
          <circle cx={shiftPt.x} cy={shiftPt.y} r={8} fill="var(--e-arrow)" fillOpacity={0.22} />
          <circle cx={shiftPt.x - 2.6} cy={shiftPt.y - 1.5} r={2.3} fill="var(--e-arrow)" />
          <circle cx={shiftPt.x + 2.6} cy={shiftPt.y + 1.5} r={2.3} fill="var(--e-arrow)" />
        </g>
      )}
      {!reducedMotion && cleaveP > 0.55 && (
        <g opacity={0.85}>
          <circle cx={cleavePt.x} cy={cleavePt.y} r={6} fill="var(--e-arrow)" fillOpacity={0.2} />
          <circle cx={cleavePt.x} cy={cleavePt.y} r={2.4} fill="var(--e-arrow)" />
        </g>
      )}

      {/* Mechanism summary card on right */}
      <rect x={422} y={170} width={196} height={152} rx={12} fill="var(--surface-raised)" stroke="var(--border)" />
      <text
        x={436}
        y={200}
        textAnchor="start"
        dominantBaseline="central"
        fontSize={17}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--fg)"
        opacity={0.35 + 0.65 * protonP}
      >
        1. H⁺ protonates O
      </text>
      <text
        x={436}
        y={242}
        textAnchor="start"
        dominantBaseline="central"
        fontSize={17}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--e-arrow)"
        opacity={0.35 + 0.65 * shiftP}
      >
        2. Phenyl shifts to O
      </text>
      <text
        x={436}
        y={284}
        textAnchor="start"
        dominantBaseline="central"
        fontSize={17}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--accent)"
        opacity={0.35 + 0.65 * cleaveP}
      >
        3. H₂O leaves (O–O)
      </text>
    </Frame>
  )
}

function StepDualProducts({
  progress,
  selectedProduct,
  onSelectProduct,
}: {
  progress: number
  selectedProduct: string | null
  onSelectProduct: (id: string) => void
}) {
  const acetoneX = 456
  const acetoneY = 264
  const phenolP = smooth01(segmentProgress(progress, 0.14, 0.68))
  const acetoneP = smooth01(segmentProgress(progress, 0.36, 0.92))

  const phenolDim = selectedProduct && selectedProduct !== 'phenol' ? 0.5 : 1
  const acetoneDim = selectedProduct && selectedProduct !== 'acetone' ? 0.5 : 1

  return (
    <Frame
      title="4. Hydrolysis delivers phenol and acetone"
      captions={[
        'Water splits the intermediate into phenol and acetone.',
        'Cheap O₂ and dual products drive global production.',
      ]}
    >
      <TagPill
        x={W / 2}
        y={92}
        text="H₂O hydrolysis completes cleavage"
        width={334}
        fill="var(--accent-soft)"
        stroke="var(--accent)"
        textColor="var(--accent)"
      />

      {/* Phenol */}
      <g
        opacity={phenolDim * (0.2 + 0.8 * phenolP)}
        className={motionStyles.clickable}
        onClick={() => onSelectProduct('phenol')}
      >
        <AromaticRing
          x={168}
          y={278}
          r={50}
          variant="kekule"
          highlightRing
          ringFill="var(--success-soft)"
          topSubstituent={{ label: 'OH', color: 'var(--atom-o)', anchor: 'first-atom' }}
          caption="Phenol"
          subcaption="C₆H₅OH"
          captionColor="var(--success)"
        />
      </g>

      <text
        x={306}
        y={264}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={28}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        +
      </text>

      {/* Acetone: trigonal planar carbonyl */}
      <g
        opacity={acetoneDim * (0.2 + 0.8 * acetoneP)}
        className={motionStyles.clickable}
        onClick={() => onSelectProduct('acetone')}
      >
        <line x1={acetoneX - 4} y1={acetoneY - 16} x2={acetoneX - 4} y2={acetoneY - 70} stroke="var(--atom-o)" strokeWidth={2.8} strokeLinecap="round" />
        <line x1={acetoneX + 4} y1={acetoneY - 16} x2={acetoneX + 4} y2={acetoneY - 70} stroke="var(--atom-o)" strokeWidth={2.8} strokeLinecap="round" />
        <text x={acetoneX} y={acetoneY - 88} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--atom-o)">
          O
        </text>

        <line x1={acetoneX - 13} y1={acetoneY + 8} x2={acetoneX - 58} y2={acetoneY + 34} stroke="var(--fg)" strokeWidth={2.8} strokeLinecap="round" />
        <line x1={acetoneX + 13} y1={acetoneY + 8} x2={acetoneX + 58} y2={acetoneY + 34} stroke="var(--fg)" strokeWidth={2.8} strokeLinecap="round" />

        <text x={acetoneX} y={acetoneY} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
          C
        </text>
        <text x={acetoneX - 78} y={acetoneY + 46} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
          CH₃
        </text>
        <text x={acetoneX + 78} y={acetoneY + 46} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
          CH₃
        </text>

        <text x={acetoneX} y={352} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--accent)">
          Acetone
        </text>
        <text x={acetoneX} y={375} textAnchor="middle" dominantBaseline="central" fontSize={17} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
          CH₃COCH₃
        </text>
      </g>

      <g opacity={phenolDim * (0.2 + 0.8 * phenolP)}>
        <TagPill
          x={172}
          y={434}
          text="Primary product: Phenol"
          width={244}
          fill="var(--success-soft)"
          stroke="var(--success)"
          textColor="var(--success)"
        />
      </g>
      <g opacity={acetoneDim * (0.2 + 0.8 * acetoneP)}>
        <TagPill
          x={468}
          y={434}
          text="Co-product: Acetone"
          width={236}
          fill="var(--accent-soft)"
          stroke="var(--accent)"
          textColor="var(--accent)"
        />
      </g>
    </Frame>
  )
}

/**
 * Scrolly 2 visual for Section 7.4.2 ("Preparation of Phenols"): molecular zoom of the
 * industrial cumene route from the reactive 3° benzylic C–H bond to cumene hydroperoxide,
 * acid-catalysed rearrangement, and dual release of phenol and acetone.
 */
export function CumeneCleavage({ step, reducedMotion }: CumeneCleavageProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const index = Math.min(CUMENE_STEP_COUNT - 1, Math.max(0, Math.round(step)))
  const meta = cumeneStepMeta(index)

  const [replayTick, setReplayTick] = useState(0)
  const [prodState, setProdState] = useState<{ step: number; product: string | null }>({ step: index, product: null })
  const selectedProduct = prodState.step === index ? prodState.product : null

  const progress = useProgressPlay(`${index}-${replayTick}`, reducedMotion, 1.35)
  const cycle = useAmbientCycle(isActive, reducedMotion, 3.0, 0.35)

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg
        className={motionStyles.scrollySvg}
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        role="img"
        aria-label={meta.ariaLabel}
        data-step={index}
      >
        {index === 0 && <StepCumene progress={progress} cycle={cycle} reducedMotion={reducedMotion} />}
        {index === 1 && <StepHydroperoxide progress={progress} cycle={cycle} reducedMotion={reducedMotion} />}
        {index === 2 && <StepCleavage progress={progress} cycle={cycle} reducedMotion={reducedMotion} />}
        {index === 3 && (
          <StepDualProducts
            progress={progress}
            selectedProduct={selectedProduct}
            onSelectProduct={(id) => setProdState({ step: index, product: selectedProduct === id ? null : id })}
          />
        )}
      </svg>

      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>
          {index === 2
            ? 'Watch the 1,2-phenyl shift onto O as the weak O–O bond cleaves.'
            : index === 3
              ? 'Click Phenol or Acetone to highlight either co-product.'
              : `Step ${index + 1} of ${CUMENE_STEP_COUNT} · Industrial cumene process`}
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
