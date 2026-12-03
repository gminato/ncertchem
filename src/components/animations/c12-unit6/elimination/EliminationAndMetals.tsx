'use client'

import React, { useRef, useState } from 'react'
import { CurvedArrow, SkeletalFormula, skeletalFrame } from '@/components/organic'
import { adjacency } from '@/components/organic/layout'
import type { Frame } from '@/components/organic/frame'
import { HALOGEN_TONE, ROLE_TONE } from '@/components/vocab/organic6'
import { formulaUnicode } from '@/lib/chem/haloalkanes'
import type { MolGraph } from '@/lib/chem/molecule-graph'
import { parseSmiles } from '@/lib/chem/molecule-parse'
import { SMath } from '@/lib/stable-math'
import {
  lerp,
  segmentProgress,
  useAmbientCycle,
  useProgressPlay,
  useTween,
} from '@/components/animations/c12-unit6/scrolly-motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  BROMOETHANE_SMILES,
  BUTANE_SMILES,
  FACTS,
  SUBSTRATE_SMILES,
  substrateSites,
  zaitsevRows,
  type ZaitsevRow,
} from './elimination-steps'

export interface EliminationAndMetalsProps {
  step: number
  reducedMotion: boolean
}

const W = 580
const H = 470
const FONT = 'var(--font-sans)'
const MUTED = 'var(--fg-muted)'
const INK = 'var(--fg)'
const BOND = 'var(--bond)'
const MG = 'var(--metal-mg)'
const NA = 'var(--metal-generic)'
const DELTA_PLUS = 'var(--delta-plus)'
const DELTA_MINUS = 'var(--delta-minus)'

interface Pt {
  x: number
  y: number
}

/** A skeletal drawing placed on the panel, with the geometry the overlays need. */
interface Mol {
  g: MolGraph
  scale: number
  x: number
  y: number
  frame: Frame
  adj: number[][]
}

function mol(g: MolGraph, scale: number, x: number, y: number): Mol {
  return { g, scale, x, y, frame: skeletalFrame(g, scale), adj: adjacency(g) }
}

/** Absolute panel position of an atom. */
function at(m: Mol, i: number): Pt {
  return { x: m.x + m.frame.points[i].x, y: m.y + m.frame.points[i].y }
}

/** A point d units away from atom i, pointing away from its neighbours. */
function out(m: Mol, i: number, d: number): Pt {
  const p = at(m, i)
  const nb = m.adj[i]
  let sx = 0
  let sy = 0
  for (const n of nb) {
    const q = at(m, n)
    sx += q.x - p.x
    sy += q.y - p.y
  }
  const len = Math.hypot(sx, sy) || 1
  const ux = nb.length ? -sx / len : 0
  const uy = nb.length ? -sy / len : -1
  return { x: p.x + ux * d, y: p.y + uy * d }
}

function mid(a: Pt, b: Pt, t = 0.5): Pt {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }
}

function Title({ children }: { children: React.ReactNode }) {
  return (
    <text x={W / 2} y={40} textAnchor="middle" fontSize={20} fontWeight={600} fontFamily={FONT} fill={INK}>
      {children}
    </text>
  )
}

function Label({
  x,
  y,
  children,
  size = 16,
  fill = INK,
  anchor = 'middle',
  weight = 500,
  opacity = 1,
}: {
  x: number
  y: number
  children: React.ReactNode
  size?: number
  fill?: string
  anchor?: 'start' | 'middle' | 'end'
  weight?: number
  opacity?: number
}) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={weight} fontFamily={FONT} fill={fill} opacity={opacity}>
      {children}
    </text>
  )
}

function Ring({ p, r, tone, strokeWidth = 2.5, fillOpacity = 0.16 }: { p: Pt; r: number; tone: string; strokeWidth?: number; fillOpacity?: number }) {
  return <circle cx={p.x} cy={p.y} r={r} fill={tone} fillOpacity={fillOpacity} stroke={tone} strokeWidth={strokeWidth} />
}

function Legend({ items }: { items: { tone: string; text: string }[] }) {
  return (
    <g>
      {items.map((it, i) => {
        const y = 404 + i * 26
        return (
          <g key={it.text}>
            <circle cx={70} cy={y - 5} r={8} fill={it.tone} fillOpacity={0.5} stroke={it.tone} strokeWidth={2} />
            <Label x={90} y={y} anchor="start">
              {it.text}
            </Label>
          </g>
        )
      })}
    </g>
  )
}

/* ---------------------------------------------------------------- Step 1: name the carbons */

function StepNameCarbons({
  play,
  cycle,
  reducedMotion,
  betaFocus,
  onSelectBeta,
}: {
  play: number
  cycle: number
  reducedMotion: boolean
  betaFocus: 'both' | 'c1' | 'c3'
  onSelectBeta: (site: 'c1' | 'c3') => void
}) {
  const g = parseSmiles(SUBSTRATE_SMILES)
  const s = substrateSites(g)
  const m = mol(g, 96, 300, 230)
  const pulse = reducedMotion ? 0 : SMath.sin(cycle * Math.PI * 2) * 2.5
  const enter = segmentProgress(play, 0, 0.7)
  const c1Active = betaFocus === 'both' || betaFocus === 'c1'
  const c3Active = betaFocus === 'both' || betaFocus === 'c3'
  return (
    <g>
      <Title>2-bromopentane</Title>
      <SkeletalFormula
        graph={g}
        scale={96}
        x={300}
        y={230}
        locants={[
          { atom: s.c1, label: 'C1' },
          { atom: s.c3, label: 'C3' },
          { atom: s.c4, label: 'C4' },
          { atom: s.c5, label: 'C5' },
          { atom: s.alpha, label: 'C2' },
        ]}
      />
      <Ring p={at(m, s.alpha)} r={lerp(14, 24, enter)} tone={HALOGEN_TONE.Br} />
      <g
        className={motionStyles.clickable}
        role="button"
        tabIndex={0}
        aria-label="Spotlight C1 beta carbon (3 H)"
        onClick={() => onSelectBeta('c1')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onSelectBeta('c1')
          }
        }}
      >
        <Ring
          p={at(m, s.c1)}
          r={lerp(14, 24, enter) + (c1Active ? pulse : 0)}
          tone={ROLE_TONE.betaHydrogen}
          strokeWidth={betaFocus === 'c1' ? 3.5 : 2.5}
          fillOpacity={c1Active ? 0.2 : 0.06}
        />
      </g>
      <g
        className={motionStyles.clickable}
        role="button"
        tabIndex={0}
        aria-label="Spotlight C3 beta carbon (2 H)"
        onClick={() => onSelectBeta('c3')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onSelectBeta('c3')
          }
        }}
      >
        <Ring
          p={at(m, s.c3)}
          r={lerp(14, 24, enter) + (c3Active ? pulse : 0)}
          tone={ROLE_TONE.betaHydrogen}
          strokeWidth={betaFocus === 'c3' ? 3.5 : 2.5}
          fillOpacity={c3Active ? 0.2 : 0.06}
        />
      </g>
      <Legend
        items={[
          { tone: HALOGEN_TONE.Br, text: 'α-carbon: C2, which bears the bromine' },
          { tone: ROLE_TONE.betaHydrogen, text: 'β-carbons: C1 (3 H) and C3 (2 H)' },
          { tone: MUTED, text: 'C4 and C5 are not β-carbons, so their H stays' },
        ]}
      />
    </g>
  )
}

/* ---------------------------------------------------------------- Step 2: the base takes a proton */

function StepBase({ play, cycle, reducedMotion, spotlight }: { play: number; cycle: number; reducedMotion: boolean; spotlight: boolean }) {
  const g = parseSmiles(SUBSTRATE_SMILES)
  const s = substrateSites(g)
  const m = mol(g, 84, 290, 240)
  const alpha = at(m, s.alpha)
  const c3 = at(m, s.c3)
  const br = at(m, s.bromine)
  const cc = mid(alpha, c3)
  const dx = c3.x - alpha.x
  const dy = c3.y - alpha.y
  const len = Math.hypot(dx, dy) || 1
  let nx = -dy / len
  let ny = dx / len
  if (ny > 0) {
    nx = -nx
    ny = -ny
  }
  const off = 9
  const h = out(m, s.c3, 42)
  const h0 = out(m, s.c3, 16)
  const brOut = out(m, s.bromine, 60)
  const baseStart = { x: h.x - 40, y: h.y - 26 }
  const baseTarget = { x: h.x - 8, y: h.y - 6 }

  const pBase = segmentProgress(play, 0.02, 0.48)
  const pArrow1 = segmentProgress(play, 0.14, 0.58)
  const pPi = segmentProgress(play, 0.4, 0.8)
  const pArrow2 = segmentProgress(play, 0.5, 0.92)
  const pLeave = segmentProgress(play, 0.65, 1)

  const brDx = brOut.x - br.x
  const brDy = brOut.y - br.y
  const brLen = Math.hypot(brDx, brDy) || 1
  const brSlide = lerp(0, 12, pLeave)
  const brLabelPos = {
    x: brOut.x + (brDx / brLen) * brSlide,
    y: brOut.y + (brDy / brLen) * brSlide,
  }
  const piPulse = reducedMotion ? 0.82 : 0.65 + 0.3 * SMath.sin(cycle * Math.PI * 2)

  return (
    <g>
      <Title>Alcoholic KOH removes H and Br</Title>
      <Label x={W / 2} y={84} fill={MUTED} size={16}>
        base: KOH dissolved in alcohol
      </Label>
      <SkeletalFormula graph={g} scale={84} x={290} y={240} highlightAtoms={spotlight ? [s.alpha, s.c3] : []} />
      {pPi > 0 && (
        <line
          x1={alpha.x + nx * off}
          y1={alpha.y + ny * off}
          x2={lerp(alpha.x + nx * off, c3.x + nx * off, pPi)}
          y2={lerp(alpha.y + ny * off, c3.y + ny * off, pPi)}
          stroke={ROLE_TONE.betaHydrogen}
          strokeWidth={spotlight ? 4 : 3}
          strokeLinecap="round"
          opacity={piPulse}
        />
      )}
      <Label x={h.x} y={h.y + 6} size={18} fill={INK} weight={600}>
        H
      </Label>
      <CurvedArrow from={baseStart} to={baseTarget} bend={-0.25} kind="pair" progress={pBase} />
      <Label x={baseStart.x - 16} y={baseStart.y - 6} size={15} fill={ROLE_TONE.base} weight={600} opacity={lerp(0.45, 1, pBase)}>
        HO⁻
      </Label>
      <CurvedArrow from={h0} to={{ x: cc.x + nx * 14, y: cc.y + ny * 14 }} bend={0.35} progress={pArrow1} />
      <CurvedArrow from={mid(alpha, br, 0.55)} to={out(m, s.bromine, 38)} bend={-0.35} kind="pair" progress={pArrow2} />
      <Label x={brLabelPos.x} y={brLabelPos.y} size={18} fill={HALOGEN_TONE.Br} weight={600} anchor="start" opacity={lerp(0.35, 1, pLeave)}>
        Br⁻
      </Label>
      <Label x={W / 2} y={392} size={16} fill={INK}>
        The base takes the β-H; the π bond forms as Br⁻ leaves.
      </Label>
      <Label x={W / 2} y={418} size={16} fill={MUTED}>
        By-products: KBr and H₂O. The new double bond is C2=C3.
      </Label>
    </g>
  )
}

/* ---------------------------------------------------------------- Step 3: two alkenes, one winner */

function StepZaitsev({
  rows,
  play,
  reducedMotion,
  selectedIdx,
  onSelectIdx,
}: {
  rows: ZaitsevRow[]
  play: number
  reducedMotion: boolean
  selectedIdx: number
  onSelectIdx: (idx: number) => void
}) {
  const cols = [150, 430]
  const barWidth = 230
  const pct0 = rows[0]?.percent ?? 0
  const pct1 = rows[1]?.percent ?? 0
  const started = reducedMotion || play > 0.01
  const anim = useTween(
    {
      p0: started ? pct0 : 0,
      p1: started ? pct1 : 0,
    },
    reducedMotion,
    0.85,
  )
  const animPcts = [anim.p0, anim.p1]

  return (
    <g>
      <Title>Two alkenes, one winner</Title>
      {rows.slice(0, 2).map((row, i) => {
        const cx = cols[i]
        const g = parseSmiles(row.smiles)
        const pct = row.percent ?? 0
        const shownW = (barWidth * animPcts[i]) / 100
        const isSel = selectedIdx === i
        return (
          <g
            key={row.smiles}
            className={motionStyles.clickable}
            role="button"
            tabIndex={0}
            aria-label={`Spotlight ${row.name} (${pct} %)`}
            onClick={() => onSelectIdx(i)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onSelectIdx(i)
              }
            }}
          >
            <rect
              x={cx - 126}
              y={128}
              width={252}
              height={290}
              rx={14}
              fill={isSel ? 'var(--accent-soft)' : 'transparent'}
              fillOpacity={isSel ? 0.25 : 0}
              stroke={isSel ? 'var(--accent)' : 'var(--border)'}
              strokeWidth={isSel ? 2 : 1}
            />
            <SkeletalFormula graph={g} scale={54} x={cx} y={196} />
            <Label x={cx} y={262} size={18} weight={600}>
              {row.name}
            </Label>
            <Label x={cx} y={290} fill={MUTED}>
              {`${row.alkylGroups} alkyl group${row.alkylGroups === 1 ? '' : 's'} on C=C`}
            </Label>
            <rect x={cx - barWidth / 2} y={322} width={barWidth} height={26} rx={6} fill={INK} fillOpacity={0.08} />
            <rect
              x={cx - barWidth / 2}
              y={322}
              width={Math.max(0, shownW)}
              height={26}
              rx={6}
              fill={row.zaitsev ? ROLE_TONE.betaHydrogen : MUTED}
              fillOpacity={row.zaitsev ? 0.78 : 0.5}
            />
            <Label x={cx} y={378} size={18} weight={600}>
              {`${pct} %`}
            </Label>
            <Label x={cx} y={402} size={15} fill={MUTED}>
              {row.zaitsev ? 'Zaitsev product' : 'minor product'}
            </Label>
          </g>
        )
      })}
      <Label x={W / 2} y={446} fill={MUTED} size={15}>
        Zaitsev rule: the alkene with more alkyl groups on the C=C is major.
      </Label>
    </g>
  )
}

/* ---------------------------------------------------------------- Step 4: magnesium steps in */

function StepMagnesium({ play, cycle, reducedMotion, spotlight }: { play: number; cycle: number; reducedMotion: boolean; spotlight: boolean }) {
  const g = parseSmiles(BROMOETHANE_SMILES)
  const c = 1
  const br = 2
  const m = mol(g, 78, 210, 250)
  const ch3 = at(m, 0)
  const cPt = at(m, c)
  const brPt = at(m, br)
  const mg = out(m, c, 112)
  const len = Math.hypot(brPt.x - cPt.x, brPt.y - cPt.y) || 1
  const brEnd = { x: brPt.x - ((brPt.x - cPt.x) / len) * 20, y: brPt.y - ((brPt.y - cPt.y) / len) * 20 }

  const pApproach = segmentProgress(play, 0.04, 0.55)
  const pBonds = segmentProgress(play, 0.35, 0.82)
  const pInvert = segmentProgress(play, 0.5, 0.95)
  const mgPos = {
    x: lerp(mg.x - 44, mg.x, pApproach),
    y: lerp(mg.y + 32, mg.y, pApproach),
  }
  const glow = reducedMotion ? 0.2 : 0.16 + 0.12 * SMath.sin(cycle * Math.PI * 2)

  return (
    <g>
      <Title>Magnesium steps in</Title>
      <line x1={ch3.x} y1={ch3.y} x2={cPt.x} y2={cPt.y} stroke={BOND} strokeWidth={3.5} strokeLinecap="round" />
      <line
        x1={cPt.x}
        y1={cPt.y}
        x2={brEnd.x}
        y2={brEnd.y}
        stroke={BOND}
        strokeWidth={3}
        strokeDasharray="7 6"
        opacity={lerp(0.9, 0.65, pBonds)}
      />
      {pBonds > 0 && (
        <>
          <line
            x1={cPt.x}
            y1={cPt.y}
            x2={lerp(cPt.x, mgPos.x, pBonds)}
            y2={lerp(cPt.y, mgPos.y, pBonds)}
            stroke={BOND}
            strokeWidth={3.5}
            strokeLinecap="round"
          />
          <line
            x1={mgPos.x}
            y1={mgPos.y}
            x2={lerp(mgPos.x, brPt.x, pBonds)}
            y2={lerp(mgPos.y, brPt.y - 16, pBonds)}
            stroke={BOND}
            strokeWidth={3}
            strokeLinecap="round"
          />
        </>
      )}
      <Label x={brPt.x} y={brPt.y + 6} size={18} fill={HALOGEN_TONE.Br} weight={600}>
        Br
      </Label>
      <circle
        cx={mgPos.x}
        cy={mgPos.y}
        r={spotlight ? 28 : 24}
        fill={MG}
        fillOpacity={spotlight ? glow + 0.12 : glow}
        stroke={MG}
        strokeWidth={spotlight ? 3 : 2}
      />
      <Label x={mgPos.x} y={mgPos.y + 6} size={17} weight={600}>
        Mg
      </Label>
      <Label x={mgPos.x + 40} y={mgPos.y - 14} size={18} fill={DELTA_PLUS} weight={600} opacity={pInvert}>
        δ⁺
      </Label>
      {pInvert < 0.6 && !reducedMotion && (
        <Label x={cPt.x} y={cPt.y + 38} size={18} fill={DELTA_PLUS} weight={600} opacity={1 - pInvert / 0.6}>
          δ⁺
        </Label>
      )}
      <Label x={cPt.x} y={cPt.y + 38} size={18} fill={DELTA_MINUS} weight={600} opacity={pInvert}>
        δ⁻
      </Label>
      <Label x={brPt.x + 2} y={brPt.y + 44} size={15} fill={MUTED}>
        Mg goes in between C and Br
      </Label>
      <Label x={W / 2} y={392} size={18} weight={600}>
        CH₃CH₂MgBr: a Grignard reagent
      </Label>
      <Label x={W / 2} y={420} size={16} fill={MUTED}>
        C–Br gives way to C–Mg. The carbon is δ⁻, the magnesium δ⁺.
      </Label>
    </g>
  )
}

/* ---------------------------------------------------------------- Step 5: water undoes it */

function StepWater({ play, cycle, reducedMotion, spotlight }: { play: number; cycle: number; reducedMotion: boolean; spotlight: boolean }) {
  const row = 170
  const mgX = 250
  const ethaneName = FACTS.ethane()
  const pArrow = segmentProgress(play, 0.08, 0.65)
  const pProd = segmentProgress(play, 0.5, 0.95)
  const h2oScale = reducedMotion ? 30 : 30 + 2 * SMath.sin(cycle * Math.PI * 2)

  return (
    <g>
      <Title>Water undoes it</Title>
      <Label x={215} y={112} size={18} weight={600}>
        CH₃CH₂MgBr
      </Label>
      <Label x={70} y={row + 8} size={22} weight={600}>
        CH₃
      </Label>
      <line x1={94} y1={row} x2={134} y2={row} stroke={BOND} strokeWidth={3} strokeLinecap="round" />
      <Label x={160} y={row + 8} size={22} weight={600}>
        CH₂
      </Label>
      <line x1={184} y1={row} x2={mgX - 26} y2={row} stroke={spotlight ? DELTA_MINUS : BOND} strokeWidth={spotlight ? 4.5 : 3} strokeLinecap="round" />
      <circle cx={mgX} cy={row} r={24} fill={MG} fillOpacity={0.2} stroke={MG} strokeWidth={2} />
      <Label x={mgX} y={row + 6} size={17} weight={600}>
        Mg
      </Label>
      <line x1={mgX + 28} y1={row} x2={344} y2={row} stroke={BOND} strokeWidth={3} strokeLinecap="round" />
      <Label x={366} y={row + 6} size={17} fill={HALOGEN_TONE.Br} weight={600}>
        Br
      </Label>
      <circle cx={250} cy={290} r={h2oScale} fill={ROLE_TONE.base} fillOpacity={0.2} stroke={ROLE_TONE.base} strokeWidth={2} />
      <Label x={250} y={296} size={18} weight={600}>
        H₂O
      </Label>
      <CurvedArrow from={{ x: (184 + mgX - 26) / 2, y: row + 6 }} to={{ x: 236, y: 264 }} bend={-0.3} progress={pArrow} />
      <g opacity={pProd}>
        <Label x={170} y={350} size={26} weight={600}>
          CH₃–CH₃
        </Label>
        <Label x={170} y={390} size={18} weight={600}>
          {`${ethaneName.name} (${formulaUnicode(ethaneName.formula)})`}
        </Label>
        <Label x={450} y={330} size={18} weight={600}>
          Mg(OH)Br
        </Label>
        <Label x={450} y={356} size={15} fill={MUTED}>
          left behind
        </Label>
      </g>
      <Label x={W / 2} y={440} size={18} fill={ROLE_TONE.base} weight={600}>
        Keep it dry, or the reagent never reaches the next step.
      </Label>
    </g>
  )
}

/* ---------------------------------------------------------------- Step 6: two halves join */

function StepWurtz({ play, cycle, reducedMotion, spotlight }: { play: number; cycle: number; reducedMotion: boolean; spotlight: boolean }) {
  const bromoethane = parseSmiles(BROMOETHANE_SMILES)
  const butane = parseSmiles(BUTANE_SMILES)
  const butaneName = FACTS.butane()
  const pCouple = segmentProgress(play, 0.08, 0.65)
  const pProd = segmentProgress(play, 0.45, 0.95)
  const shift = lerp(0, 14, pCouple)
  const pulse = reducedMotion ? 0 : SMath.sin(cycle * Math.PI * 2) * 0.2

  return (
    <g>
      <Title>Two halves join</Title>
      <SkeletalFormula graph={bromoethane} scale={78} x={137 + shift} y={128} />
      <SkeletalFormula graph={bromoethane} scale={78} x={443 - shift} y={128} />
      <Label x={W / 2} y={136} size={26} weight={600}>
        +
      </Label>
      <Label x={392} y={256} size={18} fill={NA} weight={600}>
        2 Na, dry ether
      </Label>
      <line x1={290} y1={230} x2={290} y2={lerp(232, 246, pCouple)} stroke={MUTED} strokeWidth={2.5} />
      <polygon points="282,244 298,244 290,256" fill={MUTED} opacity={pCouple} />
      <g opacity={pProd}>
        <SkeletalFormula
          graph={butane}
          scale={92}
          x={290}
          y={344}
          highlightBonds={spotlight ? [1] : undefined}
        />
        {spotlight && (
          <circle
            cx={290}
            cy={344}
            r={24}
            fill="var(--accent-soft)"
            fillOpacity={0.3 + pulse}
            stroke="var(--accent)"
            strokeWidth={2}
          />
        )}
        <Label x={W / 2} y={440} size={18} weight={600}>
          {`${butaneName.name} (${formulaUnicode(butaneName.formula)}) + 2 NaBr`}
        </Label>
      </g>
      <Label x={W / 2} y={462} fill={MUTED} size={16}>
        Four carbons in the product: twice the two in each halide.
      </Label>
    </g>
  )
}

const STEP_LABELS = [
  'name the carbons',
  'base takes a proton',
  'two alkenes',
  'magnesium steps in',
  'water undoes it',
  'two halves join',
] as const

export function EliminationAndMetals({ step, reducedMotion }: EliminationAndMetalsProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const k = Math.max(0, Math.min(STEP_LABELS.length - 1, step))

  const [replayCount, setReplayCount] = useState(0)
  const [betaFocusState, setBetaFocusState] = useState<{ step: number; site: 'both' | 'c1' | 'c3' } | null>(null)
  const [zaitsevSelState, setZaitsevSelState] = useState<{ step: number; idx: number } | null>(null)
  const [spotlightState, setSpotlightState] = useState<{ step: number; on: boolean } | null>(null)

  const betaFocus = betaFocusState?.step === k ? betaFocusState.site : 'both'
  const zaitsevSel = zaitsevSelState?.step === k ? zaitsevSelState.idx : 0
  const spotlight = spotlightState?.step === k ? spotlightState.on : k === 5

  const play = useProgressPlay(`${k}-${replayCount}`, reducedMotion, 1.3)
  const cycle = useAmbientCycle(isActive, reducedMotion, 3.0, 0.35)
  const rows = zaitsevRows()

  let scene: React.ReactNode
  switch (k) {
    case 0:
      scene = (
        <StepNameCarbons
          play={play}
          cycle={cycle}
          reducedMotion={reducedMotion}
          betaFocus={betaFocus}
          onSelectBeta={(site) =>
            setBetaFocusState((prev) => ({
              step: k,
              site: prev?.step === k && prev.site === site ? 'both' : site,
            }))
          }
        />
      )
      break
    case 1:
      scene = <StepBase play={play} cycle={cycle} reducedMotion={reducedMotion} spotlight={spotlight} />
      break
    case 2:
      scene = (
        <StepZaitsev
          rows={rows}
          play={play}
          reducedMotion={reducedMotion}
          selectedIdx={zaitsevSel}
          onSelectIdx={(idx) => setZaitsevSelState({ step: k, idx })}
        />
      )
      break
    case 3:
      scene = <StepMagnesium play={play} cycle={cycle} reducedMotion={reducedMotion} spotlight={spotlight} />
      break
    case 4:
      scene = <StepWater play={play} cycle={cycle} reducedMotion={reducedMotion} spotlight={spotlight} />
      break
    default:
      scene = <StepWurtz play={play} cycle={cycle} reducedMotion={reducedMotion} spotlight={spotlight} />
  }

  const spotlightLabel =
    k === 0
      ? betaFocus === 'c3'
        ? 'Spotlight: C3 (2 H)'
        : betaFocus === 'c1'
          ? 'Spotlight: C1 (3 H)'
          : 'Compare β-carbons'
      : k <= 2
        ? 'β-elimination focus'
        : k <= 4
          ? 'Grignard polarity focus'
          : 'New C–C bond'

  const handleSpotlight = () => {
    if (k === 0) {
      const next: 'both' | 'c1' | 'c3' = betaFocus === 'both' ? 'c3' : betaFocus === 'c3' ? 'c1' : 'both'
      setBetaFocusState({ step: k, site: next })
      return
    }
    if (k === 2) {
      setZaitsevSelState({ step: k, idx: zaitsevSel === 0 ? 1 : 0 })
      return
    }
    setSpotlightState({ step: k, on: !spotlight })
  }

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        role="img"
        aria-label={STEP_LABELS[k]}
        className={motionStyles.scrollySvg}
      >
        {scene}
      </svg>
      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>
          {k === 0
            ? 'Click C1 or C3 on the chain to compare the two β-sites.'
            : k === 2
              ? 'Click either alkene card to compare the major and minor products.'
              : `Step ${k + 1} of ${STEP_LABELS.length}: ${STEP_LABELS[k]}.`}
        </p>
        <div className={motionStyles.scrollyBtnGroup}>
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            aria-pressed={k === 0 ? betaFocus !== 'both' : k === 2 ? zaitsevSel === 1 : spotlight}
            onClick={handleSpotlight}
          >
            {spotlightLabel}
          </button>
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            onClick={() => setReplayCount((c) => c + 1)}
          >
            Replay step
          </button>
        </div>
      </div>
    </div>
  )
}
