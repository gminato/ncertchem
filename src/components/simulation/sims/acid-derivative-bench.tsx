'use client'

import { useMemo, useRef, useState } from 'react'
import { Button, Segmented } from '@/components/controls'
import {
  lerp,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
} from '@/components/animations/c12-unit6/motion'
import { SimulationControls } from '@/components/simulation/Simulation'
import type { SimulationProps } from '@/components/simulation/registry'
import { useIsActive } from '@/components/simulation/useIsActive'
import { SkeletalFormula, skeletalBounds } from '@/components/organic'
import { molecularFormula, parseSmiles } from '@/lib/chem/molecule-parse'
import { unit8Name } from '@/lib/chem/ncert-c12-unit8-data'
import {
  BENCH_ACIDS,
  BENCH_REAGENTS,
  REAGENT_LABEL,
  acidSmiles,
  benchOutcome,
  highlightedBonds,
  type AcidId,
  type ReagentId,
} from '@/lib/chem/acid-derivative-bench'
import { SMath } from '@/lib/stable-math'
import styles from './acid-derivative-bench.module.css'

/** Subscript digits in a formula, e.g. C4H8O2. */
const SUB: Record<string, string> = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' }
const subscript = (f: string) => f.replace(/[0-9]/g, (d) => SUB[d])

/** One drawing scale for every structure, so an atom label renders at 14 units or more. */
const SCALE = 40
const VIEW_W = 560
const VIEW_H = 420
const CX = VIEW_W / 2
const FONT = 'var(--font-sans)'

function GasStream({
  cx,
  baseY,
  topY,
  label,
  cycle,
  reducedMotion,
  tone = 'var(--accent)',
}: {
  cx: number
  baseY: number
  topY: number
  label: string
  cycle: number
  reducedMotion: boolean
  tone?: string
}) {
  return (
    <g>
      {!reducedMotion &&
        [0, 1, 2].map((i) => {
          const p = (cycle + i * 0.33) % 1
          const by = lerp(baseY, topY, p)
          const bx = cx + (i - 1) * 14 + SMath.sin(p * Math.PI * 2) * 4
          return (
            <circle
              key={`gas-${label}-${i}`}
              cx={bx}
              cy={by}
              r={3.4}
              fill="var(--bubble-fill)"
              stroke={tone}
              strokeWidth={1.3}
              opacity={0.9 - p * 0.65}
            />
          )
        })}
      <text x={cx} y={(baseY + topY) / 2} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill={tone}>
        {label}
      </text>
    </g>
  )
}

export function AcidDerivativeBench({ reducedMotion }: SimulationProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)

  const [acid, setAcid] = useState<AcidId>('butanoic')
  const [reagent, setReagent] = useState<ReagentId>('socl2')
  const [runTick, setRunTick] = useState(0)

  const play = useProgressPlay(`${acid}-${reagent}-${runTick}`, reducedMotion, 1.0)
  const cycle = useAmbientCycle(isActive && !reducedMotion, reducedMotion, 2.8, 0.35)

  const acidSmi = acidSmiles(acid)
  const acidGraph = useMemo(() => parseSmiles(acidSmi), [acidSmi])
  const acidName = unit8Name(acidSmi)
  const acidFormula = molecularFormula(acidGraph)

  const outcome = useMemo(() => benchOutcome(acid, reagent), [acid, reagent])
  const product = outcome.product
  const productGraph = useMemo(() => (outcome.product ? parseSmiles(outcome.product.smiles) : null), [outcome])
  const highlights = useMemo(() => highlightedBonds(acidGraph, outcome.bondBroken), [acidGraph, outcome])

  const reagentLabel = REAGENT_LABEL[reagent]
  const productText = product ? product.name : 'no reaction'
  const summary = `${acidName} with ${reagentLabel}: ${productText}. Bond broken: ${outcome.bondBroken}. Carbon count ${outcome.carbonsBefore} to ${outcome.carbonsAfter}. ${outcome.note}`
  const byProducts = outcome.byProducts.length ? outcome.byProducts.map(subscript).join(', ') : 'none'

  const productBox = productGraph ? skeletalBounds(productGraph, SCALE) : null

  const arrowP = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.08, 0.56))
  const prodOp = reducedMotion ? 1 : lerp(0.25, 1, smooth01(segmentProgress(play, 0.38, 0.92)))
  const crossP = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.2, 0.72))
  const arrowTipY = lerp(152, 226, arrowP)
  const slashPulse = reducedMotion ? 0 : 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)

  return (
    <div ref={rootRef} className={styles.root} data-testid="acid-derivative-bench">
      <div className={styles.layout}>
        <figure className={styles.stage}>
          <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} role="img" aria-label={summary} className={styles.drawing} data-testid="acid-derivative-drawing">
            <text x={CX} y={26} textAnchor="middle" fontSize={18} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
              {acidName}
            </text>
            <SkeletalFormula graph={acidGraph} scale={SCALE} x={CX} y={92} highlightBonds={highlights} />

            {outcome.bondBroken !== 'none' && !reducedMotion && (
              <text
                x={86}
                y={96}
                textAnchor="middle"
                fontSize={14}
                fontWeight={600}
                fontFamily={FONT}
                fill="var(--rev)"
                opacity={0.55 + 0.4 * slashPulse}
              >
                {`${outcome.bondBroken} breaks`}
              </text>
            )}

            <path d={`M${CX} 138 L${CX} ${Math.max(142, arrowTipY - 12)}`} stroke="var(--fg-muted)" strokeWidth={2} fill="none" />
            <polygon points={`${CX - 8},${arrowTipY - 14} ${CX},${arrowTipY} ${CX + 8},${arrowTipY - 14}`} fill="var(--fg-muted)" />
            {!reducedMotion && outcome.reacts && arrowP > 0.05 && arrowP < 0.97 && (
              <circle cx={CX} cy={arrowTipY - 8} r={4} fill="var(--accent)" />
            )}

            <text x={CX + 16} y={166} textAnchor="start" fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
              {reagentLabel}
            </text>

            {/* Reagent-specific animated streams / badges */}
            {reagent === 'socl2' && (
              <>
                <GasStream cx={94} baseY={216} topY={154} label="SO₂ ↑" cycle={cycle} reducedMotion={reducedMotion} tone="var(--accent)" />
                <GasStream cx={478} baseY={216} topY={154} label="HCl ↑" cycle={(cycle + 0.45) % 1} reducedMotion={reducedMotion} tone="var(--accent)" />
              </>
            )}
            {reagent === 'pcl5' && (
              <>
                <GasStream cx={94} baseY={216} topY={154} label="HCl ↑" cycle={cycle} reducedMotion={reducedMotion} tone="var(--ox)" />
                <text x={478} y={186} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--ox)">
                  + POCl₃
                </text>
              </>
            )}
            {reagent === 'pcl3' && (
              <text x={478} y={186} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--ox)">
                H₃PO₃ (in flask)
              </text>
            )}
            {(reagent === 'nh3' || reagent === 'anhydride') && (
              <GasStream cx={94} baseY={216} topY={154} label="−H₂O ↑" cycle={cycle} reducedMotion={reducedMotion} tone="var(--heat)" />
            )}
            {reagent === 'soda-lime' && (
              <GasStream cx={94} baseY={216} topY={154} label="−1 C (CO₃²⁻)" cycle={cycle} reducedMotion={reducedMotion} tone="var(--ox)" />
            )}

            {!outcome.reacts && (
              <g stroke="var(--rev)" strokeWidth={3} strokeLinecap="round" opacity={crossP}>
                <line x1={CX - 13} y1={170} x2={CX + 13} y2={196} />
                <line x1={CX + 13} y1={170} x2={CX - 13} y2={196} />
              </g>
            )}

            {productGraph && product && productBox ? (
              <g opacity={prodOp}>
                {productGraph.atoms.length > 1 ? (
                  <SkeletalFormula graph={productGraph} scale={SCALE} x={CX} y={278} />
                ) : (
                  <text x={CX} y={290} textAnchor="middle" fontSize={28} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
                    {subscript(product.formula)}
                  </text>
                )}
                <text x={CX} y={362} textAnchor="middle" fontSize={18} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
                  {product.name}
                </text>
                {productGraph.atoms.length > 1 && (
                  <text x={CX} y={384} textAnchor="middle" fontSize={16} fontFamily={FONT} fill="var(--fg-muted)">
                    {subscript(product.formula)}
                  </text>
                )}
                <text x={CX} y={404} textAnchor="middle" fontSize={16} fontFamily={FONT} fill="var(--fg-muted)">
                  {`By-products: ${byProducts}`}
                </text>
              </g>
            ) : (
              <g opacity={prodOp}>
                <text x={CX} y={278} textAnchor="middle" fontSize={20} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
                  No reaction
                </text>
                <text x={CX} y={304} textAnchor="middle" fontSize={16} fontFamily={FONT} fill="var(--fg-muted)">
                  {outcome.conditions}
                </text>
              </g>
            )}
          </svg>
          <figcaption className={styles.caption}>
            {acidName}, {subscript(acidFormula)}.
          </figcaption>
        </figure>

        <div className={styles.panel}>
          <p className={styles.heading}>{acidName}</p>
          <p className={styles.verdict}>{productText}</p>
          <p className={styles.summary}>{outcome.note}</p>
          <dl className={styles.facts}>
            <dt>Bond broken</dt>
            <dd data-testid="acid-derivative-bond">{outcome.bondBroken}</dd>
            <dt>Carbon count</dt>
            <dd data-testid="acid-derivative-carbons">{`${outcome.carbonsBefore} → ${outcome.carbonsAfter}`}</dd>
            <dt>By-products</dt>
            <dd>{byProducts}</dd>
            <dt>Conditions</dt>
            <dd>{outcome.conditions}</dd>
          </dl>
          <p className={styles.srOnly} aria-live="polite" data-testid="acid-derivative-live">
            {summary}
          </p>
        </div>
      </div>

      <SimulationControls>
        <div className={styles.controls}>
          <Segmented
            label="Acid"
            options={BENCH_ACIDS.map((a) => ({ value: a.id, label: a.label }))}
            value={acid}
            onChange={setAcid}
          />
          <div className={styles.group} role="group" aria-label="Reagent">
            {BENCH_REAGENTS.map((r) => (
              <Button
                key={r}
                variant="secondary"
                aria-pressed={reagent === r}
                className={reagent === r ? styles.pressed : undefined}
                onClick={() => setReagent(r)}
              >
                {REAGENT_LABEL[r]}
              </Button>
            ))}
          </div>
          <div>
            <Button type="button" variant="primary" onClick={() => setRunTick((n) => n + 1)}>
              Run reaction
            </Button>
          </div>
        </div>
      </SimulationControls>
    </div>
  )
}
