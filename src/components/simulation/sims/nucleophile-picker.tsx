'use client'

import { useId, useRef, useState, type ReactNode } from 'react'
import { Button, Segmented } from '@/components/controls'
import type { SimulationProps } from '@/components/simulation/registry'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  lerp,
  quadPoint,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
} from '@/components/animations/c12-unit6/motion'
import { SkeletalFormula, freeAngle, skeletalFrame } from '@/components/organic'
import { ROLE_TONE } from '@/components/vocab/organic6'
import { classifyHalide, formulaUnicode } from '@/lib/chem/haloalkanes'
import { parseSmiles } from '@/lib/chem/molecule-parse'
import { NCERT_TABLE_6_4 } from '@/lib/chem/ncert-c12-unit6-data'
import {
  PICKER_REAGENTS,
  PICKER_SUBSTRATES,
  findPickerReagent,
  findPickerSubstrate,
  pickerProduct,
  type PickerProduct,
} from '@/lib/chem/nucleophile-picker'
import styles from './nucleophile-picker.module.css'
import { SMath } from '@/lib/stable-math'

const VIEW_W = 560
const VIEW_H = 330
const SUB_X = 112
const PROD_X = 448
const MOL_Y = 136
/** Each drawing gets the largest scale that fits its column (labels stay at or above 0.36 x scale). */
const FIT_W = 200
const FIT_H = 130
const MIN_SCALE = 44
const MAX_SCALE = 66
const ARROW_X0 = 226
const ARROW_X1 = 312
const ARROW_MID = (ARROW_X0 + ARROW_X1) / 2

const SUBSTRATE_OPTIONS = PICKER_SUBSTRATES.map((s) => ({ value: s.id, label: s.id }))
const REAGENT_OPTIONS = PICKER_REAGENTS.map((r) => ({ id: r.id, label: reagentLabel(r.id) }))

function reagentLabel(id: string): string {
  const r = findPickerReagent(id)
  const row = NCERT_TABLE_6_4[r.row]
  return r.rPrime ? `${row.reagent} (${r.rPrime})` : row.reagent
}

function substrateClass(id: string): string {
  const s = findPickerSubstrate(id)
  const g = parseSmiles(s.smiles)
  const degree = classifyHalide(g, g.atoms.length - 1).degree
  if (degree === '1°') return 'primary (1°) haloalkane'
  if (degree === '2°') return 'secondary (2°) haloalkane'
  return 'haloalkane'
}

/** The product's name when the namer gives one, otherwise its formula (never an invented name). */
function productCaption(p: PickerProduct): string {
  return p.name ?? formulaUnicode(p.formula)
}

type Graph = Parameters<typeof skeletalFrame>[0]

function fitScale(graph: Graph): number {
  const f = skeletalFrame(graph, 100)
  const xs = f.points.map((p) => p.x)
  const ys = f.points.map((p) => p.y)
  const w = (Math.max(...xs) - Math.min(...xs)) / 100
  const h = (Math.max(...ys) - Math.min(...ys)) / 100
  const s = Math.min(FIT_W / (w + 0.5), FIT_H / (h + 0.5), MAX_SCALE)
  return Math.round(Math.max(MIN_SCALE, s))
}

function ringAt(
  points: readonly { x: number; y: number }[],
  index: number,
  tone: string,
  key: string,
  scale: number
): ReactNode {
  const p = points[index]
  return <circle key={key} className={styles.ring} cx={p.x} cy={p.y} r={0.26 * scale} fill="none" stroke={tone} strokeWidth={3} />
}

/** A tinted dot set off from an atom, in the free direction farthest from its bonds and from its charge sign. */
function attackDot(
  points: readonly { x: number; y: number }[],
  adj: number[][],
  index: number,
  tone: string,
  scale: number
): ReactNode {
  const p = points[index]
  const bonds = adj[index].map((q) => SMath.atan2(points[q].y - p.y, points[q].x - p.x))
  const charge = freeAngle(points, adj, index)
  const separation = (a: number, b: number) => {
    const d = Math.abs(a - b) % (2 * Math.PI)
    return d > Math.PI ? 2 * Math.PI - d : d
  }
  let best = -Math.PI / 2
  let bestScore = -1
  for (let k = 0; k < 12; k++) {
    const c = (k * Math.PI) / 6
    const score = Math.min(separation(c, charge), ...bonds.map((b) => separation(c, b)))
    if (score > bestScore) {
      bestScore = score
      best = c
    }
  }
  return (
    <circle
      key="attack"
      cx={p.x + SMath.cos(best) * 0.5 * scale}
      cy={p.y + SMath.sin(best) * 0.5 * scale}
      r={0.14 * scale}
      fill={tone}
    />
  )
}

export function NucleophilePicker({ reducedMotion }: SimulationProps) {
  const [substrateId, setSubstrateId] = useState(PICKER_SUBSTRATES[0].id)
  const [reagentId, setReagentId] = useState(PICKER_REAGENTS[0].id)
  const [runTick, setRunTick] = useState(0)
  const selectId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)

  const play = useProgressPlay(`${substrateId}-${reagentId}-${runTick}`, reducedMotion, 1.15)
  const cycle = useAmbientCycle(isActive && !reducedMotion, reducedMotion, 2.6, 0.35)

  const substrate = findPickerSubstrate(substrateId)
  const reagent = findPickerReagent(reagentId)
  const reagentRow = NCERT_TABLE_6_4[reagent.row]
  const product = pickerProduct(substrateId, reagentId)
  const subGraph = parseSmiles(substrate.smiles)
  const subHalogen = subGraph.atoms.length - 1
  const subScale = fitScale(subGraph)
  const prodScale = fitScale(product.graph)
  const subFrame = skeletalFrame(subGraph, subScale)
  const prodFrame = skeletalFrame(product.graph, prodScale)
  const prodBond = product.graph.bonds.findIndex(
    (b) =>
      (b.a === product.carbonIndex && b.b === product.attackIndex) ||
      (b.b === product.carbonIndex && b.a === product.attackIndex)
  )
  const subBond = subGraph.bonds.findIndex((b) => b.a === subHalogen || b.b === subHalogen)

  const attackText =
    reagent.attackAtom === null
      ? 'H⁻ replaces Br'
      : `through ${reagent.attackAtom}`
  const readoutAttack =
    reagent.attackAtom === null ? 'replaces Br with H⁻' : `attacks through ${reagent.attackAtom}`
  const partner = reagent.partner ? findPickerReagent(reagent.partner) : null
  const partnerProduct = partner ? pickerProduct(substrateId, partner.id) : null

  // Nucleophilic lone pair travelling from reagent arrow onto C(δ+) while halide leaves
  const cSub = {
    x: SUB_X + subFrame.points[product.carbonIndex].x,
    y: MOL_Y + subFrame.points[product.carbonIndex].y,
  }
  const xSub = {
    x: SUB_X + subFrame.points[subHalogen].x,
    y: MOL_Y + subFrame.points[subHalogen].y,
  }
  const arcStart = { x: ARROW_MID, y: MOL_Y - 12 }
  const arcCtrl = {
    x: (ARROW_MID + cSub.x) / 2,
    y: Math.max(36, Math.min(cSub.y, MOL_Y) - 54),
  }
  const attackT = smooth01(segmentProgress(play, 0, 0.72))
  const lonePairPt = quadPoint(arcStart, arcCtrl, cSub, attackT)

  const dx = xSub.x - cSub.x
  const dy = xSub.y - cSub.y
  const len = Math.hypot(dx, dy) || 1
  const leaveT = smooth01(segmentProgress(play, 0.32, 1))
  const leaveShift = lerp(0, 24, leaveT)
  const leavePt = {
    x: Math.min(ARROW_X0 - 18, Math.max(24, xSub.x + (dx / len) * leaveShift)),
    y: Math.min(MOL_Y + 68, Math.max(28, xSub.y + (dy / len) * leaveShift)),
  }

  const pulse = reducedMotion ? 0.45 : 0.5 + 0.5 * SMath.sin(cycle * 2 * Math.PI)
  const prodReveal = smooth01(segmentProgress(play, 0.45, 1))
  const prodBondPts =
    prodBond >= 0
      ? {
          a: {
            x: PROD_X + prodFrame.points[product.graph.bonds[prodBond].a].x,
            y: MOL_Y + prodFrame.points[product.graph.bonds[prodBond].a].y,
          },
          b: {
            x: PROD_X + prodFrame.points[product.graph.bonds[prodBond].b].x,
            y: MOL_Y + prodFrame.points[product.graph.bonds[prodBond].b].y,
          },
        }
      : null
  const prodCarbonPt = {
    x: PROD_X + prodFrame.points[product.carbonIndex].x,
    y: MOL_Y + prodFrame.points[product.carbonIndex].y,
  }

  const resWave = reducedMotion ? 0.25 : 0.5 + 0.5 * SMath.sin(cycle * 2 * Math.PI)

  return (
    <div ref={rootRef} className={styles.picker} data-testid="nucleophile-picker">
      <div className={styles.controls}>
        <Segmented label="Haloalkane" options={SUBSTRATE_OPTIONS} value={substrateId} onChange={setSubstrateId} />
        <label className={styles.field} htmlFor={selectId}>
          <span>Reagent (Table 6.4)</span>
          <select id={selectId} className={styles.select} value={reagentId} onChange={(e) => setReagentId(e.target.value)}>
            {REAGENT_OPTIONS.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <Button variant="secondary" onClick={() => setRunTick((t) => t + 1)}>
          Run substitution
        </Button>
      </div>

      <svg
        className={styles.svg}
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        role="img"
        aria-label={`${substrate.id} reacting with ${reagentRow.reagent}`}
      >
        {partner && (
          <g>
            <text x={ARROW_MID} y={24} textAnchor="middle" fontSize={15} fill={ROLE_TONE.nucleophile}>
              {`ambident: ${reagent.attackAtom} ↔ ${partner.attackAtom}`}
            </text>
            <line
              x1={ARROW_MID - 34}
              y1={40}
              x2={ARROW_MID + 34}
              y2={40}
              stroke="var(--border-strong)"
              strokeWidth={1.8}
              strokeDasharray="4 4"
            />
            <circle cx={ARROW_MID - 34} cy={40} r={4} fill={ROLE_TONE.nucleophile} />
            <circle cx={ARROW_MID + 34} cy={40} r={4} fill="var(--fg-muted)" />
            <circle
              cx={lerp(ARROW_MID - 30, ARROW_MID + 30, resWave)}
              cy={40}
              r={5.5}
              fill={ROLE_TONE.nucleophile}
              fillOpacity={0.7}
            />
          </g>
        )}

        <g className={styles.molecule}>
          <SkeletalFormula
            graph={subGraph}
            scale={subScale}
            x={SUB_X}
            y={MOL_Y}
            highlightBonds={subBond >= 0 ? [subBond] : []}
            overlay={
              <>
                {ringAt(subFrame.points, product.carbonIndex, ROLE_TONE.electrophilicCarbon, 'c', subScale)}
                {ringAt(subFrame.points, subHalogen, ROLE_TONE.leavingGroup, 'x', subScale)}
              </>
            }
          />
          <text className={styles.caption} x={SUB_X} y={MOL_Y + 116} textAnchor="middle">
            {substrate.id}
          </text>
          <text className={styles.subcaption} x={SUB_X} y={MOL_Y + 140} textAnchor="middle">
            {substrateClass(substrateId)}
          </text>
        </g>

        {/* Curved lone-pair path from reagent arrow onto C(δ+) and leaving halide badge */}
        <path
          d={`M ${arcStart.x} ${arcStart.y} Q ${arcCtrl.x} ${arcCtrl.y} ${cSub.x} ${cSub.y}`}
          fill="none"
          stroke={ROLE_TONE.nucleophile}
          strokeWidth={1.6}
          strokeDasharray="5 4"
          strokeOpacity={0.45}
        />
        <g opacity={attackT < 0.96 ? 1 : 0.65}>
          <circle cx={lonePairPt.x} cy={lonePairPt.y} r={8.5} fill={ROLE_TONE.nucleophile} fillOpacity={0.18 + 0.14 * pulse} />
          <circle cx={lonePairPt.x - 2.6} cy={lonePairPt.y - 2} r={2.3} fill={ROLE_TONE.nucleophile} />
          <circle cx={lonePairPt.x + 2.6} cy={lonePairPt.y + 2} r={2.3} fill={ROLE_TONE.nucleophile} />
        </g>
        <g opacity={0.25 + 0.75 * leaveT}>
          <circle cx={leavePt.x} cy={leavePt.y} r={10} fill={ROLE_TONE.leavingGroup} fillOpacity={0.16} />
          <text x={leavePt.x} y={leavePt.y + 5} textAnchor="middle" fontSize={14} fontWeight={600} fill={ROLE_TONE.leavingGroup}>
            {`${substrate.halogen}⁻`}
          </text>
        </g>

        <g className={styles.arrow}>
          <line x1={ARROW_X0} y1={MOL_Y} x2={ARROW_X1} y2={MOL_Y} stroke="var(--bond)" strokeWidth={3} />
          <path d={`M ${ARROW_X1 - 12} ${MOL_Y - 8} L ${ARROW_X1} ${MOL_Y} L ${ARROW_X1 - 12} ${MOL_Y + 8}`} fill="none" stroke="var(--bond)" strokeWidth={3} />
          <text className={styles.reagent} x={ARROW_MID} y={MOL_Y - 20} textAnchor="middle">
            {reagentRow.reagent}
          </text>
          <text className={styles.subcaption} x={ARROW_MID} y={MOL_Y + 26} textAnchor="middle">
            {attackText}
          </text>
        </g>

        <g className={styles.molecule} opacity={0.3 + 0.7 * prodReveal}>
          {prodBondPts ? (
            <line
              x1={prodBondPts.a.x}
              y1={prodBondPts.a.y}
              x2={prodBondPts.b.x}
              y2={prodBondPts.b.y}
              stroke={ROLE_TONE.nucleophile}
              strokeWidth={5 + 4 * pulse}
              strokeLinecap="round"
              strokeOpacity={0.18 + 0.24 * pulse * prodReveal}
            />
          ) : (
            <circle
              cx={prodCarbonPt.x}
              cy={prodCarbonPt.y}
              r={0.28 * prodScale + 4 * pulse}
              fill="none"
              stroke={ROLE_TONE.nucleophile}
              strokeWidth={2.5}
              strokeOpacity={0.35 + 0.35 * pulse}
            />
          )}
          <SkeletalFormula
            graph={product.graph}
            scale={prodScale}
            x={PROD_X}
            y={MOL_Y}
            highlightBonds={prodBond >= 0 ? [prodBond] : []}
            overlay={
              product.attackIndex === null ? null : attackDot(prodFrame.points, prodFrame.adj, product.attackIndex, ROLE_TONE.nucleophile, prodScale)
            }
          />
          <text className={styles.caption} x={PROD_X} y={MOL_Y + 116} textAnchor="middle">
            {productCaption(product)}
          </text>
          <text className={styles.subcaption} x={PROD_X} y={MOL_Y + 140} textAnchor="middle">
            {product.productClass}
          </text>
        </g>
      </svg>

      <ul className={styles.legend} aria-label="Colour key">
        <li>
          <span className={styles.dot} style={{ background: ROLE_TONE.electrophilicCarbon }} /> carbon bearing the halogen
        </li>
        <li>
          <span className={styles.dot} style={{ background: ROLE_TONE.leavingGroup }} /> leaving halogen
        </li>
        <li>
          <span className={styles.dot} style={{ background: ROLE_TONE.nucleophile }} /> attacking atom
        </li>
      </ul>

      <div className={styles.readout} aria-live="polite" data-testid="picker-readout">
        <p>
          {substrate.id} with {reagentLabel(reagent.id)} {readoutAttack}. Product: {productCaption(product)}
          {product.name === null ? ' (no IUPAC rule is applied to this group)' : ''}.
          Class: {product.productClass.toLowerCase()}.
        </p>
        {partner && partnerProduct ? (
          <p>
            Its partner {reagentLabel(partner.id)} attacks through {partner.attackAtom} instead and gives{' '}
            {productCaption(partnerProduct)}.{partnerProduct.name === null ? ' (no IUPAC rule is applied to this group)' : ''}
          </p>
        ) : null}
      </div>

      <p className={styles.note}>
        Only the substitution product is drawn. A base can also remove HX from the same haloalkane to form an alkene, which
        is covered later in this unit.
      </p>
    </div>
  )
}
