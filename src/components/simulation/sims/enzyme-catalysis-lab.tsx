'use client'

import { useEffect, useState } from 'react'
import { Segmented, Slider, Toggle } from '@/components/controls'
import { SimulationControls } from '@/components/simulation/Simulation'
import type { SimulationProps } from '@/components/simulation/registry'
import { smoothThrough, profileY } from '@/components/vocab/kinetics/geometry'
import { Sub } from '@/components/animations/c12-unit1/ChemSvg'
import {
  EnzymeGlobule,
  MaltoseGlyph,
  RedoxPairGlyph,
  SucroseGlyph,
  VerticalEnergyArrow,
} from '@/components/animations/c12-unit10/s5-shared/EnzymeSvgParts'
import {
  CATALYST_CHOICES,
  CATALYTIC_STAGES,
  PH_RANGE,
  SUBSTRATE_SYSTEMS,
  TEMP_RANGE,
  evaluateEnzymeLab,
  getCatalystDisplayLabel,
  type CatalystId,
  type CatalyticStage,
  type EnzymeLabOutcome,
  type SubstrateId,
} from '@/lib/chem/c12-u10-s5-enzymes'
import styles from './enzyme-catalysis-lab.module.css'

const PANEL_W = 390
const PANEL_H = 350

const FG = 'var(--fg)'
const MUTED = 'var(--fg-muted)'
const SURFACE = 'var(--surface)'
const RAISED = 'var(--surface-raised)'
const BORDER = 'var(--border)'
const ACCENT = 'var(--accent)'
const ACCENT_SOFT = 'var(--accent-soft)'
const CATALYST = 'var(--kin-catalyst)'
const SUCCESS = 'var(--success)'
const SUCCESS_SOFT = 'var(--success-soft)'
const CAUTION = 'var(--caution)'
const CAUTION_SOFT = 'var(--caution-soft)'
const PROTON = 'var(--proton)'
const AXIS = 'var(--kin-axis)'
const LIQUID = 'var(--liquid)'
const LIQUID_EDGE = 'var(--liquid-edge)'
const E_ARROW = 'var(--e-arrow)'

const NEXT_STAGE: Record<CatalyticStage, CatalyticStage> = {
  approach: 'complex',
  complex: 'release',
  release: 'approach',
}

function SubstrateOrProductGlyph({
  substrate,
  cx,
  cy,
  converted,
}: {
  substrate: SubstrateId
  cx: number
  cy: number
  converted: boolean
}) {
  if (substrate === 'sucrose') {
    return <SucroseGlyph cx={cx} cy={cy} split={converted} splitGap={16} />
  }
  if (substrate === 'maltose') {
    return <MaltoseGlyph cx={cx} cy={cy} split={converted} splitGap={16} />
  }
  return <RedoxPairGlyph cx={cx} cy={cy} converted={converted} gap={38} />
}

function ActiveSiteWorkbenchSvg({ outcome }: { outcome: EnzymeLabOutcome }) {
  const { input, catalystSpec, fold, matchStatus, canFormES } = outcome
  const isProtein = catalystSpec.isProteinEnzyme
  const pocketType =
    catalystSpec.id === 'maltase'
      ? 'maltase'
      : catalystSpec.id === 'oxidoreductase'
        ? 'oxidoreductase'
        : 'sucrase'

  const headerPillFill =
    !isProtein
      ? ACCENT_SOFT
      : fold.status === 'native'
        ? SUCCESS_SOFT
        : fold.status === 'denaturing'
          ? CAUTION_SOFT
          : CAUTION_SOFT
  const headerPillStroke =
    !isProtein
      ? ACCENT
      : fold.status === 'native'
        ? SUCCESS
        : fold.status === 'denaturing'
          ? CAUTION
          : PROTON
  const headerPillText = !isProtein ? 'H⁺ / Uncat' : `${fold.percent}% Native`

  const d = 1 - fold.fraction
  const enzymeCx = 120 + d * 68
  const isBlocked = matchStatus === 'mismatched-enzyme' || matchStatus === 'blocked-denatured'
  const converted =
    input.stage === 'release' && (canFormES || !isProtein)

  // Determine substrate horizontal position based on stage and binding state
  const substrateCx =
    !isProtein
      ? input.stage === 'approach'
        ? 258
        : 248
      : canFormES
        ? input.stage === 'approach'
          ? 294
          : input.stage === 'complex'
            ? 222
            : 292
        : 296

  const bottomBannerText =
    matchStatus === 'mismatched-enzyme'
      ? 'Rejected: Active-site mismatch'
      : matchStatus === 'blocked-denatured'
        ? 'Blocked: 2°/3° lost, 1° intact'
        : matchStatus === 'acid-catalyst'
          ? `H⁺ route (${input.stage === 'release' ? 'products formed' : 'no specific pocket'})`
          : matchStatus === 'uncatalysed'
            ? 'Uncatalysed redox collision'
            : `${outcome.stageSpec.stepEquation} (${catalystSpec.label})`

  return (
    <svg
      viewBox={`0 0 ${PANEL_W} ${PANEL_H}`}
      role="img"
      aria-label={`Active-site workbench: ${catalystSpec.label} with ${outcome.substrateSpec.shortLabel}, ${bottomBannerText}`}
      className={styles.svg}
      data-testid="enzyme-workbench-svg"
    >
      <rect x={6} y={6} width={378} height={338} rx={12} fill={RAISED} stroke={BORDER} strokeWidth={1.3} />

      {/* Header */}
      <text x={18} y={28} dominantBaseline="central" fontSize={17} fontWeight={700} fill={FG}>
        {getCatalystDisplayLabel(input.catalyst, input.substrate)}
      </text>
      <rect x={226} y={14} width={146} height={28} rx={14} fill={headerPillFill} stroke={headerPillStroke} strokeWidth={1.3} />
      <text x={299} y={28} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={FG}>
        {headerPillText}
      </text>

      {/* Main interior card */}
      <rect x={16} y={50} width={358} height={238} rx={10} fill={SURFACE} stroke={BORDER} strokeWidth={1.1} />

      {isProtein ? (
        <g>
          {/* Active-site functional group hint when folded */}
          {fold.fraction >= 0.35 && (
            <text x={24} y={70} dominantBaseline="central" fontSize={16} fontWeight={600} fill={MUTED}>
              Pocket: −NH₂, −COOH, −SH, −OH
            </text>
          )}
          {fold.fraction < 0.35 && (
            <text x={195} y={70} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={PROTON}>
              Globule uncoiled: pocket collapsed
            </text>
          )}

          <EnzymeGlobule
            cx={enzymeCx}
            cy={172}
            scale={0.98}
            pocket={pocketType}
            foldFraction={fold.fraction}
            label={
              fold.fraction >= 0.35
                ? catalystSpec.id === 'oxidoreductase'
                  ? 'Redox E'
                  : catalystSpec.shortLabel
                : undefined
            }
          />

          {/* Show substrate when folded or when rejected outside */}
          {(!isBlocked || fold.fraction >= 0.35) && (
            <SubstrateOrProductGlyph
              substrate={input.substrate}
              cx={substrateCx}
              cy={172}
              converted={converted}
            />
          )}

          {/* Mismatch rejection symbol */}
          {matchStatus === 'mismatched-enzyme' && (
            <g>
              <line x1={216} y1={134} x2={216} y2={210} stroke={PROTON} strokeWidth={2.4} strokeDasharray="4 4" />
              <circle cx={216} cy={172} r={14} fill={SURFACE} stroke={PROTON} strokeWidth={2} />
              <text x={216} y={172} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fill={PROTON}>
                ×
              </text>
            </g>
          )}

          {/* Redox electron transfer indicator during ES complex */}
          {canFormES && input.substrate === 'redox' && input.stage === 'complex' && (
            <g>
              <path d="M 192 128 Q 222 108 252 128" fill="none" stroke={E_ARROW} strokeWidth={2.2} strokeDasharray="4 3" />
              <text x={222} y={102} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={E_ARROW}>
                e⁻ / [H]
              </text>
            </g>
          )}

          {/* Intact primary chain badge when denatured */}
          {fold.status === 'denatured' && (
            <text x={195} y={262} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={600} fill={FG}>
              1° peptide backbone intact
            </text>
          )}
        </g>
      ) : (
        <g>
          {/* Aqueous medium for H+ acid catalyst or uncatalysed collision */}
          <rect x={28} y={66} width={334} height={206} rx={10} fill={LIQUID} stroke={LIQUID_EDGE} strokeWidth={1.4} />
          <text x={195} y={88} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={FG}>
            {input.substrate === 'redox'
              ? 'No enzyme: uncatalysed solution'
              : `Aqueous H⁺ at ${input.tempK} K (no pocket)`}
          </text>

          {input.substrate !== 'redox' && (
            <g>
              <circle cx={88} cy={172} r={18} fill={CAUTION_SOFT} stroke={PROTON} strokeWidth={2} />
              <text x={88} y={172} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fill={PROTON}>
                H⁺
              </text>
              <text x={126} y={172} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fill={FG}>
                +
              </text>
            </g>
          )}

          <SubstrateOrProductGlyph
            substrate={input.substrate}
            cx={input.substrate === 'redox' ? 195 : substrateCx}
            cy={172}
            converted={converted}
          />

          <text x={195} y={248} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={600} fill={FG}>
            {input.substrate === 'redox'
              ? 'High barrier slows spontaneous redox'
              : 'H⁺ resists heat & acid (non-protein)'}
          </text>
        </g>
      )}

      {/* Bottom status strip */}
      <rect x={16} y={298} width={358} height={34} rx={8} fill={SURFACE} stroke={BORDER} strokeWidth={1.1} />
      <text
        x={195}
        y={315}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={16}
        fontWeight={700}
        fill={isBlocked ? PROTON : canFormES ? SUCCESS : FG}
      >
        {bottomBannerText}
      </text>
    </svg>
  )
}

function ReactionEnergyProfileSvg({ outcome }: { outcome: EnzymeLabOutcome }) {
  const { substrateSpec, catalystSpec, canFormES, uncatKnots, enzymeKnots, activeCoordX } = outcome
  const isProtein = catalystSpec.isProteinEnzyme

  const toPx = (x: number) => 58 + x * 304
  const toPy = (e: number) => 222 - e * 21.8

  const uncatPts = uncatKnots.map((k) => ({ x: toPx(k.x), y: toPy(k.y) }))
  const catPts = enzymeKnots.map((k) => ({ x: toPx(k.x), y: toPy(k.y) }))

  const uncatD = smoothThrough(uncatPts)
  const catD = smoothThrough(catPts)

  const yR = toPy(0)
  const yP = toPy(substrateSpec.plotDeltaRG)
  const yAcidPeak = toPy(substrateSpec.plotUncatPeak)
  const yCatPeak = toPy(substrateSpec.plotEnzymeCatPeak)

  // Active reaction progress dot
  const dotPx = toPx(activeCoordX)
  const dotPy = canFormES
    ? profileY(catPts, dotPx)
    : !isProtein
      ? profileY(uncatPts, dotPx)
      : toPy(0)

  const showBlockedOverlay = isProtein && !canFormES

  return (
    <svg
      viewBox={`0 0 ${PANEL_W} ${PANEL_H}`}
      role="img"
      aria-label={`Reaction energy profile for ${substrateSpec.shortLabel} with ${catalystSpec.label}`}
      className={styles.svg}
      data-testid="enzyme-energy-svg"
    >
      <rect x={6} y={6} width={378} height={338} rx={12} fill={RAISED} stroke={BORDER} strokeWidth={1.3} />

      <text x={18} y={28} dominantBaseline="central" fontSize={17} fontWeight={700} fill={FG}>
        Energy Profile
      </text>
      <rect x={226} y={14} width={146} height={28} rx={14} fill={SUCCESS_SOFT} stroke={SUCCESS} strokeWidth={1.2} />
      <text x={299} y={28} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={SUCCESS}>
        Δ<Sub>r</Sub>G unchanged
      </text>

      {/* Plot area */}
      <rect x={16} y={50} width={358} height={234} rx={10} fill={SURFACE} stroke={BORDER} strokeWidth={1.1} />

      {/* Axes */}
      <line x1={58} y1={60} x2={58} y2={272} stroke={AXIS} strokeWidth={1.6} />
      <polygon points="54,66 58,58 62,66" fill={AXIS} />
      <line x1={58} y1={272} x2={364} y2={272} stroke={AXIS} strokeWidth={1.6} />
      <polygon points="358,268 366,272 358,276" fill={AXIS} />

      <text
        transform="translate(34 166) rotate(-90)"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={16}
        fontWeight={600}
        fill={FG}
      >
        Energy
      </text>
      <text x={212} y={299} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={600} fill={FG}>
        Reaction progress
      </text>

      {/* Reactant and Product level dashed guides */}
      <line x1={58} y1={yR} x2={360} y2={yR} stroke={AXIS} strokeWidth={1} strokeDasharray="3 4" opacity={0.65} />
      <line x1={58} y1={yP} x2={360} y2={yP} stroke={AXIS} strokeWidth={1} strokeDasharray="3 4" opacity={0.65} />
      <text x={66} y={yR - 15} dominantBaseline="central" fontSize={16} fontWeight={700} fill={FG}>
        {isProtein ? 'E + S' : 'S'}
      </text>
      <text x={356} y={yP - 15} textAnchor="end" dominantBaseline="central" fontSize={16} fontWeight={700} fill={FG}>
        {isProtein ? 'E + P' : 'P'}
      </text>

      {/* Uncatalysed / Acid curve */}
      <path
        d={uncatD}
        fill="none"
        stroke={ACCENT}
        strokeWidth={canFormES ? 2.2 : 3}
        strokeDasharray={canFormES ? '6 5' : undefined}
        opacity={canFormES ? 0.52 : 1}
        strokeLinecap="round"
      />
      <text x={210} y={70} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={ACCENT}>
        {substrateSpec.hasExactNcertEa
          ? `H⁺: ${substrateSpec.acidEaKJ!.toFixed(2)} kJ mol⁻¹`
          : inputLabelForUncat(substrateSpec.id)}
      </text>

      {/* Catalysed enzyme curve (active vs locked) */}
      {isProtein && (
        <path
          d={catD}
          fill="none"
          stroke={canFormES ? CATALYST : MUTED}
          strokeWidth={canFormES ? 3.2 : 2}
          strokeDasharray={canFormES ? undefined : '3 5'}
          opacity={canFormES ? 1 : 0.45}
          strokeLinecap="round"
        />
      )}

      {/* Annotations when matched & folded enzyme is active */}
      {canFormES && (
        <g>
          <VerticalEnergyArrow x={234} y1={yR} y2={yCatPeak} tone={CATALYST} />
          <text x={234} y={yCatPeak - 14} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={CATALYST}>
            {substrateSpec.hasExactNcertEa
              ? `Sucrase: ${substrateSpec.enzymeEaKJ!.toFixed(2)}`
              : `${catalystSpec.label} ES`}
          </text>
          {substrateSpec.hasExactNcertEa && (
            <g>
              <line x1={210} y1={yAcidPeak} x2={302} y2={yAcidPeak} stroke={ACCENT} strokeWidth={1.1} strokeDasharray="3 3" opacity={0.7} />
              <line x1={234} y1={yCatPeak} x2={302} y2={yCatPeak} stroke={CATALYST} strokeWidth={1.1} strokeDasharray="3 3" opacity={0.7} />
              <VerticalEnergyArrow x={298} y1={yAcidPeak} y2={yCatPeak} tone={SUCCESS} />
              <text x={306} y={130} textAnchor="start" dominantBaseline="central" fontSize={16} fontWeight={700} fill={SUCCESS}>
                −4.07
              </text>
            </g>
          )}
        </g>
      )}

      {/* Blocked enzyme notice */}
      {showBlockedOverlay && (
        <g>
          <rect x={98} y={144} width={224} height={32} rx={8} fill={CAUTION_SOFT} stroke={PROTON} strokeWidth={1.4} />
          <text x={210} y={160} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={PROTON}>
            Enzyme route blocked
          </text>
        </g>
      )}

      {/* Active progress marker */}
      <circle
        cx={dotPx}
        cy={dotPy}
        r={7}
        fill={showBlockedOverlay ? PROTON : canFormES ? SUCCESS : ACCENT}
        stroke={SURFACE}
        strokeWidth={2.2}
      />

      {/* Footer legend */}
      <text x={195} y={324} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={600} fill={MUTED}>
        {substrateSpec.hasExactNcertEa
          ? 'NCERT 10.3.1: 6.22 vs 2.15 kJ mol⁻¹'
          : 'Schematic profile (ES lowers Eₐ)'}
      </text>
    </svg>
  )
}

function inputLabelForUncat(substrate: SubstrateId): string {
  return substrate === 'redox' ? 'Uncatalysed path' : 'Acid (H⁺) path'
}

export function EnzymeCatalysisLab({ reducedMotion }: SimulationProps) {
  const [substrate, setSubstrate] = useState<SubstrateId>('sucrose')
  const [catalyst, setCatalyst] = useState<CatalystId>('sucrase')
  const [cycleState, setCycleState] = useState<{ stage: CatalyticStage; cycles: number }>({
    stage: 'complex',
    cycles: 1,
  })
  const [tempK, setTempK] = useState<number>(TEMP_RANGE.defaultVal)
  const [ph, setPh] = useState<number>(PH_RANGE.defaultVal)
  const [autoCycle, setAutoCycle] = useState(false)

  const outcome = evaluateEnzymeLab({
    substrate,
    catalyst,
    stage: cycleState.stage,
    tempK,
    ph,
    cyclesCompleted: cycleState.cycles,
  })

  // Auto-cycle advances through E+S -> ES -> E+P -> E+S when enabled and not reducedMotion
  useEffect(() => {
    if (!autoCycle || reducedMotion || !outcome.canFormES) return
    const timer = window.setInterval(() => {
      setCycleState((prev) => {
        const nextStage = NEXT_STAGE[prev.stage]
        return {
          stage: nextStage,
          cycles: nextStage === 'release' ? prev.cycles + 1 : prev.cycles,
        }
      })
    }, 1100)
    return () => window.clearInterval(timer)
  }, [autoCycle, reducedMotion, outcome.canFormES])

  function handleSubstrateChange(nextSubstrate: SubstrateId) {
    setSubstrate(nextSubstrate)
    setCycleState((prev) => ({ ...prev, cycles: 0 }))
  }

  function handleCatalystChange(nextCatalyst: CatalystId) {
    setCatalyst(nextCatalyst)
    setCycleState((prev) => ({ ...prev, cycles: 0 }))
  }

  function handleStageChange(nextStage: CatalyticStage) {
    setCycleState((prev) => ({
      stage: nextStage,
      cycles: nextStage === 'release' && outcome.canFormES ? prev.cycles + 1 : prev.cycles,
    }))
  }

  function applyPreset(nextTemp: number, nextPh: number) {
    setTempK(nextTemp)
    setPh(nextPh)
  }

  const badgeToneClass =
    outcome.matchStatus === 'matched-enzyme'
      ? outcome.fold.status === 'denaturing'
        ? styles.badgeCaution
        : styles.badgeSuccess
      : outcome.matchStatus === 'acid-catalyst' || outcome.matchStatus === 'uncatalysed'
        ? ''
        : styles.badgeDanger

  const foldBarClass =
    outcome.displayFoldStatus === 'non-protein'
      ? styles.meterFillAccent
      : outcome.fold.status === 'native'
        ? ''
        : outcome.fold.status === 'denaturing'
          ? styles.meterFillWarn
          : styles.meterFillBad

  const catalystOptions = CATALYST_CHOICES.map((c) => ({
    value: c.id,
    label: c.id === 'none-or-acid' ? getCatalystDisplayLabel('none-or-acid', substrate) : c.label,
  }))

  return (
    <div className={styles.root} data-testid="enzyme-catalysis-lab">
      <SimulationControls>
        <div className={styles.controlsBar}>
          <div className={styles.controlRow}>
            <div className={styles.controlGroup}>
              <span className={styles.controlLabel}>Substrate</span>
              <Segmented<SubstrateId>
                label="Substrate system"
                value={substrate}
                onChange={handleSubstrateChange}
                className={styles.wrapSegmented}
                options={SUBSTRATE_SYSTEMS.map((s) => ({ value: s.id, label: s.label }))}
              />
            </div>
          </div>

          <div className={styles.controlRow}>
            <div className={styles.controlGroup}>
              <span className={styles.controlLabel}>Catalyst</span>
              <Segmented<CatalystId>
                label="Catalyst"
                value={catalyst}
                onChange={handleCatalystChange}
                className={styles.wrapSegmented}
                options={catalystOptions}
              />
            </div>
          </div>

          <div className={styles.controlRow}>
            <div className={styles.controlGroup}>
              <span className={styles.controlLabel}>Catalytic step</span>
              <Segmented<CatalyticStage>
                label="Catalytic step"
                value={cycleState.stage}
                onChange={handleStageChange}
                className={styles.wrapSegmented}
                options={CATALYTIC_STAGES.map((st) => ({ value: st.id, label: st.label }))}
              />
            </div>

            <Toggle
              label="Auto-cycle"
              checked={autoCycle && !reducedMotion}
              disabled={reducedMotion}
              onChange={setAutoCycle}
            />
          </div>

          <div className={styles.sliderGrid}>
            <div className={styles.sliderWrap}>
              <Slider
                label="Temperature"
                value={tempK}
                min={TEMP_RANGE.min}
                max={TEMP_RANGE.max}
                step={TEMP_RANGE.step}
                unit="K"
                onChange={setTempK}
              />
              <p className={styles.sliderHint}>Mild cell zone: 298–318 K | Denatures &gt; 330 K</p>
            </div>

            <div className={styles.sliderWrap}>
              <Slider
                label="pH"
                value={ph}
                min={PH_RANGE.min}
                max={PH_RANGE.max}
                step={PH_RANGE.step}
                format={(v) => v.toFixed(1)}
                onChange={setPh}
              />
              <p className={styles.sliderHint}>Mild cell zone: 5.5–8.0 | Denatures &lt; 3.5 or &gt; 9.5</p>
            </div>
          </div>

          <div className={styles.presetStrip} role="group" aria-label="Condition presets">
            <span className={styles.controlLabel}>Presets:</span>
            <button
              type="button"
              className={`${styles.presetBtn} ${tempK === 310 && Math.abs(ph - 7.0) < 0.05 ? styles.presetBtnActive : ''}`}
              onClick={() => applyPreset(310, 7.0)}
            >
              Physiological (310 K, pH 7.0)
            </button>
            <button
              type="button"
              className={`${styles.presetBtn} ${tempK >= 355 ? styles.presetBtnActive : ''}`}
              onClick={() => applyPreset(355, 7.0)}
            >
              Boil (355 K)
            </button>
            <button
              type="button"
              className={`${styles.presetBtn} ${ph <= 2.2 ? styles.presetBtnActive : ''}`}
              onClick={() => applyPreset(310, 2.0)}
            >
              Strong acid (pH 2.0)
            </button>
            <button
              type="button"
              className={`${styles.presetBtn} ${ph >= 10.0 ? styles.presetBtnActive : ''}`}
              onClick={() => applyPreset(310, 10.2)}
            >
              Strong alkali (pH 10.2)
            </button>
          </div>
        </div>
      </SimulationControls>

      {/* Two-panel SVG stage */}
      <div className={styles.stageGrid}>
        <div className={styles.card}>
          <h4 className={styles.cardTitle}>Active-Site Fit &amp; Globular Fold</h4>
          <ActiveSiteWorkbenchSvg outcome={outcome} />
        </div>

        <div className={styles.card}>
          <h4 className={styles.cardTitle}>Activation Energy &amp; Pathway</h4>
          <ReactionEnergyProfileSvg outcome={outcome} />
        </div>
      </div>

      {/* Match badge, balanced equation & live explanation */}
      <div className={styles.statusBanner}>
        <div className={styles.bannerTop}>
          <span className={`${styles.badge} ${badgeToneClass}`} data-testid="lab-match-badge">
            {outcome.matchBadge}
          </span>
          <span className={styles.badge} data-testid="lab-fold-status">
            {outcome.displayFoldLabel}
          </span>
        </div>

        <p className={styles.equation} data-testid="lab-equation">
          {outcome.balancedEquation}
        </p>

        <p className={styles.explanation} aria-live="polite" data-testid="lab-explanation">
          {outcome.statusExplanation}
        </p>
      </div>

      {/* 4 Live Readout Tiles */}
      <div className={styles.metricsGrid}>
        <div className={styles.metricCard} data-testid="metric-ea">
          <span className={styles.metricLabel}>Activation energy (Ea)</span>
          <span className={styles.metricPrimary}>{outcome.eaCatalystText}</span>
          <span className={styles.metricSub}>Ref: {outcome.eaReferenceText}</span>
          <span className={styles.metricSub}>Shift: {outcome.eaLoweringText}</span>
        </div>

        <div className={styles.metricCard} data-testid="metric-fold">
          <span className={styles.metricLabel}>Native globular fold</span>
          <span className={styles.metricPrimary}>
            {outcome.displayFoldPercent !== null ? `${outcome.displayFoldPercent}%` : 'Non-protein (H⁺)'}
          </span>
          <div className={styles.meterTrack}>
            <div
              className={`${styles.meterFill} ${foldBarClass}`}
              style={{ width: `${outcome.displayFoldPercent ?? 100}%` }}
            />
          </div>
          <span className={styles.metricSub}>
            {outcome.catalystSpec.isProteinEnzyme
              ? outcome.fold.structureNote
              : 'Simple aqueous ion (no 2° or 3° protein fold to denature).'}
          </span>
        </div>

        <div className={styles.metricCard} data-testid="metric-thermo">
          <span className={styles.metricLabel}>Thermodynamics (ΔrG &amp; K)</span>
          <span className={styles.metricPrimary}>{outcome.deltaRGText}</span>
          <span className={styles.metricSub}>Boltzmann factor: {outcome.boltzmannFactorText}</span>
        </div>

        <div className={styles.metricCard} data-testid="metric-turnover">
          <span className={styles.metricLabel}>Catalytic turnover</span>
          <span className={styles.metricPrimary}>{outcome.relativeRatePct}% relative rate</span>
          <div className={styles.meterTrack}>
            <div className={styles.meterFill} style={{ width: `${outcome.relativeRatePct}%` }} />
          </div>
          <span className={styles.metricSub}>{outcome.turnoverSummary}</span>
        </div>
      </div>
    </div>
  )
}
