'use client'

import { useRef, useState, type ReactNode } from 'react'
import { TABLE_8_2_DERIVATIVES } from '@/lib/chem/ncert-c12-unit8-data'
import { parseSmiles } from '@/lib/chem/molecule-parse'
import { CurvedArrow, SkeletalFormula, deltaText, lonePairAnchor } from '@/components/organic'
import { ROLE_TONE } from '@/components/vocab/organic6'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  lerp,
  quadPoint,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
} from '@/components/animations/c12-unit6/scrolly-motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'
import { SMath } from '@/lib/stable-math'
import { STEP_MOLECULES, W, H, atomPoint, type PlacedMolecule } from './acetal-steps'

export interface AcetalScrollyProps {
  /** 0-based Step index from Scrolly. */
  step: number
  reducedMotion: boolean
}

type Point = { x: number; y: number }

const INK = 'var(--fg)'
const MUTED = 'var(--fg-muted)'
const UP = -Math.PI / 2

const STEP_HINTS = [
  'Dry HCl protonates carbonyl oxygen, boosting δ⁺ electrophilicity',
  'Methanol attacks protonated carbonyl; loss of H⁺ yields hemiacetal',
  'Protonation and loss of H₂O allow a second CH₃OH to form the acetal',
  'Ethylene glycol reacts with butan-2-one to form a 5-membered cyclic ketal',
  'NH₃ adds to propanal, then dehydrates (−H₂O) to give C=NH imine',
  'Click any H₂N–Z reagent row to inspect its >C=N–Z derivative',
] as const

function Mol({ p, highlightAtoms }: { p: PlacedMolecule; highlightAtoms?: number[] }) {
  return (
    <SkeletalFormula
      graph={parseSmiles(p.smiles)}
      scale={p.scale}
      x={p.cx}
      y={p.cy}
      showLonePairs
      highlightAtoms={highlightAtoms}
    />
  )
}

/** A δ⁺ mark and a soft tone disc on the electrophilic carbonyl carbon. */
function Electrophile({
  at,
  tx,
  ty,
  anchor = 'start',
  pulse = 0,
}: {
  at: Point
  tx?: number
  ty?: number
  anchor?: 'start' | 'middle' | 'end'
  pulse?: number
}) {
  return (
    <g>
      <circle cx={at.x} cy={at.y} r={20 + 4 * pulse} fill={ROLE_TONE.electrophilicCarbon} fillOpacity={0.22} />
      <text
        x={tx ?? at.x + 18}
        y={ty ?? at.y - 16}
        textAnchor={anchor}
        fontSize={16}
        fontFamily="var(--font-sans)"
        fill={ROLE_TONE.electrophilicCarbon}
      >
        {deltaText('δ⁺')}
      </text>
    </g>
  )
}

/** Methanol as written text with its O lone pair above the O. */
function MethanolText({ p, cxOverride, cyOverride }: { p: PlacedMolecule; cxOverride?: number; cyOverride?: number }) {
  const cx = cxOverride ?? p.cx
  const cy = cyOverride ?? p.cy
  const ox = cx + 10.5
  return (
    <g>
      <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={18} fontFamily="var(--font-sans)" fill={INK}>
        CH₃OH
      </text>
      <circle cx={ox - 4} cy={cy - 18} r={2.4} fill={INK} />
      <circle cx={ox + 4} cy={cy - 18} r={2.4} fill={INK} />
    </g>
  )
}

function methanolO(p: PlacedMolecule): Point {
  return { x: p.cx + 10.5, y: p.cy }
}

function WaterText({ p }: { p: PlacedMolecule }) {
  return (
    <text x={p.cx} y={p.cy} dominantBaseline="central" fontSize={18} fontFamily="var(--font-sans)" fill={INK}>
      + H₂O
    </text>
  )
}

/** Rising water-vapour micro-bubbles above a + H₂O loss site. */
function WaterBubbles({ x, y, cycle, active }: { x: number; y: number; cycle: number; active: boolean }) {
  if (!active) return null
  const offsets = [
    { dx: 0, phase: 0, r: 4.2 },
    { dx: 14, phase: 0.36, r: 3.4 },
    { dx: -12, phase: 0.68, r: 3.0 },
  ]
  return (
    <g>
      {offsets.map((b, i) => {
        const t = (cycle + b.phase) % 1
        const cy = y - t * 32
        const op = t < 0.2 ? t / 0.2 : t > 0.8 ? (1 - t) / 0.2 : 1
        return (
          <circle
            key={i}
            cx={x + b.dx + SMath.sin(t * Math.PI * 2) * 3}
            cy={cy}
            r={b.r}
            fill="var(--accent)"
            fillOpacity={0.28 * op}
            stroke="var(--accent)"
            strokeWidth={1.2}
            strokeOpacity={0.75 * op}
          />
        )
      })}
    </g>
  )
}

function PairArrow({
  from,
  index,
  to,
  bend = -0.3,
  progress = 1,
}: {
  from: PlacedMolecule
  index: number
  to: Point
  bend?: number
  progress?: number
}) {
  const start = lonePairAnchor(atomPoint(from, index), UP, 40)
  return <CurvedArrow from={start} to={to} bend={bend} gap={6} progress={progress} />
}

/** A straight down arrow with its label on the right, for a lost small molecule or H⁺. */
function DownArrow({ x, y1, y2, label, progress = 1 }: { x: number; y1: number; y2: number; label: ReactNode; progress?: number }) {
  const p = Math.min(1, Math.max(0, progress))
  const curY2 = lerp(y1 + 10, y2, p)
  return (
    <g opacity={p > 0.05 ? 1 : 0}>
      <line x1={x} y1={y1} x2={x} y2={curY2 - 9} stroke={INK} strokeWidth={2} />
      {p > 0.6 && <polygon points={`${x - 6},${curY2 - 10} ${x + 6},${curY2 - 10} ${x},${curY2}`} fill={INK} />}
      <text x={x + 12} y={(y1 + y2) / 2 + 5} fontSize={16} fontFamily="var(--font-sans)" fill={INK}>
        {label}
      </text>
    </g>
  )
}

function Caption({ children }: { children: ReactNode }) {
  return (
    <text x={W / 2} y={576} textAnchor="middle" fontSize={16} fontFamily="var(--font-sans)" fill={MUTED}>
      {children}
    </text>
  )
}

/** Table 8.2 as an interactive table: clicking any row highlights its C=N–Z product. */
function DerivativeTable({
  play,
  cycle,
  selectedRow,
  onSelect,
  reducedMotion,
}: {
  play: number
  cycle: number
  selectedRow: number
  onSelect: (idx: number) => void
  reducedMotion: boolean
}) {
  const rowTop = 104
  const rowH = 52
  const active = TABLE_8_2_DERIVATIVES[selectedRow] ?? TABLE_8_2_DERIVATIVES[5]
  const pulse = 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)

  return (
    <g>
      <text x={40} y={80} fontSize={15} fontFamily="var(--font-sans)" fill={MUTED}>
        Z group
      </text>
      <text x={200} y={80} fontSize={15} fontFamily="var(--font-sans)" fill={MUTED}>
        Product (reagent H₂N–Z)
      </text>
      {TABLE_8_2_DERIVATIVES.map((row, i) => {
        const y = rowTop + i * rowH
        const isDnp = row.product.startsWith('2,4-Dinitro')
        const isSelected = i === selectedRow
        const rowOp = reducedMotion ? 1 : lerp(0.15, 1, smooth01(segmentProgress(play, i * 0.08, i * 0.08 + 0.35)))
        return (
          <g
            key={row.z}
            opacity={rowOp}
            className={motionStyles.clickable}
            onClick={() => onSelect(i)}
          >
            <rect
              x={22}
              y={y - 6}
              width={536}
              height={rowH - 8}
              rx={8}
              fill={isSelected ? 'var(--accent)' : 'transparent'}
              fillOpacity={isSelected ? 0.09 : 0}
              stroke={isSelected ? 'var(--accent)' : 'transparent'}
              strokeWidth={1.2}
            />
            <rect x={28} y={y - 3} width={150} height={rowH - 14} rx={6} fill="var(--accent)" fillOpacity={isSelected ? 0.24 : 0.14} />
            <text x={40} y={y + 22} fontSize={15} fontWeight={isSelected ? 600 : 400} fontFamily="var(--font-sans)" fill={INK}>
              {row.z}
            </text>
            <text x={200} y={y + 22} fontSize={15} fontWeight={isSelected ? 600 : 400} fontFamily="var(--font-sans)" fill={INK}>
              {row.product}
            </text>
            {isDnp && (
              <g>
                <rect x={464} y={y + 1} width={78} height={24} rx={5} fill={ROLE_TONE.leavingGroup} />
                <text x={503} y={y + 18} textAnchor="middle" fontSize={15} fontFamily="var(--font-sans)" fill={INK}>
                  solid
                </text>
                <polygon
                  points={`${550},${y + 6} ${554},${y + 13} ${550},${y + 20} ${546},${y + 13}`}
                  fill={ROLE_TONE.leavingGroup}
                  opacity={0.55 + 0.45 * pulse}
                />
              </g>
            )}
          </g>
        )
      })}

      {/* Live selected condensation preview */}
      <rect x={28} y={482} width={524} height={46} rx={10} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1} />
      <text x={W / 2} y={510} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily="var(--font-sans)" fill={INK}>
        {`>C=O + ${active.reagentFormula} → >C=N${active.z} (${active.product}) + H₂O`}
      </text>

      <text x={W / 2} y={562} textAnchor="middle" fontSize={15} fontFamily="var(--font-sans)" fill={MUTED}>
        2,4-DNP derivatives: yellow, orange or red solids
      </text>
    </g>
  )
}

export function AcetalScrolly({ step, reducedMotion }: AcetalScrollyProps) {
  const index = Math.min(STEP_MOLECULES.length - 1, Math.max(0, Math.round(step)))
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const [replayTick, setReplayTick] = useState(0)
  const [rowState, setRowState] = useState<{ step: number; row: number }>({ step: -1, row: 5 })

  const selectedRow = rowState.step === index ? rowState.row : 5
  const play = useProgressPlay(`${index}-${replayTick}`, reducedMotion, 1.2)
  const cycle = useAmbientCycle(isActive && !reducedMotion, reducedMotion, 2.9, 0.35)
  const pulse = 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)

  const mols = STEP_MOLECULES[index]
  const get = (id: string): PlacedMolecule => {
    const p = mols.find((m) => m.id === id)
    if (!p) throw new Error(`Step ${index + 1} has no ${id}`)
    return p
  }

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={
          index === 0
            ? 'Dry HCl protonates the carbonyl oxygen of propanal'
            : index === 1
              ? 'Methanol adds to protonated propanal, the oxonium ion loses H⁺ and gives the hemiacetal'
              : index === 2
                ? 'Hemiacetal and methanol give the acetal and water, in dry HCl'
                : index === 3
                  ? 'Butan-2-one and ethylene glycol give a cyclic ketal; the two ring oxygens are highlighted'
                  : index === 4
                    ? 'Ammonia adds to propanal, the intermediate loses water and gives propanimine'
                    : 'Table 8.2: the Z group of each H₂N–Z reagent, with the 2,4-DNP derivative as a coloured solid'
        }
        data-step={index}
        className={motionStyles.scrollySvg}
      >
        {index === 0 && (() => {
          const propanal = get('propanal')
          const pro = get('pro')
          const e = atomPoint(pro, 2)
          const p1 = segmentProgress(play, 0.05, 0.45)
          const p2 = segmentProgress(play, 0.25, 0.65)
          const pDown = segmentProgress(play, 0.45, 0.8)
          const pProd = smooth01(segmentProgress(play, 0.6, 1))
          return (
            <g>
              <Mol p={propanal} />
              <text x={326} y={100} textAnchor="middle" dominantBaseline="central" fontSize={18} fontFamily="var(--font-sans)" fill={INK}>
                H
              </text>
              <line x1={340} y1={100} x2={420} y2={100} stroke={INK} strokeWidth={2} />
              <text x={434} y={100} textAnchor="middle" dominantBaseline="central" fontSize={18} fontFamily="var(--font-sans)" fill={INK}>
                Cl
              </text>
              <PairArrow from={propanal} index={3} to={{ x: 316, y: 100 }} bend={0.3} progress={p1} />
              <CurvedArrow from={{ x: 380, y: 100 }} to={{ x: 434, y: 120 }} bend={-0.3} gap={4} progress={p2} />
              <DownArrow x={210} y1={210} y2={320} label="H⁺" progress={pDown} />
              <g opacity={pProd}>
                <Mol p={pro} />
                <Electrophile at={e} tx={e.x} ty={e.y + 36} anchor="middle" pulse={pulse} />
                <text x={340} y={400} dominantBaseline="central" fontSize={18} fontFamily="var(--font-sans)" fill={INK}>
                  + Cl⁻
                </text>
              </g>
              <Caption>Dry HCl: H⁺ goes onto the carbonyl oxygen</Caption>
            </g>
          )
        })()}

        {index === 1 && (() => {
          const pro = get('pro')
          const meoh = get('meoh')
          const oxo = get('oxo')
          const hemi = get('hemi')
          const e = atomPoint(pro, 2)
          const o = methanolO(meoh)
          const tMe = smooth01(segmentProgress(play, 0, 0.35))
          const mePos = reducedMotion
            ? { x: meoh.cx, y: meoh.cy }
            : quadPoint({ x: meoh.cx + 42, y: meoh.cy - 26 }, { x: meoh.cx + 22, y: meoh.cy - 18 }, { x: meoh.cx, y: meoh.cy }, tMe)
          const pArrow = segmentProgress(play, 0.2, 0.6)
          const pOxo = smooth01(segmentProgress(play, 0.4, 0.72))
          const pDown = segmentProgress(play, 0.55, 0.85)
          const pHemi = smooth01(segmentProgress(play, 0.7, 1))
          return (
            <g>
              <Mol p={pro} />
              <MethanolText p={meoh} cxOverride={mePos.x} cyOverride={mePos.y} />
              <Electrophile at={e} tx={e.x - 22} ty={e.y + 28} anchor="end" pulse={pulse} />
              <CurvedArrow from={{ x: o.x, y: o.y - 34 }} to={e} bend={0.3} gap={8} progress={pArrow} />
              <g opacity={pOxo}>
                <Mol p={oxo} />
              </g>
              <DownArrow x={290} y1={392} y2={452} label="−H⁺" progress={pDown} />
              <g opacity={pHemi}>
                <Mol p={hemi} />
              </g>
              <Caption>Hemiacetal: one C with an OH and an OCH₃</Caption>
            </g>
          )
        })()}

        {index === 2 && (() => {
          const hemi = get('hemi')
          const meoh = get('meoh')
          const acetal = get('acetal')
          const water = get('water')
          const pDown = segmentProgress(play, 0.1, 0.55)
          const pProd = smooth01(segmentProgress(play, 0.45, 0.95))
          return (
            <g>
              <Mol p={hemi} />
              <text x={300} y={150} textAnchor="middle" dominantBaseline="central" fontSize={22} fontFamily="var(--font-sans)" fill={INK}>
                +
              </text>
              <MethanolText p={meoh} />
              <DownArrow x={290} y1={236} y2={316} label="dry HCl" progress={pDown} />
              <g opacity={pProd}>
                <Mol p={acetal} />
                <WaterText p={water} />
                <WaterBubbles x={water.cx + 42} y={water.cy - 18} cycle={cycle} active={!reducedMotion && pProd > 0.7} />
              </g>
              <Caption>Acetal, 1,1-dimethoxypropane: C₅H₁₂O₂</Caption>
            </g>
          )
        })()}

        {index === 3 && (() => {
          const ketone = get('ketone')
          const glycol = get('glycol')
          const ketal = get('ketal')
          const water = get('water')
          const pArrow = segmentProgress(play, 0.05, 0.48)
          const pDown = segmentProgress(play, 0.35, 0.72)
          const pProd = smooth01(segmentProgress(play, 0.55, 1))
          return (
            <g>
              <Mol p={ketone} />
              <Mol p={glycol} />
              <Electrophile at={atomPoint(ketone, 2)} pulse={pulse} />
              <PairArrow from={glycol} index={0} to={atomPoint(ketone, 2)} progress={pArrow} />
              <DownArrow x={290} y1={206} y2={300} label="−H₂O" progress={pDown} />
              <g opacity={pProd}>
                <Mol p={ketal} highlightAtoms={[4, 7]} />
                <WaterText p={water} />
                <WaterBubbles x={water.cx + 40} y={water.cy - 18} cycle={cycle} active={!reducedMotion && pProd > 0.7} />
              </g>
              <Caption>Cyclic ethylene glycol ketal: C₆H₁₂O₂</Caption>
            </g>
          )
        })()}

        {index === 4 && (() => {
          const propanal = get('propanal')
          const nh3 = get('nh3')
          const hemiaminal = get('hemiaminal')
          const imine = get('imine')
          const water = get('water')
          const pArrow = segmentProgress(play, 0.05, 0.42)
          const pMid = smooth01(segmentProgress(play, 0.28, 0.62))
          const pDown = segmentProgress(play, 0.5, 0.8)
          const pProd = smooth01(segmentProgress(play, 0.65, 1))
          return (
            <g>
              <Mol p={propanal} />
              <Mol p={nh3} />
              <Electrophile at={atomPoint(propanal, 2)} pulse={pulse} />
              <PairArrow from={nh3} index={0} to={atomPoint(propanal, 2)} progress={pArrow} />
              <g opacity={pMid}>
                <Mol p={hemiaminal} />
              </g>
              <DownArrow x={300} y1={410} y2={460} label="−H₂O" progress={pDown} />
              <g opacity={pProd}>
                <Mol p={imine} />
                <WaterText p={water} />
                <WaterBubbles x={water.cx + 42} y={water.cy - 18} cycle={cycle} active={!reducedMotion && pProd > 0.7} />
              </g>
              <Caption>Propanimine, CH₃CH₂CH=NH: C=N in place of C=O</Caption>
            </g>
          )
        })()}

        {index === 5 && (
          <DerivativeTable
            play={play}
            cycle={cycle}
            selectedRow={selectedRow}
            onSelect={(row) => setRowState({ step: index, row })}
            reducedMotion={reducedMotion}
          />
        )}
      </svg>

      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>{STEP_HINTS[index]}</p>
        <div className={motionStyles.scrollyBtnGroup}>
          <button type="button" className={motionStyles.scrollyBtn} onClick={() => setReplayTick((t) => t + 1)}>
            Replay step
          </button>
        </div>
      </div>
    </div>
  )
}
