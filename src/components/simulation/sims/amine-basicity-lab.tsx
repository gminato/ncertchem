'use client'

import { useState } from 'react'
import { Segmented } from '@/components/controls'
import { SimulationControls } from '@/components/simulation/Simulation'
import type { SimulationProps } from '@/components/simulation/registry'
import {
  SUBSTITUTED_ANILINES,
  evaluateExtraction,
  getSeriesItems,
  getSubstitutedAniline,
  type ComparatorSpecies,
  type ExtractionAmineId,
  type ExtractionStepId,
  type LabMode,
  type PhaseMode,
  type SeriesId,
  type SubstituentId,
  type SubstitutedAnilineCase,
} from '@/lib/chem/c12-u9-s4-basicity'
import styles from './amine-basicity-lab.module.css'

const FONT = 'var(--font-sans)'
const MONO = 'var(--font-mono)'

/** Flat-top hexagon so horizontal substituents bond cleanly to vertices at (cx +/- r, cy). */
function hexPoints(cx: number, cy: number, r: number): [number, number][] {
  const pts: [number, number][] = []
  for (let i = 0; i < 6; i++) {
    const a = (i * 60 * Math.PI) / 180
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)])
  }
  return pts
}

function WaterBubble({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={20} fill="var(--liquid)" stroke="var(--liquid-edge)" strokeWidth={1.6} />
      <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
        OH₂
      </text>
    </g>
  )
}

function AliphaticSpeciesSvg({
  species,
  phase,
}: {
  species: ComparatorSpecies
  phase: PhaseMode
}) {
  const cx = 230
  const cy = 186
  const isEthyl = species.entry.group === 'ethyl'
  const rLabel = species.alkylLabel
  const hCount = species.cationHBonds
  const rCount = species.alkylCount

  // Positions for 4 tetrahedral-projected slots around N+: top, right, bottom, left
  const slots: { x: number; y: number; wx: number; wy: number }[] = [
    { x: cx, y: cy - 66, wx: cx, wy: cy - 114 },
    { x: cx + 76, y: cy, wx: cx + 132, wy: cy },
    { x: cx, y: cy + 66, wx: cx, wy: cy + 114 },
    { x: cx - 76, y: cy, wx: cx - 132, wy: cy },
  ]

  // Assign R groups to bottom/left/right first, H-bonds to top/left/right/bottom
  const rIndices =
    rCount === 0 ? [] : rCount === 1 ? [2] : rCount === 2 ? [2, 3] : [1, 2, 3]
  const hIndices = [0, 1, 2, 3].filter((idx) => !rIndices.includes(idx)).slice(0, hCount)

  return (
    <svg
      viewBox="0 0 460 360"
      role="img"
      aria-label={`${species.entry.name} (${species.cationFormula}) in ${phase} phase`}
      className={styles.drawing}
      data-testid="basicity-species-svg"
    >
      <defs>
        <marker
          id="sim-arrow-fwd"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--fwd)" />
        </marker>
      </defs>

      {/* Header bar inside SVG */}
      <text x={18} y={28} fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        {species.cationFormula}
      </text>
      <text x={442} y={28} textAnchor="end" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
        {phase === 'aqueous' ? `pKb = ${species.entry.printed}` : `Gas rank #${species.rank}`}
      </text>

      {/* Steric crowding halo for bulky ethyl groups in aqueous phase */}
      {phase === 'aqueous' && isEthyl && rCount > 0 && (
        <ellipse
          cx={cx}
          cy={cy + 34}
          rx={rCount >= 2 ? 112 : 76}
          ry={56}
          fill="var(--caution-soft)"
          stroke="var(--caution)"
          strokeWidth={1.5}
          strokeDasharray="5 4"
        />
      )}

      {/* Hydration shell ring in aqueous phase */}
      {phase === 'aqueous' && (
        <circle
          cx={cx}
          cy={cy}
          r={48}
          fill="var(--liquid)"
          fillOpacity={0.22 + hCount * 0.05}
        />
      )}

      {/* Central N+ */}
      <circle cx={cx} cy={cy} r={24} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth={1.8} />
      <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
        N⁺
      </text>

      {/* Alkyl groups with +I inductive arrows */}
      {rIndices.map((idx) => {
        const s = slots[idx]
        const dx = cx - s.x
        const dy = cy - s.y
        const len = Math.hypot(dx, dy)
        const ux = dx / len
        const uy = dy / len
        const x1 = s.x + ux * 26
        const y1 = s.y + uy * 26
        const x2 = cx - ux * 28
        const y2 = cy - uy * 28
        return (
          <g key={`r-${idx}`}>
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="var(--fwd)"
              strokeWidth={2.8}
              markerEnd="url(#sim-arrow-fwd)"
            />
            <rect
              x={s.x - 32}
              y={s.y - 16}
              width={64}
              height={32}
              rx={16}
              fill="var(--surface-raised)"
              stroke="var(--fwd)"
              strokeWidth={1.4}
            />
            <text
              x={s.x}
              y={s.y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={16}
              fontWeight={700}
              fontFamily={FONT}
              fill="var(--fg)"
            >
              {rLabel}
            </text>
          </g>
        )
      })}

      {/* N-H protons and optional H2O hydration */}
      {hIndices.map((idx) => {
        const s = slots[idx]
        const dx = s.x - cx
        const dy = s.y - cy
        const len = Math.hypot(dx, dy)
        const ux = dx / len
        const uy = dy / len
        return (
          <g key={`h-${idx}`}>
            <line
              x1={cx + ux * 24}
              y1={cy + uy * 24}
              x2={s.x - ux * 16}
              y2={s.y - uy * 16}
              stroke="var(--bond)"
              strokeWidth={2.4}
            />
            <text
              x={s.x}
              y={s.y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={17}
              fontWeight={700}
              fontFamily={FONT}
              fill="var(--fg)"
            >
              H
            </text>
            {phase === 'aqueous' && (
              <g>
                <line
                  x1={s.x + ux * 16}
                  y1={s.y + uy * 16}
                  x2={s.wx - ux * 22}
                  y2={s.wy - uy * 22}
                  stroke="var(--accent)"
                  strokeWidth={2.4}
                  strokeDasharray="4 3"
                />
                <WaterBubble x={s.wx} y={s.wy} />
              </g>
            )}
          </g>
        )
      })}

      {/* Bottom status caption */}
      <rect x={16} y={320} width={428} height={30} rx={8} fill="var(--surface-raised)" />
      <text x={230} y={340} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
        {phase === 'aqueous'
          ? `${rCount} alkyl (+I)  |  ${hCount} N−H···OH₂ H-bonds${isEthyl && rCount > 0 ? '  |  ethyl steric bulk' : ''}`
          : `Gas phase (no H₂O): ${rCount} alkyl +I push${rCount === 1 ? '' : 'es'} alone`}
      </text>
    </svg>
  )
}

function ArylSpeciesSvg({ species }: { species: ComparatorSpecies }) {
  const isSpacer = species.entry.group === 'aralkyl'
  const isAmmonia = species.entry.group === 'ammonia'
  if (isAmmonia) {
    return <AliphaticSpeciesSvg species={species} phase="aqueous" />
  }

  const ringCx = isSpacer ? 132 : 170
  const ringCy = 186
  const pts = hexPoints(ringCx, ringCy, 56)
  const poly = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')

  const nLabel =
    species.entry.name === 'N,N-Dimethylaniline'
      ? 'N(CH₃)₂'
      : species.entry.name === 'N-Methylaniline'
        ? 'NHCH₃'
        : 'NH₂'

  return (
    <svg
      viewBox="0 0 460 360"
      role="img"
      aria-label={`${species.entry.name} resonance and lone-pair availability`}
      className={styles.drawing}
      data-testid="basicity-species-svg"
    >
      <defs>
        <marker
          id="sim-arrow-e"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--e-arrow)" />
        </marker>
      </defs>

      <text x={18} y={28} fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        {species.entry.name}
      </text>
      <text x={442} y={28} textAnchor="end" fontSize={16} fontWeight={700} fontFamily={MONO} fill="var(--accent)">
        pKb = {species.entry.printed}
      </text>

      {/* Benzene ring */}
      <polygon points={poly} fill="none" stroke="var(--fg)" strokeWidth={2.4} strokeLinejoin="round" />
      <circle cx={ringCx} cy={ringCy} r={35} fill="none" stroke="var(--pi-lobe)" strokeWidth={2} strokeDasharray="5 3" />

      {isSpacer ? (
        <g>
          {/* Ring - CH2 - NH2 */}
          <line x1={ringCx + 56} y1={ringCy} x2={228} y2={ringCy} stroke="var(--fg)" strokeWidth={2.6} />
          <rect x={230} y={ringCy - 22} width={76} height={44} rx={8} fill="var(--caution-soft)" stroke="var(--caution)" strokeWidth={1.6} />
          <text x={268} y={ringCy} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--caution)">
            −CH₂−
          </text>
          <line x1={308} y1={ringCy} x2={346} y2={ringCy} stroke="var(--fg)" strokeWidth={2.6} />
          <text x={384} y={ringCy} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
            N̈H₂
          </text>
          <text x={268} y={136} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--caution)">
            sp³ barrier blocks π overlap
          </text>
        </g>
      ) : (
        <g>
          {/* Direct attachment: Ring - N */}
          <line x1={ringCx + 56} y1={ringCy} x2={264} y2={ringCy} stroke="var(--fg)" strokeWidth={2.6} />
          <text x={312} y={ringCy} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
            {nLabel}
          </text>
          {/* Lone pair delocalisation arc into benzene ring */}
          <path
            d="M 284 162 Q 232 108 182 146"
            fill="none"
            stroke="var(--e-arrow)"
            strokeWidth={2.4}
            strokeDasharray="5 3"
            markerEnd="url(#sim-arrow-e)"
          />
          <text x={294} y={114} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--e-arrow)">
            Lone pair delocalised into ring
          </text>
          <text x={312} y={244} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--rev)">
            5 forms → 2 Kekulé on H⁺
          </text>
        </g>
      )}

      <rect x={16} y={320} width={428} height={30} rx={8} fill="var(--surface-raised)" />
      <text x={230} y={340} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
        {isSpacer
          ? 'Localised N lone pair: basicity matches NH₃ (4.75)'
          : `Resonance forms: ${species.resonanceBase} (free base) vs ${species.resonanceCation} (cation)`}
      </text>
    </svg>
  )
}

function SubstitutedAnilineSvg({ item }: { item: SubstitutedAnilineCase }) {
  const cx = 230
  const cy = 186
  const pts = hexPoints(cx, cy, 56)
  const poly = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  const isReleasing = item.effectClass === 'releasing'
  const isWithdrawing = item.effectClass === 'withdrawing'
  const tone = isReleasing ? 'var(--fwd)' : isWithdrawing ? 'var(--rev)' : 'var(--accent)'

  return (
    <svg
      viewBox="0 0 460 360"
      role="img"
      aria-label={`${item.exampleName} (${item.productFormula}): ${item.relativeLabel}`}
      className={styles.drawing}
      data-testid="basicity-species-svg"
    >
      <defs>
        <marker id="sub-arrow-fwd" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--fwd)" />
        </marker>
        <marker id="sub-arrow-rev" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--rev)" />
        </marker>
      </defs>

      <text x={18} y={24} fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        {item.exampleName}
      </text>
      <text x={18} y={46} fontSize={15} fontWeight={700} fontFamily={FONT} fill={tone}>
        {item.effectTags}
      </text>

      {/* Substituent on left (para position) */}
      <line x1={cx - 56} y1={cy} x2={120} y2={cy} stroke="var(--fg)" strokeWidth={2.6} />
      <rect x={24} y={cy - 20} width={96} height={40} rx={10} fill="var(--surface-raised)" stroke={tone} strokeWidth={1.8} />
      <text x={72} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill={tone}>
        {item.substituentFormula}
      </text>

      {/* Benzene ring */}
      <polygon points={poly} fill="none" stroke="var(--fg)" strokeWidth={2.4} strokeLinejoin="round" />
      <circle cx={cx} cy={cy} r={35} fill="none" stroke="var(--pi-lobe)" strokeWidth={2} strokeDasharray="5 3" />

      {/* -NH2 on right */}
      <line x1={cx + 56} y1={cy} x2={336} y2={cy} stroke="var(--fg)" strokeWidth={2.6} />
      <circle
        cx={378}
        cy={cy}
        r={isReleasing ? 32 : isWithdrawing ? 22 : 27}
        fill={isReleasing ? 'var(--success-soft)' : isWithdrawing ? 'var(--surface-raised)' : 'var(--accent-soft)'}
        stroke={tone}
        strokeWidth={1.6}
      />
      <text x={378} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
        N̈H₂
      </text>

      {/* Electron flow arrow */}
      {isReleasing && (
        <g>
          <line x1={124} y1={110} x2={336} y2={110} stroke="var(--fwd)" strokeWidth={2.8} markerEnd="url(#sub-arrow-fwd)" />
          <text x={230} y={96} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fwd)">
            Pushes e⁻ density toward −NH₂
          </text>
        </g>
      )}
      {isWithdrawing && (
        <g>
          <line x1={336} y1={110} x2={124} y2={110} stroke="var(--rev)" strokeWidth={2.8} markerEnd="url(#sub-arrow-rev)" />
          <text x={230} y={96} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--rev)">
            Pulls e⁻ density away from −NH₂
          </text>
        </g>
      )}
      {!isReleasing && !isWithdrawing && (
        <text x={230} y={102} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
          Reference unsubstituted aniline (pKb = 9.38)
        </text>
      )}

      <rect x={16} y={320} width={428} height={30} rx={8} fill="var(--surface-raised)" />
      <text x={230} y={340} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill={tone}>
        {item.relativeLabel}
      </text>
    </svg>
  )
}

function ExtractionFunnelSvg({
  amineId,
  stepId,
}: {
  amineId: ExtractionAmineId
  stepId: ExtractionStepId
}) {
  const outcome = evaluateExtraction(amineId, stepId)
  const isNeutral = stepId === 'neutral'
  const isHcl = stepId === 'hcl'
  const isNaoh = stepId === 'naoh'

  return (
    <svg
      viewBox="0 0 460 360"
      role="img"
      aria-label={`Separating funnel for ${outcome.amineName}: ${outcome.reagentLabel}`}
      className={styles.drawing}
      data-testid="extraction-funnel-svg"
    >
      <text x={18} y={26} fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Ether / Water Extraction
      </text>
      <text x={442} y={26} textAnchor="end" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
        {outcome.reagentLabel}
      </text>

      {/* Funnel outline (top cone + neck + stopcock) */}
      {/* Top ether layer (amber tint) */}
      <path
        d="M 88 78 L 232 78 L 216 144 L 104 144 Z"
        fill="var(--caution-soft)"
        stroke="var(--caution)"
        strokeWidth={1.2}
      />
      {/* Bottom aqueous layer (blue tint, drained on step 3) */}
      <path
        d="M 104 144 L 216 144 L 172 216 L 148 216 Z"
        fill={isNaoh ? 'var(--surface-raised)' : 'var(--liquid)'}
        stroke={isNaoh ? 'var(--border)' : 'var(--liquid-edge)'}
        strokeWidth={1.2}
      />
      {/* Outer glass wall */}
      <path
        d="M 140 50 L 180 50 L 180 64 L 236 74 L 172 216 L 172 246 L 148 246 L 148 216 L 84 74 L 140 64 Z"
        fill="none"
        stroke="var(--glass)"
        strokeWidth={2.6}
        strokeLinejoin="round"
      />
      {/* Stopcock */}
      <rect x={136} y={224} width={48} height={10} rx={4} fill="var(--fg-muted)" />

      {/* Solute chips inside funnel */}
      {/* Neutral organic R'-H always stays in Ether top layer */}
      <rect x={106} y={86} width={108} height={24} rx={12} fill="var(--surface)" stroke="var(--caution)" strokeWidth={1.3} />
      <text x={160} y={102} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        R′−H
      </text>

      {/* Free amine in ether layer during step 1 */}
      {isNeutral && (
        <g>
          <rect x={106} y={114} width={108} height={24} rx={12} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth={1.4} />
          <text x={160} y={130} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
            {outcome.amineFormula}
          </text>
        </g>
      )}

      {/* Ionic salt in aqueous layer during step 2 */}
      {isHcl && (
        <g>
          <rect x={96} y={156} width={128} height={26} rx={12} fill="var(--surface)" stroke="var(--fwd)" strokeWidth={1.6} />
          <text x={160} y={174} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fwd)">
            {outcome.saltFormula}
          </text>
        </g>
      )}

      {/* Collection flask below funnel */}
      <path
        d="M 142 258 L 178 258 L 220 334 Q 222 342 212 342 L 108 342 Q 98 342 100 334 Z"
        fill={isNaoh ? 'var(--success-soft)' : 'var(--glass-fill)'}
        stroke="var(--glass)"
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
      {isNaoh ? (
        <g>
          <text x={160} y={300} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fwd)">
            {outcome.amineFormula}
          </text>
          <text x={160} y={326} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
            + NaCl + H₂O
          </text>
        </g>
      ) : (
        <text x={160} y={324} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
          Flask empty
        </text>
      )}

      {/* Right-side callout labels pointing to layers */}
      <line x1={232} y1={110} x2={266} y2={110} stroke="var(--caution)" strokeWidth={1.8} />
      <text x={274} y={104} fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--caution)">
        Ether layer (top)
      </text>
      <text x={274} y={126} fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
        {isNeutral ? 'Amine + neutral R′−H' : 'Neutral R′−H only'}
      </text>

      <line x1={228} y1={174} x2={266} y2={174} stroke="var(--accent)" strokeWidth={1.8} />
      <text x={274} y={168} fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
        Water layer (bottom)
      </text>
      <text x={274} y={190} fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
        {isNeutral ? 'Pure H₂O' : isHcl ? 'Ionic salt dissolves' : 'Drained to flask'}
      </text>

      <line x1={208} y1={304} x2={266} y2={304} stroke="var(--fwd)" strokeWidth={1.8} />
      <text x={274} y={298} fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fwd)">
        Collection flask
      </text>
      <text x={274} y={320} fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
        {isNaoh ? 'Free amine recovered' : 'Awaiting drain + NaOH'}
      </text>
    </svg>
  )
}

export function AmineBasicityLab(_props: SimulationProps) {
  const [mode, setMode] = useState<LabMode>('comparator')
  const [phase, setPhase] = useState<PhaseMode>('aqueous')
  const [series, setSeries] = useState<SeriesId>('methyl')
  const [focusedId, setFocusedId] = useState<string>('ch3-2nh')
  const [substituent, setSubstituent] = useState<SubstituentId>('H')
  const [extractionAmine, setExtractionAmine] = useState<ExtractionAmineId>('aniline')
  const [extractionStep, setExtractionStep] = useState<ExtractionStepId>('neutral')

  const seriesItems =
    series === 'substituted' ? [] : getSeriesItems(series, phase)
  const activeSpecies =
    seriesItems.find((item) => item.id === focusedId) ?? seriesItems[0]
  const activeSub = getSubstitutedAniline(substituent)
  const extractionOutcome = evaluateExtraction(extractionAmine, extractionStep)

  function handleSeriesChange(next: SeriesId) {
    setSeries(next)
    if (next !== 'substituted') {
      const nextItems = getSeriesItems(next, phase)
      if (nextItems[0]) setFocusedId(nextItems[0].id)
    }
  }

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
                { value: 'comparator', label: 'Phase Comparator' },
                { value: 'extraction', label: 'Extraction Bench' },
              ]}
            />
          </div>

          {mode === 'comparator' && series !== 'substituted' && (
            <div className={styles.controlGroup}>
              <span className={styles.controlLabel}>Phase</span>
              <Segmented<PhaseMode>
                label="Phase"
                value={phase}
                onChange={setPhase}
                className={styles.wrapSegmented}
                options={[
                  { value: 'aqueous', label: 'Aqueous (H₂O)' },
                  { value: 'gas', label: 'Gas (no solvent)' },
                ]}
              />
            </div>
          )}

          {mode === 'comparator' && (
            <div className={styles.controlGroup}>
              <span className={styles.controlLabel}>Series</span>
              <Segmented<SeriesId>
                label="Amine series"
                value={series}
                onChange={handleSeriesChange}
                className={styles.wrapSegmented}
                options={[
                  { value: 'methyl', label: 'Methyl' },
                  { value: 'ethyl', label: 'Ethyl' },
                  { value: 'aryl', label: 'Aryl' },
                  { value: 'substituted', label: 'Substituted' },
                ]}
              />
            </div>
          )}

          {mode === 'extraction' && (
            <>
              <div className={styles.controlGroup}>
                <span className={styles.controlLabel}>Amine</span>
                <Segmented<ExtractionAmineId>
                  label="Extraction amine"
                  value={extractionAmine}
                  onChange={setExtractionAmine}
                  className={styles.wrapSegmented}
                  options={[
                    { value: 'aniline', label: 'Aniline' },
                    { value: 'ethanamine', label: 'Ethanamine' },
                  ]}
                />
              </div>

              <div className={styles.controlGroup}>
                <span className={styles.controlLabel}>Step</span>
                <Segmented<ExtractionStepId>
                  label="Extraction step"
                  value={extractionStep}
                  onChange={setExtractionStep}
                  className={styles.wrapSegmented}
                  options={[
                    { value: 'neutral', label: '1. Neutral' },
                    { value: 'hcl', label: '2. + dil. HCl' },
                    { value: 'naoh', label: '3. + NaOH' },
                  ]}
                />
              </div>
            </>
          )}
        </div>
      </SimulationControls>

      {mode === 'comparator' ? (
        <div className={styles.grid}>
          {/* Left panel: Molecular / cation SVG canvas */}
          <div className={styles.card}>
            <h4 className={styles.cardHeading}>
              {series === 'substituted'
                ? 'Ring Substituent Effect on Aniline'
                : phase === 'aqueous'
                  ? 'Aqueous Cation Solvation & Structure'
                  : 'Gas-Phase Inductive (+I) Dispersal'}
            </h4>

            {series === 'substituted' ? (
              <>
                <SubstitutedAnilineSvg item={activeSub} />
                <div className={styles.speciesStrip} role="group" aria-label="Select ring substituent">
                  {SUBSTITUTED_ANILINES.map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      className={`${styles.pill} ${sub.id === substituent ? styles.pillActive : ''}`}
                      onClick={() => setSubstituent(sub.id)}
                      aria-pressed={sub.id === substituent}
                    >
                      {sub.pillLabel}
                    </button>
                  ))}
                </div>
              </>
            ) : activeSpecies ? (
              <>
                {series === 'aryl' ? (
                  <ArylSpeciesSvg species={activeSpecies} />
                ) : (
                  <AliphaticSpeciesSvg species={activeSpecies} phase={phase} />
                )}
                <div className={styles.speciesStrip} role="group" aria-label="Inspect species">
                  {seriesItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`${styles.pill} ${item.id === activeSpecies.id ? styles.pillActive : ''}`}
                      onClick={() => setFocusedId(item.id)}
                      aria-pressed={item.id === activeSpecies.id}
                    >
                      {item.entry.unicode}
                    </button>
                  ))}
                </div>
              </>
            ) : null}
          </div>

          {/* Right panel: Ranked pKb bars & live readout */}
          <div className={styles.card}>
            <h4 className={styles.cardHeading}>
              {series === 'substituted'
                ? 'Relative Basicity vs Aniline (pKb 9.38)'
                : phase === 'aqueous'
                  ? 'Ranked Aqueous Basicity (Table 9.3)'
                  : 'Ranked Gas-Phase Basicity (+I Only)'}
            </h4>

            {series === 'substituted' ? (
              <>
                <div className={styles.barList}>
                  {SUBSTITUTED_ANILINES.map((sub) => {
                    const widthPct = Math.round(((8 - sub.relativeRank) / 7) * 86 + 10)
                    const active = sub.id === substituent
                    const fillClass =
                      sub.effectClass === 'releasing'
                        ? styles.barFillStrong
                        : sub.effectClass === 'withdrawing'
                          ? styles.barFillWeak
                          : ''
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        className={`${styles.barButton} ${active ? styles.barButtonActive : ''}`}
                        onClick={() => setSubstituent(sub.id)}
                        aria-pressed={active}
                      >
                        <div className={styles.barHeader}>
                          <span className={styles.barFormula}>{`${sub.pillLabel} (${sub.productFormula})`}</span>
                          <span className={styles.barValue}>{sub.effectTags}</span>
                        </div>
                        <div className={styles.barTrack}>
                          <div className={`${styles.barFill} ${fillClass}`} style={{ width: `${widthPct}%` }} />
                        </div>
                      </button>
                    )
                  })}
                </div>

                <div className={styles.readoutBox} aria-live="polite">
                  <div className={styles.readoutRow}>
                    <span className={styles.readoutLabel}>Selected species</span>
                    <span className={styles.readoutVal}>{activeSub.exampleName}</span>
                  </div>
                  <div className={styles.readoutRow}>
                    <span className={styles.readoutLabel}>Basicity shift</span>
                    <span className={styles.readoutVal}>{activeSub.relativeLabel}</span>
                  </div>
                  <p className={styles.summaryText}>{activeSub.reason}</p>
                </div>
              </>
            ) : activeSpecies ? (
              <>
                <div className={styles.barList}>
                  {seriesItems.map((item) => {
                    const active = item.id === activeSpecies.id
                    const fillClass =
                      item.rank === 1
                        ? styles.barFillStrong
                        : item.entry.group === 'aromatic'
                          ? styles.barFillWeak
                          : ''
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`${styles.barButton} ${active ? styles.barButtonActive : ''}`}
                        onClick={() => setFocusedId(item.id)}
                        aria-pressed={active}
                      >
                        <div className={styles.barHeader}>
                          <span className={styles.barFormula}>
                            {`#${item.rank} ${item.entry.unicode} (${item.entry.amineClass})`}
                          </span>
                          <span className={styles.barValue}>
                            {phase === 'aqueous' ? `pKb ${item.entry.printed}` : `+I rank #${item.rank}`}
                          </span>
                        </div>
                        <div className={styles.barTrack}>
                          <div
                            className={`${styles.barFill} ${fillClass}`}
                            style={{ width: `${Math.round(item.strengthScore * 100)}%` }}
                          />
                        </div>
                      </button>
                    )
                  })}
                </div>

                <div className={styles.readoutBox} aria-live="polite">
                  <div className={styles.readoutRow}>
                    <span className={styles.readoutLabel}>Active amine</span>
                    <span className={styles.readoutVal}>{`${activeSpecies.entry.name} (${activeSpecies.entry.unicode})`}</span>
                  </div>
                  <div className={styles.readoutRow}>
                    <span className={styles.readoutLabel}>Aqueous pKb / Class</span>
                    <span className={styles.readoutVal}>{`${activeSpecies.entry.printed} (${activeSpecies.entry.amineClass})`}</span>
                  </div>
                  <div className={styles.readoutRow}>
                    <span className={styles.readoutLabel}>Cation H-bonds / Resonance</span>
                    <span className={styles.readoutVal}>
                      {`${activeSpecies.cationHBonds} H-bonds | ${activeSpecies.resonanceBase} → ${activeSpecies.resonanceCation} forms`}
                    </span>
                  </div>
                  <p className={styles.summaryText}>{activeSpecies.reasonSummary}</p>
                </div>
              </>
            ) : null}
          </div>
        </div>
      ) : (
        /* Acid-Base Extraction Bench */
        <div className={styles.grid}>
          <div className={styles.card}>
            <h4 className={styles.cardHeading}>Two-Phase Separating Funnel</h4>
            <ExtractionFunnelSvg amineId={extractionAmine} stepId={extractionStep} />
          </div>

          <div className={styles.card} aria-live="polite">
            <h4 className={styles.cardHeading}>Layer Inventory &amp; Reaction</h4>
            <p className={styles.equation}>{extractionOutcome.equation}</p>
            <p className={styles.summaryText}>{extractionOutcome.principle}</p>

            <div className={styles.layerGrid}>
              <div className={styles.layerCard}>
                <span className={styles.layerTitle}>Ether Layer (top, organic)</span>
                <ul className={styles.layerList}>
                  {extractionOutcome.etherLayerItems.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className={styles.layerCard}>
                <span className={styles.layerTitle}>Aqueous Layer (bottom, water)</span>
                <ul className={styles.layerList}>
                  {extractionOutcome.aqueousLayerItems.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              {extractionOutcome.flaskItems.length > 0 && (
                <div className={styles.layerCard}>
                  <span className={styles.layerTitle}>Collection Flask (after NaOH)</span>
                  <ul className={styles.layerList}>
                    {extractionOutcome.flaskItems.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
