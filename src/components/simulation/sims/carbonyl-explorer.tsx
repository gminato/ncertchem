'use client'

import { useRef, useState } from 'react'
import { CarbonylDiagram } from '@/components/animations/c12-unit5/carbonyls/CarbonylDiagram'
import { PI_TONE, SIGMA_TONE, carbonylLayout } from '@/components/animations/c12-unit5/carbonyls/carbonyl-geometry'
import type { SimulationProps } from '../registry'
import { Button } from '@/components/controls'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  quadPoint,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
} from '@/components/animations/c12-unit6/motion'
import {
  CARBONYL_OPTIONS,
  DEFAULT_CARBONYL_FORMULA,
  buildCarbonylReadout,
} from './carbonyl-explorer-model'
import styles from './carbonyl-explorer.module.css'
import { SMath } from '@/lib/stable-math'

const SVG_W = 600
const SVG_H = 340

function trimPts(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  trimStart: number,
  trimEnd: number,
) {
  const dx = x2 - x1
  const dy = y2 - y1
  const len = Math.hypot(dx, dy) || 1
  const ux = dx / len
  const uy = dy / len
  return {
    x1: x1 + ux * trimStart,
    y1: y1 + uy * trimStart,
    x2: x2 - ux * trimEnd,
    y2: y2 - uy * trimEnd,
  }
}

export function CarbonylExplorer({ reducedMotion }: SimulationProps) {
  const [formula, setFormula] = useState<string>(DEFAULT_CARBONYL_FORMULA)
  const [showSigma, setShowSigma] = useState<boolean>(true)
  const [showPi, setShowPi] = useState<boolean>(true)
  const [pulseTick, setPulseTick] = useState(0)

  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)

  const readout = buildCarbonylReadout({ formula, showSigma, showPi })
  const { carbonyl } = readout
  const diagramScale = carbonyl.metalCount === 2 ? 1.0 : 1.15

  const play = useProgressPlay(`${carbonyl.formula}-${showSigma}-${showPi}-${pulseTick}`, reducedMotion, 0.9)
  const cycle = useAmbientCycle(isActive && !reducedMotion, reducedMotion, 2.4, 0.35)
  const pulse = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)

  const cx = SVG_W / 2
  const cy = SVG_H / 2 - 6
  const layout = carbonylLayout(carbonyl.formula)
  const metalById = new Map(layout.metals.map((m) => [m.id, m]))
  const metalR = Math.max(18, 22 * diagramScale)
  const ligandTrim = Math.max(19, 22 * diagramScale)
  const offset = showSigma && showPi ? 6.5 : 5.5

  const surgeR = !reducedMotion && play < 0.999 ? 4.4 + 1.5 * (1 - smooth01(segmentProgress(play, 0, 0.95))) : 3.6

  // C-O stretch wave responding to bond order (pi backbonding into pi* lowers C-O bond order)
  const stretchAmp = showPi ? 4.5 : 1.6
  const stretchFreq = showPi ? 3 : 5
  let stretchWave = 'M 426 24'
  for (let i = 1; i <= 18; i++) {
    const t = i / 18
    const wx = 426 + t * 56
    const wy = 24 + SMath.sin((t * stretchFreq - (reducedMotion ? 0 : cycle * 2)) * Math.PI * 2) * stretchAmp
    stretchWave += ` L ${wx.toFixed(1)} ${wy.toFixed(1)}`
  }

  return (
    <div ref={rootRef} className={styles.sim}>
      <div className={styles.controls}>
        <div className={styles.selectorGroup} role="group" aria-label="Choose a metal carbonyl">
          {CARBONYL_OPTIONS.map((item) => {
            const active = item.formula === carbonyl.formula
            return (
              <button
                key={item.formula}
                type="button"
                className={active ? `${styles.pickBtn} ${styles.pickBtnActive}` : styles.pickBtn}
                aria-label={item.formula}
                aria-pressed={active}
                onClick={() => setFormula(item.formula)}
              >
                {item.displayFormula}
              </button>
            )
          })}
        </div>

        <div className={styles.toggleRow}>
          <label className={styles.toggle}>
            <input
              type="checkbox"
              checked={showSigma}
              onChange={(e) => setShowSigma(e.target.checked)}
            />
            <span className={styles.swatch} style={{ background: SIGMA_TONE }} aria-hidden="true" />
            <span>Show sigma donation</span>
          </label>

          <label className={styles.toggle}>
            <input
              type="checkbox"
              checked={showPi}
              onChange={(e) => setShowPi(e.target.checked)}
            />
            <span className={styles.swatch} style={{ background: PI_TONE }} aria-hidden="true" />
            <span>Show pi back donation</span>
          </label>
        </div>
      </div>

      <div className={styles.stage}>
        <div className={styles.statusBar}>
          <span
            className={
              readout.isSynergic ? `${styles.statusBadge} ${styles.statusSynergic}` : styles.statusBadge
            }
          >
            {readout.bondStatusLabel}
          </span>
          <Button variant="secondary" onClick={() => setPulseTick((t) => t + 1)}>
            Pulse synergic flow
          </Button>
        </div>

        <svg
          className={styles.scene}
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          role="img"
          aria-label={`Skeletal structure of ${carbonyl.formula} (${carbonyl.name}), ${carbonyl.geometry}. ${readout.bondStatusLabel}.`}
        >
          {/* C-O bond stretch wave responding to bond order */}
          <g>
            <text x={418} y={29} textAnchor="end" fontSize={15} fontWeight={600} fill={showPi ? PI_TONE : 'var(--fg-muted)'}>
              {showPi ? 'C–O stretch (lower order):' : 'C≡O stretch (higher order):'}
            </text>
            <path d={stretchWave} fill="none" stroke={showPi ? PI_TONE : 'var(--fg-muted)'} strokeWidth={2.2} strokeLinecap="round" />
          </g>

          <CarbonylDiagram
            formula={carbonyl.formula}
            cx={cx}
            cy={cy}
            scale={diagramScale}
            showSigma={showSigma}
            showPi={showPi}
            showGuides={carbonyl.metalCount === 1}
            highlightBridges={carbonyl.bridgingCO > 0}
            fontSize={16}
            markerPrefix="sim-carb"
          />

          {/* Continuous 2-way sigma / pi* electron packets along terminal bonds */}
          {!reducedMotion &&
            (showSigma || showPi) &&
            layout.terminals.map((lig, idx) => {
              const m = metalById.get(lig.metalId)
              if (!m) return null
              const mx = cx + m.x * diagramScale
              const my = cy + m.y * diagramScale
              const lx = cx + lig.x * diagramScale
              const ly = cy + lig.y * diagramScale
              const seg = trimPts(mx, my, lx, ly, metalR + 2, ligandTrim)
              const dx = seg.x2 - seg.x1
              const dy = seg.y2 - seg.y1
              const len = Math.hypot(dx, dy) || 1
              const ux = dx / len
              const uy = dy / len
              const nx = -dy / len
              const ny = dx / len
              const pad = Math.min(len * 0.14, 7)

              const mEnd = { x: seg.x1 + ux * pad + nx * offset, y: seg.y1 + uy * pad + ny * offset }
              const cEnd = { x: seg.x2 - ux * pad + nx * offset, y: seg.y2 - uy * pad + ny * offset }
              const midPt = { x: (mEnd.x + cEnd.x) / 2, y: (mEnd.y + cEnd.y) / 2 }
              const tSig = (cycle + idx * 0.13) % 1
              const tPi = (cycle + 0.5 + idx * 0.13) % 1

              const sigPt = quadPoint(cEnd, midPt, mEnd, tSig)
              const piPt = quadPoint(mEnd, midPt, cEnd, tPi)

              return (
                <g key={`pkt-${lig.id}`}>
                  {showSigma && (
                    <circle cx={sigPt.x} cy={sigPt.y} r={surgeR} fill={SIGMA_TONE} stroke="var(--surface)" strokeWidth={1.2} />
                  )}
                  {showPi && (
                    <circle cx={piPt.x} cy={piPt.y} r={surgeR} fill={PI_TONE} stroke="var(--surface)" strokeWidth={1.2} />
                  )}
                  {showPi && (
                    <circle
                      cx={lx}
                      cy={ly}
                      r={14 + 2.5 * pulse}
                      fill="none"
                      stroke={PI_TONE}
                      strokeWidth={1.2}
                      strokeOpacity={0.45 - 0.25 * pulse}
                    />
                  )}
                </g>
              )
            })}

          {/* Compact arrow legend at bottom of SVG */}
          <g fontSize={15}>
            <line
              x1={88}
              y1={318}
              x2={122}
              y2={318}
              stroke={SIGMA_TONE}
              strokeWidth={3}
              opacity={showSigma ? 1 : 0.3}
            />
            <text x={130} y={323} fill={showSigma ? 'var(--fg)' : 'var(--fg-muted)'}>
              sigma (C to M)
            </text>

            <line
              x1={328}
              y1={318}
              x2={362}
              y2={318}
              stroke={PI_TONE}
              strokeWidth={3}
              opacity={showPi ? 1 : 0.3}
            />
            <text x={370} y={323} fill={showPi ? 'var(--fg)' : 'var(--fg-muted)'}>
              pi back donation (M to C)
            </text>
          </g>
        </svg>
      </div>

      <div className={styles.cards}>
        <article className={styles.card}>
          <h4 className={styles.cardTitle}>{`${carbonyl.displayFormula}: ${carbonyl.name}`}</h4>
          <dl className={styles.facts}>
            <dt>Shape</dt>
            <dd>{carbonyl.geometry}</dd>
            <dt>Oxidation state</dt>
            <dd>{`${carbonyl.metal}(${carbonyl.metalOxidationState})`}</dd>
            <dt>Total CO</dt>
            <dd>{String(carbonyl.totalCO)}</dd>
            <dt>Terminal CO</dt>
            <dd>{String(carbonyl.terminalCO)}</dd>
            <dt>Bridging CO</dt>
            <dd>{String(carbonyl.bridgingCO)}</dd>
            <dt>Metal-metal bond</dt>
            <dd>{carbonyl.hasMetalMetalBond ? `${carbonyl.metal}-${carbonyl.metal} bond` : 'None'}</dd>
          </dl>
        </article>

        <article className={styles.card}>
          <h4 className={styles.cardTitle}>Metal-CO bonding</h4>
          {readout.activeBondNotes.length > 0 ? (
            <ul className={styles.bondList}>
              {readout.activeBondNotes.map((note) => (
                <li key={note.kind} className={styles.bondItem}>
                  <span
                    className={styles.bondTag}
                    style={{
                      borderColor: note.kind === 'sigma' ? SIGMA_TONE : PI_TONE,
                      color: note.kind === 'sigma' ? SIGMA_TONE : PI_TONE,
                    }}
                  >
                    {note.label}
                  </span>
                  <span className={styles.bondDetail}>{note.detail}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.note}>
              Turn on sigma donation or pi back donation above to display electron-flow arrows on the M-CO bonds.
            </p>
          )}
          {readout.isSynergic && (
            <p className={styles.synergicNote}>
              Both donations reinforce each other: sigma donation increases electron density on the metal, enhancing pi back donation into CO.
            </p>
          )}
        </article>
      </div>

      <p className={styles.srOnly} aria-live="polite">
        {readout.liveSummary}
      </p>
    </div>
  )
}
