'use client'

import type { ReactNode } from 'react'
import {
  AMINE_BP_SOLUBILITY_STEP_COUNT,
  AMINE_BP_SOLUBILITY_STEP_TITLES,
  BP_AXIS_MAX_K,
  BP_AXIS_MIN_K,
  BP_AXIS_TICKS_K,
  BP_LADDER_COMPOUNDS,
  BP_LADDER_GAPS,
  SOLUBILITY_EN_N,
  SOLUBILITY_EN_O,
} from './amine-bp-solubility-steps'
import type { Table92Compound } from '@/lib/chem/c12-u9-s3-physical'
import stageStyles from '@/components/animations/c12-stage.module.css'

export interface AmineBpSolubilityTrendsProps {
  step: number
  reducedMotion: boolean
}

const W = 560
const H = 448

const CHART_LEFT = 176
const CHART_RIGHT = 486
const CHART_SPAN = CHART_RIGHT - CHART_LEFT

function xForTemp(bpK: number): number {
  const frac = (bpK - BP_AXIS_MIN_K) / (BP_AXIS_MAX_K - BP_AXIS_MIN_K)
  return CHART_LEFT + frac * CHART_SPAN
}

function barColor(compound: Table92Compound): { fill: string; stroke: string } {
  switch (compound.forceKind) {
    case 'h-bond-oh':
      return { fill: 'var(--caution-soft)', stroke: 'var(--atom-o)' }
    case 'h-bond-nh':
      return { fill: 'var(--accent-soft)', stroke: 'var(--atom-n)' }
    case 'dipole':
      return { fill: 'var(--surface)', stroke: 'var(--dipole)' }
    default:
      return { fill: 'var(--surface)', stroke: 'var(--fg-muted)' }
  }
}

function rowShortLabel(compound: Table92Compound): { line1: string; line2: string } {
  switch (compound.id) {
    case '2-methylbutane':
      return { line1: '2-Methylbutane', line2: 'Alkane (72 u)' }
    case 'n-n-dimethylethanamine':
      return { line1: 'C₂H₅N(CH₃)₂', line2: '3° amine (73 u)' }
    case 'n-ethylethanamine':
      return { line1: '(C₂H₅)₂NH', line2: '2° amine (73 u)' }
    case 'butan-1-amine':
      return { line1: 'n-C₄H₉NH₂', line2: '1° amine (73 u)' }
    case 'butan-1-ol':
      return { line1: 'n-C₄H₉OH', line2: 'Alcohol (74 u)' }
  }
}

/** Step 1 & Step 2: Table 9.2 boiling-point ladder (with optional intermolecular gap annotations). */
function BoilingPointLadder({ showGaps }: { showGaps: boolean }) {
  // Display highest b.p. at top down to lowest at bottom so the ladder climbs visually.
  const rows = [...BP_LADDER_COMPOUNDS].reverse()
  const topY = 66
  const rowPitch = 56
  const barH = 30
  const axisY = topY + rows.length * rowPitch + 4

  // Key x positions for Step 2 annotations
  const xButan1Ol = xForTemp(390.3)
  const xButan1Amine = xForTemp(350.8)
  const xTertAmine = xForTemp(310.5)

  return (
    <g>
      <text x={W / 2} y={26} textAnchor="middle" fontSize={17} fontWeight={600} fill="var(--fg)">
        {showGaps
          ? 'Measuring the Table 9.2 intermolecular steps'
          : 'Table 9.2 boiling-point ladder (72 to 74 u)'}
      </text>

      <rect x={14} y={40} width={532} height={354} rx={12} fill="var(--surface-raised)" stroke="var(--border)" />

      {/* Vertical grid lines */}
      {BP_AXIS_TICKS_K.map((tk) => {
        const tx = xForTemp(tk)
        return (
          <g key={`tick-${tk}`}>
            <line
              x1={tx}
              y1={topY - 8}
              x2={tx}
              y2={axisY}
              stroke="var(--border)"
              strokeWidth={1}
              strokeDasharray="3 3"
            />
            <text x={tx} y={axisY + 20} textAnchor="middle" fontSize={14} fill="var(--fg-muted)">
              {tk}
            </text>
          </g>
        )
      })}

      {/* Baseline axis */}
      <line x1={CHART_LEFT} y1={axisY} x2={CHART_RIGHT + 14} y2={axisY} stroke="var(--fg-muted)" strokeWidth={1.5} />
      <text x={CHART_RIGHT + 26} y={axisY + 20} textAnchor="middle" fontSize={14} fontWeight={600} fill="var(--fg-muted)">
        K
      </text>

      {/* Bars */}
      {rows.map((compound, idx) => {
        const y = topY + idx * rowPitch
        const barXEnd = xForTemp(compound.bpK)
        const barW = Math.max(12, barXEnd - CHART_LEFT)
        const colors = barColor(compound)
        const label = rowShortLabel(compound)
        const highlight =
          showGaps &&
          (compound.id === 'butan-1-ol' ||
            compound.id === 'butan-1-amine' ||
            compound.id === 'n-n-dimethylethanamine')

        return (
          <g key={compound.id}>
            <text x={CHART_LEFT - 12} y={y + 13} textAnchor="end" fontSize={15} fontWeight={700} fill="var(--fg)">
              {label.line1}
            </text>
            <text x={CHART_LEFT - 12} y={y + 31} textAnchor="end" fontSize={14} fill="var(--fg-muted)">
              {label.line2}
            </text>

            <rect
              x={CHART_LEFT}
              y={y + 4}
              width={barW}
              height={barH}
              rx={7}
              fill={colors.fill}
              stroke={colors.stroke}
              strokeWidth={highlight ? 2.6 : 1.8}
            />
            <text
              x={barXEnd + 8}
              y={y + 24}
              fontSize={15}
              fontWeight={700}
              fill={compound.forceKind === 'h-bond-oh' ? 'var(--atom-o)' : 'var(--fg)'}
            >
              {compound.printedBp}
            </text>
          </g>
        )
      })}

      {/* Step 2 gap callout bands */}
      {showGaps ? (
        <g>
          {/* +39.5 K band between 1° amine (row 1) and alcohol (row 0) */}
          <rect
            x={xButan1Amine}
            y={topY + 4}
            width={xButan1Ol - xButan1Amine}
            height={barH}
            rx={4}
            fill="var(--atom-o)"
            fillOpacity={0.18}
            stroke="var(--atom-o)"
            strokeWidth={1.5}
            strokeDasharray="4 3"
          />
          <rect
            x={292}
            y={topY + 36}
            width={244}
            height={22}
            rx={6}
            fill="var(--surface)"
            stroke="var(--atom-o)"
            strokeWidth={1.2}
          />
          <text x={414} y={topY + 52} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--atom-o)">
            +{BP_LADDER_GAPS.alcoholVsPrimaryAmineK} K: O ({SOLUBILITY_EN_O.toFixed(1)}) vs N ({SOLUBILITY_EN_N.toFixed(1)})
          </text>

          {/* 40.3 K span across 3°, 2°, 1° amines (rows 1..3) */}
          <rect
            x={xTertAmine}
            y={topY + rowPitch + 4}
            width={xButan1Amine - xTertAmine}
            height={barH}
            rx={4}
            fill="var(--atom-n)"
            fillOpacity={0.16}
            stroke="var(--atom-n)"
            strokeWidth={1.5}
            strokeDasharray="4 3"
          />
          <rect
            x={292}
            y={topY + 2 * rowPitch + 38}
            width={244}
            height={24}
            rx={6}
            fill="var(--surface)"
            stroke="var(--atom-n)"
            strokeWidth={1.2}
          />
          <text x={414} y={topY + 2 * rowPitch + 55} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--atom-n)">
            +{BP_LADDER_GAPS.isomericAmineSpreadK} K across 3° → 2° → 1°
          </text>
        </g>
      ) : null}

      <text x={W / 2} y={428} textAnchor="middle" fontSize={15} fill="var(--fg-muted)">
        {showGaps
          ? 'Stronger O-H···O (+39.5 K) and extra N-H donors (+40.3 K) dominate.'
          : 'Similar mass (72-74 u), yet boiling points span 89.5 K by H-bonding.'}
      </text>
    </g>
  )
}

function WaterMolecule({
  ox,
  oy,
  h1,
  h2,
  labelPos = 'below',
}: {
  ox: number
  oy: number
  h1: [number, number]
  h2: [number, number]
  labelPos?: 'above' | 'below'
}) {
  return (
    <g>
      <line x1={ox} y1={oy} x2={h1[0]} y2={h1[1]} stroke="var(--fg)" strokeWidth={2.2} strokeLinecap="round" />
      <line x1={ox} y1={oy} x2={h2[0]} y2={h2[1]} stroke="var(--fg)" strokeWidth={2.2} strokeLinecap="round" />
      <circle cx={ox} cy={oy} r={14} fill="var(--surface)" stroke="var(--atom-o)" strokeWidth={1.8} />
      <text x={ox} y={oy + 5} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--atom-o)">
        O
      </text>
      <circle cx={h1[0]} cy={h1[1]} r={11} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.4} />
      <text x={h1[0]} y={h1[1] + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--fg)">
        H
      </text>
      <circle cx={h2[0]} cy={h2[1]} r={11} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.4} />
      <text x={h2[0]} y={h2[1] + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--fg)">
        H
      </text>
      <text
        x={ox}
        y={labelPos === 'above' ? oy - 20 : oy + 31}
        textAnchor="middle"
        fontSize={14}
        fill="var(--fg-muted)"
      >
        H₂O
      </text>
    </g>
  )
}

/** Step 3: Hydration cage around methanamine (CH3NH2). */
function MethanamineHydration({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <g>
      <text x={W / 2} y={26} textAnchor="middle" fontSize={17} fontWeight={600} fill="var(--fg)">
        Hydration of a lower amine: CH₃NH₂ in water
      </text>

      <rect x={14} y={40} width={532} height={350} rx={12} fill="var(--surface-raised)" stroke="var(--border)" />

      {/* Subtle aqueous halo */}
      <ellipse
        cx={292}
        cy={218}
        rx={218}
        ry={146}
        fill="var(--liquid)"
        fillOpacity={reducedMotion ? 0.32 : 0.4}
        stroke="var(--liquid-edge)"
        strokeWidth={1.3}
        strokeDasharray="6 4"
      />

      {/* H-bond dashed bridges between CH3NH2 and 3 water molecules */}
      <g stroke="var(--accent)" strokeWidth={2.8} strokeDasharray="5 4" strokeLinecap="round">
        {/* Top water H -> N lone pair (O-H···N) */}
        <line x1={276} y1={148} x2={276} y2={192} />
        {/* Right N-H -> right water O (N-H···O) */}
        <line x1={356} y1={220} x2={412} y2={220} />
        {/* Bottom N-H -> bottom water O (N-H···O) */}
        <line x1={276} y1={288} x2={276} y2={326} />
      </g>

      {/* Small methyl group on left */}
      <ellipse cx={164} cy={220} rx={36} ry={22} fill="var(--highlight)" stroke="var(--ox)" strokeWidth={1.5} />
      <text x={164} y={225} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--fg)">
        CH₃
      </text>
      <text x={122} y={262} textAnchor="middle" fontSize={14} fill="var(--fg-muted)">
        Small alkyl
      </text>

      {/* C-N bond */}
      <line x1={200} y1={220} x2={256} y2={220} stroke="var(--fg)" strokeWidth={2.5} strokeLinecap="round" />

      {/* Nitrogen + lone pair + two N-H bonds */}
      <circle cx={276} cy={220} r={20} fill="var(--surface)" stroke="var(--atom-n)" strokeWidth={2.2} />
      <text x={276} y={226} textAnchor="middle" fontSize={18} fontWeight={700} fill="var(--atom-n)">
        N
      </text>
      {/* Lone pair dots facing top water */}
      <circle cx={271} cy={196} r={2.5} fill="var(--lone-pair-edge)" />
      <circle cx={281} cy={196} r={2.5} fill="var(--lone-pair-edge)" />
      <text x={246} y={196} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--delta-minus)">
        δ⁻
      </text>

      {/* N-H right */}
      <line x1={296} y1={220} x2={330} y2={220} stroke="var(--fg)" strokeWidth={2.5} />
      <circle cx={344} cy={220} r={13} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.6} />
      <text x={344} y={225} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--fg)">
        H
      </text>
      <text x={344} y={198} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--delta-plus)">
        δ⁺
      </text>

      {/* N-H down */}
      <line x1={276} y1={240} x2={276} y2={266} stroke="var(--fg)" strokeWidth={2.5} />
      <circle cx={276} cy={278} r={13} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.6} />
      <text x={276} y={283} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--fg)">
        H
      </text>
      <text x={302} y={284} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--delta-plus)">
        δ⁺
      </text>

      {/* Top water (donates O-H···N) */}
      <WaterMolecule ox={276} oy={104} h1={[276, 138]} h2={[244, 88]} labelPos="above" />
      <text x={346} y={146} fontSize={14} fontWeight={600} fill="var(--accent)">
        O-H···N (acceptor)
      </text>

      {/* Right water (accepts N-H···O) */}
      <WaterMolecule ox={428} oy={220} h1={[458, 198]} h2={[458, 242]} labelPos="below" />
      <text x={410} y={184} textAnchor="middle" fontSize={14} fontWeight={600} fill="var(--accent)">
        N-H···O
      </text>

      {/* Bottom water (accepts N-H···O) */}
      <WaterMolecule ox={276} oy={336} h1={[244, 352]} h2={[308, 352]} labelPos="below" />
      <text x={360} y={326} fontSize={14} fontWeight={600} fill="var(--accent)">
        N-H···O (donor)
      </text>

      <text x={W / 2} y={424} textAnchor="middle" fontSize={15} fill="var(--fg-muted)">
        Lower aliphatic amines form H-bonds with H₂O and dissolve readily.
      </text>
    </g>
  )
}

/** Step 4: Long hydrophobic alkyl tail excludes water; soluble in organic solvents. */
function HydrophobicBarrier() {
  // 6-carbon zigzag chain from left to right ending in -NH2
  const chainPts: [number, number][] = [
    [66, 206],
    [110, 174],
    [154, 206],
    [198, 174],
    [242, 206],
    [286, 174],
  ]
  const pathD = chainPts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x} ${y}`).join(' ')

  return (
    <g>
      <text x={W / 2} y={26} textAnchor="middle" fontSize={17} fontWeight={600} fill="var(--fg)">
        Long hydrophobic tail wins at higher molar mass
      </text>

      <rect x={14} y={40} width={532} height={272} rx={12} fill="var(--surface-raised)" stroke="var(--border)" />

      {/* Large hydrophobic exclusion zone around the 6-C tail */}
      <rect
        x={26}
        y={126}
        width={298}
        height={122}
        rx={52}
        fill="var(--highlight)"
        stroke="var(--ox)"
        strokeWidth={2}
        strokeDasharray="6 4"
      />
      <text x={175} y={154} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--caution)">
        Hydrophobic 6-C tail (excludes H₂O)
      </text>

      {/* Zigzag hydrocarbon chain */}
      <path d={pathD} fill="none" stroke="var(--fg)" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" />
      {chainPts.map(([cx, cy], i) => (
        <circle key={`c-${i}`} cx={cx} cy={cy} r={4.5} fill="var(--fg)" />
      ))}
      <text x={176} y={236} textAnchor="middle" fontSize={15} fontWeight={600} fill="var(--fg)">
        CH₃-(CH₂)₅-
      </text>

      {/* Bond from C6 to N */}
      <line x1={286} y1={174} x2={342} y2={198} stroke="var(--fg)" strokeWidth={2.6} strokeLinecap="round" />

      {/* Polar -NH2 head */}
      <circle cx={358} cy={204} r={20} fill="var(--surface)" stroke="var(--atom-n)" strokeWidth={2.2} />
      <text x={358} y={210} textAnchor="middle" fontSize={18} fontWeight={700} fill="var(--atom-n)">
        N
      </text>
      <line x1={376} y1={194} x2={402} y2={176} stroke="var(--fg)" strokeWidth={2.3} />
      <text x={412} y={178} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--fg)">
        H
      </text>
      <line x1={376} y1={214} x2={402} y2={232} stroke="var(--fg)" strokeWidth={2.3} />
      <text x={412} y={242} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--fg)">
        H
      </text>

      {/* Only local H-bond at the polar head */}
      <line x1={424} y1={172} x2={460} y2={160} stroke="var(--accent)" strokeWidth={2.6} strokeDasharray="5 4" />
      <line x1={424} y1={236} x2={460} y2={248} stroke="var(--accent)" strokeWidth={2.6} strokeDasharray="5 4" />

      <WaterMolecule ox={484} oy={148} h1={[512, 134]} h2={[512, 166]} labelPos="above" />
      <WaterMolecule ox={484} oy={258} h1={[512, 242]} h2={[512, 274]} labelPos="below" />

      {/* Pushed-away H2O labels around the hydrophobic barrier */}
      <rect x={54} y={64} width={70} height={28} rx={14} fill="var(--liquid)" stroke="var(--liquid-edge)" strokeWidth={1.3} />
      <text x={89} y={83} textAnchor="middle" fontSize={14} fontWeight={600} fill="var(--fg)">
        H₂O
      </text>
      <rect x={162} y={64} width={70} height={28} rx={14} fill="var(--liquid)" stroke="var(--liquid-edge)" strokeWidth={1.3} />
      <text x={197} y={83} textAnchor="middle" fontSize={14} fontWeight={600} fill="var(--fg)">
        H₂O
      </text>
      <rect x={110} y={266} width={70} height={28} rx={14} fill="var(--liquid)" stroke="var(--liquid-edge)" strokeWidth={1.3} />
      <text x={145} y={285} textAnchor="middle" fontSize={14} fontWeight={600} fill="var(--fg)">
        H₂O
      </text>
      <text x={262} y={285} fontSize={14} fill="var(--fg-muted)">
        Water pushed out
      </text>

      {/* Bottom comparison cards: Water vs Organic solvents */}
      <rect x={14} y={326} width={256} height={74} rx={10} fill="var(--surface-raised)" stroke="var(--caution)" strokeWidth={1.5} />
      <text x={142} y={352} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--caution)">
        In water (H₂O)
      </text>
      <text x={142} y={380} textAnchor="middle" fontSize={15} fill="var(--fg)">
        Higher amines: insoluble
      </text>

      <rect x={290} y={326} width={256} height={74} rx={10} fill="var(--surface-raised)" stroke="var(--success)" strokeWidth={1.5} />
      <text x={418} y={352} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--success)">
        In organic solvents
      </text>
      <text x={418} y={380} textAnchor="middle" fontSize={15} fill="var(--fg)">
        Alcohol, ether, benzene: soluble
      </text>

      <text x={W / 2} y={430} textAnchor="middle" fontSize={15} fill="var(--fg-muted)">
        Growing nonpolar tails reduce water solubility across the amine series.
      </text>
    </g>
  )
}

export function AmineBpSolubilityTrends({ step, reducedMotion }: AmineBpSolubilityTrendsProps) {
  const index = Math.min(Math.max(0, Math.round(step)), AMINE_BP_SOLUBILITY_STEP_COUNT - 1)
  let scene: ReactNode
  switch (index) {
    case 0:
      scene = <BoilingPointLadder showGaps={false} />
      break
    case 1:
      scene = <BoilingPointLadder showGaps={true} />
      break
    case 2:
      scene = <MethanamineHydration reducedMotion={reducedMotion} />
      break
    default:
      scene = <HydrophobicBarrier />
  }

  return (
    <svg
      className={stageStyles.svg}
      viewBox={`0 0 ${W} ${H}`}
      width="100%"
      role="img"
      aria-label={AMINE_BP_SOLUBILITY_STEP_TITLES[index]}
      data-step={index}
    >
      {scene}
    </svg>
  )
}
