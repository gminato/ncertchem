'use client'

import { useState } from 'react'
import { Button, Segmented, Slider } from '@/components/controls'
import { SimulationControls } from '@/components/simulation/Simulation'
import type { SimulationProps } from '@/components/simulation/registry'
import {
  SourceIcon,
  TargetOrganArt,
  type TissueState,
} from '@/components/animations/c12-unit10/s6-deficiency-map/VitaminTargetArt'
import {
  CLINICAL_CASES,
  STORAGE_RULE_OPTIONS,
  VITAMIN_MODELS,
  computeMetabolicOutcome,
  evaluateTriage,
  filterVitamins,
  getVitaminModel,
  type ClinicalCase,
  type IntakeRegime,
  type LabMode,
  type MetabolicOutcome,
  type SolubilityFilter,
  type StorageRuleId,
  type TriageEvaluation,
  type VitaminId,
} from '@/lib/chem/c12-u10-s6-vitamins'
import styles from './vitamin-clinic-diagnostics.module.css'

const FONT = 'var(--font-sans)'
const MONO = 'var(--font-mono)'

const DEFICIENCY_LINES: Record<VitaminId, readonly [string, string]> = {
  A: ['Xerophthalmia &', 'night blindness'],
  B1: ['Beri beri: appetite', 'drop & slow growth'],
  B2: ['Cheilosis, GI upset', '& burning skin'],
  B6: ['Convulsions from', 'unstable nerves'],
  B12: ['Pernicious anaemia', '(Hb-poor RBCs)'],
  C: ['Scurvy:', '(bleeding gums)'],
  D: ['Rickets (child) &', 'osteomalacia (adult)'],
  E: ['Fragile RBCs &', 'muscular weakness'],
  K: ['Increased blood', 'clotting time'],
}

const HEALTHY_LINES: Record<VitaminId, readonly [string, string]> = {
  A: ['Clear cornea &', 'dim-light vision'],
  B1: ['Normal appetite &', 'healthy growth'],
  B2: ['Smooth lip corners', '& calm mucosa'],
  B6: ['Steady, balanced', 'neural signalling'],
  B12: ['Haemoglobin-rich', 'red blood cells'],
  C: ['Firm gums &', 'intact capillaries'],
  D: ['Strong calcified', 'bones & joints'],
  E: ['Resilient RBCs &', 'muscle tone'],
  K: ['Rapid normal', 'fibrin clot'],
}

function yForReserve(pct: number): number {
  const clamped = Math.min(185, Math.max(0, pct))
  return Number((168 - (clamped / 185) * 86).toFixed(1))
}

function xForDay(day: number): number {
  const clamped = Math.min(90, Math.max(0, day))
  return Number((294 + (clamped / 90) * 168).toFixed(1))
}

function statusStrokeColor(status: MetabolicOutcome['status']): string {
  switch (status) {
    case 'healthy':
      return 'var(--fwd)'
    case 'borderline':
      return 'var(--caution)'
    case 'deficiency':
      return 'var(--acid)'
    case 'excess-toxic':
    case 'excess-caution':
      return 'var(--caution)'
  }
}

function MetabolicSvg({ outcome }: { outcome: MetabolicOutcome }) {
  const { vitamin, intake, days, reservePct, liverStoreActive, urineWashoutActive, status } = outcome
  const isFat = vitamin.record.solubility === 'fat-soluble'
  const isB12 = vitamin.id === 'B12'
  const statusColor = statusStrokeColor(status)

  const tissueState: TissueState =
    intake === 'excess'
      ? 'excess'
      : status === 'deficiency'
        ? 'deficiency'
        : 'healthy'

  const stateBadgeText =
    tissueState === 'excess'
      ? 'Excess Caution'
      : tissueState === 'deficiency'
        ? 'Deficiency Onset'
        : 'Healthy Function'

  const tissueLines =
    tissueState === 'deficiency'
      ? DEFICIENCY_LINES[vitamin.id]
      : tissueState === 'excess'
        ? ['Avoid pills without', "a doctor's advice"]
        : HEALTHY_LINES[vitamin.id]

  const polyPoints = outcome.curvePoints
    .map((pt) => `${xForDay(pt.day)},${yForReserve(pt.reservePct)}`)
    .join(' ')

  const curX = xForDay(days)
  const curY = yForReserve(reservePct)
  const intakeShort =
    intake === 'deficient'
      ? 'Intake: 0%'
      : intake === 'balanced'
        ? 'Intake: 100%'
        : 'Excess: >300%'

  const badgeCount = vitamin.sourceBadges.length

  return (
    <svg
      viewBox="0 0 490 440"
      role="img"
      aria-label={`${vitamin.record.name} metabolic pathway, ${days}-day reserve (${reservePct}%), and target tissue state`}
      className={styles.drawing}
      data-testid="metabolic-stage-svg"
    >
      <defs>
        <marker
          id="sim-vit-arrow-store"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill={isB12 ? 'var(--fwd)' : 'var(--caution)'} />
        </marker>
        <marker
          id="sim-vit-arrow-urine"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
        </marker>
      </defs>

      {/* Top Header */}
      <text x={16} y={22} textAnchor="start" dominantBaseline="central" fontSize={16.5} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        {vitamin.record.name}
        {vitamin.record.chemicalName ? ` (${vitamin.record.chemicalName})` : ''}
      </text>
      <text x={474} y={22} textAnchor="end" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={FONT} fill={statusColor}>
        {outcome.statusLabel}
      </text>

      {/* ZONE 1A: METABOLIC ROUTE */}
      <rect x={14} y={44} width={220} height={162} rx={12} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.4} />
      <text x={124} y={62} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Metabolic Route
      </text>

      {/* Intake box */}
      <rect
        x={44}
        y={76}
        width={160}
        height={26}
        rx={8}
        fill={intake === 'excess' ? 'var(--caution-soft)' : 'var(--surface)'}
        stroke={intake === 'excess' ? 'var(--caution)' : 'var(--border)'}
        strokeWidth={1.2}
      />
      <text x={124} y={89} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
        {intakeShort}
      </text>

      <line x1={124} y1={102} x2={124} y2={114} stroke="var(--fg-muted)" strokeWidth={1.8} />

      {/* Solubility Gate */}
      <rect
        x={38}
        y={114}
        width={172}
        height={26}
        rx={8}
        fill={isFat ? 'var(--caution-soft)' : 'var(--accent-soft)'}
        stroke={isFat ? 'var(--caution)' : 'var(--accent)'}
        strokeWidth={1.5}
      />
      <text x={124} y={127} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={FONT} fill={isFat ? 'var(--caution)' : 'var(--accent)'}>
        {isFat ? 'Fat-soluble' : 'Water-soluble'}
      </text>

      {/* Route Arrows */}
      {liverStoreActive && (
        <line
          x1={96}
          y1={140}
          x2={72}
          y2={156}
          stroke={isB12 ? 'var(--fwd)' : 'var(--caution)'}
          strokeWidth={2.4}
          markerEnd="url(#sim-vit-arrow-store)"
        />
      )}
      {urineWashoutActive && (
        <line
          x1={152}
          y1={140}
          x2={176}
          y2={156}
          stroke="var(--accent)"
          strokeWidth={2.4}
          markerEnd="url(#sim-vit-arrow-urine)"
        />
      )}

      {/* Liver Store Box */}
      <rect
        x={22}
        y={158}
        width={98}
        height={38}
        rx={8}
        fill={liverStoreActive ? (isB12 ? 'var(--success-soft)' : 'var(--caution-soft)') : 'var(--surface)'}
        stroke={liverStoreActive ? (isB12 ? 'var(--fwd)' : 'var(--caution)') : 'var(--border)'}
        strokeWidth={liverStoreActive ? 1.8 : 1}
        opacity={liverStoreActive ? 1 : 0.45}
      />
      <text
        x={71}
        y={177}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={liverStoreActive ? 700 : 500}
        fontFamily={FONT}
        fill={liverStoreActive ? 'var(--fg)' : 'var(--fg-muted)'}
      >
        Liver Store
      </text>

      {/* Urine Exit Box */}
      <rect
        x={128}
        y={158}
        width={98}
        height={38}
        rx={8}
        fill={urineWashoutActive ? 'var(--liquid)' : 'var(--surface)'}
        stroke={urineWashoutActive ? 'var(--accent)' : 'var(--border)'}
        strokeWidth={urineWashoutActive ? 1.8 : 1}
        opacity={urineWashoutActive ? 1 : 0.45}
      />
      <text
        x={177}
        y={177}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={urineWashoutActive ? 700 : 500}
        fontFamily={FONT}
        fill={urineWashoutActive ? 'var(--accent)' : 'var(--fg-muted)'}
      >
        Urine Exit
      </text>

      {/* ZONE 1B: 90-DAY RESERVE TRAJECTORY */}
      <rect x={244} y={44} width={232} height={162} rx={12} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.4} />
      <text x={360} y={62} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Reserve (0-90 d)
      </text>

      {/* Plot area */}
      <line x1={294} y1={168} x2={464} y2={168} stroke="var(--kin-axis)" strokeWidth={1.5} />
      <line x1={294} y1={82} x2={294} y2={168} stroke="var(--kin-axis)" strokeWidth={1.5} />

      {/* 100% healthy baseline & 35% deficiency threshold */}
      <line x1={294} y1={yForReserve(100)} x2={464} y2={yForReserve(100)} stroke="var(--border)" strokeWidth={1.2} strokeDasharray="4 3" />
      <line x1={294} y1={yForReserve(35)} x2={464} y2={yForReserve(35)} stroke="var(--acid)" strokeOpacity={0.55} strokeWidth={1.2} strokeDasharray="3 3" />

      {/* Y labels */}
      <text x={288} y={yForReserve(100)} textAnchor="end" dominantBaseline="central" fontSize={15} fontFamily={MONO} fill="var(--fg-muted)">
        100
      </text>
      <text x={288} y={168} textAnchor="end" dominantBaseline="central" fontSize={15} fontFamily={MONO} fill="var(--fg-muted)">
        0%
      </text>

      {/* X labels */}
      <text x={294} y={189} textAnchor="start" dominantBaseline="central" fontSize={15} fontFamily={MONO} fill="var(--fg-muted)">
        0d
      </text>
      <text x={378} y={189} textAnchor="middle" dominantBaseline="central" fontSize={15} fontFamily={MONO} fill="var(--fg-muted)">
        45d
      </text>
      <text x={464} y={189} textAnchor="end" dominantBaseline="central" fontSize={15} fontFamily={MONO} fill="var(--fg-muted)">
        90d
      </text>

      {/* Reserve curve + moving marker */}
      <polyline points={polyPoints} fill="none" stroke={statusColor} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" />
      <line x1={curX} y1={82} x2={curX} y2={168} stroke={statusColor} strokeOpacity={0.35} strokeWidth={1.4} strokeDasharray="3 3" />
      <circle cx={curX} cy={curY} r={5.5} fill={statusColor} stroke="var(--surface)" strokeWidth={1.8} />

      {/* ZONE 2: TARGET PHYSIOLOGICAL ORGAN ILLUSTRATION */}
      <rect x={14} y={218} width={462} height={138} rx={12} fill="var(--surface-raised)" stroke={statusColor} strokeWidth={1.6} />
      <TargetOrganArt organ={vitamin.targetOrgan} state={tissueState} cx={98} cy={288} scale={1.1} />

      <text x={188} y={240} textAnchor="start" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        {vitamin.targetTitle}
      </text>
      <text x={188} y={268} textAnchor="start" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={FONT} fill={statusColor}>
        {tissueLines[0]}
      </text>
      <text x={188} y={292} textAnchor="start" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily={FONT} fill={statusColor}>
        {tissueLines[1]}
      </text>
      <text x={188} y={326} textAnchor="start" dominantBaseline="central" fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
        Reserve: {reservePct}% | {isFat ? 'Urine washout: None' : `Urine: ${outcome.excretionRatePct}%`}
      </text>

      {/* ZONE 3: SOURCE BADGES STRIP */}
      <rect x={14} y={368} width={462} height={58} rx={12} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.3} />
      {vitamin.sourceBadges.map((badge, idx) => {
        const slotWidth = 446 / badgeCount
        const centerX = 22 + slotWidth * (idx + 0.5)
        const iconX = badgeCount === 1 ? centerX - 66 : centerX - 58
        const textX = iconX + 16
        return (
          <g key={`${badge.icon}-${badge.label}`}>
            <SourceIcon icon={badge.icon} cx={iconX} cy={397} />
            <text
              x={textX}
              y={397}
              textAnchor="start"
              dominantBaseline="central"
              fontSize={15}
              fontWeight={600}
              fontFamily={FONT}
              fill="var(--fg)"
            >
              {badge.label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

function TriageSvg({
  activeCase,
  triageResult,
}: {
  activeCase: ClinicalCase
  triageResult: TriageEvaluation | null
}) {
  const expectedVitamin = getVitaminModel(activeCase.expectedVitaminId)
  const solved = triageResult?.allCorrect ?? false
  const defLines = DEFICIENCY_LINES[expectedVitamin.id]
  const healthyLines = HEALTHY_LINES[expectedVitamin.id]
  const toneColor = solved ? 'var(--fwd)' : 'var(--acid)'

  return (
    <svg
      viewBox="0 0 490 410"
      role="img"
      aria-label={`Clinical Case ${activeCase.caseNumber} presentation for ${expectedVitamin.targetTitle}`}
      className={styles.drawing}
      data-testid="triage-stage-svg"
    >
      <text x={16} y={24} textAnchor="start" dominantBaseline="central" fontSize={16.5} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Case {activeCase.caseNumber}: Clinical Presentation
      </text>
      <text x={474} y={24} textAnchor="end" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={FONT} fill={solved ? 'var(--fwd)' : 'var(--accent)'}>
        {solved ? expectedVitamin.record.name : 'Vitamin: ?'}
      </text>

      {/* Top Target Tissue Box */}
      <rect x={14} y={48} width={462} height={198} rx={12} fill="var(--surface-raised)" stroke={toneColor} strokeWidth={1.6} />
      <TargetOrganArt
        organ={expectedVitamin.targetOrgan}
        state={solved ? 'healthy' : 'deficiency'}
        cx={112}
        cy={148}
        scale={1.26}
      />

      <text x={212} y={84} textAnchor="start" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
        Target Tissue System
      </text>
      <text x={212} y={110} textAnchor="start" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        {expectedVitamin.targetTitle}
      </text>

      <text x={212} y={148} textAnchor="start" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
        {solved ? 'Restored Function' : 'Observed Deficiency Sign'}
      </text>
      <text x={212} y={176} textAnchor="start" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={FONT} fill={toneColor}>
        {solved ? healthyLines[0] : defLines[0]}
      </text>
      <text x={212} y={200} textAnchor="start" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={FONT} fill={toneColor}>
        {solved ? healthyLines[1] : defLines[1]}
      </text>

      {/* Bottom Clue & Status Panel */}
      <rect x={14} y={260} width={462} height={134} rx={12} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.4} />
      <text x={30} y={286} textAnchor="start" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Diagnostic Clues
      </text>
      <text x={30} y={316} textAnchor="start" dominantBaseline="central" fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
        Storage clue: {expectedVitamin.id === 'B12' ? 'Slow onset (months)' : expectedVitamin.record.solubility === 'fat-soluble' ? 'Buffered tissue store' : 'Rapid onset (weeks)'}
      </text>

      <rect
        x={30}
        y={340}
        width={430}
        height={38}
        rx={9}
        fill={solved ? 'var(--success-soft)' : 'var(--surface)'}
        stroke={solved ? 'var(--fwd)' : 'var(--border)'}
        strokeWidth={1.3}
      />
      <text x={245} y={359} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={FONT} fill={solved ? 'var(--fwd)' : 'var(--fg)'}>
        {solved
          ? `Solved: ${expectedVitamin.record.name} (${expectedVitamin.storageRule === 'fat-stored' ? 'Fat-soluble, stored' : expectedVitamin.storageRule === 'water-b12-stored' ? 'Water-soluble, stored!' : 'Water-soluble, excreted'})`
          : triageResult
            ? 'Check mismatched diagnostic steps on the right'
            : 'Match vitamin, storage rule & dietary sources'}
      </text>
    </svg>
  )
}

export function VitaminClinicDiagnostics(_props: SimulationProps) {
  const [mode, setMode] = useState<LabMode>('metabolic')
  const [solubilityFilter, setSolubilityFilter] = useState<SolubilityFilter>('all')
  const [vitaminId, setVitaminId] = useState<VitaminId>('A')
  const [intake, setIntake] = useState<IntakeRegime>('deficient')
  const [days, setDays] = useState<number>(20)

  const [caseIndex, setCaseIndex] = useState<number>(0)
  const [pickedVitaminId, setPickedVitaminId] = useState<VitaminId | null>(null)
  const [pickedStorageRule, setPickedStorageRule] = useState<StorageRuleId | null>(null)
  const [pickedRemedyIndex, setPickedRemedyIndex] = useState<number | null>(null)
  const [triageResult, setTriageResult] = useState<TriageEvaluation | null>(null)
  const [solvedCaseIds, setSolvedCaseIds] = useState<Record<string, boolean>>({})

  const visibleVitamins = filterVitamins(solubilityFilter)
  const activeVitamin =
    visibleVitamins.find((v) => v.id === vitaminId) ?? visibleVitamins[0] ?? VITAMIN_MODELS[0]
  const outcome = computeMetabolicOutcome(activeVitamin.id, intake, days)

  const activeCase = CLINICAL_CASES[caseIndex] ?? CLINICAL_CASES[0]
  const canCheckDiagnosis =
    pickedVitaminId !== null &&
    pickedStorageRule !== null &&
    pickedRemedyIndex !== null

  function handleFilterChange(nextFilter: SolubilityFilter) {
    setSolubilityFilter(nextFilter)
    const nextList = filterVitamins(nextFilter)
    if (!nextList.some((v) => v.id === vitaminId) && nextList[0]) {
      setVitaminId(nextList[0].id)
    }
  }

  function selectCase(nextIdx: number) {
    const safeIdx = ((nextIdx % CLINICAL_CASES.length) + CLINICAL_CASES.length) % CLINICAL_CASES.length
    setCaseIndex(safeIdx)
    setPickedVitaminId(null)
    setPickedStorageRule(null)
    setPickedRemedyIndex(null)
    setTriageResult(null)
  }

  function handleCheckDiagnosis() {
    if (
      pickedVitaminId === null ||
      pickedStorageRule === null ||
      pickedRemedyIndex === null
    ) {
      return
    }
    const result = evaluateTriage(
      activeCase.id,
      pickedVitaminId,
      pickedStorageRule,
      pickedRemedyIndex
    )
    setTriageResult(result)
    if (result.allCorrect) {
      setSolvedCaseIds((prev) => ({ ...prev, [activeCase.id]: true }))
    }
  }

  const gaugeToneClass =
    outcome.status === 'healthy'
      ? styles.toneHealthy
      : outcome.status === 'borderline'
        ? styles.toneBorderline
        : outcome.status === 'deficiency'
          ? styles.toneDeficiency
          : styles.toneExcess

  const noteToneClass =
    intake === 'excess'
      ? styles.noteCaution
      : outcome.status === 'deficiency'
        ? styles.noteDeficiency
        : outcome.status === 'healthy'
          ? styles.noteHealthy
          : ''

  return (
    <div className={styles.root}>
      <SimulationControls>
        <div className={styles.controlsBar}>
          <div className={styles.controlGroup}>
            <span className={styles.controlLabel}>Mode</span>
            <Segmented<LabMode>
              label="Lab mode"
              value={mode}
              onChange={setMode}
              className={styles.wrapSegmented}
              options={[
                { value: 'metabolic', label: 'Metabolic Fate & Depletion' },
                { value: 'triage', label: 'Clinical Case Triage' },
              ]}
            />
          </div>

          {mode === 'metabolic' ? (
            <>
              <div className={styles.controlGroup}>
                <span className={styles.controlLabel}>Solubility</span>
                <Segmented<SolubilityFilter>
                  label="Solubility filter"
                  value={solubilityFilter}
                  onChange={handleFilterChange}
                  className={styles.wrapSegmented}
                  options={[
                    { value: 'all', label: 'All (9)' },
                    { value: 'fat-soluble', label: 'Fat-Soluble (4)' },
                    { value: 'water-soluble', label: 'Water-Soluble (5)' },
                  ]}
                />
              </div>

              <div className={styles.controlGroup}>
                <span className={styles.controlLabel}>Intake</span>
                <Segmented<IntakeRegime>
                  label="Intake regime"
                  value={intake}
                  onChange={setIntake}
                  className={styles.wrapSegmented}
                  options={[
                    { value: 'deficient', label: 'Deficient (0%)' },
                    { value: 'balanced', label: 'Balanced Diet (100%)' },
                    { value: 'excess', label: 'Excess Pills (>300%)' },
                  ]}
                />
              </div>

              <div className={styles.sliderWrap}>
                <Slider
                  label="Days elapsed"
                  value={days}
                  min={0}
                  max={90}
                  step={1}
                  unit=" d"
                  onChange={setDays}
                />
              </div>
            </>
          ) : (
            <div className={styles.controlGroup}>
              <span className={styles.controlLabel}>Triage Cases (Table 10.3)</span>
              <Button
                variant="secondary"
                onClick={() => selectCase(caseIndex + 1)}
              >
                Next Case
              </Button>
            </div>
          )}
        </div>
      </SimulationControls>

      {mode === 'metabolic' ? (
        <>
          <div
            className={styles.pillStrip}
            role="group"
            aria-label="Select Table 10.3 vitamin"
          >
            {visibleVitamins.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`${styles.pill} ${item.id === activeVitamin.id ? styles.pillActive : ''}`}
                onClick={() => setVitaminId(item.id)}
                aria-pressed={item.id === activeVitamin.id}
              >
                {item.chipLabel}
              </button>
            ))}
          </div>

          <div className={styles.grid}>
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <h4 className={styles.cardHeading}>Metabolic Routing &amp; Tissue Target</h4>
              </div>
              <MetabolicSvg outcome={outcome} />
            </div>

            <div className={styles.card} aria-live="polite">
              <div className={styles.cardHeader}>
                <h4 className={styles.cardHeading}>{activeVitamin.record.name}</h4>
                <span
                  className={`${styles.chemBadge} ${activeVitamin.record.chemicalName ? styles.chemBadgeNamed : ''}`}
                >
                  {activeVitamin.record.chemicalName
                    ? `Table 10.3: ${activeVitamin.record.chemicalName}`
                    : 'Not specified in Table 10.3'}
                </span>
              </div>

              <div className={styles.readoutBox}>
                <div className={styles.readoutRow}>
                  <span className={styles.readoutLabel}>Solubility Class</span>
                  <span className={styles.readoutVal}>
                    {activeVitamin.record.solubility === 'fat-soluble'
                      ? 'Fat-soluble (insoluble in water)'
                      : 'Water-soluble'}
                  </span>
                </div>
                <div className={styles.readoutRow}>
                  <span className={styles.readoutLabel}>Body Storage</span>
                  <span className={styles.readoutVal}>{activeVitamin.storageLabel}</span>
                </div>

                <div className={styles.gaugeWrap}>
                  <div className={styles.readoutRow}>
                    <span className={styles.readoutLabel}>{`Body Reserve (Day ${days})`}</span>
                    <span className={styles.readoutVal}>
                      {`${outcome.reservePct}% (${outcome.statusLabel})`}
                    </span>
                  </div>
                  <div className={styles.gaugeTrack}>
                    <div
                      className={`${styles.gaugeFill} ${gaugeToneClass}`}
                      style={{ width: `${Math.min(100, Math.max(3, outcome.reservePct))}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className={styles.detailBlock}>
                <span className={styles.detailTitle}>Table 10.3 Dietary Sources</span>
                <p className={styles.detailBody}>{activeVitamin.record.sources}</p>
              </div>

              <div className={styles.detailBlock}>
                <span className={styles.detailTitle}>Table 10.3 Deficiency Disease(s)</span>
                <p className={styles.detailBody}>{activeVitamin.record.deficiencyDiseases}</p>
              </div>

              <div className={`${styles.noteBox} ${noteToneClass}`}>
                {outcome.clinicalNote}
              </div>
            </div>
          </div>
        </>
      ) : (
        <>
          <div
            className={styles.pillStrip}
            role="group"
            aria-label="Select clinical case"
          >
            {CLINICAL_CASES.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                className={`${styles.pill} ${idx === caseIndex ? styles.pillActive : ''} ${solvedCaseIds[c.id] ? styles.pillSolved : ''}`}
                onClick={() => selectCase(idx)}
                aria-pressed={idx === caseIndex}
              >
                {`Case ${c.caseNumber}${solvedCaseIds[c.id] ? ' (Solved)' : ''}`}
              </button>
            ))}
          </div>

          <div className={styles.grid}>
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <h4 className={styles.cardHeading}>Patient Target Tissue Monitor</h4>
              </div>
              <TriageSvg activeCase={activeCase} triageResult={triageResult} />
            </div>

            <div className={styles.card} aria-live="polite">
              <div className={styles.vignetteBox}>
                <h4 className={styles.vignetteTitle}>{activeCase.title}</h4>
                <p className={styles.vignetteText}>{activeCase.patientSummary}</p>
                <p className={styles.vignetteClue}>{activeCase.dietClue}</p>
              </div>

              <div className={styles.triageSection}>
                <span className={styles.triagePrompt}>1. Identify deficient vitamin</span>
                <div className={styles.pillStrip} role="group" aria-label="Identify deficient vitamin">
                  {VITAMIN_MODELS.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      className={`${styles.pill} ${pickedVitaminId === v.id ? styles.pillActive : ''}`}
                      onClick={() => {
                        setPickedVitaminId(v.id)
                        setTriageResult(null)
                      }}
                      aria-pressed={pickedVitaminId === v.id}
                    >
                      {v.chipLabel}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.triageSection}>
                <span className={styles.triagePrompt}>2. Classify solubility &amp; body storage</span>
                <div className={styles.optionStack} role="group" aria-label="Classify solubility and storage">
                  {STORAGE_RULE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`${styles.optionBtn} ${pickedStorageRule === opt.id ? styles.optionBtnActive : ''}`}
                      onClick={() => {
                        setPickedStorageRule(opt.id)
                        setTriageResult(null)
                      }}
                      aria-pressed={pickedStorageRule === opt.id}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.triageSection}>
                <span className={styles.triagePrompt}>3. Select Table 10.3 dietary remedy</span>
                <div className={styles.optionStack} role="group" aria-label="Select dietary remedy">
                  {activeCase.remedyOptions.map((optText, idx) => (
                    <button
                      key={optText}
                      type="button"
                      className={`${styles.optionBtn} ${pickedRemedyIndex === idx ? styles.optionBtnActive : ''}`}
                      onClick={() => {
                        setPickedRemedyIndex(idx)
                        setTriageResult(null)
                      }}
                      aria-pressed={pickedRemedyIndex === idx}
                    >
                      {optText}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.actionRow}>
                <Button
                  variant="primary"
                  onClick={handleCheckDiagnosis}
                  disabled={!canCheckDiagnosis}
                >
                  Check Diagnosis
                </Button>
                <Button variant="secondary" onClick={() => selectCase(caseIndex + 1)}>
                  Next Case
                </Button>
              </div>

              {triageResult && (
                <div className={`${styles.noteBox} ${triageResult.allCorrect ? styles.noteHealthy : styles.noteCaution}`}>
                  <div className={styles.checkRow}>
                    <span className={`${styles.checkBadge} ${triageResult.vitaminCorrect ? styles.checkPass : styles.checkFail}`}>
                      {`Vitamin: ${triageResult.vitaminCorrect ? 'Correct' : 'Check'}`}
                    </span>
                    <span className={`${styles.checkBadge} ${triageResult.storageCorrect ? styles.checkPass : styles.checkFail}`}>
                      {`Storage: ${triageResult.storageCorrect ? 'Correct' : 'Check'}`}
                    </span>
                    <span className={`${styles.checkBadge} ${triageResult.remedyCorrect ? styles.checkPass : styles.checkFail}`}>
                      {`Sources: ${triageResult.remedyCorrect ? 'Correct' : 'Check'}`}
                    </span>
                  </div>
                  <p className={styles.vignetteText} style={{ marginTop: 8 }}>
                    {triageResult.feedback}
                  </p>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
