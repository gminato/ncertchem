'use client'

import { useMemo, useRef, useState } from 'react'
import { SkeletalFormula } from '@/components/organic'
import { Button } from '@/components/controls'
import {
  lerp,
  segmentProgress,
  useAmbientCycle,
  useProgressPlay,
} from '@/components/animations/c12-unit6/motion'
import { parseSmiles } from '@/lib/chem/molecule-parse'
import type { MolGraph } from '@/lib/chem/molecule-graph'
import {
  REAGENTS_FOR,
  REAGENT_LABEL,
  STARTING,
  prepOutcome,
  startingName,
  startingSpec,
  type ByProduct,
  type Compound,
  type ReagentId,
  type StartingId,
  type Verdict,
} from '@/lib/chem/haloalkane-prep'
import { SMath } from '@/lib/stable-math'
import type { SimulationProps } from '../registry'
import { useIsActive } from '../useIsActive'
import styles from './haloalkane-prep-bench.module.css'

/** One skeletal scale for every molecule, so each one is drawn the same way wherever it appears. */
const SCALE = 50
const VIEW_WIDTH = 560
const VIEW_HEIGHT = 310
const LEFT_X = 115
const RIGHT_X = 445
const NAME_GAP = 52
const PILL_H = 30
const CHAR_W = 8.4
const PILL_GAP = 16

const KIND_GROUPS: readonly { label: string; kind: StartingKind }[] = [
  { label: 'Alcohols', kind: 'alcohol' },
  { label: 'Alkenes', kind: 'alkene' },
  { label: 'Alkanes', kind: 'alkane' },
  { label: 'Haloalkanes', kind: 'haloalkane' },
]

type StartingKind = (typeof STARTING)[number]['kind']

const VERDICT_BADGE: Record<Verdict, string> = {
  single: 'Single product',
  major: 'Major product',
  mixture: 'Mixture',
}

const STATE_GLYPH: Record<ByProduct['state'], string> = { gas: '↑', solid: '↓', liquid: '•' }
const HALOGEN_SET = new Set(['F', 'Cl', 'Br', 'I'])

const GRAPHS = new Map<string, MolGraph>()
function graphOf(smiles: string): MolGraph {
  let g = GRAPHS.get(smiles)
  if (!g) {
    g = parseSmiles(smiles)
    GRAPHS.set(smiles, g)
  }
  return g
}

/** Finds reacting atoms (heteroatoms or C=C carbons) in a starting molecule for bond-swap highlight. */
function reactingAtoms(graph: MolGraph): number[] {
  const hits = new Set<number>()
  graph.atoms.forEach((a, idx) => {
    if (a.element !== 'C') hits.add(idx)
  })
  graph.bonds.forEach((b) => {
    if (b.order >= 2) {
      hits.add(b.a)
      hits.add(b.b)
    }
  })
  return [...hits]
}

/** Finds halogen atoms in a product molecule for bond-swap highlight. */
function halogenAtoms(graph: MolGraph): number[] {
  const hits: number[] = []
  graph.atoms.forEach((a, idx) => {
    if (HALOGEN_SET.has(a.element)) hits.push(idx)
  })
  return hits
}

/** Splits a reagent label into short lines so it fits above the arrow. */
function wrapLabel(text: string, max = 15): string[] {
  const lines: string[] = []
  let line = ''
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word
    if (next.length > max && line) {
      lines.push(line)
      line = word
    } else {
      line = next
    }
  }
  if (line) lines.push(line)
  return lines
}

interface PlacedPill {
  key: string
  state: ByProduct['state']
  glyph: string
  text: string
  x: number
  width: number
}

/** Lays the by-product pills out in one centred row under the drawing. */
function placePills(byProducts: readonly ByProduct[]): PlacedPill[] {
  const items = byProducts.map((b) => {
    const text = `${b.formula}  ${b.text}`
    return { key: b.formula, state: b.state, glyph: STATE_GLYPH[b.state], text, width: 40 + text.length * CHAR_W }
  })
  const total = items.reduce((sum, p) => sum + p.width, 0) + PILL_GAP * Math.max(0, items.length - 1)
  let x = (VIEW_WIDTH - total) / 2
  return items.map((p) => {
    const placed = { ...p, x }
    x += p.width + PILL_GAP
    return placed
  })
}

export function HaloalkanePrepBench({ reducedMotion }: SimulationProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const [startId, setStartId] = useState<StartingId>('butanol')
  const [reagentPick, setReagentPick] = useState<ReagentId>('hbr')
  const [runCount, setRunCount] = useState(0)

  const options = REAGENTS_FOR[startId]
  const reagent: ReagentId = options.includes(reagentPick) ? reagentPick : options[0]
  const outcome = useMemo(() => prepOutcome(startId, reagent), [startId, reagent])
  const start = startingSpec(startId)
  const startName = startingName(startId)

  const progress = useProgressPlay(`${startId}-${reagent}-${runCount}`, reducedMotion, 1.05)
  const cycle = useAmbientCycle(isActive, reducedMotion, 2.6, 0.35)

  if (!outcome) return null

  const products: readonly Compound[] = outcome.products
  const productNames = products.map((p) => p.name).join(' and ')
  const twoProducts = products.length > 1
  const rowY = twoProducts ? 142 : 128
  const productYs = twoProducts ? [84, 200] : [rowY]
  const pillY = twoProducts ? 272 : 222
  const reagentLines = wrapLabel(REAGENT_LABEL[reagent])
  const pills = placePills(outcome.byProducts)
  const byText = outcome.byProducts.map((b) => `${b.formula} ${b.text}`).join('; ')
  const liveSummary = `${startName} with ${REAGENT_LABEL[reagent]} gives ${productNames}.${byText ? ` By-products: ${byText}.` : ''}`

  const arrowP = segmentProgress(progress, 0.05, 0.55)
  const shaftEnd = lerp(205, 340, arrowP)
  const headOpacity = segmentProgress(arrowP, 0.72, 1)
  const reagentOpacity = segmentProgress(progress, 0.08, 0.45)
  const productP = segmentProgress(progress, 0.42, 0.94)
  const pillP = segmentProgress(progress, 0.58, 1)
  const swapHighlight = progress > 0.15 && progress < 0.92
  const startGraph = graphOf(start.smiles)
  const startHighlight = swapHighlight ? reactingAtoms(startGraph) : []

  return (
    <div ref={rootRef} className={styles.sim}>
      <div className={styles.controls}>
        <label className={styles.field}>
          <span>Starting material</span>
          <select value={startId} onChange={(e) => setStartId(e.target.value as StartingId)} data-testid="prep-start">
            {KIND_GROUPS.map((group) => (
              <optgroup key={group.kind} label={group.label}>
                {STARTING.filter((s) => s.kind === group.kind).map((s) => (
                  <option key={s.id} value={s.id}>
                    {`${startingName(s.id)}${s.tag ? ` (${s.tag})` : ''}`}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        <label className={styles.field}>
          <span>Reagent</span>
          <select value={reagent} onChange={(e) => setReagentPick(e.target.value as ReagentId)} data-testid="prep-reagent">
            {options.map((r) => (
              <option key={r} value={r}>
                {REAGENT_LABEL[r]}
              </option>
            ))}
          </select>
        </label>
        <div className={styles.actionWrap}>
          <Button variant="secondary" onClick={() => setRunCount((c) => c + 1)}>
            Run synthesis
          </Button>
        </div>
      </div>

      <div className={styles.stage}>
        <svg
          className={styles.scene}
          viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
          role="img"
          aria-label={`${startName} with ${REAGENT_LABEL[reagent]} gives ${productNames}`}
        >
          <SkeletalFormula
            graph={startGraph}
            scale={SCALE}
            x={LEFT_X}
            y={rowY}
            highlightAtoms={startHighlight}
          />
          <text x={LEFT_X} y={rowY + NAME_GAP} textAnchor="middle" className={styles.name}>
            {startName}
          </text>

          <line x1={205} y1={rowY} x2={shaftEnd} y2={rowY} className={styles.arrow} />
          <polygon
            points={`350,${rowY} 338,${rowY - 7} 338,${rowY + 7}`}
            className={styles.arrowHead}
            opacity={headOpacity}
          />
          {reagentLines.map((line, i) => (
            <text
              key={line}
              x={272}
              y={rowY - 20 + i * 18}
              textAnchor="middle"
              className={styles.reagent}
              opacity={reagentOpacity}
            >
              {line}
            </text>
          ))}

          {products.map((p, i) => {
            const g = graphOf(p.smiles)
            const prodHighlight = progress >= 0.45 ? halogenAtoms(g) : []
            return (
              <g
                key={p.smiles}
                opacity={lerp(0.18, 1, productP)}
                transform={`translate(${lerp(-10, 0, productP)}, 0)`}
              >
                <SkeletalFormula
                  graph={g}
                  scale={SCALE}
                  x={RIGHT_X}
                  y={productYs[i]}
                  highlightAtoms={prodHighlight}
                />
                <text x={RIGHT_X} y={productYs[i] + NAME_GAP} textAnchor="middle" className={styles.name}>
                  {p.name}
                </text>
              </g>
            )
          })}

          {pills.map((p, idx) => {
            const t1 = (cycle + idx * 0.25) % 1
            const t2 = (cycle + 0.5 + idx * 0.25) % 1
            return (
              <g key={p.key} opacity={pillP}>
                <rect x={p.x} y={pillY} width={p.width} height={PILL_H} rx={PILL_H / 2} className={styles.pill} />
                {p.state === 'gas' ? (
                  <>
                    <circle
                      cx={p.x + 11}
                      cy={lerp(pillY + 23, pillY + 6, t1)}
                      r={2.2}
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth={1.2}
                      opacity={SMath.sin(t1 * Math.PI) * 0.75}
                    />
                    <circle
                      cx={p.x + 21}
                      cy={lerp(pillY + 23, pillY + 6, t2)}
                      r={2.0}
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth={1.2}
                      opacity={SMath.sin(t2 * Math.PI) * 0.75}
                    />
                  </>
                ) : null}
                {p.state === 'solid' ? (
                  <>
                    <rect
                      x={p.x + 10}
                      y={lerp(pillY + 6, pillY + 22, t1)}
                      width={3.2}
                      height={3.2}
                      rx={0.8}
                      fill="var(--accent)"
                      opacity={SMath.sin(t1 * Math.PI) * 0.75}
                    />
                    <rect
                      x={p.x + 19}
                      y={lerp(pillY + 6, pillY + 22, t2)}
                      width={3.2}
                      height={3.2}
                      rx={0.8}
                      fill="var(--accent)"
                      opacity={SMath.sin(t2 * Math.PI) * 0.75}
                    />
                  </>
                ) : null}
                {p.state === 'liquid' ? (
                  <circle
                    cx={p.x + 16}
                    cy={pillY + 15}
                    r={4.2 + 1.4 * SMath.sin(cycle * Math.PI * 2)}
                    fill="var(--accent-soft)"
                    opacity={0.75}
                  />
                ) : null}
                <text x={p.x + 16} y={pillY + 20} className={styles.pillGlyph}>
                  {p.glyph}
                </text>
                <text x={p.x + 34} y={pillY + 20} className={styles.pillText}>
                  {p.text}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      <div className={styles.readout}>
        <p className={styles.verdict} data-verdict={outcome.verdict}>
          <span className={styles.badge}>{VERDICT_BADGE[outcome.verdict]}</span>
          <span>{outcome.verdictText}</span>
        </p>
        <p className={styles.live} aria-live="polite">
          {liveSummary}
        </p>
      </div>
    </div>
  )
}
