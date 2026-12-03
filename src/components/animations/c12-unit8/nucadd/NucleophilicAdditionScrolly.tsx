'use client'

import { useRef, useState, type ReactNode } from 'react'
import { bondAnchor, CurvedArrow, drawingFrame, lonePairPoint, outwardAngle, type Point, SkeletalFormula } from '@/components/organic'
import { ROLE_TONE } from '@/components/vocab/organic6'
import { useIsActive } from '@/components/simulation/useIsActive'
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
import { parseSmiles } from '@/lib/chem/molecule-parse'
import { SMath } from '@/lib/stable-math'
import {
  ADDUCT_TEXT,
  ALKOXIDE_O,
  CYANIDE_TEXT,
  CYANOHYDRIN_SMILES,
  ETHANAL_CARBONYL_C,
  ETHANAL_O,
  ETHANAL_SMILES,
  NUC_ADD_BEATS,
  type NucAddBeat,
  PROPANONE_CARBONYL_C,
  PROPANONE_METHYLS,
  PROPANONE_SMILES,
  TETRAHEDRAL_ALKOXIDE_SMILES,
} from './nucleophilic-addition-steps'

export interface NucleophilicAdditionScrollyProps {
  /** 0-based Step index from Scrolly. */
  step: number
  reducedMotion?: boolean
}

/** One viewBox for every Step, so the panel keeps its size as the reader scrolls. */
const W = 580
const H = 480
const SCALE = 72
const INK = 'var(--fg)'
const MUTED = 'var(--fg-muted)'
const NUCLEOPHILE = ROLE_TONE.nucleophile
const ARROW_GAP = 10

const STEP_HINTS: Record<NucAddBeat, string> = {
  approach: 'Planar sp² carbonyl invites perpendicular nucleophile approach',
  'curved-arrows': 'Two electron-pair shifts: C–Nu forms, C=O π bond breaks to O⁻',
  alkoxide: 'Carbonyl carbon rehybridises from sp² (120°) to tetrahedral sp³ (109.5°)',
  protonation: 'Alkoxide O⁻ captures H⁺ from H–A to give the neutral cyanohydrin',
  'aldehyde-vs-ketone': 'Click ethanal or propan-2-one to compare steric & inductive effects',
  'named-additions': 'HCN addition goes to completion; NaHSO₃ addition is an equilibrium',
}

/** Absolute position of atom `i` of a SMILES drawn with its centre at (cx, cy). */
function atomAt(smiles: string, scale: number, cx: number, cy: number, i: number): Point {
  const f = drawingFrame(parseSmiles(smiles), scale)
  return { x: cx + f.points[i].x, y: cy + f.points[i].y }
}

/** A point a little outside atom `i`, along the direction its bonds leave free: the lone pair. */
function lonePairAt(smiles: string, scale: number, cx: number, cy: number, i: number, radius = 0.5 * scale): Point {
  const f = drawingFrame(parseSmiles(smiles), scale)
  const th = outwardAngle(f.points, f.adj, i)
  const p = lonePairPoint(f.points[i], th, radius)
  return { x: cx + p.x, y: cy + p.y }
}

/** Moves `to` back along the line from `from` by `gap` pixels, so a line stops short of a label. */
function stopShort(from: Point, to: Point, gap: number): Point {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const d = Math.hypot(dx, dy) || 1
  return { x: to.x - (dx / d) * gap, y: to.y - (dy / d) * gap }
}

function Label({
  x,
  y,
  children,
  fill = INK,
  size = 18,
  anchor = 'middle',
  weight,
}: {
  x: number
  y: number
  children: ReactNode
  fill?: string
  size?: number
  anchor?: 'start' | 'middle' | 'end'
  weight?: number
}) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={weight} fontFamily="var(--font-sans)" fill={fill}>
      {children}
    </text>
  )
}

function Caption({ children }: { children: ReactNode }) {
  return (
    <Label x={W / 2} y={H - 22} fill={MUTED} size={18}>
      {children}
    </Label>
  )
}

/** Dashed line for a nucleophile still on its way in. */
function Approach({ from, to, animated = false }: { from: Point; to: Point; animated?: boolean }) {
  const end = stopShort(from, to, 16)
  return (
    <line
      x1={from.x}
      y1={from.y}
      x2={end.x}
      y2={end.y}
      stroke={NUCLEOPHILE}
      strokeWidth={2}
      strokeDasharray="5 5"
      className={animated ? motionStyles.flowDash : undefined}
    />
  )
}

/** Short straight arrow for electron release: a line with a full head at `to`. */
function PushArrow({ from, to, progress = 1 }: { from: Point; to: Point; progress?: number }) {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const d = Math.hypot(dx, dy) || 1
  const ux = dx / d
  const uy = dy / d
  const p = Math.min(1, Math.max(0.05, progress))
  const curTo = { x: lerp(from.x, to.x, p), y: lerp(from.y, to.y, p) }
  const bx = curTo.x - ux * 11
  const by = curTo.y - uy * 11
  const head = `${curTo.x},${curTo.y} ${bx - uy * 5},${by + ux * 5} ${bx + uy * 5},${by - ux * 5}`
  return (
    <g stroke="var(--e-arrow)" fill="var(--e-arrow)" opacity={Math.min(1, p * 1.4)}>
      <line x1={from.x} y1={from.y} x2={bx} y2={by} strokeWidth={2} />
      <polygon points={head} stroke="none" />
    </g>
  )
}

/** Reaction arrow drawn with a plain line; `equilibrium` draws the two opposed harpoons of an equilibrium (horizontal only). */
function ReactionArrow({
  x1,
  y1,
  x2,
  y2,
  equilibrium = false,
  progress = 1,
}: {
  x1: number
  y1: number
  x2: number
  y2: number
  equilibrium?: boolean
  progress?: number
}) {
  const p = Math.min(1, Math.max(0, progress))
  if (equilibrium) {
    const curX2 = lerp(x1 + 8, x2, p)
    const head = (tip: number, dir: 1 | -1, yy: number) => {
      const bx = tip - 11 * dir
      return `M${bx},${yy - 6} L${tip},${yy} L${bx},${yy + 6}`
    }
    return (
      <g stroke={INK} strokeWidth={2} fill="none" strokeLinecap="round" opacity={p > 0.05 ? 1 : 0}>
        <line x1={x1} x2={curX2 - 2} y1={y1 - 4} y2={y1 - 4} />
        {p > 0.7 && <path d={head(curX2, 1, y1 - 4)} />}
        <line x1={curX2} x2={x1 + 2} y1={y1 + 4} y2={y1 + 4} />
        {p > 0.7 && <path d={head(x1, -1, y1 + 4)} />}
      </g>
    )
  }
  const cx2 = lerp(x1, x2, p)
  const cy2 = lerp(y1, y2, p)
  const h = (tx: number, ty: number, dir: 1 | -1) => {
    const d = Math.hypot(x2 - x1, y2 - y1) || 1
    const ux = ((x2 - x1) / d) * dir
    const uy = ((y2 - y1) / d) * dir
    const bx = tx - ux * 10
    const by = ty - uy * 10
    return `${tx},${ty} ${bx - uy * 5},${by + ux * 5} ${bx + uy * 5},${by - ux * 5}`
  }
  return (
    <g stroke={INK} fill={INK} opacity={p > 0.05 ? 1 : 0}>
      <line x1={x1} y1={y1} x2={cx2} y2={cy2} strokeWidth={2} />
      {p > 0.7 && <polygon points={h(cx2, cy2, 1)} stroke="none" />}
    </g>
  )
}

function Sketch({
  smiles,
  cx,
  cy,
  scale = SCALE,
  partial,
  lonePairs = true,
  highlightAtoms,
}: {
  smiles: string
  cx: number
  cy: number
  scale?: number
  partial?: { atom: number; label: string }[]
  lonePairs?: boolean
  highlightAtoms?: number[]
}) {
  return (
    <SkeletalFormula
      graph={parseSmiles(smiles)}
      x={cx}
      y={cy}
      scale={scale}
      showLonePairs={lonePairs}
      partialCharges={partial}
      highlightAtoms={highlightAtoms}
    />
  )
}

/** Compact top-of-panel hybridisation gauge showing planar sp² -> tetrahedral sp³ rehybridisation. */
function HybridisationMeter({ sp3 }: { sp3: number }) {
  const angle = Math.round(lerp(120, 109.5, sp3) * 10) / 10
  const label = sp3 < 0.25 ? 'sp² planar' : sp3 < 0.8 ? 'rehybridising sp² → sp³' : 'sp³ tetrahedral'
  const bend = lerp(0, 14, sp3)
  return (
    <g>
      <rect x={24} y={16} width={274} height={40} rx={10} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1} />
      <text x={38} y={41} fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill={INK}>
        {`${label} · ${angle.toFixed(sp3 > 0.8 || sp3 < 0.2 ? (sp3 > 0.8 ? 1 : 0) : 1)}°`}
      </text>
      {/* Mini C-geometry schematic */}
      <g transform="translate(510 38)">
        <ellipse cx={0} cy={0} rx={36} ry={lerp(13, 6, sp3)} fill="var(--accent)" fillOpacity={lerp(0.14, 0.05, sp3)} stroke="var(--accent)" strokeOpacity={0.35} />
        <line x1={-22} y1={bend * 0.6} x2={0} y2={-bend * 0.4} stroke={INK} strokeWidth={2} />
        <line x1={22} y1={bend * 0.6} x2={0} y2={-bend * 0.4} stroke={INK} strokeWidth={2} />
        <line x1={0} y1={-bend * 0.4} x2={0} y2={-22} stroke="var(--atom-o)" strokeWidth={2.2} />
        <circle cx={0} cy={-bend * 0.4} r={4} fill="var(--accent)" />
      </g>
    </g>
  )
}

/** Step 1: ethanal in plane, cyanide ion approaching from above. */
function Approaching({ play, cycle, sp3, reducedMotion }: { play: number; cycle: number; sp3: number; reducedMotion: boolean }) {
  const c = atomAt(ETHANAL_SMILES, SCALE, 250, 270, ETHANAL_CARBONYL_C)
  const o = atomAt(ETHANAL_SMILES, SCALE, 250, 270, ETHANAL_O)
  const pulse = 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)
  const t = smooth01(play)
  const from = reducedMotion
    ? { x: 420, y: 138 }
    : quadPoint({ x: 478, y: 84 }, { x: 454, y: 112 }, { x: 420, y: 138 }, t)
  return (
    <g>
      <HybridisationMeter sp3={sp3} />
      <circle cx={c.x} cy={c.y} r={18 + 5 * pulse} fill={ROLE_TONE.electrophilicCarbon} fillOpacity={0.14} />
      <circle cx={o.x} cy={o.y} r={16 + 4 * pulse} fill="var(--atom-o)" fillOpacity={0.12} />
      <Sketch smiles={ETHANAL_SMILES} cx={250} cy={270} partial={[{ atom: ETHANAL_CARBONYL_C, label: 'δ+' }, { atom: ETHANAL_O, label: 'δ−' }]} />
      <Label x={from.x} y={from.y - 18} fill={NUCLEOPHILE} size={24}>
        {CYANIDE_TEXT}
      </Label>
      <Approach from={from} to={c} animated={!reducedMotion} />
      <Caption>Cyanide comes in above the plane</Caption>
    </g>
  )
}

/** Step 2: the two curved arrows of the addition. */
function CurvedPair({ play, sp3, reducedMotion }: { play: number; sp3: number; reducedMotion: boolean }) {
  const c = atomAt(ETHANAL_SMILES, SCALE, 250, 270, ETHANAL_CARBONYL_C)
  const o = atomAt(ETHANAL_SMILES, SCALE, 250, 270, ETHANAL_O)
  const pi = bondAnchor(c, o)
  const lp = { x: 432, y: 136 }
  const p1 = segmentProgress(play, 0.05, 0.55)
  const p2 = segmentProgress(play, 0.4, 0.9)
  const bead1 = quadPoint(lp, { x: (lp.x + c.x) / 2 - 22, y: (lp.y + c.y) / 2 - 44 }, c, smooth01(p1))
  const bead2 = quadPoint(pi, { x: (pi.x + o.x) / 2 + 16, y: (pi.y + o.y) / 2 - 18 }, o, smooth01(p2))

  return (
    <g>
      <HybridisationMeter sp3={sp3} />
      <Sketch smiles={ETHANAL_SMILES} cx={250} cy={270} partial={[{ atom: ETHANAL_CARBONYL_C, label: 'δ+' }, { atom: ETHANAL_O, label: 'δ−' }]} />
      <Label x={420} y={120} fill={NUCLEOPHILE} size={24}>
        {CYANIDE_TEXT}
      </Label>
      <CurvedArrow from={lp} to={c} bend={-0.35} gap={ARROW_GAP} progress={p1} />
      <CurvedArrow from={pi} to={o} bend={0.4} gap={ARROW_GAP} progress={p2} />
      {!reducedMotion && p1 > 0.04 && p1 < 0.96 && (
        <circle cx={bead1.x} cy={bead1.y} r={4.5} fill="var(--e-arrow)" />
      )}
      {!reducedMotion && p2 > 0.04 && p2 < 0.96 && (
        <circle cx={bead2.x} cy={bead2.y} r={4.5} fill="var(--e-arrow)" />
      )}
      <Caption>Two curved arrows, two electron pairs</Caption>
    </g>
  )
}

/** Step 3: the tetrahedral alkoxide, the carbon now sp³. */
function Alkoxide({ play, cycle, sp3 }: { play: number; cycle: number; sp3: number }) {
  const settle = lerp(0.92, 1, smooth01(play))
  const oPt = atomAt(TETRAHEDRAL_ALKOXIDE_SMILES, SCALE, 250, 270, ALKOXIDE_O)
  const pulse = 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)
  return (
    <g>
      <HybridisationMeter sp3={sp3} />
      <circle cx={oPt.x} cy={oPt.y} r={18 + 5 * pulse} fill="var(--atom-o)" fillOpacity={0.14} />
      <g transform={`translate(250 270) scale(${settle}) translate(-250 -270)`}>
        <Sketch smiles={TETRAHEDRAL_ALKOXIDE_SMILES} cx={250} cy={270} highlightAtoms={[1]} />
      </g>
      <Caption>sp³ carbon: four single bonds, O⁻ on the carbon</Caption>
    </g>
  )
}

/** Step 4: O⁻ takes the proton from H–A; A⁻ leaves; the neutral product forms. */
function Protonation({ play, reducedMotion }: { play: number; reducedMotion: boolean }) {
  const alk = { cx: 170, cy: 220, scale: 64 }
  const lp = lonePairAt(TETRAHEDRAL_ALKOXIDE_SMILES, alk.scale, alk.cx, alk.cy, ALKOXIDE_O, 0.42 * alk.scale)
  const h = { x: 380, y: 112 }
  const a = { x: 500, y: 112 }
  const p1 = segmentProgress(play, 0.05, 0.48)
  const p2 = segmentProgress(play, 0.3, 0.72)
  const pArrow = segmentProgress(play, 0.45, 0.8)
  const pProd = smooth01(segmentProgress(play, 0.58, 1))
  const hHop = segmentProgress(play, 0.25, 0.72)
  const proton = quadPoint(h, { x: (h.x + lp.x) / 2, y: h.y - 34 }, lp, smooth01(hHop))

  return (
    <g>
      <Sketch smiles={TETRAHEDRAL_ALKOXIDE_SMILES} cx={alk.cx} cy={alk.cy} scale={alk.scale} />
      <Label x={h.x} y={h.y + 6} size={22}>
        H
      </Label>
      <line x1={h.x + 14} y1={h.y} x2={a.x - 14} y2={a.y} stroke={INK} strokeWidth={2} opacity={lerp(1, 0.35, hHop)} />
      <Label x={a.x} y={a.y + 6} size={22}>
        A
      </Label>
      <CurvedArrow from={lp} to={{ x: h.x - 6, y: h.y - 14 }} bend={0.3} gap={6} progress={p1} />
      <CurvedArrow from={bondAnchor({ x: h.x + 14, y: h.y }, { x: a.x - 14, y: a.y })} to={{ x: a.x - 8, y: a.y - 12 }} bend={0.6} gap={2} progress={p2} />
      {!reducedMotion && hHop > 0.04 && hHop < 0.96 && (
        <g>
          <circle cx={proton.x} cy={proton.y} r={9} fill="var(--accent)" fillOpacity={0.22} />
          <circle cx={proton.x} cy={proton.y} r={4.5} fill="var(--accent)" />
        </g>
      )}
      <ReactionArrow x1={230} y1={350} x2={330} y2={350} progress={pArrow} />
      <g opacity={pProd} transform={`translate(${lerp(-14, 0, pProd)} 0)`}>
        <Sketch smiles={CYANOHYDRIN_SMILES} cx={440} cy={350} scale={58} />
        <Label x={543} y={356} size={18}>
          + A⁻
        </Label>
      </g>
      <Caption>Neutral product: CH₃CH(OH)CN</Caption>
    </g>
  )
}

/** Step 5: ethanal (one CH₃) against propan-2-one (two CH₃) with reactivity comparison bars. */
function AldehydeVsKetone({
  play,
  cycle,
  focus,
  onPick,
  reducedMotion,
}: {
  play: number
  cycle: number
  focus: 'both' | 'ethanal' | 'propanone'
  onPick: (pick: 'ethanal' | 'propanone') => void
  reducedMotion: boolean
}) {
  const eC = atomAt(ETHANAL_SMILES, 64, 150, 265, ETHANAL_CARBONYL_C)
  const eMe = atomAt(ETHANAL_SMILES, 64, 150, 265, 0)
  const kC = atomAt(PROPANONE_SMILES, 64, 430, 265, PROPANONE_CARBONYL_C)
  const kM = PROPANONE_METHYLS.map((i) => atomAt(PROPANONE_SMILES, 64, 430, 265, i))

  const bar1 = lerp(0, 290, smooth01(segmentProgress(play, 0.08, 0.72)))
  const bar2 = lerp(0, 118, smooth01(segmentProgress(play, 0.18, 0.82)))
  const pushP = smooth01(segmentProgress(play, 0.15, 0.8))
  const pulse = 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)

  return (
    <g>
      {/* Relative reactivity comparison bars */}
      <Label x={165} y={40} anchor="end" size={15} fill={focus === 'propanone' ? MUTED : INK} weight={600}>
        Ethanal
      </Label>
      <rect x={178} y={24} width={296} height={20} rx={6} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1} />
      <rect x={178} y={24} width={bar1} height={20} rx={6} fill="var(--accent)" opacity={focus === 'propanone' ? 0.35 : 0.85} />
      <Label x={486} y={40} anchor="start" size={15} fill="var(--accent-ink)">
        faster
      </Label>

      <Label x={165} y={72} anchor="end" size={15} fill={focus === 'ethanal' ? MUTED : INK} weight={600}>
        Propan-2-one
      </Label>
      <rect x={178} y={56} width={296} height={20} rx={6} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1} />
      <rect x={178} y={56} width={bar2} height={20} rx={6} fill="var(--fg-muted)" opacity={focus === 'ethanal' ? 0.35 : 0.75} />
      <Label x={486} y={72} anchor="start" size={15} fill={MUTED}>
        slower
      </Label>

      {/* Left clickable group: Ethanal */}
      <g
        className={motionStyles.clickable}
        opacity={focus === 'propanone' ? 0.42 : 1}
        onClick={() => onPick('ethanal')}
      >
        <rect x={28} y={120} width={244} height={314} rx={12} fill="transparent" stroke={focus === 'ethanal' ? 'var(--accent)' : 'transparent'} strokeWidth={1.5} />
        <Sketch smiles={ETHANAL_SMILES} cx={150} cy={265} scale={64} />
        <Label x={150} y={388} fill={NUCLEOPHILE} size={22}>
          {CYANIDE_TEXT}
        </Label>
        <Approach from={{ x: 150, y: 370 }} to={eC} animated={!reducedMotion} />
        <PushArrow from={stopShort(eC, eMe, 16)} to={stopShort(eMe, eC, 16)} progress={pushP} />
        <Label x={150} y={422} fill={MUTED} size={17}>
          one CH₃, one H
        </Label>
      </g>

      {/* Right clickable group: Propan-2-one */}
      <g
        className={motionStyles.clickable}
        opacity={focus === 'ethanal' ? 0.42 : 1}
        onClick={() => onPick('propanone')}
      >
        <rect x={308} y={120} width={244} height={314} rx={12} fill="transparent" stroke={focus === 'propanone' ? 'var(--accent)' : 'transparent'} strokeWidth={1.5} />
        {kM.map((m, i) => (
          <circle key={`steric-${i}`} cx={m.x} cy={m.y} r={24 + 3 * pulse} fill="var(--delta-plus)" fillOpacity={0.1} />
        ))}
        <Sketch smiles={PROPANONE_SMILES} cx={430} cy={265} scale={64} />
        <Label x={430} y={388} fill={NUCLEOPHILE} size={22}>
          {CYANIDE_TEXT}
        </Label>
        <Approach from={{ x: 430, y: 370 }} to={kC} animated={!reducedMotion} />
        {kM.map((m, i) => (
          <PushArrow key={i} from={stopShort(kC, m, 16)} to={stopShort(m, kC, 16)} progress={pushP} />
        ))}
        <Label x={430} y={422} fill={MUTED} size={17}>
          crowded
        </Label>
      </g>

      <Caption>Two CH₃ groups block the approach to the ketone</Caption>
    </g>
  )
}

/** Step 6: the two named additions, one above the other. */
function NamedAdditions({ play }: { play: number }) {
  const pTopArrow = segmentProgress(play, 0.05, 0.45)
  const pTopProd = smooth01(segmentProgress(play, 0.3, 0.65))
  const pBotArrow = segmentProgress(play, 0.35, 0.75)
  const pBotProd = smooth01(segmentProgress(play, 0.6, 0.95))

  return (
    <g>
      <Sketch smiles={ETHANAL_SMILES} cx={110} cy={130} scale={46} />
      <ReactionArrow x1={180} y1={130} x2={360} y2={130} progress={pTopArrow} />
      <Label x={270} y={112} size={18}>
        HCN, base
      </Label>
      <g opacity={pTopProd} transform={`translate(${lerp(-12, 0, pTopProd)} 0)`}>
        <Sketch smiles={CYANOHYDRIN_SMILES} cx={440} cy={130} scale={46} />
      </g>

      <Sketch smiles={ETHANAL_SMILES} cx={110} cy={330} scale={46} />
      <ReactionArrow x1={180} y1={330} x2={330} y2={330} equilibrium progress={pBotArrow} />
      <Label x={255} y={312} size={18}>
        NaHSO₃
      </Label>
      <g opacity={pBotProd} transform={`translate(${lerp(-12, 0, pBotProd)} 0)`}>
        <Label x={456} y={336} size={18}>
          {ADDUCT_TEXT}
        </Label>
      </g>
      <Caption>Nucleophile first, then a proton</Caption>
    </g>
  )
}

export function NucleophilicAdditionScrolly({ step, reducedMotion = false }: NucleophilicAdditionScrollyProps) {
  const index = Math.min(NUC_ADD_BEATS.length - 1, Math.max(0, Math.round(step)))
  const beat = NUC_ADD_BEATS[index]
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const [replayTick, setReplayTick] = useState(0)
  const [focusState, setFocusState] = useState<{ step: number; mode: 'both' | 'ethanal' | 'propanone' }>({
    step: -1,
    mode: 'both',
  })

  const focus = focusState.step === index ? focusState.mode : 'both'
  const targetSp3 = index === 0 ? 0 : index === 1 ? 0.35 : 1
  const { sp3 } = useTween({ sp3: targetSp3 }, reducedMotion, 0.75, 'power2.inOut')
  const play = useProgressPlay(`${index}-${replayTick}`, reducedMotion, 1.15)
  const cycle = useAmbientCycle(isActive && !reducedMotion, reducedMotion, 2.8, 0.35)

  const handlePick = (pick: 'ethanal' | 'propanone') => {
    setFocusState((prev) => {
      const cur = prev.step === index ? prev.mode : 'both'
      return { step: index, mode: cur === pick ? 'both' : pick }
    })
  }

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Nucleophilic addition to the carbonyl group, Step ${index + 1} of ${NUC_ADD_BEATS.length}`}
        data-step={index}
        className={motionStyles.scrollySvg}
      >
        {beat === 'approach' && <Approaching play={play} cycle={cycle} sp3={sp3} reducedMotion={reducedMotion} />}
        {beat === 'curved-arrows' && <CurvedPair play={play} sp3={sp3} reducedMotion={reducedMotion} />}
        {beat === 'alkoxide' && <Alkoxide play={play} cycle={cycle} sp3={sp3} />}
        {beat === 'protonation' && <Protonation play={play} reducedMotion={reducedMotion} />}
        {beat === 'aldehyde-vs-ketone' && (
          <AldehydeVsKetone play={play} cycle={cycle} focus={focus} onPick={handlePick} reducedMotion={reducedMotion} />
        )}
        {beat === 'named-additions' && <NamedAdditions play={play} />}
      </svg>

      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>{STEP_HINTS[beat]}</p>
        <div className={motionStyles.scrollyBtnGroup}>
          <button type="button" className={motionStyles.scrollyBtn} onClick={() => setReplayTick((t) => t + 1)}>
            Replay attack
          </button>
        </div>
      </div>
    </div>
  )
}
