'use client'

import { useRef, useState, type ReactNode } from 'react'
import {
  bondAnchor,
  CurvedArrow,
  drawingFrame,
  type Frame,
  lonePairPoint,
  outwardAngle,
  type Point,
  SkeletalFormula,
} from '@/components/organic'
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
import type { MolGraph } from '@/lib/chem/molecule-graph'
import { unit8Name } from '@/lib/chem/ncert-c12-unit8-data'
import { SMath } from '@/lib/stable-math'
import { BUTENAL, CARBANION, ENOLATE, ETHANAL, GRID, GRID_NAMES, HYDROXYBUTANAL, SMILES } from './aldol-steps'

export interface AldolScrollyProps {
  /** 0-based Step index from Scrolly. */
  step: number
  reducedMotion: boolean
}

/** One viewBox for every Step, so the panel keeps its size as the reader scrolls. */
const W = 580
const H = 460
const INK = 'var(--fg)'
const MUTED = 'var(--fg-muted)'
const LABEL = 15

const STEP_HINTS = [
  'α-Carbon bears acidic α-hydrogens adjacent to the electron-withdrawing C=O',
  'HO⁻ abstracts α-H to form an enolate carbanion stabilised by resonance',
  'Carbanion α-carbon couples with a second ethanal C=O carbon',
  'Alkoxide takes H⁺ from water to yield 3-hydroxybutanal (aldol)',
  'Heating eliminates H₂O across α and β to give conjugated but-2-enal',
  'Click any cell to highlight self-aldol (diagonal) vs cross-aldol products',
] as const

interface Placed {
  graph: MolGraph
  frame: Frame
  x: number
  y: number
  scale: number
}

function place(graph: MolGraph, x: number, y: number, scale: number): Placed {
  return { graph, frame: drawingFrame(graph, scale), x, y, scale }
}

function at(m: Placed, i: number): Point {
  const p = m.frame.points[i]
  return { x: m.x + p.x, y: m.y + p.y }
}

function outward(m: Placed, i: number): number {
  return outwardAngle(m.frame.points, m.frame.adj, i)
}

function drawMolecule(m: Placed, key: string): ReactNode {
  return <SkeletalFormula key={key} graph={m.graph} scale={m.scale} x={m.x} y={m.y} showLonePairs />
}

function dot(m: Placed, i: number, fill: string, key: string, pulse = 0): ReactNode {
  const p = at(m, i)
  return (
    <g key={key}>
      <circle cx={p.x} cy={p.y} r={11 + 3 * pulse} fill={fill} fillOpacity={0.2} />
      <circle cx={p.x} cy={p.y} r={7} fill={fill} />
    </g>
  )
}

function callout(m: Placed, i: number, lines: ReadonlyArray<readonly [string, string]>, key: string, dist = 46): ReactNode {
  const p = at(m, i)
  const a = outward(m, i)
  const c = SMath.cos(a)
  const s = SMath.sin(a)
  const x = p.x + dist * c
  const y = p.y + dist * s
  const anchor = c > 0.3 ? 'start' : c < -0.3 ? 'end' : 'middle'
  const n = lines.length
  const firstDy = s < -0.3 ? -(n - 1) * 18 : s > 0.3 ? 0 : -(n - 1) * 9
  return (
    <text key={key} x={x} y={y} textAnchor={anchor} fontSize={LABEL} fontFamily="var(--font-sans)">
      {lines.map(([text, fill], k) => (
        <tspan key={k} x={x} dy={k === 0 ? firstDy : 18} fill={fill}>
          {text}
        </tspan>
      ))}
    </text>
  )
}

function waterLabel(x: number, y: number, key: string): ReactNode {
  return (
    <text key={key} x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={600} fontFamily="var(--font-sans)" fill={INK}>
      H₂O
    </text>
  )
}

function rowLabel(lines: readonly string[], x: number, y: number, key: string): ReactNode {
  return (
    <text key={key} x={x} y={y - ((lines.length - 1) * 18) / 2} dominantBaseline="central" fontSize={LABEL} fontFamily="var(--font-sans)" fill={INK}>
      {lines.map((t, k) => (
        <tspan key={k} x={x} dy={k === 0 ? 0 : 18}>
          {t}
        </tspan>
      ))}
    </text>
  )
}

function caption(x: number, y: number, text: string, key: string, fill = MUTED): ReactNode {
  return (
    <text key={key} x={x} y={y} textAnchor="middle" fontSize={LABEL} fontFamily="var(--font-sans)" fill={fill}>
      {text}
    </text>
  )
}

function arrow(from: Point, to: Point, bend: number, key: string, progress = 1): ReactNode {
  return <CurvedArrow key={key} from={from} to={to} bend={bend} progress={progress} />
}

/** Step 1: ethanal, with the α-carbon and its three α-hydrogens, and the carbonyl carbon. */
function Step1({ play, cycle }: { play: number; cycle: number }) {
  const m = place(ETHANAL, 290, 210, 140)
  const pulse = 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)
  const pLabels = smooth01(segmentProgress(play, 0.1, 0.7))
  return (
    <g>
      {drawMolecule(m, 'ethanal')}
      {dot(m, 0, ROLE_TONE.betaHydrogen, 'alpha-dot', pulse)}
      {dot(m, 1, ROLE_TONE.electrophilicCarbon, 'carbonyl', pulse)}
      <g opacity={pLabels}>
        {callout(m, 0, [['α-carbon', INK], ['3 α-H', ROLE_TONE.betaHydrogen]], 'alpha-label')}
        {callout(m, 1, [['carbonyl carbon', ROLE_TONE.electrophilicCarbon]], 'carbonyl-label')}
      </g>
      {caption(W / 2, H - 24, unit8Name(SMILES.ethanal), 'name')}
    </g>
  )
}

/** Step 2: HO⁻ takes an α-H; the carbanion and its resonance form (charge on O). */
function Step2({ play, cycle, reducedMotion }: { play: number; cycle: number; reducedMotion: boolean }) {
  const m = place(ETHANAL, 160, 220, 120)
  const a0 = outward(m, 0)
  const p0 = at(m, 0)
  const h = { x: p0.x + 44 * SMath.cos(a0), y: p0.y + 44 * SMath.sin(a0) }
  const u = { x: SMath.cos(a0), y: SMath.sin(a0) }
  const carb = place(CARBANION, 440, 300, 58)
  const enol = place(ENOLATE, 440, 120, 58)

  const tBase = smooth01(segmentProgress(play, 0, 0.35))
  const hoPos = reducedMotion
    ? { x: 62, y: 92 }
    : quadPoint({ x: 34, y: 66 }, { x: 48, y: 74 }, { x: 62, y: 92 }, tBase)
  const pBase = segmentProgress(play, 0.1, 0.52)
  const pBond = segmentProgress(play, 0.32, 0.72)
  const pRes = smooth01(segmentProgress(play, 0.52, 1))
  const resPulse = 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)

  return (
    <g>
      {drawMolecule(m, 'ethanal')}
      <line x1={p0.x + 10 * u.x} y1={p0.y + 10 * u.y} x2={p0.x + 30 * u.x} y2={p0.y + 30 * u.y} stroke={INK} strokeWidth={2} />
      <text x={h.x} y={h.y} textAnchor="middle" dominantBaseline="central" fontSize={LABEL} fontWeight={600} fontFamily="var(--font-sans)" fill={ROLE_TONE.betaHydrogen}>
        H
      </text>
      <text x={hoPos.x} y={hoPos.y} fontSize={17} fontWeight={600} fontFamily="var(--font-sans)" fill={ROLE_TONE.base}>
        HO⁻
      </text>
      {arrow({ x: 96, y: 100 }, { x: h.x - 8 * u.x, y: h.y - 8 * u.y }, -0.3, 'arrow-base', pBase)}
      {arrow(bondAnchor(p0, h, 0.5), p0, 0.35, 'arrow-bond', pBond)}
      <g opacity={pRes}>
        <g opacity={reducedMotion ? 1 : 0.72 + 0.28 * resPulse}>
          {drawMolecule(carb, 'carbanion')}
        </g>
        <g opacity={reducedMotion ? 1 : 1 - 0.28 * resPulse}>
          {drawMolecule(enol, 'enolate')}
        </g>
        <text x={at(carb, 0).x} y={at(carb, 0).y + 32} textAnchor="middle" fontSize={LABEL} fontFamily="var(--font-sans)" fill={INK}>
          CH₂
        </text>
        {caption(440, 395, 'carbanion', 'carb-cap')}
        {caption(440, 40, 'resonance form', 'enol-cap')}
        {caption(440, 212, '↔', 'resonance-sign', INK)}
      </g>
      {caption(160, 372, unit8Name(SMILES.ethanal), 'name')}
    </g>
  )
}

/** Step 3: the carbanion's lone pair attacks the carbonyl carbon of a second ethanal. */
function Step3({ play, cycle, reducedMotion }: { play: number; cycle: number; reducedMotion: boolean }) {
  const carb = place(CARBANION, 176, 220, 100)
  const second = place(ETHANAL, 424, 220, 100)
  const lp = lonePairPoint(at(carb, 0), outward(carb, 0), 20)
  const carbonyl = at(second, 1)
  const oxygen = at(second, 2)
  const pi = bondAnchor(carbonyl, oxygen, 0.5)
  const p1 = segmentProgress(play, 0.05, 0.55)
  const p2 = segmentProgress(play, 0.4, 0.88)
  const pulse = 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)

  const atkBead = quadPoint(lp, { x: (lp.x + carbonyl.x) / 2, y: Math.min(lp.y, carbonyl.y) - 64 }, carbonyl, smooth01(p1))
  const piBead = quadPoint(pi, { x: (pi.x + oxygen.x) / 2 + 16, y: (pi.y + oxygen.y) / 2 - 14 }, oxygen, smooth01(p2))

  return (
    <g>
      {drawMolecule(carb, 'carbanion')}
      {drawMolecule(second, 'second-ethanal')}
      {dot(carb, 0, ROLE_TONE.nucleophile, 'nucleophile', pulse)}
      {dot(second, 1, ROLE_TONE.electrophilicCarbon, 'electrophile', pulse)}
      {arrow(lp, carbonyl, -0.4, 'arrow-attack', p1)}
      {arrow(pi, oxygen, 0.6, 'arrow-pi', p2)}
      {!reducedMotion && p1 > 0.05 && p1 < 0.95 && <circle cx={atkBead.x} cy={atkBead.y} r={4.5} fill="var(--e-arrow)" />}
      {!reducedMotion && p2 > 0.05 && p2 < 0.95 && <circle cx={piBead.x} cy={piBead.y} r={4.5} fill="var(--e-arrow)" />}
      {caption(176, 380, 'carbanion', 'carb-cap')}
      {caption(424, 380, 'second ethanal', 'second-cap')}
      {caption(W / 2, 40, 'attack on the carbonyl carbon', 'title')}
    </g>
  )
}

/** Step 4: the aldol, 3-hydroxybutanal, with α- and β-carbons labelled; a proton from water. */
function Step4({ play, reducedMotion }: { play: number; reducedMotion: boolean }) {
  const m = place(HYDROXYBUTANAL, 230, 210, 100)
  const betaO = at(m, 2)
  const pProt = segmentProgress(play, 0.08, 0.65)
  const pLabels = smooth01(segmentProgress(play, 0.4, 0.95))
  const proton = quadPoint({ x: 484, y: 140 }, { x: (484 + betaO.x) / 2, y: 92 }, betaO, smooth01(pProt))

  return (
    <g>
      {drawMolecule(m, 'aldol')}
      {!reducedMotion && pProt > 0.05 && pProt < 0.95 && (
        <g>
          <circle cx={proton.x} cy={proton.y} r={9} fill="var(--accent)" fillOpacity={0.22} />
          <circle cx={proton.x} cy={proton.y} r={4.5} fill="var(--accent)" />
        </g>
      )}
      <g opacity={pLabels}>
        {callout(m, 3, [['α-carbon', INK]], 'alpha-label')}
        {callout(m, 1, [['β-carbon', INK]], 'beta-label')}
      </g>
      {waterLabel(500, 140, 'water')}
      {caption(500, 230, 'proton from H₂O', 'water-cap')}
      {caption(230, 380, unit8Name(SMILES.hydroxybutanal), 'name')}
    </g>
  )
}

/** Step 5: heat; water leaves and but-2-enal forms with the C=C between α and β. */
function Step5({ play, cycle, reducedMotion }: { play: number; cycle: number; reducedMotion: boolean }) {
  const left = place(HYDROXYBUTANAL, 118, 200, 56)
  const right = place(BUTENAL, 406, 200, 56)
  const pArrow = segmentProgress(play, 0.05, 0.45)
  const pProd = smooth01(segmentProgress(play, 0.4, 0.92))
  const ax = lerp(240, 280, pArrow)
  return (
    <g>
      {drawMolecule(left, 'aldol')}
      <g opacity={pArrow > 0.05 ? 1 : 0}>
        <line x1={240} y1={200} x2={ax} y2={200} stroke={INK} strokeWidth={2} />
        {pArrow > 0.7 && <path d="M 292 200 L 282 194 L 282 206 Z" fill={INK} />}
      </g>
      {caption(260, 186, 'heat', 'heat', INK)}
      {caption(118, 360, unit8Name(SMILES.hydroxybutanal), 'name-left')}
      <g opacity={pProd}>
        {drawMolecule(right, 'butenal')}
        {caption(406, 360, unit8Name(SMILES.butenal), 'name-right')}
        <text x={406} y={305} textAnchor="middle" fontSize={17} fontWeight={600} fontFamily="var(--font-sans)" fill={INK}>
          + H₂O
        </text>
        {!reducedMotion &&
          pProd > 0.6 &&
          [0, 1, 2].map((i) => {
            const t = (cycle + i * 0.33) % 1
            const op = t < 0.2 ? t / 0.2 : t > 0.8 ? (1 - t) / 0.2 : 1
            return (
              <circle
                key={i}
                cx={446 + i * 11 + SMath.sin(t * Math.PI * 2) * 2}
                cy={306 - t * 26}
                r={3}
                fill="var(--accent)"
                fillOpacity={0.28 * op}
                stroke="var(--accent)"
                strokeWidth={1.1}
                strokeOpacity={0.8 * op}
              />
            )
          })}
      </g>
      {caption(W / 2, 40, 'water leaves: C=C forms between α and β', 'title')}
    </g>
  )
}

/** Step 6: 2 × 2 grid of the four aldol products from propanal and 2-methylpropanal. */
function Step6({
  play,
  selectedCell,
  onSelectCell,
  reducedMotion,
}: {
  play: number
  selectedCell: number | null
  onSelectCell: (idx: number) => void
  reducedMotion: boolean
}) {
  const cols = [196, 436]
  const rows = [130, 334]
  const nameY = [207, 396]
  const cells = GRID.map((c, k) => ({ graph: c.graph, x: cols[k % 2], y: rows[Math.floor(k / 2)], nameY: nameY[Math.floor(k / 2)] }))
  return (
    <g>
      {caption(cols[0], 32, 'propanal', 'col-0')}
      {caption(cols[1], 32, '2-methylpropanal', 'col-1')}
      {rowLabel(['propanal'], 12, rows[0] - 14, 'row-0')}
      {rowLabel(['2-methyl', 'propanal'], 12, rows[1] - 14, 'row-1')}
      {cells.map((c, k) => {
        const m = place(c.graph, c.x, c.y - 14, 40)
        const cellOp = reducedMotion ? 1 : lerp(0.15, 1, smooth01(segmentProgress(play, k * 0.16, k * 0.16 + 0.42)))
        const isSelected = selectedCell === k
        const isCross = k === 1 || k === 2
        const dim = selectedCell !== null && !isSelected
        return (
          <g
            key={k}
            opacity={dim ? 0.42 : cellOp}
            className={motionStyles.clickable}
            onClick={() => onSelectCell(k)}
          >
            <rect
              x={c.x - 102}
              y={c.y - 74}
              width={204}
              height={166}
              rx={10}
              fill={isSelected ? 'var(--accent)' : 'transparent'}
              fillOpacity={isSelected ? 0.08 : 0}
              stroke={isSelected ? (isCross ? 'var(--accent)' : 'var(--fg-muted)') : 'transparent'}
              strokeWidth={1.5}
            />
            {drawMolecule(m, `cell-${k}`)}
            {/* Two lines ("3-hydroxy-" / the rest), so neighbouring names in a row cannot run together. */}
            {caption(c.x, c.nameY, GRID_NAMES[k].slice(0, GRID_NAMES[k].indexOf('-', 2) + 1), `name-${k}a`, INK)}
            {caption(c.x, c.nameY + 17, GRID_NAMES[k].slice(GRID_NAMES[k].indexOf('-', 2) + 1), `name-${k}b`, INK)}
          </g>
        )
      })}
      {caption(W / 2, H - 14, 'Across: forms the carbanion. Down: is attacked.', 'legend')}
    </g>
  )
}

export function AldolScrolly({ step, reducedMotion }: AldolScrollyProps) {
  const index = Math.min(5, Math.max(0, Math.round(step)))
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const [replayTick, setReplayTick] = useState(0)
  const [cellState, setCellState] = useState<{ step: number; cell: number | null }>({ step: -1, cell: null })

  const selectedCell = cellState.step === index ? cellState.cell : null
  const play = useProgressPlay(`${index}-${replayTick}`, reducedMotion, 1.2)
  const cycle = useAmbientCycle(isActive && !reducedMotion, reducedMotion, 2.9, 0.35)

  const handleSelectCell = (k: number) => {
    setCellState((prev) => {
      const cur = prev.step === index ? prev.cell : null
      return { step: index, cell: cur === k ? null : k }
    })
  }

  const hint =
    index === 5 && selectedCell !== null
      ? `${selectedCell === 0 || selectedCell === 3 ? 'Self-aldol' : 'Cross-aldol'}: ${GRID_NAMES[selectedCell]}`
      : STEP_HINTS[index]

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        role="img"
        aria-label={`Aldol drawing, Step ${index + 1}`}
        className={motionStyles.scrollySvg}
      >
        {index === 0 && <Step1 play={play} cycle={cycle} />}
        {index === 1 && <Step2 play={play} cycle={cycle} reducedMotion={reducedMotion} />}
        {index === 2 && <Step3 play={play} cycle={cycle} reducedMotion={reducedMotion} />}
        {index === 3 && <Step4 play={play} reducedMotion={reducedMotion} />}
        {index === 4 && <Step5 play={play} cycle={cycle} reducedMotion={reducedMotion} />}
        {index === 5 && (
          <Step6
            play={play}
            selectedCell={selectedCell}
            onSelectCell={handleSelectCell}
            reducedMotion={reducedMotion}
          />
        )}
      </svg>

      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>{hint}</p>
        <div className={motionStyles.scrollyBtnGroup}>
          <button type="button" className={motionStyles.scrollyBtn} onClick={() => setReplayTick((t) => t + 1)}>
            Replay aldol
          </button>
        </div>
      </div>
    </div>
  )
}
