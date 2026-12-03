'use client'

import { useRef, useState, type ReactNode } from 'react'
import { BenzeneRing, SkeletalFormula, skeletalFrame } from '@/components/organic'
import { parseSmiles } from '@/lib/chem/molecule-parse'
import type { MolGraph } from '@/lib/chem/molecule-graph'
import { unit8Name } from '@/lib/chem/ncert-c12-unit8-data'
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
  BENZALDEHYDE_SMILES,
  BENZOATE_SMILES,
  BUTANONE_SMILES,
  CANNIZZARO_BEATS,
  CARBONYL_CARBON_INDEX,
  formulaOf,
  METHANAL_EQUATION,
  NITRO_BENZALDEHYDE_SMILES,
  PHENYLMETHANOL_SMILES,
  PROPANONE_SMILES,
  USES_BOARD,
} from './cannizzaro-steps'
import { SMath } from '@/lib/stable-math'

export interface CannizzaroScrollyProps {
  /** 0-based Step index from Scrolly. */
  step: number
  /** True when reduced motion is requested. */
  reducedMotion?: boolean
}

/** One viewBox for every Step, so the panel keeps the same size as the reader scrolls. */
const W = 580
const H = 520

/** Step 5 product ring: CHO at position 1, NO₂ (condensed) at position 3, meta to it. */
const NITRO_RING = [
  { position: 1, label: 'CHO' },
  { position: 3, label: 'NO₂' },
] as const

const INK = 'var(--fg)'
const MUTED = 'var(--fg-muted)'
const ACCENT = 'var(--accent)'
const E_ARROW = 'var(--e-arrow)'
const OX = 'var(--ox)'
const RED = 'var(--red)'
const ARROW_HEAD = 10
const ARROW_HALF_WIDTH = 5

const GRAPH: Record<string, MolGraph> = {
  benzaldehyde: parseSmiles(BENZALDEHYDE_SMILES),
  phenylmethanol: parseSmiles(PHENYLMETHANOL_SMILES),
  benzoate: parseSmiles(BENZOATE_SMILES),
  propanone: parseSmiles(PROPANONE_SMILES),
  butanone: parseSmiles(BUTANONE_SMILES),
}

const BENZALDEHYDE_FRAME_96 = skeletalFrame(GRAPH.benzaldehyde, 96)
const BENZALDEHYDE_FRAME_40 = skeletalFrame(GRAPH.benzaldehyde, 40)

/** Text in the panel. Sizes stay >= 14 viewBox units so rendered text is always >= 13 px. */
function Label({
  x,
  y,
  children,
  size = 16,
  weight = 400,
  fill = INK,
}: {
  x: number
  y: number
  children: ReactNode
  size?: number
  weight?: number
  fill?: string
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      fontSize={size}
      fontWeight={weight}
      fontFamily="var(--font-sans)"
      fill={fill}
    >
      {children}
    </text>
  )
}

/** A reaction arrow: a plain shaft with an open triangular head. */
function ReactionArrow({
  x1,
  y1,
  x2,
  y2,
  progress = 1,
  stroke = MUTED,
}: {
  x1: number
  y1: number
  x2: number
  y2: number
  progress?: number
  stroke?: string
}) {
  const p = smooth01(progress)
  const cx2 = lerp(x1, x2, p)
  const cy2 = lerp(y1, y2, p)
  const angle = SMath.atan2(y2 - y1, x2 - x1)
  const cos = SMath.cos(angle)
  const sin = SMath.sin(angle)
  const baseX = cx2 - ARROW_HEAD * cos
  const baseY = cy2 - ARROW_HEAD * sin
  const left = `${baseX - ARROW_HALF_WIDTH * sin},${baseY + ARROW_HALF_WIDTH * cos}`
  const right = `${baseX + ARROW_HALF_WIDTH * sin},${baseY - ARROW_HALF_WIDTH * cos}`
  const headOp = segmentProgress(p, 0.65, 1)
  return (
    <g stroke={stroke} fill={stroke} strokeWidth={2}>
      <line x1={x1} y1={y1} x2={p > 0.15 ? baseX : cx2} y2={p > 0.15 ? baseY : cy2} strokeLinecap="round" />
      {headOp > 0.05 && <polygon points={`${cx2},${cy2} ${left} ${right}`} stroke="none" opacity={headOp} />}
    </g>
  )
}

/** Animated moving H⁻ hydride pill along a quadratic Bezier trajectory. */
function HydridePill({ x, y, pulse = 0 }: { x: number; y: number; pulse?: number }) {
  const r = 17 + pulse * 1.4
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="var(--surface)" stroke={E_ARROW} strokeWidth={2.2} />
      <text
        x={x}
        y={y + 1}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill={E_ARROW}
      >
        H⁻
      </text>
    </g>
  )
}

interface StepViewProps {
  progress: number
  cycle: number
  reducedMotion: boolean
  activeFocus: string | null
  onToggleFocus: (key: string) => void
}

/** Step 1: benzaldehyde, no α-hydrogen, in hot concentrated alkali. */
function BenzaldehydeInAlkali({ progress, cycle, reducedMotion, activeFocus, onToggleFocus }: StepViewProps) {
  const pulse = reducedMotion ? 0 : SMath.sin(cycle * Math.PI * 2)
  const ohT = reducedMotion ? 0.85 : smooth01(segmentProgress(progress, 0.08, 0.72))
  const cPt = BENZALDEHYDE_FRAME_96.points[CARBONYL_CARBON_INDEX]
  const cScreenX = W / 2 + cPt.x
  const cScreenY = 246 + cPt.y

  // Keep the OH⁻ pill safely above and clear of the CHO group in [40..540] x [72..140]
  const p0 = { x: 88, y: 118 }
  const p1 = { x: 165, y: 74 }
  const p2 = { x: Math.max(175, Math.min(248, cScreenX - 42)), y: Math.max(92, cScreenY - 82) }
  const ohPt = quadPoint(p0, p1, p2, ohT)
  const choFocused = activeFocus === 'cho'

  return (
    <g>
      <Label x={W / 2} y={42} size={18} weight={600}>
        conc. NaOH, heated
      </Label>
      <g
        className={motionStyles.clickable}
        onClick={() => onToggleFocus('cho')}
        role="button"
        tabIndex={0}
        aria-label="Focus carbonyl carbon without alpha-hydrogen"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onToggleFocus('cho')
          }
        }}
      >
        <circle
          cx={cScreenX}
          cy={cScreenY}
          r={choFocused ? 24 : 18 + pulse * 2.5}
          fill="var(--accent-soft)"
          stroke={ACCENT}
          strokeWidth={choFocused ? 2.4 : 1.5}
          opacity={0.75}
        />
        <SkeletalFormula
          graph={GRAPH.benzaldehyde}
          scale={96}
          x={W / 2}
          y={246}
          highlightAtoms={[CARBONYL_CARBON_INDEX]}
          partialCharges={[{ atom: CARBONYL_CARBON_INDEX, label: 'δ+' }]}
        />
      </g>

      <path
        d={`M ${p0.x} ${p0.y} Q ${p1.x} ${p1.y} ${p2.x} ${p2.y}`}
        fill="none"
        stroke={E_ARROW}
        strokeWidth={2}
        strokeDasharray="6 5"
        className={reducedMotion ? undefined : motionStyles.flowDash}
        opacity={0.85}
      />
      <g>
        <rect
          x={ohPt.x - 24}
          y={ohPt.y - 15}
          width={48}
          height={30}
          rx={15}
          fill="var(--surface)"
          stroke={E_ARROW}
          strokeWidth={2}
        />
        <text
          x={ohPt.x}
          y={ohPt.y + 1}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={15}
          fontWeight={700}
          fontFamily="var(--font-sans)"
          fill={E_ARROW}
        >
          OH⁻
        </text>
      </g>
      <Label x={148} y={162} size={14} fill={E_ARROW} weight={500}>
        attacks CHO (no α-H)
      </Label>

      <Label x={W / 2} y={448} size={18}>
        {`${formulaOf(BENZALDEHYDE_SMILES)} (benzaldehyde): no α-hydrogen`}
      </Label>
      <Label x={W / 2} y={478} size={15} fill={MUTED}>
        No enolisation possible → nucleophilic attack at C=O
      </Label>
    </g>
  )
}

/** Step 2: two benzaldehyde molecules with intermolecular H⁻ hydride transfer via quadPoint. */
function TwoBenzaldehydes({ progress, cycle, reducedMotion, activeFocus, onToggleFocus }: StepViewProps) {
  const leftX = 150
  const rightX = 430
  const y = 212
  const pulse = reducedMotion ? 0 : SMath.sin(cycle * Math.PI * 2)
  const hydrideT = reducedMotion ? 0.5 : smooth01(segmentProgress(progress, 0.1, 0.72))
  const arrowP = segmentProgress(progress, 0.48, 0.92)

  // Arc from oxidised donor (right) to reduced acceptor (left)
  const p0 = { x: 350, y: 132 }
  const p1 = { x: 290, y: 76 }
  const p2 = { x: 230, y: 132 }
  const hPos = quadPoint(p0, p1, p2, hydrideT)

  const leftOp = activeFocus === 'oxidised' ? 0.35 : 1
  const rightOp = activeFocus === 'reduced' ? 0.35 : 1

  return (
    <g>
      <Label x={W / 2} y={44} size={17} weight={600} fill={E_ARROW}>
        intermolecular H⁻ hydride transfer
      </Label>

      <path
        d={`M ${p0.x} ${p0.y} Q ${p1.x} ${p1.y} ${p2.x} ${p2.y}`}
        fill="none"
        stroke={E_ARROW}
        strokeWidth={2.4}
        strokeDasharray="6 5"
        className={reducedMotion ? undefined : motionStyles.flowDash}
      />
      <polygon points="224,136 236,126 238,139" fill={E_ARROW} />
      <HydridePill x={hPos.x} y={hPos.y} pulse={pulse} />

      <g
        opacity={leftOp}
        className={motionStyles.clickable}
        onClick={() => onToggleFocus('reduced')}
        role="button"
        tabIndex={0}
        aria-label="Focus reduced benzaldehyde molecule"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onToggleFocus('reduced')
          }
        }}
      >
        <rect
          x={42}
          y={136}
          width={216}
          height={152}
          rx={14}
          fill={activeFocus === 'reduced' ? 'var(--accent-soft)' : 'none'}
          stroke={activeFocus === 'reduced' ? ACCENT : 'var(--border)'}
          strokeWidth={activeFocus === 'reduced' ? 2 : 1}
        />
        <SkeletalFormula
          graph={GRAPH.benzaldehyde}
          scale={56}
          x={leftX}
          y={y}
          highlightAtoms={[CARBONYL_CARBON_INDEX]}
        />
        <ReactionArrow x1={leftX} y1={304} x2={leftX} y2={364} progress={arrowP} stroke={RED} />
        <Label x={leftX} y={396} size={18} weight={600} fill={RED}>
          reduced
        </Label>
        <Label x={leftX} y={422} size={15} fill={MUTED}>
          CHO carbon gains H⁻
        </Label>
      </g>

      <g
        opacity={rightOp}
        className={motionStyles.clickable}
        onClick={() => onToggleFocus('oxidised')}
        role="button"
        tabIndex={0}
        aria-label="Focus oxidised benzaldehyde molecule"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onToggleFocus('oxidised')
          }
        }}
      >
        <rect
          x={322}
          y={136}
          width={216}
          height={152}
          rx={14}
          fill={activeFocus === 'oxidised' ? 'var(--caution-soft)' : 'none'}
          stroke={activeFocus === 'oxidised' ? OX : 'var(--border)'}
          strokeWidth={activeFocus === 'oxidised' ? 2 : 1}
        />
        <SkeletalFormula
          graph={GRAPH.benzaldehyde}
          scale={56}
          x={rightX}
          y={y}
          highlightAtoms={[CARBONYL_CARBON_INDEX]}
        />
        <ReactionArrow x1={rightX} y1={304} x2={rightX} y2={364} progress={arrowP} stroke={OX} />
        <Label x={rightX} y={396} size={18} weight={600} fill={OX}>
          oxidised
        </Label>
        <Label x={rightX} y={422} size={15} fill={MUTED}>
          CHO carbon gains O
        </Label>
      </g>
    </g>
  )
}

/** Step 3: methanal in concentrated alkali gives methanol and sodium methanoate, with the balanced equation below. */
function MethanalEquation({ progress, cycle, reducedMotion, activeFocus, onToggleFocus }: StepViewProps) {
  const pulse = reducedMotion ? 0 : SMath.sin(cycle * Math.PI * 2)
  const hydrideT = reducedMotion ? 0.5 : smooth01(segmentProgress(progress, 0.08, 0.6))
  const arrowP = segmentProgress(progress, 0.3, 0.78)
  const prodP = smooth01(segmentProgress(progress, 0.45, 0.9))
  const eqOp = smooth01(segmentProgress(progress, 0.65, 1))

  const p0 = { x: 64, y: 274 }
  const p1 = { x: 26, y: 236 }
  const p2 = { x: 64, y: 198 }
  const hPt = quadPoint(p0, p1, p2, hydrideT)

  const redOp = activeFocus === 'oxidised' ? 0.35 : 1
  const oxOp = activeFocus === 'reduced' ? 0.35 : 1

  return (
    <g>
      <Label x={290} y={84} size={16} fill={MUTED} weight={500}>
        conc. NaOH, heat
      </Label>

      <path
        d={`M ${p0.x} ${p0.y} Q ${p1.x} ${p1.y} ${p2.x} ${p2.y}`}
        fill="none"
        stroke={E_ARROW}
        strokeWidth={2}
        strokeDasharray="5 4"
        className={reducedMotion ? undefined : motionStyles.flowDash}
      />
      <HydridePill x={hPt.x} y={hPt.y} pulse={pulse} />

      <g
        opacity={redOp}
        className={motionStyles.clickable}
        onClick={() => onToggleFocus('reduced')}
      >
        <Label x={122} y={196} size={26} weight={600}>
          HCHO
        </Label>
        <ReactionArrow x1={182} y1={186} x2={308} y2={160} progress={arrowP} stroke={RED} />
        <g opacity={prodP} transform={`translate(${lerp(-10, 0, prodP)}, 0)`}>
          <Label x={426} y={166} size={26} weight={600} fill={RED}>
            CH₃OH
          </Label>
          <Label x={426} y={194} size={15} fill={MUTED}>
            methanol (reduced)
          </Label>
        </g>
      </g>

      <g
        opacity={oxOp}
        className={motionStyles.clickable}
        onClick={() => onToggleFocus('oxidised')}
      >
        <Label x={122} y={278} size={26} weight={600}>
          HCHO
        </Label>
        <ReactionArrow x1={182} y1={282} x2={308} y2={302} progress={arrowP} stroke={OX} />
        <g opacity={prodP} transform={`translate(${lerp(-10, 0, prodP)}, 0)`}>
          <Label x={426} y={282} size={26} weight={600} fill={OX}>
            HCOO⁻Na⁺
          </Label>
          <Label x={426} y={310} size={15} fill={MUTED}>
            sodium methanoate (oxidised)
          </Label>
        </g>
      </g>

      <g opacity={eqOp}>
        <rect
          x={52}
          y={374}
          width={476}
          height={48}
          rx={12}
          fill="var(--surface-raised)"
          stroke="var(--border)"
          strokeWidth={1.2}
        />
        <Label x={W / 2} y={405} size={20} weight={600}>
          {METHANAL_EQUATION}
        </Label>
      </g>
    </g>
  )
}

/** Step 4: the reduced alcohol and the oxidised carboxylate salt, side by side. */
function ProductsSideBySide({ progress, cycle, reducedMotion, activeFocus, onToggleFocus }: StepViewProps) {
  const alcoholX = 150
  const saltX = 430
  const y = 222
  const pulse = reducedMotion ? 0 : (SMath.sin(cycle * Math.PI * 2) + 1) / 2
  const leftP = smooth01(segmentProgress(progress, 0.08, 0.65))
  const rightP = smooth01(segmentProgress(progress, 0.25, 0.85))
  const leftOp = activeFocus === 'oxidised' ? 0.35 : lerp(0.15, 1, leftP)
  const rightOp = activeFocus === 'reduced' ? 0.35 : lerp(0.15, 1, rightP)

  return (
    <g>
      <Label x={W / 2} y={46} size={17} fill={MUTED} weight={500}>
        Disproportionation products: alcohol + carboxylate salt
      </Label>

      <g
        opacity={leftOp}
        transform={`translate(0, ${lerp(12, 0, leftP)})`}
        className={motionStyles.clickable}
        onClick={() => onToggleFocus('reduced')}
        role="button"
        tabIndex={0}
        aria-label="Focus reduced alcohol product"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onToggleFocus('reduced')
          }
        }}
      >
        <rect
          x={32}
          y={76}
          width={236}
          height={374}
          rx={14}
          fill={activeFocus === 'reduced' ? 'var(--accent-soft)' : 'var(--surface-raised)'}
          stroke={activeFocus === 'reduced' ? RED : 'var(--border)'}
          strokeWidth={activeFocus === 'reduced' ? 2 : 1.2}
        />
        <Label x={alcoholX} y={108} size={18} weight={600} fill={RED}>
          reduced (alcohol)
        </Label>
        <SkeletalFormula
          graph={GRAPH.phenylmethanol}
          scale={56}
          x={alcoholX}
          y={y}
          highlightAtoms={[CARBONYL_CARBON_INDEX]}
        />
        <Label x={alcoholX} y={340} size={16} weight={600}>
          {`${formulaOf(PHENYLMETHANOL_SMILES)} (phenylmethanol)`}
        </Label>
        <Label x={alcoholX} y={382} size={15} fill={RED} weight={500}>
          +H⁻ + H⁺ added
        </Label>
        <Label x={alcoholX} y={422} size={15} fill={MUTED}>
          CHO carbon gained H
        </Label>
      </g>

      <g
        opacity={rightOp}
        transform={`translate(0, ${lerp(12, 0, rightP)})`}
        className={motionStyles.clickable}
        onClick={() => onToggleFocus('oxidised')}
        role="button"
        tabIndex={0}
        aria-label="Focus oxidised carboxylate salt product"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onToggleFocus('oxidised')
          }
        }}
      >
        <rect
          x={312}
          y={76}
          width={236}
          height={374}
          rx={14}
          fill={activeFocus === 'oxidised' ? 'var(--caution-soft)' : 'var(--surface-raised)'}
          stroke={activeFocus === 'oxidised' ? OX : 'var(--border)'}
          strokeWidth={activeFocus === 'oxidised' ? 2 : 1.2}
        />
        <Label x={saltX} y={108} size={18} weight={600} fill={OX}>
          oxidised (salt)
        </Label>
        <SkeletalFormula
          graph={GRAPH.benzoate}
          scale={56}
          x={saltX}
          y={y}
          highlightAtoms={[CARBONYL_CARBON_INDEX]}
          showLonePairs
        />
        <circle
          cx={saltX - 42}
          cy={y - 16}
          r={16 + pulse * 4}
          fill="none"
          stroke={OX}
          strokeWidth={1.6}
          opacity={0.3 + pulse * 0.4}
        />
        <Label x={saltX} y={340} size={16} weight={600}>
          C₆H₅COO⁻Na⁺ (carboxylate salt)
        </Label>
        <Label x={saltX} y={382} size={15} fill={OX} weight={500}>
          resonance-stabilised COO⁻
        </Label>
        <Label x={saltX} y={422} size={15} fill={MUTED}>
          CHO carbon lost H, gained O
        </Label>
      </g>
    </g>
  )
}

/** Step 5: benzaldehyde nitrated in the ring — EAS meta-directing electron pull. */
function MetaNitration({ progress, cycle, reducedMotion, activeFocus, onToggleFocus }: StepViewProps) {
  const pulse = reducedMotion ? 0 : (SMath.sin(cycle * Math.PI * 2) + 1) / 2
  const arrowP = segmentProgress(progress, 0.15, 0.6)
  const no2T = reducedMotion ? 0.6 : smooth01(segmentProgress(progress, 0.25, 0.88))
  const prodP = smooth01(segmentProgress(progress, 0.45, 0.95))

  const pullP = activeFocus === 'meta' ? 0.35 : 1
  const metaP = activeFocus === 'pull' ? 0.35 : lerp(0.15, 1, prodP)

  // Electron-pull arc from benzene ring toward CHO oxygen on the left molecule
  const cPt = BENZALDEHYDE_FRAME_40.points[CARBONYL_CARBON_INDEX]
  const cX = 105 + cPt.x
  const cY = 200 + cPt.y

  // Meta position (position 3) on BenzeneRing at (416, 200), R = 92
  const metaX = 416 + 92 * SMath.cos(Math.PI / 6)
  const metaY = 200 + 92 * SMath.sin(Math.PI / 6)

  // NO₂⁺ electrophile approaching from below-left
  const no2Pt = quadPoint({ x: 224, y: 298 }, { x: 268, y: 316 }, { x: 306, y: 286 }, no2T)

  return (
    <g>
      <Label x={W / 2} y={40} size={17} weight={600} fill={MUTED}>
        Electrophilic aromatic substitution: –CHO is meta-directing
      </Label>

      <g
        opacity={pullP}
        className={motionStyles.clickable}
        onClick={() => onToggleFocus('pull')}
        role="button"
        tabIndex={0}
        aria-label="Focus electron-withdrawing carbonyl group"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onToggleFocus('pull')
          }
        }}
      >
        <Label x={105} y={96} size={15} weight={600} fill={E_ARROW}>
          –CHO pulls π e⁻
        </Label>
        <path
          d={`M 118 172 Q 108 134 ${cX + 6} ${cY - 8}`}
          fill="none"
          stroke={E_ARROW}
          strokeWidth={2.2}
          strokeDasharray="5 4"
          className={reducedMotion ? undefined : motionStyles.flowDash}
        />
        <SkeletalFormula
          graph={GRAPH.benzaldehyde}
          scale={40}
          x={105}
          y={200}
          highlightAtoms={[CARBONYL_CARBON_INDEX]}
        />
        <Label x={105} y={302} size={15} fill={MUTED}>
          benzaldehyde
        </Label>
        <Label x={105} y={330} size={14} fill={E_ARROW} weight={500}>
          o, p sites deactivated (δ+)
        </Label>
      </g>

      <Label x={235} y={146} size={15} fill={MUTED}>
        conc. HNO₃
      </Label>
      <Label x={235} y={166} size={15} fill={MUTED}>
        conc. H₂SO₄
      </Label>
      <ReactionArrow x1={170} y1={200} x2={300} y2={200} progress={arrowP} />
      <Label x={235} y={224} size={15} fill={MUTED}>
        nitration
      </Label>

      <g opacity={prodP}>
        <rect
          x={no2Pt.x - 28}
          y={no2Pt.y - 14}
          width={56}
          height={28}
          rx={14}
          fill="var(--surface)"
          stroke={ACCENT}
          strokeWidth={1.8}
        />
        <text
          x={no2Pt.x}
          y={no2Pt.y + 1}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={14}
          fontWeight={700}
          fontFamily="var(--font-sans)"
          fill={ACCENT}
        >
          NO₂⁺
        </text>
      </g>

      <g
        opacity={metaP}
        className={motionStyles.clickable}
        onClick={() => onToggleFocus('meta')}
        role="button"
        tabIndex={0}
        aria-label="Focus meta-substituted product"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onToggleFocus('meta')
          }
        }}
      >
        <circle
          cx={metaX}
          cy={metaY}
          r={14 + pulse * 5}
          fill="var(--accent-soft)"
          stroke={ACCENT}
          strokeWidth={2}
          opacity={0.55 + pulse * 0.35}
        />
        <BenzeneRing variant="kekule" substituents={NITRO_RING} x={416} y={200} />
        <Label x={416} y={322} size={17} weight={600}>
          {unit8Name(NITRO_BENZALDEHYDE_SMILES)}
        </Label>
        <Label x={416} y={348} size={15} fill={MUTED}>
          {formulaOf(NITRO_BENZALDEHYDE_SMILES)}
        </Label>
      </g>

      <Label x={W / 2} y={448} size={16} weight={500}>
        meta: one ring carbon between NO₂ and CHO
      </Label>
    </g>
  )
}

/** Step 6: the uses board. Clickable cards highlight each compound and its everyday use. */
function UsesBoard({ progress, activeFocus, onToggleFocus }: StepViewProps) {
  const tiles = [
    { x: 97, y: 152, draw: 'methanal' as const },
    { x: 282, y: 152, draw: 'ethanal' as const },
    { x: 470, y: 152, draw: 'benzaldehyde' as const },
    { x: 193, y: 364, draw: 'propan-2-one' as const },
    { x: 387, y: 364, draw: 'butan-2-one' as const },
  ]
  return (
    <g>
      <Label x={W / 2} y={42} size={17} weight={600} fill={MUTED}>
        Uses board (click a card to highlight)
      </Label>
      {USES_BOARD.map((entry, i) => {
        const tile = tiles[i]
        const tileP = smooth01(segmentProgress(progress, i * 0.1, i * 0.1 + 0.45))
        const selected = activeFocus === entry.key
        const op = activeFocus && !selected ? 0.42 : lerp(0.15, 1, tileP)
        return (
          <g
            key={entry.key}
            opacity={op}
            transform={`translate(0, ${lerp(10, 0, tileP)})`}
            className={motionStyles.clickable}
            onClick={() => onToggleFocus(entry.key)}
            role="button"
            tabIndex={0}
            aria-label={`Highlight ${unit8Name(entry.smiles)}`}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onToggleFocus(entry.key)
              }
            }}
          >
            <rect
              x={tile.x - 84}
              y={tile.y - 68}
              width={168}
              height={176}
              rx={12}
              fill={selected ? 'var(--accent-soft)' : 'var(--surface-raised)'}
              stroke={selected ? ACCENT : 'var(--border)'}
              strokeWidth={selected ? 2 : 1}
            />
            {tile.draw === 'methanal' && (
              <Label x={tile.x} y={tile.y + 10} size={26} weight={600}>
                HCHO
              </Label>
            )}
            {tile.draw === 'ethanal' && (
              <Label x={tile.x} y={tile.y + 10} size={26} weight={600}>
                CH₃CHO
              </Label>
            )}
            {tile.draw === 'benzaldehyde' && <SkeletalFormula graph={GRAPH.benzaldehyde} scale={40} x={tile.x} y={tile.y} />}
            {tile.draw === 'propan-2-one' && <SkeletalFormula graph={GRAPH.propanone} scale={40} x={tile.x} y={tile.y} />}
            {tile.draw === 'butan-2-one' && <SkeletalFormula graph={GRAPH.butanone} scale={40} x={tile.x} y={tile.y} />}
            <Label x={tile.x} y={tile.y + 62} size={16} weight={600}>
              {unit8Name(entry.smiles)}
            </Label>
            <Label x={tile.x} y={tile.y + 88} size={15} fill={MUTED}>
              {entry.tag}
            </Label>
          </g>
        )
      })}
    </g>
  )
}

const VIEWS: Record<(typeof CANNIZZARO_BEATS)[number], (props: StepViewProps) => ReactNode> = {
  'benzaldehyde-alkali': BenzaldehydeInAlkali,
  'two-benzaldehyde-reduced-oxidised': TwoBenzaldehydes,
  'methanal-equation': MethanalEquation,
  'products-side-by-side': ProductsSideBySide,
  'meta-nitration': MetaNitration,
  'uses-board': UsesBoard,
}

export function CannizzaroScrolly({ step, reducedMotion = false }: CannizzaroScrollyProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const index = Math.min(CANNIZZARO_BEATS.length - 1, Math.max(0, Math.round(step)))
  const [replayCount, setReplayCount] = useState(0)
  const [focusState, setFocusState] = useState<{ step: number; key: string | null }>({
    step: index,
    key: null,
  })
  const activeFocus = focusState.step === index ? focusState.key : null

  const progress = useProgressPlay(`${index}-${replayCount}`, reducedMotion, 1.25)
  const cycle = useAmbientCycle(isActive, reducedMotion, 3.0, 0.35)

  const toggleFocus = (key: string) => {
    setFocusState((prev) => ({
      step: index,
      key: prev.step === index && prev.key === key ? null : key,
    }))
  }

  const View = VIEWS[CANNIZZARO_BEATS[index]]

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg
        className={motionStyles.scrollySvg}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Cannizzaro reaction, ring substitution and uses, Step ${index + 1} of ${CANNIZZARO_BEATS.length}`}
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
          {index === 1 || index === 2 || index === 3
            ? 'Click either half to focus reduction vs oxidation.'
            : index === 4
              ? 'Click the ring or product to inspect meta orientation.'
              : index === 5
                ? 'Click any compound card to highlight its use.'
                : 'Replay to watch nucleophilic attack at C=O.'}
        </p>
        <div className={motionStyles.scrollyBtnGroup}>
          {(index === 1 || index === 2 || index === 3) && (
            <>
              <button
                type="button"
                className={motionStyles.scrollyBtn}
                aria-pressed={activeFocus === 'reduced'}
                onClick={() => toggleFocus('reduced')}
              >
                Reduced
              </button>
              <button
                type="button"
                className={motionStyles.scrollyBtn}
                aria-pressed={activeFocus === 'oxidised'}
                onClick={() => toggleFocus('oxidised')}
              >
                Oxidised
              </button>
            </>
          )}
          {index === 4 && (
            <>
              <button
                type="button"
                className={motionStyles.scrollyBtn}
                aria-pressed={activeFocus === 'pull'}
                onClick={() => toggleFocus('pull')}
              >
                e⁻ pull
              </button>
              <button
                type="button"
                className={motionStyles.scrollyBtn}
                aria-pressed={activeFocus === 'meta'}
                onClick={() => toggleFocus('meta')}
              >
                meta site
              </button>
            </>
          )}
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            onClick={() => setReplayCount((c) => c + 1)}
          >
            Replay pathway
          </button>
        </div>
      </div>
    </div>
  )
}
