'use client'

import { useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { deltaText, elementColour, SkeletalFormula } from '@/components/organic'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  lerp,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
  useTween,
} from '@/components/animations/c12-unit6/scrolly-motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'
import { CARBONYL_BOILING_POINTS, unit8Name } from '@/lib/chem/ncert-c12-unit8-data'
import { SMath } from '@/lib/stable-math'
import {
  ACETONE_C,
  ACETONE_O,
  ACETONE_SMILES,
  atomAt,
  BUTANE_SMILES,
  CARBONYL_BEATS,
  type CarbonylBeat,
  LADDER_ACTIVE_K,
  LADDER_BOTTOM_Y,
  LADDER_MIN_K,
  LADDER_TOP_Y,
  ladderRow,
  ladderY,
  outwardFrom,
  PENTANAL_C,
  PENTANAL_O,
  PENTANAL_SMILES,
  PROPAN1OL_O,
  PROPAN1OL_SMILES,
  PROPANAL_C,
  PROPANAL_O,
  PROPANAL_SMILES,
  type Placed,
  type Point,
  showsLadder,
  graphOf,
} from './carbonyl-steps'

export interface CarbonylPhysicalScrollyProps {
  /** 0-based Step index from Scrolly. */
  step: number
  reducedMotion: boolean
}

/** One viewBox for every Step, so the panel keeps the same size as the reader scrolls. */
const W = 580
const H = 560
const AXIS_X = 110
const INK = 'var(--fg)'
const MUTED = 'var(--fg-muted)'
const SURFACE = 'var(--surface)'
const HBOND = 'var(--accent)'
const DELTA_PLUS = 'var(--delta-plus)'
const DELTA_MINUS = 'var(--lone-pair)'
const WATER_L = 34
const WATER_ANGLE = (104.5 * Math.PI) / 180
const LABEL_SIZE = 15
const NAME = (smiles: string) => ladderRow(smiles).name

const mol = (smiles: string, scale: number, cx: number, cy: number): Placed => ({ smiles, scale, cx, cy })

/** A molecule placed so that its atom `index` sits at `target` (SVG px). */
function placeAtom(smiles: string, scale: number, index: number, target: Point): Placed {
  const local = atomAt(mol(smiles, scale, 0, 0), index)
  return mol(smiles, scale, target.x - local.x, target.y - local.y)
}

function Name({
  x,
  y,
  children,
  fill = INK,
  weight = 400,
}: {
  x: number
  y: number
  children: ReactNode
  fill?: string
  weight?: number
}) {
  return (
    <text x={x} y={y} textAnchor="middle" fontSize={16} fontWeight={weight} fontFamily="var(--font-sans)" fill={fill}>
      {children}
    </text>
  )
}

function Drawn({ p, opacity = 1, style }: { p: Placed; opacity?: number; style?: CSSProperties }) {
  return (
    <g opacity={opacity} style={style}>
      <SkeletalFormula graph={graphOf(p.smiles)} scale={p.scale} x={p.cx} y={p.cy} showLonePairs />
    </g>
  )
}

/** A dashed line between two points, shortened so it stops short of labels. */
function Line({
  a,
  b,
  stroke,
  dash,
  width = 2,
  trim = 0,
  opacity = 1,
  dashOffset,
}: {
  a: Point
  b: Point
  stroke: string
  dash: string
  width?: number
  trim?: number
  opacity?: number
  dashOffset?: number
}) {
  const len = Math.hypot(b.x - a.x, b.y - a.y) || 1
  const ux = (b.x - a.x) / len
  const uy = (b.y - a.y) / len
  return (
    <line
      x1={a.x + ux * trim}
      y1={a.y + uy * trim}
      x2={b.x - ux * trim}
      y2={b.y - uy * trim}
      stroke={stroke}
      strokeWidth={width}
      strokeDasharray={dash}
      strokeDashoffset={dashOffset}
      strokeLinecap="round"
      opacity={opacity}
    />
  )
}

function Ladder({
  beat,
  mercuryK,
  progress,
  pulseWave,
  reducedMotion,
  selectedBpK,
  onSelectBpK,
}: {
  beat: CarbonylBeat
  mercuryK: number
  progress: number
  pulseWave: number
  reducedMotion: boolean
  selectedBpK: number | null
  onSelectBpK?: (bpK: number) => void
}) {
  const active = selectedBpK !== null ? [selectedBpK] : LADDER_ACTIVE_K[beat]
  const mercuryY = ladderY(Math.max(LADDER_MIN_K, mercuryK))
  const tubeH = Math.max(4, LADDER_BOTTOM_Y - mercuryY)

  return (
    <g>
      {/* Thermometer stem & GSAP-tweened mercury column */}
      <rect
        x={AXIS_X - 4}
        y={LADDER_TOP_Y}
        width={8}
        height={LADDER_BOTTOM_Y - LADDER_TOP_Y}
        rx={4}
        fill="var(--surface-raised)"
        stroke={MUTED}
        strokeWidth={1.2}
      />
      <rect
        x={AXIS_X - 3}
        y={mercuryY}
        width={6}
        height={tubeH}
        rx={3}
        fill={HBOND}
        opacity={0.85}
      />
      <circle cx={AXIS_X} cy={LADDER_BOTTOM_Y + 7} r={7.5} fill={HBOND} />
      <text x={AXIS_X} y={22} textAnchor="middle" fontSize={LABEL_SIZE} fontFamily="var(--font-sans)" fill={INK}>
        b.p. / K
      </text>
      {[260, 300, 340, 380].map((k) => (
        <g key={k}>
          <line x1={AXIS_X - 9} y1={ladderY(k)} x2={AXIS_X - 4} y2={ladderY(k)} stroke={MUTED} strokeWidth={2} />
          <text x={AXIS_X - 13} y={ladderY(k) + 5} textAnchor="end" fontSize={LABEL_SIZE} fontFamily="var(--font-sans)" fill={MUTED}>
            {k}
          </text>
        </g>
      ))}
      {CARBONYL_BOILING_POINTS.map((r, i) => {
        const on = active.includes(r.bpK)
        const y = ladderY(r.bpK)
        const rungP = reducedMotion ? 1 : smooth01(segmentProgress(progress, i * 0.08, 0.45 + i * 0.08))
        const barLen = lerp(10, 52, rungP)
        return (
          <g
            key={r.bpK}
            role={onSelectBpK ? 'button' : undefined}
            tabIndex={onSelectBpK ? 0 : undefined}
            aria-label={onSelectBpK ? `Focus ${r.name} at ${r.bpK} K` : undefined}
            className={onSelectBpK ? motionStyles.clickable : undefined}
            onClick={onSelectBpK ? () => onSelectBpK(r.bpK) : undefined}
            onKeyDown={
              onSelectBpK
                ? (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      onSelectBpK(r.bpK)
                    }
                  }
                : undefined
            }
          >
            <line
              x1={AXIS_X + 4}
              x2={AXIS_X + barLen}
              y1={y}
              y2={y}
              stroke={on ? HBOND : MUTED}
              strokeWidth={on ? 3.5 : 1.5}
              opacity={on ? 1 : 0.55}
            />
            <circle
              cx={AXIS_X}
              cy={y}
              r={on ? 5 + (reducedMotion ? 0 : 1.2 * pulseWave) : 3}
              fill={on ? HBOND : MUTED}
            />
            <text
              x={AXIS_X + 62}
              y={y + 5}
              fontSize={LABEL_SIZE}
              fontWeight={on ? 700 : 400}
              fontFamily="var(--font-sans)"
              fill={on ? INK : MUTED}
            >
              {r.bpK} K
            </text>
          </g>
        )
      })}
    </g>
  )
}

/** A water molecule: O at `at`, with one H pointing at `toward` (a hydrogen bond) and one at 104.5 degrees. */
function waterHydrogens(at: Point, toward: Point) {
  const a = SMath.atan2(toward.y - at.y, toward.x - at.x)
  const h1 = { x: at.x + WATER_L * SMath.cos(a), y: at.y + WATER_L * SMath.sin(a) }
  const b = a + WATER_ANGLE
  const h2 = { x: at.x + WATER_L * SMath.cos(b), y: at.y + WATER_L * SMath.sin(b) }
  return { h1, h2, a }
}

function Water({
  at,
  toward,
  cycle,
  pulseWave,
  reducedMotion,
  phaseOffset = 0,
}: {
  at: Point
  toward: Point
  cycle: number
  pulseWave: number
  reducedMotion: boolean
  phaseOffset?: number
}) {
  const baseA = SMath.atan2(toward.y - at.y, toward.x - at.x)
  const bob = reducedMotion ? 0 : SMath.sin((cycle + phaseOffset) * Math.PI * 2) * 2.2
  const shiftedAt = {
    x: at.x + SMath.cos(baseA) * bob,
    y: at.y + SMath.sin(baseA) * bob,
  }
  const { h1, h2, a } = waterHydrogens(shiftedAt, toward)
  const bondStart = { x: h1.x + SMath.cos(a) * 10, y: h1.y + SMath.sin(a) * 10 }
  const bondEnd = { x: toward.x - SMath.cos(a) * 14, y: toward.y - SMath.sin(a) * 14 }
  const bridgeDotT = (cycle + phaseOffset) % 1

  return (
    <g>
      <line x1={shiftedAt.x} y1={shiftedAt.y} x2={h1.x} y2={h1.y} stroke={INK} strokeWidth={2} />
      <line x1={shiftedAt.x} y1={shiftedAt.y} x2={h2.x} y2={h2.y} stroke={INK} strokeWidth={2} />
      <Line
        a={bondStart}
        b={bondEnd}
        stroke={HBOND}
        dash="1 6"
        width={3.5}
        opacity={reducedMotion ? 1 : 0.65 + 0.35 * pulseWave}
      />
      {!reducedMotion && (
        <circle
          cx={lerp(bondStart.x, bondEnd.x, bridgeDotT)}
          cy={lerp(bondStart.y, bondEnd.y, bridgeDotT)}
          r={3.2}
          fill={HBOND}
          opacity={0.75 * SMath.sin(bridgeDotT * Math.PI)}
        />
      )}
      <circle cx={shiftedAt.x} cy={shiftedAt.y} r={11} fill={SURFACE} />
      <text
        x={shiftedAt.x}
        y={shiftedAt.y + 5}
        textAnchor="middle"
        fontSize={LABEL_SIZE}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill={elementColour('O')}
      >
        O
      </text>
      {[h1, h2].map((h, i) => (
        <g key={i}>
          <circle cx={h.x} cy={h.y} r={9} fill={SURFACE} />
          <text x={h.x} y={h.y + 5} textAnchor="middle" fontSize={LABEL_SIZE} fontFamily="var(--font-sans)" fill={INK}>
            H
          </text>
        </g>
      ))}
    </g>
  )
}

/** Unit vector from a molecule's centre through one of its atoms. */
function dirFrom(p: Placed, index: number): Point {
  const a = atomAt(p, index)
  const q = outwardFrom(p, index, 1)
  return { x: q.x - a.x, y: q.y - a.y }
}

/** Two waters, each H-bonded to one lone pair of the carbonyl O (210 and 330 degrees); a third water is H-bonded to the first. */
function AcetoneWithWaters({
  p,
  cycle,
  pulseWave,
  reducedMotion,
}: {
  p: Placed
  cycle: number
  pulseWave: number
  reducedMotion: boolean
}) {
  const o = atomAt(p, ACETONE_O)
  const unit = (deg: number): Point => {
    const r = (deg * Math.PI) / 180
    return { x: SMath.cos(r), y: SMath.sin(r) }
  }
  const d1 = unit(210)
  const d2 = unit(330)
  const d3 = unit(230)
  const w1 = { x: o.x + d1.x * 112, y: o.y + d1.y * 112 }
  const w2 = { x: o.x + d2.x * 112, y: o.y + d2.y * 112 }
  const w3 = { x: w1.x + d3.x * 90, y: w1.y + d3.y * 90 }
  const lp1 = { x: o.x + d1.x * 22, y: o.y + d1.y * 22 }
  const lp2 = { x: o.x + d2.x * 22, y: o.y + d2.y * 22 }
  return (
    <g>
      {!reducedMotion && (
        <circle
          cx={o.x}
          cy={o.y}
          r={16 + 12 * cycle}
          fill="none"
          stroke={HBOND}
          strokeWidth={1.6}
          opacity={0.55 * (1 - cycle)}
        />
      )}
      <Drawn p={p} />
      <Water at={w1} toward={lp1} cycle={cycle} pulseWave={pulseWave} reducedMotion={reducedMotion} phaseOffset={0} />
      <Water at={w2} toward={lp2} cycle={cycle} pulseWave={pulseWave} reducedMotion={reducedMotion} phaseOffset={0.35} />
      <Water at={w3} toward={w1} cycle={cycle} pulseWave={pulseWave} reducedMotion={reducedMotion} phaseOffset={0.65} />
      <Name x={p.cx} y={p.cy + 64}>
        {NAME(ACETONE_SMILES)}
      </Name>
    </g>
  )
}

/** Step 3: propanal's O sits directly below acetone's C, so one dashed line joins the O (δ⁻) to the C (δ⁺). */
function DipoleOverlay({
  a,
  b,
  cycle,
  pulseWave,
  reducedMotion,
}: {
  a: Placed
  b: Placed
  cycle: number
  pulseWave: number
  reducedMotion: boolean
}) {
  const aC = atomAt(a, PROPANAL_C)
  const aO = atomAt(a, PROPANAL_O)
  const bC = atomAt(b, ACETONE_C)
  const lab = (p: Point, text: string, fill: string) => (
    <text x={p.x} y={p.y} textAnchor="middle" fontSize={LABEL_SIZE} fontWeight={600} fontFamily="var(--font-sans)" fill={fill}>
      {deltaText(text)}
    </text>
  )
  return (
    <g>
      <Line
        a={aO}
        b={bC}
        stroke={HBOND}
        dash="6 5"
        width={2.5}
        trim={12}
        opacity={reducedMotion ? 0.85 : 0.55 + 0.45 * pulseWave}
        dashOffset={reducedMotion ? undefined : -cycle * 22}
      />
      {!reducedMotion && (
        <circle
          cx={lerp(aO.x, bC.x, 0.25 + 0.5 * cycle)}
          cy={lerp(aO.y, bC.y, 0.25 + 0.5 * cycle)}
          r={3.5}
          fill={HBOND}
          opacity={0.8 * SMath.sin(cycle * Math.PI)}
        />
      )}
      {lab({ x: aC.x - 6, y: aC.y + 26 }, 'δ⁺', DELTA_PLUS)}
      {lab(outwardFrom(a, PROPANAL_O, 24), 'δ⁻', DELTA_MINUS)}
      {lab({ x: bC.x - 26, y: bC.y - 6 }, 'δ⁺', DELTA_PLUS)}
      {lab(outwardFrom(b, ACETONE_O, 24), 'δ⁻', DELTA_MINUS)}
    </g>
  )
}

/** Step 4: one dotted hydrogen bond from the left molecule's O–H hydrogen to the right O's lone pair. */
function HydrogenBondOverlay({
  a,
  b,
  cycle,
  pulseWave,
  reducedMotion,
}: {
  a: Placed
  b: Placed
  cycle: number
  pulseWave: number
  reducedMotion: boolean
}) {
  const oa = atomAt(a, PROPAN1OL_O)
  const ob = atomAt(b, PROPAN1OL_O)
  const p0 = { x: oa.x + 26, y: oa.y - 6 }
  const p1 = { x: ob.x, y: ob.y - 20 }
  return (
    <g>
      {!reducedMotion && (
        <>
          <circle cx={oa.x} cy={oa.y} r={14 + 4 * pulseWave} fill={HBOND} fillOpacity={0.18 * pulseWave} />
          <circle cx={ob.x} cy={ob.y} r={14 + 4 * pulseWave} fill={HBOND} fillOpacity={0.18 * pulseWave} />
        </>
      )}
      <Line a={p0} b={p1} stroke={HBOND} dash="1 6" width={3.5} opacity={reducedMotion ? 1 : 0.6 + 0.4 * pulseWave} />
      {!reducedMotion && (
        <circle
          cx={lerp(p0.x, p1.x, cycle)}
          cy={lerp(p0.y, p1.y, cycle)}
          r={3.6}
          fill={HBOND}
          opacity={0.85 * SMath.sin(cycle * Math.PI)}
        />
      )}
    </g>
  )
}

function Scene({
  beat,
  progress,
  cycle,
  pulseWave,
  reducedMotion,
  selectedBpK,
  onSelectBpK,
}: {
  beat: CarbonylBeat
  progress: number
  cycle: number
  pulseWave: number
  reducedMotion: boolean
  selectedBpK: number | null
  onSelectBpK: (bpK: number) => void
}) {
  switch (beat) {
    case 'ladder-all': {
      const rows = [...CARBONYL_BOILING_POINTS].sort((x, y) => y.bpK - x.bpK)
      return (
        <g>
          {rows.map((r, i) => {
            const cy = 80 + i * 100
            const rowP = reducedMotion ? 1 : smooth01(segmentProgress(progress, i * 0.1, 0.5 + i * 0.1))
            const isSel = selectedBpK === r.bpK
            const dimmed = selectedBpK !== null && !isSel
            return (
              <g
                key={r.smiles}
                role="button"
                tabIndex={0}
                aria-label={`Select ${r.name} (${r.bpK} K)`}
                className={motionStyles.clickable}
                opacity={rowP * (dimmed ? 0.36 : 1)}
                onClick={() => onSelectBpK(r.bpK)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    onSelectBpK(r.bpK)
                  }
                }}
              >
                <Line
                  a={{ x: 226, y: ladderY(r.bpK) }}
                  b={{ x: 280, y: cy }}
                  stroke={isSel ? HBOND : MUTED}
                  dash="none"
                  width={isSel ? 2.4 : 1.5}
                />
                <Drawn p={mol(r.smiles, 39, 340, cy)} />
                <Name x={340} y={cy + 50} fill={isSel ? HBOND : INK} weight={isSel ? 700 : 400}>
                  {r.name}
                </Name>
              </g>
            )
          })}
        </g>
      )
    }
    case 'butane-alone': {
      const vib = reducedMotion ? 0 : SMath.sin(cycle * Math.PI * 2) * 1.8
      const main = mol(BUTANE_SMILES, 52, 380, 280)
      const above = mol(BUTANE_SMILES, 52, 380, 190 - vib)
      const below = mol(BUTANE_SMILES, 52, 380, 370 + vib)
      return (
        <g>
          <Drawn p={above} opacity={0.45} />
          <Drawn p={below} opacity={0.45} />
          <Drawn p={main} />
          {[0, 1, 2, 3].map((i) => (
            <g key={i} opacity={reducedMotion ? 1 : 0.55 + 0.45 * pulseWave}>
              <Line a={atomAt(main, i)} b={atomAt(above, i)} stroke={MUTED} dash="4 4" trim={6} />
              <Line a={atomAt(main, i)} b={atomAt(below, i)} stroke={MUTED} dash="4 4" trim={6} />
            </g>
          ))}
          <text x={below.cx} y={370 + 60} textAnchor="middle" fontSize={16} fontFamily="var(--font-sans)" fill={INK}>
            {NAME(BUTANE_SMILES)}
          </text>
        </g>
      )
    }
    case 'dipoles': {
      const a = placeAtom(PROPANAL_SMILES, 39, PROPANAL_O, { x: 390, y: 296 })
      const b = placeAtom(ACETONE_SMILES, 39, ACETONE_C, { x: 390, y: 236 })
      const bO = atomAt(b, ACETONE_O)
      return (
        <g>
          <Drawn p={a} />
          <Drawn p={b} />
          <DipoleOverlay a={a} b={b} cycle={cycle} pulseWave={pulseWave} reducedMotion={reducedMotion} />
          <Name x={a.cx} y={a.cy + 56}>
            {NAME(PROPANAL_SMILES)}
          </Name>
          <text x={b.cx + 52} y={bO.y + 4} fontSize={16} fontFamily="var(--font-sans)" fill={INK}>
            {NAME(ACETONE_SMILES)}
          </text>
        </g>
      )
    }
    case 'hydrogen-bonds': {
      const a = placeAtom(PROPAN1OL_SMILES, 39, PROPAN1OL_O, { x: 345, y: 250 })
      const b = placeAtom(PROPAN1OL_SMILES, 39, PROPAN1OL_O, { x: 485, y: 250 })
      return (
        <g>
          <Drawn p={a} />
          <Drawn p={b} />
          <HydrogenBondOverlay a={a} b={b} cycle={cycle} pulseWave={pulseWave} reducedMotion={reducedMotion} />
          <Name x={(a.cx + b.cx) / 2} y={a.cy + 72}>
            {NAME(PROPAN1OL_SMILES)}
          </Name>
        </g>
      )
    }
    case 'acetone-water': {
      return (
        <AcetoneWithWaters
          p={placeAtom(ACETONE_SMILES, 39, ACETONE_O, { x: 380, y: 300 })}
          cycle={cycle}
          pulseWave={pulseWave}
          reducedMotion={reducedMotion}
        />
      )
    }
    case 'pentanal-water': {
      const p = mol(PENTANAL_SMILES, 39, 230, 290)
      const o = atomAt(p, PENTANAL_O)
      const c = atomAt(p, PENTANAL_C)
      const d = dirFrom(p, PENTANAL_O)
      const len = Math.hypot(d.x, d.y) || 1
      const at = { x: o.x + (d.x / len) * 80, y: o.y + (d.y / len) * 80 }
      return (
        <g>
          {!reducedMotion && (
            <circle
              cx={o.x}
              cy={o.y}
              r={14 + 10 * cycle}
              fill="none"
              stroke={HBOND}
              strokeWidth={1.6}
              opacity={0.55 * (1 - cycle)}
            />
          )}
          <Drawn p={p} style={{ ['--fg' as string]: 'var(--fg-muted)' } as CSSProperties} />
          <clipPath id="c12u8-4-carbonyl-clip">
            <rect x={c.x - 1} y={0} width={W} height={H} />
          </clipPath>
          <g clipPath="url(#c12u8-4-carbonyl-clip)">
            <Drawn p={p} />
          </g>
          <Water at={at} toward={o} cycle={cycle} pulseWave={pulseWave} reducedMotion={reducedMotion} />
          <Name x={p.cx} y={p.cy + 62}>
            {unit8Name(PENTANAL_SMILES)}
          </Name>
        </g>
      )
    }
    default:
      return null
  }
}

function hintForBeat(beat: CarbonylBeat, selectedBpK: number | null): string {
  switch (beat) {
    case 'ladder-all':
      if (selectedBpK !== null) {
        const found = CARBONYL_BOILING_POINTS.find((r) => r.bpK === selectedBpK)
        return found ? `${found.name}: ${found.bpK} K (${found.attraction}).` : 'Click any compound to inspect its rung.'
      }
      return 'Click any compound or rung to compare boiling points.'
    case 'butane-alone':
      return 'n-Butane has only weak van der Waals dispersion contacts.'
    case 'dipoles':
      return 'Aldehydes and ketones attract via δ⁺/δ⁻ dipole–dipole forces.'
    case 'hydrogen-bonds':
      return 'Propan-1-ol forms strong O–H⋯O hydrogen bonds, boiling highest.'
    case 'acetone-water':
      return 'Water donates hydrogen bonds to the carbonyl oxygen lone pairs.'
    case 'pentanal-water':
      return 'The long nonpolar chain outweighs the polar C=O head, lowering solubility.'
  }
}

/** One Scrolly panel: the ladder for Steps 1 to 4, then the water drawings for Steps 5 and 6. */
export function CarbonylPhysicalScrolly({ step, reducedMotion }: CarbonylPhysicalScrollyProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const index = Math.min(CARBONYL_BEATS.length - 1, Math.max(0, Math.round(step)))
  const beat = CARBONYL_BEATS[index]

  const [replayTick, setReplayTick] = useState(0)
  const [bpState, setBpState] = useState<{ step: number; bpK: number | null }>({ step: index, bpK: null })
  const selectedBpK = index === 0 && bpState.step === index ? bpState.bpK : null

  const toggleBpK = (bpK: number) => {
    setBpState((prev) => ({
      step: index,
      bpK: prev.step === index && prev.bpK === bpK ? null : bpK,
    }))
  }

  const progress = useProgressPlay(`${index}-${replayTick}`, reducedMotion, 0.95)
  const cycle = useAmbientCycle(isActive, reducedMotion, 2.8, 0.35)
  const pulseWave = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)

  const activeKs = selectedBpK !== null ? [selectedBpK] : LADDER_ACTIVE_K[beat]
  const targetMaxK = activeKs.length > 0 ? Math.max(...activeKs) : LADDER_MIN_K
  const tween = useTween({ mercuryK: targetMaxK }, reducedMotion, 0.65, 'power2.out')

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Physical properties of aldehydes and ketones, Step ${index + 1} of ${CARBONYL_BEATS.length}`}
        data-step={index}
        className={motionStyles.scrollySvg}
      >
        {showsLadder(beat) ? (
          <Ladder
            beat={beat}
            mercuryK={tween.mercuryK}
            progress={progress}
            pulseWave={pulseWave}
            reducedMotion={reducedMotion}
            selectedBpK={selectedBpK}
            onSelectBpK={index === 0 ? toggleBpK : undefined}
          />
        ) : null}
        <Scene
          beat={beat}
          progress={progress}
          cycle={cycle}
          pulseWave={pulseWave}
          reducedMotion={reducedMotion}
          selectedBpK={selectedBpK}
          onSelectBpK={toggleBpK}
        />
      </svg>

      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>{hintForBeat(beat, selectedBpK)}</p>
        <div className={motionStyles.scrollyBtnGroup}>
          {index === 0 && selectedBpK !== null && (
            <button
              type="button"
              className={motionStyles.scrollyBtn}
              onClick={() => setBpState({ step: index, bpK: null })}
            >
              Show all
            </button>
          )}
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            onClick={() => setReplayTick((t) => t + 1)}
          >
            Pulse attractions
          </button>
        </div>
      </div>
    </div>
  )
}
