'use client'

import { useRef, useState } from 'react'
import { Button, Segmented, Slider, Toggle } from '@/components/controls'
import { SimulationControls } from '@/components/simulation/Simulation'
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
import { AromaticRing, StraightArrow, TagPill } from '@/components/animations/c12-unit7/phenol-prep/PhenolChemSvg'
import {
  CHLOROBENZENE_EQUATION_PRESSURE_ATM,
  CHLOROBENZENE_TARGET_TEMP_K,
  DEFAULT_WORKBENCH_STATE,
  evaluateWorkbench,
  type PipelineStageVisual,
  type PipelineStatusKind,
  type RouteSubstrateId,
  type WorkbenchState,
} from '@/lib/chem/c12-u7-s5-phenol-prep'
import { SMath } from '@/lib/stable-math'
import styles from './phenol-route-workbench.module.css'

const SUBSTRATE_OPTIONS: readonly { value: RouteSubstrateId; label: string }[] = [
  { value: 'chlorobenzene', label: 'Chlorobenzene (C₆H₅Cl)' },
  { value: 'benzene', label: 'Benzene (C₆H₆)' },
  { value: 'aniline', label: 'Aniline (C₆H₅NH₂)' },
  { value: 'cumene', label: 'Cumene (isopropylbenzene)' },
]

const BENZENE_STEP1_OPTIONS = [
  { value: 'none', label: 'None' },
  { value: 'oleum', label: 'Oleum' },
] as const

const BENZENE_STEP2_OPTIONS = [
  { value: 'aqueous', label: 'Aqueous NaOH' },
  { value: 'molten', label: 'Molten NaOH + heat' },
] as const

const ANILINE_STEP2_OPTIONS = [
  { value: 'cold', label: 'Keep cold' },
  { value: 'warm', label: 'Warm with H₂O' },
] as const

const ROUTE_TITLES: Readonly<Record<RouteSubstrateId, string>> = {
  chlorobenzene: 'Route 1: From haloarenes (chlorobenzene fusion)',
  benzene: 'Route 2: From benzenesulphonic acid',
  aniline: 'Route 3: From diazonium salts',
  cumene: 'Route 4: From cumene (industrial manufacture)',
}

const VB_W = 820
const VB_H = 336

function statusColors(kind: PipelineStatusKind): { fill: string; stroke: string; text: string } {
  switch (kind) {
    case 'complete':
      return { fill: 'var(--success-soft)', stroke: 'var(--success)', text: 'var(--success)' }
    case 'intermediate':
      return { fill: 'var(--accent-soft)', stroke: 'var(--accent)', text: 'var(--accent)' }
    case 'trapped':
      return { fill: 'var(--caution-soft)', stroke: 'var(--caution)', text: 'var(--caution)' }
    case 'blocked':
    case 'decomposed':
      return { fill: 'var(--caution-soft)', stroke: 'var(--proton)', text: 'var(--proton)' }
  }
}

function StageSpecies({
  node,
  x,
  y,
  opacity = 1,
}: {
  node: PipelineStageVisual
  x: number
  y: number
  opacity?: number
}) {
  const r = 36
  if (node.kind === 'blocked' || node.kind === 'degraded') {
    const stroke = node.kind === 'degraded' ? 'var(--proton)' : 'var(--caution)'
    const lines = node.formula.split('\n')
    const twoLines = lines.length > 1
    return (
      <g transform={`translate(${x}, ${y})`} opacity={opacity}>
        <rect
          x={-74}
          y={-44}
          width={148}
          height={88}
          rx={12}
          fill="var(--caution-soft)"
          stroke={stroke}
          strokeWidth={1.8}
          strokeDasharray="6 4"
          data-stage-box="true"
        />
        <text
          x={0}
          y={twoLines ? -22 : -12}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={16}
          fontWeight={700}
          fontFamily="var(--font-sans)"
          fill={stroke}
        >
          {node.kind === 'degraded' ? 'Decomposed' : 'Blocked'}
        </text>
        {lines.map((line, idx) => (
          <text
            key={idx}
            x={0}
            y={twoLines ? 3 + idx * 21 : 15}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={16}
            fontFamily="var(--font-sans)"
            fill="var(--fg)"
          >
            {line}
          </text>
        ))}
        <text
          x={0}
          y={r + 26}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={16}
          fontWeight={600}
          fontFamily="var(--font-sans)"
          fill="var(--fg)"
        >
          {node.label}
        </text>
      </g>
    )
  }

  const topSubstituentMap = {
    benzene: undefined,
    chlorobenzene: { label: 'Cl', color: 'var(--atom-hal)', bondHighlight: true },
    benzenesulphonicAcid: { label: 'SO₃H', color: 'var(--atom-s)', anchor: 'first-atom' as const },
    phenoxide: { label: 'O⁻ Na⁺', color: 'var(--atom-o)', anchor: 'first-atom' as const },
    aniline: { label: 'NH₂', color: 'var(--atom-n)', anchor: 'first-atom' as const },
    diazonium: { label: 'N₂⁺ Cl⁻', color: 'var(--atom-n)', anchor: 'first-atom' as const },
    cumene: { label: 'CH(CH₃)₂', color: 'var(--fg)', anchor: 'first-atom' as const },
    hydroperoxide: { label: 'C(CH₃)₂OOH', color: 'var(--atom-o)', anchor: 'first-atom' as const },
    phenol: { label: 'OH', color: 'var(--atom-o)', anchor: 'first-atom' as const },
  } as const

  const highlightRing = node.kind === 'phenol'
  const ringFill = node.kind === 'phenol' ? 'var(--success-soft)' : undefined

  return (
    <AromaticRing
      x={x}
      y={y}
      r={r}
      opacity={opacity}
      highlightRing={highlightRing}
      ringFill={ringFill}
      topSubstituent={topSubstituentMap[node.kind]}
      caption={node.label}
      subcaption={node.formula}
      captionColor={node.kind === 'phenol' ? 'var(--success)' : 'var(--fg)'}
    />
  )
}

function FlowPacket({
  x1,
  x2,
  y,
  phase,
  visible,
  color,
}: {
  x1: number
  x2: number
  y: number
  phase: number
  visible: boolean
  color: string
}) {
  if (!visible) return null
  const pt = quadPoint({ x: x1, y }, { x: (x1 + x2) / 2, y: y - 10 }, { x: x2, y }, phase)
  const fade = phase < 0.14 ? phase / 0.14 : phase > 0.85 ? (1 - phase) / 0.15 : 1
  return (
    <g opacity={Math.max(0.15, fade)}>
      <circle cx={pt.x} cy={pt.y} r={6} fill={color} fillOpacity={0.22} />
      <circle cx={pt.x} cy={pt.y} r={2.8} fill={color} />
    </g>
  )
}

export function PhenolRouteWorkbench({ reducedMotion }: SimulationProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)

  const [state, setState] = useState<WorkbenchState>(DEFAULT_WORKBENCH_STATE)
  const [routeTick, setRouteTick] = useState(0)
  const outcome = evaluateWorkbench(state)

  const playKey = `${state.substrate}-${outcome.statusKind}-${outcome.step1Active}-${outcome.step2Active}-${routeTick}`
  const progress = useProgressPlay(playKey, reducedMotion, 1.25)
  const cycle = useAmbientCycle(isActive, reducedMotion, 2.8, 0.35)

  const badgeStyle = statusColors(outcome.statusKind)
  const step1Blocked = !outcome.step1Active && (outcome.statusKind === 'blocked' || outcome.statusKind === 'decomposed')
  const step2Blocked = outcome.step2Blocked
  const step2Caution = !outcome.step2Active && !step2Blocked && outcome.statusKind === 'trapped'

  const arrow1P = smooth01(segmentProgress(progress, 0.05, 0.42))
  const intP = smooth01(segmentProgress(progress, 0.24, 0.62))
  const arrow2P = smooth01(segmentProgress(progress, 0.44, 0.78))
  const prodP = smooth01(segmentProgress(progress, 0.62, 0.98))

  const flowPhase = (cycle * 1.4) % 1
  const bubbleShift = reducedMotion || !outcome.gasBubbles ? 0 : SMath.sin(cycle * Math.PI * 2) * 4.5
  const heatPulse = reducedMotion ? 0.16 : 0.14 + 0.14 * SMath.sin(cycle * Math.PI * 2)
  const step1Heat = state.substrate === 'chlorobenzene' && state.chloroTempK >= 520 && outcome.step1Active
  const step2Heat =
    (state.substrate === 'benzene' && state.benzeneStep2 === 'molten' && outcome.step2Active) ||
    (state.substrate === 'aniline' && state.anilineStep2 === 'warm' && outcome.step2Active)

  const statusPillWidth = Math.max(128, Math.ceil(outcome.statusLabel.length * 10 + 32))
  const statusPillX = VB_W - 20 - statusPillWidth / 2

  const gasBubbleOffsets = [
    { dx: -18, r: 3.0, off: 0.0 },
    { dx: -4, r: 3.8, off: 0.28 },
    { dx: 10, r: 2.8, off: 0.56 },
    { dx: 22, r: 3.4, off: 0.8 },
  ]

  return (
    <div ref={rootRef} className={styles.sim}>
      <div className={styles.stage}>
        <svg
          className={styles.scene}
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          role="img"
          aria-label={outcome.liveSummary}
        >
          {/* Header row */}
          <text
            x={24}
            y={30}
            textAnchor="start"
            dominantBaseline="central"
            fontSize={18}
            fontWeight={700}
            fontFamily="var(--font-sans)"
            fill="var(--fg)"
          >
            {ROUTE_TITLES[state.substrate]}
          </text>
          <TagPill
            x={statusPillX}
            y={30}
            text={outcome.statusLabel}
            width={statusPillWidth}
            height={32}
            fill={badgeStyle.fill}
            stroke={badgeStyle.stroke}
            textColor={badgeStyle.text}
            fontSize={16}
          />

          {/* Stage column headings */}
          <text x={90} y={66} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
            Substrate
          </text>
          <text x={394} y={66} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
            Intermediate
          </text>
          <text x={710} y={66} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
            Workup / Product
          </text>

          {/* Pipeline species and arrows */}
          <StageSpecies node={outcome.startNode} x={90} y={176} />

          {step1Heat ? (
            <line
              x1={148}
              y1={176}
              x2={296}
              y2={176}
              stroke="var(--heat)"
              strokeWidth={11}
              strokeLinecap="round"
              opacity={heatPulse * arrow1P}
            />
          ) : null}
          <StraightArrow
            x1={144}
            y1={176}
            x2={308}
            y2={176}
            above={[outcome.step1Reagent]}
            below={[outcome.step1Condition]}
            color={outcome.step1Active ? 'var(--accent)' : 'var(--fg-muted)'}
            aboveColor={outcome.step1Active ? 'var(--fg)' : 'var(--fg-muted)'}
            blocked={step1Blocked}
            opacity={0.3 + 0.7 * arrow1P}
          />
          <FlowPacket
            x1={152}
            x2={296}
            y={176}
            phase={flowPhase}
            visible={!reducedMotion && outcome.step1Active && arrow1P > 0.5}
            color={step1Heat ? 'var(--heat)' : 'var(--accent)'}
          />

          <StageSpecies node={outcome.intermediateNode} x={394} y={176} opacity={0.22 + 0.78 * intP} />

          {step2Heat ? (
            <line
              x1={484}
              y1={176}
              x2={612}
              y2={176}
              stroke="var(--heat)"
              strokeWidth={11}
              strokeLinecap="round"
              opacity={heatPulse * arrow2P}
            />
          ) : null}
          <StraightArrow
            x1={480}
            y1={176}
            x2={624}
            y2={176}
            above={[outcome.step2Reagent]}
            below={[outcome.step2Condition]}
            color={outcome.step2Active ? 'var(--success)' : step2Caution ? 'var(--caution)' : 'var(--fg-muted)'}
            aboveColor={outcome.step2Active || step2Caution ? 'var(--fg)' : 'var(--fg-muted)'}
            belowColor={step2Caution ? 'var(--caution)' : 'var(--fg-muted)'}
            dashed={!outcome.step2Active}
            blocked={step2Blocked}
            opacity={0.25 + 0.75 * arrow2P}
          />
          <FlowPacket
            x1={488}
            x2={612}
            y={176}
            phase={(flowPhase + 0.4) % 1}
            visible={!reducedMotion && outcome.step2Active && arrow2P > 0.5}
            color="var(--success)"
          />

          <StageSpecies node={outcome.productNode} x={710} y={176} opacity={0.2 + 0.8 * prodP} />

          {/* Animated N2 gas bubbles for diazonium hydrolysis / decomposition */}
          {outcome.gasBubbles && (
            <g>
              {!reducedMotion &&
                gasBubbleOffsets.map((b, idx) => {
                  const t = (cycle * 1.45 + b.off) % 1
                  const by = lerp(164, 120, t)
                  const bx = 552 + b.dx + SMath.sin(t * Math.PI * 2 + idx) * 2
                  const alpha = SMath.sin(t * Math.PI) * 0.82
                  return (
                    <circle
                      key={idx}
                      cx={bx}
                      cy={by}
                      r={b.r}
                      fill="var(--accent-soft)"
                      stroke="var(--accent)"
                      strokeWidth={1.4}
                      opacity={alpha}
                    />
                  )
                })}
              <g transform={`translate(0, ${bubbleShift.toFixed(2)})`} opacity={0.3 + 0.7 * prodP}>
                <TagPill
                  x={552}
                  y={102}
                  text="N₂ ↑ gas"
                  width={106}
                  fill="var(--accent-soft)"
                  stroke="var(--accent)"
                  textColor="var(--accent)"
                  fontSize={16}
                />
              </g>
            </g>
          )}

          {/* Co-product / by-product pill in bottom margin */}
          {outcome.coProductFormula && (
            <g opacity={0.25 + 0.75 * prodP}>
              <TagPill
                x={710}
                y={302}
                text={`+ ${outcome.coProductFormula}`}
                width={186}
                fill="var(--surface-raised)"
                stroke="var(--border)"
                textColor="var(--fg)"
                fontSize={16}
              />
            </g>
          )}
        </svg>
      </div>

      <div className={styles.statusBanner} data-status={outcome.statusKind}>
        <span className={styles.statusBadge}>{outcome.statusLabel}</span>
        <p className={styles.explanation}>{outcome.explanation}</p>
      </div>

      <div className={styles.ledger}>
        <div className={styles.card}>
          <span className={styles.cardLabel}>Active intermediate</span>
          <span className={styles.cardValue} data-testid="readout-intermediate">
            {outcome.activeIntermediateText}
          </span>
        </div>
        <div className={styles.card}>
          <span className={styles.cardLabel}>Organic product(s)</span>
          <span className={styles.cardValue} data-testid="readout-products">
            {outcome.organicProductsText}
          </span>
        </div>
        <div className={styles.card}>
          <span className={styles.cardLabel}>By-products</span>
          <span className={styles.cardValue} data-testid="readout-byproducts">
            {outcome.byProductsText}
          </span>
        </div>
      </div>

      <p className={styles.srOnly} aria-live="polite">
        {outcome.liveSummary}
      </p>

      <SimulationControls>
        <div className={styles.controlsRoot}>
          <div className={styles.controlRow}>
            <div className={styles.controlBlock}>
              <span className={styles.controlTitle}>Starting substrate</span>
              <Segmented
                label="Starting substrate"
                options={SUBSTRATE_OPTIONS}
                value={state.substrate}
                onChange={(substrate) => setState((prev) => ({ ...prev, substrate }))}
              />
            </div>
            <Button variant="secondary" onClick={() => setRouteTick((t) => t + 1)}>
              Replay route
            </Button>
          </div>

          {state.substrate === 'chlorobenzene' && (
            <div className={styles.controlRow}>
              <div className={styles.sliderWrap}>
                <Slider
                  label="Fusion temperature"
                  min={300}
                  max={650}
                  step={1}
                  unit="K"
                  value={state.chloroTempK}
                  onChange={(chloroTempK) => setState((prev) => ({ ...prev, chloroTempK }))}
                />
                <span className={styles.targetNote}>Target: {CHLOROBENZENE_TARGET_TEMP_K} K</span>
              </div>
              <div className={styles.sliderWrap}>
                <Slider
                  label="Pressure"
                  min={1}
                  max={350}
                  step={1}
                  unit="atm"
                  value={state.chloroPressureAtm}
                  onChange={(chloroPressureAtm) => setState((prev) => ({ ...prev, chloroPressureAtm }))}
                />
                <span className={styles.targetNote}>Target: 300-320 atm</span>
              </div>
              <Toggle
                label="HCl workup (acidification)"
                checked={state.chloroAcidify}
                onChange={(chloroAcidify) => setState((prev) => ({ ...prev, chloroAcidify }))}
              />
              <Button
                variant="secondary"
                onClick={() =>
                  setState((prev) => ({
                    ...prev,
                    chloroTempK: CHLOROBENZENE_TARGET_TEMP_K,
                    chloroPressureAtm: CHLOROBENZENE_EQUATION_PRESSURE_ATM,
                    chloroAcidify: true,
                  }))
                }
              >
                Set NCERT target
              </Button>
            </div>
          )}

          {state.substrate === 'benzene' && (
            <div className={styles.controlRow}>
              <div className={styles.controlBlock}>
                <span className={styles.controlTitle}>Step 1 reagent</span>
                <Segmented
                  label="Step 1 reagent"
                  options={BENZENE_STEP1_OPTIONS}
                  value={state.benzeneStep1}
                  onChange={(benzeneStep1) => setState((prev) => ({ ...prev, benzeneStep1 }))}
                />
              </div>
              <div className={styles.controlBlock}>
                <span className={styles.controlTitle}>Step 2 fusion</span>
                <Segmented
                  label="Step 2 fusion"
                  options={BENZENE_STEP2_OPTIONS}
                  value={state.benzeneStep2}
                  onChange={(benzeneStep2) => setState((prev) => ({ ...prev, benzeneStep2 }))}
                />
              </div>
              <Toggle
                label="Step 3 acidification (H⁺)"
                checked={state.benzeneAcidify}
                onChange={(benzeneAcidify) => setState((prev) => ({ ...prev, benzeneAcidify }))}
              />
            </div>
          )}

          {state.substrate === 'aniline' && (
            <div className={styles.controlRow}>
              <div className={styles.sliderWrap}>
                <Slider
                  label="Diazotisation temperature"
                  min={268}
                  max={310}
                  step={1}
                  unit="K"
                  value={state.anilineTempK}
                  onChange={(anilineTempK) => setState((prev) => ({ ...prev, anilineTempK }))}
                />
                <span className={styles.targetNote}>Safe window: 273-278 K</span>
              </div>
              <div className={styles.controlBlock}>
                <span className={styles.controlTitle}>Step 2 hydrolysis</span>
                <Segmented
                  label="Step 2 hydrolysis"
                  options={ANILINE_STEP2_OPTIONS}
                  value={state.anilineStep2}
                  onChange={(anilineStep2) => setState((prev) => ({ ...prev, anilineStep2 }))}
                />
              </div>
            </div>
          )}

          {state.substrate === 'cumene' && (
            <div className={styles.controlRow}>
              <Toggle
                label="Step 1: O₂ (air) oxidation"
                checked={state.cumeneOxygen}
                onChange={(cumeneOxygen) => setState((prev) => ({ ...prev, cumeneOxygen }))}
              />
              <Toggle
                label="Step 2: Dilute acid (H⁺ / H₂O)"
                checked={state.cumeneAcid}
                onChange={(cumeneAcid) => setState((prev) => ({ ...prev, cumeneAcid }))}
              />
            </div>
          )}
        </div>
      </SimulationControls>
    </div>
  )
}
