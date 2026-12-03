'use client'

import { useRef, useState } from 'react'
import { SkeletalFormula, skeletalFrame } from '@/components/organic'
import { ROLE_TONE } from '@/components/vocab/organic6'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  lerp,
  quadPoint,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
} from '@/components/animations/c12-unit6/scrolly-motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'
import { formulaUnicode } from '@/lib/chem/haloalkanes'
import { parseSmiles } from '@/lib/chem/molecule-parse'
import {
  AGCN_ROW,
  AGNO2_ROW,
  CARBON_ATOM,
  CAROUSEL,
  ETHYL_NITRITE,
  HALOGEN_ATOM,
  ISOCYANIDE,
  KCN_ROW,
  KNO2_ROW,
  NITRILE,
  NITRITE_SMILES,
  NITROETHANE,
  SUBSTRATE_SMILES,
} from './nusub-steps'
import { SMath } from '@/lib/stable-math'

export interface NucleophileSwapProps {
  /** 0-based Step index from Scrolly. */
  step: number
  reducedMotion: boolean
}

const W = 580
const H = 400
const CAPTION_Y = 378
const MAIN = 16
const SECONDARY = 15

type Graph = ReturnType<typeof parseSmiles>
interface Point {
  x: number
  y: number
}

type CyanideChoice = 'kcn' | 'agcn'
type NitriteChoice = 'both' | 'kno2' | 'agno2'
type AmbidentChoice = CyanideChoice | NitriteChoice

const SUB_GRAPH = parseSmiles(SUBSTRATE_SMILES)
const NITRILE_GRAPH = parseSmiles(NITRILE.smiles)
const ISOCYANIDE_GRAPH = parseSmiles(ISOCYANIDE.smiles)
const NITRITE_GRAPH = parseSmiles(NITRITE_SMILES)
const ETHYL_NITRITE_GRAPH = parseSmiles(ETHYL_NITRITE.smiles)
const NITROETHANE_GRAPH = parseSmiles(NITROETHANE.smiles)
const CAROUSEL_GRAPHS = CAROUSEL.map((item) => parseSmiles(item.product.smiles))

/** Pixel position of atom i when a skeletal drawing is centred at (cx, cy). */
function atomAt(g: Graph, scale: number, cx: number, cy: number, i: number): Point {
  const p = skeletalFrame(g, scale).points[i]
  return { x: cx + p.x, y: cy + p.y }
}

function Arrow({
  x1,
  y1,
  x2,
  y2,
  dashed = false,
  progress = 1,
  stroke = 'var(--fg-muted)',
}: {
  x1: number
  y1: number
  x2: number
  y2: number
  dashed?: boolean
  progress?: number
  stroke?: string
}) {
  const p = Math.min(1, Math.max(0.05, progress))
  const curX = lerp(x1, x2, p)
  const curY = lerp(y1, y2, p)
  const a = SMath.atan2(curY - y1, curX - x1)
  const head = 9
  const bx = curX - head * SMath.cos(a)
  const by = curY - head * SMath.sin(a)
  const px = -SMath.sin(a) * (head / 2)
  const py = SMath.cos(a) * (head / 2)
  return (
    <g>
      <line
        x1={x1}
        y1={y1}
        x2={bx}
        y2={by}
        stroke={stroke}
        strokeWidth={2}
        strokeDasharray={dashed ? '5 4' : undefined}
      />
      <polygon points={`${curX},${curY} ${bx + px},${by + py} ${bx - px},${by - py}`} fill={stroke} />
    </g>
  )
}

/** Two-electron lone-pair packet travelling along a straight or curved path. */
function ElectronPacket({
  p0,
  p1,
  p2,
  phase,
  visible = true,
}: {
  p0: Point
  p1: Point
  p2?: Point
  phase: number
  visible?: boolean
}) {
  if (!visible) return null
  const ctrl = p2 ? p1 : { x: (p0.x + p1.x) / 2, y: (p0.y + p1.y) / 2 }
  const end = p2 ?? p1
  const pt = quadPoint(p0, ctrl, end, phase)
  const fade = phase < 0.1 ? phase / 0.1 : phase > 0.88 ? (1 - phase) / 0.12 : 1
  return (
    <g opacity={Math.max(0.15, fade)}>
      <circle cx={pt.x} cy={pt.y} r={8} fill={ROLE_TONE.nucleophile} fillOpacity={0.18} />
      <circle cx={pt.x - 3} cy={pt.y - 2} r={2.4} fill={ROLE_TONE.nucleophile} />
      <circle cx={pt.x + 3} cy={pt.y + 2} r={2.4} fill={ROLE_TONE.nucleophile} />
    </g>
  )
}

function Caption({ children }: { children: string }) {
  return (
    <text x={W / 2} y={CAPTION_Y} textAnchor="middle" fontSize={SECONDARY} fill="var(--fg-muted)">
      {children}
    </text>
  )
}

interface StepViewProps {
  progress: number
  cycle: number
  reducedMotion: boolean
  activeAmbident: AmbidentChoice
  onSelectAmbident: (choice: AmbidentChoice) => void
}

function StepSubstrate({ progress, cycle, reducedMotion }: StepViewProps) {
  const cx = 290
  const cy = 180
  const c = atomAt(SUB_GRAPH, 80, cx, cy, CARBON_ATOM)
  const br = atomAt(SUB_GRAPH, 80, cx, cy, HALOGEN_ATOM)
  const shift = smooth01(segmentProgress(progress, 0.1, 0.85))
  const pulse = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * 2 * Math.PI)
  const eDot = {
    x: lerp(c.x, br.x, 0.5 + 0.22 * shift),
    y: lerp(c.y, br.y, 0.5 + 0.22 * shift),
  }

  return (
    <g>
      <circle
        cx={br.x}
        cy={br.y}
        r={18 + 4 * pulse}
        fill={ROLE_TONE.leavingGroup}
        fillOpacity={0.08 + 0.08 * pulse}
      />
      <circle
        cx={c.x}
        cy={c.y}
        r={14 + 3 * pulse}
        fill={ROLE_TONE.electrophilicCarbon}
        fillOpacity={0.08 + 0.06 * pulse}
      />
      <text x={br.x + 10} y={br.y - 28} fontSize={SECONDARY} fill={ROLE_TONE.leavingGroup}>
        leaving group
      </text>
      <SkeletalFormula
        graph={SUB_GRAPH}
        scale={80}
        x={cx}
        y={cy}
        partialCharges={[
          { atom: CARBON_ATOM, label: 'δ⁺' },
          { atom: HALOGEN_ATOM, label: 'δ⁻' },
        ]}
      />
      <circle cx={eDot.x} cy={eDot.y} r={3.5} fill={ROLE_TONE.leavingGroup} opacity={0.85} />
      <Caption>The C–Br bond is polar: carbon δ⁺, bromine δ⁻</Caption>
    </g>
  )
}

function StepApproach({ progress, cycle, reducedMotion }: StepViewProps) {
  const cx = 360
  const cy = 180
  const c = atomAt(SUB_GRAPH, 76, cx, cy, CARBON_ATOM)
  const br = atomAt(SUB_GRAPH, 76, cx, cy, HALOGEN_ATOM)
  const approachT = smooth01(segmentProgress(progress, 0, 0.72))
  const nuPos = quadPoint({ x: 84, y: 226 }, { x: 102, y: 152 }, { x: 118, y: 180 }, approachT)
  const leaveT = smooth01(segmentProgress(progress, 0.45, 1))
  const leaveShift = lerp(0, 26, leaveT)
  const packetPhase = reducedMotion ? 0.5 : cycle
  const arrowT = smooth01(segmentProgress(progress, 0.15, 0.85))

  return (
    <g>
      <text x={nuPos.x} y={nuPos.y + 6} textAnchor="middle" fontSize={MAIN + 2} fill={ROLE_TONE.nucleophile}>
        Nu⁻
      </text>
      <text x={nuPos.x} y={nuPos.y + 30} textAnchor="middle" fontSize={SECONDARY} fill={ROLE_TONE.nucleophile}>
        nucleophile
      </text>
      <circle cx={nuPos.x + 26} cy={nuPos.y - 7} r={2.8} fill={ROLE_TONE.nucleophile} />
      <circle cx={nuPos.x + 26} cy={nuPos.y + 7} r={2.8} fill={ROLE_TONE.nucleophile} />

      <path
        d={`M ${nuPos.x + 40} ${nuPos.y} Q ${(nuPos.x + 40 + c.x - 26) / 2} ${nuPos.y - 26} ${c.x - 26} ${c.y}`}
        fill="none"
        stroke={ROLE_TONE.nucleophile}
        strokeWidth={1.6}
        strokeDasharray="5 4"
        strokeOpacity={0.55}
      />
      <Arrow
        x1={nuPos.x + 42}
        y1={nuPos.y}
        x2={c.x - 26}
        y2={c.y}
        dashed
        progress={arrowT}
        stroke={ROLE_TONE.nucleophile}
      />
      <ElectronPacket
        p0={{ x: nuPos.x + 36, y: nuPos.y }}
        p1={{ x: (nuPos.x + 40 + c.x - 26) / 2, y: nuPos.y - 26 }}
        p2={{ x: c.x - 28, y: c.y }}
        phase={packetPhase}
      />

      <g opacity={0.35 + 0.65 * leaveT}>
        <Arrow
          x1={br.x + 20}
          y1={br.y}
          x2={Math.min(W - 44, br.x + 38 + leaveShift)}
          y2={br.y}
          dashed
          stroke={ROLE_TONE.leavingGroup}
        />
        <text
          x={Math.min(W - 24, br.x + 44 + leaveShift)}
          y={br.y + 5}
          textAnchor="start"
          fontSize={SECONDARY}
          fill={ROLE_TONE.leavingGroup}
        >
          Br⁻
        </text>
      </g>

      <SkeletalFormula
        graph={SUB_GRAPH}
        scale={76}
        x={cx}
        y={cy}
        partialCharges={[
          { atom: CARBON_ATOM, label: 'δ⁺' },
          { atom: HALOGEN_ATOM, label: 'δ⁻' },
        ]}
      />
      <text x={c.x} y={c.y + 40} textAnchor="middle" fontSize={MAIN} fill={ROLE_TONE.electrophilicCarbon}>
        C
      </text>
      <Caption>The lone pair points at the δ⁺ carbon; the C–Br bond is still whole</Caption>
    </g>
  )
}

function StepCarousel({ progress, cycle, reducedMotion }: StepViewProps) {
  const rows = [62, 150, 238, 326]
  return (
    <g>
      <SkeletalFormula graph={SUB_GRAPH} scale={38} x={78} y={205} />
      {CAROUSEL.map((item, k) => {
        const y = rows[k]
        const rowT = smooth01(segmentProgress(progress, k * 0.14, k * 0.14 + 0.45))
        const packetPhase = reducedMotion ? 0.5 : (cycle + k * 0.25) % 1
        return (
          <g key={item.product.smiles} opacity={0.2 + 0.8 * rowT}>
            <Arrow x1={130} y1={205} x2={160} y2={y} progress={rowT} />
            <text x={165} y={y + 5} fontSize={MAIN} fill={ROLE_TONE.nucleophile}>
              {item.reagent.split(' (')[0]}
            </text>
            <Arrow x1={250} y1={y} x2={284} y2={y} progress={rowT} />
            <ElectronPacket p0={{ x: 252, y }} p1={{ x: 280, y }} phase={packetPhase} />
            <SkeletalFormula graph={CAROUSEL_GRAPHS[k]} scale={38} x={330} y={y} />
            <text x={402} y={y - 2} fontSize={MAIN} fill="var(--fg)">
              {item.product.name ?? item.product.formula}
            </text>
            <text x={402} y={y + 18} fontSize={SECONDARY} fill="var(--fg-muted)">
              {item.productClass}
            </text>
          </g>
        )
      })}
      <Caption>Bromoethane stays; the reagent decides the product</Caption>
    </g>
  )
}

function StepCyanide({ progress, cycle, reducedMotion, activeAmbident, onSelectAmbident }: StepViewProps) {
  const top = 105
  const choice: CyanideChoice = activeAmbident === 'agcn' ? 'agcn' : 'kcn'
  const cActive = choice === 'kcn'
  const arrowT = smooth01(segmentProgress(progress, 0.1, 0.88))
  const packetPhase = reducedMotion ? 0.5 : cycle
  const product = cActive ? NITRILE : ISOCYANIDE
  const productGraph = cActive ? NITRILE_GRAPH : ISOCYANIDE_GRAPH
  const activeRow = cActive ? KCN_ROW : AGCN_ROW
  const resPulse = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * 2 * Math.PI)

  return (
    <g>
      <text x={W / 2} y={34} textAnchor="middle" fontSize={MAIN} fill="var(--fg)">
        Cyanide: two contributing structures
      </text>
      {/* Contributing structures: clickable to toggle C- vs N-attack */}
      <g
        className={motionStyles.clickable}
        onClick={() => onSelectAmbident('kcn')}
        opacity={cActive ? 1 : 0.5}
      >
        <rect
          x={68}
          y={top - 26}
          width={164}
          height={46}
          rx={10}
          fill={cActive ? 'var(--accent-soft)' : 'transparent'}
          stroke={cActive ? ROLE_TONE.nucleophile : 'var(--border)'}
          strokeWidth={cActive ? 1.8 : 1}
        />
        <text x={150} y={top + 8} textAnchor="middle" fontSize={MAIN + 8} fill="var(--fg)">
          <tspan fill={ROLE_TONE.nucleophile}>⁻:C</tspan>≡N:
        </text>
        <text x={150} y={top + 62} textAnchor="middle" fontSize={SECONDARY} fill={cActive ? ROLE_TONE.nucleophile : 'var(--fg-muted)'}>
          lone pair on C
        </text>
      </g>

      <text x={290} y={top + 6} textAnchor="middle" fontSize={MAIN + 4} fill="var(--fg-muted)">
        ↔
      </text>
      <circle
        cx={lerp(245, 335, resPulse)}
        cy={top - 12}
        r={3}
        fill={ROLE_TONE.nucleophile}
        opacity={0.75}
      />

      <g
        className={motionStyles.clickable}
        onClick={() => onSelectAmbident('agcn')}
        opacity={!cActive ? 1 : 0.5}
      >
        <rect
          x={348}
          y={top - 26}
          width={164}
          height={46}
          rx={10}
          fill={!cActive ? 'var(--accent-soft)' : 'transparent'}
          stroke={!cActive ? ROLE_TONE.nucleophile : 'var(--border)'}
          strokeWidth={!cActive ? 1.8 : 1}
        />
        <text x={430} y={top + 8} textAnchor="middle" fontSize={MAIN + 8} fill="var(--fg)">
          :C=<tspan fill={ROLE_TONE.nucleophile}>N:⁻</tspan>
        </text>
        <text x={430} y={top + 62} textAnchor="middle" fontSize={SECONDARY} fill={!cActive ? ROLE_TONE.nucleophile : 'var(--fg-muted)'}>
          lone pair on N
        </text>
      </g>

      <Arrow
        x1={160}
        y1={270}
        x2={252}
        y2={270}
        progress={arrowT}
        stroke={ROLE_TONE.nucleophile}
      />
      <ElectronPacket p0={{ x: 162, y: 270 }} p1={{ x: 246, y: 270 }} phase={packetPhase} />
      <text x={206} y={248} textAnchor="middle" fontSize={SECONDARY} fill={ROLE_TONE.nucleophile}>
        {cActive ? `${KCN_ROW.reagent}, through C` : `${AGCN_ROW.reagent}, through N`}
      </text>
      <SkeletalFormula graph={SUB_GRAPH} scale={38} x={100} y={270} />
      <SkeletalFormula graph={productGraph} scale={38} x={380} y={270} />
      <text x={380} y={322} textAnchor="middle" fontSize={MAIN} fill="var(--fg)">
        {product.name ?? 'isocyanide'}
      </text>
      <text x={380} y={342} textAnchor="middle" fontSize={SECONDARY} fill="var(--fg-muted)">
        {`${formulaUnicode(product.formula)} · ${activeRow.productClass.toLowerCase()}`}
      </text>
      <Caption>
        {cActive
          ? 'With KCN the carbon end attacks, giving a nitrile.'
          : 'With AgCN the nitrogen end attacks, giving an isocyanide.'}
      </Caption>
    </g>
  )
}

function StepIsocyanide({ progress, cycle, reducedMotion, activeAmbident, onSelectAmbident }: StepViewProps) {
  const choice: CyanideChoice = activeAmbident === 'kcn' ? 'kcn' : 'agcn'
  const cActive = choice === 'kcn'
  const nActive = choice === 'agcn'
  const lineT = smooth01(segmentProgress(progress, 0.08, 0.85))
  const packetPhase = reducedMotion ? 0.5 : cycle

  return (
    <g>
      <text x={W / 2} y={34} textAnchor="middle" fontSize={MAIN} fill="var(--fg)">
        Same ion, other end: AgCN attacks through N
      </text>

      <g className={motionStyles.clickable} onClick={() => onSelectAmbident('kcn')} opacity={cActive ? 1 : 0.52}>
        <Arrow
          x1={250}
          y1={76}
          x2={172}
          y2={112}
          progress={lineT}
          stroke={cActive ? ROLE_TONE.nucleophile : 'var(--fg-muted)'}
        />
        <text x={198} y={84} textAnchor="end" fontSize={SECONDARY} fill={cActive ? ROLE_TONE.nucleophile : 'var(--fg-muted)'}>
          {KCN_ROW.reagent} (C)
        </text>
        <ElectronPacket p0={{ x: 248, y: 76 }} p1={{ x: 174, y: 110 }} phase={packetPhase} visible={cActive} />
        <SkeletalFormula graph={NITRILE_GRAPH} scale={38} x={150} y={168} />
        <text x={150} y={252} textAnchor="middle" fontSize={MAIN} fill="var(--fg)">
          {NITRILE.name}
        </text>
        <text x={150} y={274} textAnchor="middle" fontSize={SECONDARY} fill="var(--fg-muted)">
          {`${formulaUnicode(NITRILE.formula)} · ${KCN_ROW.productClass.toLowerCase()}`}
        </text>
      </g>

      <text x={290} y={172} textAnchor="middle" fontSize={MAIN + 4} fill="var(--fg-muted)">
        vs
      </text>

      <g className={motionStyles.clickable} onClick={() => onSelectAmbident('agcn')} opacity={nActive ? 1 : 0.52}>
        <Arrow
          x1={330}
          y1={76}
          x2={408}
          y2={112}
          progress={lineT}
          stroke={nActive ? ROLE_TONE.nucleophile : 'var(--fg-muted)'}
        />
        <text x={382} y={84} textAnchor="start" fontSize={SECONDARY} fill={nActive ? ROLE_TONE.nucleophile : 'var(--fg-muted)'}>
          {AGCN_ROW.reagent} (N)
        </text>
        <ElectronPacket p0={{ x: 332, y: 76 }} p1={{ x: 406, y: 110 }} phase={packetPhase} visible={nActive} />
        <SkeletalFormula graph={ISOCYANIDE_GRAPH} scale={38} x={430} y={168} />
        <text x={430} y={252} textAnchor="middle" fontSize={MAIN} fill="var(--fg)">
          isocyanide
        </text>
        <text x={430} y={274} textAnchor="middle" fontSize={SECONDARY} fill="var(--fg-muted)">
          {`${formulaUnicode(ISOCYANIDE.formula)} · ${AGCN_ROW.productClass.toLowerCase()}`}
        </text>
      </g>

      <text x={290} y={320} textAnchor="middle" fontSize={SECONDARY} fill="var(--fg)">
        Same atoms, same formula, joined in a different way
      </text>
      <Caption>With AgCN the nitrogen end attacks, giving an isocyanide.</Caption>
    </g>
  )
}

function StepNitrite({ progress, cycle, reducedMotion, activeAmbident, onSelectAmbident }: StepViewProps) {
  const mode: NitriteChoice = activeAmbident === 'kno2' || activeAmbident === 'agno2' ? activeAmbident : 'both'
  const oActive = mode === 'both' || mode === 'kno2'
  const nActive = mode === 'both' || mode === 'agno2'
  const arrowT = smooth01(segmentProgress(progress, 0.08, 0.85))
  const packetPhase = reducedMotion ? 0.5 : cycle

  return (
    <g>
      <text x={W / 2} y={34} textAnchor="middle" fontSize={MAIN} fill="var(--fg)">
        Nitrite: two doors
      </text>
      <SkeletalFormula graph={NITRITE_GRAPH} scale={38} x={290} y={84} showLonePairs />
      <text x={290} y={160} textAnchor="middle" fontSize={SECONDARY} fill="var(--fg-muted)">
        {`${KNO2_ROW.reagent} (O)  ·  ${AGNO2_ROW.reagent} (N)`}
      </text>

      <g className={motionStyles.clickable} onClick={() => onSelectAmbident(mode === 'kno2' ? 'both' : 'kno2')} opacity={oActive ? 1 : 0.35}>
        <Arrow
          x1={246}
          y1={172}
          x2={182}
          y2={212}
          progress={arrowT}
          stroke={oActive ? ROLE_TONE.nucleophile : 'var(--fg-muted)'}
        />
        <ElectronPacket p0={{ x: 244, y: 173 }} p1={{ x: 184, y: 210 }} phase={packetPhase} visible={oActive} />
        <text x={200} y={196} textAnchor="end" fontSize={SECONDARY} fill={ROLE_TONE.nucleophile}>
          through O
        </text>
        <SkeletalFormula graph={ETHYL_NITRITE_GRAPH} scale={38} x={140} y={250} showLonePairs />
        <text x={140} y={322} textAnchor="middle" fontSize={MAIN} fill="var(--fg)">
          {KNO2_ROW.productClass.toLowerCase()}
        </text>
        <text x={140} y={342} textAnchor="middle" fontSize={SECONDARY} fill="var(--fg-muted)">
          {`${formulaUnicode(ETHYL_NITRITE.formula)} · ${KNO2_ROW.product}`}
        </text>
      </g>

      <g className={motionStyles.clickable} onClick={() => onSelectAmbident(mode === 'agno2' ? 'both' : 'agno2')} opacity={nActive ? 1 : 0.35}>
        <Arrow
          x1={334}
          y1={172}
          x2={398}
          y2={212}
          progress={arrowT}
          stroke={nActive ? ROLE_TONE.nucleophile : 'var(--fg-muted)'}
        />
        <ElectronPacket p0={{ x: 336, y: 173 }} p1={{ x: 396, y: 210 }} phase={packetPhase} visible={nActive} />
        <text x={380} y={196} textAnchor="start" fontSize={SECONDARY} fill={ROLE_TONE.nucleophile}>
          through N
        </text>
        <SkeletalFormula graph={NITROETHANE_GRAPH} scale={38} x={440} y={250} showLonePairs />
        <text x={440} y={322} textAnchor="middle" fontSize={MAIN} fill="var(--fg)">
          {NITROETHANE.name}
        </text>
        <text x={440} y={342} textAnchor="middle" fontSize={SECONDARY} fill="var(--fg-muted)">
          {`${formulaUnicode(NITROETHANE.formula)} · ${AGNO2_ROW.productClass.toLowerCase()}`}
        </text>
      </g>
    </g>
  )
}

const STEPS = [StepSubstrate, StepApproach, StepCarousel, StepCyanide, StepIsocyanide, StepNitrite] as const

export function NucleophileSwap({ step, reducedMotion }: NucleophileSwapProps) {
  const index = Math.min(Math.max(Math.round(step), 0), STEPS.length - 1)
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const [replayTick, setReplayTick] = useState(0)
  const [ambidentOverride, setAmbidentOverride] = useState<{ step: number; choice: AmbidentChoice } | null>(null)

  const defaultAmbident: AmbidentChoice = index === 3 ? 'kcn' : index === 4 ? 'agcn' : 'both'
  const activeAmbident = ambidentOverride && ambidentOverride.step === index ? ambidentOverride.choice : defaultAmbident

  const progress = useProgressPlay(`${index}-${activeAmbident}-${replayTick}`, reducedMotion, 1.15)
  const cycle = useAmbientCycle(isActive && !reducedMotion, reducedMotion, 2.8, 0.35)

  const handleSelectAmbident = (choice: AmbidentChoice) => {
    setAmbidentOverride({ step: index, choice })
  }

  const Step = STEPS[index]

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Nucleophilic substitution on bromoethane, one Step at a time"
        className={motionStyles.scrollySvg}
        fontFamily="var(--font-sans)"
      >
        <Step
          progress={progress}
          cycle={cycle}
          reducedMotion={reducedMotion}
          activeAmbident={activeAmbident}
          onSelectAmbident={handleSelectAmbident}
        />
      </svg>

      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>
          {index === 3 || index === 4
            ? 'Toggle KCN (C-attack) or AgCN (N-attack) to compare pathways'
            : index === 5
              ? 'Toggle KNO₂ (O-attack) or AgNO₂ (N-attack) to focus a branch'
              : `Step ${index + 1} of ${STEPS.length}`}
        </p>
        <div className={motionStyles.scrollyBtnGroup}>
          {(index === 3 || index === 4) && (
            <>
              <button
                type="button"
                className={motionStyles.scrollyBtn}
                aria-pressed={activeAmbident === 'kcn'}
                onClick={() => handleSelectAmbident('kcn')}
              >
                {`${KCN_ROW.reagent} (${KCN_ROW.ambident?.attacksThrough ?? 'C'})`}
              </button>
              <button
                type="button"
                className={motionStyles.scrollyBtn}
                aria-pressed={activeAmbident === 'agcn'}
                onClick={() => handleSelectAmbident('agcn')}
              >
                {`${AGCN_ROW.reagent} (${AGCN_ROW.ambident?.attacksThrough ?? 'N'})`}
              </button>
            </>
          )}
          {index === 5 && (
            <>
              <button
                type="button"
                className={motionStyles.scrollyBtn}
                aria-pressed={activeAmbident === 'both'}
                onClick={() => handleSelectAmbident('both')}
              >
                Both
              </button>
              <button
                type="button"
                className={motionStyles.scrollyBtn}
                aria-pressed={activeAmbident === 'kno2'}
                onClick={() => handleSelectAmbident('kno2')}
              >
                {`${KNO2_ROW.reagent} (${KNO2_ROW.ambident?.attacksThrough ?? 'O'})`}
              </button>
              <button
                type="button"
                className={motionStyles.scrollyBtn}
                aria-pressed={activeAmbident === 'agno2'}
                onClick={() => handleSelectAmbident('agno2')}
              >
                {`${AGNO2_ROW.reagent} (${AGNO2_ROW.ambident?.attacksThrough ?? 'N'})`}
              </button>
            </>
          )}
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
