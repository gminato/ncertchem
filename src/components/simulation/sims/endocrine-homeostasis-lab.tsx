'use client'

import { useMemo, useState } from 'react'
import { Button, Segmented, Slider, Toggle } from '@/components/controls'
import { SimulationControls } from '@/components/simulation/Simulation'
import type { SimulationProps } from '@/components/simulation/registry'
import {
  CLASSIFIER_CASES,
  GONAD_STIMULUS_MESSENGERS,
  SANDBOX_AXES,
  evaluateAdrenalCortexAxis,
  evaluateClassifierSelection,
  evaluateGlucoseAxis,
  evaluateGonadsStimulusAxis,
  evaluateThyroidAxis,
  formatGlucosePerturbation,
  type AdrenalCortexState,
  type ClassifierCase,
  type ClassifierEvaluation,
  type ClassifierSelection,
  type GonadStimulusMessengerId,
  type IodineDietMode,
  type LabMode,
  type PancreasResponseMode,
  type SandboxAxisId,
  type SandboxOutcome,
  type ThyroidActivityLevel,
} from '@/lib/chem/c12-u10-s8-hormones'
import type { HormoneChemicalClass } from '@/lib/chem/ncert-c12-unit10-data'
import {
  HormoneBadgeText,
  KidneyAdrenalCap,
  PancreasLobule,
  PolypeptideChainDiagram,
  SteroidRingSkeleton,
  ThyroidButterfly,
  TyrosineThyroxineDiagram,
} from '@/components/animations/c12-unit10/s8-shared/HormoneArt'
import styles from './endocrine-homeostasis-lab.module.css'

const SVG_W = 620
const SVG_H = 420

const MODES = [
  { value: 'sandbox', label: 'Homeostasis Sandbox' },
  { value: 'classifier', label: 'Clinical & Chemical Classifier' },
] as const satisfies readonly { value: LabMode; label: string }[]

const CLASS_OPTIONS: readonly { value: HormoneChemicalClass; label: string }[] = [
  { value: 'steroid', label: 'Steroid' },
  { value: 'polypeptide', label: 'Polypeptide' },
  { value: 'amino-acid-derivative', label: 'Amino acid derivative' },
]

function ChemicalClassMotifCard({
  x,
  y,
  width,
  height,
  chemicalClass,
  highlighted = true,
}: {
  x: number
  y: number
  width: number
  height: number
  chemicalClass: HormoneChemicalClass | null
  highlighted?: boolean
}) {
  const cx = x + width / 2
  const stroke =
    chemicalClass === 'steroid'
      ? 'var(--accent)'
      : chemicalClass === 'polypeptide'
        ? 'var(--work)'
        : chemicalClass === 'amino-acid-derivative'
          ? 'var(--el-I)'
          : 'var(--border)'

  const title =
    chemicalClass === 'steroid'
      ? 'Steroid Class'
      : chemicalClass === 'polypeptide'
        ? 'Polypeptide Class'
        : chemicalClass === 'amino-acid-derivative'
          ? 'AA Derivative'
          : 'Select Class'

  const sub =
    chemicalClass === 'steroid'
      ? '4-ring core'
      : chemicalClass === 'polypeptide'
        ? '-CO-NH- chain'
        : chemicalClass === 'amino-acid-derivative'
          ? 'Modified Tyr'
          : 'Pending pick'

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={12}
        fill="var(--surface-raised)"
        stroke={highlighted ? stroke : 'var(--border)'}
        strokeWidth={highlighted ? 1.5 : 1.2}
      />
      <HormoneBadgeText
        x={cx}
        y={y + 20}
        label={title}
        tone={chemicalClass === 'steroid' ? 'accent' : chemicalClass === 'polypeptide' ? 'success' : chemicalClass === 'amino-acid-derivative' ? 'i' : 'muted'}
        size={15.5}
        weight={700}
      />

      {chemicalClass === 'steroid' ? (
        <SteroidRingSkeleton cx={cx} cy={y + 78} bondLen={13.5} stroke="var(--accent)" showRingLetters={false} />
      ) : null}
      {chemicalClass === 'polypeptide' ? (
        <g transform={`translate(${cx}, ${y + 84}) scale(0.72) translate(${-cx}, ${-(y + 84)})`}>
          <PolypeptideChainDiagram cx={cx} cy={y + 100} showMagnifiedPeptideBond={false} />
        </g>
      ) : null}
      {chemicalClass === 'amino-acid-derivative' ? (
        <TyrosineThyroxineDiagram cx={cx} cy={y + height / 2} showFullConversion={false} />
      ) : null}
      {chemicalClass === null ? (
        <circle cx={cx} cy={y + 80} r={24} fill="var(--surface)" stroke="var(--border)" strokeDasharray="4 4" strokeWidth={1.6} />
      ) : null}

      <HormoneBadgeText x={cx} y={y + height - 18} label={sub} tone="muted" size={15.5} weight={600} />
    </g>
  )
}

function SimPathwayHeader({
  outcome,
  reducedMotion,
}: {
  outcome: SandboxOutcome
  reducedMotion: boolean
}) {
  const glandShort =
    outcome.axis === 'glucose'
      ? 'Pancreas'
      : outcome.axis === 'thyroid'
        ? 'Thyroid'
        : outcome.axis === 'adrenal-cortex'
          ? 'Adrenal'
          : outcome.gonadMessengerId === 'epinephrine-norepinephrine'
            ? 'Medulla'
            : outcome.gonadMessengerId === 'testosterone'
              ? 'Testes'
              : 'Ovaries'

  const messengerTone =
    outcome.statusTone === 'caution'
      ? 'var(--caution)'
      : outcome.chemicalClass === 'steroid'
        ? 'var(--accent)'
        : outcome.chemicalClass === 'polypeptide'
          ? 'var(--work)'
          : 'var(--el-I)'

  const dots = [0.15, 0.48, 0.82]

  return (
    <g>
      {/* Left-center Gland -> Bloodstream -> Target panel */}
      <rect x={14} y={12} width={402} height={148} rx={12} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.2} />

      {/* Gland node */}
      <rect x={24} y={32} width={96} height={74} rx={10} fill="var(--surface)" stroke={messengerTone} strokeWidth={1.4} />
      <HormoneBadgeText x={72} y={56} label={glandShort} tone="fg" size={16} weight={700} />
      <HormoneBadgeText x={72} y={82} label="Endocrine" tone="muted" size={15.5} weight={500} />
      <HormoneBadgeText x={72} y={132} label="No duct" tone="muted" size={15.5} weight={500} />

      {/* Capillary stream */}
      <HormoneBadgeText x={215} y={30} label="Bloodstream" tone="proton" size={15.5} weight={700} />
      <path
        d="M 126 52 Q 215 44 304 52 L 304 88 Q 215 96 126 88 Z"
        fill="var(--nucleus-glow)"
        stroke="var(--proton)"
        strokeWidth={1.5}
      />
      {dots.map((f, idx) => {
        const cx = 142 + f * 144
        const cy = 70 + (idx % 2 === 0 ? -5 : 5)
        return (
          <circle key={`hd-${idx}`} cx={cx} cy={cy} r={5.2} fill={messengerTone}>
            {!reducedMotion ? (
              <animate
                attributeName="cx"
                values={`${cx - 10};${cx + 12};${cx - 10}`}
                dur={`${2.2 + idx * 0.3}s`}
                repeatCount="indefinite"
              />
            ) : null}
          </circle>
        )
      })}
      <line x1={146} y1={116} x2={276} y2={116} stroke="var(--fg-muted)" strokeWidth={1.8} />
      <polygon points="286,116 274,111 274,121" fill="var(--fg-muted)" />
      <HormoneBadgeText x={215} y={138} label="Transport" tone="muted" size={15.5} weight={500} />

      {/* Target node */}
      <rect x={310} y={32} width={96} height={74} rx={14} fill="var(--surface)" stroke="var(--success)" strokeWidth={1.4} />
      <HormoneBadgeText x={358} y={56} label="Target" tone="success" size={16} weight={700} />
      <HormoneBadgeText x={358} y={82} label="Receptor" tone="fg" size={15.5} weight={500} />
      <HormoneBadgeText x={358} y={132} label="Site of Action" tone="success" size={15.5} weight={600} />

      {/* Right: Chemical Class Motif Card */}
      <ChemicalClassMotifCard x={428} y={12} width={178} height={148} chemicalClass={outcome.chemicalClass} />
    </g>
  )
}

function GlucoseInstrument({ outcome }: { outcome: SandboxOutcome }) {
  const pertX = 310 + (outcome.glucosePerturbation / 40) * 218
  const effX = 310 + (outcome.glucoseEffectiveLevel / 40) * 218
  const insulinW = Math.round((outcome.insulinSecretion / 100) * 168)
  const glucagonW = Math.round((outcome.glucagonSecretion / 100) * 168)

  return (
    <g>
      <rect x={14} y={172} width={592} height={236} rx={12} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.2} />
      <HormoneBadgeText x={310} y={196} label="Blood Glucose Homeostasis (Narrow Limit Control)" tone="fg" size={16} weight={700} />

      <HormoneBadgeText x={118} y={226} label="Fasting Low" tone="caution" size={15.5} weight={600} />
      <HormoneBadgeText x={310} y={226} label="Narrow Limit" tone="success" size={15.5} weight={700} />
      <HormoneBadgeText x={502} y={226} label="Rapid Rise" tone="proton" size={15.5} weight={600} />

      {/* Track */}
      <rect x={44} y={244} width={174} height={28} rx={7} fill="var(--caution-soft)" stroke="var(--caution)" strokeWidth={1.1} />
      <rect x={224} y={240} width={172} height={36} rx={9} fill="var(--success-soft)" stroke="var(--success)" strokeWidth={1.8} />
      <rect x={402} y={244} width={174} height={28} rx={7} fill="var(--nucleus-glow)" stroke="var(--proton)" strokeWidth={1.1} />

      {/* Perturbation marker (hollow) and Effective regulated level (solid) */}
      <circle cx={pertX} cy={258} r={9} fill="var(--surface)" stroke="var(--fg-muted)" strokeWidth={2} strokeDasharray="3 2" />
      <circle
        cx={effX}
        cy={258}
        r={9}
        fill={outcome.statusTone === 'caution' ? 'var(--caution)' : 'var(--success)'}
        stroke="var(--surface)"
        strokeWidth={2}
      />

      <HormoneBadgeText
        x={310}
        y={296}
        label="Dashed ring = Load | Solid dot = Regulated C₆H₁₂O₆"
        tone="muted"
        size={15.5}
        weight={500}
      />

      {/* Insulin bar */}
      <HormoneBadgeText x={44} y={336} label="Insulin" tone="accent" size={15.5} weight={700} anchor="start" />
      <rect x={144} y={326} width={170} height={18} rx={9} fill="var(--surface)" stroke="var(--border)" strokeWidth={1} />
      <rect x={144} y={326} width={insulinW} height={18} rx={9} fill="var(--accent)" />
      <HormoneBadgeText
        x={328}
        y={336}
        label={
          outcome.pancreasMode === 'insulin-deficient' && outcome.glucosePerturbation > 15
            ? 'Deficient (rise stays high)'
            : outcome.insulinSecretion > 60
              ? 'Surge: lowers glucose'
              : 'Basal tone'
        }
        tone={outcome.pancreasMode === 'insulin-deficient' && outcome.glucosePerturbation > 15 ? 'caution' : 'fg'}
        size={15.5}
        weight={600}
        anchor="start"
      />

      {/* Glucagon bar */}
      <HormoneBadgeText x={44} y={374} label="Glucagon" tone="success" size={15.5} weight={700} anchor="start" />
      <rect x={144} y={364} width={170} height={18} rx={9} fill="var(--surface)" stroke="var(--border)" strokeWidth={1} />
      <rect x={144} y={364} width={glucagonW} height={18} rx={9} fill="var(--work)" />
      <HormoneBadgeText
        x={328}
        y={374}
        label={outcome.glucagonSecretion > 60 ? 'Surge: raises glucose' : 'Basal opposing tone'}
        tone="fg"
        size={15.5}
        weight={600}
        anchor="start"
      />
    </g>
  )
}

function ThyroidInstrument({ outcome }: { outcome: SandboxOutcome }) {
  const fillH = Math.round((outcome.thyroxineLevelPct / 100) * 124)
  const meterColor =
    outcome.effectiveThyroxineState === 'normal'
      ? 'var(--success)'
      : outcome.effectiveThyroxineState === 'low'
        ? 'var(--caution)'
        : 'var(--proton)'

  return (
    <g>
      {/* Left: Diet & Tyrosine */}
      <rect x={14} y={172} width={224} height={236} rx={12} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.2} />
      <HormoneBadgeText x={126} y={198} label="Dietary I⁻ + Tyrosine" tone="fg" size={16} weight={700} />

      <rect
        x={28}
        y={224}
        width={196}
        height={42}
        rx={9}
        fill={outcome.iodineDiet === 'iodised-salt' ? 'var(--success-soft)' : 'var(--caution-soft)'}
        stroke={outcome.iodineDiet === 'iodised-salt' ? 'var(--success)' : 'var(--caution)'}
        strokeWidth={1.2}
      />
      <HormoneBadgeText
        x={126}
        y={245}
        label={outcome.iodineDiet === 'iodised-salt' ? 'Iodised Salt (+NaI)' : 'Iodine-Deficient'}
        tone={outcome.iodineDiet === 'iodised-salt' ? 'success' : 'caution'}
        size={15.5}
        weight={700}
      />

      <HormoneBadgeText
        x={126}
        y={302}
        label={outcome.iodineDiet === 'iodised-salt' ? 'Supplies iodide (I⁻)' : 'Blocks thyroxine'}
        tone="fg"
        size={15.5}
        weight={600}
      />
      <HormoneBadgeText
        x={126}
        y={334}
        label={outcome.iodineDiet === 'iodised-salt' ? 'Iodinates tyrosine' : 'Lethargy & obesity'}
        tone="muted"
        size={15.5}
        weight={500}
      />
      <HormoneBadgeText
        x={126}
        y={374}
        label={outcome.iodineDiet === 'iodised-salt' ? 'Prevents enlargement' : 'Add NaI to table salt'}
        tone={outcome.iodineDiet === 'iodised-salt' ? 'success' : 'caution'}
        size={15.5}
        weight={700}
      />

      {/* Center: Morphing Thyroid Gland */}
      <rect x={250} y={172} width={178} height={236} rx={12} fill="var(--surface-raised)" stroke={outcome.thyroidGlandEnlarged ? 'var(--caution)' : 'var(--border)'} strokeWidth={1.3} />
      <HormoneBadgeText x={339} y={198} label="Thyroid Gland" tone="fg" size={16} weight={700} />
      <ThyroidButterfly
        cx={339}
        cy={280}
        scale={0.95}
        enlarged={outcome.thyroidGlandEnlarged}
        hyperactive={outcome.effectiveThyroxineState === 'high'}
      />
      <HormoneBadgeText
        x={339}
        y={356}
        label={outcome.thyroidGlandEnlarged ? 'Enlarged gland' : 'Normal gland size'}
        tone={outcome.thyroidGlandEnlarged ? 'caution' : 'success'}
        size={15.5}
        weight={700}
      />
      <HormoneBadgeText x={339} y={384} label="Site of synthesis" tone="muted" size={15.5} weight={500} />

      {/* Right: Thyroxine Level Meter */}
      <rect x={440} y={172} width={166} height={236} rx={12} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.2} />
      <HormoneBadgeText x={523} y={198} label="Thyroxine Level" tone="fg" size={16} weight={700} />

      <rect x={474} y={224} width={28} height={128} rx={8} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.2} />
      <rect x={476} y={350 - fillH} width={24} height={fillH} rx={6} fill={meterColor} />

      <HormoneBadgeText x={516} y={236} label="Hyper" tone="proton" size={15.5} weight={600} anchor="start" />
      <HormoneBadgeText x={516} y={288} label="Norm" tone="success" size={15.5} weight={600} anchor="start" />
      <HormoneBadgeText x={516} y={340} label="Hypo" tone="caution" size={15.5} weight={600} anchor="start" />

      <HormoneBadgeText
        x={523}
        y={382}
        label={
          outcome.effectiveThyroxineState === 'low'
            ? 'Hypothyroid'
            : outcome.effectiveThyroxineState === 'high'
              ? 'Hyperthyroid'
              : 'Balanced'
        }
        tone={outcome.effectiveThyroxineState === 'normal' ? 'success' : 'caution'}
        size={15.5}
        weight={700}
      />
    </g>
  )
}

function AdrenalCortexInstrument({ outcome }: { outcome: SandboxOutcome }) {
  const glucoTone = outcome.glucocorticoidsActive ? 'var(--accent)' : 'var(--caution)'
  const mineraloTone = outcome.mineralocorticoidsActive ? 'var(--work)' : 'var(--caution)'

  return (
    <g>
      {/* Left: Kidney + Adrenal Cortex */}
      <rect x={14} y={172} width={176} height={236} rx={12} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.2} />
      <HormoneBadgeText x={102} y={198} label="Adrenal Cortex" tone="fg" size={16} weight={700} />
      <KidneyAdrenalCap cx={102} cy={286} scale={1.22} cortexHealthy={outcome.cortexHealthy} />
      <HormoneBadgeText
        x={102}
        y={360}
        label={outcome.cortexHealthy ? 'Healthy cortex' : 'Malfunctioning'}
        tone={outcome.cortexHealthy ? 'success' : 'caution'}
        size={15.5}
        weight={700}
      />
      <HormoneBadgeText x={102} y={386} label="Kidney below" tone="muted" size={15.5} weight={500} />

      {/* Right Top: Glucocorticoids */}
      <rect x={202} y={172} width={404} height={112} rx={12} fill="var(--surface-raised)" stroke={glucoTone} strokeWidth={1.4} />
      <HormoneBadgeText x={220} y={198} label="Glucocorticoids" tone={outcome.glucocorticoidsActive ? 'accent' : 'caution'} size={16} weight={700} anchor="start" />
      <rect
        x={476}
        y={182}
        width={114}
        height={28}
        rx={14}
        fill={outcome.glucocorticoidsActive ? 'var(--accent-soft)' : 'var(--caution-soft)'}
      />
      <HormoneBadgeText
        x={533}
        y={196}
        label={outcome.glucocorticoidsActive ? 'Active' : 'Missing'}
        tone={outcome.glucocorticoidsActive ? 'accent' : 'caution'}
        size={15.5}
        weight={700}
      />
      <HormoneBadgeText
        x={220}
        y={230}
        label={
          outcome.glucocorticoidsActive
            ? 'Carbohydrate metabolism & stress control OK'
            : 'Hypoglycemia, weakness & stress risk'
        }
        tone="fg"
        size={15.5}
        weight={600}
        anchor="start"
      />
      <HormoneBadgeText x={220} y={260} label="Modulates inflammatory reactions" tone="muted" size={15.5} weight={500} anchor="start" />

      {/* Right Bottom: Mineralocorticoids */}
      <rect x={202} y={296} width={404} height={112} rx={12} fill="var(--surface-raised)" stroke={mineraloTone} strokeWidth={1.4} />
      <HormoneBadgeText x={220} y={322} label="Mineralocorticoids" tone={outcome.mineralocorticoidsActive ? 'success' : 'caution'} size={16} weight={700} anchor="start" />
      <rect
        x={476}
        y={306}
        width={114}
        height={28}
        rx={14}
        fill={outcome.mineralocorticoidsActive ? 'var(--success-soft)' : 'var(--caution-soft)'}
      />
      <HormoneBadgeText
        x={533}
        y={320}
        label={outcome.mineralocorticoidsActive ? 'Active' : 'Missing'}
        tone={outcome.mineralocorticoidsActive ? 'success' : 'caution'}
        size={15.5}
        weight={700}
      />
      <HormoneBadgeText
        x={220}
        y={354}
        label={
          outcome.mineralocorticoidsActive
            ? 'Kidney H₂O & salt excretion balanced'
            : 'Uncontrolled kidney H₂O & salt loss'
        }
        tone="fg"
        size={15.5}
        weight={600}
        anchor="start"
      />
      <HormoneBadgeText
        x={220}
        y={384}
        label={
          !outcome.cortexHealthy && !(outcome.glucocorticoidsActive && outcome.mineralocorticoidsActive)
            ? 'Addison\'s: fatal unless BOTH treated'
            : 'Dual steroid pathways intact'
        }
        tone={!outcome.cortexHealthy && !(outcome.glucocorticoidsActive && outcome.mineralocorticoidsActive) ? 'caution' : 'success'}
        size={15.5}
        weight={700}
        anchor="start"
      />
    </g>
  )
}

function GonadsStimulusInstrument({
  outcome,
  reducedMotion,
}: {
  outcome: SandboxOutcome
  reducedMotion: boolean
}) {
  const id = outcome.gonadMessengerId

  return (
    <g>
      {/* Left Organ / Stimulus Visual */}
      <rect x={14} y={172} width={274} height={236} rx={12} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.2} />
      <HormoneBadgeText x={151} y={198} label={outcome.activeHormones} tone="fg" size={16} weight={700} />

      {id === 'epinephrine-norepinephrine' ? (
        <g>
          <polygon points="62,236 40,276 58,276 48,312 84,266 64,266" fill="var(--heat)" />
          <polyline
            points="92,276 126,276 142,236 160,316 178,248 194,292 210,276 264,276"
            fill="none"
            stroke="var(--heat)"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx={220} cy={276} r={5.5} fill="var(--heat)">
            {!reducedMotion ? (
              <animate attributeName="cx" values="98;260;98" dur="1.7s" repeatCount="indefinite" />
            ) : null}
          </circle>
          <HormoneBadgeText x={151} y={350} label="Fast external-stimulus surge" tone="proton" size={15.5} weight={700} />
          <HormoneBadgeText x={151} y={380} label="Immediate physiological shift" tone="muted" size={15.5} weight={500} />
        </g>
      ) : null}

      {id === 'testosterone' ? (
        <g>
          <SteroidRingSkeleton cx={151} cy={276} bondLen={16} stroke="var(--accent)" showRingLetters={false} />
          <HormoneBadgeText x={151} y={348} label="Androgen from Testes" tone="accent" size={15.5} weight={700} />
          <HormoneBadgeText x={151} y={378} label="Drives male secondary traits" tone="muted" size={15.5} weight={500} />
        </g>
      ) : null}

      {id === 'estradiol' ? (
        <g>
          {/* Cyclic menstrual wave */}
          <line x1={34} y1={314} x2={268} y2={314} stroke="var(--border)" strokeWidth={1.6} />
          <path
            d="M 40 312 Q 86 234 132 286 T 224 260 Q 246 248 262 292"
            fill="none"
            stroke="var(--rev)"
            strokeWidth={3.2}
            strokeLinecap="round"
          />
          <circle cx={132} cy={286} r={6} fill="var(--rev)" />
          <circle cx={224} cy={260} r={6} fill="var(--accent)" />
          <HormoneBadgeText x={151} y={348} label="Estrogen from Ovaries" tone="proton" size={15.5} weight={700} />
          <HormoneBadgeText x={151} y={378} label="Traits & menstrual cycle" tone="muted" size={15.5} weight={500} />
        </g>
      ) : null}

      {id === 'progesterone' ? (
        <g>
          <path
            d="M 86 244 C 86 300 116 310 151 310 C 186 310 216 300 216 244"
            fill="var(--nucleus-glow)"
            stroke="var(--proton)"
            strokeWidth={3.5}
            strokeLinecap="round"
          />
          <circle cx={151} cy={280} r={10} fill="var(--success)" stroke="var(--surface)" strokeWidth={1.6} />
          <HormoneBadgeText x={151} y={348} label="Thickened uterine lining" tone="success" size={15.5} weight={700} />
          <HormoneBadgeText x={151} y={378} label="Fertilised egg implantation" tone="muted" size={15.5} weight={500} />
        </g>
      ) : null}

      {/* Right Target Traits Panel */}
      <rect x={300} y={172} width={306} height={236} rx={12} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.2} />
      <HormoneBadgeText x={453} y={198} label="Physiological Targets" tone="fg" size={16} weight={700} />

      <g>
        <rect x={314} y={216} width={278} height={32} rx={16} fill="var(--accent-soft)" />
        <HormoneBadgeText x={453} y={232} label={outcome.timescaleLabel} tone="accent" size={15.5} weight={700} />
      </g>

      {outcome.targetTraits.slice(0, 3).map((trait, idx) => {
        const py = 264 + idx * 44
        return (
          <g key={trait}>
            <rect x={314} y={py} width={278} height={34} rx={9} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.1} />
            <HormoneBadgeText x={453} y={py + 17} label={trait} tone="fg" size={15.5} weight={600} />
          </g>
        )
      })}
    </g>
  )
}

function ClassifierStageSvg({
  activeCase,
  selection,
  evaluation,
}: {
  activeCase: ClassifierCase
  selection: ClassifierSelection
  evaluation: ClassifierEvaluation
}) {
  return (
    <svg
      viewBox={`0 0 ${SVG_W} ${SVG_H}`}
      role="img"
      aria-label={`Clinical and chemical classifier stage for ${activeCase.title}`}
      className={styles.svg}
      data-testid="classifier-stage-svg"
    >
      {/* Top clue banner */}
      <rect x={14} y={12} width={592} height={74} rx={12} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.2} />
      <HormoneBadgeText x={310} y={34} label={activeCase.title} tone="fg" size={16.5} weight={700} />
      <HormoneBadgeText
        x={310}
        y={64}
        label={
          activeCase.id === 'case-glucose'
            ? 'Rapid C₆H₁₂O₆ rise triggers 51-AA peptide'
            : activeCase.id === 'case-thyroid'
              ? 'Low I⁻: lethargy, obesity & enlarged gland'
              : activeCase.id === 'case-addison'
                ? 'Adrenal failure: hypoglycemia & salt loss'
                : activeCase.id === 'case-stimulus'
                  ? 'Rapid external-stimulus signalling'
                  : 'Ovarian cycle & uterine implantation'
        }
        tone="accent"
        size={15.5}
        weight={600}
      />

      {/* Middle-left: Organ / Gland Motif */}
      <rect x={14} y={100} width={186} height={192} rx={12} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.2} />
      <HormoneBadgeText x={107} y={124} label="Endocrine Clue" tone="fg" size={15.5} weight={700} />
      {activeCase.glandMotif === 'pancreas' ? <PancreasLobule cx={107} cy={196} scale={1.15} /> : null}
      {activeCase.glandMotif === 'thyroid' ? <ThyroidButterfly cx={107} cy={196} scale={0.9} enlarged /> : null}
      {activeCase.glandMotif === 'adrenal-cortex' ? <KidneyAdrenalCap cx={107} cy={202} scale={1.15} cortexHealthy={false} /> : null}
      {activeCase.glandMotif === 'adrenal-medulla' ? (
        <polygon points="107,154 83,198 103,198 93,238 131,188 111,188" fill="var(--heat)" />
      ) : null}
      {activeCase.glandMotif === 'ovaries' ? (
        <g>
          <path
            d="M 64 176 C 64 218 84 226 107 226 C 130 226 150 218 150 176"
            fill="var(--nucleus-glow)"
            stroke="var(--proton)"
            strokeWidth={3}
            strokeLinecap="round"
          />
          <circle cx={107} cy={204} r={8} fill="var(--success)" />
        </g>
      ) : null}
      <HormoneBadgeText
        x={107}
        y={268}
        label={
          activeCase.glandMotif === 'pancreas'
            ? 'Pancreas islets'
            : activeCase.glandMotif === 'thyroid'
              ? 'Neck gland'
              : activeCase.glandMotif === 'adrenal-cortex'
                ? 'Outer adrenal cap'
                : activeCase.glandMotif === 'adrenal-medulla'
                  ? 'Rapid response'
                  : 'Ovaries & uterus'
        }
        tone="muted"
        size={15.5}
        weight={500}
      />

      {/* Middle-center: Chemical Class Motif */}
      <ChemicalClassMotifCard
        x={214}
        y={100}
        width={192}
        height={192}
        chemicalClass={selection.chemicalClass}
        highlighted={evaluation.classCorrect}
      />

      {/* Middle-right: 3-Step Verification Card */}
      <rect
        x={420}
        y={100}
        width={186}
        height={192}
        rx={12}
        fill={evaluation.allSolved ? 'var(--success-soft)' : 'var(--surface-raised)'}
        stroke={evaluation.allSolved ? 'var(--success)' : 'var(--border)'}
        strokeWidth={evaluation.allSolved ? 1.5 : 1.2}
      />
      <HormoneBadgeText x={513} y={124} label="Diagnostic Check" tone={evaluation.allSolved ? 'success' : 'fg'} size={15.5} weight={700} />

      {[
        { label: '1. Class', ok: evaluation.classCorrect, chosen: Boolean(selection.chemicalClass), y: 162 },
        { label: '2. Hormone', ok: evaluation.hormoneCorrect, chosen: Boolean(selection.hormone), y: 208 },
        { label: '3. Action', ok: evaluation.interventionCorrect, chosen: Boolean(selection.intervention), y: 254 },
      ].map((row) => (
        <g key={row.label}>
          <rect
            x={434}
            y={row.y - 16}
            width={158}
            height={34}
            rx={8}
            fill="var(--surface)"
            stroke={row.chosen ? (row.ok ? 'var(--success)' : 'var(--caution)') : 'var(--border)'}
            strokeWidth={1.2}
          />
          <HormoneBadgeText x={446} y={row.y} label={row.label} tone="fg" size={15.5} weight={600} anchor="start" />
          <HormoneBadgeText
            x={580}
            y={row.y}
            label={row.chosen ? (row.ok ? 'OK' : 'Retry') : 'Open'}
            tone={row.chosen ? (row.ok ? 'success' : 'caution') : 'muted'}
            size={15.5}
            weight={700}
            anchor="end"
          />
        </g>
      ))}

      {/* Bottom status strip */}
      <rect
        x={14}
        y={306}
        width={592}
        height={102}
        rx={12}
        fill={evaluation.allSolved ? 'var(--success-soft)' : 'var(--surface-raised)'}
        stroke={evaluation.allSolved ? 'var(--success)' : 'var(--border)'}
        strokeWidth={1.3}
      />
      <HormoneBadgeText
        x={310}
        y={334}
        label={
          evaluation.allSolved
            ? `Verified (${evaluation.correctCount}/3): ${activeCase.correctHormone}`
            : `Progress: ${evaluation.correctCount}/3 matches selected`
        }
        tone={evaluation.allSolved ? 'success' : 'fg'}
        size={16}
        weight={700}
      />
      <HormoneBadgeText
        x={310}
        y={374}
        label={
          evaluation.allSolved
            ? activeCase.correctIntervention
            : 'Match Chemical Class, Primary Hormone, and Source / Action below.'
        }
        tone={evaluation.allSolved ? 'fg' : 'muted'}
        size={15.5}
        weight={500}
      />
    </svg>
  )
}

/**
 * Flagship interactive Simulation for Class 12 Unit 10 Section 10.6:
 * Homeostasis Sandbox across 4 endocrine axes + 5-case Clinical & Chemical Classifier.
 */
export function EndocrineHomeostasisLab({ reducedMotion }: SimulationProps) {
  const [mode, setMode] = useState<LabMode>('sandbox')
  const [axis, setAxis] = useState<SandboxAxisId>('glucose')

  // Axis 1: Glucose
  const [glucosePerturbation, setGlucosePerturbation] = useState<number>(30)
  const [pancreasMode, setPancreasMode] = useState<PancreasResponseMode>('intact')

  // Axis 2: Thyroid
  const [iodineDiet, setIodineDiet] = useState<IodineDietMode>('iodised-salt')
  const [thyroidActivity, setThyroidActivity] = useState<ThyroidActivityLevel>('normal')

  // Axis 3: Adrenal Cortex
  const [cortexState, setCortexState] = useState<AdrenalCortexState>('healthy')
  const [plusGluco, setPlusGluco] = useState<boolean>(false)
  const [plusMineralo, setPlusMineralo] = useState<boolean>(false)

  // Axis 4: Gonads & Stimulus
  const [gonadMessengerId, setGonadMessengerId] = useState<GonadStimulusMessengerId>('epinephrine-norepinephrine')

  // Mode 2: Clinical & Chemical Classifier
  const [caseIndex, setCaseIndex] = useState<number>(0)
  const [selections, setSelections] = useState<Record<string, ClassifierSelection>>({
    'case-glucose': { chemicalClass: null, hormone: null, intervention: null },
    'case-thyroid': { chemicalClass: null, hormone: null, intervention: null },
    'case-addison': { chemicalClass: null, hormone: null, intervention: null },
    'case-stimulus': { chemicalClass: null, hormone: null, intervention: null },
    'case-ovarian': { chemicalClass: null, hormone: null, intervention: null },
  })

  const sandboxOutcome = useMemo<SandboxOutcome>(() => {
    switch (axis) {
      case 'glucose':
        return evaluateGlucoseAxis({ perturbation: glucosePerturbation, pancreasMode })
      case 'thyroid':
        return evaluateThyroidAxis({ iodineDiet, activity: thyroidActivity })
      case 'adrenal-cortex':
        return evaluateAdrenalCortexAxis({
          cortexState,
          plusGlucocorticoids: plusGluco,
          plusMineralocorticoids: plusMineralo,
        })
      case 'gonads-stimulus':
        return evaluateGonadsStimulusAxis(gonadMessengerId)
    }
  }, [
    axis,
    glucosePerturbation,
    pancreasMode,
    iodineDiet,
    thyroidActivity,
    cortexState,
    plusGluco,
    plusMineralo,
    gonadMessengerId,
  ])

  const activeCase = CLASSIFIER_CASES[caseIndex] ?? CLASSIFIER_CASES[0]
  const currentSel = useMemo(
    () => selections[activeCase.id] ?? { chemicalClass: null, hormone: null, intervention: null },
    [selections, activeCase.id],
  )
  const evaluation = useMemo(
    () => evaluateClassifierSelection(activeCase, currentSel),
    [activeCase, currentSel],
  )

  const solvedCasesCount = useMemo(
    () =>
      CLASSIFIER_CASES.filter((c) => {
        const s = selections[c.id] ?? { chemicalClass: null, hormone: null, intervention: null }
        return evaluateClassifierSelection(c, s).allSolved
      }).length,
    [selections],
  )

  const updateCaseSel = (patch: Partial<ClassifierSelection>) => {
    setSelections((prev) => ({
      ...prev,
      [activeCase.id]: { ...currentSel, ...patch },
    }))
  }

  const solveActiveCase = () => {
    updateCaseSel({
      chemicalClass: activeCase.correctClass,
      hormone: activeCase.correctHormone,
      intervention: activeCase.correctIntervention,
    })
  }

  const resetActiveCase = () => {
    updateCaseSel({ chemicalClass: null, hormone: null, intervention: null })
  }

  const badgeToneClass =
    mode === 'sandbox'
      ? sandboxOutcome.statusTone === 'success'
        ? styles.stageBadgeSuccess
        : sandboxOutcome.statusTone === 'caution'
          ? styles.stageBadgeCaution
          : ''
      : evaluation.allSolved
        ? styles.stageBadgeSuccess
        : ''

  const liveSummary =
    mode === 'sandbox'
      ? `${sandboxOutcome.activeHormones}. Class: ${sandboxOutcome.chemicalClassLabel}. Gland: ${sandboxOutcome.sourceGland}. Status: ${sandboxOutcome.statusBadge}. ${sandboxOutcome.physiologicalEffect}`
      : `${activeCase.title}. ${evaluation.correctCount} of 3 matches verified. Total solved: ${solvedCasesCount} of 5.`

  return (
    <div className={styles.root} data-testid="endocrine-homeostasis-lab">
      <div className={styles.twoZone}>
        <div className={styles.visualCol}>
          <div className={styles.stageCard}>
            <div className={styles.stageHeader}>
              <span className={styles.stageLabel}>
                {mode === 'sandbox' ? 'Endocrine Homeostasis Stage' : 'Clinical & Chemical Classifier'}
              </span>
              <span className={`${styles.stageBadge} ${badgeToneClass}`} data-testid="sim-status-badge">
                {mode === 'sandbox' ? sandboxOutcome.statusBadge : `${solvedCasesCount}/5 Cases Solved`}
              </span>
            </div>

            {mode === 'sandbox' ? (
              <svg
                viewBox={`0 0 ${SVG_W} ${SVG_H}`}
                role="img"
                aria-label={`Endocrine homeostasis stage for ${sandboxOutcome.activeHormones}: ${sandboxOutcome.statusBadge}`}
                className={styles.svg}
                data-testid="sandbox-stage-svg"
              >
                <SimPathwayHeader outcome={sandboxOutcome} reducedMotion={reducedMotion} />
                {sandboxOutcome.axis === 'glucose' ? <GlucoseInstrument outcome={sandboxOutcome} /> : null}
                {sandboxOutcome.axis === 'thyroid' ? <ThyroidInstrument outcome={sandboxOutcome} /> : null}
                {sandboxOutcome.axis === 'adrenal-cortex' ? <AdrenalCortexInstrument outcome={sandboxOutcome} /> : null}
                {sandboxOutcome.axis === 'gonads-stimulus' ? (
                  <GonadsStimulusInstrument outcome={sandboxOutcome} reducedMotion={reducedMotion} />
                ) : null}
              </svg>
            ) : (
              <ClassifierStageSvg activeCase={activeCase} selection={currentSel} evaluation={evaluation} />
            )}
          </div>
        </div>

        <div className={styles.readoutCol}>
          {mode === 'sandbox' ? (
            <>
              <h4 className={styles.readoutTitle} data-testid="sim-active-hormone">
                {sandboxOutcome.activeHormones}
              </h4>

              <div className={styles.readoutGrid}>
                <div className={styles.readoutCard}>
                  <span className={styles.readoutKey}>Chemical Nature Class</span>
                  <span className={styles.pill} data-testid="sim-chemical-class">
                    {sandboxOutcome.chemicalClassLabel}
                  </span>
                </div>

                <div className={styles.readoutCard}>
                  <span className={styles.readoutKey}>Source Endocrine Gland</span>
                  <p className={styles.readoutValue} data-testid="sim-source-gland">
                    {sandboxOutcome.sourceGland}
                  </p>
                </div>

                <div className={styles.readoutCard}>
                  <span className={styles.readoutKey}>Physiological Effect</span>
                  <p className={styles.readoutValue} data-testid="sim-effect">
                    {sandboxOutcome.physiologicalEffect}
                  </p>
                </div>

                {sandboxOutcome.statusTone === 'caution' ? (
                  <p className={styles.warningNote} data-testid="sim-caution-note">
                    {sandboxOutcome.statusBadge}
                  </p>
                ) : null}
              </div>
            </>
          ) : (
            <>
              <h4 className={styles.readoutTitle} data-testid="classifier-case-title">
                {activeCase.title}
              </h4>

              <div className={styles.readoutGrid}>
                <div className={styles.readoutCard}>
                  <span className={styles.readoutKey}>Clinical &amp; Biochemical Clue</span>
                  <p className={styles.readoutValue} data-testid="classifier-clue">
                    {activeCase.clue}
                  </p>
                </div>

                <div className={styles.readoutCard}>
                  <span className={styles.readoutKey}>Diagnostic Feedback</span>
                  {evaluation.allSolved ? (
                    <p className={styles.successNote} data-testid="classifier-feedback">
                      {activeCase.explanation}
                    </p>
                  ) : (
                    <p className={styles.readoutValue} data-testid="classifier-feedback">
                      {`${evaluation.correctCount}/3 matches verified. Pick Chemical Class, Primary Hormone, and Source / Action in the controls below.`}
                    </p>
                  )}
                </div>
              </div>
            </>
          )}

          <p className={styles.srOnly} aria-live="polite" data-testid="sim-live">
            {liveSummary}
          </p>
        </div>
      </div>

      <SimulationControls>
        <div className={styles.controlsRoot}>
          <div className={styles.topControlRow}>
            <div className={styles.controlGroup}>
              <span className={styles.groupLabel}>Lab Mode</span>
              <Segmented<LabMode> label="Lab Mode" options={MODES} value={mode} onChange={setMode} />
            </div>

            {mode === 'sandbox' ? (
              <div className={styles.controlGroup}>
                <span className={styles.groupLabel}>Endocrine Axis</span>
                <Segmented<SandboxAxisId>
                  label="Endocrine Axis"
                  options={SANDBOX_AXES.map((a) => ({ value: a.id, label: a.label }))}
                  value={axis}
                  onChange={setAxis}
                />
              </div>
            ) : (
              <div className={styles.controlGroup}>
                <span className={styles.groupLabel}>Select Diagnostic Case</span>
                <div className={styles.buttonWrap} role="group" aria-label="Diagnostic cases">
                  {CLASSIFIER_CASES.map((c, idx) => {
                    const active = idx === caseIndex
                    return (
                      <Button
                        key={c.id}
                        variant="secondary"
                        aria-pressed={active}
                        className={`${styles.optionButton} ${active ? styles.pressed : ''}`}
                        onClick={() => setCaseIndex(idx)}
                      >
                        {c.shortLabel}
                      </Button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          {mode === 'sandbox' ? (
            <>
              {axis === 'glucose' ? (
                <div className={styles.axisControlGrid}>
                  <Slider
                    label="Blood Glucose Perturbation"
                    min={-40}
                    max={40}
                    step={5}
                    value={glucosePerturbation}
                    onChange={setGlucosePerturbation}
                    format={formatGlucosePerturbation}
                  />
                  <div className={styles.controlGroup}>
                    <span className={styles.groupLabel}>Pancreatic Response</span>
                    <Segmented<PancreasResponseMode>
                      label="Pancreatic Response"
                      options={[
                        { value: 'intact', label: 'Intact Insulin + Glucagon' },
                        { value: 'insulin-deficient', label: 'Insulin Deficient' },
                      ]}
                      value={pancreasMode}
                      onChange={setPancreasMode}
                    />
                  </div>
                </div>
              ) : null}

              {axis === 'thyroid' ? (
                <div className={styles.axisControlGrid}>
                  <div className={styles.controlGroup}>
                    <span className={styles.groupLabel}>Dietary Iodine Source</span>
                    <Segmented<IodineDietMode>
                      label="Dietary Iodine Source"
                      options={[
                        { value: 'iodised-salt', label: 'Iodised Salt (+NaI)' },
                        { value: 'iodine-deficient', label: 'Iodine-Deficient Diet' },
                      ]}
                      value={iodineDiet}
                      onChange={setIodineDiet}
                    />
                  </div>
                  <div className={styles.controlGroup}>
                    <span className={styles.groupLabel}>Thyroid Activity</span>
                    <Segmented<ThyroidActivityLevel>
                      label="Thyroid Activity"
                      options={[
                        { value: 'low', label: 'Low / Hypothyroid' },
                        { value: 'normal', label: 'Normal' },
                        { value: 'high', label: 'High / Hyperthyroid' },
                      ]}
                      value={iodineDiet === 'iodine-deficient' ? 'low' : thyroidActivity}
                      disabled={iodineDiet === 'iodine-deficient'}
                      onChange={(next) => {
                        if (iodineDiet !== 'iodine-deficient') setThyroidActivity(next)
                      }}
                    />
                    {iodineDiet === 'iodine-deficient' ? (
                      <span className={styles.controlNote} data-testid="thyroid-lock-note">
                        Locked to Low / Hypothyroid while iodine is deficient (switch to +NaI salt to unlock).
                      </span>
                    ) : null}
                  </div>
                </div>
              ) : null}

              {axis === 'adrenal-cortex' ? (
                <div className={styles.axisControlGrid}>
                  <div className={styles.controlGroup}>
                    <span className={styles.groupLabel}>Adrenal Cortex State</span>
                    <Segmented<AdrenalCortexState>
                      label="Adrenal Cortex State"
                      options={[
                        { value: 'healthy', label: 'Healthy' },
                        { value: 'malfunctioning', label: "Malfunctioning (Addison's)" },
                      ]}
                      value={cortexState}
                      onChange={(next) => {
                        setCortexState(next)
                        if (next === 'healthy') {
                          setPlusGluco(false)
                          setPlusMineralo(false)
                        }
                      }}
                    />
                  </div>
                  <div className={styles.controlGroup}>
                    <span className={styles.groupLabel}>Steroid Replacement Therapy</span>
                    <div className={styles.toggleWrap}>
                      <Toggle
                        label="+ Glucocorticoids"
                        checked={plusGluco}
                        onChange={setPlusGluco}
                        disabled={cortexState === 'healthy'}
                      />
                      <Toggle
                        label="+ Mineralocorticoids"
                        checked={plusMineralo}
                        onChange={setPlusMineralo}
                        disabled={cortexState === 'healthy'}
                      />
                    </div>
                  </div>
                </div>
              ) : null}

              {axis === 'gonads-stimulus' ? (
                <div className={styles.controlGroup}>
                  <span className={styles.groupLabel}>Select Endocrine Messenger</span>
                  <div className={styles.buttonWrap} role="group" aria-label="Gonads and stimulus messengers">
                    {GONAD_STIMULUS_MESSENGERS.map((m) => {
                      const active = m.id === gonadMessengerId
                      return (
                        <Button
                          key={m.id}
                          variant="secondary"
                          aria-pressed={active}
                          className={`${styles.optionButton} ${active ? styles.pressed : ''}`}
                          onClick={() => setGonadMessengerId(m.id)}
                        >
                          {m.buttonLabel}
                        </Button>
                      )
                    })}
                  </div>
                </div>
              ) : null}
            </>
          ) : (
            <>
              <div className={styles.classifierGrid}>
                <div className={styles.classifierCard} role="group" aria-label="Chemical class choice">
                  <span className={styles.groupLabel}>1. Chemical Class</span>
                  <div className={styles.buttonWrap}>
                    {CLASS_OPTIONS.map((opt) => {
                      const active = currentSel.chemicalClass === opt.value
                      return (
                        <Button
                          key={opt.value}
                          variant="secondary"
                          aria-pressed={active}
                          className={`${styles.optionButton} ${active ? styles.pressed : ''}`}
                          onClick={() => updateCaseSel({ chemicalClass: opt.value })}
                        >
                          {opt.label}
                        </Button>
                      )
                    })}
                  </div>
                </div>

                <div className={styles.classifierCard} role="group" aria-label="Primary hormone choice">
                  <span className={styles.groupLabel}>2. Primary Hormone / Pair</span>
                  <div className={styles.buttonWrap}>
                    {activeCase.hormoneOptions.map((opt) => {
                      const active = currentSel.hormone === opt
                      return (
                        <Button
                          key={opt}
                          variant="secondary"
                          aria-pressed={active}
                          className={`${styles.optionButton} ${active ? styles.pressed : ''}`}
                          onClick={() => updateCaseSel({ hormone: opt })}
                        >
                          {opt}
                        </Button>
                      )
                    })}
                  </div>
                </div>

                <div className={styles.classifierCard} role="group" aria-label="Source gland or intervention choice">
                  <span className={styles.groupLabel}>3. Source / Intervention</span>
                  <div className={styles.buttonWrap}>
                    {activeCase.interventionOptions.map((opt) => {
                      const active = currentSel.intervention === opt
                      return (
                        <Button
                          key={opt}
                          variant="secondary"
                          aria-pressed={active}
                          className={`${styles.optionButton} ${active ? styles.pressed : ''}`}
                          onClick={() => updateCaseSel({ intervention: opt })}
                        >
                          {opt}
                        </Button>
                      )
                    })}
                  </div>
                </div>
              </div>

              <div className={styles.utilityRow}>
                <Button variant="primary" onClick={solveActiveCase}>
                  Solve Case
                </Button>
                <Button variant="secondary" onClick={resetActiveCase}>
                  Reset Case
                </Button>
              </div>
            </>
          )}
        </div>
      </SimulationControls>
    </div>
  )
}
