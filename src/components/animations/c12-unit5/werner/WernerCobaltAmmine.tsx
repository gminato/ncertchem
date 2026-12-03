'use client'

import { useRef, useState } from 'react'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  lerp,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
} from '../motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'
import {
  wernerStepState,
  type ComplexStepData,
  type ConductivityStepData,
  type IsomersStepData,
  type LigandKind,
} from './werner-steps'
import { SMath } from '@/lib/stable-math'

export interface WernerCobaltAmmineProps {
  /** 0-based Step index from Scrolly. */
  step: number
  reducedMotion: boolean
}

type ValenceSpotlight = 'all' | 'secondary' | 'primary'

const W = 560
const H = 480

const FG = 'var(--fg)'
const MUTED = 'var(--fg-muted)'
const SURFACE = 'var(--surface)'
const BORDER = 'var(--border)'
const BOND = 'var(--bond)'
const N_TONE = 'var(--el-N)'
const CL_TONE = 'var(--el-Cl)'
const CO_TONE = 'var(--accent)'
const AGCL_BG = 'var(--agcl-white)'

const COMPOUND_SWATCH: Record<string, string> = {
  Yellow: '#D9A006',
  Purple: '#9333EA',
  Green: '#16A34A',
  Violet: '#7C3AED',
}

/** Six regular-hexagon / octahedral-projection angles in degrees: top, TR, BR, bottom, BL, TL. */
const SITE_ANGLES_DEG = [-90, -30, 30, 90, 150, -150] as const

function sitePoint(cx: number, cy: number, radius: number, index: number): { x: number; y: number } {
  const rad = (SITE_ANGLES_DEG[index] * Math.PI) / 180
  return {
    x: cx + radius * SMath.cos(rad),
    y: cy + radius * SMath.sin(rad),
  }
}

function LigandNode({
  x,
  y,
  kind,
  compact = false,
  opacity = 1,
  scale = 1,
}: {
  x: number
  y: number
  kind: LigandKind
  compact?: boolean
  opacity?: number
  scale?: number
}) {
  const isCl = kind === 'Cl'
  const tone = isCl ? CL_TONE : N_TONE
  const pillW = isCl ? (compact ? 38 : 42) : compact ? 44 : 48
  const pillH = compact ? 26 : 28
  const transform =
    scale === 1 ? undefined : `translate(${x} ${y}) scale(${scale.toFixed(3)}) translate(${-x} ${-y})`
  return (
    <g opacity={opacity} transform={transform}>
      <rect
        x={x - pillW / 2}
        y={y - pillH / 2}
        width={pillW}
        height={pillH}
        rx={pillH / 2}
        fill={SURFACE}
        stroke={tone}
        strokeWidth={2.2}
      />
      <rect
        x={x - pillW / 2}
        y={y - pillH / 2}
        width={pillW}
        height={pillH}
        rx={pillH / 2}
        fill={tone}
        fillOpacity={0.18}
        stroke="none"
      />
      <text
        x={x}
        y={y + 5}
        textAnchor="middle"
        fontSize={15}
        fontWeight={600}
        fill={FG}
      >
        {isCl ? 'Cl⁻' : 'NH₃'}
      </text>
    </g>
  )
}

function OctahedralRing({
  cx,
  cy,
  ringR,
  ligandR,
  sites,
  swatch,
  compact = false,
  highlightPair,
  play = 1,
  pulse = 0,
  dimmed = false,
  reducedMotion,
}: {
  cx: number
  cy: number
  ringR: number
  ligandR: number
  sites: readonly LigandKind[]
  swatch: string
  compact?: boolean
  highlightPair?: { a: number; b: number; label: string }
  play?: number
  pulse?: number
  dimmed?: boolean
  reducedMotion: boolean
}) {
  const pts = sites.map((_, i) => sitePoint(cx, cy, ligandR, i))
  const eqPts = [pts[1], pts[2], pts[4], pts[5]]
  const eqPath = `M ${eqPts[0].x.toFixed(1)} ${eqPts[0].y.toFixed(1)} L ${eqPts[1].x.toFixed(1)} ${eqPts[1].y.toFixed(1)} L ${eqPts[2].x.toFixed(1)} ${eqPts[2].y.toFixed(1)} L ${eqPts[3].x.toFixed(1)} ${eqPts[3].y.toFixed(1)} Z`

  const ringP = reducedMotion ? 1 : smooth01(segmentProgress(play, 0, 0.35))
  const eqP = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.1, 0.45))
  const pairP = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.55, 0.85))
  const groupOpacity = dimmed ? 0.32 : 1
  const metalR = (compact ? 21 : 24) + (reducedMotion ? 0 : pulse * 1.4)

  // Inner coordination sphere bracket hints at the top-left and top-right edges of the sphere
  const bracketH = ringR * 0.44
  const bracketY = cy - bracketH / 2
  const leftBracketX = cx - ringR - 6
  const rightBracketX = cx + ringR + 6

  return (
    <g opacity={groupOpacity}>
      {/* Coordination sphere ring */}
      <circle
        cx={cx}
        cy={cy}
        r={ringR * (reducedMotion ? 1 : lerp(0.82, 1, ringP))}
        fill={swatch}
        fillOpacity={0.07 * ringP}
        stroke={swatch}
        strokeOpacity={0.58 * ringP}
        strokeWidth={2}
        strokeDasharray="6 5"
      />
      {/* Subtle [ ] sphere brackets */}
      <path
        d={`M ${leftBracketX + 7} ${bracketY} L ${leftBracketX} ${bracketY} L ${leftBracketX} ${bracketY + bracketH} L ${leftBracketX + 7} ${bracketY + bracketH}`}
        fill="none"
        stroke={swatch}
        strokeWidth={2.2}
        strokeLinecap="round"
        opacity={0.7 * ringP}
      />
      <path
        d={`M ${rightBracketX - 7} ${bracketY} L ${rightBracketX} ${bracketY} L ${rightBracketX} ${bracketY + bracketH} L ${rightBracketX - 7} ${bracketY + bracketH}`}
        fill="none"
        stroke={swatch}
        strokeWidth={2.2}
        strokeLinecap="round"
        opacity={0.7 * ringP}
      />

      {/* Equatorial octahedral outline */}
      <path d={eqPath} fill="none" stroke={BORDER} strokeWidth={1.5} opacity={eqP} />

      {/* Highlight connector between two Cl ligands in isomer comparison */}
      {highlightPair && (
        <line
          x1={pts[highlightPair.a].x}
          y1={pts[highlightPair.a].y}
          x2={lerp(pts[highlightPair.a].x, pts[highlightPair.b].x, pairP)}
          y2={lerp(pts[highlightPair.a].y, pts[highlightPair.b].y, pairP)}
          stroke={CL_TONE}
          strokeWidth={2.4 + (reducedMotion ? 0 : pulse * 0.8)}
          strokeDasharray="4 3"
          opacity={0.75 * pairP}
        />
      )}

      {/* Sequential solid secondary-valence coordinate bonds from Co to all 6 ligands */}
      {pts.map((p, i) => {
        const bondP = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.04 + i * 0.06, 0.26 + i * 0.06))
        const ex = lerp(cx, p.x, bondP)
        const ey = lerp(cy, p.y, bondP)
        return (
          <line
            key={`bond-${i}`}
            x1={cx}
            y1={cy}
            x2={ex}
            y2={ey}
            stroke={sites[i] === 'Cl' ? CL_TONE : BOND}
            strokeWidth={sites[i] === 'Cl' ? 2.6 : 2}
            strokeLinecap="round"
            opacity={bondP > 0.02 ? 1 : 0}
          />
        )
      })}

      {/* Central Co3+ ion */}
      <circle cx={cx} cy={cy} r={metalR} fill={SURFACE} stroke={CO_TONE} strokeWidth={2.5} />
      <circle cx={cx} cy={cy} r={metalR} fill={CO_TONE} fillOpacity={0.18} stroke="none" />
      <text x={cx} y={cy + 5} textAnchor="middle" fontSize={15} fontWeight={700} fill={FG}>
        Co³⁺
      </text>

      {/* Six ligands */}
      {pts.map((p, i) => {
        const nodeP = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.12 + i * 0.06, 0.34 + i * 0.06))
        return (
          <LigandNode
            key={`lig-${i}`}
            x={p.x}
            y={p.y}
            kind={sites[i]}
            compact={compact}
            opacity={nodeP}
            scale={reducedMotion ? 1 : lerp(0.7, 1, nodeP)}
          />
        )
      })}
    </g>
  )
}

function ComplexScene({
  data,
  play,
  cycle,
  spotlight,
  reducedMotion,
}: {
  data: ComplexStepData
  play: number
  cycle: number
  spotlight: ValenceSpotlight
  reducedMotion: boolean
}) {
  const swatch = COMPOUND_SWATCH[data.row.colour] ?? CO_TONE
  const count = data.row.counterIons
  const spacing = 70
  const startY = 212 - ((count - 1) * spacing) / 2
  const pulse = reducedMotion ? 0 : 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)
  const innerDim = spotlight === 'primary'
  const outerDim = spotlight === 'secondary'

  const formulaP = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.45, 0.78))
  const captionP = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.65, 0.96))

  return (
    <g>
      {/* Title header */}
      <circle cx={34} cy={28} r={9} fill={swatch} stroke={BORDER} strokeWidth={1.5} />
      <text x={52} y={34} fontSize={17} fontWeight={700} fill={FG}>
        {`${data.row.colour} · ${data.row.empirical.replace('3.', '₃·').replace('NH3', 'NH₃')}`}
      </text>
      <text x={542} y={34} textAnchor="end" fontSize={15} fill={MUTED}>
        {`${data.row.agclMoles} mol AgCl`}
      </text>

      {/* Left: coordination sphere */}
      <OctahedralRing
        cx={168}
        cy={205}
        ringR={112}
        ligandR={80}
        sites={data.sites}
        swatch={swatch}
        play={play}
        pulse={pulse}
        dimmed={innerDim}
        reducedMotion={reducedMotion}
      />

      {/* Right: Aqueous beaker with migrating Cl- + Ag+ sweep -> AgCl ↓ settling */}
      <g opacity={outerDim ? 0.32 : 1}>
        <text x={432} y={72} textAnchor="middle" fontSize={15} fontWeight={600} fill={MUTED}>
          Outside ring + AgNO₃
        </text>

        {/* Beaker body + aqueous solution */}
        <rect
          x={320}
          y={104}
          width={224}
          height={224}
          rx={10}
          fill={CO_TONE}
          fillOpacity={0.05}
          stroke="none"
        />
        <path
          d="M 320 84 L 320 322 Q 320 330 328 330 L 536 330 Q 544 330 544 322 L 544 84"
          fill="none"
          stroke={BORDER}
          strokeWidth={1.8}
        />
        <line x1={322} y1={104} x2={542} y2={104} stroke={CO_TONE} strokeOpacity={0.35} strokeWidth={1.5} strokeDasharray="5 4" />

        {Array.from({ length: count }, (_, i) => {
          const y = startY + i * spacing
          const migP = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.25 + i * 0.08, 0.54 + i * 0.08))
          const agSweepP = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.42 + i * 0.08, 0.70 + i * 0.08))
          const settleP = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.58 + i * 0.08, 0.94 + i * 0.04))

          const driftY = reducedMotion ? 0 : SMath.sin((cycle + i * 0.3) * Math.PI * 2) * 2.2
          const clX = lerp(304, 354, migP)
          const agY = lerp(108, y - 9, agSweepP)
          const arrowEndX = lerp(380, 434, agSweepP)
          const agclY = lerp(Math.max(108, y - 24), y, settleP)

          return (
            <g key={`counter-${i}`}>
              {/* Ionisable Cl- migrating into beaker */}
              <g opacity={migP}>
                <circle cx={clX} cy={y + driftY} r={19} fill={SURFACE} stroke={CL_TONE} strokeWidth={2} strokeDasharray="4 3" />
                <circle cx={clX} cy={y + driftY} r={19} fill={CL_TONE} fillOpacity={0.14} stroke="none" />
                <text x={clX} y={y + driftY + 5} textAnchor="middle" fontSize={15} fontWeight={600} fill={FG}>
                  Cl⁻
                </text>
              </g>

              {/* Ag+ ion sweeping in & reaction arrow */}
              <text x={407} y={agY} textAnchor="middle" fontSize={15} fontWeight={600} fill={MUTED} opacity={agSweepP}>
                Ag⁺
              </text>
              <line
                x1={380}
                y1={y}
                x2={arrowEndX}
                y2={y}
                stroke={MUTED}
                strokeWidth={2}
                markerEnd="url(#werner-arrow)"
                opacity={agSweepP}
              />

              {/* White AgCl ↓ crystal precipitate settling */}
              <g opacity={settleP}>
                <rect
                  x={442}
                  y={agclY - 16}
                  width={92}
                  height={32}
                  rx={6}
                  fill={AGCL_BG}
                  stroke={MUTED}
                  strokeWidth={1.6}
                />
                <text x={488} y={agclY + 5} textAnchor="middle" fontSize={15} fontWeight={600} fill="#1F2023">
                  AgCl ↓
                </text>
              </g>
            </g>
          )
        })}
      </g>

      {/* Formula bar */}
      <rect x={24} y={346} width={512} height={44} rx={8} fill="var(--surface-raised)" stroke={BORDER} strokeWidth={1.2} />
      <text x={280} y={374} textAnchor="middle" fontSize={17} fontWeight={700} fill={FG} opacity={formulaP}>
        {`${data.bracketDisplay}   +   ${data.counterDisplay}`}
      </text>

      {/* Captions (always mounted for SSR) */}
      <text x={280} y={420} textAnchor="middle" fontSize={15} fontWeight={600} fill={FG} opacity={captionP}>
        {data.captionPrimary}
      </text>
      <text x={280} y={448} textAnchor="middle" fontSize={15} fill={MUTED} opacity={captionP}>
        {data.captionSecondary}
      </text>
    </g>
  )
}

function IsomersScene({
  data,
  play,
  cycle,
  spotlight,
  reducedMotion,
}: {
  data: IsomersStepData
  play: number
  cycle: number
  spotlight: ValenceSpotlight
  reducedMotion: boolean
}) {
  const pulse = reducedMotion ? 0 : 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)
  const innerDim = spotlight === 'primary'
  const outerDim = spotlight === 'secondary'
  const captionP = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.5, 0.92))

  return (
    <g>
      <text x={280} y={32} textAnchor="middle" fontSize={17} fontWeight={700} fill={FG}>
        Same formula, two arrangements (isomers)
      </text>

      {/* Left panel: Green (opposite) */}
      <circle cx={66} cy={62} r={7} fill={COMPOUND_SWATCH.Green} />
      <text x={80} y={68} fontSize={16} fontWeight={700} fill={FG}>
        Green: opposite Cl⁻
      </text>
      <OctahedralRing
        cx={142}
        cy={192}
        ringR={92}
        ligandR={64}
        sites={data.greenSites}
        swatch={COMPOUND_SWATCH.Green}
        compact
        highlightPair={{ a: 0, b: 3, label: 'opposite' }}
        play={play}
        pulse={pulse}
        dimmed={innerDim}
        reducedMotion={reducedMotion}
      />
      <text x={142} y={310} textAnchor="middle" fontSize={15} fill={MUTED} opacity={outerDim ? 0.35 : 1}>
        1 outer Cl⁻ → 1 AgCl(s)
      </text>

      {/* Vertical divider */}
      <line x1={280} y1={56} x2={280} y2={318} stroke={BORDER} strokeWidth={1.2} strokeDasharray="4 4" />

      {/* Right panel: Violet (neighbouring) */}
      <circle cx={322} cy={62} r={7} fill={COMPOUND_SWATCH.Violet} />
      <text x={336} y={68} fontSize={16} fontWeight={700} fill={FG}>
        Violet: neighbouring Cl⁻
      </text>
      <OctahedralRing
        cx={418}
        cy={192}
        ringR={92}
        ligandR={64}
        sites={data.violetSites}
        swatch={COMPOUND_SWATCH.Violet}
        compact
        highlightPair={{ a: 0, b: 1, label: 'neighbouring' }}
        play={play}
        pulse={pulse}
        dimmed={innerDim}
        reducedMotion={reducedMotion}
      />
      <text x={418} y={310} textAnchor="middle" fontSize={15} fill={MUTED} opacity={outerDim ? 0.35 : 1}>
        1 outer Cl⁻ → 1 AgCl(s)
      </text>

      {/* Shared formula bar */}
      <rect x={24} y={340} width={512} height={44} rx={8} fill="var(--surface-raised)" stroke={BORDER} strokeWidth={1.2} />
      <text x={280} y={368} textAnchor="middle" fontSize={17} fontWeight={700} fill={FG} opacity={captionP}>
        {`Both: ${data.bracketDisplay}  +  ${data.counterDisplay}  (4 + 2 = 6)`}
      </text>

      {/* Captions */}
      <text x={280} y={416} textAnchor="middle" fontSize={15} fontWeight={600} fill={FG} opacity={captionP}>
        Equal formulas with different properties are called isomers.
      </text>
      <text x={280} y={444} textAnchor="middle" fontSize={15} fill={MUTED} opacity={captionP}>
        Both precipitate 1 mol AgCl and behave as 1:1 electrolytes.
      </text>
    </g>
  )
}

function ConductivityScene({
  data,
  play,
  spotlight,
  reducedMotion,
}: {
  data: ConductivityStepData
  play: number
  spotlight: ValenceSpotlight
  reducedMotion: boolean
}) {
  const baseY = 330
  const blockH = 48
  const blockGap = 6
  const barW = 84
  const centers = [86, 215, 345, 474]
  const innerDim = spotlight === 'primary'
  const outerDim = spotlight === 'secondary'

  return (
    <g>
      <text x={280} y={32} textAnchor="middle" fontSize={17} fontWeight={700} fill={FG}>
        Conductivity: ions per formula unit
      </text>
      <text x={280} y={56} textAnchor="middle" fontSize={15} fill={MUTED}>
        Each bar splits into 1 coordination entity plus its counter Cl⁻ ions
      </text>

      {/* Baseline */}
      <line x1={26} y1={baseY} x2={534} y2={baseY} stroke={MUTED} strokeWidth={1.6} />

      {data.bars.map((bar, idx) => {
        const cx = centers[idx]
        const x = cx - barW / 2
        const swatch = COMPOUND_SWATCH[bar.colour] ?? CO_TONE
        const entityY = baseY - blockH
        const topOfBar = baseY - bar.totalIons * blockH - (bar.totalIons - 1) * blockGap

        const entityP = reducedMotion ? 1 : smooth01(segmentProgress(play, idx * 0.08, 0.34 + idx * 0.08))
        const labelP = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.48 + idx * 0.08, 0.85 + idx * 0.04))

        return (
          <g key={bar.colour}>
            {/* Ratio & total ion count above bar */}
            <text x={cx} y={topOfBar - 12} textAnchor="middle" fontSize={16} fontWeight={700} fill={FG} opacity={labelP}>
              {`${bar.totalIons} (${bar.electrolyte})`}
            </text>

            {/* Lower block: coordination entity */}
            <g opacity={(innerDim ? 0.32 : 1) * entityP}>
              <rect
                x={x}
                y={lerp(baseY - 12, entityY, entityP)}
                width={barW}
                height={lerp(12, blockH, entityP)}
                rx={6}
                fill={swatch}
                fillOpacity={0.22}
                stroke={swatch}
                strokeWidth={2}
              />
              <text x={cx} y={entityY + 30} textAnchor="middle" fontSize={15} fontWeight={700} fill={FG}>
                entity
              </text>
            </g>

            {/* Upper blocks: counter Cl- ions */}
            {Array.from({ length: bar.counterIons }, (_, cIdx) => {
              const by = entityY - (cIdx + 1) * (blockH + blockGap)
              const ionP = reducedMotion
                ? 1
                : smooth01(segmentProgress(play, 0.16 + idx * 0.08 + cIdx * 0.09, 0.44 + idx * 0.08 + cIdx * 0.09))
              const animY = lerp(by - 14, by, ionP)
              return (
                <g key={`ion-${cIdx}`} opacity={(outerDim ? 0.32 : 1) * ionP}>
                  <rect
                    x={x}
                    y={animY}
                    width={barW}
                    height={blockH}
                    rx={6}
                    fill={CL_TONE}
                    fillOpacity={0.2}
                    stroke={CL_TONE}
                    strokeWidth={2}
                  />
                  <text x={cx} y={animY + 30} textAnchor="middle" fontSize={15} fontWeight={600} fill={FG}>
                    Cl⁻
                  </text>
                </g>
              )
            })}

            {/* Labels below baseline */}
            <circle cx={cx - 30} cy={baseY + 24} r={6} fill={swatch} />
            <text x={cx - 18} y={baseY + 30} fontSize={15} fontWeight={700} fill={FG}>
              {bar.colour}
            </text>
            <text x={cx} y={baseY + 54} textAnchor="middle" fontSize={15} fill={MUTED}>
              {`${bar.agclMoles} AgCl`}
            </text>
          </g>
        )
      })}

      {/* Legend */}
      <text x={280} y={428} textAnchor="middle" fontSize={15} fontWeight={600} fill={FG}>
        Upper Cl⁻ blocks match the AgCl moles: 3, 2, 1 and 1.
      </text>
      <text x={280} y={454} textAnchor="middle" fontSize={15} fill={MUTED}>
        Conductivity and silver nitrate precipitation tell the same story.
      </text>
    </g>
  )
}

function describeStep(step: number): string {
  const s = wernerStepState(step)
  if (s.kind === 'complex') {
    return `${s.row.colour} cobalt complex ${s.bracketDisplay} with ${s.counterDisplay} outside the ring precipitating ${s.row.agclMoles} mol AgCl`
  }
  if (s.kind === 'isomers') {
    return 'Green and violet isomers of [CoCl2(NH3)4]Cl: two bound chlorides opposite in green and neighbouring in violet'
  }
  return 'Conductivity bar chart showing 4, 3, 2 and 2 ions per formula unit for yellow, purple, green and violet cobalt complexes'
}

export function WernerCobaltAmmine({ step, reducedMotion }: WernerCobaltAmmineProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const [replayTick, setReplayTick] = useState(0)
  const [spotlight, setSpotlight] = useState<ValenceSpotlight>('all')

  const state = wernerStepState(step)
  const play = useProgressPlay(`${step}-${replayTick}`, reducedMotion, 2.15)
  const cycle = useAmbientCycle(isActive, reducedMotion, 4.4, 0.35)

  const hintText =
    state.kind === 'complex'
      ? 'Compare inner [Co] bonds vs outer ionisable Cl⁻'
      : state.kind === 'isomers'
        ? 'Inspect opposite vs neighbouring Cl⁻ inside [Co]'
        : 'Compare entity block vs counter Cl⁻ ion count'

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        role="img"
        aria-label={describeStep(step)}
        className={motionStyles.scrollySvg}
      >
        <defs>
          <marker
            id="werner-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill={MUTED} />
          </marker>
        </defs>
        {state.kind === 'complex' && (
          <ComplexScene
            data={state}
            play={play}
            cycle={cycle}
            spotlight={spotlight}
            reducedMotion={reducedMotion}
          />
        )}
        {state.kind === 'isomers' && (
          <IsomersScene
            data={state}
            play={play}
            cycle={cycle}
            spotlight={spotlight}
            reducedMotion={reducedMotion}
          />
        )}
        {state.kind === 'conductivity' && (
          <ConductivityScene
            data={state}
            play={play}
            spotlight={spotlight}
            reducedMotion={reducedMotion}
          />
        )}
      </svg>

      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>{hintText}</p>
        <div className={motionStyles.scrollyBtnGroup}>
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            aria-pressed={spotlight === 'all'}
            onClick={() => setSpotlight('all')}
          >
            All
          </button>
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            aria-pressed={spotlight === 'secondary'}
            onClick={() => setSpotlight('secondary')}
          >
            Inner sphere
          </button>
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            aria-pressed={spotlight === 'primary'}
            onClick={() => setSpotlight('primary')}
          >
            Outer Cl⁻
          </button>
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            onClick={() => setReplayTick((t) => t + 1)}
          >
            Replay step
          </button>
        </div>
      </div>
    </div>
  )
}
