'use client'

import { useMemo, useRef, useState } from 'react'
import { Button, Segmented, Slider } from '@/components/controls'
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
import { CurvedArrow, SkeletalFormula } from '@/components/organic'
import { parseSmiles } from '@/lib/chem/molecule-parse'
import { unit8Name } from '@/lib/chem/ncert-c12-unit8-data'
import {
  BENCH_ACIDS,
  BENZOIC_META_ATOMS,
  benchAcid,
  benchOutcome,
  maxHvzSteps,
  type BenchHalogen,
  type BenchReaction,
} from '@/lib/chem/hvz-bench'
import { SMath } from '@/lib/stable-math'
import styles from './hvz-bench.module.css'

const REACTIONS: readonly { value: BenchReaction; label: string }[] = [
  { value: 'hvz', label: 'Halogenation' },
  { value: 'nitration', label: 'Nitration' },
  { value: 'friedel-crafts', label: 'Friedel–Crafts' },
]

const HALOGENS: readonly { value: BenchHalogen; label: string }[] = [
  { value: 'Cl', label: 'Cl₂' },
  { value: 'Br', label: 'Br₂' },
]

const REAGENT: Record<BenchReaction, (h: BenchHalogen) => string> = {
  hvz: (h) => `${h}₂, red P`,
  nitration: () => 'HNO₃, H₂SO₄',
  'friedel-crafts': () => 'CH₃Cl, AlCl₃',
}

const SCALE = 40
const CX = 280
const Y_ACID = 112
const Y_PRODUCT = 318
const FONT = 'var(--font-sans)'

/** Splits a sentence into lines of at most `max` characters, at word breaks. */
function wrap(text: string, max = 58): string[] {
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

function GasStream({
  cx,
  baseY,
  topY,
  label,
  cycle,
  reducedMotion,
}: {
  cx: number
  baseY: number
  topY: number
  label: string
  cycle: number
  reducedMotion: boolean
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
              key={`hvz-sim-gas-${i}`}
              cx={bx}
              cy={by}
              r={3.4}
              fill="var(--bubble-fill)"
              stroke="var(--accent)"
              strokeWidth={1.3}
              opacity={0.9 - p * 0.65}
            />
          )
        })}
      <text x={cx} y={(baseY + topY) / 2} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--accent)">
        {label}
      </text>
    </g>
  )
}

export function HvzBench({ reducedMotion }: SimulationProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)

  const [acidId, setAcidId] = useState('butanoic')
  const [reaction, setReaction] = useState<BenchReaction>('hvz')
  const [halogen, setHalogen] = useState<BenchHalogen>('Br')
  const [steps, setSteps] = useState(1)
  const [runTick, setRunTick] = useState(0)

  const acid = benchAcid(acidId)
  const maxSteps = maxHvzSteps(acid)
  const n = Math.min(steps, maxSteps)
  const outcome = benchOutcome(acid, reaction, halogen, n)

  const play = useProgressPlay(`${acidId}-${reaction}-${halogen}-${n}-${runTick}`, reducedMotion, 1.0)
  const cycle = useAmbientCycle(isActive && !reducedMotion, reducedMotion, 2.8, 0.35)

  const acidGraph = useMemo(() => parseSmiles(acid.smiles), [acid.smiles])
  const productGraph = useMemo(
    () => (outcome.productSmiles ? parseSmiles(outcome.productSmiles) : null),
    [outcome.productSmiles],
  )
  const acidName = unit8Name(acid.smiles)
  const productName = outcome.productSmiles ? unit8Name(outcome.productSmiles) : null

  const highlight =
    reaction === 'hvz' && acid.alphaIndex !== null
      ? [acid.alphaIndex]
      : reaction === 'nitration' && acid.ring
        ? BENZOIC_META_ATOMS
        : []

  const caption = productName ? `Product: ${productName}` : 'No product'
  const reasonLines = wrap(outcome.reason).slice(0, 3)
  const summary = productName ? `${productName}. ${outcome.reason}` : outcome.reason

  const arrowP = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.08, 0.56))
  const prodOp = reducedMotion ? 1 : lerp(0.25, 1, smooth01(segmentProgress(play, 0.36, 0.92)))
  const crossOp = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.25, 0.72))
  const arrowTipY = lerp(196, 242, arrowP)
  const pulse = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)
  const gasFormula = `${n > 1 ? `${n} ` : ''}${halogen === 'Br' ? 'HBr' : 'HCl'} ↑`

  return (
    <div ref={rootRef} className={styles.root} data-testid="hvz-bench">
      <figure className={styles.stage}>
        <svg viewBox="0 0 560 500" role="img" aria-label={`${acidName} with ${REAGENT[reaction](halogen)}. ${summary}`} className={styles.drawing}>
          <text x={16} y={26} fontSize={16} fontFamily={FONT} fill="var(--fg-muted)">
            {`Starting acid: ${acidName}`}
          </text>
          <SkeletalFormula graph={acidGraph} scale={SCALE} x={CX} y={Y_ACID} highlightAtoms={highlight} />

          <line x1={CX} y1={186} x2={CX} y2={Math.max(190, arrowTipY - 10)} stroke="var(--fg-muted)" strokeWidth={2.2} />
          <polygon points={`${CX - 7},${arrowTipY - 12} ${CX + 7},${arrowTipY - 12} ${CX},${arrowTipY}`} fill="var(--fg-muted)" />
          {!reducedMotion && outcome.productSmiles && arrowP > 0.05 && arrowP < 0.97 && (
            <circle cx={CX} cy={arrowTipY - 6} r={3.8} fill="var(--accent)" />
          )}
          <text x={CX + 20} y={216} fontSize={16} fontFamily={FONT} fill="var(--fg)">
            {REAGENT[reaction](halogen)}
          </text>

          {/* HVZ: alpha-C indicator and HX gas bubbles */}
          {reaction === 'hvz' && outcome.productSmiles && (
            <>
              <text x={102} y={216} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--accent)">
                {`α-H → ${halogen}`}
              </text>
              <GasStream cx={480} baseY={248} topY={176} label={gasFormula} cycle={cycle} reducedMotion={reducedMotion} />
            </>
          )}

          {/* Nitration: meta-directing curved arrow and indicator */}
          {reaction === 'nitration' && acid.ring && (
            <>
              <CurvedArrow from={{ x: 196, y: 144 }} to={{ x: 248, y: 212 }} bend={0.35} progress={arrowP} headSize={10} />
              <text x={102} y={216} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--accent)">
                meta-directing
              </text>
            </>
          )}

          {/* Friedel-Crafts: AlCl3 complex lock pulse on COOH */}
          {reaction === 'friedel-crafts' && acid.ring && (
            <g>
              <circle
                cx={112}
                cy={212}
                r={20 + 4 * pulse}
                fill="var(--ox)"
                fillOpacity={0.12 + 0.1 * pulse}
                stroke="var(--ox)"
                strokeWidth={1.4}
              />
              <text x={112} y={216} textAnchor="middle" fontSize={14} fontWeight={600} fontFamily={FONT} fill="var(--ox)">
                AlCl₃ locked
              </text>
            </g>
          )}

          {!outcome.productSmiles && (
            <g stroke="var(--rev)" strokeWidth={2.6} strokeLinecap="round" opacity={crossOp}>
              <line x1={CX - 11} y1={200} x2={CX + 11} y2={224} />
              <line x1={CX + 11} y1={200} x2={CX - 11} y2={224} />
            </g>
          )}

          {productGraph && (
            <g opacity={prodOp}>
              <SkeletalFormula graph={productGraph} scale={SCALE} x={CX} y={Y_PRODUCT} />
            </g>
          )}

          <text x={CX} y={412} textAnchor="middle" fontSize={17} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
            {caption}
          </text>
          {reasonLines.map((line, i) => (
            <text key={line} x={CX} y={440 + i * 22} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
              {line}
            </text>
          ))}
        </svg>
      </figure>

      <SimulationControls>
        <div className={styles.controls}>
          <label className={styles.field}>
            <span>Acid</span>
            <select className={styles.select} value={acidId} onChange={(e) => setAcidId(e.target.value)}>
              {BENCH_ACIDS.map((a) => (
                <option key={a.id} value={a.id}>
                  {unit8Name(a.smiles)}
                </option>
              ))}
            </select>
          </label>
          <Segmented<BenchReaction> label="Reaction" options={REACTIONS} value={reaction} onChange={setReaction} />
          {reaction === 'hvz' && (
            <>
              <Segmented<BenchHalogen> label="Halogen" options={HALOGENS} value={halogen} onChange={setHalogen} />
              <Slider label="HVZ steps" value={n} min={1} max={maxSteps} step={1} onChange={setSteps} disabled={maxSteps === 1} />
            </>
          )}
          <Button type="button" variant="primary" onClick={() => setRunTick((t) => t + 1)}>
            Run reaction
          </Button>
        </div>
        <p className={styles.summary} aria-live="polite">
          {summary}
        </p>
      </SimulationControls>
    </div>
  )
}
