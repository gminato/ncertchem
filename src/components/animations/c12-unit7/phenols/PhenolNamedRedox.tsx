'use client'

import { useRef, useState, type ReactNode } from 'react'
import { CurvedArrow, deltaText } from '@/components/organic'
import {
  lerp,
  quadPoint,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
} from '@/components/animations/c12-unit6/scrolly-motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  PHENOL_NAMED_REDOX_STEP_COUNT,
  STRUCT_BENZAL_INTERMEDIATE,
  STRUCT_BENZENE,
  STRUCT_BENZOQUINONE,
  STRUCT_FORMYL_PHENOXIDE,
  STRUCT_PHENOL,
  STRUCT_PHENOL_PLAIN,
  STRUCT_PHENOXIDE,
  STRUCT_SALICYLALDEHYDE,
  STRUCT_SALICYLIC_ACID,
  clampStep,
} from '@/lib/chem/c12-u7-s9-phenols'
import { SMath } from '@/lib/stable-math'
import { PhenolRing, ReactionArrow } from './PhenolStructureSvg'
import styles from './PhenolNamedRedox.module.css'

export interface PhenolNamedRedoxProps {
  /** 0-based Step index from Scrolly. */
  step: number
  reducedMotion: boolean
}

const W = 560
const H = 470

const STEP_ALT = [
  'Phenol reacts with NaOH to form the more strongly activating sodium phenoxide ion',
  'Kolbe reaction converts sodium phenoxide with CO2 and H plus into 2-hydroxybenzoic acid or salicylic acid',
  'Reimer-Tiemann step 1 with CHCl3 and aqueous NaOH forms the ortho-substituted benzal chloride intermediate',
  'Alkaline hydrolysis with NaOH converts the benzal chloride intermediate into an ortho-CHO phenoxide, and H plus yields salicylaldehyde',
  'Heating phenol with zinc dust reduces it to benzene plus ZnO, while chromic acid oxidises phenol to benzoquinone',
] as const

function Frame({
  title,
  caption,
  children,
}: {
  title: string
  caption: string
  children: ReactNode
}) {
  return (
    <>
      <text
        x={W / 2}
        y={28}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={18}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--fg)"
      >
        {title}
      </text>
      {children}
      <text
        x={W / 2}
        y={446}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        {caption}
      </text>
    </>
  )
}

function Step0({
  play,
  cycle,
  reducedMotion,
}: {
  play: number
  cycle: number
  reducedMotion: boolean
}) {
  const prodOp = smooth01(segmentProgress(play, 0.2, 0.78))
  const arrowP = smooth01(segmentProgress(play, 0.35, 0.92))
  const pulse = reducedMotion ? 0 : 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)
  const packetPt = quadPoint({ x: 364, y: 114 }, { x: 394, y: 112 }, { x: 388, y: 138 }, arrowP)

  const orthoPara = [
    { x: 392 + 46 * SMath.cos(-Math.PI / 6), y: 196 + 46 * SMath.sin(-Math.PI / 6) },
    { x: 392, y: 196 + 46 },
    { x: 392 + 46 * SMath.cos((-150 * Math.PI) / 180), y: 196 + 46 * SMath.sin((-150 * Math.PI) / 180) },
  ]

  return (
    <Frame
      title="Phenoxide ion super-activates the aromatic ring"
      caption="Negative charge on O boosts o and p density even more."
    >
      <PhenolRing spec={STRUCT_PHENOL} cx={98} cy={196} radius={42} showName />
      <ReactionArrow x1={164} x2={278} y={196} above="NaOH" below="− H₂O" />
      <g opacity={prodOp}>
        {!reducedMotion &&
          orthoPara.map((pt, idx) => (
            <circle
              key={idx}
              cx={pt.x}
              cy={pt.y}
              r={13 + 4 * pulse}
              fill="var(--delta-minus)"
              fillOpacity={0.14 + 0.1 * pulse}
            />
          ))}
        <PhenolRing spec={STRUCT_PHENOXIDE} cx={392} cy={196} radius={46} showName nameYOffset={96} />
        <CurvedArrow from={{ x: 364, y: 114 }} to={{ x: 388, y: 138 }} bend={0.42} progress={arrowP} />
        {!reducedMotion && arrowP > 0.05 && arrowP < 0.96 && (
          <circle cx={packetPt.x} cy={packetPt.y} r={3.8 + pulse} fill="var(--e-arrow)" opacity={0.85} />
        )}
      </g>

      <rect x={36} y={346} width={488} height={60} rx={12} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.2} />
      <text x={280} y={366} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
        Phenoxide (-O⁻) is more reactive than neutral phenol (-OH)
      </text>
      <text x={280} y={388} textAnchor="middle" dominantBaseline="central" fontSize={15} fontFamily="var(--font-sans)" fill="var(--delta-minus)">
        {deltaText('Enhanced δ− at ortho/para enables attack on weak electrophiles')}
      </text>
    </Frame>
  )
}

function Step1({
  play,
  cycle,
  reducedMotion,
}: {
  play: number
  cycle: number
  reducedMotion: boolean
}) {
  const arrowP = smooth01(segmentProgress(play, 0.1, 0.72))
  const prodOp = smooth01(segmentProgress(play, 0.42, 0.96))
  const pulse = reducedMotion ? 0 : 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)
  const attackDot = quadPoint({ x: 132, y: 184 }, { x: 152, y: 140 }, { x: 204, y: 132 }, arrowP)

  return (
    <Frame
      title={"Kolbe's reaction: phenoxide captures CO₂"}
      caption="CO₂ then H⁺ gives salicylic acid as the major product."
    >
      <PhenolRing spec={STRUCT_PHENOXIDE} cx={96} cy={210} radius={40} showName nameYOffset={90} />

      {/* Weak electrophile O=C=O near ortho carbon */}
      <rect
        x={162}
        y={88}
        width={116}
        height={42}
        rx={10}
        fill="var(--surface-raised)"
        stroke="var(--border)"
        strokeWidth={1.2}
      />
      {!reducedMotion && (
        <circle cx={220} cy={109} r={14 + 3 * pulse} fill="var(--delta-plus)" fillOpacity={0.12} />
      )}
      <text x={220} y={109} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
        {deltaText('O=C(δ+)=O')}
      </text>
      <CurvedArrow from={{ x: 132, y: 184 }} to={{ x: 204, y: 132 }} bend={-0.35} progress={arrowP} />
      {!reducedMotion && arrowP > 0.05 && arrowP < 0.96 && (
        <circle cx={attackDot.x} cy={attackDot.y} r={4 + pulse} fill="var(--e-arrow)" opacity={0.85} />
      )}

      <ReactionArrow x1={182} x2={308} y={210} above="(i) CO₂" below="(ii) H⁺" />
      <PhenolRing spec={STRUCT_SALICYLIC_ACID} cx={416} cy={210} radius={40} showName nameYOffset={90} opacity={prodOp} />
    </Frame>
  )
}

function Step2({
  play,
  cycle,
  reducedMotion,
}: {
  play: number
  cycle: number
  reducedMotion: boolean
}) {
  const prodOp = smooth01(segmentProgress(play, 0.32, 0.94))
  const pulse = reducedMotion ? 0 : 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)
  const orthoX = 104 + 44 * SMath.cos(-Math.PI / 6)
  const orthoY = 204 + 44 * SMath.sin(-Math.PI / 6)

  return (
    <Frame
      title="Reimer-Tiemann: substituted benzal chloride intermediate"
      caption="CHCl₃ + aq. NaOH installs -CHCl₂ ortho to -O⁻Na⁺."
    >
      {!reducedMotion && (
        <circle
          cx={orthoX}
          cy={orthoY}
          r={12 + 3 * pulse}
          fill="var(--accent)"
          fillOpacity={0.14 + 0.1 * pulse}
        />
      )}
      <PhenolRing spec={STRUCT_PHENOL} cx={104} cy={204} radius={44} showName />
      <ReactionArrow
        x1={174}
        x2={316}
        y={204}
        above="CHCl₃ + aq. NaOH"
        below="Ortho substitution"
      />
      {!reducedMotion && (
        <circle
          cx={lerp(180, 310, smooth01(segmentProgress(play, 0.05, 0.6)))}
          cy={204}
          r={3.8}
          fill="var(--accent)"
          opacity={play < 0.65 ? 0.85 : 0}
        />
      )}
      <PhenolRing spec={STRUCT_BENZAL_INTERMEDIATE} cx={420} cy={204} radius={40} showName nameYOffset={96} opacity={prodOp} />
    </Frame>
  )
}

function Step3({
  play,
  focusStage,
  onSelectStage,
}: {
  play: number
  focusStage: 'both' | 'step2' | 'step3'
  onSelectStage: (s: 'both' | 'step2' | 'step3') => void
}) {
  const s2Op = smooth01(segmentProgress(play, 0.05, 0.55)) * (focusStage === 'step3' ? 0.42 : 1)
  const s3Op = smooth01(segmentProgress(play, 0.35, 0.94)) * (focusStage === 'step2' ? 0.42 : 1)

  return (
    <Frame
      title="Alkaline hydrolysis and acidification to salicylaldehyde"
      caption="NaOH converts -CHCl₂ to -CHO; H⁺ restores -OH."
    >
      {/* Top row: Step 2 hydrolysis */}
      <g
        opacity={s2Op}
        className={motionStyles.clickable}
        role="button"
        tabIndex={0}
        aria-label="Focus Step 2 alkaline hydrolysis"
        onClick={() => onSelectStage(focusStage === 'step2' ? 'both' : 'step2')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onSelectStage(focusStage === 'step2' ? 'both' : 'step2')
          }
        }}
      >
        <rect
          x={16}
          y={54}
          width={528}
          height={172}
          rx={12}
          fill="var(--surface-raised)"
          stroke={focusStage === 'step2' ? 'var(--accent)' : 'var(--border)'}
          strokeWidth={focusStage === 'step2' ? 2 : 1.2}
        />
        <text x={32} y={76} fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
          Step 2: Alkaline hydrolysis (-CHCl₂ to -CHO)
        </text>
        <PhenolRing spec={STRUCT_BENZAL_INTERMEDIATE} cx={108} cy={146} radius={24} />
        <ReactionArrow x1={230} x2={346} y={146} above="NaOH" below="hydrolysis" />
        <PhenolRing spec={STRUCT_FORMYL_PHENOXIDE} cx={422} cy={146} radius={24} />
        <text x={108} y={208} textAnchor="middle" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
          o-(CHCl₂)C₆H₄O⁻Na⁺
        </text>
        <text x={422} y={208} textAnchor="middle" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
          o-(CHO)C₆H₄O⁻Na⁺
        </text>
      </g>

      {/* Bottom row: Step 3 acidification */}
      <g
        opacity={s3Op}
        className={motionStyles.clickable}
        role="button"
        tabIndex={0}
        aria-label="Focus Step 3 acidification"
        onClick={() => onSelectStage(focusStage === 'step3' ? 'both' : 'step3')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onSelectStage(focusStage === 'step3' ? 'both' : 'step3')
          }
        }}
      >
        <rect
          x={16}
          y={240}
          width={528}
          height={176}
          rx={12}
          fill="var(--surface-raised)"
          stroke={focusStage === 'step3' ? 'var(--accent)' : 'var(--border)'}
          strokeWidth={focusStage === 'step3' ? 2 : 1.2}
        />
        <text x={32} y={262} fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--accent)">
          Step 3: Acidification restores -OH
        </text>
        <PhenolRing spec={STRUCT_FORMYL_PHENOXIDE} cx={120} cy={334} radius={26} />
        <ReactionArrow x1={216} x2={336} y={334} above="H⁺" below="acidify" />
        <PhenolRing spec={STRUCT_SALICYLALDEHYDE} cx={408} cy={330} radius={26} />
        <text x={378} y={396} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
          Salicylaldehyde (2-hydroxybenzaldehyde)
        </text>
      </g>
    </Frame>
  )
}

function Step4({
  play,
  cycle,
  reducedMotion,
  focusMode,
  onSelectMode,
}: {
  play: number
  cycle: number
  reducedMotion: boolean
  focusMode: 'both' | 'reduction' | 'oxidation'
  onSelectMode: (m: 'both' | 'reduction' | 'oxidation') => void
}) {
  const redProdOp = smooth01(segmentProgress(play, 0.15, 0.72))
  const oxProdOp = smooth01(segmentProgress(play, 0.35, 0.94))
  const pulse = reducedMotion ? 0 : 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)
  const topOpacity = focusMode === 'oxidation' ? 0.4 : 1
  const botOpacity = focusMode === 'reduction' ? 0.4 : 1
  const heatLift = reducedMotion ? 0 : (cycle * 16) % 16

  return (
    <Frame
      title="Zinc dust reduction vs chromic acid oxidation"
      caption="Zn yields benzene + ZnO; chromic acid yields benzoquinone."
    >
      {/* Top card: Reduction with Zn dust */}
      <g
        opacity={topOpacity}
        className={motionStyles.clickable}
        role="button"
        tabIndex={0}
        aria-label="Focus zinc dust reduction"
        onClick={() => onSelectMode(focusMode === 'reduction' ? 'both' : 'reduction')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onSelectMode(focusMode === 'reduction' ? 'both' : 'reduction')
          }
        }}
      >
        <rect
          x={16}
          y={52}
          width={528}
          height={164}
          rx={12}
          fill="var(--surface-raised)"
          stroke={focusMode === 'reduction' ? 'var(--accent)' : 'var(--border)'}
          strokeWidth={focusMode === 'reduction' ? 2 : 1.2}
        />
        <text x={32} y={70} fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--accent)">
          Reduction with zinc dust (deoxygenation)
        </text>

        <PhenolRing spec={STRUCT_PHENOL_PLAIN} cx={78} cy={148} radius={22} />
        <text x={144} y={148} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
          + Zn
        </text>
        <ReactionArrow x1={182} x2={290} y={148} above="Heat (Δ)" />
        {!reducedMotion && (
          <>
            <circle cx={224} cy={172 - heatLift} r={2.4} fill="var(--ox)" opacity={1 - heatLift / 18} />
            <circle cx={248} cy={172 - ((heatLift + 8) % 16)} r={2.4} fill="var(--ox)" opacity={1 - ((heatLift + 8) % 16) / 18} />
          </>
        )}
        <PhenolRing spec={STRUCT_BENZENE} cx={354} cy={148} radius={22} opacity={redProdOp} />
        <text x={426} y={148} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)" opacity={redProdOp}>
          + ZnO
        </text>
        <text x={354} y={198} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)" opacity={redProdOp}>
          Benzene (C₆H₆)
        </text>
      </g>

      {/* Bottom card: Oxidation with chromic acid */}
      <g
        opacity={botOpacity}
        className={motionStyles.clickable}
        role="button"
        tabIndex={0}
        aria-label="Focus chromic acid oxidation"
        onClick={() => onSelectMode(focusMode === 'oxidation' ? 'both' : 'oxidation')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onSelectMode(focusMode === 'oxidation' ? 'both' : 'oxidation')
          }
        }}
      >
        <rect
          x={16}
          y={228}
          width={528}
          height={194}
          rx={12}
          fill="var(--surface-raised)"
          stroke={focusMode === 'oxidation' ? 'var(--ox)' : 'var(--border)'}
          strokeWidth={focusMode === 'oxidation' ? 2 : 1.2}
        />
        <text x={32} y={246} fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--ox)">
          Oxidation with chromic acid (loss of aromaticity)
        </text>

        <PhenolRing spec={STRUCT_PHENOL_PLAIN} cx={84} cy={328} radius={22} />
        <ReactionArrow x1={144} x2={278} y={328} above="Na₂Cr₂O₇" below="H₂SO₄" />
        {!reducedMotion && (
          <>
            <circle cx={344} cy={282} r={10 + 3 * pulse} fill="var(--ox)" fillOpacity={0.14} />
            <circle cx={344} cy={368} r={10 + 3 * pulse} fill="var(--ox)" fillOpacity={0.14} />
          </>
        )}
        <PhenolRing spec={STRUCT_BENZOQUINONE} cx={344} cy={324} radius={21} opacity={oxProdOp} />
        <text x={344} y={404} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)" opacity={oxProdOp}>
          Benzoquinone (diketone)
        </text>

        <text x={412} y={310} fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
          Slow air exposure
        </text>
        <text x={412} y={332} fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
          also gives dark
        </text>
        <text x={412} y={354} fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
          quinone mixtures
        </text>
      </g>
    </Frame>
  )
}

/** Scrolly animation for Section 7.4.4(c): Phenoxide, Kolbe, Reimer-Tiemann, Zn & Oxidation. */
export function PhenolNamedRedox({ step, reducedMotion }: PhenolNamedRedoxProps) {
  const index = clampStep(step, PHENOL_NAMED_REDOX_STEP_COUNT)
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)

  const [replay, setReplay] = useState<{ step: number; tick: number }>({ step: -1, tick: 0 })
  const [stageState, setStageState] = useState<{ step: number; s: 'both' | 'step2' | 'step3' }>({ step: -1, s: 'both' })
  const [redoxState, setRedoxState] = useState<{ step: number; m: 'both' | 'reduction' | 'oxidation' }>({
    step: -1,
    m: 'both',
  })

  const focusStage = stageState.step === index ? stageState.s : 'both'
  const focusRedox = redoxState.step === index ? redoxState.m : 'both'

  const playTick = replay.step === index ? replay.tick : 0
  const play = useProgressPlay(`${index}-${playTick}`, reducedMotion, 1.15)
  const cycle = useAmbientCycle(isActive && !reducedMotion, reducedMotion, 2.8, 0.35)

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={STEP_ALT[index]}
        className={`${styles.drawing} ${motionStyles.scrollySvg}`}
        data-step={index}
      >
        {index === 0 && <Step0 play={play} cycle={cycle} reducedMotion={reducedMotion} />}
        {index === 1 && <Step1 play={play} cycle={cycle} reducedMotion={reducedMotion} />}
        {index === 2 && <Step2 play={play} cycle={cycle} reducedMotion={reducedMotion} />}
        {index === 3 && (
          <Step3
            play={play}
            focusStage={focusStage}
            onSelectStage={(s) => setStageState({ step: index, s })}
          />
        )}
        {index === 4 && (
          <Step4
            play={play}
            cycle={cycle}
            reducedMotion={reducedMotion}
            focusMode={focusRedox}
            onSelectMode={(m) => setRedoxState({ step: index, m })}
          />
        )}
      </svg>

      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>
          {index === 0
            ? 'Phenoxide –O⁻ strongly boosts ortho and para electron density.'
            : index === 1
              ? 'Watch the ortho ring site attack the weak electrophile CO₂.'
              : index === 2
                ? 'CHCl₃ + aq. NaOH introduces –CHCl₂ at the ortho carbon.'
                : index === 3
                  ? 'Click Step 2 or Step 3 card to spotlight each stage.'
                  : 'Click Zinc dust reduction or Chromic acid oxidation to focus.'}
        </p>
        <div className={motionStyles.scrollyBtnGroup}>
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            onClick={() => setReplay((prev) => ({ step: index, tick: prev.step === index ? prev.tick + 1 : 1 }))}
          >
            Replay step
          </button>
        </div>
      </div>
    </div>
  )
}
