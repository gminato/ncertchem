'use client'

import { useRef, useState } from 'react'
import { Button, Segmented, Slider } from '@/components/controls'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  lerp,
  quadPoint,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
  useTween,
} from '@/components/animations/c12-unit6/motion'
import { MagnetBalance } from '@/components/vocab/dblock'
import { CoordinationGeometry } from '@/components/animations/c12-unit5/vbt/CoordinationGeometry'
import { VbtOrbitalDiagram, computeBoxPositions } from '@/components/animations/c12-unit5/vbt/VbtOrbitalDiagram'
import type { VbtBox } from '@/components/animations/c12-unit5/vbt/vbt-steps'
import { SMath } from '@/lib/stable-math'
import type { SimulationProps } from '../registry'
import {
  DEFAULT_PRESET_ID,
  VBT_PRESETS,
  computeVbtState,
  toSuperscript,
  vbtLiveSummary,
  type CoordinationNumber,
  type SpinChoice,
  type VbtLabState,
} from './vbt-orbital-lab-model'
import styles from './vbt-orbital-lab.module.css'

const PRESET_MAP = new Map(VBT_PRESETS.map((p) => [p.id, p]))
const ORB_W = 600
const ORB_H = 196
const BOX_SIZE = 34
const GEO_W = 600
const GEO_H = 278
const MAX_MU = 5.92

/** Fills `count` metal electrons across 5 3d boxes by Hund's rule. */
function partialHund3d(count: number): VbtBox[] {
  const boxes: VbtBox[] = Array.from({ length: 5 }, () => ({}))
  let left = Math.max(0, Math.min(10, count))
  for (let i = 0; i < 5 && left > 0; i++) {
    boxes[i].up = 'metal'
    left -= 1
  }
  for (let i = 0; i < 5 && left > 0; i++) {
    boxes[i].down = 'metal'
    left -= 1
  }
  for (const b of boxes) {
    if (b.up && !b.down) b.highlight = true
  }
  return boxes
}

/** Computes animated orbital boxes during sequential 3d filling, pairing, and ligand donation. */
function animatedOrbitalBoxes(state: VbtLabState, play: number, reducedMotion: boolean): readonly VbtBox[] {
  if (reducedMotion || play >= 0.98) return state.boxes

  const innerCapacity = state.cn === 6 ? 3 : 4
  const needsPairing = state.effectiveSpin === 'low' && state.d > innerCapacity
  const hundPhaseEnd = needsPairing ? 0.28 : 0.44
  const hundCount = Math.min(state.d, Math.floor(segmentProgress(play, 0.02, hundPhaseEnd) * state.d + 0.999))
  const inHundPhase = play < hundPhaseEnd || (needsPairing && play < 0.42)
  const pre3d = inHundPhase ? partialHund3d(needsPairing && play >= 0.28 ? state.d : hundCount) : null

  return state.boxes.map((box, idx) => {
    if (pre3d && idx < 5) {
      return pre3d[idx]
    }
    if (idx >= state.bracket.startIndex && idx <= state.bracket.endIndex) {
      const k = idx - state.bracket.startIndex
      return play >= 0.62 + k * 0.05 ? box : {}
    }
    return box
  })
}

export function VbtOrbitalLab({ reducedMotion = false }: SimulationProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)

  const initialPreset = PRESET_MAP.get(DEFAULT_PRESET_ID) ?? VBT_PRESETS[0]
  const [presetId, setPresetId] = useState<string>(initialPreset.id)
  const [dCount, setDCount] = useState<number>(initialPreset.d)
  const [cn, setCn] = useState<CoordinationNumber>(initialPreset.cn)
  const [spin, setSpin] = useState<SpinChoice>(initialPreset.spin)
  const [replayTick, setReplayTick] = useState(0)

  const activePreset = presetId === 'custom' ? null : (PRESET_MAP.get(presetId) ?? null)
  const state = computeVbtState({ d: dCount, cn, spin, preset: activePreset })

  const play = useProgressPlay(
    `${presetId}-${dCount}-${cn}-${state.effectiveSpin}-${replayTick}`,
    reducedMotion,
    1.45,
  )
  const cycle = useAmbientCycle(isActive && !reducedMotion, reducedMotion, 2.6, 0.35)
  const tweened = useTween({ pull: state.balancePull, mu: state.mu }, reducedMotion, 0.65, 'power2.inOut')

  const livePull = reducedMotion ? state.balancePull : tweened.pull
  const liveMu = reducedMotion ? state.mu : tweened.mu
  const pulse = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * 2 * Math.PI)

  const handlePresetChange = (id: string) => {
    setPresetId(id)
    const picked = PRESET_MAP.get(id)
    if (picked) {
      setDCount(picked.d)
      setCn(picked.cn)
      setSpin(picked.spin)
    }
  }

  const handleDChange = (nextD: number) => {
    setPresetId('custom')
    setDCount(nextD)
  }

  const handleCnChange = (nextCnStr: string) => {
    setPresetId('custom')
    setCn(nextCnStr === '4' ? 4 : 6)
  }

  const handleSpinChange = (nextSpin: SpinChoice) => {
    if (state.spinLocked) return
    setPresetId('custom')
    setSpin(nextSpin)
  }

  const { rects, totalWidth } = computeBoxPositions(true, BOX_SIZE)
  const orbX = Math.round((ORB_W - totalWidth) / 2)
  const orbY = 74

  const animatedBoxes = animatedOrbitalBoxes(state, play, reducedMotion)
  const showBracket = reducedMotion || play >= 0.42
  const innerCapacity = state.cn === 6 ? 3 : 4
  const needsPairing = state.effectiveSpin === 'low' && state.d > innerCapacity
  const pairPushT = smooth01(segmentProgress(play, 0.24, 0.44))
  const selectT = smooth01(segmentProgress(play, 0.38, 0.6))
  const bLeft = orbX + rects[state.bracket.startIndex].x - 4
  const bRight = orbX + rects[state.bracket.endIndex].x + BOX_SIZE + 4

  const muFrac = Math.max(0, Math.min(1, liveMu / MAX_MU))
  const compassDeg = state.unpaired === 0 ? 0 : muFrac * 72
  const barGlow = state.unpaired > 0 && !reducedMotion ? 0.72 + 0.28 * pulse : 1

  return (
    <div ref={rootRef} className={styles.sim}>
      <div className={styles.controls}>
        <label className={styles.field}>
          <span className={styles.fieldLabel}>NCERT complex preset</span>
          <select
            className={styles.select}
            value={presetId}
            onChange={(e) => handlePresetChange(e.target.value)}
            aria-label="NCERT complex preset"
          >
            {VBT_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {`${p.formula} (${p.metalIon}, 3d${toSuperscript(p.d)})`}
              </option>
            ))}
            <option value="custom">Custom metal ion</option>
          </select>
        </label>

        <div className={styles.field}>
          <Slider
            label="Metal d electrons"
            value={dCount}
            min={1}
            max={10}
            step={1}
            onChange={handleDChange}
            format={(v) => `3d${toSuperscript(v)}`}
          />
        </div>

        <div className={styles.field}>
          <span className={styles.fieldLabel}>Coordination number</span>
          <Segmented
            label="Coordination number"
            value={String(cn)}
            onChange={handleCnChange}
            options={[
              { value: '6', label: 'CN 6 (Octahedral)' },
              { value: '4', label: 'CN 4 (4-coord)' },
            ]}
          />
        </div>

        <div
          className={styles.field}
          aria-disabled={state.spinLocked}
        >
          <span className={styles.fieldLabel}>
            {cn === 6 ? 'Orbital / spin path' : 'Hybridisation path'}
            {state.spinLocked ? ' (locked)' : ''}
          </span>
          <div className={state.spinLocked ? styles.segmentedLocked : undefined}>
            <Segmented
              label="Orbital and spin path"
              value={state.effectiveSpin}
              onChange={handleSpinChange}
              options={
                cn === 6
                  ? [
                      { value: 'low', label: 'Inner / Low spin' },
                      { value: 'high', label: 'Outer / High spin' },
                    ]
                  : [
                      { value: 'low', label: 'dsp² (Sq. planar)' },
                      { value: 'high', label: 'sp³ (Tetrahedral)' },
                    ]
              }
            />
          </div>
        </div>
      </div>

      {state.lockReason && <p className={styles.lockedNote}>{state.lockReason}</p>}

      <div className={styles.stage}>
        {/* Top SVG: Live 3d / 4s / 4p / 4d orbital box diagram */}
        <svg
          viewBox={`0 0 ${ORB_W} ${ORB_H}`}
          className={styles.scene}
          role="img"
          aria-label={`Valence orbital boxes for ${state.formula}: ${state.hybridisation} hybridisation with ${state.unpaired} unpaired electrons`}
        >
          <text
            x={16}
            y={24}
            style={{ fill: 'var(--fg)', fontFamily: 'var(--font-sans)', fontSize: 19, fontWeight: 700 }}
          >
            {activePreset ? `${state.formula}  (${state.metalLabel})` : `${state.formula}  (3d${toSuperscript(state.d)})`}
          </text>
          <text
            x={ORB_W - 16}
            y={24}
            textAnchor="end"
            style={{ fill: 'var(--orbital-pos)', fontFamily: 'var(--font-sans)', fontSize: 17, fontWeight: 600 }}
          >
            {state.hybridisation}
          </text>

          <VbtOrbitalDiagram
            boxes={animatedBoxes}
            show4d={true}
            bracket={showBracket ? state.bracket : null}
            x={orbX}
            y={orbY}
            boxSize={BOX_SIZE}
            fontSize={16}
          />

          {/* Pairing compression arc overlay during low-spin pairing */}
          {!reducedMotion && needsPairing && pairPushT > 0.02 && pairPushT < 0.98 && (
            <g>
              {Array.from({ length: 5 - innerCapacity }, (_, i) => {
                const fromIdx = innerCapacity + i
                const toIdx = Math.min(innerCapacity - 1, i + (state.cn === 6 ? 1 : 2))
                const p0 = { x: orbX + rects[fromIdx].x + BOX_SIZE / 2, y: orbY - 2 }
                const p2 = { x: orbX + rects[toIdx].x + BOX_SIZE / 2, y: orbY - 2 }
                const ctrl = { x: (p0.x + p2.x) / 2, y: orbY - 30 }
                const dot = quadPoint(p0, ctrl, p2, pairPushT)
                return (
                  <g key={`comp-${fromIdx}`}>
                    <path
                      d={`M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} Q ${ctrl.x.toFixed(1)} ${ctrl.y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`}
                      fill="none"
                      stroke="var(--electron)"
                      strokeWidth={2}
                      strokeDasharray="4 3"
                    />
                    <circle cx={dot.x} cy={dot.y} r={4} fill="var(--electron)" />
                  </g>
                )
              })}
            </g>
          )}

          {/* Hybrid selection sweep */}
          {!reducedMotion && selectT > 0.02 && selectT < 0.98 && (
            <rect
              x={bLeft}
              y={orbY - 5}
              width={Math.max(8, (bRight - bLeft) * selectT)}
              height={BOX_SIZE + 10}
              rx={7}
              fill="var(--orbital-pos)"
              fillOpacity={0.14}
              stroke="var(--orbital-pos)"
              strokeWidth={2}
            />
          )}

          {/* Sequential ligand lone-pair donation pulses into vacant hybrid orbitals */}
          {!reducedMotion &&
            Array.from({ length: state.bracket.endIndex - state.bracket.startIndex + 1 }, (_, k) => {
              const boxIdx = state.bracket.startIndex + k
              const r = rects[boxIdx]
              if (!r) return null
              const donT = smooth01(segmentProgress(play, 0.44 + k * 0.05, 0.7 + k * 0.05))
              if (donT <= 0.02 || donT >= 0.98) return null
              const cx = orbX + r.x + BOX_SIZE / 2
              const startY = 38
              const curY = lerp(startY, orbY - 2, donT)
              return (
                <g key={`don-${boxIdx}`}>
                  <line
                    x1={cx}
                    y1={startY}
                    x2={cx}
                    y2={curY}
                    stroke="var(--orbital-pos)"
                    strokeWidth={2}
                    strokeLinecap="round"
                  />
                  <circle cx={cx - 3} cy={curY} r={2.6} fill="var(--orbital-pos)" />
                  <circle cx={cx + 3} cy={curY} r={2.6} fill="var(--orbital-pos)" />
                </g>
              )
            })}

          {/* Subtle ambient pulse on hybrid bracket once settled */}
          {!reducedMotion && play >= 0.96 && (
            <rect
              x={bLeft}
              y={orbY - 4}
              width={bRight - bLeft}
              height={BOX_SIZE + 8}
              rx={6}
              fill="none"
              stroke="var(--orbital-pos)"
              strokeWidth={1.6}
              opacity={0.22 + 0.34 * pulse}
            />
          )}

          {/* Compact legend at bottom */}
          <line x1={18} x2={18} y1={170} y2={184} style={{ stroke: 'var(--electron)', strokeWidth: 2.2, strokeLinecap: 'round' }} />
          <path d="M14,174 L18,170 L22,174" fill="none" style={{ stroke: 'var(--electron)', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }} />
          <text x={30} y={182} style={{ fill: 'var(--fg-muted)', fontFamily: 'var(--font-sans)', fontSize: 15 }}>
            Metal 3d electrons
          </text>

          <line x1={214} x2={214} y1={170} y2={184} style={{ stroke: 'var(--orbital-pos)', strokeWidth: 2.2, strokeLinecap: 'round' }} />
          <path d="M210,174 L214,170 L218,174" fill="none" style={{ stroke: 'var(--orbital-pos)', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }} />
          <line x1={223} x2={223} y1={170} y2={184} style={{ stroke: 'var(--orbital-pos)', strokeWidth: 2.2, strokeLinecap: 'round' }} />
          <path d="M219,180 L223,184 L227,180" fill="none" style={{ stroke: 'var(--orbital-pos)', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }} />
          <text x={236} y={182} style={{ fill: 'var(--fg-muted)', fontFamily: 'var(--font-sans)', fontSize: 15 }}>
            Donated ligand pairs
          </text>
        </svg>

        {/* Bottom SVG: Geometry sketch on left + Schematic magnetic balance on right */}
        <svg
          viewBox={`0 0 ${GEO_W} ${GEO_H}`}
          className={styles.scene}
          role="img"
          aria-label={`${state.geometryLabel} geometry and schematic magnetic balance showing ${state.magnetism.toLowerCase()} response for ${state.formula}`}
        >
          <text
            x={152}
            y={24}
            textAnchor="middle"
            style={{ fill: 'var(--fg)', fontFamily: 'var(--font-sans)', fontSize: 17, fontWeight: 600 }}
          >
            {`${state.geometryLabel} geometry`}
          </text>
          <CoordinationGeometry
            geometry={state.geometry}
            metalLabel={state.metalLabel}
            ligandLabel={state.ligandLabel}
            cx={152}
            cy={142}
            radius={78}
            fontSize={16}
          />
          <text
            x={152}
            y={258}
            textAnchor="middle"
            style={{ fill: 'var(--fg-muted)', fontFamily: 'var(--font-sans)', fontSize: 15 }}
          >
            {state.orbitalTypeLabel}
          </text>

          <line x1={304} x2={304} y1={16} y2={264} style={{ stroke: 'var(--border)', strokeWidth: 1.5 }} />

          <g transform="translate(312, 6)">
            <MagnetBalance pull={livePull} schematic />
          </g>
        </svg>
      </div>

      {/* Pulsing magnetic moment compass & proportional bar + Replay filling button */}
      <div className={styles.actionRow}>
        <div className={styles.magnetMeter}>
          <svg
            className={styles.compassSvg}
            viewBox="0 0 48 48"
            aria-hidden="true"
          >
            {state.unpaired > 0 && !reducedMotion && (
              <circle
                cx={24}
                cy={24}
                r={19 + 2.5 * pulse}
                fill="var(--electron)"
                fillOpacity={0.14 * (state.unpaired / 5)}
              />
            )}
            <circle cx={24} cy={24} r={19} fill="var(--surface)" stroke="var(--border-strong)" strokeWidth={1.8} />
            <line x1={24} y1={7} x2={24} y2={11} stroke="var(--fg-subtle)" strokeWidth={1.6} />
            <line x1={41} y1={24} x2={37} y2={24} stroke="var(--fg-subtle)" strokeWidth={1.6} />
            <line x1={7} y1={24} x2={11} y2={24} stroke="var(--fg-subtle)" strokeWidth={1.6} />
            <g transform={`rotate(${compassDeg.toFixed(1)} 24 24)`}>
              <polygon
                points="24,9 20.5,24 27.5,24"
                fill={state.unpaired > 0 ? 'var(--electron)' : 'var(--success)'}
              />
              <polygon points="24,39 20.5,24 27.5,24" fill="var(--fg-subtle)" />
            </g>
            <circle cx={24} cy={24} r={2.5} fill="var(--fg)" />
          </svg>

          <div className={styles.meterBody}>
            <div className={styles.meterHeader}>
              <span>{`Magnetic response: ${state.magnetism}`}</span>
              <span>{`μ = ${state.muText} BM (${state.unpaired} unpaired e⁻)`}</span>
            </div>
            <div className={styles.meterTrack}>
              <div
                className={styles.meterFill}
                style={{
                  width: `${(muFrac * 100).toFixed(1)}%`,
                  background: state.unpaired > 0 ? 'var(--electron)' : 'var(--success)',
                  opacity: barGlow,
                }}
              />
            </div>
          </div>
        </div>

        <Button variant="secondary" onClick={() => setReplayTick((t) => t + 1)}>
          Replay filling
        </Button>
      </div>

      <div className={styles.results}>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Hybridisation</span>
          <span className={styles.statValue}>{state.hybridisation}</span>
          <span className={styles.statSub}>{state.geometryLabel}</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Orbital type</span>
          <span className={styles.statValue}>
            {cn === 6 ? (state.effectiveSpin === 'low' ? 'Inner orbital' : 'Outer orbital') : state.geometryLabel}
          </span>
          <span className={styles.statSub}>{state.orbitalTypeLabel}</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Unpaired electrons (n)</span>
          <span className={styles.statValue}>{state.unpaired}</span>
          <span className={styles.statSub}>{`3d${toSuperscript(state.d)} metal centre`}</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Spin-only magnetic moment</span>
          <span className={styles.statValue}>{`${state.muText} BM`}</span>
          <span className={styles.statSub}>{state.magnetism}</span>
        </div>
      </div>

      <p className={styles.note}>{state.note}</p>

      <p className={styles.srOnly} aria-live="polite">
        {vbtLiveSummary(state)}
      </p>
    </div>
  )
}
