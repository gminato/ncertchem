'use client'

import { useState } from 'react'
import { Button, Segmented, Slider, Toggle } from '@/components/controls'
import { SimulationControls } from '@/components/simulation/Simulation'
import type { SimulationProps } from '@/components/simulation/registry'
import {
  PROTEIN_PRESETS,
  evaluateProteinLab,
  type ProteinLabState,
  type ProteinPresetId,
} from '@/lib/chem/c12-u10-s4-proteins'
import { SMath } from '@/lib/stable-math'
import styles from './protein-folding-denaturation-lab.module.css'

const FONT = 'var(--font-sans)'
const MONO = 'var(--font-mono)'

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

/** Smoothly interpolates between a compact folded globular ribbon and an unfolded serpentine strand. */
function GlobularConformation({ state }: { state: ProteinLabState }) {
  const u = state.unfoldFraction
  const showClot = u >= 0.72
  const isMilk = state.preset.id === 'milk-casein'

  // Control points interpolating from a rich compact globular coil (u = 0) to extended unfolded coil (u = 1)
  const p0x = lerp(146, 114, u)
  const p0y = lerp(182, 146, u)
  const c1x = lerp(140, 148, u)
  const c1y = lerp(98, 86, u)
  const c2x = lerp(240, 196, u)
  const c2y = lerp(88, 224, u)
  const m1x = lerp(258, 236, u)
  const m1y = lerp(154, 148, u)

  const c3x = lerp(276, 276, u)
  const c3y = lerp(206, 86, u)
  const c4x = lerp(322, 326, u)
  const c4y = lerp(92, 232, u)
  const m2x = lerp(374, 366, u)
  const m2y = lerp(136, 134, u)

  const c5x = lerp(420, 396, u)
  const c5y = lerp(176, 196, u)
  const c6x = lerp(396, 412, u)
  const c6y = lerp(256, 212, u)
  const m3x = lerp(322, 424, u)
  const m3y = lerp(252, 176, u)

  const c7x = lerp(246, 424, u)
  const c7y = lerp(248, 176, u)
  const c8x = lerp(188, 424, u)
  const c8y = lerp(254, 176, u)
  const m4x = lerp(152, 424, u)
  const m4y = lerp(218, 176, u)

  const mainPath = [
    `M ${p0x.toFixed(1)} ${p0y.toFixed(1)}`,
    `C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${m1x.toFixed(1)} ${m1y.toFixed(1)}`,
    `C ${c3x.toFixed(1)} ${c3y.toFixed(1)}, ${c4x.toFixed(1)} ${c4y.toFixed(1)}, ${m2x.toFixed(1)} ${m2y.toFixed(1)}`,
    `C ${c5x.toFixed(1)} ${c5y.toFixed(1)}, ${c6x.toFixed(1)} ${c6y.toFixed(1)}, ${m3x.toFixed(1)} ${m3y.toFixed(1)}`,
    `C ${c7x.toFixed(1)} ${c7y.toFixed(1)}, ${c8x.toFixed(1)} ${c8y.toFixed(1)}, ${m4x.toFixed(1)} ${m4y.toFixed(1)}`,
  ].join(' ')

  const pocketOpacity = Math.max(0, 1 - u * 1.4)
  const hBondBroken = u >= 0.45

  return (
    <g>
      {/* Coagulated / curdled aggregate backdrop at high unfolding */}
      {showClot && (
        <g opacity={Math.min(1, (u - 0.65) * 3)}>
          <ellipse
            cx={274}
            cy={182}
            rx={154}
            ry={76}
            fill="var(--precipitate)"
            fillOpacity={0.42}
            stroke="var(--caution)"
            strokeWidth={1.8}
            strokeDasharray="6 4"
          />
          <path
            d="M 134 218 C 178 176, 238 248, 294 196 C 344 156, 382 238, 414 210"
            fill="none"
            stroke="var(--ox)"
            strokeWidth={6}
            strokeLinecap="round"
            strokeOpacity={0.75}
          />
        </g>
      )}

      {/* Main polypeptide ribbon */}
      <path
        d={mainPath}
        fill="none"
        stroke={u >= 0.75 ? 'var(--proton)' : 'var(--accent)'}
        strokeWidth={8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Intramolecular H-bonds (intact vs snapping) */}
      {!hBondBroken ? (
        <g>
          <line x1={222} y1={146} x2={296} y2={146} stroke="var(--fwd)" strokeWidth={2.8} strokeDasharray="5 4" />
          <line x1={232} y1={212} x2={316} y2={212} stroke="var(--fwd)" strokeWidth={2.8} strokeDasharray="5 4" />
          <rect x={232} y={166} width={76} height={26} rx={13} fill="var(--surface)" stroke="var(--fwd)" strokeWidth={1.3} />
          <text x={270} y={179} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={FONT} fill="var(--fwd)">
            H-bonds
          </text>
        </g>
      ) : (
        <g>
          <line x1={188} y1={186} x2={224} y2={186} stroke="var(--proton)" strokeWidth={2.5} strokeDasharray="4 4" />
          <line x1={296} y1={186} x2={332} y2={186} stroke="var(--proton)" strokeWidth={2.5} strokeDasharray="4 4" />
          <circle cx={260} cy={186} r={14} fill="var(--surface)" stroke="var(--proton)" strokeWidth={1.8} />
          <text x={260} y={186} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--proton)">
            ×
          </text>
        </g>
      )}

      {/* Glowing active pocket in native state */}
      {pocketOpacity > 0.1 && (
        <g opacity={pocketOpacity}>
          <circle cx={344} cy={176} r={22} fill="var(--success-soft)" stroke="var(--success)" strokeWidth={2} />
          <text x={344} y={176} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={FONT} fill="var(--success)">
            Site
          </text>
        </g>
      )}

      {/* Chamber conformation footer */}
      <text x={270} y={284} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill={u >= 0.75 ? 'var(--proton)' : 'var(--fg)'}>
        {u < 0.2
          ? state.mutated
            ? 'Globular 3D fold (1° sequence altered)'
            : 'Compact globular 3D fold (active)'
          : u < 0.75
            ? 'H-bonds snapping; helices uncoiling'
            : isMilk
              ? 'Acid-curdled insoluble precipitate'
              : 'Coagulated insoluble white gel'}
      </text>
    </g>
  )
}

/** Four-subunit Haemoglobin tetramer (2 alpha + 2 beta with Haeme pockets, NCERT Fig. 10.4). */
function HaemoglobinConformation({ state }: { state: ProteinLabState }) {
  const q = state.quaternaryDissociation
  const u = state.unfoldFraction
  const dx = lerp(46, 78, q)
  const dy = lerp(34, 50, q)
  const cx = 274
  const cy = 170

  const subunits = [
    { x: cx - dx, y: cy - dy, label: 'α₁', color: 'var(--accent)', bg: 'var(--accent-soft)' },
    { x: cx + dx, y: cy - dy, label: 'β₁', color: 'var(--ox)', bg: 'var(--caution-soft)' },
    { x: cx - dx, y: cy + dy, label: 'β₂', color: 'var(--ox)', bg: 'var(--caution-soft)' },
    { x: cx + dx, y: cy + dy, label: 'α₂', color: 'var(--accent)', bg: 'var(--accent-soft)' },
  ] as const

  return (
    <g>
      {/* Quaternary interface cross-bridges when docked */}
      {q < 0.7 && (
        <g opacity={1 - q}>
          <line x1={cx} y1={cy - 54} x2={cx} y2={cy + 54} stroke="var(--fwd)" strokeWidth={2.4} strokeDasharray="4 4" />
          <line x1={cx - 72} y1={cy} x2={cx + 72} y2={cy} stroke="var(--fwd)" strokeWidth={2.4} strokeDasharray="4 4" />
        </g>
      )}

      {subunits.map((sub) => {
        const rx = lerp(24, 12, u)
        const coilAmp = lerp(16, 4, u)
        return (
          <g key={sub.label}>
            <rect
              x={sub.x - 42}
              y={sub.y - 28}
              width={84}
              height={56}
              rx={rx}
              fill={sub.bg}
              stroke={u >= 0.75 ? 'var(--proton)' : sub.color}
              strokeWidth={2.2}
            />
            <path
              d={`M ${sub.x - 28} ${sub.y - coilAmp * 0.5} C ${sub.x - 8} ${sub.y - coilAmp}, ${sub.x + 8} ${sub.y + coilAmp}, ${sub.x + 28} ${sub.y - coilAmp * 0.4}`}
              fill="none"
              stroke={u >= 0.75 ? 'var(--proton)' : sub.color}
              strokeWidth={3.5}
              strokeLinecap="round"
            />
            <text
              x={sub.x - 16}
              y={sub.y + 12}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={16}
              fontWeight={700}
              fontFamily={FONT}
              fill={sub.color}
            >
              {sub.label}
            </text>
            <rect
              x={sub.x + 4}
              y={sub.y + 2}
              width={32}
              height={20}
              rx={6}
              fill="var(--proton)"
              fillOpacity={0.22}
              stroke="var(--proton)"
              strokeWidth={1.4}
            />
            <text
              x={sub.x + 20}
              y={sub.y + 12}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={15.5}
              fontWeight={700}
              fontFamily={FONT}
              fill="var(--proton)"
            >
              Fe
            </text>
          </g>
        )
      })}

      <text x={270} y={284} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill={q >= 0.75 ? 'var(--proton)' : 'var(--fg)'}>
        {q < 0.25
          ? state.mutated
            ? '4° Tetramer (1° sequence altered)'
            : '4° Tetramer docked (2 α + 2 β)'
          : u < 0.75
            ? '4° Subunits dissociated (O₂ lost)'
            : 'Subunits separated & unfolded'}
      </text>
    </g>
  )
}

/** Parallel fibrous Keratin polypeptide strands held by H-bonds and covalent -S-S- bridges. */
function KeratinConformation({ state }: { state: ProteinLabState }) {
  const u = state.unfoldFraction
  const strandYs = [118, 170, 222]
  const waveAmp = lerp(6, 15, u)

  return (
    <g>
      {/* Parallel polypeptide cables */}
      {strandYs.map((yBase, idx) => {
        const path = [
          `M 124 ${(yBase + waveAmp * 0.4).toFixed(1)}`,
          `C 188 ${(yBase - waveAmp).toFixed(1)}, 238 ${(yBase + waveAmp).toFixed(1)}, 274 ${yBase.toFixed(1)}`,
          `C 314 ${(yBase - waveAmp).toFixed(1)}, 366 ${(yBase + waveAmp).toFixed(1)}, 424 ${(yBase - waveAmp * 0.3).toFixed(1)}`,
        ].join(' ')
        return (
          <path
            key={`k-strand-${idx}`}
            d={path}
            fill="none"
            stroke="var(--accent)"
            strokeWidth={7}
            strokeLinecap="round"
          />
        )
      })}

      {/* Interchain H-bonds (perturb at extreme T/pH) */}
      {[172, 376].map((x) => (
        <g key={`hb-${x}`}>
          <line
            x1={x}
            y1={124}
            x2={x}
            y2={216}
            stroke={u > 0.25 ? 'var(--proton)' : 'var(--fwd)'}
            strokeWidth={2.6}
            strokeDasharray={u > 0.25 ? '3 6' : '5 4'}
          />
        </g>
      ))}

      {/* Covalent Disulphide -S-S- cross-links (always intact!) */}
      {[238, 310].map((x, idx) => {
        const yTop = idx === 0 ? 118 : 170
        const yBot = idx === 0 ? 170 : 222
        return (
          <g key={`ss-${x}`}>
            <line x1={x} y1={yTop} x2={x} y2={yBot} stroke="var(--ox)" strokeWidth={4} />
            <rect x={x - 24} y={(yTop + yBot) / 2 - 13} width={48} height={26} rx={12} fill="var(--surface)" stroke="var(--ox)" strokeWidth={1.6} />
            <text
              x={x}
              y={(yTop + yBot) / 2}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={15.5}
              fontWeight={700}
              fontFamily={MONO}
              fill="var(--ox)"
            >
              S−S
            </text>
          </g>
        )
      })}

      <text x={270} y={284} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        {u > 0.2
          ? 'H-bonds perturbed; −S−S− links hold'
          : 'Fibrous cable (insoluble, −S−S−)'}
      </text>
    </g>
  )
}

function ProteinStageSvg({ state }: { state: ProteinLabState }) {
  const { temperatureK: T, ph, isDenatured, mutated, preset } = state

  // Thermometer mercury fill height (290..380 K mapped onto 30..150 px)
  const tempFrac = (T - 290) / 90
  const mercHeight = 28 + tempFrac * 124
  const mercTop = 228 - mercHeight
  const y310 = 228 - (28 + ((310 - 290) / 90) * 124)
  const y373 = 228 - (28 + ((373 - 290) / 90) * 124)

  // pH pointer y (pH 12 at top y=76, pH 2 at bottom y=240)
  const phPointerY = 76 + ((12 - ph) / 10) * 164

  const envTone =
    state.stressTrigger === 'heat' || T >= 340
      ? 'var(--heat)'
      : state.stressTrigger === 'acid' || ph < 5.0
        ? 'var(--proton)'
        : state.stressTrigger === 'alkali' || ph > 9.2
          ? 'var(--base)'
          : 'var(--fwd)'

  const chamberBg =
    T >= 340
      ? 'var(--caution-soft)'
      : ph < 5.2
        ? 'var(--highlight)'
        : 'var(--liquid)'

  const xs = [60, 146, 232, 318, 404, 490]

  return (
    <svg
      viewBox="0 0 540 430"
      role="img"
      aria-label={`${preset.label} at ${T} K and pH ${ph.toFixed(1)}, ${state.stateSummary}`}
      className={styles.drawing}
      data-testid="protein-stage-svg"
    >
      {/* Top SVG header */}
      <text x={14} y={28} fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        {preset.shortLabel}
      </text>
      <rect x={312} y={10} width={214} height={30} rx={15} fill="var(--surface-raised)" stroke={envTone} strokeWidth={1.6} />
      <text x={419} y={25} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={MONO} fill={envTone}>
        {T} K | pH {ph.toFixed(1)}
      </text>

      {/* Main solution chamber */}
      <rect x={14} y={48} width={512} height={254} rx={14} fill={chamberBg} fillOpacity={0.32} stroke={isDenatured ? 'var(--proton)' : 'var(--border)'} strokeWidth={1.8} />

      {/* Left Thermometer */}
      <rect x={38} y={72} width={14} height={158} rx={7} fill="var(--surface)" stroke="var(--glass)" strokeWidth={1.6} />
      <rect x={41} y={mercTop} width={8} height={228 - mercTop} rx={4} fill={T >= 340 ? 'var(--heat)' : 'var(--accent)'} />
      <circle cx={45} cy={240} r={14} fill={T >= 340 ? 'var(--heat)' : 'var(--accent)'} stroke="var(--surface)" strokeWidth={2} />
      {/* 373 K and 310 K ticks */}
      <line x1={54} y1={y373} x2={64} y2={y373} stroke="var(--heat)" strokeWidth={2} />
      <text x={68} y={y373} dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={MONO} fill="var(--heat)">
        373
      </text>
      <line x1={54} y1={y310} x2={64} y2={y310} stroke="var(--fwd)" strokeWidth={2} />
      <text x={68} y={y310} dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={MONO} fill="var(--fwd)">
        310
      </text>
      <text x={46} y={268} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={MONO} fill="var(--fg)">
        {T} K
      </text>

      {/* Right Universal pH Indicator Bar */}
      <defs>
        <linearGradient id="protein-ph-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--ph-12)" />
          <stop offset="50%" stopColor="var(--ph-8)" />
          <stop offset="80%" stopColor="var(--ph-4)" />
          <stop offset="100%" stopColor="var(--ph-2)" />
        </linearGradient>
      </defs>
      <rect x={486} y={76} width={16} height={164} rx={8} fill="url(#protein-ph-grad)" stroke="var(--border)" />
      {/* Pointer arrow */}
      <polygon
        points={`482,${phPointerY.toFixed(1)} 470,${(phPointerY - 7).toFixed(1)} 470,${(phPointerY + 7).toFixed(1)}`}
        fill={envTone}
      />
      <text x={488} y={268} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={MONO} fill={envTone}>
        pH {ph.toFixed(1)}
      </text>

      {/* Acidic H+ badges when pH < 5.0 */}
      {ph < 5.0 && (
        <g>
          {[0, 1, 2].map((i) => {
            const x = 446 + (i % 2) * 14
            const y = 104 + i * 52 + Math.round(SMath.sin(i * 1.4) * 4)
            return (
              <g key={`hplus-${i}`}>
                <circle cx={x} cy={y} r={13} fill="var(--surface)" stroke="var(--proton)" strokeWidth={1.6} />
                <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={FONT} fill="var(--proton)">
                  H⁺
                </text>
              </g>
            )
          })}
        </g>
      )}

      {/* Active Protein Conformation */}
      {preset.id === 'haemoglobin' ? (
        <HaemoglobinConformation state={state} />
      ) : preset.id === 'keratin' ? (
        <KeratinConformation state={state} />
      ) : (
        <GlobularConformation state={state} />
      )}

      {/* Bottom constant 1° Primary Sequence Strip */}
      <rect
        x={14}
        y={312}
        width={512}
        height={108}
        rx={12}
        fill="var(--surface)"
        stroke={mutated ? 'var(--proton)' : 'var(--success)'}
        strokeWidth={1.8}
      />
      <text
        x={26}
        y={336}
        fontSize={16}
        fontWeight={700}
        fontFamily={FONT}
        fill={mutated ? 'var(--proton)' : 'var(--success)'}
      >
        {mutated
          ? '1° Altered (Glu → Val): Different protein formed!'
          : '1° Primary Sequence: 100% Intact (−CO−NH− unbroken)'}
      </text>

      {/* Covalent peptide link lines */}
      <line
        x1={60}
        y1={374}
        x2={490}
        y2={374}
        stroke={mutated ? 'var(--proton)' : 'var(--success)'}
        strokeWidth={3.8}
      />

      {state.sequence.map((res, idx) => {
        const bx = xs[idx]
        const isMut = res.isMutatedSlot
        const strokeCol = isMut ? 'var(--proton)' : mutated ? 'var(--accent)' : 'var(--success)'
        const fillBg = isMut ? 'var(--caution-soft)' : 'var(--surface-raised)'
        return (
          <g key={`seq-${res.position}`}>
            <rect x={bx - 27} y={356} width={54} height={36} rx={10} fill="var(--surface)" />
            <rect x={bx - 27} y={356} width={54} height={36} rx={10} fill={fillBg} stroke={strokeCol} strokeWidth={isMut ? 2.4 : 1.7} />
            <text
              x={bx}
              y={374}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={16}
              fontWeight={700}
              fontFamily={MONO}
              fill={isMut ? 'var(--proton)' : 'var(--fg)'}
            >
              {res.threeLetter}
            </text>
          </g>
        )
      })}

      {/* Bottom terminal & residue #4 caption */}
      <text x={60} y={409} textAnchor="middle" fontSize={15.5} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
        N-end
      </text>
      <text
        x={318}
        y={409}
        textAnchor="middle"
        fontSize={15.5}
        fontWeight={700}
        fontFamily={FONT}
        fill={mutated ? 'var(--proton)' : 'var(--fg-muted)'}
      >
        {mutated ? 'Pos 4: Val (mutated)' : 'Pos 4: Glu (native)'}
      </text>
      <text x={490} y={409} textAnchor="middle" fontSize={15.5} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
        C-end
      </text>
    </svg>
  )
}

export function ProteinFoldingDenaturationLab(_props: SimulationProps) {
  const [presetId, setPresetId] = useState<ProteinPresetId>('egg-albumin')
  const [temperatureK, setTemperatureK] = useState(310)
  const [ph, setPh] = useState(7.0)
  const [mutated, setMutated] = useState(false)

  const state = evaluateProteinLab({
    presetId,
    temperatureK,
    ph,
    mutated,
  })

  function handleReset() {
    setTemperatureK(310)
    setPh(7.0)
    setMutated(false)
  }

  const levelBarClass = (pct: number) => {
    if (pct >= 80) return styles.barFillIntact
    if (pct >= 30) return styles.barFillWarn
    return styles.barFillBroken
  }

  return (
    <div className={styles.root}>
      <SimulationControls>
        <div className={styles.controlsWrap}>
          <div className={styles.controlsRow}>
            <div className={styles.controlGroup}>
              <span className={styles.controlLabel}>Protein system</span>
              <Segmented<ProteinPresetId>
                label="Protein system"
                value={presetId}
                onChange={setPresetId}
                className={styles.wrapSegmented}
                options={PROTEIN_PRESETS.map((p) => ({
                  value: p.id,
                  label: p.label,
                }))}
              />
            </div>
          </div>

          <div className={styles.controlsRow}>
            <div className={styles.sliderWrap}>
              <Slider
                label="Temperature"
                value={temperatureK}
                min={290}
                max={380}
                step={1}
                unit="K"
                onChange={setTemperatureK}
              />
              <div className={styles.sliderMarks}>
                <span>290 K</span>
                <span>310 K (body)</span>
                <span>373 K (boil)</span>
              </div>
            </div>

            <div className={styles.sliderWrap}>
              <Slider
                label="Solution pH"
                value={ph}
                min={2.0}
                max={12.0}
                step={0.2}
                format={(v) => `pH ${v.toFixed(1)}`}
                onChange={setPh}
              />
              <div className={styles.sliderMarks}>
                <span>pH 2.0</span>
                <span>&lt;4.8 curdling</span>
                <span>7.0 neutral</span>
                <span>12.0</span>
              </div>
            </div>

            <div className={styles.actionsGroup}>
              <Toggle
                label="Mutate 1 residue in 1° sequence"
                checked={mutated}
                onChange={setMutated}
              />
              <Button variant="secondary" onClick={handleReset}>
                Reset to Native (310 K, pH 7.0)
              </Button>
            </div>
          </div>
        </div>
      </SimulationControls>

      <div className={styles.grid}>
        <div className={styles.card}>
          <h4 className={styles.cardHeading}>Macromolecular Fold &amp; Covalent Backbone</h4>
          <ProteinStageSvg state={state} />
        </div>

        <div className={styles.card}>
          <h4 className={styles.cardHeading}>Structural Levels &amp; Biochemical State</h4>

          {state.mutationBanner && (
            <div className={styles.mutationBanner} role="status">
              {state.mutationBanner}
            </div>
          )}

          <div className={styles.levelsList}>
            <div className={styles.levelRow}>
              <div className={styles.levelHeader}>
                <span className={styles.levelName}>1° Primary structure</span>
                <span className={`${styles.levelVal} ${mutated ? styles.levelValBroken : styles.levelValIntact}`}>
                  {mutated ? 'Altered (Glu → Val)' : `${state.primaryPct}% Intact`}
                </span>
              </div>
              <div className={styles.barTrack}>
                <div
                  className={`${styles.barFill} ${mutated ? styles.barFillWarn : styles.barFillIntact}`}
                  style={{ width: `${state.primaryPct}%` }}
                />
              </div>
            </div>

            <div className={styles.levelRow}>
              <div className={styles.levelHeader}>
                <span className={styles.levelName}>2° Secondary (helices / sheets)</span>
                <span className={`${styles.levelVal} ${state.secondaryPct < 30 ? styles.levelValBroken : ''}`}>
                  {state.secondaryPct}%
                </span>
              </div>
              <div className={styles.barTrack}>
                <div
                  className={`${styles.barFill} ${levelBarClass(state.secondaryPct)}`}
                  style={{ width: `${state.secondaryPct}%` }}
                />
              </div>
            </div>

            <div className={styles.levelRow}>
              <div className={styles.levelHeader}>
                <span className={styles.levelName}>3° Tertiary (3D fold)</span>
                <span className={`${styles.levelVal} ${state.tertiaryPct < 30 ? styles.levelValBroken : ''}`}>
                  {state.tertiaryPct}%
                </span>
              </div>
              <div className={styles.barTrack}>
                <div
                  className={`${styles.barFill} ${levelBarClass(state.tertiaryPct)}`}
                  style={{ width: `${state.tertiaryPct}%` }}
                />
              </div>
            </div>

            <div className={styles.levelRow}>
              <div className={styles.levelHeader}>
                <span className={styles.levelName}>4° Quaternary (subunits)</span>
                <span className={`${styles.levelVal} ${state.quaternaryPct === 0 ? styles.levelValBroken : ''}`}>
                  {state.quaternaryPct !== null ? `${state.quaternaryPct}%` : 'N/A (single domain)'}
                </span>
              </div>
              {state.quaternaryPct !== null && (
                <div className={styles.barTrack}>
                  <div
                    className={`${styles.barFill} ${levelBarClass(state.quaternaryPct)}`}
                    style={{ width: `${state.quaternaryPct}%` }}
                  />
                </div>
              )}
            </div>
          </div>

          <div className={styles.readoutBox} aria-live="polite" data-testid="protein-readout">
            <div className={styles.readoutRow}>
              <span className={styles.readoutLabel}>Molecular shape</span>
              <span className={styles.readoutVal}>{state.preset.shapeLabel}</span>
            </div>
            <div className={styles.readoutRow}>
              <span className={styles.readoutLabel}>Water solubility</span>
              <span className={styles.readoutVal}>{state.solubilityState}</span>
            </div>
            <div className={styles.readoutRow}>
              <span className={styles.readoutLabel}>Biological activity</span>
              <span className={styles.readoutVal}>{state.biologicalActivityPct}%</span>
            </div>
            <div className={styles.readoutRow}>
              <span className={styles.readoutLabel}>1° Covalent backbone</span>
              <span className={styles.readoutVal}>{state.primaryStatusLabel}</span>
            </div>
            <p className={styles.summaryText}>{state.stateSummary}</p>
          </div>

          <div className={styles.forcesGrid}>
            {state.activeForces.map((force) => {
              const statusClass =
                force.status === 'Intact'
                  ? styles.forceStatusIntact
                  : force.status === 'Weakened'
                    ? styles.forceStatusWeak
                    : styles.forceStatusBroken
              return (
                <div key={force.name} className={styles.forceCard}>
                  <span className={styles.forceName}>{force.name}</span>
                  <span className={statusClass}>{force.status}</span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
