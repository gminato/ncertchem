'use client'

import { useMemo, useState } from 'react'
import { Button, Segmented, Slider } from '@/components/controls'
import { SimulationControls } from '@/components/simulation/Simulation'
import type { SimulationProps } from '@/components/simulation/registry'
import { NCERT_TABLE_10_2, type AminoAcidRecord } from '@/lib/chem/ncert-c12-unit10-data'
import {
  AMINO_ACID_FILTERS,
  buildTitrationCurve,
  clampPh,
  evaluateAminoAcidAtPh,
  filterAminoAcids,
  formatChargeSigned,
  formatChiralityLabel,
  formatClassLabel,
  getAminoAcidByCode,
  getPkaProfile,
  type AminoAcidFilterId,
  type IonisationSnapshot,
  type ReagentAction,
} from '@/lib/chem/c12-u10-s3-amino-acids'
import {
  AminoAcidStructureSvg,
  type StructureViewMode,
} from './amino-acid-structure-svg'
import styles from './amino-acid-zwitterion-lab.module.css'

const FONT = 'var(--font-sans)'
const MONO = 'var(--font-mono)'

const CURVE_W = 440
const CURVE_H = 280
const X0 = 64
const X1 = 414
const Y0 = 38
const Y1 = 226

function phToX(ph: number): number {
  return X0 + (ph / 14) * (X1 - X0)
}

function chargeToY(q: number): number {
  // q from +2 (Y0) down to -2 (Y1)
  return Y0 + ((2 - q) / 4) * (Y1 - Y0)
}

function TitrationCurveSvg({
  aa,
  snapshot,
}: {
  aa: AminoAcidRecord
  snapshot: IonisationSnapshot
}) {
  const points = useMemo(() => buildTitrationCurve(aa, 70), [aa])
  const profile = useMemo(() => getPkaProfile(aa), [aa])

  const pathD = useMemo(() => {
    return points
      .map((pt, idx) => {
        const cmd = idx === 0 ? 'M' : 'L'
        return `${cmd} ${phToX(pt.pH).toFixed(1)} ${chargeToY(pt.netCharge).toFixed(1)}`
      })
      .join(' ')
  }, [points])

  const xPh = phToX(snapshot.pH)
  const yQ = chargeToY(snapshot.continuousNetCharge)
  const xPi = phToX(snapshot.pI)
  const yZero = chargeToY(0)

  // Highlight neutral zwitterion band around pI
  const zLow =
    profile.sideChain.kind === 'acidic' && profile.sideChain.pKa !== null
      ? profile.pKaCooh
      : profile.sideChain.kind === 'basic' && profile.sideChain.pKa !== null
        ? Math.min(profile.pKaNh3, profile.sideChain.pKa)
        : profile.pKaCooh
  const zHigh =
    profile.sideChain.kind === 'acidic' && profile.sideChain.pKa !== null
      ? Math.min(profile.pKaNh3, profile.sideChain.pKa)
      : profile.sideChain.kind === 'basic' && profile.sideChain.pKa !== null
        ? Math.max(profile.pKaNh3, profile.sideChain.pKa)
        : profile.pKaNh3

  const bandX = phToX(zLow)
  const bandW = Math.max(12, phToX(zHigh) - bandX)

  const qFormatted =
    Math.abs(snapshot.continuousNetCharge) < 0.005
      ? '0.00'
      : snapshot.continuousNetCharge > 0
        ? `+${snapshot.continuousNetCharge.toFixed(2)}`
        : `−${Math.abs(snapshot.continuousNetCharge).toFixed(2)}`

  return (
    <svg
      viewBox={`0 0 ${CURVE_W} ${CURVE_H}`}
      role="img"
      aria-label={`pH titration curve for ${aa.name} showing net charge versus pH from 0 to 14 with isoelectric point pI ${snapshot.pI.toFixed(2)}`}
      className={styles.drawing}
      data-testid="amino-acid-titration-svg"
    >
      {/* Top title & pI readout */}
      <text x={18} y={22} fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Net charge vs pH
      </text>
      <text x={X1} y={22} textAnchor="end" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
        {`pI ≈ ${snapshot.pI.toFixed(2)}`}
      </text>

      {/* Zwitterion dominance band */}
      <rect
        x={bandX}
        y={Y0}
        width={bandW}
        height={Y1 - Y0}
        fill="var(--accent-soft)"
      />

      {/* Horizontal charge grid lines */}
      {[2, 1, 0, -1, -2].map((q) => {
        const y = chargeToY(q)
        const isZero = q === 0
        return (
          <g key={q}>
            <line
              x1={X0}
              y1={y}
              x2={X1}
              y2={y}
              stroke={isZero ? 'var(--accent)' : 'var(--kin-grid)'}
              strokeWidth={isZero ? 1.5 : 1.2}
              strokeDasharray={isZero ? '5 4' : undefined}
            />
            <text
              x={X0 - 10}
              y={y}
              textAnchor="end"
              dominantBaseline="central"
              fontSize={16}
              fontWeight={isZero ? 700 : 600}
              fontFamily={MONO}
              fill={isZero ? 'var(--accent)' : 'var(--fg-muted)'}
            >
              {formatChargeSigned(q)}
            </text>
          </g>
        )
      })}

      {/* Plot border axes */}
      <line x1={X0} y1={Y0} x2={X0} y2={Y1} stroke="var(--kin-axis)" strokeWidth={1.6} />
      <line x1={X0} y1={Y1} x2={X1} y2={Y1} stroke="var(--kin-axis)" strokeWidth={1.6} />

      {/* X-axis ticks */}
      {[0, 2, 4, 6, 8, 10, 12, 14].map((tick) => {
        const x = phToX(tick)
        return (
          <g key={tick}>
            <line x1={x} y1={Y1} x2={x} y2={Y1 + 5} stroke="var(--kin-axis)" strokeWidth={1.4} />
            <text x={x} y={Y1 + 21} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily={MONO} fill="var(--fg-muted)">
              {tick}
            </text>
          </g>
        )
      })}
      <text x={(X0 + X1) / 2} y={272} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
        Solution pH
      </text>

      {/* Isoelectric vertical guide */}
      <line x1={xPi} y1={Y0} x2={xPi} y2={Y1} stroke="var(--fwd)" strokeWidth={1.5} strokeDasharray="4 4" />
      <circle cx={xPi} cy={yZero} r={5} fill="var(--surface)" stroke="var(--fwd)" strokeWidth={2} />

      {/* Titration curve */}
      <path d={pathD} fill="none" stroke="var(--energy-curve)" strokeWidth={3} strokeLinecap="round" />

      {/* Fixed corner live state pill (mathematically clear of the curve for all 20 residues) */}
      <rect
        x={244}
        y={42}
        width={166}
        height={30}
        rx={8}
        fill="var(--surface)"
        stroke="var(--border)"
        strokeWidth={1.2}
      />
      <text x={327} y={62} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={MONO} fill="var(--fg)">
        {`pH ${snapshot.pH.toFixed(1)} | q ${qFormatted}`}
      </text>

      {/* Active marker */}
      <circle cx={xPh} cy={yQ} r={10} fill="var(--accent)" fillOpacity={0.2} />
      <circle cx={xPh} cy={yQ} r={6} fill="var(--accent)" stroke="var(--surface)" strokeWidth={2} />
    </svg>
  )
}

const PH_PRESETS: readonly { label: string; ph: number }[] = [
  { label: 'Acidic (pH 1.5)', ph: 1.5 },
  { label: 'Neutral / Zwitterion (pH 7.0)', ph: 7.0 },
  { label: 'Strong Base (pH 12.0)', ph: 12.0 },
]

export function AminoAcidZwitterionLab(_props: SimulationProps) {
  const [filterId, setFilterId] = useState<AminoAcidFilterId>('all')
  const [selectedCode, setSelectedCode] = useState<string>('Gly')
  const [ph, setPh] = useState<number>(7.0)
  const [lastReagent, setLastReagent] = useState<ReagentAction>('none')
  const [viewMode, setViewMode] = useState<StructureViewMode>('ionic')

  const filteredList = useMemo(() => filterAminoAcids(filterId), [filterId])

  // Ensure active residue stays visible in the active category filter
  const activeAminoAcid = useMemo(() => {
    const match = filteredList.find((a) => a.threeLetter === selectedCode)
    return match ?? filteredList[0] ?? NCERT_TABLE_10_2[0]
  }, [filteredList, selectedCode])

  const snapshot = useMemo(
    () => evaluateAminoAcidAtPh(activeAminoAcid, ph, lastReagent),
    [activeAminoAcid, ph, lastReagent]
  )

  const handleFilterChange = (nextFilter: AminoAcidFilterId) => {
    setFilterId(nextFilter)
    const nextItems = filterAminoAcids(nextFilter)
    if (!nextItems.some((a) => a.threeLetter === selectedCode) && nextItems.length > 0) {
      setSelectedCode(nextItems[0].threeLetter)
    }
  }

  const handlePhSlider = (nextPh: number) => {
    setPh(clampPh(nextPh))
    setLastReagent('none')
  }

  const handlePreset = (nextPh: number) => {
    setPh(clampPh(nextPh))
    setLastReagent(nextPh < 5 ? 'acid' : nextPh > 9 ? 'base' : 'none')
  }

  const handleAddHcl = () => {
    setPh((prev) => clampPh(prev - 2.5))
    setLastReagent('acid')
  }

  const handleAddNaoh = () => {
    setPh((prev) => clampPh(prev + 2.5))
    setLastReagent('base')
  }

  const handleReset = () => {
    setPh(7.0)
    setLastReagent('none')
  }

  const classDotClass = (cls: AminoAcidRecord['acidBaseClass']) => {
    if (cls === 'acidic') return styles.dotAcidic
    if (cls === 'basic') return styles.dotBasic
    return styles.dotNeutral
  }

  return (
    <div className={styles.root}>
      {/* Top Table 10.2 Category Filter & 20-Residue Selector */}
      <section className={styles.selectorCard} aria-label="NCERT Table 10.2 amino acid selector">
        <div className={styles.selectorTopRow}>
          <h4 className={styles.cardHeading}>NCERT Table 10.2 Amino Acids</h4>
          <div className={styles.filterRow} role="group" aria-label="Filter amino acids by class or dietary status">
            {AMINO_ACID_FILTERS.map((f) => {
              const active = f.id === filterId
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleFilterChange(f.id)}
                  className={`${styles.filterPill} ${active ? styles.filterPillActive : ''}`}
                >
                  {f.label}
                </button>
              )
            })}
          </div>
        </div>

        <div className={styles.residueGrid} role="group" aria-label="Select an amino acid">
          {filteredList.map((aa) => {
            const active = aa.threeLetter === activeAminoAcid.threeLetter
            const suffix = aa.essential ? '*' : ''
            return (
              <button
                key={aa.threeLetter}
                type="button"
                aria-pressed={active}
                aria-label={`${aa.name} (${aa.threeLetter}, ${aa.oneLetter})${aa.essential ? ', essential' : ''}`}
                onClick={() => setSelectedCode(aa.threeLetter)}
                className={`${styles.residueButton} ${active ? styles.residueButtonActive : ''}`}
              >
                <span>{`${aa.threeLetter}${suffix} (${aa.oneLetter})`}</span>
                <span className={`${styles.residueDot} ${classDotClass(aa.acidBaseClass)}`} aria-hidden="true" />
              </button>
            )
          })}
        </div>
      </section>

      {/* Main 2-column stage */}
      <div className={styles.mainGrid}>
        {/* Left: Structural Diagram + Group Charge Tiles */}
        <div className={styles.card}>
          <AminoAcidStructureSvg
            aa={activeAminoAcid}
            snapshot={snapshot}
            viewMode={viewMode}
            lastReagent={lastReagent}
            className={styles.drawing}
          />

          <div className={styles.groupChargeGrid}>
            <div className={styles.chargeTile}>
              <span className={styles.chargeTileLabel}>α-NH</span>
              <span className={styles.chargeTileVal}>{snapshot.alphaNhLabel}</span>
            </div>
            <div className={styles.chargeTile}>
              <span className={styles.chargeTileLabel}>α-COOH</span>
              <span className={styles.chargeTileVal}>{snapshot.alphaCoohLabel}</span>
            </div>
            <div className={styles.chargeTile}>
              <span className={styles.chargeTileLabel}>Side chain R</span>
              <span className={styles.chargeTileVal}>{snapshot.sideChainLabel}</span>
            </div>
            <div className={styles.chargeTile}>
              <span className={styles.chargeTileLabel}>Net charge</span>
              <span className={styles.chargeTileVal}>{formatChargeSigned(snapshot.dominantNetCharge)}</span>
            </div>
          </div>
        </div>

        {/* Right: Titration Curve + Identity & Equilibrium Readout */}
        <div className={styles.card}>
          <TitrationCurveSvg aa={activeAminoAcid} snapshot={snapshot} />

          <div className={styles.readoutBox} aria-live="polite">
            <div className={styles.readoutRow}>
              <span className={styles.readoutLabel}>Table 10.2 Identity</span>
              <span className={styles.readoutVal}>
                {`${activeAminoAcid.printedName} | ${activeAminoAcid.threeLetter} | ${activeAminoAcid.oneLetter}`}
              </span>
            </div>
            <div className={styles.readoutRow}>
              <span className={styles.readoutLabel}>Side chain R</span>
              <span className={styles.readoutVal}>{activeAminoAcid.sideChainR}</span>
            </div>
            <div className={styles.readoutRow}>
              <span className={styles.readoutLabel}>Class &amp; Diet</span>
              <span className={styles.readoutVal}>
                {`${formatClassLabel(activeAminoAcid.acidBaseClass)} | ${activeAminoAcid.essential ? 'Essential (*)' : 'Non-essential'}`}
              </span>
            </div>
            <div className={styles.readoutRow}>
              <span className={styles.readoutLabel}>Stereochemistry</span>
              <span className={styles.readoutVal}>{formatChiralityLabel(activeAminoAcid)}</span>
            </div>
            <div className={styles.readoutRow}>
              <span className={styles.readoutLabel}>Active species</span>
              <span className={styles.readoutVal}>{snapshot.speciesLabel}</span>
            </div>

            <p className={styles.equationBox}>{snapshot.amphotericEquation}</p>
            <p className={styles.noteText}>{snapshot.regimeNote}</p>
            <p className={styles.noteText}>
              Note: NCERT Table 10.2 defines structure and acid-base class; pH titration curves use standard representative biochemical pKa values.
            </p>
          </div>
        </div>
      </div>

      {/* Controls Row via Portal */}
      <SimulationControls>
        <div className={styles.controlsWrap}>
          <div className={styles.controlsRow}>
            <div className={styles.buttonRow}>
              <span className={styles.controlGroupLabel}>View</span>
              <Segmented
                label="Structure view mode"
                options={[
                  { value: 'ionic', label: 'Ionic & Zwitterion View' },
                  { value: 'fischer', label: 'Fischer L-Projection & Chirality' },
                ]}
                value={viewMode}
                onChange={setViewMode}
              />
            </div>

            <div className={styles.sliderWrap}>
              <Slider
                label="Solution pH"
                value={ph}
                min={0}
                max={14}
                step={0.1}
                format={(v) => `pH ${v.toFixed(1)}`}
                onChange={handlePhSlider}
              />
            </div>
          </div>

          <div className={styles.controlsRow}>
            <div className={styles.buttonRow} role="group" aria-label="Quick pH presets">
              <span className={styles.controlGroupLabel}>pH presets</span>
              {PH_PRESETS.map((preset) => {
                const active = Math.abs(ph - preset.ph) < 0.05
                return (
                  <button
                    key={preset.label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handlePreset(preset.ph)}
                    className={`${styles.presetButton} ${active ? styles.presetButtonActive : ''}`}
                  >
                    {preset.label}
                  </button>
                )
              })}
            </div>

            <div className={styles.buttonRow} role="group" aria-label="Amphoteric acid-base bench">
              <span className={styles.controlGroupLabel}>Reagent bench</span>
              <Button variant="secondary" onClick={handleAddHcl}>
                + Add HCl (H⁺)
              </Button>
              <Button variant="secondary" onClick={handleAddNaoh}>
                + Add NaOH (OH⁻)
              </Button>
              <Button variant="secondary" onClick={handleReset}>
                Reset to pH 7.0
              </Button>
            </div>
          </div>
        </div>
      </SimulationControls>
    </div>
  )
}
