'use client'

import { useMemo, useState } from 'react'
import { Segmented, Toggle } from '@/components/controls'
import { SimulationControls } from '@/components/simulation/Simulation'
import {
  evaluateWorkbench,
  getReagent,
  getSubstrate,
  WORKBENCH_REAGENTS,
  WORKBENCH_SUBSTRATES,
  type NitrousTempMode,
  type WorkbenchReagentId,
  type WorkbenchSubstrate,
  type WorkbenchSubstrateId,
} from '@/lib/chem/c12-u9-s5-workbench'
import styles from './amine-reaction-workbench.module.css'

const W = 580
const H = 420

const INK = 'var(--fg)'
const MUTED = 'var(--fg-muted)'
const SURFACE = 'var(--surface)'
const RAISED = 'var(--surface-raised)'
const BORDER = 'var(--border)'
const ATOM_N = 'var(--atom-n)'
const LONE_PAIR = 'var(--lone-pair)'
const LONE_EDGE = 'var(--lone-pair-edge)'
const ACCENT = 'var(--accent)'
const ACCENT_SOFT = 'var(--accent-soft)'
const SUCCESS = 'var(--success)'
const SUCCESS_SOFT = 'var(--success-soft)'
const CAUTION = 'var(--caution)'
const CAUTION_SOFT = 'var(--caution-soft)'
const HEAT = 'var(--heat)'
const COOLANT = 'var(--coolant)'
const GLASS_WALL = 'var(--glass-wall)'
const GLASS_FILL = 'var(--glass-fill)'
const LIQUID = 'var(--liquid)'
const LIQUID_EDGE = 'var(--liquid-edge)'
const PRECIPITATE = 'var(--precipitate)'
const BOND = 'var(--bond)'

function BenzeneHex({ cx, cy, r = 24 }: { cx: number; cy: number; r?: number }) {
  const pts = Array.from({ length: 6 }, (_, i) => {
    const a = ((i * 60) * Math.PI) / 180
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`
  }).join(' ')
  return (
    <g>
      <polygon points={pts} fill="none" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <circle cx={cx} cy={cy} r={r * 0.58} fill="none" stroke={INK} strokeWidth={1.5} strokeDasharray="4 3" />
    </g>
  )
}

function SubstrateStructure({ sub }: { sub: WorkbenchSubstrate }) {
  // Drawn inside left zone x: 16..196, y: 66..316
  return (
    <g>
      <rect x={16} y={66} width={180} height={248} rx={12} fill={RAISED} stroke={BORDER} strokeWidth={1.2} />
      <text x={106} y={92} textAnchor="middle" fontSize={16} fontWeight={700} fill={INK}>
        Substrate Amine
      </text>

      {sub.aromatic ? (
        <g>
          <BenzeneHex cx={72} cy={176} r={24} />
          <line x1={96} y1={176} x2={114} y2={176} stroke={BOND} strokeWidth={2.2} />
          <text x={128} y={182} textAnchor="middle" fontSize={19} fontWeight={700} fill={ATOM_N}>
            N
          </text>
          {/* Lone pair above N */}
          <ellipse cx={128} cy={150} rx={11} ry={7} fill={LONE_PAIR} fillOpacity={0.25} stroke={LONE_EDGE} strokeWidth={1.2} />
          <circle cx={124} cy={150} r={2.3} fill={LONE_EDGE} />
          <circle cx={132} cy={150} r={2.3} fill={LONE_EDGE} />
          {/* Two N-H bonds */}
          <line x1={139} y1={170} x2={156} y2={156} stroke={SUCCESS} strokeWidth={2.4} />
          <text x={168} y={160} textAnchor="middle" fontSize={16} fontWeight={700} fill={SUCCESS}>
            H
          </text>
          <line x1={139} y1={182} x2={156} y2={198} stroke={SUCCESS} strokeWidth={2.4} />
          <text x={168} y={208} textAnchor="middle" fontSize={16} fontWeight={700} fill={SUCCESS}>
            H
          </text>
        </g>
      ) : sub.nHydrogens === 2 ? (
        <g>
          <text x={58} y={182} textAnchor="middle" fontSize={16} fontWeight={600} fill={INK}>
            {sub.groupFormula}
          </text>
          <line x1={82} y1={176} x2={106} y2={176} stroke={BOND} strokeWidth={2.2} />
          <text x={120} y={182} textAnchor="middle" fontSize={19} fontWeight={700} fill={ATOM_N}>
            N
          </text>
          <ellipse cx={120} cy={150} rx={11} ry={7} fill={LONE_PAIR} fillOpacity={0.25} stroke={LONE_EDGE} strokeWidth={1.2} />
          <circle cx={116} cy={150} r={2.3} fill={LONE_EDGE} />
          <circle cx={124} cy={150} r={2.3} fill={LONE_EDGE} />
          <line x1={131} y1={170} x2={150} y2={156} stroke={SUCCESS} strokeWidth={2.4} />
          <text x={164} y={160} textAnchor="middle" fontSize={16} fontWeight={700} fill={SUCCESS}>
            H
          </text>
          <line x1={131} y1={182} x2={150} y2={198} stroke={SUCCESS} strokeWidth={2.4} />
          <text x={164} y={208} textAnchor="middle" fontSize={16} fontWeight={700} fill={SUCCESS}>
            H
          </text>
        </g>
      ) : sub.nHydrogens === 1 ? (
        <g>
          <text x={54} y={164} textAnchor="middle" fontSize={16} fontWeight={600} fill={INK}>
            C₂H₅
          </text>
          <line x1={76} y1={164} x2={98} y2={174} stroke={BOND} strokeWidth={2.2} />
          <text x={54} y={208} textAnchor="middle" fontSize={16} fontWeight={600} fill={INK}>
            C₂H₅
          </text>
          <line x1={76} y1={198} x2={98} y2={184} stroke={BOND} strokeWidth={2.2} />
          <text x={112} y={184} textAnchor="middle" fontSize={19} fontWeight={700} fill={ATOM_N}>
            N
          </text>
          <ellipse cx={112} cy={150} rx={11} ry={7} fill={LONE_PAIR} fillOpacity={0.25} stroke={LONE_EDGE} strokeWidth={1.2} />
          <circle cx={108} cy={150} r={2.3} fill={LONE_EDGE} />
          <circle cx={116} cy={150} r={2.3} fill={LONE_EDGE} />
          <line x1={124} y1={178} x2={150} y2={178} stroke={SUCCESS} strokeWidth={2.4} />
          <text x={164} y={184} textAnchor="middle" fontSize={16} fontWeight={700} fill={SUCCESS}>
            H
          </text>
        </g>
      ) : (
        <g>
          <text x={106} y={130} textAnchor="middle" fontSize={16} fontWeight={600} fill={INK}>
            C₂H₅
          </text>
          <line x1={106} y1={136} x2={106} y2={160} stroke={BOND} strokeWidth={2.2} />
          <text x={106} y={180} textAnchor="middle" fontSize={19} fontWeight={700} fill={ATOM_N}>
            N
          </text>
          <ellipse cx={106} cy={208} rx={11} ry={7} fill={LONE_PAIR} fillOpacity={0.25} stroke={LONE_EDGE} strokeWidth={1.2} />
          <circle cx={102} cy={208} r={2.3} fill={LONE_EDGE} />
          <circle cx={110} cy={208} r={2.3} fill={LONE_EDGE} />
          <line x1={94} y1={178} x2={70} y2={192} stroke={BOND} strokeWidth={2.2} />
          <text x={48} y={202} textAnchor="middle" fontSize={16} fontWeight={600} fill={INK}>
            C₂H₅
          </text>
          <line x1={118} y1={178} x2={142} y2={192} stroke={BOND} strokeWidth={2.2} />
          <text x={164} y={202} textAnchor="middle" fontSize={16} fontWeight={600} fill={INK}>
            C₂H₅
          </text>
        </g>
      )}

      <text x={106} y={258} textAnchor="middle" fontSize={16} fontWeight={700} fill={INK}>
        {sub.formula}
      </text>
      <text x={106} y={284} textAnchor="middle" fontSize={16} fontWeight={600} fill={sub.nHydrogens > 0 ? SUCCESS : CAUTION}>
        {`${sub.nHydrogens} N–H bond${sub.nHydrogens === 1 ? '' : 's'}`}
      </text>
    </g>
  )
}

function ReactionVessel({
  visual,
  reagentFormula,
  tempMode,
}: {
  visual: ReturnType<typeof evaluateWorkbench>['vesselVisual']
  reagentFormula: string
  tempMode: NitrousTempMode
}) {
  // Center zone x: 206..374, y: 66..316
  const cx = 290
  const tubeTop = 144
  const tubeH = 120
  const tubeW = 58
  const x0 = cx - tubeW / 2
  const r = tubeW / 2
  const bodyBottom = tubeTop + tubeH - r
  const liqTop = tubeTop + tubeH - 64

  const isIceBath = visual === 'ice-bath-diazonium'
  const isWarm = visual === 'odour-waves' || (visual === 'n2-bubbles' && tempMode === 'warm')
  const hasBubbles = visual === 'n2-bubbles'
  const hasOdour = visual === 'odour-waves'
  const hasPrecipitate = visual === 'hinsberg-precipitate' || visual === 'amide-trapped'
  const isDissolved = visual === 'hinsberg-dissolved' || visual === 'amide-clean'

  return (
    <g>
      <rect x={206} y={66} width={168} height={248} rx={12} fill={SURFACE} stroke={BORDER} strokeWidth={1.2} />
      <text x={cx} y={92} textAnchor="middle" fontSize={16} fontWeight={700} fill={ACCENT}>
        Reaction Vessel
      </text>
      <text x={cx} y={116} textAnchor="middle" fontSize={16} fontWeight={600} fill={MUTED}>
        {reagentFormula}
      </text>

      {/* Ice bath backdrop */}
      {isIceBath && (
        <g>
          <rect x={222} y={214} width={136} height={58} rx={10} fill={COOLANT} fillOpacity={0.22} stroke={COOLANT} strokeWidth={1.8} />
          <rect x={230} y={226} width={18} height={18} rx={3} fill={SURFACE} stroke={COOLANT} strokeWidth={1.2} />
          <rect x={332} y={226} width={18} height={18} rx={3} fill={SURFACE} stroke={COOLANT} strokeWidth={1.2} />
        </g>
      )}

      {/* Odour waves */}
      {hasOdour && (
        <g>
          <path d="M 272 140 Q 266 130 274 122" fill="none" stroke={HEAT} strokeWidth={2.2} strokeLinecap="round" />
          <path d="M 290 138 Q 284 128 292 120" fill="none" stroke={HEAT} strokeWidth={2.2} strokeLinecap="round" />
          <path d="M 308 140 Q 302 130 310 122" fill="none" stroke={HEAT} strokeWidth={2.2} strokeLinecap="round" />
        </g>
      )}

      {/* Liquid inside tube */}
      <path
        d={`M ${x0 + 3} ${liqTop} L ${x0 + 3} ${bodyBottom} A ${r - 3} ${r - 3} 0 0 0 ${x0 + tubeW - 3} ${bodyBottom} L ${x0 + tubeW - 3} ${liqTop} Z`}
        fill={isDissolved ? SUCCESS_SOFT : LIQUID}
      />
      <line x1={x0 + 3} y1={liqTop} x2={x0 + tubeW - 3} y2={liqTop} stroke={isDissolved ? SUCCESS : LIQUID_EDGE} strokeWidth={1.5} />

      {/* Precipitate */}
      {hasPrecipitate && (
        <g>
          <path d="M 265 240 Q 290 262 315 240 L 310 250 Q 290 264 270 250 Z" fill={PRECIPITATE} stroke={CAUTION} strokeWidth={1.2} />
          <circle cx={278} cy={244} r={3.5} fill={PRECIPITATE} stroke={CAUTION} strokeWidth={1} />
          <circle cx={292} cy={248} r={4} fill={PRECIPITATE} stroke={CAUTION} strokeWidth={1} />
          <circle cx={304} cy={243} r={3.5} fill={PRECIPITATE} stroke={CAUTION} strokeWidth={1} />
        </g>
      )}

      {/* Rising N2 bubbles */}
      {hasBubbles && (
        <g>
          <circle cx={280} cy={234} r={4.5} fill="var(--bubble-fill)" stroke={ACCENT} strokeWidth={1.2} />
          <circle cx={296} cy={214} r={5} fill="var(--bubble-fill)" stroke={ACCENT} strokeWidth={1.2} />
          <circle cx={284} cy={190} r={4.5} fill="var(--bubble-fill)" stroke={ACCENT} strokeWidth={1.2} />
          <circle cx={298} cy={162} r={4} fill="var(--bubble-fill)" stroke={ACCENT} strokeWidth={1.2} />
          <circle cx={288} cy={134} r={3.8} fill="var(--bubble-fill)" stroke={ACCENT} strokeWidth={1.2} />
        </g>
      )}

      {/* Test tube glass */}
      <path
        d={`M ${x0} ${tubeTop} L ${x0} ${bodyBottom} A ${r} ${r} 0 0 0 ${x0 + tubeW} ${bodyBottom} L ${x0 + tubeW} ${tubeTop}`}
        fill={GLASS_FILL}
        stroke={GLASS_WALL}
        strokeWidth={2.2}
      />
      <line x1={x0 - 5} y1={tubeTop} x2={x0 + tubeW + 5} y2={tubeTop} stroke={GLASS_WALL} strokeWidth={3} strokeLinecap="round" />

      {/* Flame if warm */}
      {isWarm && <path d="M 290 268 Q 280 282 290 290 Q 300 282 290 268 Z" fill={HEAT} />}

      {/* Cross if no reaction */}
      {visual === 'no-reaction' && (
        <g stroke={CAUTION} strokeWidth={3} strokeLinecap="round">
          <line x1={276} y1={194} x2={304} y2={222} />
          <line x1={304} y1={194} x2={276} y2={222} />
        </g>
      )}

      {/* Vessel phase label */}
      <text x={cx} y={304} textAnchor="middle" fontSize={16} fontWeight={700} fill={visual === 'no-reaction' ? CAUTION : INK}>
        {isIceBath
          ? '273–278 K'
          : hasBubbles
            ? 'N₂ gas bubbles'
            : hasOdour
              ? 'Foul odour'
              : hasPrecipitate
                ? 'Solid present'
                : visual === 'hinsberg-dissolved'
                  ? 'Clear solution'
                  : visual === 'no-reaction'
                    ? 'Unreacted'
                    : visual === 'different-pathway'
                      ? 'No N₂⁺ salt'
                      : 'Reaction proceeds'}
      </text>
    </g>
  )
}

export function AmineReactionWorkbench() {
  const [substrateId, setSubstrateId] = useState<WorkbenchSubstrateId>('ethanamine')
  const [reagentId, setReagentId] = useState<WorkbenchReagentId>('hinsberg')
  const [pyridineScavenger, setPyridineScavenger] = useState(true)
  const [nitrousTemp, setNitrousTemp] = useState<NitrousTempMode>('cold')
  const [addAlkali, setAddAlkali] = useState(false)

  const substrate = useMemo(() => getSubstrate(substrateId), [substrateId])
  const reagent = useMemo(() => getReagent(reagentId), [reagentId])
  const outcome = useMemo(
    () => evaluateWorkbench(substrateId, reagentId, { pyridineScavenger, nitrousTemp, addAlkali }),
    [substrateId, reagentId, pyridineScavenger, nitrousTemp, addAlkali]
  )

  const showPyridineToggle =
    (reagentId === 'acylation' && substrateId !== 'aniline') || reagentId === 'benzoylation'
  const showTempControl = reagentId === 'nitrous'
  const showAlkaliToggle = reagentId === 'hinsberg'

  const ariaSummary = `${substrate.name} (${substrate.amineClass}, ${substrate.nHydrogens} N-H bonds) with ${reagent.name}: ${outcome.statusLabel}. Product: ${outcome.productName} (${outcome.productFormula}). ${outcome.labSignal}`

  const badgeTone =
    outcome.statusKind === 'positive'
      ? styles.badgePositive
      : outcome.statusKind === 'partial' || outcome.statusKind === 'caution'
        ? styles.badgeCaution
        : styles.badgeNone

  return (
    <div className={styles.root} data-testid="amine-reaction-workbench">
      <div className={styles.layout}>
        <figure className={styles.stage}>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label={ariaSummary}
            className={styles.drawing}
            data-testid="amine-workbench-drawing"
          >
            <rect x={0} y={0} width={W} height={H} rx={14} fill={SURFACE} />

            {/* Top banner */}
            <text x={20} y={36} fontSize={18} fontWeight={700} fill={INK}>
              {`${substrate.name} + ${reagent.name}`}
            </text>
            <rect x={442} y={14} width={120} height={28} rx={14} fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth={1.2} />
            <text x={502} y={34} textAnchor="middle" fontSize={16} fontWeight={600} fill={ACCENT}>
              {`Sec. ${reagent.section}`}
            </text>
            <line x1={16} y1={52} x2={564} y2={52} stroke={BORDER} strokeWidth={1.2} />

            {/* Left: Substrate */}
            <SubstrateStructure sub={substrate} />

            {/* Center: Vessel */}
            <ReactionVessel
              visual={outcome.vesselVisual}
              reagentFormula={reagent.reagentFormula}
              tempMode={nitrousTemp}
            />

            {/* Right: Product card */}
            <rect
              x={384}
              y={66}
              width={180}
              height={248}
              rx={12}
              fill={
                outcome.statusKind === 'positive'
                  ? SUCCESS_SOFT
                  : outcome.statusKind === 'none'
                    ? RAISED
                    : CAUTION_SOFT
              }
              stroke={
                outcome.statusKind === 'positive'
                  ? SUCCESS
                  : outcome.statusKind === 'none'
                    ? BORDER
                    : CAUTION
              }
              strokeWidth={1.5}
            />
            <text x={474} y={92} textAnchor="middle" fontSize={16} fontWeight={700} fill={INK}>
              {outcome.reacts ? 'Product Outcome' : 'No Reaction'}
            </text>

            {outcome.isAromaticProduct && outcome.reacts ? (
              <g>
                <BenzeneHex cx={474} cy={154} r={24} />
                <text x={474} y={210} textAnchor="middle" fontSize={15} fontWeight={700} fill={INK}>
                  {outcome.productFormula.length > 16
                    ? outcome.productFormula.replace('(C₂H₅)', '(Et)').replace('(C₆H₅)', '(Ph)')
                    : outcome.productFormula}
                </text>
              </g>
            ) : (
              <text x={474} y={178} textAnchor="middle" fontSize={17} fontWeight={700} fill={outcome.reacts ? INK : MUTED}>
                {outcome.productFormula}
              </text>
            )}

            <text x={474} y={252} textAnchor="middle" fontSize={16} fontWeight={600} fill={outcome.reacts ? SUCCESS : CAUTION}>
              {outcome.statusKind === 'positive'
                ? 'Positive'
                : outcome.statusKind === 'partial'
                  ? 'Partial Yield'
                  : outcome.statusKind === 'caution'
                    ? 'Check Condition'
                    : 'Negative'}
            </text>

            <text x={474} y={288} textAnchor="middle" fontSize={15} fill={MUTED}>
              {outcome.byProducts === 'None'
                ? 'No by-product'
                : outcome.byProducts.length > 18
                  ? 'See by-product below'
                  : `+ ${outcome.byProducts}`}
            </text>

            {/* Bottom balanced equation bar */}
            <rect x={16} y={332} width={548} height={72} rx={10} fill={RAISED} stroke={BORDER} strokeWidth={1.2} />
            <text
              x={290}
              y={362}
              textAnchor="middle"
              fontSize={outcome.equation.length > 52 ? 14.5 : 16}
              fontWeight={700}
              fill={INK}
            >
              {outcome.equation}
            </text>
            <text x={290} y={390} textAnchor="middle" fontSize={16} fill={MUTED}>
              {outcome.highlightHalideOrder
                ? `Halide reactivity: ${outcome.highlightHalideOrder}`
                : `By-product: ${outcome.byProducts}`}
            </text>
          </svg>
        </figure>

        <div className={styles.panel}>
          <div className={styles.badgeRow}>
            <span className={styles.chip} data-testid="workbench-class">
              {`${substrate.amineClass} ${substrate.aromatic ? 'Aromatic' : 'Aliphatic'}`}
            </span>
            <span className={styles.chip} data-testid="workbench-nh-count">
              {`${substrate.nHydrogens} N–H bonds`}
            </span>
          </div>

          <p className={`${styles.statusBadge} ${badgeTone}`} data-testid="workbench-status">
            {outcome.statusLabel}
          </p>

          <dl className={styles.facts}>
            <dt>Product</dt>
            <dd data-testid="workbench-product">
              {outcome.productName} ({outcome.productFormula})
            </dd>
            <dt>Observable Lab Signal</dt>
            <dd>{outcome.labSignal}</dd>
            <dt>Mechanistic Reason</dt>
            <dd>{outcome.mechanismReason}</dd>
          </dl>

          <p className={styles.srOnly} aria-live="polite" data-testid="workbench-live">
            {ariaSummary}
          </p>
        </div>
      </div>

      <SimulationControls>
        <div className={styles.controls}>
          <div className={styles.controlBlock}>
            <span className={styles.controlLabel}>Substrate Amine</span>
            <div className={styles.buttonGrid} role="radiogroup" aria-label="Substrate Amine">
              {WORKBENCH_SUBSTRATES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  role="radio"
                  aria-checked={substrateId === s.id}
                  className={`${styles.choiceBtn} ${substrateId === s.id ? styles.choiceActive : ''}`}
                  onClick={() => setSubstrateId(s.id)}
                >
                  {s.shortLabel}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.controlBlock}>
            <span className={styles.controlLabel}>Reagent / Diagnostic Test</span>
            <div className={styles.buttonGrid} role="radiogroup" aria-label="Reagent System">
              {WORKBENCH_REAGENTS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  role="radio"
                  aria-checked={reagentId === r.id}
                  className={`${styles.choiceBtn} ${reagentId === r.id ? styles.choiceActive : ''}`}
                  onClick={() => setReagentId(r.id)}
                >
                  {`${r.name} (${r.shortLabel})`}
                </button>
              ))}
            </div>
          </div>

          {(showPyridineToggle || showTempControl || showAlkaliToggle) && (
            <div className={styles.contextBar}>
              {showPyridineToggle && (
                <Toggle
                  label="Pyridine Base Scavenger (removes HCl)"
                  checked={pyridineScavenger}
                  onChange={setPyridineScavenger}
                />
              )}
              {showTempControl && (
                <Segmented
                  label="Reaction Temperature"
                  value={nitrousTemp}
                  onChange={setNitrousTemp}
                  options={[
                    { value: 'cold', label: '273–278 K (Ice Bath)' },
                    { value: 'warm', label: '300 K (Warm)' },
                  ]}
                />
              )}
              {showAlkaliToggle && (
                <Toggle
                  label="Add Aqueous Alkali (KOH)"
                  checked={addAlkali}
                  onChange={setAddAlkali}
                />
              )}
            </div>
          )}
        </div>
      </SimulationControls>
    </div>
  )
}
