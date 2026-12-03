'use client'

import { useMemo, useRef, useState } from 'react'
import { Button, Segmented, Toggle } from '@/components/controls'
import { SimulationControls } from '@/components/simulation/Simulation'
import type { SimulationProps } from '@/components/simulation/registry'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  lerp,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
} from '@/components/animations/c12-unit6/motion'
import { SkeletalFormula } from '@/components/organic'
import { ROLE_TONE } from '@/components/vocab/organic6'
import { parseSmiles } from '@/lib/chem/molecule-parse'
import {
  CARBONYL_LABEL,
  REAGENT_LABEL,
  hydrolysis,
  outcome,
  reagentsFor,
  type CarbonylId,
  type ReagentId,
} from '@/lib/chem/carbonyl-derivatives'
import { SMath } from '@/lib/stable-math'
import styles from './carbonyl-derivative-maker.module.css'

/** Pixels per bond length. At 42 the widest product (the 2,4-DNP hydrazone) fits the 560-unit viewBox at 14 px or more. */
const DRAW_SCALE = 42
const CARBONYL_OPTIONS = (['propanal', 'butanone'] as const).map((value) => ({ value, label: CARBONYL_LABEL[value] }))

export function CarbonylDerivativeMaker({ reducedMotion }: SimulationProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)

  const [carbonyl, setCarbonyl] = useState<CarbonylId>('propanal')
  const [reagent, setReagent] = useState<ReagentId>('methanol2')
  const [hydrolyseBack, setHydrolyseBack] = useState(false)
  const [runTick, setRunTick] = useState(0)

  const options = reagentsFor(carbonyl)
  const chosen = options.includes(reagent) ? reagent : options[0]
  const product = outcome(carbonyl, chosen)
  const isHydrolysed = hydrolyseBack && product.hydrolysable
  const shown = isHydrolysed ? hydrolysis(product) : product
  const graph = useMemo(() => parseSmiles(shown.drawnSmiles), [shown.drawnSmiles])
  const bottomLabel = shown.drawnName ?? shown.productFormula

  const play = useProgressPlay(`${carbonyl}-${chosen}-${isHydrolysed}-${runTick}`, reducedMotion, 1.15)
  const cycle = useAmbientCycle(isActive && !reducedMotion, reducedMotion, 2.8, 0.35)
  const pulse = 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)

  const pProgress = smooth01(segmentProgress(play, 0, 0.85))
  const pMol = smooth01(segmentProgress(play, 0.2, 0.95))
  const releasesWater = !isHydrolysed && chosen !== 'methanol1'
  const isDnp = !isHydrolysed && chosen === 'dnph'

  const stageText = isHydrolysed
    ? 'H₃O⁺ hydrolysis'
    : chosen === 'methanol1'
      ? 'H⁺ → hemiacetal'
      : chosen === 'methanol2' || chosen === 'glycol'
        ? 'H⁺ protonation → −H₂O'
        : 'H₂N–Z → C=N–Z'

  return (
    <div ref={rootRef} className={styles.root} data-testid="carbonyl-derivative-maker">
      <figure className={styles.stage}>
        <svg viewBox="0 0 560 410" role="img" aria-label={shown.summary} className={styles.drawing} data-testid="carbonyl-drawing">
          <text x={280} y={30} textAnchor="middle" fontSize={20} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
            {shown.classLabel}
          </text>

          {/* Pathway progress & water/crystal indicator strip (kept strictly above y = 92) */}
          <g>
            <rect x={16} y={48} width={206} height={32} rx={8} fill="var(--surface)" stroke="var(--border)" strokeWidth={1} />
            <text x={119} y={69} textAnchor="middle" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg)">
              {stageText}
            </text>

            <rect x={232} y={59} width={150} height={10} rx={5} fill="var(--surface)" stroke="var(--border)" strokeWidth={1} />
            <rect x={232} y={59} width={150 * pProgress} height={10} rx={5} fill="var(--accent)" />

            <rect x={392} y={48} width={152} height={32} rx={8} fill="var(--surface)" stroke="var(--border)" strokeWidth={1} />
            {isDnp ? (
              <g>
                <text x={450} y={69} textAnchor="middle" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg)">
                  orange solid ↓
                </text>
                {[0, 1, 2].map((i) => {
                  const dy = reducedMotion ? 0 : SMath.sin((cycle + i * 0.3) * Math.PI * 2) * 3
                  const cx = 514 + i * 10
                  const cy = 64 + dy
                  return (
                    <polygon
                      key={i}
                      points={`${cx},${cy - 6} ${cx + 4},${cy} ${cx},${cy + 6} ${cx - 4},${cy}`}
                      fill={ROLE_TONE.leavingGroup}
                      stroke="var(--fg)"
                      strokeWidth={0.6}
                    />
                  )
                })}
              </g>
            ) : releasesWater ? (
              <g>
                <text x={448} y={69} textAnchor="middle" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg)">
                  −H₂O ↑
                </text>
                {[0, 1, 2].map((i) => {
                  const t = reducedMotion ? 0.4 + i * 0.2 : (cycle + i * 0.33) % 1
                  const cy = 74 - t * 20
                  const op = t < 0.2 ? t / 0.2 : t > 0.8 ? (1 - t) / 0.2 : 1
                  return (
                    <circle
                      key={i}
                      cx={500 + i * 13}
                      cy={cy}
                      r={3.2}
                      fill="var(--accent)"
                      fillOpacity={0.3 * op}
                      stroke="var(--accent)"
                      strokeWidth={1.1}
                      strokeOpacity={0.85 * op}
                    />
                  )
                })}
              </g>
            ) : (
              <text x={468} y={69} textAnchor="middle" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
                {isHydrolysed ? 'H₂O used' : 'no H₂O lost'}
              </text>
            )}
          </g>

          <g
            opacity={lerp(0.25, 1, pMol)}
            transform={`translate(280 220) scale(${lerp(0.94, 1, pMol)}) translate(-280 -220)`}
          >
            <SkeletalFormula graph={graph} scale={DRAW_SCALE} x={280} y={220} highlightBonds={shown.highlightBonds} />
          </g>

          {!reducedMotion && pProgress > 0.85 && (
            <circle cx={536} cy={28} r={4 + 2 * pulse} fill="var(--accent)" fillOpacity={0.28} />
          )}

          <text x={280} y={388} textAnchor="middle" fontSize={18} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
            {bottomLabel}
          </text>
        </svg>
        <div className={styles.stageFooter}>
          <p className={styles.summary} aria-live="polite">
            {shown.summary}
          </p>
          <Button variant="secondary" onClick={() => setRunTick((t) => t + 1)}>
            Run condensation
          </Button>
        </div>
        <p className={styles.equation}>{shown.equation}</p>
      </figure>

      <SimulationControls>
        <Segmented label="Carbonyl compound" options={CARBONYL_OPTIONS} value={carbonyl} onChange={setCarbonyl} />
        <div role="group" aria-label="Reagent" className={styles.reagents}>
          {options.map((r) => (
            <Button
              key={r}
              variant={r === chosen ? 'primary' : 'secondary'}
              aria-pressed={r === chosen}
              onClick={() => setReagent(r)}
            >
              {REAGENT_LABEL[r]}
            </Button>
          ))}
        </div>
        <Toggle
          label="Hydrolyse back with aqueous mineral acid"
          checked={isHydrolysed}
          disabled={!product.hydrolysable}
          onChange={setHydrolyseBack}
        />
      </SimulationControls>
    </div>
  )
}
