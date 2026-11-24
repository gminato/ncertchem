'use client'

import { useState } from 'react'
import { Segmented, Slider } from '@/components/controls'
import { CurvedArrow, benzeneVertices, deltaText } from '@/components/organic'
import type { SimulationProps } from '@/components/simulation/registry'
import {
  AMINE_SUBSTRATES,
  COUNTER_STATE_OPTIONS,
  DIAZONIUM_TEMP_RANGE,
  HCL_OPTIONS,
  evaluateDiazoniumLab,
  type AmineSubstrateId,
  type CounterIonState,
  type DiazoniumLabOutcome,
  type HclEquivalents,
} from '@/lib/chem/c12-u9-s7-diazonium-lab'
import styles from './diazonium-prep-and-stability-lab.module.css'

const PANEL_W = 372
const PANEL_H = 376

const FG = 'var(--fg)'
const MUTED = 'var(--fg-muted)'
const SURFACE = 'var(--surface)'
const RAISED = 'var(--surface-raised)'
const BORDER = 'var(--border)'
const ACCENT = 'var(--accent)'
const ACCENT_SOFT = 'var(--accent-soft)'
const N_TONE = 'var(--atom-n)'
const GLASS_WALL = 'var(--glass-wall)'
const GLASS_FILL = 'var(--glass-fill)'
const LIQUID = 'var(--liquid)'
const LIQUID_EDGE = 'var(--liquid-edge)'
const COOLANT = 'var(--coolant)'
const SUCCESS = 'var(--success)'
const SUCCESS_SOFT = 'var(--success-soft)'
const CAUTION = 'var(--caution)'
const CAUTION_SOFT = 'var(--caution-soft)'
const D_PLUS = 'var(--delta-plus)'
const D_MINUS = 'var(--delta-minus)'
const HIGHLIGHT = 'var(--highlight)'

const SUBSTRATE_SEGMENT_OPTIONS = AMINE_SUBSTRATES.map((s) => ({
  value: s.value,
  label: s.label,
}))

const HCL_SEGMENT_OPTIONS = HCL_OPTIONS.map((h) => ({
  value: h.value,
  label: h.label,
}))

const COUNTER_SEGMENT_OPTIONS = COUNTER_STATE_OPTIONS.map((c) => ({
  value: c.value,
  label: c.label,
}))

function tempToY(tempK: number): number {
  const frac = (tempK - DIAZONIUM_TEMP_RANGE.min) / (DIAZONIUM_TEMP_RANGE.max - DIAZONIUM_TEMP_RANGE.min)
  return 290 - frac * 212
}

function FlaskWorkbench({ outcome }: { outcome: DiazoniumLabOutcome }) {
  const { flaskVisual, temperatureK } = outcome
  const inWindow = flaskVisual.inDiazotisationWindow
  const mercuryTop = tempToY(temperatureK)
  const winTop = tempToY(DIAZONIUM_TEMP_RANGE.windowMax)
  const winBot = tempToY(DIAZONIUM_TEMP_RANGE.windowMin)

  const tempPillFill =
    inWindow ? SUCCESS_SOFT : temperatureK < DIAZONIUM_TEMP_RANGE.windowMin ? ACCENT_SOFT : CAUTION_SOFT
  const tempPillStroke =
    inWindow ? SUCCESS : temperatureK < DIAZONIUM_TEMP_RANGE.windowMin ? COOLANT : CAUTION
  const mercuryFill =
    temperatureK < DIAZONIUM_TEMP_RANGE.windowMin
      ? COOLANT
      : temperatureK <= DIAZONIUM_TEMP_RANGE.windowMax
        ? SUCCESS
        : D_PLUS

  const liquidFill =
    flaskVisual.liquidTone === 'bubbling'
      ? CAUTION_SOFT
      : flaskVisual.liquidTone === 'warm'
        ? ACCENT_SOFT
        : flaskVisual.liquidTone === 'slush'
          ? LIQUID
          : outcome.statusTone === 'success'
            ? SUCCESS_SOFT
            : ACCENT_SOFT

  const flaskBottomTag =
    outcome.statusKind === 'stable-cold'
      ? 'Clear cold solution (use now)'
      : outcome.statusKind === 'stable-rt'
        ? 'Water-insoluble BF₄⁻ ↓ (stable)'
        : outcome.statusKind === 'dry-hazard'
          ? 'Dry Cl⁻ solid: decomposes easily'
          : outcome.statusKind === 'hydrolysing'
            ? 'Warming: N₂↑ + phenol form'
            : outcome.statusKind === 'unstable-alkyl'
              ? 'Alkyl collapse: N₂↑ + C₂H₅OH'
              : outcome.statusKind === 'frozen'
                ? 'Frozen slush (< 273 K)'
                : outcome.statusKind === 'incomplete'
                  ? 'Incomplete (needs 2nd HCl)'
                  : 'No HNO₂ formed (0 HCl)'

  return (
    <svg
      viewBox={`0 0 ${PANEL_W} ${PANEL_H}`}
      role="img"
      aria-label={`Reaction flask and temperature bath at ${temperatureK} K: ${flaskBottomTag}`}
      className={styles.panelSvg}
      data-testid="diazonium-flask-svg"
    >
      <rect x={6} y={6} width={360} height={364} rx={12} fill={RAISED} stroke={BORDER} strokeWidth={1.3} />
      <text x={22} y={28} dominantBaseline="central" fontSize={16} fontWeight={700} fill={FG}>
        Reaction flask &amp; bath
      </text>

      <rect x={256} y={14} width={94} height={28} rx={14} fill={tempPillFill} stroke={tempPillStroke} strokeWidth={1.3} />
      <text x={303} y={28} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={FG}>
        {`${temperatureK} K`}
      </text>

      {/* Thermometer */}
      <rect x={36} y={66} width={14} height={234} rx={7} fill={SURFACE} stroke={GLASS_WALL} strokeWidth={1.5} />
      <rect
        x={31}
        y={winTop}
        width={24}
        height={winBot - winTop}
        rx={4}
        fill={SUCCESS_SOFT}
        stroke={SUCCESS}
        strokeWidth={1.3}
      />
      <rect x={40} y={mercuryTop} width={6} height={304 - mercuryTop} rx={3} fill={mercuryFill} />
      <circle cx={43} cy={310} r={14} fill={mercuryFill} stroke={GLASS_WALL} strokeWidth={1.5} />

      <text x={62} y={78} textAnchor="start" dominantBaseline="central" fontSize={15} fill={MUTED}>
        310 K
      </text>
      <text x={62} y={(winTop + winBot) / 2} textAnchor="start" dominantBaseline="central" fontSize={15} fontWeight={700} fill={SUCCESS}>
        273-278 K
      </text>
      <text x={62} y={290} textAnchor="start" dominantBaseline="central" fontSize={15} fill={MUTED}>
        268 K
      </text>

      {/* Bath vessel or dry support */}
      {flaskVisual.liquidTone === 'dry' ? (
        <rect x={172} y={316} width={172} height={14} rx={6} fill={SURFACE} stroke={D_PLUS} strokeWidth={1.4} />
      ) : (
        <g>
          <rect
            x={172}
            y={188}
            width={172}
            height={142}
            rx={10}
            fill={temperatureK > 278 ? CAUTION_SOFT : LIQUID}
            stroke={GLASS_WALL}
            strokeWidth={2}
          />
          <line
            x1={172}
            y1={200}
            x2={344}
            y2={200}
            stroke={temperatureK > 278 ? CAUTION : LIQUID_EDGE}
            strokeWidth={1.6}
          />
          {flaskVisual.hasIceBath && (
            <g>
              <rect x={180} y={206} width={20} height={16} rx={3} fill={SURFACE} stroke={COOLANT} strokeWidth={1.4} />
              <rect x={316} y={208} width={20} height={16} rx={3} fill={SURFACE} stroke={COOLANT} strokeWidth={1.4} />
              <rect x={182} y={294} width={18} height={16} rx={3} fill={SURFACE} stroke={COOLANT} strokeWidth={1.4} />
              <rect x={316} y={294} width={18} height={16} rx={3} fill={SURFACE} stroke={COOLANT} strokeWidth={1.4} />
            </g>
          )}
        </g>
      )}

      {/* Round-bottom flask centered at (258, 250) */}
      <path
        d="M 244 118 L 244 202 A 50 50 0 1 0 272 202 L 272 118 Z"
        fill={GLASS_FILL}
        stroke={GLASS_WALL}
        strokeWidth={2.2}
      />
      <ellipse cx={258} cy={118} rx={17} ry={4} fill={SURFACE} stroke={GLASS_WALL} strokeWidth={1.8} />

      {/* Contents inside flask */}
      {flaskVisual.hasDryCrystals ? (
        <g>
          <polygon points="226,282 290,282 276,256 240,256" fill={SURFACE} stroke={D_PLUS} strokeWidth={1.8} />
          <line x1={238} y1={244} x2={226} y2={226} stroke={D_PLUS} strokeWidth={2} strokeDasharray="4 3" />
          <line x1={258} y1={240} x2={258} y2={218} stroke={D_PLUS} strokeWidth={2} strokeDasharray="4 3" />
          <line x1={278} y1={244} x2={290} y2={226} stroke={D_PLUS} strokeWidth={2} strokeDasharray="4 3" />
          <rect x={212} y={74} width={92} height={28} rx={14} fill={CAUTION_SOFT} stroke={D_PLUS} strokeWidth={1.3} />
          <text x={258} y={88} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={D_PLUS}>
            Dry solid
          </text>
        </g>
      ) : (
        <g>
          <path d="M 211 258 A 48 48 0 0 0 305 258 Z" fill={liquidFill} stroke={LIQUID_EDGE} strokeWidth={1.5} />

          {flaskVisual.hasSlushCrystals && (
            <g fill={SURFACE} stroke={COOLANT} strokeWidth={1.4}>
              <polygon points="229,272 241,266 247,278 233,284" />
              <polygon points="265,276 279,268 285,282 269,288" />
            </g>
          )}

          {flaskVisual.hasPrecipitate && (
            <g>
              <path
                d="M 222 282 Q 258 308 294 282 L 282 292 Q 258 302 234 292 Z"
                fill={SUCCESS_SOFT}
                stroke={SUCCESS}
                strokeWidth={1.8}
              />
              <text x={258} y={272} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={SUCCESS}>
                BF₄⁻ ↓
              </text>
            </g>
          )}

          {flaskVisual.n2BubblesIntensity > 0 && (
            <g>
              <circle cx={243} cy={274} r={5} fill={SURFACE} stroke={D_PLUS} strokeWidth={1.5} />
              <circle cx={271} cy={266} r={5.5} fill={SURFACE} stroke={D_PLUS} strokeWidth={1.5} />
              <circle cx={258} cy={236} r={5} fill={SURFACE} stroke={D_PLUS} strokeWidth={1.5} />
              {flaskVisual.n2BubblesIntensity === 2 && (
                <>
                  <circle cx={253} cy={166} r={5.5} fill={SURFACE} stroke={D_PLUS} strokeWidth={1.5} />
                  <circle cx={265} cy={138} r={5} fill={SURFACE} stroke={D_PLUS} strokeWidth={1.5} />
                </>
              )}
              <text x={258} y={88} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={D_PLUS}>
                N₂↑ gas
              </text>
            </g>
          )}
        </g>
      )}

      <text x={186} y={350} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={FG}>
        {flaskBottomTag}
      </text>
    </svg>
  )
}

function ElectronicSchematic({ outcome }: { outcome: DiazoniumLabOutcome }) {
  const { flaskVisual, resonanceCount, statusKind } = outcome
  const mode = flaskVisual.schematicMode

  const badgeFill = resonanceCount === 4 ? SUCCESS_SOFT : CAUTION_SOFT
  const badgeStroke = resonanceCount === 4 ? SUCCESS : CAUTION

  return (
    <svg
      viewBox={`0 0 ${PANEL_W} ${PANEL_H}`}
      role="img"
      aria-label={`Resonance and electronics schematic: ${resonanceCount === 4 ? '4 contributors' : '0 ring forms'}`}
      className={styles.panelSvg}
      data-testid="diazonium-resonance-svg"
    >
      <rect x={6} y={6} width={360} height={364} rx={12} fill={RAISED} stroke={BORDER} strokeWidth={1.3} />
      <text x={20} y={28} dominantBaseline="central" fontSize={16} fontWeight={700} fill={FG}>
        Resonance &amp; charge
      </text>

      <rect x={232} y={14} width={122} height={28} rx={14} fill={badgeFill} stroke={badgeStroke} strokeWidth={1.3} />
      <text x={293} y={28} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={FG}>
        {resonanceCount === 4 ? '4 contributors' : '0 ring forms'}
      </text>

      <rect x={16} y={52} width={340} height={306} rx={10} fill={SURFACE} stroke={BORDER} strokeWidth={1.2} />

      {mode === 'resonance-4' && (() => {
        const cx = 92
        const cy = 224
        const R = 44
        const verts = benzeneVertices(R).map((p) => ({ x: cx + p.x, y: cy + p.y }))
        const yTop = cy - R
        const yN1 = yTop - 36
        const yN2 = yN1 - 42

        const bottomSummary =
          statusKind === 'dry-hazard'
            ? 'Dry lattice breaks despite 4 ring forms'
            : statusKind === 'hydrolysing'
              ? 'Warm > 278 K breaks C-N -> C₆H₅OH + N₂↑'
              : statusKind === 'stable-rt'
                ? 'BF₄⁻ lattice precipitates stable at 298 K'
                : statusKind === 'frozen'
                  ? '4 forms stabilise C₆H₅N₂⁺ at 273-278 K'
                  : '+1 dispersed: N, ortho C-2/C-6 & para C-4'

        const summaryColor =
          statusKind === 'dry-hazard' || statusKind === 'hydrolysing'
            ? D_PLUS
            : statusKind === 'frozen'
              ? CAUTION
              : SUCCESS

        return (
          <g>
            {/* Hybrid ring on left half */}
            <polygon
              points={verts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}
              fill="none"
              stroke={FG}
              strokeWidth={2.3}
              strokeLinejoin="round"
            />
            <circle cx={cx} cy={cy} r={R * 0.6} fill="none" stroke={ACCENT} strokeWidth={1.8} strokeDasharray="4 3" />

            {/* C-N and N-N partial multiple bonds */}
            <line x1={cx} y1={yTop} x2={cx} y2={yTop - 24} stroke={FG} strokeWidth={2.3} />
            <line x1={cx + 5} y1={yTop - 3} x2={cx + 5} y2={yTop - 21} stroke={ACCENT} strokeWidth={1.8} strokeDasharray="3 3" />
            <text x={cx} y={yN1} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fill={N_TONE}>
              N
            </text>
            <text x={cx - 18} y={yN1} textAnchor="end" dominantBaseline="central" fontSize={15} fontWeight={700} fill={D_PLUS}>
              {deltaText('δ+')}
            </text>

            <line x1={cx - 3} y1={yN1 - 12} x2={cx - 3} y2={yN2 + 12} stroke={FG} strokeWidth={2} />
            <line x1={cx + 3} y1={yN1 - 12} x2={cx + 3} y2={yN2 + 12} stroke={FG} strokeWidth={2} />
            <line x1={cx + 8} y1={yN1 - 12} x2={cx + 8} y2={yN2 + 12} stroke={ACCENT} strokeWidth={1.8} strokeDasharray="3 3" />
            <text x={cx} y={yN2} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fill={N_TONE}>
              N
            </text>
            <text x={cx + 18} y={yN2} textAnchor="start" dominantBaseline="central" fontSize={15} fontWeight={700} fill={D_MINUS}>
              {deltaText('δ−')}
            </text>

            {/* Highlighted o/p positions */}
            {[1, 3, 5].map((idx) => (
              <circle key={`d-${idx}`} cx={verts[idx].x} cy={verts[idx].y} r={11} fill={HIGHLIGHT} />
            ))}
            <text x={verts[1].x + 14} y={verts[1].y - 6} textAnchor="start" dominantBaseline="central" fontSize={15} fontWeight={700} fill={D_PLUS}>
              {deltaText('δ+')}
            </text>
            <text x={verts[3].x} y={verts[3].y + 20} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={D_PLUS}>
              {deltaText('δ+')}
            </text>
            <text x={verts[5].x - 14} y={verts[5].y - 6} textAnchor="end" dominantBaseline="central" fontSize={15} fontWeight={700} fill={D_PLUS}>
              {deltaText('δ+')}
            </text>

            <text x={verts[2].x + 14} y={verts[2].y + 4} textAnchor="start" dominantBaseline="central" fontSize={15} fill={MUTED}>
              m
            </text>
            <text x={verts[4].x - 14} y={verts[4].y + 4} textAnchor="end" dominantBaseline="central" fontSize={15} fill={MUTED}>
              m
            </text>

            {/* Right contributor pills I-IV */}
            {[
              { tag: 'I:  Inner N⁺≡N:', y: 72 },
              { tag: 'II: ortho C-2⁺', y: 128 },
              { tag: 'III: para C-4⁺', y: 184 },
              { tag: 'IV: ortho C-6⁺', y: 240 },
            ].map((item) => (
              <g key={item.tag}>
                <rect x={182} y={item.y} width={160} height={42} rx={8} fill={RAISED} stroke={BORDER} />
                <text x={262} y={item.y + 21} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fill={FG}>
                  {item.tag}
                </text>
              </g>
            ))}

            <text x={186} y={332} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={summaryColor}>
              {bottomSummary}
            </text>
          </g>
        )
      })()}

      {mode === 'alkyl-0' && (
        <g>
          <text x={186} y={84} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={FG}>
            Alkyldiazonium: trapped +1 charge
          </text>

          <text x={54} y={152} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={600} fill={FG}>
            CH₃
          </text>
          <line x1={76} y1={152} x2={100} y2={152} stroke={FG} strokeWidth={2.3} />
          <text x={122} y={152} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={FG}>
            CH₂
          </text>
          <rect x={102} y={172} width={40} height={24} rx={6} fill={CAUTION_SOFT} stroke={CAUTION} />
          <text x={122} y={184} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={CAUTION}>
            sp³
          </text>

          {/* Breaking C-N bond */}
          <line x1={144} y1={152} x2={190} y2={152} stroke={FG} strokeWidth={2.2} strokeDasharray="5 3" />
          <line x1={167} y1={128} x2={167} y2={176} stroke={D_PLUS} strokeWidth={2} strokeDasharray="3 3" />

          <text x={208} y={152} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fill={N_TONE}>
            N⁺
          </text>
          <line x1={226} y1={146} x2={250} y2={146} stroke={FG} strokeWidth={1.9} />
          <line x1={226} y1={152} x2={250} y2={152} stroke={FG} strokeWidth={2.1} />
          <line x1={226} y1={158} x2={250} y2={158} stroke={FG} strokeWidth={1.9} />
          <text x={268} y={152} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fill={N_TONE}>
            N:
          </text>
          <text x={316} y={152} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={D_PLUS}>
            -&gt; N₂↑
          </text>

          <CurvedArrow from={{ x: 164, y: 142 }} to={{ x: 198, y: 138 }} bend={0.5} gap={2} />

          <rect x={28} y={220} width={316} height={116} rx={10} fill={CAUTION_SOFT} stroke={CAUTION} strokeWidth={1.3} />
          <text x={186} y={246} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={D_PLUS}>
            0 ring resonance structures
          </text>
          <text x={186} y={278} textAnchor="middle" dominantBaseline="central" fontSize={15} fill={FG}>
            No π orbitals on sp³ carbon to share charge
          </text>
          <text x={186} y={308} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={CAUTION}>
            Collapses at once to C₂H₅OH + N₂↑
          </text>
        </g>
      )}

      {(mode === 'no-hno2' || mode === 'incomplete-hcl') && (
        <g>
          <text x={186} y={84} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={FG}>
            Stoichiometry check: 2 equiv HCl needed
          </text>

          <rect
            x={26}
            y={114}
            width={320}
            height={78}
            rx={10}
            fill={mode === 'incomplete-hcl' ? SUCCESS_SOFT : CAUTION_SOFT}
            stroke={mode === 'incomplete-hcl' ? SUCCESS : CAUTION}
            strokeWidth={1.4}
          />
          <text x={186} y={138} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={FG}>
            1st HCl: NaNO₂ + HCl -&gt; HNO₂ + NaCl
          </text>
          <text
            x={186}
            y={168}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={15}
            fontWeight={700}
            fill={mode === 'incomplete-hcl' ? SUCCESS : D_PLUS}
          >
            {mode === 'incomplete-hcl' ? 'Completed (HNO₂ generated)' : 'Blocked: 0 equiv HCl added'}
          </text>

          <rect x={26} y={212} width={320} height={78} rx={10} fill={CAUTION_SOFT} stroke={CAUTION} strokeWidth={1.4} />
          <text x={186} y={236} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={FG}>
            2nd HCl: protonates HNO₂ + adds Cl⁻
          </text>
          <text x={186} y={266} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={CAUTION}>
            Missing: select 2 equiv HCl to diazotise
          </text>

          <text x={186} y={328} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fill={MUTED}>
            {mode === 'no-hno2'
              ? 'Amine remains unreacted without HNO₂'
              : 'Diazotisation stays incomplete with 1 equiv'}
          </text>
        </g>
      )}
    </svg>
  )
}

export function DiazoniumPrepAndStabilityLab({ reducedMotion }: SimulationProps) {
  const [substrateId, setSubstrateId] = useState<AmineSubstrateId>('aniline')
  const [hclValue, setHclValue] = useState<`${HclEquivalents}`>('2')
  const [temperatureK, setTemperatureK] = useState<number>(DIAZONIUM_TEMP_RANGE.defaultK)
  const [counterState, setCounterState] = useState<CounterIonState>('aq-cl')

  const hclEquiv = Number(hclValue) as HclEquivalents
  const outcome = evaluateDiazoniumLab(substrateId, hclEquiv, temperatureK, counterState)

  const statusCardClass =
    outcome.statusTone === 'success'
      ? styles.cardSuccess
      : outcome.statusTone === 'danger'
        ? styles.cardDanger
        : outcome.statusTone === 'caution'
          ? styles.cardCaution
          : styles.cardAccent

  const inWindow = temperatureK >= DIAZONIUM_TEMP_RANGE.windowMin && temperatureK <= DIAZONIUM_TEMP_RANGE.windowMax
  const tempWindowLabel = inWindow
    ? 'Inside 273-278 K window'
    : temperatureK < DIAZONIUM_TEMP_RANGE.windowMin
      ? 'Below 273 K (slush)'
      : 'Above 278 K (warm)'

  const liveSummary = `${outcome.substrate.name} with 1 equiv NaNO₂ and ${outcome.hclEquiv} equiv HCl at ${outcome.temperatureK} K (${outcome.counterState}): ${outcome.statusLabel}. ${outcome.solubilityAndState}. Resonance contributors: ${outcome.resonanceCount}. Equation: ${outcome.equation}.`

  return (
    <div
      className={styles.sim}
      data-substrate={substrateId}
      data-hcl={hclEquiv}
      data-temp={outcome.temperatureK}
      data-state={counterState}
      data-reduced={reducedMotion ? 'true' : 'false'}
    >
      <div className={styles.controlsGrid}>
        <div className={styles.controlBlock}>
          <span className={styles.controlLabel}>Amine substrate</span>
          <Segmented<AmineSubstrateId>
            label="Amine substrate"
            options={SUBSTRATE_SEGMENT_OPTIONS}
            value={substrateId}
            onChange={setSubstrateId}
            className={styles.segmentedWrap}
          />
        </div>

        <div className={styles.controlBlock}>
          <span className={styles.controlLabel}>HCl equivalents (with 1 equiv NaNO₂)</span>
          <Segmented<`${HclEquivalents}`>
            label="HCl equivalents"
            options={HCL_SEGMENT_OPTIONS}
            value={hclValue}
            onChange={setHclValue}
            className={styles.segmentedWrap}
          />
        </div>

        <div className={styles.tempBlock}>
          <Slider
            label="Bath temperature"
            value={temperatureK}
            min={DIAZONIUM_TEMP_RANGE.min}
            max={DIAZONIUM_TEMP_RANGE.max}
            step={1}
            unit="K"
            onChange={setTemperatureK}
          />
          <div className={styles.tempHintRow}>
            <span className={`${styles.tempBadge} ${inWindow ? styles.tempBadgeWindow : ''}`}>
              {tempWindowLabel}
            </span>
            <div className={styles.tempPresetRow}>
              <button
                type="button"
                className={styles.presetBtn}
                onClick={() => setTemperatureK(275)}
              >
                275 K ice bath
              </button>
              <button
                type="button"
                className={styles.presetBtn}
                onClick={() => setTemperatureK(298)}
              >
                298 K room temp
              </button>
            </div>
          </div>
        </div>

        <div className={styles.controlBlock}>
          <span className={styles.controlLabel}>Counter-ion / state</span>
          <Segmented<CounterIonState>
            label="Counter-ion or physical state"
            options={COUNTER_SEGMENT_OPTIONS}
            value={counterState}
            onChange={setCounterState}
            className={styles.segmentedWrap}
          />
        </div>
      </div>

      <p className={styles.equationBar} data-testid="lab-equation">
        {outcome.equation}
      </p>

      <div className={styles.stage}>
        <div className={styles.stageGrid}>
          <FlaskWorkbench outcome={outcome} />
          <ElectronicSchematic outcome={outcome} />
        </div>
      </div>

      <div className={styles.readouts}>
        <article className={`${styles.card} ${statusCardClass}`}>
          <span className={styles.cardLabel}>Stability status</span>
          <p className={styles.cardValue} data-testid="lab-status">
            {outcome.statusLabel}
          </p>
        </article>

        <article className={styles.card}>
          <span className={styles.cardLabel}>Solubility &amp; physical state</span>
          <p className={styles.cardValue} data-testid="lab-solubility">
            {outcome.solubilityAndState}
          </p>
        </article>

        <article className={`${styles.card} ${outcome.resonanceCount === 4 ? styles.cardAccent : styles.cardCaution}`}>
          <span className={styles.cardLabel}>Resonance contributors</span>
          <p className={styles.cardValue} data-testid="lab-resonance">
            {outcome.resonanceCount === 4
              ? '4 contributors (ortho & para dispersal)'
              : '0 ring delocalisation'}
          </p>
          <p className={styles.cardBody}>{outcome.resonanceSummary}</p>
        </article>

        <article className={`${styles.card} ${styles.reasonCard}`}>
          <span className={styles.cardLabel}>Chemical reasoning</span>
          <p className={styles.cardBody} data-testid="lab-reason">
            {outcome.mechanisticNote}
          </p>
        </article>
      </div>

      <p className={styles.srOnly} aria-live="polite" data-testid="lab-live">
        {liveSummary}
      </p>
    </div>
  )
}
