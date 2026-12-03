'use client'

import { useRef, useState } from 'react'
import { Button, Segmented } from '@/components/controls'
import { SimulationControls } from '@/components/simulation/Simulation'
import type { SimulationProps } from '@/components/simulation/registry'
import { useIsActive } from '@/components/simulation/useIsActive'
import { PlotFrame, PlotPoint } from '@/components/vocab/kinetics'
import {
  HALOGEN_TONE,
  POLAR_BOND_SIZE,
  PolarBond,
  dipoleArrowUnits,
} from '@/components/vocab/organic6'
import {
  lerp,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
  useTween,
} from '@/components/animations/c12-unit6/motion'
import { formatDipole, type CarbonHalogenBond, type Halogen } from '@/lib/chem/ncert-c12-unit6-data'
import { SMath } from '@/lib/stable-math'
import { CX_HALOGENS, bondRow, bondSummary, largestDipoleRow } from '@/lib/chem/c-x-bond-model'
import styles from './c-x-bond-explorer.module.css'

const OPTIONS = CX_HALOGENS.map((h) => ({ value: h, label: h }))

const SPHERE_R: Record<Halogen, number> = { F: 12, Cl: 15, Br: 17, I: 20 }
const PB_CY = POLAR_BOND_SIZE.height / 2
const PB_LABEL_LEFT = 44

const PLOT_BOX = { x: 66, y: 14, width: 222, height: 180 } as const

interface ChartSpec {
  yTitle: string
  domain: { yMin: number; yMax: number }
  yTicks: number[]
  yFormat: (v: number) => string
  pick: (row: CarbonHalogenBond) => number
  label: (row: CarbonHalogenBond) => string
}

const CHARTS: readonly ChartSpec[] = [
  {
    yTitle: 'bond length / pm',
    domain: { yMin: 0, yMax: 250 },
    yTicks: [0, 50, 100, 150, 200, 250],
    yFormat: (v) => String(v),
    pick: (r) => r.lengthPm,
    label: (r) => `${r.lengthPm} pm`,
  },
  {
    yTitle: 'bond enthalpy / kJ mol⁻¹',
    domain: { yMin: 0, yMax: 550 },
    yTicks: [0, 100, 200, 300, 400, 500],
    yFormat: (v) => String(v),
    pick: (r) => r.enthalpyKjPerMol,
    label: (r) => `${r.enthalpyKjPerMol}`,
  },
  {
    yTitle: 'dipole moment / D',
    domain: { yMin: 0, yMax: 2.5 },
    yTicks: [0, 0.5, 1, 1.5, 2, 2.5],
    yFormat: (v) => v.toFixed(1),
    pick: (r) => r.dipoleDebye,
    label: (r) => formatDipole(r.dipoleDebye),
  },
]

function TrendChart({
  spec,
  selected,
  tweenIdx,
  tweenRow,
  pulseWave,
  reducedMotion,
  onSelect,
}: {
  spec: ChartSpec
  selected: Halogen
  tweenIdx: number
  tweenRow: CarbonHalogenBond
  pulseWave: number
  reducedMotion: boolean
  onSelect: (h: Halogen) => void
}) {
  const selectedIndex = CX_HALOGENS.indexOf(selected)
  const px = (xVal: number) => PLOT_BOX.x + ((xVal + 0.6) / 4.2) * PLOT_BOX.width
  const py = (yVal: number) =>
    PLOT_BOX.y + (1 - (yVal - spec.domain.yMin) / (spec.domain.yMax - spec.domain.yMin)) * PLOT_BOX.height
  const hx = px(tweenIdx)
  const hy = py(spec.pick(tweenRow))
  const colW = PLOT_BOX.width / CX_HALOGENS.length

  return (
    <svg
      className={styles.chart}
      viewBox="0 0 300 250"
      role="img"
      aria-label={`${spec.yTitle} for CH₃–F, CH₃–Cl, CH₃–Br and CH₃–I, with ${selected} highlighted. Click a halogen column to select it.`}
    >
      <PlotFrame
        x={PLOT_BOX.x}
        y={PLOT_BOX.y}
        width={PLOT_BOX.width}
        height={PLOT_BOX.height}
        domain={{ xMin: -0.6, xMax: 3.6, yMin: spec.domain.yMin, yMax: spec.domain.yMax }}
        xTicks={[0, 1, 2, 3]}
        xTickFormat={(v) => CX_HALOGENS[v] ?? ''}
        yTicks={spec.yTicks}
        yTickFormat={spec.yFormat}
        xTitle="halogen"
        yTitle={spec.yTitle}
      >
        <circle
          cx={hx}
          cy={hy}
          r={10 + (reducedMotion ? 0 : 1.5 * pulseWave)}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={2}
          opacity={0.75}
        />
        {CX_HALOGENS.map((h, i) => {
          const row = bondRow(h)
          const isSelected = i === selectedIndex
          return (
            <PlotPoint
              key={h}
              at={{ x: i, y: spec.pick(row) }}
              tone={isSelected ? 'accent' : 'neutral'}
              label={isSelected ? spec.label(row) : undefined}
              side="above"
            />
          )
        })}
      </PlotFrame>
      {CX_HALOGENS.map((h, i) => (
        <g
          key={`hit-${h}`}
          role="button"
          tabIndex={0}
          aria-label={`Select ${bondRow(h).unicode}`}
          style={{ cursor: 'pointer' }}
          onClick={() => onSelect(h)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              onSelect(h)
            }
          }}
        >
          <rect
            x={PLOT_BOX.x + i * colW}
            y={PLOT_BOX.y}
            width={colW}
            height={PLOT_BOX.height}
            fill="transparent"
          />
        </g>
      ))}
    </svg>
  )
}

export function CXBondExplorer({ reducedMotion }: SimulationProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)

  const [halogen, setHalogen] = useState<Halogen>('Cl')
  const [pulseTick, setPulseTick] = useState(0)

  const row = bondRow(halogen)
  const largest = largestDipoleRow()
  const idx = CX_HALOGENS.indexOf(halogen)

  const tween = useTween(
    {
      lengthPm: row.lengthPm,
      enthalpyKjPerMol: row.enthalpyKjPerMol,
      dipoleDebye: row.dipoleDebye,
      idx,
    },
    reducedMotion,
    0.75,
    'power2.inOut',
  )

  const pulseProgress = useProgressPlay(`${halogen}-${pulseTick}`, reducedMotion, 0.85)
  const cloudPhase = useAmbientCycle(isActive, reducedMotion, 2.8, 0.35)
  const pulseWave = reducedMotion ? 0 : SMath.sin(cloudPhase * Math.PI * 2)

  const drawnLengthPm = Math.round(tween.lengthPm)
  const r = SPHERE_R[halogen]
  const carbonX = POLAR_BOND_SIZE.width / 2 - (drawnLengthPm + r - PB_LABEL_LEFT) / 2
  const halogenX = carbonX + drawnLengthPm
  const tail = carbonX + 10
  const arrowEnd = tail + dipoleArrowUnits(tween.dipoleDebye)
  const dipoleY = PB_CY + 42

  const drift = reducedMotion ? 0 : SMath.sin(cloudPhase * Math.PI * 2) * 3.5
  const pulseBoost = reducedMotion ? 0 : Math.max(0, SMath.sin(pulseProgress * Math.PI)) * 0.14
  const pulseDotX = lerp(tail, arrowEnd, smooth01(pulseProgress))

  const selectHalogen = (next: Halogen) => {
    setHalogen(next)
    setPulseTick((t) => t + 1)
  }

  const cycleHalogen = () => {
    const next = CX_HALOGENS[(idx + 1) % CX_HALOGENS.length]
    selectHalogen(next)
  }

  const tweenRow: CarbonHalogenBond = {
    ...row,
    lengthPm: tween.lengthPm,
    enthalpyKjPerMol: tween.enthalpyKjPerMol,
    dipoleDebye: tween.dipoleDebye,
  }

  return (
    <div ref={rootRef} className={styles.sim}>
      <SimulationControls>
        <div className={styles.controlsRow}>
          <Segmented label="Halogen X in CH₃–X" options={OPTIONS} value={halogen} onChange={selectHalogen} />
          <div className={styles.actionRow}>
            <Button variant="secondary" onClick={() => setPulseTick((t) => t + 1)} className={styles.actionButton}>
              Pulse dipole
            </Button>
            <Button variant="secondary" onClick={cycleHalogen} className={styles.actionButton}>
              Cycle F → I
            </Button>
          </div>
        </div>
      </SimulationControls>

      <div className={styles.stage}>
        <svg
          className={styles.scene}
          viewBox="95 40 370 150"
          role="img"
          aria-label={`CH₃–${halogen} drawn to scale with its bond length in pm, δ+ and δ− and a dipole arrow`}
        >
          {/* Subtle δ+/δ− electron cloud drift behind the C–X bond */}
          <ellipse
            cx={(carbonX + halogenX) / 2 + 6 + drift * 0.6}
            cy={PB_CY}
            rx={drawnLengthPm / 2 + 10}
            ry={20}
            fill="var(--bond)"
            opacity={0.07}
          />
          <ellipse
            cx={halogenX - 5 + drift}
            cy={PB_CY}
            rx={r + 11 + drift * 0.5}
            ry={r + 6 + drift * 0.4}
            fill={HALOGEN_TONE[halogen]}
            opacity={0.18 + pulseBoost + (reducedMotion ? 0 : 0.04 * pulseWave)}
          />

          <PolarBond halogen={halogen} lengthPm={drawnLengthPm} unitsPerPm={1} ruler dipole={false} />

          {/* Smoothly stretched crossed-tail dipole arrow matching PolarBond geometry */}
          <g stroke="var(--dipole)" strokeWidth={2.4} strokeLinecap="round" fill="var(--dipole)">
            <line x1={tail} y1={dipoleY} x2={arrowEnd - 8} y2={dipoleY} />
            <path d={`M${arrowEnd} ${dipoleY} L${arrowEnd - 10} ${dipoleY - 6} L${arrowEnd - 10} ${dipoleY + 6} Z`} stroke="none" />
            <line x1={tail - 5} y1={dipoleY} x2={tail + 5} y2={dipoleY} strokeWidth={1.6} />
            <line x1={tail} y1={dipoleY - 5} x2={tail} y2={dipoleY + 5} strokeWidth={1.6} />
          </g>

          {!reducedMotion && pulseProgress < 0.98 && (
            <g>
              <circle cx={pulseDotX} cy={dipoleY} r={6} fill="var(--dipole)" opacity={0.28} />
              <circle cx={pulseDotX} cy={dipoleY} r={3} fill="var(--dipole)" opacity={0.95} />
            </g>
          )}
        </svg>
      </div>

      <div className={styles.readout}>
        <div className={styles.stat}>
          <span className={styles.statLabel}>C–X bond length</span>
          <span className={styles.statValue}>{row.lengthPm} pm</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Bond enthalpy</span>
          <span className={styles.statValue}>{row.enthalpyKjPerMol} kJ mol⁻¹</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Dipole moment</span>
          <span className={styles.statValue}>{formatDipole(row.dipoleDebye)}</span>
        </div>
      </div>

      <div className={styles.charts}>
        {CHARTS.map((spec) => (
          <TrendChart
            key={spec.yTitle}
            spec={spec}
            selected={halogen}
            tweenIdx={tween.idx}
            tweenRow={tweenRow}
            pulseWave={pulseWave}
            reducedMotion={reducedMotion}
            onSelect={selectHalogen}
          />
        ))}
      </div>

      <p className={styles.note}>
        The largest dipole in Table 6.2 belongs to {largest.unicode}. Bond polarity and bond length both feed into the dipole, so the values do not climb steadily down the group. Click any chart column to switch halogen.
      </p>

      <p className={styles.srOnly} aria-live="polite">
        {bondSummary(halogen)}
      </p>
    </div>
  )
}
