'use client'

import { useRef, useState } from 'react'
import { Button, Segmented, type SegmentedOption } from '@/components/controls'
import { SimulationControls } from '@/components/simulation/Simulation'
import type { SimulationProps } from '@/components/simulation/registry'
import { useIsActive } from '@/components/simulation/useIsActive'
import { BenzeneRing, type RingSubstituent, SkeletalFormula } from '@/components/organic'
import {
  lerp,
  quadPoint,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
} from '@/components/animations/c12-unit6/motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'
import { parseSmiles } from '@/lib/chem/molecule-parse'
import {
  CARBONYLS,
  CONDITIONS,
  alphaHydrogenCaption,
  carbonylById,
  carbonylName,
  formulaOf,
  outcomeOf,
  productsOf,
  type CarbonylId,
  type ConditionId,
  type Outcome,
  type Product,
} from '@/lib/chem/carbonyl-fate'
import { SMath } from '@/lib/stable-math'
import styles from './carbonyl-fate-sorter.module.css'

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

/** Formula text with subscript digits and a superscript charge, e.g. C7H5O2- to C₇H₅O₂⁻. */
const subscript = (f: string) => f.replace(/[0-9]/g, (d) => SUB[d]).replace(/-$/, '⁻')

const VERDICT: Record<Outcome, { title: string; sentence: string; caption: string }> = {
  cannizzaro: {
    title: 'Cannizzaro reaction',
    sentence: 'Half the aldehyde is reduced to an alcohol and half is oxidised to a carboxylate salt.',
    caption: 'Two molecules: one is reduced, one is oxidised',
  },
  'meta-substitution': {
    title: 'Ring substitution, meta',
    sentence: 'The nitro group enters the ring at the meta position to the C=O group.',
    caption: 'NO₂ goes meta to the C=O group',
  },
  none: {
    title: 'No reaction in this Section',
    sentence: 'None of the reactions in this Section applies to this compound under this condition.',
    caption: 'No reaction from this Section',
  },
}

/** The nitro product's ring: CHO at position 1, NO₂ (condensed) at position 3, meta to it. */
const NITRO_RING: readonly RingSubstituent[] = [
  { position: 1, label: 'CHO' },
  { position: 3, label: 'NO₂' },
]

const COMPOUND_OPTIONS: readonly SegmentedOption<CarbonylId>[] = CARBONYLS.map((c) => ({
  value: c.id,
  label: carbonylName(c),
}))
const CONDITION_OPTIONS: readonly SegmentedOption<ConditionId>[] = CONDITIONS.map((c) => ({
  value: c.id,
  label: c.label,
}))

function ProductBlock({ p, x, y }: { p: Product; x: number; y: number }) {
  const label = p.name ?? (p.role === 'nitro' ? 'nitro product' : 'carboxylate salt')
  const nitro = p.role === 'nitro'
  return (
    <g>
      {p.condensed ? (
        <text
          x={x}
          y={y}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={24}
          fontWeight={600}
          fontFamily="var(--font-sans)"
          fill={p.role === 'reduced' ? 'var(--red)' : 'var(--ox)'}
        >
          {p.condensed}
        </text>
      ) : nitro ? (
        <BenzeneRing variant="kekule" substituents={NITRO_RING} x={x + 4} y={y} />
      ) : (
        <SkeletalFormula graph={parseSmiles(p.smiles)} scale={40} x={x} y={y} />
      )}
      <text
        x={x}
        y={y + (nitro ? 120 : 58)}
        textAnchor="middle"
        fontSize={16}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--fg)"
      >
        {label}
      </text>
      <text
        x={x}
        y={y + (nitro ? 144 : 80)}
        textAnchor="middle"
        fontSize={15}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        {subscript(p.formula)}
      </text>
    </g>
  )
}

export function CarbonylFateSorter({ reducedMotion = false }: SimulationProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const [compoundId, setCompoundId] = useState<CarbonylId>('benzaldehyde')
  const [conditionId, setConditionId] = useState<ConditionId>('conc-alkali')
  const [replayTick, setReplayTick] = useState(0)

  const compound = carbonylById(compoundId)
  const conditionLabel = CONDITIONS.find((c) => c.id === conditionId)?.label ?? ''
  const outcome = outcomeOf(compound, conditionId)
  const products = productsOf(compound, conditionId)
  const name = carbonylName(compound)
  // Alpha-H compounds in concentrated alkali: no Cannizzaro reaction, so the verdict names the aldol route instead.
  const alpha = outcome === 'none' && conditionId === 'conc-alkali' && compound.alphaH
  const verdict = alpha
    ? {
        title: 'No Cannizzaro reaction',
        sentence: alphaHydrogenCaption(compound).join(' '),
        lines: alphaHydrogenCaption(compound),
      }
    : { ...VERDICT[outcome], lines: [VERDICT[outcome].caption] }
  const summary = `${name} with ${conditionLabel}: ${verdict.title}. ${verdict.sentence}`

  const progress = useProgressPlay(`${compoundId}-${conditionId}-${replayTick}`, reducedMotion, 1.15)
  const cycle = useAmbientCycle(isActive, reducedMotion, 2.8, 0.35)
  const pulse = reducedMotion ? 0 : (SMath.sin(cycle * Math.PI * 2) + 1) / 2

  const arrowP = smooth01(segmentProgress(progress, 0.06, 0.48))
  const arrowEnd = lerp(196, 290, arrowP)
  const arrowHeadOp = segmentProgress(arrowP, 0.7, 1)
  const prodP = smooth01(segmentProgress(progress, 0.42, 0.94))

  // Hydride transfer trajectory (for Cannizzaro)
  const hydrideT = reducedMotion ? 0.5 : smooth01(segmentProgress(progress, 0.12, 0.74))
  const hP0 = { x: 196, y: 122 }
  const hP1 = { x: 262, y: 74 }
  const hP2 = { x: 328, y: 112 }
  const hPt = quadPoint(hP0, hP1, hP2, hydrideT)

  // NO₂⁺ trajectory (for meta-substitution)
  const no2T = reducedMotion ? 0.6 : smooth01(segmentProgress(progress, 0.2, 0.85))
  const no2Pt = quadPoint({ x: 220, y: 268 }, { x: 266, y: 292 }, { x: 306, y: 258 }, no2T)

  // Sorting gates at top of SVG
  const alkaliGateActive = conditionId === 'conc-alkali' || conditionId === 'dilute-alkali'
  const easGateActive = conditionId === 'nitrating-mix'
  const aldolPath = compound.alphaH
  const leftGateText = aldolPath ? 'Has α-H → Aldol path' : compound.aldehyde ? 'No α-H → Cannizzaro OK' : 'Ketone (no Cannizzaro)'
  const rightGateText = compound.aromatic ? 'Aromatic C=O → meta EAS' : 'Aliphatic → no ring EAS'

  const noProdSub = alpha
    ? 'Aldol condensation instead'
    : conditionId === 'dilute-alkali' && compound.alphaH
      ? 'Aldol route active here'
      : conditionId === 'nitrating-mix' && !compound.aromatic
        ? 'No aromatic ring for EAS'
        : 'No α-H for dilute aldol'

  const verdictBaseY = verdict.lines.length > 1 ? 378 : 398

  return (
    <div ref={rootRef} className={styles.root} data-testid="carbonyl-fate-sorter">
      <figure className={styles.stage}>
        <svg
          viewBox="0 0 560 430"
          role="img"
          aria-label={summary}
          className={styles.drawing}
          data-testid="carbonyl-fate-drawing"
        >
          {/* Aldol vs Cannizzaro & EAS sorting highlight badges */}
          <g>
            <rect
              x={14}
              y={14}
              width={256}
              height={34}
              rx={17}
              fill={
                alkaliGateActive
                  ? aldolPath
                    ? 'var(--caution-soft)'
                    : 'var(--success-soft)'
                  : 'var(--surface-raised)'
              }
              stroke={
                alkaliGateActive
                  ? aldolPath
                    ? 'var(--caution)'
                    : 'var(--success)'
                  : 'var(--border)'
              }
              strokeWidth={alkaliGateActive ? 1.8 : 1}
            />
            <text
              x={142}
              y={32}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={14}
              fontWeight={alkaliGateActive ? 600 : 500}
              fontFamily="var(--font-sans)"
              fill={
                alkaliGateActive
                  ? aldolPath
                    ? 'var(--caution)'
                    : 'var(--success)'
                  : 'var(--fg-muted)'
              }
            >
              {leftGateText}
            </text>

            <rect
              x={290}
              y={14}
              width={256}
              height={34}
              rx={17}
              fill={
                easGateActive
                  ? compound.aromatic
                    ? 'var(--accent-soft)'
                    : 'var(--caution-soft)'
                  : 'var(--surface-raised)'
              }
              stroke={
                easGateActive
                  ? compound.aromatic
                    ? 'var(--accent)'
                    : 'var(--caution)'
                  : 'var(--border)'
              }
              strokeWidth={easGateActive ? 1.8 : 1}
            />
            <text
              x={418}
              y={32}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={14}
              fontWeight={easGateActive ? 600 : 500}
              fontFamily="var(--font-sans)"
              fill={
                easGateActive
                  ? compound.aromatic
                    ? 'var(--accent)'
                    : 'var(--caution)'
                  : 'var(--fg-muted)'
              }
            >
              {rightGateText}
            </text>
          </g>

          {/* Reactant */}
          {outcome === 'meta-substitution' && (
            <g>
              <text
                x={100}
                y={84}
                textAnchor="middle"
                fontSize={14}
                fontWeight={600}
                fontFamily="var(--font-sans)"
                fill="var(--e-arrow)"
              >
                –C=O pulls π e⁻
              </text>
              <path
                d="M 116 128 Q 100 106 84 128"
                fill="none"
                stroke="var(--e-arrow)"
                strokeWidth={2}
                strokeDasharray="5 4"
                className={reducedMotion ? undefined : motionStyles.flowDash}
              />
            </g>
          )}

          {compound.condensed ? (
            <text
              x={100}
              y={174}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={26}
              fontWeight={600}
              fontFamily="var(--font-sans)"
              fill="var(--fg)"
            >
              {compound.condensed}
            </text>
          ) : (
            <SkeletalFormula
              graph={parseSmiles(compound.smiles)}
              scale={40}
              x={100}
              y={174}
              highlightAtoms={outcome === 'cannizzaro' ? [1] : undefined}
            />
          )}
          <text
            x={100}
            y={254}
            textAnchor="middle"
            fontSize={17}
            fontWeight={600}
            fontFamily="var(--font-sans)"
            fill="var(--fg)"
          >
            {name}
          </text>
          <text
            x={100}
            y={278}
            textAnchor="middle"
            fontSize={15}
            fontFamily="var(--font-sans)"
            fill="var(--fg-muted)"
          >
            {subscript(formulaOf(compound.smiles))}
          </text>

          {/* Animated reaction arrow */}
          <line x1={196} y1={174} x2={arrowEnd} y2={174} stroke="var(--fg-muted)" strokeWidth={2} strokeLinecap="round" />
          {arrowHeadOp > 0.05 && (
            <polygon points="296,174 282,168 282,180" fill="var(--fg-muted)" opacity={arrowHeadOp} />
          )}
          {conditionLabel.split('/').map((part, i, all) => (
            <text
              key={part}
              x={246}
              y={158 - (all.length - 1 - i) * 18}
              textAnchor="middle"
              fontSize={15}
              fontFamily="var(--font-sans)"
              fill="var(--fg-muted)"
            >
              {i < all.length - 1 ? `${part} +` : part}
            </text>
          ))}

          {/* Intermolecular H⁻ transfer arc for Cannizzaro */}
          {outcome === 'cannizzaro' && (
            <g>
              <path
                d={`M ${hP0.x} ${hP0.y} Q ${hP1.x} ${hP1.y} ${hP2.x} ${hP2.y}`}
                fill="none"
                stroke="var(--e-arrow)"
                strokeWidth={2.2}
                strokeDasharray="6 4"
                className={reducedMotion ? undefined : motionStyles.flowDash}
              />
              <polygon points="333,115 321,114 328,104" fill="var(--e-arrow)" />
              <circle
                cx={hPt.x}
                cy={hPt.y}
                r={16 + pulse * 1.4}
                fill="var(--surface)"
                stroke="var(--e-arrow)"
                strokeWidth={2}
              />
              <text
                x={hPt.x}
                y={hPt.y + 1}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={14}
                fontWeight={700}
                fontFamily="var(--font-sans)"
                fill="var(--e-arrow)"
              >
                H⁻
              </text>
            </g>
          )}

          {/* Meta-directing NO₂⁺ approach */}
          {outcome === 'meta-substitution' && (
            <g opacity={prodP}>
              <circle
                cx={484}
                cy={220}
                r={14 + pulse * 4}
                fill="var(--accent-soft)"
                stroke="var(--accent)"
                strokeWidth={2}
                opacity={0.55 + pulse * 0.35}
              />
              <rect
                x={no2Pt.x - 28}
                y={no2Pt.y - 14}
                width={56}
                height={28}
                rx={14}
                fill="var(--surface)"
                stroke="var(--accent)"
                strokeWidth={1.8}
              />
              <text
                x={no2Pt.x}
                y={no2Pt.y + 1}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={14}
                fontWeight={700}
                fontFamily="var(--font-sans)"
                fill="var(--accent)"
              >
                NO₂⁺
              </text>
            </g>
          )}

          {/* Products or sorting diversion box */}
          {products.length === 0 ? (
            <g opacity={lerp(0.25, 1, prodP)}>
              <rect
                x={322}
                y={122}
                width={220}
                height={108}
                rx={12}
                fill={alpha || (conditionId === 'dilute-alkali' && compound.alphaH) ? 'var(--caution-soft)' : 'var(--surface-raised)'}
                stroke={alpha || (conditionId === 'dilute-alkali' && compound.alphaH) ? 'var(--caution)' : 'var(--border)'}
                strokeWidth={1.5}
              />
              <text
                x={432}
                y={162}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={17}
                fontWeight={600}
                fontFamily="var(--font-sans)"
                fill="var(--fg)"
              >
                {alpha ? 'no Cannizzaro reaction' : 'no product'}
              </text>
              <text
                x={432}
                y={196}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={14}
                fontWeight={500}
                fontFamily="var(--font-sans)"
                fill={alpha || (conditionId === 'dilute-alkali' && compound.alphaH) ? 'var(--caution)' : 'var(--fg-muted)'}
              >
                {noProdSub}
              </text>
            </g>
          ) : (
            <g opacity={lerp(0.15, 1, prodP)} transform={`translate(${lerp(-10, 0, prodP)}, 0)`}>
              {products.map((p, i) => (
                <ProductBlock
                  key={p.smiles}
                  p={p}
                  x={p.role === 'nitro' ? 400 : 435}
                  y={p.role === 'nitro' ? 174 : i === 0 ? 128 : 280}
                />
              ))}
            </g>
          )}

          {verdict.lines.map((line, i) => (
            <text
              key={line}
              x={280}
              y={verdictBaseY + i * 19}
              textAnchor="middle"
              fontSize={16}
              fontFamily="var(--font-sans)"
              fill="var(--fg)"
            >
              {line}
            </text>
          ))}
        </svg>
      </figure>

      <p className={styles.verdict} aria-live="polite">
        <strong>{verdict.title}.</strong> {verdict.sentence}
      </p>

      <SimulationControls>
        <div className={styles.controls}>
          <Segmented<CarbonylId>
            label="Carbonyl compound"
            options={COMPOUND_OPTIONS}
            value={compoundId}
            onChange={setCompoundId}
          />
          <Segmented<ConditionId>
            label="Condition"
            options={CONDITION_OPTIONS}
            value={conditionId}
            onChange={setConditionId}
          />
          <div className={styles.action}>
            <Button variant="secondary" onClick={() => setReplayTick((t) => t + 1)}>
              Replay pathway
            </Button>
          </div>
        </div>
      </SimulationControls>
    </div>
  )
}
