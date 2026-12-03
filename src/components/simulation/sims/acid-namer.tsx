'use client'

import { useRef, useState } from 'react'
import { Button, Segmented, Slider, Toggle } from '@/components/controls'
import { SimulationControls } from '@/components/simulation/Simulation'
import type { SimulationProps } from '@/components/simulation/registry'
import { useIsActive } from '@/components/simulation/useIsActive'
import { SkeletalFormula, skeletalFrame } from '@/components/organic'
import {
  segmentProgress,
  useAmbientCycle,
  useProgressPlay,
} from '@/components/animations/c12-unit6/motion'
import {
  acidModel,
  DEFAULT_SPEC,
  maxPosition,
  resolveSpec,
  type AcidSpec,
  type Skeleton,
  type Substituent,
} from '@/lib/chem/acid-namer'
import { SMath } from '@/lib/stable-math'
import styles from './acid-namer.module.css'

const SUB: Record<string, string> = {
  '0': '₀',
  '1': '₁',
  '2': '₂',
  '3': '₃',
  '4': '₄',
  '5': '₅',
  '6': '₆',
  '7': '₇',
  '8': '₈',
  '9': '₉',
}
const subscript = (text: string) => text.replace(/[0-9]/g, (d) => SUB[d])

const SKELETONS: { value: Skeleton; label: string }[] = [
  { value: 'chain', label: 'Chain' },
  { value: 'ring', label: 'Benzene ring' },
]

const SUBSTITUENTS: { value: Substituent; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'CH3', label: 'CH₃' },
  { value: 'Cl', label: 'Cl' },
]

const DRAW_SCALE = 62
const MOL_CX = 280
const MOL_CY = 176

/** Finds the index where the carboxylic acid suffix begins, so it can be accented on trace completion. */
function acidSuffixSplit(name: string): number {
  const markers = ['dicarboxylic acid', 'dioic acid', 'carboxylic acid', 'oic acid']
  for (const m of markers) {
    const idx = name.indexOf(m)
    if (idx >= 0) return idx
  }
  return -1
}

export function AcidNamer({ reducedMotion = false }: SimulationProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const [spec, setSpec] = useState<AcidSpec>(DEFAULT_SPEC)
  const [traceTick, setTraceTick] = useState(0)

  const resolved = resolveSpec(spec)
  const model = acidModel(resolved)
  const isRing = resolved.skeleton === 'ring'
  const chainOff = isRing
  const subOff = isRing
  const secondOff = !isRing && resolved.carbons < 2
  const positionOff = isRing || resolved.substituent === 'none'

  const play = useProgressPlay(`${model.smiles}-${traceTick}`, reducedMotion, 1.15)
  const cycle = useAmbientCycle(isActive, reducedMotion, 2.8, 0.35)
  const pulse = reducedMotion ? 0 : (SMath.sin(cycle * Math.PI * 2) + 1) / 2

  const frame = skeletalFrame(model.graph, DRAW_SCALE)
  const locantCount = model.locantAtoms.length
  const locantSpan = locantCount > 1 ? 0.62 / locantCount : 0.45

  const revealedLocants = reducedMotion
    ? model.locantAtoms
    : model.locantAtoms.filter((_, i) => segmentProgress(play, 0.08 + i * locantSpan, 0.24 + i * locantSpan) > 0.25)

  const activeStepIdx = Math.max(0, revealedLocants.length - 1)
  const activeAtom = revealedLocants[activeStepIdx]?.atom ?? model.carboxylAtom
  const activePt = frame.points[activeAtom] ?? frame.points[model.carboxylAtom]
  const carboxylPt = frame.points[model.carboxylAtom]

  const suffixIdx = acidSuffixSplit(model.name)
  const suffixAccent = reducedMotion || play > 0.72

  const commonLine = model.commonName ? `Common name: ${model.commonName}` : 'Common name: none in Table 8.3'
  const summary = `${model.name}. ${model.commonName ? `Common name: ${model.commonName}.` : 'No common name in Table 8.3.'} Formula ${model.formula}.`

  return (
    <div ref={rootRef} className={styles.root} data-testid="acid-namer">
      <figure className={styles.stage}>
        <svg viewBox="0 0 560 386" role="img" aria-label={summary} className={styles.drawing}>
          <text
            x={280}
            y={44}
            textAnchor="middle"
            fontSize={24}
            fontWeight={600}
            fontFamily="var(--font-sans)"
            fill="var(--fg)"
          >
            {suffixIdx >= 0 ? (
              <>
                <tspan>{model.name.slice(0, suffixIdx)}</tspan>
                <tspan fill={suffixAccent ? 'var(--accent)' : 'var(--fg)'}>{model.name.slice(suffixIdx)}</tspan>
              </>
            ) : (
              model.name
            )}
          </text>

          {/* Subtle ambient resonance halo on the carboxyl carbon + traveling locant pulse */}
          {carboxylPt && (
            <circle
              cx={MOL_CX + carboxylPt.x}
              cy={MOL_CY + carboxylPt.y}
              r={16 + pulse * 4}
              fill="var(--caution-soft)"
              stroke="var(--e-arrow)"
              strokeWidth={1.4}
              opacity={0.35 + pulse * 0.35}
            />
          )}
          {activePt && (
            <circle
              cx={MOL_CX + activePt.x}
              cy={MOL_CY + activePt.y}
              r={15 + pulse * 3}
              fill="var(--accent-soft)"
              stroke="var(--accent)"
              strokeWidth={2}
              opacity={0.75}
            />
          )}

          <SkeletalFormula
            graph={model.graph}
            scale={DRAW_SCALE}
            x={MOL_CX}
            y={MOL_CY}
            showLonePairs
            locants={revealedLocants.map((l) => ({ atom: l.atom, label: l.label }))}
            highlightAtoms={
              revealedLocants.length > 0 ? revealedLocants.map((l) => l.atom) : [model.carboxylAtom]
            }
          />
          {model.condensed ? (
            <text
              x={280}
              y={314}
              textAnchor="middle"
              fontSize={20}
              fontFamily="var(--font-sans)"
              fill="var(--fg)"
            >
              {subscript(model.condensed)}
            </text>
          ) : null}
          <text
            x={280}
            y={model.condensed ? 342 : 314}
            textAnchor="middle"
            fontSize={18}
            fontFamily="var(--font-sans)"
            fill="var(--fg-muted)"
          >
            {`Formula ${subscript(model.formula)}`}
          </text>
          <text
            x={280}
            y={model.condensed ? 368 : 342}
            textAnchor="middle"
            fontSize={18}
            fontFamily="var(--font-sans)"
            fill="var(--fg-muted)"
          >
            {commonLine}
          </text>
        </svg>
      </figure>

      <SimulationControls>
        <div className={styles.controls}>
          <Segmented<Skeleton>
            label="Skeleton"
            options={SKELETONS}
            value={resolved.skeleton}
            onChange={(skeleton) => setSpec((s) => ({ ...s, skeleton }))}
          />
          <Slider
            label="Carbons in the chain"
            value={resolved.carbons}
            min={1}
            max={6}
            step={1}
            disabled={chainOff}
            onChange={(carbons) => setSpec((s) => ({ ...s, carbons }))}
          />
          <div inert={subOff || undefined} className={subOff ? styles.dimmed : undefined}>
            <Segmented<Substituent>
              label="Substituent"
              options={SUBSTITUENTS}
              value={resolved.substituent}
              onChange={(substituent) => setSpec((s) => ({ ...s, substituent }))}
            />
          </div>
          <Slider
            label="Substituent on carbon"
            value={resolved.position || 2}
            min={2}
            max={Math.max(2, maxPosition(resolved))}
            step={1}
            disabled={positionOff}
            onChange={(position) => setSpec((s) => ({ ...s, position }))}
          />
          <Toggle
            label="Second COOH group"
            checked={resolved.diacid}
            disabled={secondOff}
            onChange={(diacid) => setSpec((s) => ({ ...s, diacid }))}
          />
          <div className={styles.action}>
            <Button variant="secondary" onClick={() => setTraceTick((t) => t + 1)}>
              Trace numbering
            </Button>
          </div>
        </div>
      </SimulationControls>

      <p className={styles.summary} aria-live="polite">
        {summary}
      </p>
    </div>
  )
}
