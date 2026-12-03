'use client'

import { useMemo, useRef, useState } from 'react'
import { Button } from '@/components/controls'
import { SimulationControls } from '@/components/simulation/Simulation'
import type { SimulationProps } from '@/components/simulation/registry'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  ReactionScheme,
  layoutReactionScheme,
  reactionSchemeSize,
  type SchemePath,
} from '@/components/organic'
import {
  quadPoint,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
} from '@/components/animations/c12-unit6/motion'
import { molecularFormula, parseSmiles } from '@/lib/chem/molecule-parse'
import { unit8Name } from '@/lib/chem/ncert-c12-unit8-data'
import { SMath } from '@/lib/stable-math'
import {
  BYPRODUCTS,
  CLASSES,
  CONDENSED_TEXT,
  REAGENTS,
  outcome,
  type ReagentId,
  type SubstrateClass,
} from '@/lib/chem/carbonyl-routes'
import styles from './carbonyl-route-finder.module.css'

const SUBSCRIPT = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉']

function subscript(formula: string): string {
  return formula.replace(/\d/g, (d) => SUBSCRIPT[Number(d)])
}

/**
 * Wide enough that every reaction fits on one row at the largest bond length (56 px), so reactant,
 * arrow and product read left to right. The widest case needs about 738 px of drawing.
 */
const DRAW_WIDTH = 760
const VIEW_WIDTH = 800
const MARGIN = 20
const TOP_MARGIN = 26

/** Condensed text for one- and two-carbon species, else the skeletal drawing from SMILES. */
const drawn = (smiles: string) => CONDENSED_TEXT[smiles] ?? parseSmiles(smiles)

export function CarbonylRouteFinder({ reducedMotion = false }: SimulationProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)

  const [cls, setCls] = useState<SubstrateClass>('alcohol')
  const [smiles, setSmiles] = useState('CCCCO')
  const [reagentId, setReagentId] = useState<ReagentId>('oxidise')
  const [replayTick, setReplayTick] = useState(0)

  const classInfo = CLASSES.find((c) => c.cls === cls) ?? CLASSES[0]
  const reagent = REAGENTS.find((r) => r.id === reagentId) ?? REAGENTS[0]
  const substrateName = unit8Name(smiles)
  const formula = subscript(molecularFormula(parseSmiles(smiles)))
  const result = outcome(smiles, reagentId)

  const products = useMemo(
    () =>
      result.kind === 'product'
        ? result.products.map((p) =>
            BYPRODUCTS.includes(p) ? { formula: p } : { formula: drawn(p), tag: unit8Name(p) },
          )
        : [{ formula: 'no reaction' }],
    [result],
  )
  const path: SchemePath = useMemo(
    () => [[{ formula: drawn(smiles), tag: substrateName }], { reagents: reagent.label }, products],
    [smiles, substrateName, reagent.label, products],
  )

  const schemeSize = reactionSchemeSize(path, DRAW_WIDTH)
  const drawHeight = Math.max(156, schemeSize.height + TOP_MARGIN + MARGIN + 8)
  const layout = useMemo(() => layoutReactionScheme(path, DRAW_WIDTH), [path])

  const progress = useProgressPlay(`${smiles}-${reagentId}-${replayTick}`, reducedMotion, 1.05)
  const cycle = useAmbientCycle(isActive, reducedMotion, 2.6, 0.35)
  const pulseWave = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)

  const arrowItem = layout.items.find((it) => it.kind === 'arrow')
  const gasSpecies = layout.items.filter(
    (it) => it.kind === 'species' && it.species && typeof it.species.formula === 'string' && BYPRODUCTS.includes(it.species.formula),
  )

  const summary =
    result.kind === 'product'
      ? `${substrateName} with ${reagent.label} gives ${result.names.join(' and ')}.`
      : `${substrateName} with ${reagent.label} gives no product.`

  const arrowCx = arrowItem ? MARGIN + arrowItem.x + arrowItem.width / 2 : VIEW_WIDTH / 2
  const arrowCy = arrowItem ? TOP_MARGIN + arrowItem.y : drawHeight / 2
  const arrowLeft = arrowItem ? MARGIN + arrowItem.x + 6 : VIEW_WIDTH / 2 - 40
  const arrowRight = arrowItem ? MARGIN + arrowItem.x + arrowItem.width - 8 : VIEW_WIDTH / 2 + 40
  const tracerReady = result.kind === 'product' && !reducedMotion && progress > 0.35
  const blockedP = smooth01(segmentProgress(progress, 0.42, 0.78))

  return (
    <div ref={rootRef} className={styles.root}>
      <div className={styles.layout}>
        <figure className={styles.stage} style={{ margin: 0 }}>
          <svg
            role="img"
            aria-label={summary}
            viewBox={`0 0 ${VIEW_WIDTH} ${drawHeight}`}
            className={styles.drawing}
          >
            {result.kind === 'product' && !reducedMotion && arrowItem && (
              <ellipse
                cx={arrowCx}
                cy={Math.max(18, arrowCy - 20)}
                rx={Math.max(42, arrowItem.width * 0.44)}
                ry={15}
                fill="var(--accent)"
                fillOpacity={0.14 * pulseWave * progress}
              />
            )}

            <ReactionScheme sequence={path} maxWidth={DRAW_WIDTH} x={MARGIN} y={TOP_MARGIN} progress={progress} />

            {tracerReady &&
              [0, 0.33, 0.66].map((off, idx) => {
                const t = (cycle + off) % 1
                const pt = quadPoint(
                  { x: arrowLeft, y: arrowCy },
                  { x: arrowCx, y: Math.max(10, arrowCy - 26) },
                  { x: arrowRight, y: arrowCy },
                  t,
                )
                return (
                  <circle
                    key={`tr-${idx}`}
                    cx={pt.x}
                    cy={pt.y}
                    r={idx === 0 ? 4.2 : 3.4}
                    fill="var(--accent)"
                    opacity={0.85 * SMath.sin(t * Math.PI)}
                  />
                )
              })}

            {result.kind === 'product' &&
              !reducedMotion &&
              progress > 0.7 &&
              gasSpecies.map((sp, i) => {
                const sx = MARGIN + sp.x + sp.width / 2
                const sy = TOP_MARGIN + sp.y
                const rise = cycle * 14
                return (
                  <g key={`gas-${i}`}>
                    <circle
                      cx={sx}
                      cy={sy}
                      r={18 + 3 * pulseWave}
                      fill="var(--accent-soft)"
                      fillOpacity={0.35 * pulseWave}
                    />
                    <circle
                      cx={sx + 10}
                      cy={Math.max(10, sy - 10 - rise)}
                      r={2.8}
                      fill="var(--accent)"
                      opacity={0.7 * (1 - cycle)}
                    />
                  </g>
                )
              })}

            {result.kind === 'none' && arrowItem && blockedP > 0.05 && (
              <g opacity={blockedP} stroke="var(--danger, #c62828)" strokeWidth={2.4} strokeLinecap="round">
                <line x1={arrowCx - 10} y1={arrowCy - 10} x2={arrowCx + 10} y2={arrowCy + 10} />
                <line x1={arrowCx + 10} y1={arrowCy - 10} x2={arrowCx - 10} y2={arrowCy + 10} />
              </g>
            )}
          </svg>
        </figure>

        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <p className={styles.heading}>{substrateName}</p>
            <Button variant="secondary" onClick={() => setReplayTick((t) => t + 1)} className={styles.runButton}>
              Run route
            </Button>
          </div>
          <p className={styles.formula}>{formula}</p>
          <p className={styles.summary}>{summary}</p>
          {result.kind === 'none' ? <p className={styles.reason}>{result.reason}</p> : null}
          <p className={styles.srOnly} aria-live="polite">
            {summary}
          </p>
        </div>
      </div>

      <SimulationControls>
        <div className={styles.controls}>
          <div className={styles.group} role="group" aria-label="Starting material">
            <span className={styles.groupLabel}>Start with</span>
            {CLASSES.map((c) => (
              <Button
                key={c.cls}
                variant="secondary"
                aria-pressed={c.cls === cls}
                className={c.cls === cls ? styles.pressed : undefined}
                onClick={() => {
                  setCls(c.cls)
                  setSmiles(c.compounds[0])
                }}
              >
                {c.label}
              </Button>
            ))}
          </div>
          <div className={styles.group} role="group" aria-label="Compound">
            <span className={styles.groupLabel}>Compound</span>
            {classInfo.compounds.map((s) => (
              <Button
                key={s}
                variant="secondary"
                aria-pressed={s === smiles}
                className={s === smiles ? styles.pressed : undefined}
                onClick={() => setSmiles(s)}
              >
                {unit8Name(s)}
              </Button>
            ))}
          </div>
          <div className={styles.group} role="group" aria-label="Reagent">
            <span className={styles.groupLabel}>Reagent</span>
            {REAGENTS.map((r) => (
              <Button
                key={r.id}
                variant="secondary"
                aria-pressed={r.id === reagentId}
                className={r.id === reagentId ? styles.pressed : undefined}
                onClick={() => setReagentId(r.id)}
              >
                {r.label}
              </Button>
            ))}
          </div>
        </div>
      </SimulationControls>
    </div>
  )
}
