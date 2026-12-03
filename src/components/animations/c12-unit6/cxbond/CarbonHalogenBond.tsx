'use client'

import { useRef, useState } from 'react'
import { HALOGEN_TONE } from '@/components/vocab/organic6/tones'
import { PolarBond, POLAR_BOND_SIZE } from '@/components/vocab/organic6'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  clamp01,
  quadPoint,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
  useTween,
} from '@/components/animations/c12-unit6/scrolly-motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'
import { formatDipole, type Halogen } from '@/lib/chem/ncert-c12-unit6-data'
import { SMath } from '@/lib/stable-math'
import { bondRow, enthalpyDifferenceFI, getCxBondStepState, HALOGEN_ORDER, type CxBondStepState } from './cxbond-steps'

/** Drawing box: about the 570 px panel, so 16-unit labels render at ≥ 15 px. */
const W = 580
const H = 600
/** 130 units per row: room for each row's pm ruler and halogen label above the next row. */
const ROW_Y: Record<Halogen, number> = { F: 90, Cl: 220, Br: 350, I: 480 }
/** Every row's carbon sits on this x, so the four bonds share one carbon. */
const CARBON_X = 150
/** Drawn units per picometre (bond lengths stay to scale across the four rows). */
const UNITS_PER_PM = 0.7
const SPHERE_R: Record<Halogen, number> = { F: 12, Cl: 15, Br: 17, I: 20 }
const BAR_X = 380
const UNITS_PER_KJ = 0.38
const UNITS_PER_DEBYE = 95
/** Step 1 zooms the single Cl row so it fills the panel: the row's centre maps to (290, 300). */
const ZOOM_SCALE = 1.7
const ZOOM_CENTRE = { x: 290, y: 300 }
const ZOOM_ROW_CENTRE = { x: CARBON_X + (bondRow('Cl').lengthPm * UNITS_PER_PM) / 2, y: ROW_Y.Cl }

/** PolarBond's own row centre-line and label inset (its layout is private, so these mirror it). */
const PB_CENTRE_Y = POLAR_BOND_SIZE.height / 2
const PB_LABEL_LEFT = 44

/** Carbon x inside a PolarBond row, as PolarBond lays it out (it centres the bond in its box). */
function polarCarbonX(len: number, r: number): number {
  return POLAR_BOND_SIZE.width / 2 - (len + r - PB_LABEL_LEFT) / 2
}

const MUTED = 'var(--fg-muted)'
const FONT = 'var(--font-sans)'

function CloudBehindBond({ phase, reducedMotion }: { phase: number; reducedMotion: boolean }) {
  const len = bondRow('Cl').lengthPm * UNITS_PER_PM
  const X = CARBON_X + len
  const drift = reducedMotion ? 0 : SMath.sin(phase * Math.PI * 2) * 3.5
  const pulse = reducedMotion ? 0 : SMath.sin(phase * Math.PI * 2) * 0.06
  return (
    <g>
      <ellipse cx={(CARBON_X + X) / 2 + drift * 0.5} cy={ROW_Y.Cl} rx={len / 2 + 14} ry={30} fill="var(--bond)" opacity={0.1} />
      <ellipse cx={X - 14 + drift} cy={ROW_Y.Cl} rx={34 + drift * 0.6} ry={22 + drift * 0.4} fill={HALOGEN_TONE.Cl} opacity={0.28 + pulse} />
    </g>
  )
}

/** One CH₃–X row, drawn by the same PolarBond component as the Simulation, placed so its carbon sits on CARBON_X. */
function BondRow({
  h,
  showLength,
  isFocused,
  isDim,
  rowOpacity,
  interactive,
  pulseWave,
  reducedMotion,
  onSelect,
}: {
  h: Halogen
  showLength: boolean
  isFocused: boolean
  isDim: boolean
  rowOpacity: number
  interactive: boolean
  pulseWave: number
  reducedMotion: boolean
  onSelect: (h: Halogen) => void
}) {
  const row = bondRow(h)
  const y = ROW_Y[h]
  const len = row.lengthPm * UNITS_PER_PM
  const opacity = (isDim ? 0.35 : 1) * rowOpacity
  const pbX = CARBON_X - polarCarbonX(len, SPHERE_R[h])

  return (
    <g
      opacity={opacity}
      className={interactive ? motionStyles.clickable : undefined}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-pressed={interactive ? isFocused : undefined}
      aria-label={interactive ? `Focus ${row.unicode}` : undefined}
      onClick={interactive ? () => onSelect(h) : undefined}
      onKeyDown={
        interactive
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onSelect(h)
              }
            }
          : undefined
      }
    >
      {interactive && <rect x={44} y={y - 44} width={290} height={88} rx={12} fill="transparent" />}
      {isFocused && (
        <circle
          cx={CARBON_X - 12}
          cy={y - 8}
          r={44 + (reducedMotion ? 0 : pulseWave * 2.5)}
          fill="none"
          stroke="var(--delta-plus)"
          strokeWidth={2}
          strokeDasharray="5 5"
        />
      )}
      <PolarBond halogen={h} lengthPm={row.lengthPm} unitsPerPm={UNITS_PER_PM} ruler={showLength} x={pbX} y={y - PB_CENTRE_Y} />
    </g>
  )
}

/** Bars (enthalpy) or arrows (dipole) in the right-hand column, one per row. */
function Readout({
  h,
  kind,
  progress,
  isDim,
  reducedMotion,
  onSelect,
}: {
  h: Halogen
  kind: 'enthalpy' | 'dipole'
  progress: number
  isDim: boolean
  reducedMotion: boolean
  onSelect: (h: Halogen) => void
}) {
  const row = bondRow(h)
  const y = ROW_Y[h]
  const tone = HALOGEN_TONE[h]
  const idx = HALOGEN_ORDER.indexOf(h)
  const p = reducedMotion ? 1 : smooth01(segmentProgress(progress, idx * 0.08, 0.62 + idx * 0.08))
  const opacity = isDim ? 0.45 : 1

  if (kind === 'enthalpy') {
    const w = row.enthalpyKjPerMol * UNITS_PER_KJ * p
    return (
      <g opacity={opacity} className={motionStyles.clickable} onClick={() => onSelect(h)}>
        <rect x={BAR_X} y={y - 11} width={Math.max(0, w)} height={22} rx={4} fill={tone} opacity={0.85} />
        <text x={BAR_X} y={y - 18} fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--fg)" opacity={Math.min(1, p * 2)}>
          {row.enthalpyKjPerMol}
        </text>
      </g>
    )
  }
  const fullLen = row.dipoleDebye * UNITS_PER_DEBYE
  const curLen = fullLen * p
  const x2 = BAR_X + curLen
  return (
    <g opacity={opacity} className={motionStyles.clickable} onClick={() => onSelect(h)}>
      {curLen >= 13 && (
        <>
          <line x1={BAR_X} y1={y} x2={x2 - 10} y2={y} stroke="var(--dipole)" strokeWidth={4} strokeLinecap="round" />
          <polygon points={`${x2},${y} ${x2 - 13},${y - 7} ${x2 - 13},${y + 7}`} fill="var(--dipole)" />
        </>
      )}
      <text x={BAR_X} y={y - 18} fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--fg)" opacity={Math.min(1, p * 2)}>
        {formatDipole(row.dipoleDebye)}
      </text>
    </g>
  )
}

function LengthScale() {
  const x1 = CARBON_X
  const x2 = CARBON_X + 100 * UNITS_PER_PM
  const y = 556
  return (
    <g stroke={MUTED} strokeWidth={1.4} fill="none">
      <line x1={x1} y1={y} x2={x2} y2={y} />
      <line x1={x1} y1={y - 5} x2={x1} y2={y + 5} />
      <line x1={x2} y1={y - 5} x2={x2} y2={y + 5} />
      <text x={x2 + 8} y={y} dominantBaseline="central" fontSize={16} fontFamily={FONT} fill={MUTED} stroke="none">
        100 pm
      </text>
    </g>
  )
}

/** Dashed arrow + animated lone-pair electron flow from a nucleophile to just below-right of the δ+ carbon. */
function Approach({ flowPhase, reducedMotion }: { flowPhase: number; reducedMotion: boolean }) {
  const tail = { x: CARBON_X - 14, y: ROW_Y.I + 57 }
  const ctrl = { x: CARBON_X + 18, y: ROW_Y.I + 46 }
  const head = { x: CARBON_X + 6, y: ROW_Y.I + 20 }
  const dx = head.x - ctrl.x
  const dy = head.y - ctrl.y
  const n = Math.hypot(dx, dy) || 1
  const ux = dx / n
  const uy = dy / n
  const BARB_LEN = 14
  const BARB_HALF = 7.5
  const barb = (sx: number, sy: number) =>
    `${sx},${sy} ${sx - ux * BARB_LEN - uy * BARB_HALF},${sy - uy * BARB_LEN + ux * BARB_HALF} ${sx - ux * BARB_LEN + uy * BARB_HALF},${sy - uy * BARB_LEN - ux * BARB_HALF}`

  const packet = quadPoint(tail, ctrl, { x: head.x - ux * 10, y: head.y - uy * 10 }, flowPhase)
  const pathEnd = { x: head.x - ux * 11, y: head.y - uy * 11 }
  const curveD = `M${tail.x} ${tail.y} Q${ctrl.x} ${ctrl.y} ${pathEnd.x.toFixed(1)} ${pathEnd.y.toFixed(1)}`

  return (
    <g>
      <text x={CARBON_X - 36} y={ROW_Y.I + 65} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={600} fontFamily={FONT} fill="var(--lone-pair)">
        Nu⁻
      </text>
      <circle cx={CARBON_X - 42} cy={ROW_Y.I + 45} r={2.8} fill="var(--lone-pair)" />
      <circle cx={CARBON_X - 30} cy={ROW_Y.I + 45} r={2.8} fill="var(--lone-pair)" />
      <path
        d={curveD}
        fill="none"
        stroke="var(--lone-pair)"
        strokeWidth={2.8}
        strokeDasharray="6 6"
        className={reducedMotion ? undefined : motionStyles.flowDash}
      />
      <polygon points={barb(head.x, head.y)} fill="var(--lone-pair)" />
      {!reducedMotion && (
        <g opacity={SMath.sin(flowPhase * Math.PI) * 0.9 + 0.1}>
          <circle cx={packet.x} cy={packet.y} r={6} fill="var(--lone-pair)" opacity={0.25} />
          <circle cx={packet.x - 2.6} cy={packet.y} r={2.3} fill="var(--lone-pair)" />
          <circle cx={packet.x + 2.6} cy={packet.y} r={2.3} fill="var(--lone-pair)" />
        </g>
      )}
    </g>
  )
}

export interface CarbonHalogenBondProps {
  /** 0-based Step index from Scrolly. */
  step: number
  /** Jumps directly to the settled final state when reduced motion is preferred. */
  reducedMotion: boolean
}

/** Scrolly visual for Section 6.3: CH₃–X bonds to scale, with the enthalpy and dipole columns. */
export function CarbonHalogenBond({ step, reducedMotion }: CarbonHalogenBondProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const [replayTick, setReplayTick] = useState(0)
  const [selection, setSelection] = useState<{ step: number; halogen: Halogen | null }>({
    step,
    halogen: null,
  })

  const state = getCxBondStepState(step)
  const rows = state.rows
  const zoomed = state.zoom
  const readout = state.readout
  const label = describe(state)

  const activeOverride = selection.step === step ? selection.halogen : null
  const effectiveFocus = activeOverride ?? state.focus
  const effectiveDim = activeOverride ? rows.filter((h) => h !== activeOverride) : state.dim

  const cam = useTween(
    {
      scale: zoomed ? ZOOM_SCALE : 1,
      tx: zoomed ? ZOOM_CENTRE.x - ZOOM_SCALE * ZOOM_ROW_CENTRE.x : 0,
      ty: zoomed ? ZOOM_CENTRE.y - ZOOM_SCALE * ZOOM_ROW_CENTRE.y : 0,
    },
    reducedMotion,
    0.8,
    'power2.inOut',
  )

  const readoutProgress = useProgressPlay(`${step}-${readout}-${replayTick}`, reducedMotion, 0.95)
  const ambientPhase = useAmbientCycle(isActive, reducedMotion, 2.5, 0.35)
  const pulseWave = reducedMotion ? 0 : SMath.sin(ambientPhase * Math.PI * 2)

  const handleSelectHalogen = (h: Halogen) => {
    if (rows.length <= 1) return
    setSelection((prev) => ({
      step,
      halogen: prev.step === step && prev.halogen === h ? null : h,
    }))
  }

  const focusedInfo = effectiveFocus ? bondRow(effectiveFocus) : null
  const hintText = focusedInfo
    ? `${focusedInfo.unicode}: ${focusedInfo.lengthPm} pm · ${focusedInfo.enthalpyKjPerMol} kJ mol⁻¹ · ${formatDipole(focusedInfo.dipoleDebye)}`
    : rows.length > 1
      ? 'Click any CH₃–X row to highlight its Table 6.2 values.'
      : 'Polarised C–Cl bond: the electron cloud shifts toward chlorine.'

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className={motionStyles.scrollySvg}>
        <g transform={`translate(${cam.tx.toFixed(2)} ${cam.ty.toFixed(2)}) scale(${cam.scale.toFixed(4)})`}>
          {state.cloud && <CloudBehindBond phase={ambientPhase} reducedMotion={reducedMotion} />}
          {rows.map((h) => {
            const rowOpacity = h === 'Cl' ? 1 : clamp01((1.35 - cam.scale) / 0.35)
            return (
              <BondRow
                key={h}
                h={h}
                showLength={state.showLength}
                isFocused={effectiveFocus === h}
                isDim={effectiveDim.includes(h)}
                rowOpacity={rowOpacity}
                interactive={rows.length > 1 && cam.scale < 1.05}
                pulseWave={pulseWave}
                reducedMotion={reducedMotion}
                onSelect={handleSelectHalogen}
              />
            )
          })}
        </g>

        {readout !== 'none' && (
          <g>
            <text x={BAR_X} y={40} fontSize={16} fontFamily={FONT} fill={MUTED}>
              {readout === 'enthalpy' ? 'bond enthalpy / kJ mol⁻¹' : 'dipole moment / D'}
            </text>
            {rows.map((h) => (
              <Readout
                key={h}
                h={h}
                kind={readout}
                progress={readoutProgress}
                isDim={effectiveDim.includes(h)}
                reducedMotion={reducedMotion}
                onSelect={handleSelectHalogen}
              />
            ))}
          </g>
        )}

        {readout === 'enthalpy' && (
          <text
            x={24}
            y={580}
            fontSize={16}
            fontWeight={600}
            fontFamily={FONT}
            fill="var(--accent)"
            opacity={reducedMotion ? 1 : smooth01(segmentProgress(readoutProgress, 0.45, 0.95))}
          >
            Difference, C–F minus C–I: {enthalpyDifferenceFI()} kJ mol⁻¹
          </text>
        )}
        {readout === 'dipole' && (
          <g fontSize={16} fontFamily={FONT} fill={MUTED} opacity={reducedMotion ? 1 : smooth01(segmentProgress(readoutProgress, 0.45, 0.95))}>
            <text x={24} y={548}>Not a steady trend: CH₃–Cl is largest, CH₃–I smallest.</text>
            <text x={24} y={572}>CH₃–F: most electronegative, not the largest.</text>
          </g>
        )}

        {state.showLength && <LengthScale />}
        {state.approach && <Approach flowPhase={ambientPhase} reducedMotion={reducedMotion} />}
      </svg>

      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>{hintText}</p>
        <div className={motionStyles.scrollyBtnGroup}>
          {rows.length > 1 &&
            rows.map((h) => (
              <button
                key={h}
                type="button"
                className={motionStyles.scrollyBtn}
                aria-pressed={effectiveFocus === h}
                onClick={() => handleSelectHalogen(h)}
              >
                {h}
              </button>
            ))}
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            onClick={() => setReplayTick((t) => t + 1)}
          >
            Replay
          </button>
        </div>
      </div>
    </div>
  )
}

function describe(state: CxBondStepState): string {
  if (state.cloud) return 'CH₃–Cl: the C–Cl electron pair is pulled toward chlorine.'
  if (state.approach) return 'CH₃–I: a lone-pair nucleophile approaches the δ⁺ carbon.'
  if (state.readout === 'enthalpy') return 'Bond enthalpy bars for CH₃–F, CH₃–Cl, CH₃–Br and CH₃–I: they shrink down the group.'
  if (state.readout === 'dipole') return 'Dipole moments of CH₃–F, CH₃–Cl, CH₃–Br and CH₃–I: CH₃–Cl is the largest.'
  return `CH₃–X bonds drawn to scale, F to I: the bond lengthens from ${bondRow('F').lengthPm} pm to ${bondRow('I').lengthPm} pm.`
}
