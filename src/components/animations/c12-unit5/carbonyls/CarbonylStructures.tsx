'use client'

import { useRef, useState } from 'react'
import { CarbonylDiagram } from './CarbonylDiagram'
import {
  CO_CARBONYL,
  MN_CARBONYL,
  SINGLE_METAL_CARBONYLS,
  bridgeCountCaption,
  structuresStepVisual,
} from './structures-steps'
import { PI_TONE, SIGMA_TONE, carbonylLayout } from './carbonyl-geometry'
import { SMath } from '@/lib/stable-math'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  lerp,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
} from '../motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'

export interface CarbonylStructuresProps {
  /** 0-based Step index from Scrolly. */
  step: number
  reducedMotion: boolean
}

const W = 560
const H = 440

function SingleMetalScene({
  play,
  cycle,
  reducedMotion,
}: {
  play: number
  cycle: number
  reducedMotion: boolean
}) {
  const centers = [94, 280, 466]
  const cy = 192
  const scale = 0.62
  const pulse = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)

  return (
    <g>
      <text x={W / 2} y={36} textAnchor="middle" fontSize={17} fontWeight={600} fill="var(--fg)">
        Single-metal homoleptic carbonyls (oxidation state 0)
      </text>

      {SINGLE_METAL_CARBONYLS.map((c, idx) => {
        const cx = centers[idx]
        const isTbp = c.geometry === 'trigonal bipyramidal'
        const op = reducedMotion ? 1 : smooth01(segmentProgress(play, idx * 0.16, idx * 0.16 + 0.52))
        const layout = carbonylLayout(c.formula)

        return (
          <g key={c.formula} opacity={op}>
            <CarbonylDiagram
              formula={c.formula}
              cx={cx}
              cy={cy}
              scale={scale}
              fontSize={16}
              showGuides
              markerPrefix={`struct-s1-${idx}`}
            />
            {/* Subtle C -> M sigma coordination pulses along terminal CO bonds */}
            {!reducedMotion &&
              layout.terminals.map((lig, lIdx) => {
                const t = (cycle + lIdx * 0.18 + idx * 0.11) % 1
                const lx = cx + lig.x * scale
                const ly = cy + lig.y * scale
                const px = lerp(lx, cx, 0.25 + 0.5 * t)
                const py = lerp(ly, cy, 0.25 + 0.5 * t)
                return (
                  <circle
                    key={lig.id}
                    cx={px}
                    cy={py}
                    r={2.8 + 0.8 * pulse}
                    fill={SIGMA_TONE}
                    fillOpacity={0.75}
                  />
                )
              })}
            <text x={cx} y={306} textAnchor="middle" fontSize={16} fontWeight={700} fill="var(--fg)">
              {c.displayFormula}
            </text>
            {isTbp ? (
              <>
                <text x={cx} y={330} textAnchor="middle" fontSize={15} fill="var(--fg-muted)">
                  Trigonal
                </text>
                <text x={cx} y={350} textAnchor="middle" fontSize={15} fill="var(--fg-muted)">
                  bipyramidal
                </text>
              </>
            ) : (
              <text x={cx} y={330} textAnchor="middle" fontSize={15} fill="var(--fg-muted)">
                {c.geometry.charAt(0).toUpperCase() + c.geometry.slice(1)}
              </text>
            )}
          </g>
        )
      })}

      <text x={W / 2} y={406} textAnchor="middle" fontSize={15} fill="var(--fg-muted)">
        Every CO ligand attaches to the metal through its carbon atom.
      </text>
    </g>
  )
}

function MnDimerScene({
  play,
  cycle,
  reducedMotion,
}: {
  play: number
  cycle: number
  reducedMotion: boolean
}) {
  const cx = W / 2
  const cy = 206
  const pulse = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)
  const bondGrow = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.15, 0.85))
  const layout = carbonylLayout(MN_CARBONYL.formula)
  const m1 = layout.metals[0]
  const m2 = layout.metals[1]
  const x1 = cx + m1.x + 24
  const x2 = cx + m2.x - 24
  const midX = lerp(x1, x2, 0.5)
  const curX2 = lerp(x1, x2, bondGrow)

  return (
    <g>
      <text x={W / 2} y={36} textAnchor="middle" fontSize={17} fontWeight={600} fill="var(--fg)">
        {`${MN_CARBONYL.displayFormula}: ${MN_CARBONYL.name}`}
      </text>

      <CarbonylDiagram
        formula={MN_CARBONYL.formula}
        cx={cx}
        cy={cy}
        scale={1}
        fontSize={16}
        highlightMetalBond
        muteTerminalCO
        markerPrefix="struct-s2"
      />

      {/* Animated Mn-Mn metal-metal bond energy pulse */}
      <line
        x1={x1}
        y1={cy}
        x2={curX2}
        y2={cy}
        stroke="var(--db-3d)"
        strokeWidth={10 + 4 * pulse}
        strokeOpacity={0.18 + 0.2 * pulse}
        strokeLinecap="round"
      />
      {!reducedMotion && (
        <>
          <circle cx={lerp(x1, x2, cycle)} cy={cy} r={4.2} fill="var(--db-3d)" />
          <circle cx={lerp(x2, x1, cycle)} cy={cy} r={4.2} fill="var(--db-3d)" />
        </>
      )}
      <circle
        cx={midX}
        cy={cy}
        r={5 + 3 * pulse}
        fill="none"
        stroke="var(--db-3d)"
        strokeWidth={1.6}
        strokeOpacity={reducedMotion ? 0.4 : 0.65 - 0.35 * pulse}
      />

      <text x={W / 2} y={368} textAnchor="middle" fontSize={16} fontWeight={600} fill="var(--fg)">
        Two square pyramidal Mn(CO)₅ units joined by a Mn-Mn bond
      </text>
      <text x={W / 2} y={394} textAnchor="middle" fontSize={15} fill="var(--fg-muted)">
        All 10 CO ligands are terminal (0 bridging CO).
      </text>
    </g>
  )
}

function CoBridgedScene({
  play,
  cycle,
  reducedMotion,
}: {
  play: number
  cycle: number
  reducedMotion: boolean
}) {
  const cx = W / 2
  const cy = 204
  const scale = 0.94
  const pulse = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)
  const layout = carbonylLayout(CO_CARBONYL.formula)
  const bridgeAlpha = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.1, 0.75))

  return (
    <g>
      <text x={W / 2} y={36} textAnchor="middle" fontSize={17} fontWeight={600} fill="var(--fg)">
        {`${CO_CARBONYL.displayFormula}: ${CO_CARBONYL.name}`}
      </text>

      <CarbonylDiagram
        formula={CO_CARBONYL.formula}
        cx={cx}
        cy={cy}
        scale={scale}
        fontSize={16}
        highlightBridges
        markerPrefix="struct-s3"
      />

      {/* Animated bridging CO bond pulses + Co-Co pulse */}
      <g opacity={bridgeAlpha}>
        {layout.bridges.map((br, idx) => {
          const bx = cx + br.cx * scale
          const by = cy + br.cy * scale
          const oy = cy + br.oy * scale
          const m1 = layout.metals[0]
          const m2 = layout.metals[1]
          const m1x = cx + m1.x * scale
          const m2x = cx + m2.x * scale
          const t1 = (cycle + idx * 0.5) % 1
          return (
            <g key={br.id}>
              <ellipse
                cx={bx}
                cy={(by + oy) / 2}
                rx={30 + 3 * pulse}
                ry={Math.abs(oy - by) / 2 + 18 + 2 * pulse}
                fill="none"
                stroke={PI_TONE}
                strokeWidth={1.8}
                strokeOpacity={0.35 + 0.45 * pulse}
                strokeDasharray="6 4"
                className={!reducedMotion ? motionStyles.flowDash : undefined}
              />
              {!reducedMotion && (
                <>
                  <circle cx={lerp(m1x, bx, t1)} cy={lerp(cy, by, t1)} r={3.6} fill={PI_TONE} />
                  <circle cx={lerp(m2x, bx, t1)} cy={lerp(cy, by, t1)} r={3.6} fill={PI_TONE} />
                </>
              )}
            </g>
          )
        })}
      </g>

      {/* Callout pointing to the top bridging CO */}
      <line x1={312} y1={116} x2={360} y2={92} stroke="var(--db-3d)" strokeWidth={1.6} />
      <text x={366} y={96} fontSize={15} fontWeight={600} fill="var(--db-3d)">
        bridging CO
      </text>

      <text x={W / 2} y={372} textAnchor="middle" fontSize={16} fontWeight={700} fill="var(--fg)">
        {bridgeCountCaption(CO_CARBONYL)}
      </text>
      <text x={W / 2} y={398} textAnchor="middle" fontSize={15} fill="var(--fg-muted)">
        Two CO groups bridge across the Co-Co bond; six CO groups are terminal.
      </text>
    </g>
  )
}

function ariaLabelFor(visual: ReturnType<typeof structuresStepVisual>): string {
  switch (visual) {
    case 'single-metal':
      return 'Single-metal homoleptic carbonyls: tetrahedral Ni(CO)4, trigonal bipyramidal Fe(CO)5, and octahedral Cr(CO)6.'
    case 'mn-dimer':
      return 'Decacarbonyldimanganese(0), [Mn2(CO)10]: two square pyramidal Mn(CO)5 units joined by a highlighted Mn-Mn bond.'
    case 'co-bridged':
      return 'Octacarbonyldicobalt(0), [Co2(CO)8]: Co-Co bond bridged by two CO groups plus six terminal CO groups, 8 CO total.'
  }
}

export function CarbonylStructures({ step, reducedMotion }: CarbonylStructuresProps) {
  const visual = structuresStepVisual(step)
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const [replay, setReplay] = useState({ visual, tick: 0 })

  const play = useProgressPlay(`${visual}-${replay.visual === visual ? replay.tick : 0}`, reducedMotion, 1.85)
  const cycle = useAmbientCycle(isActive && !reducedMotion, reducedMotion, 3.6, 0.35)

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        role="img"
        aria-label={ariaLabelFor(visual)}
        className={motionStyles.scrollySvg}
      >
        {visual === 'single-metal' && <SingleMetalScene play={play} cycle={cycle} reducedMotion={reducedMotion} />}
        {visual === 'mn-dimer' && <MnDimerScene play={play} cycle={cycle} reducedMotion={reducedMotion} />}
        {visual === 'co-bridged' && <CoBridgedScene play={play} cycle={cycle} reducedMotion={reducedMotion} />}
      </svg>

      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>
          {visual === 'single-metal' && 'Step 1: Terminal CO ligands bond via C in Ni(CO)₄, Fe(CO)₅, Cr(CO)₆'}
          {visual === 'mn-dimer' && 'Step 2: Direct Mn–Mn metal-metal bond joins two Mn(CO)₅ units'}
          {visual === 'co-bridged' && 'Step 3: Two bridging CO ligands span the Co–Co bond'}
        </p>
        <div className={motionStyles.scrollyBtnGroup}>
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            onClick={() => setReplay((prev) => ({ visual, tick: prev.tick + 1 }))}
          >
            Replay
          </button>
        </div>
      </div>
    </div>
  )
}
