'use client'

import { useMemo, useState } from 'react'
import { Button, Segmented } from '@/components/controls'
import { CurvedArrow, SkeletalFormula, skeletalBounds } from '@/components/organic'
import { SimulationControls } from '@/components/simulation/Simulation'
import {
  CarbonBadge,
  ChemArrow,
  PhthalimideRing,
  PointyBenzene,
  SvgCard,
  type Tone,
} from '@/components/animations/c12-unit9/s2-shared/AminePrepSvgPrimitives'
import {
  DEFAULT_EXPLORER_CONDITIONS,
  HALIDE_REACTIVITY_LIST,
  PLANNER_PRECURSORS,
  PLANNER_REAGENTS,
  PLANNER_RECOMMENDED_ROUTES,
  PLANNER_TARGETS,
  evaluatePlannerChoice,
  resolveMethodExplorer,
  substratesForMethod,
  type AmmoniaRatio,
  type AmmonolysisBarEntry,
  type ExplorerConditions,
  type GabrielStageId,
  type HalideReactivityInfo,
  type HalideType,
  type HoffmannConditionId,
  type MechanismVisualKind,
  type NitrileConditionId,
  type NitroConditionId,
  type PlannerReagentId,
  type PlannerTarget,
  type PrepMethodId,
} from '@/lib/chem/c12-u9-s2-amine-prep'
import { parseSmiles } from '@/lib/chem/molecule-parse'
import { NCERT_9_4_PREPARATIONS } from '@/lib/chem/ncert-c12-unit9-data'
import type { SimulationProps } from '../registry'
import styles from './amine-prep-workbench.module.css'

type Mode = 'explorer' | 'planner'

const W = 580
const H = 388

const MODES = [
  { value: 'explorer', label: 'Method Explorer' },
  { value: 'planner', label: 'Target Amine Planner' },
] as const satisfies readonly { value: Mode; label: string }[]

const NITRO_OPTIONS = [
  { value: 'fe-hcl', label: 'Fe + HCl' },
  { value: 'sn-hcl', label: 'Sn + HCl' },
  { value: 'h2-pd', label: 'H₂ / Pd, EtOH' },
] as const satisfies readonly { value: NitroConditionId; label: string }[]

const AMMONIA_RATIO_OPTIONS = [
  { value: 'stoichiometric', label: '1:1 NH₃ (373 K)' },
  { value: 'excess', label: 'Large excess NH₃ (373 K)' },
] as const satisfies readonly { value: AmmoniaRatio; label: string }[]

const HALIDE_OPTIONS = [
  { value: 'RI', label: 'RI (fastest)' },
  { value: 'RBr', label: 'RBr' },
  { value: 'RCl', label: 'RCl (slowest)' },
] as const satisfies readonly { value: HalideType; label: string }[]

const NITRILE_OPTIONS = [
  { value: 'lialh4', label: 'LiAlH₄' },
  { value: 'h2-ni', label: 'H₂ / Ni' },
  { value: 'na-hg', label: 'Na(Hg) / EtOH' },
] as const satisfies readonly { value: NitrileConditionId; label: string }[]

const GABRIEL_STAGE_OPTIONS = [
  { value: 'full-sequence', label: 'Full 3-step sequence' },
  { value: 'hydrolysis-focus', label: 'Hydrolysis step focus' },
] as const satisfies readonly { value: GabrielStageId; label: string }[]

const HOFFMANN_OPTIONS = [
  { value: 'aq-naoh', label: 'Br₂ + 4 NaOH(aq)' },
  { value: 'eth-naoh', label: 'Br₂ + 4 NaOH(eth.)' },
] as const satisfies readonly { value: HoffmannConditionId; label: string }[]

const METHOD_SHORT_LABELS: Record<PrepMethodId, string> = {
  'nitro-reduction': '1. Nitro',
  'ammonolysis-halides': '2. Ammonolysis',
  'nitrile-reduction': '3. Nitrile',
  'amide-reduction': '4. Amide',
  'gabriel-phthalimide': '5. Gabriel',
  'hoffmann-bromamide': '6. Hoffmann',
}

function fitScale(smiles: string, maxW: number, maxH: number): number {
  const g = parseSmiles(smiles)
  const base = skeletalBounds(g, 42)
  const sx = base.width > 0 ? maxW / base.width : 1
  const sy = base.height > 0 ? maxH / base.height : 1
  return Math.max(38, Math.min(42, Math.floor(42 * Math.min(1, sx, sy))))
}

function toneFill(tone: Tone): string {
  if (tone === 'success') return 'var(--success)'
  if (tone === 'accent') return 'var(--accent)'
  if (tone === 'caution') return 'var(--caution)'
  return 'var(--fg-subtle)'
}

function deltaLabel(deltaC: -1 | 0 | 1 | null): string {
  if (deltaC === 1) return '+1 C ascent'
  if (deltaC === -1) return '−1 C descent'
  if (deltaC === 0) return '0 C preserved'
  return 'No reaction'
}

function deltaTone(deltaC: -1 | 0 | 1 | null): Tone {
  if (deltaC === 1) return 'accent'
  if (deltaC === -1) return 'caution'
  if (deltaC === 0) return 'success'
  return 'caution'
}

function MechanismStrip({
  kind,
  reducedMotion,
  halideInfo,
  distribution,
  intermediateFormula,
  substrateFormula,
  productFormula,
}: {
  kind: MechanismVisualKind | 'blocked-general'
  reducedMotion: boolean
  halideInfo?: HalideReactivityInfo
  distribution?: readonly AmmonolysisBarEntry[]
  intermediateFormula?: string | null
  substrateFormula: string
  productFormula: string | null
}) {
  if (kind === 'nitro-fe') {
    return (
      <g>
        <SvgCard x={16} y={248} width={548} height={126} tone="success" />
        <text
          x={290}
          y={270}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={16}
          fontWeight={700}
          fontFamily="var(--font-sans)"
          fill="var(--success)"
        >
          Catalytic HCl Regeneration Loop (Fe scrap preferred)
        </text>
        <rect x={34} y={290} width={152} height={34} rx={8} fill="var(--surface)" stroke="var(--success)" strokeWidth={1.5} />
        <text x={110} y={307} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
          Fe + 2 HCl
        </text>
        <line x1={190} y1={307} x2={372} y2={307} stroke="var(--success)" strokeWidth={2.2} strokeLinecap="round" />
        <polygon points="378,307 368,302 368,312" fill="var(--success)" />
        <rect x={382} y={290} width={164} height={34} rx={8} fill="var(--surface)" stroke="var(--success)" strokeWidth={1.5} />
        <text x={464} y={307} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
          FeCl₂ + 2 [H]
        </text>
        <path
          d="M 464 326 C 464 358, 110 358, 110 329"
          fill="none"
          stroke="var(--success)"
          strokeWidth={2.2}
          strokeDasharray={reducedMotion ? undefined : '7 5'}
          strokeLinecap="round"
        >
          {!reducedMotion ? (
            <animate attributeName="stroke-dashoffset" from="24" to="0" dur="1.4s" repeatCount="indefinite" />
          ) : null}
        </path>
        <polygon points="110,325 105,335 115,335" fill="var(--success)" />
        <rect x={160} y={338} width={260} height={28} rx={14} fill="var(--surface)" stroke="var(--success)" strokeWidth={1.2} />
        <text x={290} y={352} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--success)">
          FeCl₂ + 2 H₂O → Fe(OH)₂ + 2 HCl
        </text>
      </g>
    )
  }

  if (kind === 'ammonolysis' && distribution && halideInfo) {
    const maxBarW = 124
    return (
      <g>
        {/* Left: live 1°/2°/3°/4° distribution */}
        <SvgCard x={16} y={248} width={308} height={126} tone={distribution[0].sharePct > 60 ? 'success' : 'caution'} />
        <text x={170} y={268} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
          Product Distribution (373 K)
        </text>
        {distribution.map((d, i) => {
          const y = 292 + i * 22
          const w = Math.max(8, Math.round((d.sharePct / 100) * maxBarW))
          return (
            <g key={d.key}>
              <text x={28} y={y} textAnchor="start" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
                {d.label}
              </text>
              <rect x={122} y={y - 7} width={maxBarW} height={14} rx={5} fill="var(--surface)" stroke="var(--border)" strokeWidth={1} />
              <rect x={122} y={y - 7} width={w} height={14} rx={5} fill={toneFill(d.tone)} />
              <text x={312} y={y} textAnchor="end" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
                {`${d.sharePct}%`}
              </text>
            </g>
          )
        })}

        {/* Right: Halide reactivity gauge */}
        <SvgCard x={336} y={248} width={228} height={126} tone="accent" />
        <text x={450} y={268} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--accent)">
          Halide Speed (RI &gt; RBr &gt; RCl)
        </text>
        {HALIDE_REACTIVITY_LIST.map((h, i) => {
          const y = 296 + i * 27
          const active = h.id === halideInfo.id
          const w = Math.round((h.relativeRatePct / 100) * 108)
          return (
            <g key={h.id}>
              <text
                x={348}
                y={y}
                textAnchor="start"
                dominantBaseline="central"
                fontSize={15}
                fontWeight={active ? 700 : 500}
                fontFamily="var(--font-sans)"
                fill={active ? 'var(--fg)' : 'var(--fg-muted)'}
              >
                {h.id}
              </text>
              <rect x={392} y={y - 7} width={108} height={14} rx={5} fill="var(--surface)" stroke={active ? h.colourToken : 'var(--border)'} strokeWidth={active ? 1.6 : 1} />
              <rect x={392} y={y - 7} width={w} height={14} rx={5} fill={h.colourToken} fillOpacity={active ? 0.95 : 0.35} />
              <text x={554} y={y} textAnchor="end" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill={active ? h.colourToken : 'var(--fg-muted)'}>
                {active ? 'Active' : ''}
              </text>
            </g>
          )
        })}
      </g>
    )
  }

  if (kind === 'nitrile') {
    return (
      <g>
        <SvgCard x={16} y={248} width={548} height={126} tone="accent" />
        <text x={290} y={272} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--accent)">
          Two-Step Ascent of Series (+1 C from cyanide carbon)
        </text>
        <text x={96} y={318} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
          {substrateFormula}
        </text>
        <ChemArrow x1={156} x2={224} y={318} topLabel="NaCN" />
        <rect x={230} y={300} width={136} height={36} rx={9} fill="var(--highlight)" stroke="var(--accent)" strokeWidth={1.6} />
        <text x={298} y={318} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--accent)">
          {intermediateFormula ?? 'R–C≡N'}
        </text>
        <ChemArrow x1={372} x2={434} y={318} topLabel="Reduce" />
        <text x={498} y={318} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--success)">
          {productFormula ?? 'R–CH₂NH₂'}
        </text>
      </g>
    )
  }

  if (kind === 'gabriel-ok') {
    return (
      <g>
        <SvgCard x={16} y={248} width={548} height={126} tone="success" />
        <PhthalimideRing cx={56} cy={311} r={16} variant="nk" />
        <ChemArrow x1={128} x2={206} y={311} topLabel="R–X" bottomLabel="SN2" />
        <PhthalimideRing cx={238} cy={311} r={16} variant="nr" rLabel="R" />
        <ChemArrow x1={314} x2={402} y={311} topLabel="NaOH(aq)" bottomLabel="Hydrolysis" tone="var(--success)" />
        <PhthalimideRing cx={434} cy={311} r={16} variant="phthalate" />
      </g>
    )
  }

  if (kind === 'gabriel-blocked') {
    return (
      <g>
        <SvgCard x={16} y={248} width={548} height={126} tone="caution" />
        <text x={290} y={272} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--caution)">
          Aryl Halide Blocked: No SN2 Substitution on Benzene Ring
        </text>
        <PhthalimideRing cx={94} cy={322} r={15} variant="nk" />
        <text x={186} y={322} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
          +
        </text>
        <PointyBenzene cx={228} cy={322} r={16} mode="circle" />
        <line x1={242} y1={322} x2={256} y2={322} stroke="var(--fg)" strokeWidth={2.2} />
        <text x={260} y={322} textAnchor="start" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--el-Br)">
          Br
        </text>
        <ChemArrow x1={296} x2={384} y={322} blocked tone="var(--caution)" />
        <text x={468} y={322} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--caution)">
          No aniline!
        </text>
      </g>
    )
  }

  if (kind === 'hoffmann') {
    return (
      <g>
        <SvgCard x={16} y={248} width={548} height={126} tone="caution" />
        <text x={290} y={270} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--caution)">
          1,2-Migration of R / Ar onto N · Carbonyl C leaves as Na₂CO₃
        </text>
        <text x={88} y={312} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--accent)">
          R / Ar
        </text>
        <line x1={116} y1={312} x2={140} y2={312} stroke="var(--fg)" strokeWidth={2.3} />
        <rect x={140} y={296} width={54} height={32} rx={8} fill="var(--caution-soft)" stroke="var(--caution)" strokeWidth={1.4} strokeDasharray="4 3" />
        <text x={167} y={312} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--caution)">
          C=O
        </text>
        <line x1={194} y1={312} x2={216} y2={312} stroke="var(--fg)" strokeWidth={2.3} />
        <text x={242} y={312} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--atom-n)">
          NH₂
        </text>
        <CurvedArrow from={{ x: 92, y: 330 }} to={{ x: 236, y: 330 }} bend={0.34} headSize={9} />
        <ChemArrow x1={284} x2={384} y={312} topLabel="Br₂ + 4 NaOH" tone="var(--caution)" />
        <text x={472} y={306} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--success)">
          R/Ar–NH₂
        </text>
        <text x={472} y={334} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
          + Na₂CO₃ (−1 C)
        </text>
      </g>
    )
  }

  if (kind === 'amide') {
    return (
      <g>
        <SvgCard x={16} y={248} width={548} height={126} tone="success" />
        <text x={290} y={276} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--success)">
          Carbonyl Reduction: C=O → –CH₂– (0 C change)
        </text>
        <text x={132} y={324} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
          R–C(=O)–NH₂
        </text>
        <ChemArrow x1={222} x2={352} y={324} topLabel="(i) LiAlH₄" bottomLabel="(ii) H₂O" tone="var(--success)" />
        <text x={452} y={324} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--success)">
          R–CH₂–NH₂
        </text>
      </g>
    )
  }

  if (kind === 'blocked-general') {
    return (
      <g>
        <SvgCard x={16} y={248} width={548} height={126} tone="caution" />
        <text x={290} y={292} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--caution)">
          No Productive Amine Synthesis
        </text>
        <text x={290} y={328} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={500} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
          Match functional group and carbon change (+1, 0, or −1 C)
        </text>
      </g>
    )
  }

  // nitro-sn or nitro-cat
  return (
    <g>
      <SvgCard x={16} y={248} width={548} height={126} tone="accent" />
      <text x={290} y={282} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--accent)">
        {kind === 'nitro-cat' ? 'Catalytic Hydrogenation (H₂ / Pd, Ni, or Pt)' : 'Active Metal + Acid Reduction (Sn + HCl)'}
      </text>
      <text x={290} y={322} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={500} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
        {kind === 'nitro-cat'
          ? 'Cleanly converts –NO₂ to –NH₂ + 2 H₂O with 0 C change'
          : 'Reduces –NO₂ cleanly, though Fe scrap + HCl needs less starter acid'}
      </text>
    </g>
  )
}

export function AminePrepWorkbench({ reducedMotion }: SimulationProps) {
  const [mode, setMode] = useState<Mode>('explorer')

  // Mode 1: Method Explorer state
  const [methodId, setMethodId] = useState<PrepMethodId>('nitro-reduction')
  const [substrateId, setSubstrateId] = useState<string>('nitrobenzene')
  const [conditions, setConditions] = useState<ExplorerConditions>(DEFAULT_EXPLORER_CONDITIONS)

  // Mode 2: Target Amine Planner state
  const [targetId, setTargetId] = useState<PlannerTarget['id']>('butan-1-amine')
  const [precursorId, setPrecursorId] = useState<string>('1-bromopropane')
  const [reagentId, setReagentId] = useState<PlannerReagentId>('nacn-then-reduce')

  const methodSubstrates = useMemo(() => substratesForMethod(methodId), [methodId])

  const handleMethodChange = (nextMethod: PrepMethodId) => {
    setMethodId(nextMethod)
    const nextSubs = substratesForMethod(nextMethod)
    if (nextSubs.length > 0) setSubstrateId(nextSubs[0].id)
  }

  const explorerOutcome = useMemo(
    () => resolveMethodExplorer(methodId, substrateId, conditions),
    [methodId, substrateId, conditions]
  )

  const plannerOutcome = useMemo(
    () => evaluatePlannerChoice(targetId, precursorId, reagentId),
    [targetId, precursorId, reagentId]
  )

  const activeTargetPresets = useMemo(
    () => PLANNER_RECOMMENDED_ROUTES.filter((r) => r.targetId === targetId),
    [targetId]
  )

  // Unified render view for the SVG stage
  const stage =
    mode === 'explorer'
      ? {
          title: `${explorerOutcome.method.methodNumber}. ${explorerOutcome.method.title}`,
          leftName: explorerOutcome.substrateName,
          leftFormula: explorerOutcome.substrateFormula,
          leftSmiles: explorerOutcome.substrateSmiles,
          leftCarbons: explorerOutcome.substrateCarbons,
          reagentAbove: explorerOutcome.reagentAbove,
          reagentBelow: explorerOutcome.reagentBelow,
          rightName: explorerOutcome.productName,
          rightFormula: explorerOutcome.productFormula,
          rightSmiles: explorerOutcome.productSmiles,
          rightCarbons: explorerOutcome.productCarbons,
          deltaC: explorerOutcome.deltaC,
          blocked: explorerOutcome.productSmiles === null,
          mechanismKind: explorerOutcome.mechanismKind,
          halideInfo: explorerOutcome.halideInfo,
          distribution: explorerOutcome.distribution,
          intermediateFormula: explorerOutcome.intermediateFormula,
          balancedEquation: explorerOutcome.balancedEquation,
          verdictBadge: explorerOutcome.purityVerdict,
          verdictTone:
            explorerOutcome.purityVerdict === 'Single pure 1° amine'
              ? ('success' as const)
              : explorerOutcome.purityVerdict === '1° major (minor 2°/3°)'
                ? ('accent' as const)
                : ('caution' as const),
          byProducts: explorerOutcome.byProducts,
          mechanisticNote: explorerOutcome.mechanisticNote,
          summaryText: explorerOutcome.summaryText,
        }
      : {
          title: `Target: ${plannerOutcome.target.name} (${plannerOutcome.target.carbonCount} C)`,
          leftName: plannerOutcome.precursor.name,
          leftFormula: plannerOutcome.precursor.formulaUnicode,
          leftSmiles: plannerOutcome.precursor.smiles,
          leftCarbons: plannerOutcome.precursor.carbonCount,
          reagentAbove: plannerOutcome.reagent.reagentAbove,
          reagentBelow: plannerOutcome.reagent.reagentBelow,
          rightName: plannerOutcome.formedName,
          rightFormula: plannerOutcome.formedFormula,
          rightSmiles: plannerOutcome.formedSmiles,
          rightCarbons: plannerOutcome.formedCarbons,
          deltaC: plannerOutcome.deltaC,
          blocked: plannerOutcome.formedSmiles === null,
          mechanismKind: plannerOutcome.mechanismKind,
          halideInfo: undefined,
          distribution: undefined,
          intermediateFormula: null,
          balancedEquation: plannerOutcome.balancedEquation,
          verdictBadge: plannerOutcome.verdictBadge,
          verdictTone:
            plannerOutcome.outcomeStatus === 'clean-match'
              ? ('success' as const)
              : plannerOutcome.outcomeStatus === 'mixture-match'
                ? ('accent' as const)
                : ('caution' as const),
          byProducts:
            plannerOutcome.outcomeStatus === 'blocked' || plannerOutcome.outcomeStatus === 'incompatible'
              ? 'None (route fails)'
              : plannerOutcome.reagent.id === 'hoffmann'
                ? 'Na₂CO₃ + 2 NaBr + 2 H₂O'
                : plannerOutcome.reagent.id === 'gabriel'
                  ? 'Disodium phthalate'
                  : 'Standard workup salts / H₂O',
          mechanisticNote: plannerOutcome.mechanisticNote,
          summaryText: plannerOutcome.summaryText,
        }

  const leftGraph = useMemo(() => parseSmiles(stage.leftSmiles), [stage.leftSmiles])
  const rightGraph = useMemo(() => (stage.rightSmiles ? parseSmiles(stage.rightSmiles) : null), [stage.rightSmiles])
  const leftScale = useMemo(() => fitScale(stage.leftSmiles, 168, 108), [stage.leftSmiles])
  const rightScale = useMemo(() => (stage.rightSmiles ? fitScale(stage.rightSmiles, 168, 108) : 38), [stage.rightSmiles])

  return (
    <div className={styles.root} data-testid="amine-prep-workbench">
      <SimulationControls>
        <div className={styles.controls}>
          <div className={styles.row}>
            <Segmented
              label="Workbench mode"
              options={MODES}
              value={mode}
              onChange={(v) => setMode(v)}
            />
          </div>

          {mode === 'explorer' ? (
            <>
              <div className={styles.row} role="group" aria-label="Preparation method">
                {NCERT_9_4_PREPARATIONS.map((m) => (
                  <Button
                    key={m.id}
                    variant={methodId === m.id ? 'primary' : 'secondary'}
                    onClick={() => handleMethodChange(m.id as PrepMethodId)}
                    aria-pressed={methodId === m.id}
                  >
                    {METHOD_SHORT_LABELS[m.id as PrepMethodId]}
                  </Button>
                ))}
              </div>

              <div className={styles.pickers}>
                <label className={styles.field}>
                  <span>Substrate</span>
                  <select
                    value={substrateId}
                    onChange={(e) => setSubstrateId(e.target.value)}
                    aria-label="Substrate"
                  >
                    {methodSubstrates.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </label>

                {methodId === 'nitro-reduction' ? (
                  <div className={styles.field}>
                    <span>Reduction reagent</span>
                    <Segmented
                      label="Nitro reduction reagent"
                      options={NITRO_OPTIONS}
                      value={conditions.nitro}
                      onChange={(nitro) => setConditions((c) => ({ ...c, nitro }))}
                    />
                  </div>
                ) : null}

                {methodId === 'ammonolysis-halides' ? (
                  <div className={styles.field}>
                    <span>Ammonia ratio</span>
                    <Segmented
                      label="Ammonia ratio"
                      options={AMMONIA_RATIO_OPTIONS}
                      value={conditions.ammoniaRatio}
                      onChange={(ammoniaRatio) => setConditions((c) => ({ ...c, ammoniaRatio }))}
                    />
                  </div>
                ) : null}

                {methodId === 'nitrile-reduction' ? (
                  <div className={styles.field}>
                    <span>Nitrile reducing agent</span>
                    <Segmented
                      label="Nitrile reducing agent"
                      options={NITRILE_OPTIONS}
                      value={conditions.nitrile}
                      onChange={(nitrile) => setConditions((c) => ({ ...c, nitrile }))}
                    />
                  </div>
                ) : null}

                {methodId === 'gabriel-phthalimide' ? (
                  <div className={styles.field}>
                    <span>Stage highlight</span>
                    <Segmented
                      label="Gabriel stage focus"
                      options={GABRIEL_STAGE_OPTIONS}
                      value={conditions.gabrielStage}
                      onChange={(gabrielStage) => setConditions((c) => ({ ...c, gabrielStage }))}
                    />
                  </div>
                ) : null}

                {methodId === 'hoffmann-bromamide' ? (
                  <div className={styles.field}>
                    <span>Alkali medium</span>
                    <Segmented
                      label="Hoffmann alkali medium"
                      options={HOFFMANN_OPTIONS}
                      value={conditions.hoffmann}
                      onChange={(hoffmann) => setConditions((c) => ({ ...c, hoffmann }))}
                    />
                  </div>
                ) : null}
              </div>

              {methodId === 'ammonolysis-halides' ? (
                <div className={styles.row}>
                  <Segmented
                    label="Halide type"
                    options={HALIDE_OPTIONS}
                    value={conditions.halide}
                    onChange={(halide) => setConditions((c) => ({ ...c, halide }))}
                  />
                </div>
              ) : null}
            </>
          ) : (
            <>
              <div className={styles.pickers}>
                <label className={styles.field}>
                  <span>Target amine</span>
                  <select
                    value={targetId}
                    onChange={(e) => setTargetId(e.target.value as PlannerTarget['id'])}
                    aria-label="Target amine"
                  >
                    {PLANNER_TARGETS.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className={styles.field}>
                  <span>Starting precursor</span>
                  <select
                    value={precursorId}
                    onChange={(e) => setPrecursorId(e.target.value)}
                    aria-label="Starting precursor"
                  >
                    {PLANNER_PRECURSORS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className={styles.field}>
                  <span>Reagent / route</span>
                  <select
                    value={reagentId}
                    onChange={(e) => setReagentId(e.target.value as PlannerReagentId)}
                    aria-label="Reagent or route"
                  >
                    {PLANNER_REAGENTS.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className={styles.presets}>
                <p className={styles.presetsLabel}>Clean routes for this target:</p>
                <div className={styles.row}>
                  {activeTargetPresets.map((preset) => (
                    <Button
                      key={`${preset.precursorId}-${preset.reagentId}`}
                      variant="secondary"
                      onClick={() => {
                        setPrecursorId(preset.precursorId)
                        setReagentId(preset.reagentId)
                      }}
                    >
                      {preset.label}
                    </Button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </SimulationControls>

      <div className={styles.stageWrap}>
        <figure className={styles.stage}>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label={stage.summaryText}
            className={styles.drawing}
            data-testid="amine-prep-svg"
          >
            <title>{stage.title}</title>

            {/* Title banner */}
            <text
              x={W / 2}
              y={24}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={18}
              fontWeight={700}
              fontFamily="var(--font-sans)"
              fill="var(--fg)"
            >
              {stage.title}
            </text>

            {/* Main reaction card */}
            <SvgCard x={16} y={44} width={548} height={192} tone="neutral" />

            {/* Left molecule: substrate */}
            <SkeletalFormula graph={leftGraph} scale={leftScale} x={112} y={118} />
            <text
              x={112}
              y={188}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={15}
              fontWeight={700}
              fontFamily="var(--font-sans)"
              fill="var(--fg)"
            >
              {stage.leftName}
            </text>
            <CarbonBadge cx={112} cy={216} label={`${stage.leftCarbons} C`} tone="neutral" width={54} />

            {/* Center reaction arrow */}
            <ChemArrow
              x1={206}
              x2={374}
              y={122}
              topLabel={stage.reagentAbove}
              bottomLabel={stage.reagentBelow}
              blocked={stage.blocked}
              tone={stage.blocked ? 'var(--caution)' : 'var(--accent)'}
            />

            {/* Right molecule: product or blocked */}
            {rightGraph && stage.rightName && stage.rightCarbons !== null ? (
              <g>
                <SkeletalFormula graph={rightGraph} scale={rightScale} x={468} y={118} />
                <text
                  x={468}
                  y={188}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={15}
                  fontWeight={700}
                  fontFamily="var(--font-sans)"
                  fill="var(--success)"
                >
                  {stage.rightName}
                </text>
                <CarbonBadge cx={468} cy={216} label={`${stage.rightCarbons} C`} tone={deltaTone(stage.deltaC)} width={54} />
              </g>
            ) : (
              <g>
                <rect
                  x={396}
                  y={84}
                  width={144}
                  height={80}
                  rx={10}
                  fill="var(--caution-soft)"
                  stroke="var(--caution)"
                  strokeWidth={1.6}
                  strokeDasharray="5 4"
                />
                <text
                  x={468}
                  y={112}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={16}
                  fontWeight={700}
                  fontFamily="var(--font-sans)"
                  fill="var(--caution)"
                >
                  Blocked
                </text>
                <text
                  x={468}
                  y={140}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={15}
                  fontWeight={500}
                  fontFamily="var(--font-sans)"
                  fill="var(--fg-muted)"
                >
                  No amine formed
                </text>
              </g>
            )}

            {/* Lower mechanistic / distribution strip */}
            <MechanismStrip
              kind={stage.mechanismKind}
              reducedMotion={reducedMotion}
              halideInfo={stage.halideInfo}
              distribution={stage.distribution}
              intermediateFormula={stage.intermediateFormula}
              substrateFormula={stage.leftFormula}
              productFormula={stage.rightFormula}
            />
          </svg>
        </figure>

        {/* Readout cards */}
        <div className={styles.readoutGrid}>
          <div className={styles.card}>
            <p className={styles.cardTitle}>Verdict &amp; Carbon Balance</p>
            <div className={styles.badgeRow}>
              <span
                className={`${styles.badge} ${
                  stage.verdictTone === 'success'
                    ? styles.badgeSuccess
                    : stage.verdictTone === 'accent'
                      ? styles.badgeAccent
                      : styles.badgeCaution
                }`}
                data-testid="workbench-verdict"
              >
                {stage.verdictBadge}
              </span>
              <span
                className={`${styles.badge} ${
                  stage.deltaC === 0
                    ? styles.badgeSuccess
                    : stage.deltaC === 1
                      ? styles.badgeAccent
                      : styles.badgeCaution
                }`}
              >
                {deltaLabel(stage.deltaC)}
              </span>
            </div>
            <p className={styles.equation} data-testid="workbench-equation">
              {stage.balancedEquation}
            </p>
          </div>

          <div className={styles.card}>
            <p className={styles.cardTitle}>Mechanistic &amp; NCERT Note</p>
            <p className={styles.note}>{stage.mechanisticNote}</p>
            <p className={styles.note}>
              <strong>By-products:</strong> {stage.byProducts}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
