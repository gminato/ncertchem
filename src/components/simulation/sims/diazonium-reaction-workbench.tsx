'use client'

import { useMemo, useState } from 'react'
import { Button, Segmented } from '@/components/controls'
import { SimulationControls } from '@/components/simulation/Simulation'
import type { SimulationProps } from '@/components/simulation/registry'
import {
  REAGENTS,
  REAGENT_GROUPS,
  SUBSTRATES,
  SYNTHESIS_CHALLENGES,
  TEMPERATURES,
  evaluateDiazoniumReaction,
  getSynthesisChallenge,
  type DiazoniumReagentId,
  type DiazoniumSubstrateId,
  type EvaluatedReactionOutcome,
  type ReagentGroupId,
  type SynthesisChallenge,
  type SynthesisChallengeId,
  type SynthesisNodeSpec,
  type TemperatureId,
} from '@/lib/chem/c12-u9-s8-diazonium'
import {
  ArylHexagon,
  AzoDimer,
  ChemArrow,
  DiazoniumStick,
  LabVessel,
  toneForSubstituent,
} from '@/components/animations/c12-unit9/s8-shared/DiazoniumArt'
import styles from './diazonium-reaction-workbench.module.css'

type Mode = 'bench' | 'planner'

const SVG_W = 620
const SVG_H = 400

const MODES = [
  { value: 'bench', label: 'Reaction Bench' },
  { value: 'planner', label: 'Synthesis Planner' },
] as const satisfies readonly { value: Mode; label: string }[]

const GROUP_ORDER: readonly ReagentGroupId[] = [
  'cu-halide-cn',
  'direct-redox-hydrolysis',
  'azo-coupling',
]

function wrapSvgLines(text: string, maxChars: number, maxLines = 2): string[] {
  const words = text.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let current = ''
  let truncated = false
  for (const w of words) {
    const candidate = current ? `${current} ${w}` : w
    if (candidate.length <= maxChars) {
      current = candidate
    } else {
      if (current) lines.push(current)
      if (lines.length >= maxLines) {
        current = ''
        truncated = true
        break
      }
      current = w
    }
  }
  if (current && lines.length < maxLines) lines.push(current)
  if (truncated && lines.length > 0) {
    const last = lines[lines.length - 1]
    lines[lines.length - 1] = last.length > maxChars - 3 ? `${last.slice(0, maxChars - 3)}...` : `${last}...`
  }
  return lines
}

function BenchFeatureStrip({ outcome }: { outcome: EvaluatedReactionOutcome }) {
  const id = outcome.reagent.id
  const isSandmeyerOrGattermann =
    id === 'sandmeyer-cl' || id === 'sandmeyer-br' || id === 'gattermann-cl' || id === 'gattermann-br'

  if (isSandmeyerOrGattermann) {
    const isSandmeyer = id.startsWith('sandmeyer')
    return (
      <g>
        <rect x={14} y={272} width={592} height={114} rx={12} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.2} />
        <text x={30} y={294} dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
          Yield Comparison: Sandmeyer vs Gattermann
        </text>

        <text x={30} y={326} dominantBaseline="central" fontSize={15} fontWeight={isSandmeyer ? 700 : 500} fontFamily="var(--font-sans)" fill={isSandmeyer ? 'var(--success)' : 'var(--fg-muted)'}>
          Sandmeyer (Cu₂X₂ / HX)
        </text>
        <rect x={246} y={316} width={220} height={18} rx={9} fill="var(--success-soft)" stroke="var(--success)" strokeWidth={isSandmeyer ? 1.6 : 1} />
        <rect x={246} y={316} width={196} height={18} rx={9} fill="var(--success)" opacity={isSandmeyer ? 0.85 : 0.45} />
        <text x={478} y={325} dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--success)">
          Better yield
        </text>

        <text x={30} y={362} dominantBaseline="central" fontSize={15} fontWeight={!isSandmeyer ? 700 : 500} fontFamily="var(--font-sans)" fill={!isSandmeyer ? 'var(--caution)' : 'var(--fg-muted)'}>
          Gattermann (Cu / HX)
        </text>
        <rect x={246} y={352} width={220} height={18} rx={9} fill="var(--caution-soft)" stroke="var(--caution)" strokeWidth={!isSandmeyer ? 1.6 : 1} />
        <rect x={246} y={352} width={132} height={18} rx={9} fill="var(--caution)" opacity={!isSandmeyer ? 0.85 : 0.45} />
        <text x={478} y={361} dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--caution)">
          Lower yield
        </text>
      </g>
    )
  }

  if (id === 'replacement-h-hypophosphorous' || id === 'replacement-h-ethanol') {
    const isAcid = id === 'replacement-h-hypophosphorous'
    return (
      <g>
        <rect x={14} y={272} width={592} height={114} rx={12} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.2} />
        <text x={30} y={296} dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
          Coupled Redox Transformation (Mild Reduction of -N₂⁺)
        </text>
        <text x={30} y={330} dominantBaseline="central" fontSize={15.5} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--accent)">
          {isAcid ? 'H₃PO₂ (phosphinic acid)  →  H₃PO₃ (phosphorous acid)' : 'CH₃CH₂OH (ethanol)  →  CH₃CHO (ethanal)'}
        </text>
        <text x={30} y={362} dominantBaseline="central" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
          {`By-products: ${outcome.byProducts}`}
        </text>
      </g>
    )
  }

  if (outcome.isAzoDimer) {
    return (
      <g>
        <rect x={14} y={288} width={592} height={98} rx={12} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.2} />
        <text x={30} y={314} dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
          {`Extended Conjugation: Ring 1 - N=N - Ring 2 (${outcome.dyeAppearance === 'orange' ? 'Orange' : 'Yellow'} Dye)`}
        </text>
        <text x={30} y={342} dominantBaseline="central" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
          {outcome.dyeAppearance === 'orange'
            ? 'Basic medium (OH⁻) activates phenoxide; para attack keeps N=N.'
            : 'Acidic medium (H⁺) couples aniline at para site; N=N stays.'}
        </text>
        <text x={30} y={368} dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--success)">
          {`By-products: ${outcome.byProducts} (Zero N₂ gas bubbles)`}
        </text>
      </g>
    )
  }

  const noteText = outcome.thermalWarning ?? outcome.syntheticImportanceNote
  const noteLines = wrapSvgLines(noteText, 68, 2)

  return (
    <g>
      <rect x={14} y={272} width={592} height={116} rx={12} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.2} />
      <text x={30} y={295} dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        {outcome.stateKind === 'product'
          ? `Product: ${outcome.productLabel} (${outcome.productFormula})`
          : outcome.namedReactionTag}
      </text>
      <text x={30} y={321} dominantBaseline="central" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
        {`By-products: ${outcome.byProducts}`}
      </text>
      {noteLines.map((line, i) => (
        <text
          key={`n-${i}`}
          x={30}
          y={348 + i * 21}
          dominantBaseline="central"
          fontSize={15}
          fontWeight={600}
          fontFamily="var(--font-sans)"
          fill={outcome.thermalWarning ? 'var(--caution)' : 'var(--accent)'}
        >
          {line}
        </text>
      ))}
    </g>
  )
}

function ReactionBenchSvg({
  outcome,
  reducedMotion,
}: {
  outcome: EvaluatedReactionOutcome
  reducedMotion: boolean
}) {
  const catFill = outcome.isAzoDimer
    ? 'var(--success-soft)'
    : outcome.stateKind === 'product'
      ? 'var(--accent-soft)'
      : 'var(--caution-soft)'
  const catTone = outcome.isAzoDimer
    ? 'var(--success)'
    : outcome.stateKind === 'product'
      ? 'var(--accent)'
      : 'var(--caution)'

  return (
    <svg
      viewBox={`0 0 ${SVG_W} ${SVG_H}`}
      role="img"
      aria-label={`Diazonium reaction stage: ${outcome.equation}`}
      className={styles.svg}
      data-testid="bench-stage-svg"
    >
      {/* Top status strip */}
      <rect x={14} y={12} width={322} height={30} rx={15} fill={catFill} />
      <text x={175} y={27} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill={catTone}>
        {outcome.categoryLabel}
      </text>

      <rect x={344} y={12} width={138} height={30} rx={15} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.1} />
      <text x={413} y={27} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
        {outcome.temperature.badge}
      </text>

      <rect x={490} y={12} width={116} height={30} rx={15} fill={outcome.n2Evolved ? 'var(--accent-soft)' : 'var(--surface-raised)'} stroke="var(--border)" strokeWidth={1.1} />
      <text x={548} y={27} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill={outcome.n2Evolved ? 'var(--accent)' : 'var(--fg-muted)'}>
        {outcome.n2Evolved ? 'N₂↑ gas' : 'No N₂ gas'}
      </text>

      {outcome.isAzoDimer && outcome.azoPartnerGroup ? (
        <>
          {/* Coupling mode: reactants top, azo dimer below, colorimetric vessel right */}
          <DiazoniumStick
            cx={86}
            cy={104}
            radius={19}
            paraGroup={outcome.substrate.paraGroup}
            counterion={outcome.substrate.counterion}
            showDetails={false}
          />
          <text x={244} y={104} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
            +
          </text>
          <ArylHexagon
            cx={306}
            cy={104}
            radius={19}
            orientation="flat"
            highlightPositions={[4]}
            substituents={[
              { position: 4, label: 'H', tone: 'c', bondLength: 11 },
              { position: 1, label: outcome.azoPartnerGroup, tone: outcome.azoPartnerGroup === 'OH' ? 'o' : 'n', bondLength: 11 },
            ]}
          />
          <ChemArrow
            x1={382}
            x2={474}
            y={104}
            above={outcome.reagent.arrowAbove}
            below={outcome.reagent.arrowBelow}
            aboveTone={outcome.dyeAppearance === 'orange' ? 'var(--heat)' : 'var(--caution)'}
          />

          <AzoDimer
            cx={246}
            cy={216}
            radius={22}
            leftParaGroup={outcome.substrate.paraGroup}
            partnerGroup={outcome.azoPartnerGroup}
            dyeAppearance={outcome.dyeAppearance}
          />
          <text x={246} y={264} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
            {outcome.productLabel}
          </text>
        </>
      ) : (
        <>
          {/* Displacement / Stability mode */}
          <DiazoniumStick
            cx={92}
            cy={152}
            radius={21}
            paraGroup={outcome.substrate.paraGroup}
            counterion={outcome.substrate.counterion}
            cleaving={outcome.n2Evolved}
          />

          <ChemArrow
            x1={246}
            x2={352}
            y={152}
            above={outcome.reagent.arrowAbove}
            below={outcome.reagent.arrowBelow}
          />

          <ArylHexagon
            cx={418}
            cy={152}
            radius={24}
            orientation="pointy"
            highlightPositions={outcome.productSubstituent === 'H' ? [1] : undefined}
            substituents={[
              {
                position: 1,
                label: outcome.productSubstituent,
                tone: toneForSubstituent(outcome.productSubstituent),
                bondLength: 13,
              },
              ...(outcome.substrate.paraGroup
                ? [{ position: 4 as const, label: outcome.substrate.paraGroup, tone: 'c' as const, bondLength: 13 }]
                : []),
            ]}
            caption={outcome.productFormula}
            captionYOffset={outcome.substrate.paraGroup ? 72 : 48}
          />
        </>
      )}

      {/* Right colorimetric & gas/precipitate flask */}
      <rect x={488} y={62} width={118} height={192} rx={12} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.2} />
      <LabVessel
        x={503}
        y={92}
        width={88}
        height={92}
        dyeAppearance={outcome.dyeAppearance}
        n2Bubbles={outcome.n2Evolved}
        precipitate={outcome.precipitatePresent}
        tempMode={outcome.temperature.id}
        label={
          outcome.dyeAppearance === 'orange'
            ? 'Orange dye'
            : outcome.dyeAppearance === 'yellow'
              ? 'Yellow dye'
              : outcome.precipitatePresent
                ? 'Solid ppt.'
                : 'Colourless'
        }
        subLabel={outcome.n2Evolved ? 'N₂ bubbles' : outcome.precipitatePresent ? 'Insoluble' : 'No N₂ gas'}
        reducedMotion={reducedMotion}
      />

      <BenchFeatureStrip outcome={outcome} />
    </svg>
  )
}

function SynthesisNodeDrawing({
  node,
  cx,
  cy,
}: {
  node: SynthesisNodeSpec
  cx: number
  cy: number
}) {
  if (node.azoPartnerGroup) {
    return (
      <g>
        <AzoDimer cx={cx} cy={cy} radius={20} partnerGroup={node.azoPartnerGroup} dyeAppearance="orange" />
        <text x={cx} y={cy + 46} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
          {node.name}
        </text>
      </g>
    )
  }

  const hasBottom = node.substituents.some((s) => s.position === 4)
  const captionLines =
    node.name.length > 22
      ? wrapSvgLines(node.name, 22, 2)
      : node.name

  return (
    <ArylHexagon
      cx={cx}
      cy={cy}
      radius={22}
      orientation="pointy"
      substituents={node.substituents.map((s) => ({
        position: s.position,
        label: s.label,
        tone: toneForSubstituent(s.label),
        bondLength: 12,
      }))}
      caption={captionLines}
      captionYOffset={hasBottom ? 68 : 48}
    />
  )
}

function shortPillLabel(node: SynthesisNodeSpec): string {
  if (node.formula.length <= 13) return node.formula
  if (node.name === '2,6-Dibromo-4-methylaniline') return '2,6-Br₂-ArNH₂'
  if (node.name === '2,6-Dibromo-4-methyldiazonium Cl⁻') return 'ArN₂⁺Cl⁻'
  if (node.name === '3,5-Dibromotoluene') return '3,5-Br₂-tol'
  if (node.name === 'p-Hydroxyazobenzene') return 'Orange dye'
  return node.formula.slice(0, 12)
}

function SynthesisPlannerSvg({
  challenge,
  selections,
  activeStepIndex,
}: {
  challenge: SynthesisChallenge
  selections: readonly (string | null)[]
  activeStepIndex: number
}) {
  const breadcrumbNodes = [
    { label: shortPillLabel(challenge.startNode), status: 'done' as const },
    ...challenge.steps.map((s, idx) => {
      const chosenId = selections[idx]
      const chosen = s.options.find((o) => o.id === chosenId)
      const status = chosen ? (chosen.isCorrect ? ('done' as const) : ('wrong' as const)) : ('pending' as const)
      return { label: shortPillLabel(s.productNode), status }
    }),
  ]

  const safeIdx = Math.min(2, Math.max(0, activeStepIndex))
  const stepSpec = challenge.steps[safeIdx]
  const precursorNode = safeIdx === 0 ? challenge.startNode : challenge.steps[safeIdx - 1].productNode
  const chosenId = selections[safeIdx]
  const chosenOption = stepSpec.options.find((o) => o.id === chosenId) ?? null
  const allSolved = challenge.steps.every((s, idx) => {
    const opt = s.options.find((o) => o.id === selections[idx])
    return opt?.isCorrect
  })

  return (
    <svg
      viewBox={`0 0 ${SVG_W} ${SVG_H}`}
      role="img"
      aria-label={`Synthesis planner for ${challenge.title}, inspecting Step ${safeIdx + 1}`}
      className={styles.svg}
      data-testid="planner-stage-svg"
    >
      {/* Top title */}
      <text x={SVG_W / 2} y={24} textAnchor="middle" dominantBaseline="central" fontSize={16.5} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        {challenge.title}
      </text>

      {/* 4-node breadcrumb progress bar */}
      {breadcrumbNodes.map((b, i) => {
        const px = 16 + i * 154
        const fill =
          b.status === 'done'
            ? 'var(--success-soft)'
            : b.status === 'wrong'
              ? 'var(--caution-soft)'
              : 'var(--surface-raised)'
        const stroke =
          b.status === 'done'
            ? 'var(--success)'
            : b.status === 'wrong'
              ? 'var(--caution)'
              : i === safeIdx + 1
                ? 'var(--accent)'
                : 'var(--border)'
        return (
          <g key={`bc-${i}`}>
            <rect x={px} y={48} width={126} height={34} rx={8} fill={fill} stroke={stroke} strokeWidth={1.3} />
            <text x={px + 63} y={65} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
              {b.label}
            </text>
            {i < 3 ? (
              <g>
                <line x1={px + 128} y1={65} x2={px + 148} y2={65} stroke={i === safeIdx ? 'var(--accent)' : 'var(--fg-muted)'} strokeWidth={2} />
                <polygon points={`${px + 153},65 ${px + 145},60 ${px + 145},70`} fill={i === safeIdx ? 'var(--accent)' : 'var(--fg-muted)'} />
              </g>
            ) : null}
          </g>
        )
      })}

      {/* Focused step canvas */}
      <rect x={16} y={96} width={588} height={208} rx={12} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.2} />
      <text x={32} y={116} dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--accent)">
        {stepSpec.prompt}
      </text>

      <SynthesisNodeDrawing node={precursorNode} cx={124} cy={196} />

      <ChemArrow
        x1={216}
        x2={366}
        y={196}
        above={chosenOption ? chosenOption.label : 'Choose Step reagent below'}
        below={chosenOption ? (chosenOption.isCorrect ? 'Step verified' : 'Detour product') : `Step ${safeIdx + 1} of 3`}
        aboveTone={
          chosenOption ? (chosenOption.isCorrect ? 'var(--success)' : 'var(--caution)') : 'var(--fg-muted)'
        }
        strokeTone={
          chosenOption ? (chosenOption.isCorrect ? 'var(--success)' : 'var(--caution)') : 'var(--fg-muted)'
        }
      />

      {chosenOption && !chosenOption.isCorrect ? (
        <g>
          <rect x={390} y={148} width={198} height={100} rx={12} fill="var(--caution-soft)" stroke="var(--caution)" strokeWidth={1.4} />
          <text x={489} y={184} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--caution)">
            Wrong detour!
          </text>
          <text x={489} y={214} textAnchor="middle" dominantBaseline="central" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg)">
            {chosenOption.detourName ?? 'Off-target product'}
          </text>
        </g>
      ) : (
        <SynthesisNodeDrawing node={stepSpec.productNode} cx={476} cy={196} />
      )}

      {/* Bottom explanation strip */}
      <rect
        x={16}
        y={312}
        width={588}
        height={80}
        rx={12}
        fill={allSolved ? 'var(--success-soft)' : 'var(--surface-raised)'}
        stroke={allSolved ? 'var(--success)' : 'var(--border)'}
        strokeWidth={1.2}
      />
      <text x={32} y={332} dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill={allSolved ? 'var(--success)' : 'var(--fg)'}>
        {allSolved
          ? wrapSvgLines(`Solved: ${challenge.startNode.name} → ${challenge.targetNode.name}`, 66, 1)[0]
          : wrapSvgLines(`Why diazonium? ${challenge.goalReason}`, 66, 1)[0]}
      </text>
      {(chosenOption
        ? wrapSvgLines(chosenOption.feedback, 70, 2)
        : ['Select a reagent button for Step 1, Step 2, and Step 3 below.']
      ).map((line, i) => (
        <text key={`fb-${i}`} x={32} y={356 + i * 20} dominantBaseline="central" fontSize={15} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
          {line}
        </text>
      ))}
    </svg>
  )
}

/**
 * Flagship interactive Simulation for Class 12 Unit 9 Section 9.9-9.10:
 * Covers all 13 NCERT diazonium reactions (with substrate + thermal effects)
 * and an interactive 3-step aromatic synthesis planner.
 */
export function DiazoniumReactionWorkbench({ reducedMotion }: SimulationProps) {
  const [mode, setMode] = useState<Mode>('bench')
  const [substrateId, setSubstrateId] = useState<DiazoniumSubstrateId>('chloride')
  const [reagentId, setReagentId] = useState<DiazoniumReagentId>('sandmeyer-cl')
  const [temperatureId, setTemperatureId] = useState<TemperatureId>('cold')

  const [challengeId, setChallengeId] = useState<SynthesisChallengeId>('toluidine-dibromotoluene')
  const [activePlannerStep, setActivePlannerStep] = useState<number>(0)
  const [plannerSelections, setPlannerSelections] = useState<Record<SynthesisChallengeId, (string | null)[]>>({
    'toluidine-dibromotoluene': [null, null, null],
    'nitrobenzene-benzonitrile': [null, null, null],
    'aniline-fluorobenzene': [null, null, null],
    'nitrobenzene-orange-dye': [null, null, null],
  })

  const outcome = useMemo(
    () => evaluateDiazoniumReaction(substrateId, reagentId, temperatureId),
    [substrateId, reagentId, temperatureId],
  )

  const challenge = useMemo(() => getSynthesisChallenge(challengeId), [challengeId])
  const currentSelections = plannerSelections[challengeId]

  const selectReagent = (nextId: DiazoniumReagentId) => {
    const spec = REAGENTS.find((r) => r.id === nextId)
    setReagentId(nextId)
    if (spec) setTemperatureId(spec.defaultTemp)
  }

  const pickPlannerOption = (stepIdx: number, optionId: string) => {
    setActivePlannerStep(stepIdx)
    setPlannerSelections((prev) => {
      const nextArr = [...prev[challengeId]]
      nextArr[stepIdx] = optionId
      return { ...prev, [challengeId]: nextArr }
    })
  }

  const solvePlanner = () => {
    setPlannerSelections((prev) => ({
      ...prev,
      [challengeId]: challenge.steps.map((s) => s.options.find((o) => o.isCorrect)?.id ?? null),
    }))
    setActivePlannerStep(2)
  }

  const resetPlanner = () => {
    setPlannerSelections((prev) => ({
      ...prev,
      [challengeId]: [null, null, null],
    }))
    setActivePlannerStep(0)
  }

  const benchBadgeClass =
    outcome.dyeAppearance !== 'colourless' || outcome.stateKind === 'product'
      ? styles.stageBadgeSuccess
      : styles.stageBadgeCaution

  const plannerCorrectCount = challenge.steps.filter((s, idx) => {
    const opt = s.options.find((o) => o.id === currentSelections[idx])
    return opt?.isCorrect
  }).length

  const liveSummary =
    mode === 'bench'
      ? `${outcome.categoryLabel}. ${outcome.namedReactionTag}. ${outcome.equation}. Product: ${outcome.productLabel}. By-products: ${outcome.byProducts}.`
      : `${challenge.title}. Solved ${plannerCorrectCount} of 3 steps. Inspecting Step ${activePlannerStep + 1}: ${challenge.steps[activePlannerStep]?.prompt}.`

  return (
    <div className={styles.root} data-testid="diazonium-reaction-workbench">
      <div className={styles.twoZone}>
        <div className={styles.visualCol}>
          <div className={styles.stageCard}>
            <div className={styles.stageHeader}>
              <span className={styles.stageLabel}>
                {mode === 'bench' ? 'Diazonium Reaction Stage' : '3-Step Aromatic Synthesis Stage'}
              </span>
              {mode === 'bench' ? (
                <span className={`${styles.stageBadge} ${benchBadgeClass}`} data-testid="workbench-status-badge">
                  {outcome.namedReactionTag}
                </span>
              ) : (
                <span
                  className={`${styles.stageBadge} ${plannerCorrectCount === 3 ? styles.stageBadgeSuccess : ''}`}
                  data-testid="planner-status-badge"
                >
                  {`${plannerCorrectCount}/3 Steps Verified`}
                </span>
              )}
            </div>

            {mode === 'bench' ? (
              <ReactionBenchSvg outcome={outcome} reducedMotion={reducedMotion} />
            ) : (
              <SynthesisPlannerSvg
                challenge={challenge}
                selections={currentSelections}
                activeStepIndex={activePlannerStep}
              />
            )}
          </div>
        </div>

        <div className={styles.readoutCol}>
          {mode === 'bench' ? (
            <>
              <h4 className={styles.pathwayTitle} data-testid="workbench-title">
                {outcome.record.title}
              </h4>
              <p className={styles.equationBox} data-testid="workbench-equation">
                {outcome.equation}
              </p>

              <div className={styles.readoutGrid}>
                <div className={styles.readoutCard}>
                  <span className={styles.readoutKey}>Reaction Category &amp; Tag</span>
                  <span className={styles.pill} data-testid="workbench-category">
                    {outcome.categoryLabel}
                  </span>
                </div>

                <div className={styles.readoutCard}>
                  <span className={styles.readoutKey}>Products &amp; By-products</span>
                  <p className={styles.readoutValue} data-testid="workbench-products">
                    <strong>{outcome.productLabel}</strong>
                    {` | By-products: ${outcome.byProducts}`}
                  </p>
                </div>

                <div className={styles.readoutCard}>
                  <span className={styles.readoutKey}>Yield &amp; Mechanism Note</span>
                  <p className={styles.readoutValue} data-testid="workbench-mechanism">
                    {outcome.yieldAndMechanismNote}
                  </p>
                </div>

                <div className={styles.readoutCard}>
                  <span className={styles.readoutKey}>Section 9.10 Synthetic Importance</span>
                  <p className={styles.readoutValue} data-testid="workbench-importance">
                    {outcome.syntheticImportanceNote}
                  </p>
                </div>

                {outcome.thermalWarning ? (
                  <p className={styles.warningNote} data-testid="workbench-warning">
                    {outcome.thermalWarning}
                  </p>
                ) : null}
              </div>
            </>
          ) : (
            <>
              <h4 className={styles.pathwayTitle} data-testid="planner-title">
                {challenge.title}
              </h4>
              <p className={styles.equationBox} data-testid="planner-goal">
                {`${challenge.startNode.name} (${challenge.startNode.formula}) → ${challenge.targetNode.name} (${challenge.targetNode.formula})`}
              </p>

              <div className={styles.readoutGrid}>
                <div className={styles.readoutCard}>
                  <span className={styles.readoutKey}>Why Direct Substitution Fails</span>
                  <p className={styles.readoutValue}>{challenge.goalReason}</p>
                </div>

                <div className={styles.readoutCard}>
                  <span className={styles.readoutKey}>{`Step ${activePlannerStep + 1} Feedback`}</span>
                  <p className={styles.readoutValue} data-testid="planner-feedback">
                    {(() => {
                      const s = challenge.steps[activePlannerStep]
                      const sel = currentSelections[activePlannerStep]
                      const opt = s?.options.find((o) => o.id === sel)
                      return opt
                        ? opt.feedback
                        : `Choose a reagent for ${s?.prompt ?? 'this step'} in the controls below.`
                    })()}
                  </p>
                </div>
              </div>
            </>
          )}

          <p className={styles.srOnly} aria-live="polite" data-testid="workbench-live">
            {liveSummary}
          </p>
        </div>
      </div>

      <SimulationControls>
        <div className={styles.controlsRoot}>
          <div className={styles.topControlRow}>
            <div className={styles.controlGroup}>
              <span className={styles.groupLabel}>Workbench Mode</span>
              <Segmented<Mode> label="Workbench Mode" options={MODES} value={mode} onChange={setMode} />
            </div>

            {mode === 'bench' ? (
              <>
                <div className={styles.controlGroup}>
                  <span className={styles.groupLabel}>Diazonium Substrate</span>
                  <Segmented<DiazoniumSubstrateId>
                    label="Diazonium Substrate"
                    options={SUBSTRATES.map((s) => ({ value: s.id, label: s.label }))}
                    value={substrateId}
                    onChange={setSubstrateId}
                  />
                </div>

                <div className={styles.controlGroup}>
                  <span className={styles.groupLabel}>Temperature Condition</span>
                  <Segmented<TemperatureId>
                    label="Temperature Condition"
                    options={TEMPERATURES.map((t) => ({ value: t.id, label: t.label }))}
                    value={temperatureId}
                    onChange={setTemperatureId}
                  />
                </div>
              </>
            ) : null}
          </div>

          {mode === 'bench' ? (
            <div className={styles.reagentGroups} role="group" aria-label="Diazonium reagents">
              {GROUP_ORDER.map((grp) => (
                <div key={grp} className={styles.groupBox}>
                  <span className={styles.groupLabel}>{REAGENT_GROUPS[grp]}</span>
                  <div className={styles.buttonWrap}>
                    {REAGENTS.filter((r) => r.group === grp).map((r) => {
                      const active = r.id === reagentId
                      return (
                        <Button
                          key={r.id}
                          variant="secondary"
                          aria-pressed={active}
                          className={`${styles.optionButton} ${active ? styles.pressed : ''}`}
                          onClick={() => selectReagent(r.id)}
                        >
                          {r.buttonLabel}
                        </Button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              <div className={styles.groupBox} role="group" aria-label="Target aromatic conversion">
                <span className={styles.groupLabel}>Select Target 3-Step Conversion</span>
                <div className={styles.buttonWrap}>
                  {SYNTHESIS_CHALLENGES.map((c) => {
                    const active = c.id === challengeId
                    return (
                      <Button
                        key={c.id}
                        variant="secondary"
                        aria-pressed={active}
                        className={`${styles.optionButton} ${active ? styles.pressed : ''}`}
                        onClick={() => {
                          setChallengeId(c.id)
                          setActivePlannerStep(0)
                        }}
                      >
                        {c.buttonLabel}
                      </Button>
                    )
                  })}
                </div>
              </div>

              <div className={styles.plannerStepsGrid}>
                {challenge.steps.map((s, idx) => {
                  const chosenId = currentSelections[idx]
                  return (
                    <div
                      key={s.stepNumber}
                      className={`${styles.plannerStepCard} ${idx === activePlannerStep ? styles.plannerStepCardActive : ''}`}
                      role="group"
                      aria-label={`Step ${s.stepNumber} reagent options`}
                    >
                      <span className={styles.groupLabel}>{s.prompt}</span>
                      <div className={styles.buttonWrap}>
                        {s.options.map((opt) => {
                          const active = opt.id === chosenId
                          return (
                            <Button
                              key={opt.id}
                              variant="secondary"
                              aria-pressed={active}
                              className={`${styles.optionButton} ${active ? styles.pressed : ''}`}
                              onClick={() => pickPlannerOption(idx, opt.id)}
                            >
                              {opt.label}
                            </Button>
                          )
                        })}
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className={styles.plannerUtilityRow}>
                <Button variant="primary" onClick={solvePlanner}>
                  Autofill Correct Route
                </Button>
                <Button variant="secondary" onClick={resetPlanner}>
                  Reset Route
                </Button>
              </div>
            </>
          )}
        </div>
      </SimulationControls>
    </div>
  )
}
