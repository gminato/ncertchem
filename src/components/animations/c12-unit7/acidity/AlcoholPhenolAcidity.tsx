'use client'

import { useRef, useState, type ReactNode } from 'react'
import { CurvedArrow } from '@/components/organic'
import {
  lerp,
  quadPoint,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
  useTween,
} from '@/components/animations/c12-unit6/scrolly-motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'
import { useIsActive } from '@/components/simulation/useIsActive'
import { SMath } from '@/lib/stable-math'
import {
  ACIDITY_STEP_COUNT,
  SUBSTITUENT_PKA_ITEMS,
} from './acidity-steps'
import {
  ChargeBadge,
  LonePairDots,
  PHENOL_RESONANCE_FORMS,
  PHENOXIDE_RESONANCE_FORMS,
  ResonanceArrow,
  SubstitutedPhenoxideHybrid,
  UprightPhenolicContributor,
  ringVertex,
} from './PhenolicRingSvg'

export interface AlcoholPhenolAcidityProps {
  /** 0-based Step index from Scrolly. */
  step: number
  reducedMotion: boolean
}

const W = 580
const H = 495
const FONT = 'var(--font-sans)'

function Header({ children }: { children: ReactNode }) {
  return (
    <text x={W / 2} y={28} textAnchor="middle" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
      {children}
    </text>
  )
}

function CardBox({
  x,
  y,
  w,
  h,
  accent,
  active,
  onClick,
  ariaLabel,
}: {
  x: number
  y: number
  w: number
  h: number
  accent?: string
  active?: boolean
  onClick?: () => void
  ariaLabel?: string
}) {
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx={12}
      fill="var(--surface-raised)"
      stroke={active ? 'var(--accent)' : (accent ?? 'var(--border)')}
      strokeWidth={active ? 2.4 : accent ? 1.8 : 1.3}
      className={onClick ? motionStyles.clickable : undefined}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={ariaLabel}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onClick()
              }
            }
          : undefined
      }
    />
  )
}

function CleavageSlash({ x, y1, y2, progress = 1 }: { x: number; y1: number; y2: number; progress?: number }) {
  const cx = x
  const cy = (y1 + y2) / 2
  const halfH = ((y2 - y1) / 2) * smooth01(progress)
  return (
    <line
      x1={cx - 5 * smooth01(progress)}
      y1={cy + halfH}
      x2={cx + 5 * smooth01(progress)}
      y2={cy - halfH}
      stroke="var(--rev)"
      strokeWidth={2.6}
      strokeLinecap="round"
      strokeDasharray="4 3"
      opacity={progress > 0.05 ? 1 : 0}
    />
  )
}

function Step0Cleavage({
  play,
  cycle,
  reducedMotion,
  focusMode,
  onSelectMode,
}: {
  play: number
  cycle: number
  reducedMotion: boolean
  focusMode: 'both' | 'oh' | 'co'
  onSelectMode: (mode: 'both' | 'oh' | 'co') => void
}) {
  const arrow1P = smooth01(segmentProgress(play, 0.08, 0.65))
  const slashP = smooth01(segmentProgress(play, 0.2, 0.72))
  const productOpacity = lerp(0.35, 1, smooth01(segmentProgress(play, 0.45, 0.95)))
  const baseAttackP = smooth01(segmentProgress(play, 0.18, 0.85))
  const packetPt = quadPoint({ x: 88, y: 342 }, { x: 120, y: 312 }, { x: 152, y: 340 }, baseAttackP)
  const pulse = reducedMotion ? 0 : 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)

  const ohOpacity = focusMode === 'co' ? 0.42 : 1
  const coOpacity = focusMode === 'oh' ? 0.42 : 1

  return (
    <g>
      <Header>Two cleavage modes &amp; Brønsted proton transfer</Header>

      {/* Left card: O-H cleavage (nucleophile / acid) */}
      <g opacity={ohOpacity}>
        <CardBox
          x={14}
          y={48}
          w={268}
          h={198}
          accent="var(--accent)"
          active={focusMode === 'oh'}
          onClick={() => onSelectMode(focusMode === 'oh' ? 'both' : 'oh')}
          ariaLabel="Focus O-H cleavage mode"
        />
        <text x={148} y={74} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
          Nucleophile: O–H bond breaks
        </text>
        <text x={44} y={126} fontSize={17} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
          R–
        </text>
        <text x={74} y={126} textAnchor="middle" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
          O
        </text>
        <LonePairDots px={74} py={109} angleRad={0} />
        <LonePairDots px={74} py={140} angleRad={0} />
        <line x1={84} y1={120} x2={106} y2={120} stroke="var(--fg)" strokeWidth={2.2} />
        <CleavageSlash x={95} y1={108} y2={132} progress={slashP} />
        <text x={115} y={126} fontSize={17} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
          H  +  ⁺C−
        </text>
        <CurvedArrow from={{ x: 74, y: 103 }} to={{ x: 162, y: 112 }} bend={-0.38} gap={2} headSize={9} progress={arrow1P} />
        <text x={148} y={182} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--fg)" opacity={productOpacity}>
          →  R–O–C−  +  H⁺
        </text>
        <text x={148} y={224} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
          Acidity &amp; esterification
        </text>
      </g>

      {/* Right card: C-O cleavage (protonated alcohol as electrophile) */}
      <g opacity={coOpacity}>
        <CardBox
          x={298}
          y={48}
          w={268}
          h={198}
          active={focusMode === 'co'}
          onClick={() => onSelectMode(focusMode === 'co' ? 'both' : 'co')}
          ariaLabel="Focus C-O cleavage mode"
        />
        <text x={432} y={74} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--ox)">
          Electrophile: C–O bond breaks
        </text>
        <text x={432} y={108} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
          1) RCH₂–OH + H⁺ → RCH₂–O⁺H₂
        </text>
        <text x={324} y={146} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          Br⁻
        </text>
        <text x={352} y={146} textAnchor="middle" fontSize={16} fontFamily={FONT} fill="var(--fg-muted)">
          +
        </text>
        <text x={412} y={146} textAnchor="end" fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
          RCH₂
        </text>
        <line x1={417} y1={140} x2={444} y2={140} stroke="var(--fg)" strokeWidth={2.2} />
        <CleavageSlash x={430} y1={128} y2={152} progress={slashP} />
        <text x={449} y={146} textAnchor="start" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
          O⁺H₂
        </text>
        <CurvedArrow from={{ x: 326, y: 128 }} to={{ x: 392, y: 131 }} bend={-0.36} gap={2} headSize={9} progress={arrow1P} />
        <CurvedArrow from={{ x: 430, y: 136 }} to={{ x: 458, y: 131 }} bend={-0.5} gap={2} headSize={8} progress={smooth01(segmentProgress(play, 0.25, 0.8))} />
        <text x={432} y={186} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--fg)" opacity={productOpacity}>
          →  Br–CH₂R  +  H₂O
        </text>
        <text x={432} y={224} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
          Neutral –OH is a poor leaving group
        </text>
      </g>

      {/* Bottom Brønsted acid-base equation */}
      <CardBox x={14} y={264} w={552} h={212} />
      <text x={290} y={294} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Brønsted proton transfer (O–H cleavage)
      </text>

      <text x={72} y={356} textAnchor="middle" fontSize={19} fontWeight={700} fontFamily={FONT} fill="var(--base)">
        B
      </text>
      <LonePairDots px={86} py={350} angleRad={Math.PI / 2} fill="var(--base)" />
      <text x={118} y={356} textAnchor="middle" fontSize={18} fontFamily={FONT} fill="var(--fg-muted)">
        +
      </text>
      <text x={156} y={356} textAnchor="middle" fontSize={19} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        H
      </text>
      <line x1={168} y1={350} x2={192} y2={350} stroke="var(--fg)" strokeWidth={2.4} />
      <CleavageSlash x={180} y1={336} y2={364} progress={slashP} />
      <text x={205} y={356} textAnchor="middle" fontSize={19} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
        O
      </text>
      <LonePairDots px={205} py={338} angleRad={0} />
      <LonePairDots px={205} py={369} angleRad={0} />
      <text x={215} y={356} textAnchor="start" fontSize={19} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
        –R
      </text>

      <CurvedArrow from={{ x: 88, y: 342 }} to={{ x: 152, y: 340 }} bend={-0.38} gap={2} headSize={9} progress={baseAttackP} />
      <CurvedArrow from={{ x: 180, y: 346 }} to={{ x: 204, y: 344 }} bend={-0.55} gap={2} headSize={8} progress={smooth01(segmentProgress(play, 0.35, 0.9))} />
      {!reducedMotion && baseAttackP > 0.04 && baseAttackP < 0.96 && (
        <circle cx={packetPt.x} cy={packetPt.y} r={4.5 + pulse * 1.2} fill="var(--e-arrow)" opacity={0.85} />
      )}

      <text x={282} y={356} textAnchor="middle" fontSize={20} fontWeight={700} fontFamily={FONT} fill="var(--fg-muted)">
        →
      </text>

      <g opacity={productOpacity}>
        <text x={356} y={356} textAnchor="middle" fontSize={19} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          B–H
        </text>
        <text x={412} y={356} textAnchor="middle" fontSize={18} fontFamily={FONT} fill="var(--fg-muted)">
          +
        </text>
        <text x={468} y={356} textAnchor="middle" fontSize={19} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
          O
        </text>
        <LonePairDots px={453} py={350} angleRad={Math.PI / 2} fill="var(--atom-o)" />
        <LonePairDots px={468} py={338} angleRad={0} fill="var(--atom-o)" />
        <LonePairDots px={468} py={369} angleRad={0} fill="var(--atom-o)" />
        <text x={483} y={343} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--delta-minus)">
          ⁻
        </text>
        <text x={479} y={356} textAnchor="start" fontSize={19} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
          –R
        </text>
      </g>

      <text x={76} y={404} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
        Base
      </text>
      <text x={192} y={404} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
        Acid
      </text>
      <text x={356} y={404} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
        Conj. acid
      </text>
      <text x={480} y={404} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
        Conj. base
      </text>

      <text x={290} y={450} textAnchor="middle" fontSize={15} fontWeight={500} fontFamily={FONT} fill="var(--fg)">
        Alcohols and phenols donate the O–H proton to a stronger base.
      </text>
    </g>
  )
}

function PlusIArrow({
  x1,
  y1,
  x2,
  y2,
  phase,
  reducedMotion,
}: {
  x1: number
  y1: number
  x2: number
  y2: number
  phase: number
  reducedMotion: boolean
}) {
  const dx = x2 - x1
  const dy = y2 - y1
  const len = Math.hypot(dx, dy) || 1
  const ux = dx / len
  const uy = dy / len
  const px = -uy
  const py = ux
  const mx = (x1 + x2) / 2 + ux * 2
  const my = (y1 + y2) / 2 + uy * 2
  const bx = mx - ux * 7
  const by = my - uy * 7
  const dotX = lerp(x1 + ux * 3, x2 - ux * 3, phase)
  const dotY = lerp(y1 + uy * 3, y2 - uy * 3, phase)
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--fg)" strokeWidth={2.2} strokeLinecap="round" />
      <polygon
        points={`${mx.toFixed(1)},${my.toFixed(1)} ${(bx + px * 4.5).toFixed(1)},${(by + py * 4.5).toFixed(1)} ${(bx - px * 4.5).toFixed(1)},${(by - py * 4.5).toFixed(1)}`}
        fill="var(--accent)"
      />
      {!reducedMotion && (
        <circle cx={dotX} cy={dotY} r={3.2} fill="var(--accent)" opacity={0.85} />
      )}
    </g>
  )
}

function Step1InductiveWater({
  play,
  cycle,
  reducedMotion,
  selectedDegree,
  onSelectDegree,
}: {
  play: number
  cycle: number
  reducedMotion: boolean
  selectedDegree: 0 | 1 | 2 | null
  onSelectDegree: (deg: 0 | 1 | 2) => void
}) {
  const pushPhase = reducedMotion ? 0.5 : cycle
  const arrowP = smooth01(segmentProgress(play, 0.15, 0.85))
  const productOpacity = lerp(0.35, 1, smooth01(segmentProgress(play, 0.45, 0.95)))

  return (
    <g>
      <Header>Alkyl +I effect weakens alcohol acidity below water</Header>

      {/* 1° alcohol card */}
      <g opacity={selectedDegree === null || selectedDegree === 0 ? 1 : 0.45}>
        <CardBox
          x={14}
          y={48}
          w={174}
          h={210}
          accent="var(--accent)"
          active={selectedDegree === 0}
          onClick={() => onSelectDegree(0)}
          ariaLabel="Inspect primary alcohol +I effect"
        />
        <text x={101} y={74} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
          Primary (1°)
        </text>
        <text x={36} y={136} fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          R
        </text>
        <PlusIArrow x1={52} y1={130} x2={86} y2={130} phase={pushPhase} reducedMotion={reducedMotion} />
        <text x={90} y={136} textAnchor="start" fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
          CH₂–OH
        </text>
        <text x={101} y={184} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg)">
          1 +I group
        </text>
        <text x={101} y={210} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--fwd)">
          Highest O–H polarity
        </text>
        <text x={101} y={238} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
          Strongest among ROH
        </text>
      </g>

      {/* 2° alcohol card */}
      <g opacity={selectedDegree === null || selectedDegree === 1 ? 1 : 0.45}>
        <CardBox
          x={203}
          y={48}
          w={174}
          h={210}
          active={selectedDegree === 1}
          onClick={() => onSelectDegree(1)}
          ariaLabel="Inspect secondary alcohol +I effect"
        />
        <text x={290} y={74} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          Secondary (2°)
        </text>
        <text x={224} y={114} fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          R
        </text>
        <text x={224} y={156} fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          R
        </text>
        <PlusIArrow x1={240} y1={110} x2={278} y2={126} phase={pushPhase} reducedMotion={reducedMotion} />
        <PlusIArrow x1={240} y1={148} x2={278} y2={133} phase={(pushPhase + 0.35) % 1} reducedMotion={reducedMotion} />
        <text x={282} y={136} textAnchor="start" fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
          CH–OH
        </text>
        <text x={290} y={184} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg)">
          2 +I groups
        </text>
        <text x={290} y={210} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
          Lower O–H polarity
        </text>
        <text x={290} y={238} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
          Moderate ROH acid
        </text>
      </g>

      {/* 3° alcohol card */}
      <g opacity={selectedDegree === null || selectedDegree === 2 ? 1 : 0.45}>
        <CardBox
          x={392}
          y={48}
          w={174}
          h={210}
          active={selectedDegree === 2}
          onClick={() => onSelectDegree(2)}
          ariaLabel="Inspect tertiary alcohol +I effect"
        />
        <text x={479} y={74} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fg-muted)">
          Tertiary (3°)
        </text>
        <text x={418} y={108} fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          R
        </text>
        <text x={412} y={136} fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          R
        </text>
        <text x={418} y={164} fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          R
        </text>
        <PlusIArrow x1={434} y1={105} x2={474} y2={125} phase={pushPhase} reducedMotion={reducedMotion} />
        <PlusIArrow x1={428} y1={130} x2={472} y2={130} phase={(pushPhase + 0.25) % 1} reducedMotion={reducedMotion} />
        <PlusIArrow x1={434} y1={157} x2={474} y2={136} phase={(pushPhase + 0.5) % 1} reducedMotion={reducedMotion} />
        <text x={478} y={136} textAnchor="start" fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
          C–OH
        </text>
        <text x={479} y={184} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg)">
          3 +I groups
        </text>
        <text x={479} y={210} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--rev)">
          Weakest O–H polarity
        </text>
        <text x={479} y={238} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
          Destabilises R₃CO⁻
        </text>
      </g>

      {/* Order line */}
      <text x={W / 2} y={286} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Acidity in alcohols:  Primary (1°)  &gt;  Secondary (2°)  ≫  Tertiary (3°)
      </text>

      {/* Alkoxide + H2O reaction */}
      <CardBox x={14} y={306} w={552} h={172} />
      <text x={W / 2} y={334} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Alkoxide pulls H⁺ from water (water is the stronger acid)
      </text>

      <text x={74} y={386} textAnchor="end" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        R–
      </text>
      <text x={85} y={386} textAnchor="middle" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--delta-minus)">
        O
      </text>
      <LonePairDots px={85} py={368} angleRad={0} fill="var(--delta-minus)" />
      <LonePairDots px={85} py={398} angleRad={0} fill="var(--delta-minus)" />
      <LonePairDots px={99} py={380} angleRad={Math.PI / 2} fill="var(--delta-minus)" />
      <text x={108} y={371} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--delta-minus)">
        ⁻
      </text>
      <text x={142} y={386} textAnchor="middle" fontSize={17} fontFamily={FONT} fill="var(--fg-muted)">
        +
      </text>
      <text x={206} y={386} textAnchor="middle" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        H–O–H
      </text>
      <CurvedArrow from={{ x: 103, y: 374 }} to={{ x: 176, y: 374 }} bend={-0.36} gap={2} headSize={9} progress={arrowP} />
      <CurvedArrow from={{ x: 192, y: 379 }} to={{ x: 207, y: 372 }} bend={-0.55} gap={2} headSize={8} progress={smooth01(segmentProgress(play, 0.35, 0.95))} />
      <text x={274} y={386} textAnchor="middle" fontSize={20} fontWeight={700} fontFamily={FONT} fill="var(--fwd)">
        →
      </text>
      <g opacity={productOpacity}>
        <text x={342} y={386} textAnchor="middle" fontSize={18} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
          R–O–H
        </text>
        <text x={404} y={386} textAnchor="middle" fontSize={17} fontFamily={FONT} fill="var(--fg-muted)">
          +
        </text>
        <text x={456} y={386} textAnchor="middle" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
          O
        </text>
        <LonePairDots px={441} py={380} angleRad={Math.PI / 2} fill="var(--atom-o)" />
        <LonePairDots px={456} py={368} angleRad={0} fill="var(--atom-o)" />
        <LonePairDots px={456} py={398} angleRad={0} fill="var(--atom-o)" />
        <text x={474} y={386} textAnchor="middle" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          H
        </text>
        <text x={486} y={373} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
          ⁻
        </text>
      </g>

      <text x={82} y={418} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
        Stronger base
      </text>
      <text x={206} y={418} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
        Stronger acid
      </text>
      <text x={342} y={418} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
        Weaker acid
      </text>
      <text x={464} y={418} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
        Weaker base
      </text>

      <text x={W / 2} y={456} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
        Brønsted order:  Phenols  &gt;  Water  &gt;  Alcohols
      </text>
    </g>
  )
}

function Step2NeutralPhenol({
  play,
  cycle,
  reducedMotion,
  pinnedIdx,
  onSelectIdx,
}: {
  play: number
  cycle: number
  reducedMotion: boolean
  pinnedIdx: number | null
  onSelectIdx: (idx: number) => void
}) {
  const row1X = [104, 290, 476]
  const coords = [
    { cx: row1X[0], cy: 136 },
    { cx: row1X[1], cy: 136 },
    { cx: row1X[2], cy: 136 },
    { cx: 104, cy: 328 },
    { cx: 290, cy: 328 },
  ]
  const activeIdx = pinnedIdx ?? (reducedMotion ? 0 : Math.floor(cycle * 5) % 5)

  return (
    <g>
      <Header>Neutral phenol: sp² C–O &amp; charge-separated contributors</Header>

      {PHENOL_RESONANCE_FORMS.map((form, i) => {
        const pos = coords[i]
        const reveal = smooth01(segmentProgress(play, i * 0.1, i * 0.1 + 0.48))
        const isActive = i === activeIdx
        return (
          <g
            key={form.label}
            opacity={reveal}
            className={motionStyles.clickable}
            role="button"
            tabIndex={0}
            aria-label={`Inspect neutral phenol contributor ${form.label}`}
            onClick={() => onSelectIdx(i)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onSelectIdx(i)
              }
            }}
          >
            {isActive && !reducedMotion && (
              <circle
                cx={pos.cx}
                cy={pos.cy}
                r={50}
                fill="none"
                stroke="var(--accent)"
                strokeWidth={2}
                strokeDasharray="5 4"
                opacity={0.75}
              />
            )}
            <UprightPhenolicContributor
              cx={pos.cx}
              cy={pos.cy}
              r={34}
              form={form}
              highlightC1={i === 0}
              showArrows={play > 0.25}
            />
          </g>
        )
      })}
      <ResonanceArrow x={197} y={136} />
      <ResonanceArrow x={383} y={136} />
      <ResonanceArrow x={197} y={328} />

      {/* Explanatory callout box */}
      <CardBox x={364} y={258} w={202} h={164} accent="var(--caution)" />
      <text x={465} y={286} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--caution)">
        Charge separation
      </text>
      <text x={465} y={316} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg)">
        sp² ring C pulls e⁻ density
      </text>
      <text x={465} y={342} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg)">
        from O (136 pm C–O).
      </text>
      <text x={465} y={374} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
        II–IV separate + (on O)
      </text>
      <text x={465} y={398} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
        and − (on o/p carbons).
      </text>

      <text x={W / 2} y={462} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
        δ+ on oxygen increases O–H polarity and favours H⁺ loss.
      </text>
    </g>
  )
}

function Step3PhenoxideVsEthoxide({
  play,
  cycle,
  reducedMotion,
  pinnedIdx,
  onSelectIdx,
}: {
  play: number
  cycle: number
  reducedMotion: boolean
  pinnedIdx: number | null
  onSelectIdx: (idx: number) => void
}) {
  const row1X = [104, 290, 476]
  const coords = [
    { cx: row1X[0], cy: 136 },
    { cx: row1X[1], cy: 136 },
    { cx: row1X[2], cy: 136 },
    { cx: 104, cy: 328 },
    { cx: 290, cy: 328 },
  ]
  const activeIdx = pinnedIdx ?? (reducedMotion ? 0 : Math.floor(cycle * 5) % 5)
  const pulse = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)

  // Hopping charge marker around the active contributor's negatively charged site
  const activeForm = PHENOXIDE_RESONANCE_FORMS[activeIdx]
  const activeCenter = coords[activeIdx]
  const activeVerts = Array.from({ length: 6 }, (_, k) => ringVertex(activeCenter.cx, activeCenter.cy, 34, k))
  const hopPos =
    activeForm.ringChargeAt !== null
      ? activeVerts[activeForm.ringChargeAt]
      : { x: activeCenter.cx, y: activeVerts[0].y - 34 * 0.72 }

  return (
    <g>
      <Header>Phenoxide spreads − charge (I–V) without charge separation</Header>

      {PHENOXIDE_RESONANCE_FORMS.map((form, i) => {
        const pos = coords[i]
        const reveal = smooth01(segmentProgress(play, i * 0.1, i * 0.1 + 0.45))
        return (
          <g
            key={form.label}
            opacity={reveal}
            className={motionStyles.clickable}
            role="button"
            tabIndex={0}
            aria-label={`Inspect phenoxide contributor ${form.label}`}
            onClick={() => onSelectIdx(i)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onSelectIdx(i)
              }
            }}
          >
            {i === activeIdx && !reducedMotion && (
              <circle
                cx={pos.cx}
                cy={pos.cy}
                r={50}
                fill="none"
                stroke="var(--delta-minus)"
                strokeWidth={2}
                strokeDasharray="5 4"
                opacity={0.75}
              />
            )}
            <UprightPhenolicContributor cx={pos.cx} cy={pos.cy} r={34} form={form} showArrows={play > 0.25} />
          </g>
        )
      })}
      {!reducedMotion && (
        <circle
          cx={hopPos.x}
          cy={hopPos.y}
          r={12 + 4 * pulse}
          fill="var(--delta-minus)"
          fillOpacity={0.2}
          stroke="var(--delta-minus)"
          strokeWidth={1.6}
        />
      )}
      <ResonanceArrow x={197} y={136} />
      <ResonanceArrow x={383} y={136} />
      <ResonanceArrow x={197} y={328} />

      {/* Contrast box: Ethoxide ion */}
      <CardBox x={364} y={258} w={202} h={164} accent="var(--rev)" />
      <text x={465} y={286} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--rev)">
        Ethoxide: localised on O
      </text>
      <circle
        cx={512}
        cy={338}
        r={reducedMotion ? 20 : 18 + 4 * pulse}
        fill="var(--highlight)"
        stroke={reducedMotion ? undefined : 'var(--rev)'}
        strokeWidth={reducedMotion ? undefined : 1.2}
        strokeOpacity={0.45}
      />
      <text x={446} y={344} textAnchor="middle" fontSize={17} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
        CH₃–CH₂–
      </text>
      <text x={512} y={344} textAnchor="middle" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
        O
      </text>
      <LonePairDots px={512} py={325} angleRad={0} />
      <LonePairDots px={512} py={351} angleRad={0} />
      <LonePairDots px={526} py={338} angleRad={Math.PI / 2} />
      <ChargeBadge x={542} y={321} sign="−" tone="var(--delta-minus)" />
      <text x={465} y={384} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
        Negative charge stays
      </text>
      <text x={465} y={406} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
        trapped on one O atom.
      </text>

      <text x={W / 2} y={456} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
        Phenoxide shares − over O + 3 ring carbons (2 ortho, 1 para)
      </text>
      <text x={W / 2} y={478} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
        making phenol roughly 10⁶× more acidic than ethanol.
      </text>
    </g>
  )
}

function Step4Substituents({
  play,
  cycle,
  reducedMotion,
  selectedCard,
  onSelectCard,
}: {
  play: number
  cycle: number
  reducedMotion: boolean
  selectedCard: 'p-NO₂' | 'm-NO₂' | 'o/p-Cresol' | null
  onSelectCard: (label: 'p-NO₂' | 'm-NO₂' | 'o/p-Cresol') => void
}) {
  const minPka = 6
  const maxPka = 16.5
  const x0 = 140
  const x1 = 534
  const barX = (pka: number) => x0 + ((pka - minPka) / (maxPka - minPka)) * (x1 - x0)

  const focusScale = useTween(
    {
      pNitro: selectedCard === 'p-NO₂' ? 1 : selectedCard === null ? 0.85 : 0.45,
      mNitro: selectedCard === 'm-NO₂' ? 1 : selectedCard === null ? 0.85 : 0.45,
      cresol: selectedCard === 'o/p-Cresol' ? 1 : selectedCard === null ? 0.85 : 0.45,
    },
    reducedMotion,
    0.4,
  )

  const pulse = reducedMotion ? 0 : 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)

  return (
    <g>
      <Header>Substituents tune phenoxide stability (Table 7.3)</Header>

      {/* Card 1: p-Nitrophenol */}
      <g opacity={focusScale.pNitro}>
        <CardBox
          x={14}
          y={44}
          w={174}
          h={224}
          accent="var(--fwd)"
          active={selectedCard === 'p-NO₂'}
          onClick={() => onSelectCard('p-NO₂')}
          ariaLabel="Focus p-Nitrophenol"
        />
        <text x={101} y={66} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fwd)">
          p-NO₂ (pKₐ 7.1)
        </text>
        <SubstitutedPhenoxideHybrid
          cx={101}
          cy={140}
          r={32}
          substituent={{ position: 4, label: 'NO₂', tone: 'var(--atom-n)', flow: 'out-of-ring' }}
        />
        {!reducedMotion && (
          <circle cx={101} cy={172 + pulse * 10} r={3.5} fill="var(--e-arrow)" opacity={0.85} />
        )}
        <text x={101} y={234} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
          −R &amp; −I: captures −
        </text>
        <text x={101} y={256} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
          o-NO₂: 7.2  |  p-NO₂: 7.1
        </text>
      </g>

      {/* Card 2: m-Nitrophenol */}
      <g opacity={focusScale.mNitro}>
        <CardBox
          x={203}
          y={44}
          w={174}
          h={224}
          accent="var(--accent)"
          active={selectedCard === 'm-NO₂'}
          onClick={() => onSelectCard('m-NO₂')}
          ariaLabel="Focus m-Nitrophenol"
        />
        <text x={290} y={66} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
          m-NO₂ (pKₐ 8.3)
        </text>
        <SubstitutedPhenoxideHybrid
          cx={274}
          cy={140}
          r={32}
          substituent={{ position: 3, label: 'NO₂', tone: 'var(--atom-n)', flow: 'out-of-ring' }}
        />
        <text x={290} y={234} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
          −I only: off o/p path
        </text>
        <text x={290} y={256} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
          Weaker than o/p-NO₂
        </text>
      </g>

      {/* Card 3: Cresol */}
      <g opacity={focusScale.cresol}>
        <CardBox
          x={392}
          y={44}
          w={174}
          h={224}
          accent="var(--rev)"
          active={selectedCard === 'o/p-Cresol'}
          onClick={() => onSelectCard('o/p-Cresol')}
          ariaLabel="Focus p-Cresol"
        />
        <text x={479} y={66} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--rev)">
          p-Cresol (pKₐ 10.2)
        </text>
        <SubstitutedPhenoxideHybrid
          cx={479}
          cy={140}
          r={32}
          substituent={{ position: 4, label: 'CH₃', tone: 'var(--rev)', flow: 'into-ring' }}
        />
        {!reducedMotion && (
          <circle cx={479} cy={184 - pulse * 10} r={3.5} fill="var(--rev)" opacity={0.85} />
        )}
        <text x={479} y={234} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
          +I: destabilises −
        </text>
        <text x={479} y={256} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
          Cresols: 10.1–10.2
        </text>
      </g>

      {/* Mini Table 7.3 bar comparison */}
      <CardBox x={14} y={280} w={552} h={204} />
      <text x={290} y={304} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Table 7.3 pKₐ comparison (smaller pKₐ = stronger acid)
      </text>
      {SUBSTITUENT_PKA_ITEMS.map((item, idx) => {
        const y = 328 + idx * 22
        const fill =
          item.category === 'nitro'
            ? 'var(--fwd)'
            : item.category === 'phenol'
              ? 'var(--accent)'
              : item.category === 'cresol'
                ? 'var(--caution)'
                : 'var(--rev)'
        const rowGrow = smooth01(segmentProgress(play, idx * 0.06, idx * 0.06 + 0.58))
        const fullW = Math.max(16, barX(item.pKa) - x0)
        const animatedW = Math.max(8, fullW * rowGrow)
        const isHighlighted = selectedCard !== null && item.label === selectedCard
        const rowOpacity = selectedCard === null || isHighlighted ? 1 : 0.45
        return (
          <g key={item.label} opacity={rowOpacity}>
            <text x={128} y={y + 4} textAnchor="end" fontSize={15} fontWeight={isHighlighted ? 700 : 600} fontFamily={FONT} fill="var(--fg)">
              {item.label}
            </text>
            <rect
              x={x0}
              y={y - 7}
              width={animatedW}
              height={13}
              rx={6}
              fill={fill}
            />
            <text
              x={x0 + animatedW + 8}
              y={y + 4}
              textAnchor="start"
              fontSize={15}
              fontWeight={600}
              fontFamily={FONT}
              fill="var(--fg)"
            >
              {item.label === 'o/p-Cresol' ? '10.2' : item.printed}
            </text>
          </g>
        )
      })}
    </g>
  )
}

export function AlcoholPhenolAcidity({ step, reducedMotion }: AlcoholPhenolAcidityProps) {
  const index = Math.min(Math.max(Math.trunc(step), 0), ACIDITY_STEP_COUNT - 1)
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)

  const [replay, setReplay] = useState<{ step: number; tick: number }>({ step: -1, tick: 0 })
  const [step0FocusState, setStep0FocusState] = useState<{ step: number; mode: 'both' | 'oh' | 'co' }>({
    step: -1,
    mode: 'both',
  })
  const [step1DegreeState, setStep1DegreeState] = useState<{ step: number; deg: 0 | 1 | 2 | null }>({
    step: -1,
    deg: null,
  })
  const [resIdxState, setResIdxState] = useState<{ step: number; idx: number | null }>({
    step: -1,
    idx: null,
  })
  const [subCardState, setSubCardState] = useState<{
    step: number
    card: 'p-NO₂' | 'm-NO₂' | 'o/p-Cresol' | null
  }>({ step: -1, card: null })

  const step0Focus = step0FocusState.step === index ? step0FocusState.mode : 'both'
  const step1Degree = step1DegreeState.step === index ? step1DegreeState.deg : null
  const pinnedResIdx = resIdxState.step === index ? resIdxState.idx : null
  const selectedSubCard = subCardState.step === index ? subCardState.card : null

  const playTick = replay.step === index ? replay.tick : 0
  const play = useProgressPlay(`${index}-${playTick}`, reducedMotion, 1.15)
  const cycle = useAmbientCycle(isActive && !reducedMotion, reducedMotion, 3.0, 0.35)

  const handleReplay = () => {
    setReplay((prev) => ({ step: index, tick: prev.step === index ? prev.tick + 1 : 1 }))
  }

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Acidity of alcohols and phenols, step ${index + 1} of ${ACIDITY_STEP_COUNT}`}
        data-step={index}
        className={motionStyles.scrollySvg}
      >
        {index === 0 && (
          <Step0Cleavage
            play={play}
            cycle={cycle}
            reducedMotion={reducedMotion}
            focusMode={step0Focus}
            onSelectMode={(mode) => setStep0FocusState({ step: index, mode })}
          />
        )}
        {index === 1 && (
          <Step1InductiveWater
            play={play}
            cycle={cycle}
            reducedMotion={reducedMotion}
            selectedDegree={step1Degree}
            onSelectDegree={(deg) =>
              setStep1DegreeState({ step: index, deg: step1Degree === deg ? null : deg })
            }
          />
        )}
        {index === 2 && (
          <Step2NeutralPhenol
            play={play}
            cycle={cycle}
            reducedMotion={reducedMotion}
            pinnedIdx={pinnedResIdx}
            onSelectIdx={(idx) =>
              setResIdxState({ step: index, idx: pinnedResIdx === idx ? null : idx })
            }
          />
        )}
        {index === 3 && (
          <Step3PhenoxideVsEthoxide
            play={play}
            cycle={cycle}
            reducedMotion={reducedMotion}
            pinnedIdx={pinnedResIdx}
            onSelectIdx={(idx) =>
              setResIdxState({ step: index, idx: pinnedResIdx === idx ? null : idx })
            }
          />
        )}
        {index === 4 && (
          <Step4Substituents
            play={play}
            cycle={cycle}
            reducedMotion={reducedMotion}
            selectedCard={selectedSubCard}
            onSelectCard={(card) =>
              setSubCardState({ step: index, card: selectedSubCard === card ? null : card })
            }
          />
        )}
      </svg>

      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>
          {index === 0
            ? 'Click either card to focus O–H or C–O cleavage.'
            : index === 1
              ? 'Click any 1° / 2° / 3° card to isolate its +I push.'
              : index === 2 || index === 3
                ? 'Click any contributor I–V to pin its charge position.'
                : 'Click a substituent card to compare its Table 7.3 pKₐ bar.'}
        </p>
        <div className={motionStyles.scrollyBtnGroup}>
          <button type="button" className={motionStyles.scrollyBtn} onClick={handleReplay}>
            Replay step
          </button>
        </div>
      </div>
    </div>
  )
}
