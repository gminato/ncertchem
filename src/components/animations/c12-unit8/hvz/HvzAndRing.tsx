'use client'

import { useRef, useState, type CSSProperties, type ReactNode } from 'react'
import {
  lerp,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
  useTween,
} from '@/components/animations/c12-unit6/scrolly-motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'
import { useIsActive } from '@/components/simulation/useIsActive'
import { BenzeneRing, CurvedArrow, lonePairAnchor, SkeletalFormula } from '@/components/organic'
import { ROLE_TONE } from '@/components/vocab/organic6'
import { parseSmiles } from '@/lib/chem/molecule-parse'
import { unit8Name } from '@/lib/chem/ncert-c12-unit8-data'
import { SMath } from '@/lib/stable-math'
import { HVZ_MOLECULES, HVZ_STEP_STATES, type HvzMoleculeKey } from './hvz-steps'

export interface HvzAndRingProps {
  /** 0-based Step index from Scrolly. */
  step: number
  reducedMotion: boolean
}

/** One viewBox for every Step, so the panel keeps its size as the reader scrolls. */
const W = 580
const H = 460
const FONT = 'var(--font-sans)'
const INK = 'var(--fg)'
const MUTED = 'var(--fg-muted)'
const ACCENT = 'var(--accent)'
/** Highlight wash of the α-carbon and the meta carbon: a tint of the accent, readable in both themes. */
const HIGHLIGHT: CSSProperties = { ['--highlight' as string]: 'color-mix(in srgb, var(--accent) 26%, transparent)' }
const RING_R = 92
/** y of the reaction arrow, and of the skeletal drawings' centres. */
const Y = 200

/** Vertex of a benzene ring: position 1 is the top, positions run clockwise (as BenzeneRing draws them). */
function ringPoint(cx: number, cy: number, position: number) {
  const a = ((-90 + (position - 1) * 60) * Math.PI) / 180
  return { x: cx + RING_R * SMath.cos(a), y: cy + RING_R * SMath.sin(a) }
}

function Caption({ y, children, muted = false, opacity = 1 }: { y: number; children: ReactNode; muted?: boolean; opacity?: number }) {
  return (
    <text x={W / 2} y={y} textAnchor="middle" fontSize={15} fontFamily={FONT} fill={muted ? MUTED : INK} opacity={opacity}>
      {children}
    </text>
  )
}

function Molecule({
  id,
  x,
  scale,
  highlight,
  opacity = 1,
}: {
  id: HvzMoleculeKey
  x: number
  scale: number
  highlight?: readonly number[]
  opacity?: number
}) {
  const graph = parseSmiles(HVZ_MOLECULES[id].smiles)
  return (
    <g style={HIGHLIGHT} opacity={opacity}>
      <SkeletalFormula graph={graph} scale={scale} x={x} y={Y} highlightAtoms={highlight} />
    </g>
  )
}

/** Reaction arrow with optional draw-in progress, label above (reagents) and below (by-product). */
function ReactionArrow({
  x1,
  x2,
  y,
  above,
  below,
  progress = 1,
  reducedMotion,
}: {
  x1: number
  x2: number
  y: number
  above?: string
  below?: string
  progress?: number
  reducedMotion: boolean
}) {
  const mid = (x1 + x2) / 2
  const p = smooth01(progress)
  const tipX = lerp(x1 + 12, x2, p)
  return (
    <g>
      <line x1={x1} y1={y} x2={Math.max(x1, tipX - 8)} y2={y} stroke={MUTED} strokeWidth={2} />
      <polygon points={`${tipX},${y} ${tipX - 11},${y - 5} ${tipX - 11},${y + 5}`} fill={MUTED} />
      {!reducedMotion && p > 0.05 && p < 0.98 && <circle cx={tipX - 4} cy={y} r={3.5} fill={ACCENT} />}
      {above ? (
        <text x={mid} y={y - 26} textAnchor="middle" fontSize={14} fontFamily={FONT} fill={INK}>
          {above}
        </text>
      ) : null}
      {below ? (
        <text x={mid} y={y + 22} textAnchor="middle" fontSize={14} fontFamily={FONT} fill={INK}>
          {below}
        </text>
      ) : null}
    </g>
  )
}

function Cross({ cx, cy, r = 14, opacity = 1 }: { cx: number; cy: number; r?: number; opacity?: number }) {
  return (
    <g stroke="var(--rev)" strokeWidth={3} strokeLinecap="round" opacity={opacity}>
      <line x1={cx - r} y1={cy - r} x2={cx + r} y2={cy + r} />
      <line x1={cx + r} y1={cy - r} x2={cx - r} y2={cy + r} />
    </g>
  )
}

function GasBubbles({
  cx,
  baseY,
  topY,
  label,
  cycle,
  reducedMotion,
}: {
  cx: number
  baseY: number
  topY: number
  label: string
  cycle: number
  reducedMotion: boolean
}) {
  return (
    <g>
      {!reducedMotion &&
        [0, 1, 2].map((i) => {
          const p = (cycle + i * 0.33) % 1
          const by = lerp(baseY, topY, p)
          const bx = cx + (i - 1) * 14 + SMath.sin(p * Math.PI * 2) * 4
          return (
            <circle
              key={`hvz-gas-${i}`}
              cx={bx}
              cy={by}
              r={3.5}
              fill="var(--bubble-fill)"
              stroke={ACCENT}
              strokeWidth={1.3}
              opacity={0.9 - p * 0.65}
            />
          )
        })}
      <text x={cx} y={(baseY + topY) / 2} textAnchor="middle" fontSize={14} fontWeight={600} fontFamily={FONT} fill={ACCENT}>
        {label}
      </text>
    </g>
  )
}

/** Step 1: butanoic acid, its α-carbon shaded + pulsing alpha badge. */
function StepAcid({
  cycle,
  reducedMotion,
  showCount,
  onToggleCount,
}: {
  cycle: number
  reducedMotion: boolean
  showCount: boolean
  onToggleCount: () => void
}) {
  const pulse = reducedMotion ? 0 : 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)
  return (
    <g
      className={motionStyles.clickable}
      role="button"
      tabIndex={0}
      aria-label="Inspect alpha-carbon hydrogens on butanoic acid"
      onClick={onToggleCount}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onToggleCount()
        }
      }}
    >
      {!reducedMotion && (
        <circle
          cx={318}
          cy={186}
          r={24 + 5 * pulse}
          fill="none"
          stroke={ACCENT}
          strokeWidth={1.5}
          strokeDasharray="4 4"
          opacity={0.55}
        />
      )}
      <Molecule id="butanoic" x={W / 2} scale={72} highlight={[2]} />
      {showCount && (
        <text x={W / 2} y={70} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill={ACCENT}>
          α-carbon carries 2 replaceable α-hydrogens
        </text>
      )}
      <Caption y={380}>Shaded: the α-carbon, the carbon next to COOH</Caption>
      <Caption y={414} muted>
        Its α-hydrogens are the ones that can be swapped
      </Caption>
    </g>
  )
}

/** Step 2: HVZ. One α-hydrogen is swapped for Br with HBr↑ gas bubbles. */
function StepHvz({ play, cycle, reducedMotion }: { play: number; cycle: number; reducedMotion: boolean }) {
  const arrowP = reducedMotion ? 1 : segmentProgress(play, 0.06, 0.55)
  const prodOp = reducedMotion ? 1 : lerp(0.2, 1, smooth01(segmentProgress(play, 0.35, 0.9)))
  return (
    <g>
      <Molecule id="butanoic" x={135} scale={64} highlight={[2]} />
      <ReactionArrow x1={250} x2={326} y={Y} above="Br₂, red P" progress={arrowP} reducedMotion={reducedMotion} />
      {!reducedMotion && prodOp > 0.6 && (
        <GasBubbles cx={288} baseY={140} topY={64} label="HBr ↑" cycle={cycle} reducedMotion={reducedMotion} />
      )}
      <Molecule id="bromobutanoic" x={445} scale={64} highlight={[2]} opacity={prodOp} />
      <text x={445} y={344} textAnchor="middle" fontSize={14} fontFamily={FONT} fill={INK} opacity={prodOp}>
        {`${unit8Name(HVZ_MOLECULES.bromobutanoic.smiles)} + HBr`}
      </text>
      <Caption y={380}>Br replaces one α-hydrogen</Caption>
      <Caption y={414} muted>
        HBr is the by-product; the COOH group is unchanged
      </Caption>
    </g>
  )
}

/** Step 3: no α-hydrogen, so no reaction. */
function StepNoAlpha({ play, cycle, reducedMotion }: { play: number; cycle: number; reducedMotion: boolean }) {
  const arrowP = reducedMotion ? 1 : segmentProgress(play, 0.05, 0.5)
  const crossOp = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.42, 0.85))
  const pulse = reducedMotion ? 0 : 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)
  return (
    <g>
      <Molecule id="dimethylpropanoic" x={135} scale={60} highlight={[1]} />
      <ReactionArrow x1={250} x2={326} y={Y} above="Br₂, red P" progress={arrowP} reducedMotion={reducedMotion} />
      <Cross cx={288} cy={Y} opacity={crossOp} />
      <text x={288} y={248} textAnchor="middle" fontSize={14} fontWeight={600} fontFamily={FONT} fill="var(--rev)" opacity={0.65 + 0.35 * pulse}>
        0 α-H
      </text>
      <Molecule id="dimethylpropanoic" x={445} scale={60} highlight={[1]} />
      <Caption y={380}>No α-hydrogen, so no bromine can take a place</Caption>
      <Caption y={414} muted>
        The flask stays as it was
      </Caption>
    </g>
  )
}

/** Step 4: benzoic acid ring, meta carbon 3 chosen; 3-nitrobenzoic acid (or 3-bromobenzoic toggle). */
function StepRingNitration({
  play,
  cycle,
  reducedMotion,
  mode,
}: {
  play: number
  cycle: number
  reducedMotion: boolean
  mode: 'nitration' | 'bromination'
}) {
  const cx = 130
  const cy = 220
  const meta = ringPoint(cx, cy, 3)
  const outward = { x: cx + (RING_R + 26) * SMath.cos(Math.PI / 6), y: cy + (RING_R + 26) * SMath.sin(Math.PI / 6) }
  const arrowP = reducedMotion ? 1 : segmentProgress(play, 0.08, 0.56)
  const prodOp = reducedMotion ? 1 : lerp(0.25, 1, smooth01(segmentProgress(play, 0.38, 0.92)))
  const curveP = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.14, 0.66))
  const pulse = reducedMotion ? 0 : 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)
  const isBr = mode === 'bromination'

  return (
    <g>
      <BenzeneRing variant="hexagon" substituents={[{ position: 1, label: 'COOH' }]} x={cx} y={cy} />
      <g style={HIGHLIGHT}>
        <circle cx={meta.x} cy={meta.y} r={17 + 3 * pulse} fill="var(--highlight)" stroke={ACCENT} strokeWidth={1.2} />
      </g>
      {[2, 4, 6].map((p) => {
        const q = ringPoint(cx, cy, p)
        return <circle key={p} cx={q.x} cy={q.y} r={7} fill={MUTED} opacity={0.35} />
      })}
      <text x={outward.x} y={outward.y} textAnchor="middle" dominantBaseline="central" fontSize={15} fontFamily={FONT} fill={INK}>
        3
      </text>
      <CurvedArrow from={{ x: meta.x + 6, y: meta.y - 4 }} to={{ x: 266, y: 248 }} bend={-0.38} progress={curveP} headSize={10} />
      <ReactionArrow
        x1={222}
        x2={312}
        y={cy}
        above={isBr ? 'Br₂, FeBr₃' : 'HNO₃, H₂SO₄'}
        progress={arrowP}
        reducedMotion={reducedMotion}
      />
      <g opacity={prodOp}>
        <BenzeneRing
          variant="hexagon"
          substituents={[{ position: 1, label: 'COOH' }, { position: 3, label: isBr ? 'Br' : 'NO₂' }]}
          x={410}
          y={cy}
        />
      </g>
      <Caption y={380}>
        {isBr
          ? 'Br enters at carbon 3, the meta position: 3-bromobenzoic acid'
          : `NO₂ enters at carbon 3, the meta position: ${unit8Name(HVZ_MOLECULES.nitrobenzoic.smiles)}`}
      </Caption>
      <Caption y={414} muted>
        The ortho and para positions (faded) are not chosen
      </Caption>
    </g>
  )
}

/** A line from `from` (t0 to t1 along the way to `to`), shifted `off` units sideways: one line of a double bond. */
function segment(from: { x: number; y: number }, to: { x: number; y: number }, t0: number, t1: number, off: number) {
  const len = Math.hypot(to.x - from.x, to.y - from.y) || 1
  const ux = (to.x - from.x) / len
  const uy = (to.y - from.y) / len
  const at = (t: number) => ({ x: from.x + ux * t - uy * off, y: from.y + uy * t + ux * off })
  const a = at(t0)
  const b = at(t1)
  return { x1: a.x, y1: a.y, x2: b.x, y2: b.y }
}

/**
 * Step 5: Friedel–Crafts. AlCl₃ binds to the carbonyl oxygen with a lock pulse; the ring is left bare.
 */
function StepFriedelCrafts({ play, cycle, reducedMotion }: { play: number; cycle: number; reducedMotion: boolean }) {
  const cx = 240
  const cy = 290
  const top = ringPoint(cx, cy, 1)
  const c = { x: top.x, y: top.y - RING_R }
  const oxo = { x: c.x - SMath.cos(Math.PI / 6) * RING_R, y: c.y - RING_R / 2 }
  const oh = { x: c.x + SMath.cos(Math.PI / 6) * RING_R, y: c.y - RING_R / 2 }
  const al = { x: 78, y: 40 }
  const start = lonePairAnchor(oxo, SMath.atan2(al.y - oxo.y, al.x - oxo.x), 16)
  const carbonylUp = segment(c, oxo, 0, RING_R - 12, 3.5)
  const carbonylDown = segment(c, oxo, 0, RING_R - 12, -3.5)
  const hydroxyl = segment(c, oh, 0, RING_R - 18, 0)
  const arrowP = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.1, 0.62))
  const crossOp = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.48, 0.92))
  const lockPulse = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)

  return (
    <g>
      <BenzeneRing variant="hexagon" x={cx} y={cy} />
      <line x1={top.x} y1={top.y} x2={c.x} y2={c.y} stroke={INK} strokeWidth={2} />
      <line {...carbonylUp} stroke={INK} strokeWidth={2} />
      <line {...carbonylDown} stroke={INK} strokeWidth={2} />
      <line {...hydroxyl} stroke={INK} strokeWidth={2} />
      <text x={oxo.x} y={oxo.y} textAnchor="middle" dominantBaseline="central" fontSize={15} fontFamily={FONT} fill={INK}>
        O
      </text>
      <text x={oh.x} y={oh.y} textAnchor="middle" dominantBaseline="central" fontSize={15} fontFamily={FONT} fill={INK}>
        OH
      </text>
      <circle
        cx={al.x - 16}
        cy={al.y}
        r={24 + 5 * lockPulse}
        fill="var(--ox)"
        fillOpacity={0.12 + 0.1 * lockPulse}
        stroke="var(--ox)"
        strokeWidth={1.4}
      />
      <text x={al.x} y={al.y} textAnchor="end" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily={FONT} fill={ROLE_TONE.electrophilicCarbon}>
        AlCl₃
      </text>
      <CurvedArrow from={start} to={{ x: al.x + 4, y: al.y }} bend={-0.25} progress={arrowP} />
      <text x={470} y={200} textAnchor="middle" fontSize={15} fontFamily={FONT} fill={INK}>
        CH₃Cl
      </text>
      <Cross cx={470} cy={250} opacity={crossOp} />
      <Caption y={408}>AlCl₃ binds to the carboxyl oxygen</Caption>
      <Caption y={438} muted>
        No methyl group is added: the ring stays bare
      </Caption>
    </g>
  )
}

const USES: readonly { formula: string; uses: readonly string[] }[] = [
  { formula: 'HCOOH', uses: ['rubber, textiles, dyeing, leather,', 'and electroplating'] },
  { formula: 'CH₃COOH', uses: ['solvent, and vinegar in food'] },
  { formula: 'HOOC(CH₂)₄COOH', uses: ['nylon-6,6'] },
  { formula: 'C₆H₅COOR', uses: ['esters for perfumery'] },
  { formula: 'C₆H₅COONa', uses: ['food preservative (sodium benzoate)'] },
  { formula: 'CH₃(CH₂)₁₆COOH', uses: ['soaps and detergents'] },
]

/** Step 6: a board of acids beside their uses, with clickable row highlight. */
function StepUses({
  play,
  reducedMotion,
  selectedRow,
  onSelectRow,
}: {
  play: number
  reducedMotion: boolean
  selectedRow: number | null
  onSelectRow: (k: number) => void
}) {
  const focusIdx = selectedRow ?? 0
  const tweened = useTween({ barY: 84 + focusIdx * 62 - 24 }, reducedMotion, 0.35, 'power2.out')

  return (
    <g>
      <text x={40} y={40} fontSize={16} fontWeight={600} fontFamily={FONT} fill={INK}>
        Acids and their uses
      </text>
      {selectedRow !== null && (
        <rect x={26} y={tweened.barY} width={528} height={50} rx={8} fill="var(--accent-soft)" stroke={ACCENT} strokeWidth={1.3} />
      )}
      {USES.map((row, k) => {
        const y0 = 84 + k * 62
        const rowOp = reducedMotion ? 1 : lerp(0.25, 1, smooth01(segmentProgress(play, k * 0.1, k * 0.1 + 0.35)))
        const isSel = selectedRow === k
        return (
          <g
            key={row.formula}
            opacity={selectedRow !== null && !isSel ? 0.55 : rowOp}
            className={motionStyles.clickable}
            role="button"
            tabIndex={0}
            aria-label={`Highlight uses for ${row.formula}`}
            onClick={() => onSelectRow(k)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onSelectRow(k)
              }
            }}
          >
            <text x={40} y={y0} fontSize={17} fontWeight={600} fontFamily={FONT} fill={isSel ? ACCENT : INK}>
              {row.formula}
            </text>
            {row.uses.map((line, i) => (
              <text key={line} x={250} y={y0 + i * 20} fontSize={15} fontFamily={FONT} fill={isSel ? INK : MUTED}>
                {line}
              </text>
            ))}
          </g>
        )
      })}
    </g>
  )
}

export function HvzAndRing({ step, reducedMotion }: HvzAndRingProps) {
  const index = Math.min(Math.max(step, 0), HVZ_STEP_STATES.length - 1)
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)

  const [replay, setReplay] = useState<{ step: number; tick: number }>({ step: -1, tick: 0 })
  const [alphaState, setAlphaState] = useState<{ step: number; on: boolean }>({ step: -1, on: false })
  const [ringModeState, setRingModeState] = useState<{ step: number; mode: 'nitration' | 'bromination' }>({
    step: -1,
    mode: 'nitration',
  })
  const [usesState, setUsesState] = useState<{ step: number; row: number | null }>({ step: -1, row: null })

  const showAlphaCount = alphaState.step === index ? alphaState.on : false
  const ringMode = ringModeState.step === index ? ringModeState.mode : 'nitration'
  const selectedUseRow = usesState.step === index ? usesState.row : null

  const playTick = replay.step === index ? replay.tick : 0
  const play = useProgressPlay(`${index}-${playTick}-${ringMode}`, reducedMotion, 1.05)
  const cycle = useAmbientCycle(isActive && !reducedMotion, reducedMotion, 2.8, 0.35)

  const handleRun = () => {
    setReplay((prev) => ({ step: index, tick: prev.step === index ? prev.tick + 1 : 1 }))
  }

  const hint =
    index === 0
      ? 'Click the highlighted α-carbon to check its replaceable α-hydrogens.'
      : index === 1
        ? 'HVZ swaps one α-H for Br with HBr↑ gas release.'
        : index === 2
          ? 'No α-hydrogen means HVZ cannot proceed.'
          : index === 3
            ? 'Compare meta-nitration with meta-bromination on the deactivated ring.'
            : index === 4
              ? 'AlCl₃ locks onto the carbonyl oxygen, blocking Friedel–Crafts.'
              : 'Click any acid row to highlight its industrial and everyday uses.'

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Acids: Step ${index + 1} of ${HVZ_STEP_STATES.length}`}
        data-step={index}
        className={motionStyles.scrollySvg}
      >
        {index === 0 && (
          <StepAcid
            cycle={cycle}
            reducedMotion={reducedMotion}
            showCount={showAlphaCount}
            onToggleCount={() => setAlphaState({ step: index, on: !showAlphaCount })}
          />
        )}
        {index === 1 && <StepHvz play={play} cycle={cycle} reducedMotion={reducedMotion} />}
        {index === 2 && <StepNoAlpha play={play} cycle={cycle} reducedMotion={reducedMotion} />}
        {index === 3 && <StepRingNitration play={play} cycle={cycle} reducedMotion={reducedMotion} mode={ringMode} />}
        {index === 4 && <StepFriedelCrafts play={play} cycle={cycle} reducedMotion={reducedMotion} />}
        {index === 5 && (
          <StepUses
            play={play}
            reducedMotion={reducedMotion}
            selectedRow={selectedUseRow}
            onSelectRow={(row) => setUsesState({ step: index, row: selectedUseRow === row ? null : row })}
          />
        )}
      </svg>

      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>{hint}</p>
        <div className={motionStyles.scrollyBtnGroup}>
          {index === 3 && (
            <button
              type="button"
              className={motionStyles.scrollyBtn}
              aria-pressed={ringMode === 'bromination'}
              onClick={() =>
                setRingModeState({ step: index, mode: ringMode === 'nitration' ? 'bromination' : 'nitration' })
              }
            >
              {ringMode === 'nitration' ? 'Try Br₂ / FeBr₃' : 'Show HNO₃ / H₂SO₄'}
            </button>
          )}
          <button type="button" className={motionStyles.scrollyBtn} onClick={handleRun}>
            Run reaction
          </button>
        </div>
      </div>
    </div>
  )
}
