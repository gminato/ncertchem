'use client'

import { useRef, useState, type ReactNode } from 'react'
import { Sub, Sup } from '@/components/animations/c12-unit1/ChemSvg'
import {
  lerp,
  quadPoint,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
  useTween,
} from '@/components/animations/c12-unit6/scrolly-motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'
import { useIsActive } from '@/components/simulation/useIsActive'
import { CurvedArrow } from '@/components/organic'
import { ROLE_TONE } from '@/components/vocab/organic6'
import { SMath } from '@/lib/stable-math'
import { ACID_STRENGTH_ALT, RULER_ACIDS, RULER_BANDS, STRIP_FORMULAS, pkaRow, rulerY } from './acid-strength-steps'

export interface AcidStrengthScrollyProps {
  /** 0-based Step index from Scrolly. */
  step: number
  reducedMotion: boolean
}

type Pt = { x: number; y: number }

/** One viewBox for every Step, so the panel keeps the same size as the reader scrolls. */
const W = 580
const H = 600
const FONT = 'var(--font-sans)'
const INK = 'var(--fg)'
const MUTED = 'var(--fg-muted)'
const ACCENT = 'var(--accent)'
const HILITE = 'color-mix(in srgb, var(--accent) 28%, transparent)'
/** Half-widths of labels, so bonds stop short of them. */
const LABEL_GAP = 16
const METHYL_GAP = 22
const SQRT3_OVER_2 = Math.sqrt(3) / 2
/** Carboxyl geometry at 120°: C=O straight up, the OH (or O⁻) down-right, the CH₃ down-left. y points down. */
const UP: Pt = { x: 0, y: -1 }
const DOWN_RIGHT: Pt = { x: SQRT3_OVER_2, y: 0.5 }
const DOWN_LEFT: Pt = { x: -SQRT3_OVER_2, y: 0.5 }

/** A point `len` along direction `d` from `c`; `rot` turns the direction by 180°. */
function along(c: Pt, d: Pt, len: number, rot = false): Pt {
  const s = rot ? -1 : 1
  return { x: c.x + s * d.x * len, y: c.y + s * d.y * len }
}

/** The segment from a to b, shortened by sa at a and sb at b. */
function shorten(a: Pt, b: Pt, sa: number, sb: number): [Pt, Pt] {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const len = Math.hypot(dx, dy) || 1
  const ux = dx / len
  const uy = dy / len
  return [
    { x: a.x + ux * sa, y: a.y + uy * sa },
    { x: b.x - ux * sb, y: b.y - uy * sb },
  ]
}

function Bond({
  a,
  b,
  sa = 0,
  sb = 0,
  order = 1,
  dashed = false,
  stroke = INK,
  opacity = 1,
  className,
}: {
  a: Pt
  b: Pt
  sa?: number
  sb?: number
  order?: 1 | 2
  dashed?: boolean
  stroke?: string
  opacity?: number
  className?: string
}) {
  const [p, q] = shorten(a, b, sa, sb)
  const len = Math.hypot(q.x - p.x, q.y - p.y) || 1
  const nx = (-(q.y - p.y) / len) * 4.5
  const ny = ((q.x - p.x) / len) * 4.5
  const common = {
    stroke,
    strokeWidth: 2.4,
    strokeLinecap: 'round' as const,
    strokeDasharray: dashed ? '5 5' : undefined,
    opacity,
    className,
  }
  if (order === 1) return <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} {...common} />
  return (
    <g>
      <line x1={p.x + nx} y1={p.y + ny} x2={q.x + nx} y2={q.y + ny} {...common} />
      <line x1={p.x - nx} y1={p.y - ny} x2={q.x - nx} y2={q.y - ny} {...common} />
    </g>
  )
}

function Atom({
  at,
  children,
  fill = INK,
  anchor = 'middle',
  opacity = 1,
}: {
  at: Pt
  children: ReactNode
  fill?: string
  anchor?: 'start' | 'middle' | 'end'
  opacity?: number
}) {
  return (
    <text
      x={at.x}
      y={at.y}
      textAnchor={anchor}
      dominantBaseline="central"
      fontSize={17}
      fontWeight={600}
      fontFamily={FONT}
      fill={fill}
      opacity={opacity}
    >
      {children}
    </text>
  )
}

function Caption({ y, children, fill = INK, opacity = 1 }: { y: number; children: ReactNode; fill?: string; opacity?: number }) {
  return (
    <text x={W / 2} y={y} textAnchor="middle" fontSize={15} fontFamily={FONT} fill={fill} opacity={opacity}>
      {children}
    </text>
  )
}

/** A carboxyl group CH₃–C(=O)–X drawn at 120°. `rot` turns the whole group by 180°. */
function Carboxyl({
  c,
  len,
  rot = false,
  up,
  dr,
  upPulse = 0,
  drPulse = 0,
}: {
  c: Pt
  len: number
  rot?: boolean
  up: { label: ReactNode; double?: boolean; tone?: string }
  dr: { label: ReactNode; double?: boolean; tone?: string }
  upPulse?: number
  drPulse?: number
}) {
  const oUp = along(c, UP, len, rot)
  const oDr = along(c, DOWN_RIGHT, len, rot)
  const me = along(c, DOWN_LEFT, len, rot)
  return (
    <g>
      {upPulse > 0.02 && (
        <circle
          cx={oUp.x}
          cy={oUp.y}
          r={15 + 4 * upPulse}
          fill="var(--delta-minus)"
          fillOpacity={0.14 + 0.14 * upPulse}
          stroke="var(--delta-minus)"
          strokeWidth={1.3}
          strokeOpacity={0.55 * upPulse}
        />
      )}
      {drPulse > 0.02 && (
        <circle
          cx={oDr.x}
          cy={oDr.y}
          r={15 + 4 * drPulse}
          fill="var(--delta-minus)"
          fillOpacity={0.14 + 0.14 * drPulse}
          stroke="var(--delta-minus)"
          strokeWidth={1.3}
          strokeOpacity={0.55 * drPulse}
        />
      )}
      <Bond a={c} b={oUp} sb={LABEL_GAP} order={up.double ? 2 : 1} />
      <Bond a={c} b={oDr} sb={LABEL_GAP} order={dr.double ? 2 : 1} />
      <Bond a={c} b={me} sb={METHYL_GAP} />
      <Atom at={oUp} fill={up.tone ?? INK}>
        {up.label}
      </Atom>
      <Atom at={oDr} fill={dr.tone ?? INK}>
        {dr.label}
      </Atom>
      <Atom at={me}>
        CH<Sub>3</Sub>
      </Atom>
    </g>
  )
}

/** A straight arrow pointing left or right, for an inductive pull/push. */
function InductiveArrow({
  x1,
  x2,
  y,
  pulsePhase = 0.5,
  reducedMotion,
  tone = INK,
}: {
  x1: number
  x2: number
  y: number
  pulsePhase?: number
  reducedMotion: boolean
  tone?: string
}) {
  const dir = x2 >= x1 ? 1 : -1
  const tipStart = x2 - dir * 12
  const dotX = lerp(x1, tipStart, pulsePhase)
  return (
    <g stroke={tone} fill={tone}>
      <line x1={x1} y1={y} x2={tipStart} y2={y} strokeWidth={2.2} strokeLinecap="round" />
      <polygon points={`${x2},${y} ${tipStart},${y - 6} ${tipStart},${y + 6}`} stroke="none" />
      {!reducedMotion && <circle cx={dotX} cy={y} r={3.6} fill="var(--accent)" stroke="none" />}
    </g>
  )
}

/** Two-headed resonance arrow between forms. */
function ResonanceArrow({ x1, x2, y }: { x1: number; x2: number; y: number }) {
  return (
    <g stroke={INK} fill={INK}>
      <line x1={x1 + 8} y1={y} x2={x2 - 8} y2={y} strokeWidth={2} />
      <polygon points={`${x1},${y} ${x1 + 11},${y - 6} ${x1 + 11},${y + 6}`} />
      <polygon points={`${x2},${y} ${x2 - 11},${y - 6} ${x2 - 11},${y + 6}`} />
    </g>
  )
}

/** Step 1: cyclic vapour-phase H-bonded dimer; molecules glide into pairing and H-bonds shimmer. */
function Dimer({
  play,
  cycle,
  reducedMotion,
  ringFocus,
  onToggleRing,
}: {
  play: number
  cycle: number
  reducedMotion: boolean
  ringFocus: boolean
  onToggleRing: () => void
}) {
  const P = { x: 290, y: 300 }
  const len = 100
  const sep = reducedMotion ? 0 : lerp(24, 0, smooth01(segmentProgress(play, 0, 0.5)))
  const breathe = reducedMotion ? 0 : SMath.sin(cycle * Math.PI * 2) * 2
  const A = { x: P.x - 80 - sep - breathe * 0.4, y: P.y - 22 }
  const B = { x: P.x + 80 + sep + breathe * 0.4, y: P.y + 22 }
  const hbondOp = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.35, 0.85))
  const hbPulse = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)

  return (
    <g>
      <text x={W / 2} y={48} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily={FONT} fill={INK}>
        Cyclic hydrogen-bonded dimer (survives in vapour)
      </text>
      <rect
        x={182}
        y={166}
        width={216}
        height={268}
        rx={28}
        fill={ringFocus ? HILITE : 'none'}
        fillOpacity={ringFocus ? 0.45 : 0}
        stroke={ACCENT}
        strokeWidth={ringFocus ? 2.2 : 1.4}
        strokeDasharray="6 4"
        opacity={hbondOp * (ringFocus ? 0.95 : 0.35 + 0.25 * hbPulse)}
        className={motionStyles.clickable}
        role="button"
        tabIndex={0}
        aria-label="Highlight cyclic 8-membered hydrogen-bonded ring"
        onClick={onToggleRing}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onToggleRing()
          }
        }}
      />
      <Carboxyl
        c={A}
        len={len}
        up={{ label: 'O', double: true, tone: 'var(--atom-o)' }}
        dr={{ label: 'HO', tone: 'var(--atom-o)' }}
      />
      <Carboxyl
        c={B}
        len={len}
        rot
        up={{ label: 'O', double: true, tone: 'var(--atom-o)' }}
        dr={{ label: 'HO', tone: 'var(--atom-o)' }}
      />
      <Bond
        a={along(A, DOWN_RIGHT, len)}
        b={along(B, UP, len, true)}
        sa={LABEL_GAP}
        sb={LABEL_GAP}
        dashed
        stroke={ACCENT}
        opacity={hbondOp}
        className={!reducedMotion ? motionStyles.flowDash : undefined}
      />
      <Bond
        a={along(B, DOWN_RIGHT, len, true)}
        b={along(A, UP, len)}
        sa={LABEL_GAP}
        sb={LABEL_GAP}
        dashed
        stroke={ACCENT}
        opacity={hbondOp}
        className={!reducedMotion ? motionStyles.flowDash : undefined}
      />
      {ringFocus && (
        <text x={W / 2} y={468} textAnchor="middle" fontSize={14} fontWeight={600} fontFamily={FONT} fill={ACCENT}>
          8-membered cyclic ring: two O···H–O hydrogen bonds
        </text>
      )}
      <Caption y={560} fill={MUTED}>
        Dashed lines: the hydrogen bonds that pair the two molecules
      </Caption>
    </g>
  )
}

/** Step 2: acetic acid gives its proton to water. Arrows: water lone pair to H; O–H bond onto the acid oxygen. */
function ProtonTransfer({ play, cycle, reducedMotion }: { play: number; cycle: number; reducedMotion: boolean }) {
  const c = { x: 120, y: 170 }
  const len = 80
  const acidO = along(c, DOWN_RIGHT, len)
  const baseH = { x: 262, y: 210 }
  const shift = reducedMotion ? 0 : 6 * (0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)) * smooth01(segmentProgress(play, 0.5, 1))
  const h = { x: baseH.x + shift, y: baseH.y }
  const water = { x: 340, y: 210 }
  const a1P = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.08, 0.52))
  const a2P = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.34, 0.78))
  const eqOp = reducedMotion ? 1 : lerp(0.3, 1, smooth01(segmentProgress(play, 0.45, 0.92)))
  const dot1 = quadPoint({ x: 324, y: 198 }, { x: 299, y: 178 }, { x: 274, y: 205 }, reducedMotion ? 1 : cycle)

  return (
    <g>
      <Carboxyl c={c} len={len} up={{ label: 'O', double: true, tone: 'var(--atom-o)' }} dr={{ label: 'O', tone: 'var(--atom-o)' }} />
      <Bond a={acidO} b={h} sa={LABEL_GAP} sb={10} />
      <Atom at={h} fill="var(--delta-plus)">
        H
      </Atom>
      <Bond a={water} b={{ x: 372, y: 184 }} sa={LABEL_GAP} sb={10} />
      <Bond a={water} b={{ x: 372, y: 236 }} sa={LABEL_GAP} sb={10} />
      <Atom at={water} fill={ROLE_TONE.base}>
        O
      </Atom>
      <Atom at={{ x: 372, y: 184 }}>H</Atom>
      <Atom at={{ x: 372, y: 236 }}>H</Atom>
      <circle cx={326} cy={196} r={2.6} fill={ROLE_TONE.base} />
      <circle cx={326} cy={224} r={2.6} fill={ROLE_TONE.base} />
      <CurvedArrow from={{ x: 324, y: 198 }} to={{ x: 274, y: 205 }} bend={0.45} progress={a1P} />
      <CurvedArrow from={{ x: 226, y: 218 }} to={{ x: 200, y: 214 }} bend={0.5} progress={a2P} />
      {!reducedMotion && a1P > 0.9 && <circle cx={dot1.x} cy={dot1.y} r={3.4} fill="var(--e-arrow)" opacity={0.85} />}
      <Atom at={{ x: 290, y: 300 }} opacity={eqOp}>
        CH<Sub>3</Sub>COOH + H<Sub>2</Sub>O ⇌ CH<Sub>3</Sub>COO⁻ + H<Sub>3</Sub>O⁺
      </Atom>
      <Caption y={346} opacity={eqOp}>
        K<Sub>a</Sub> = [H₃O⁺][CH₃COO⁻] / [CH₃COOH]
      </Caption>
      <Caption y={378} opacity={eqOp}>
        pK<Sub>a</Sub> = −log K<Sub>a</Sub>
      </Caption>
      <Caption y={430} fill={MUTED}>
        Water takes the proton, leaving the acetate ion behind
      </Caption>
    </g>
  )
}

/** Step 3: symmetric carboxylate RCOO⁻ two-oxygen charge oscillation + clickable contributor cards. */
function AcetateForms({
  play,
  cycle,
  reducedMotion,
  pinnedForm,
  onSelectForm,
}: {
  play: number
  cycle: number
  reducedMotion: boolean
  pinnedForm: 0 | 1 | null
  onSelectForm: (f: 0 | 1) => void
}) {
  const len = 90
  const c1 = { x: 150, y: 240 }
  const c2 = { x: 430, y: 240 }
  const osc = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)
  const arrowP = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.15, 0.78))

  // Charge weight on each oxygen: oscillates symmetrically between the two equivalent oxygens
  const topWeight = pinnedForm === 0 ? 0.15 : pinnedForm === 1 ? 0.95 : osc
  const drWeight = 1 - topWeight

  return (
    <g>
      <text x={W / 2} y={48} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily={FONT} fill={INK}>
        Carboxylate ion: symmetric delocalisation over two oxygens
      </text>

      {/* Form I clickable card */}
      <rect
        x={22}
        y={104}
        width={220}
        height={244}
        rx={12}
        fill="var(--surface-raised)"
        stroke={pinnedForm === 0 ? ACCENT : 'var(--border)'}
        strokeWidth={pinnedForm === 0 ? 2.2 : 1.3}
        opacity={pinnedForm === 1 ? 0.5 : 1}
        className={motionStyles.clickable}
        role="button"
        tabIndex={0}
        aria-label="Focus resonance form I of acetate"
        onClick={() => onSelectForm(0)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onSelectForm(0)
          }
        }}
      />
      {/* Form II clickable card */}
      <rect
        x={338}
        y={104}
        width={220}
        height={244}
        rx={12}
        fill="var(--surface-raised)"
        stroke={pinnedForm === 1 ? ACCENT : 'var(--border)'}
        strokeWidth={pinnedForm === 1 ? 2.2 : 1.3}
        opacity={pinnedForm === 0 ? 0.5 : 1}
        className={motionStyles.clickable}
        role="button"
        tabIndex={0}
        aria-label="Focus resonance form II of acetate"
        onClick={() => onSelectForm(1)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onSelectForm(1)
          }
        }}
      />

      <Carboxyl
        c={c1}
        len={len}
        up={{ label: 'O', double: true, tone: 'var(--atom-o)' }}
        dr={{ label: <>O<Sup>−</Sup></>, tone: 'var(--delta-minus)' }}
        drPulse={pinnedForm === 1 ? 0 : 0.7}
      />
      <CurvedArrow from={{ x: 214, y: 270 }} to={{ x: 186, y: 256 }} bend={0.4} progress={arrowP} headSize={10} />
      <CurvedArrow from={{ x: 156, y: 196 }} to={{ x: 162, y: 168 }} bend={-0.38} progress={arrowP} headSize={10} />

      <Carboxyl
        c={c2}
        len={len}
        up={{ label: <>O<Sup>−</Sup></>, tone: 'var(--delta-minus)' }}
        dr={{ label: 'O', double: true, tone: 'var(--atom-o)' }}
        upPulse={pinnedForm === 0 ? 0 : 0.7}
      />
      <ResonanceArrow x1={252} x2={328} y={226} />

      <Caption y={388}>Two equivalent resonance forms of CH₃COO⁻</Caption>
      <Caption y={416} fill={MUTED}>
        The two oxygen atoms share the negative charge equally
      </Caption>

      {/* Symmetric hybrid charge-oscillation bar */}
      <rect x={44} y={448} width={492} height={116} rx={12} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.3} />
      <text x={W / 2} y={474} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill={INK}>
        Resonance hybrid: two equal oxygen centres (50% / 50%)
      </text>
      <circle cx={190} cy={520} r={14 + 4 * topWeight} fill="var(--delta-minus)" fillOpacity={0.14 + 0.16 * topWeight} stroke="var(--delta-minus)" strokeWidth={1.5} />
      <text x={190} y={520} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--delta-minus)">
        δ− O
      </text>
      <line x1={218} y1={520} x2={266} y2={520} stroke={INK} strokeWidth={2.2} />
      <line x1={218} y1={526} x2={266} y2={526} stroke={ACCENT} strokeWidth={2} strokeDasharray="4 4" />
      <text x={290} y={520} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill={INK}>
        C
      </text>
      <line x1={314} y1={520} x2={362} y2={520} stroke={INK} strokeWidth={2.2} />
      <line x1={314} y1={526} x2={362} y2={526} stroke={ACCENT} strokeWidth={2} strokeDasharray="4 4" />
      <circle cx={390} cy={520} r={14 + 4 * drWeight} fill="var(--delta-minus)" fillOpacity={0.14 + 0.16 * drWeight} stroke="var(--delta-minus)" strokeWidth={1.5} />
      <text x={390} y={520} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--delta-minus)">
        O δ−
      </text>
    </g>
  )
}

const R = 50
/** Vertex k of a hexagon centred at c, k = 0 at the top, going clockwise. */
function vertex(c: Pt, k: number): Pt {
  const t = ((-90 + 60 * k) * Math.PI) / 180
  return { x: c.x + R * SMath.cos(t), y: c.y + R * SMath.sin(t) }
}

/**
 * One resonance form of the phenoxide ring. `doubles` lists edges (edge e joins vertex e and e+1)
 * drawn as double bonds; `charge` is the vertex that carries the negative charge; `exo` draws C=O at the top.
 */
function RingForm({
  c,
  doubles,
  charge,
  exo,
  highlightCharge = false,
}: {
  c: Pt
  doubles: number[]
  charge?: number
  exo: 'O⁻' | 'O='
  highlightCharge?: boolean
}) {
  const v = [0, 1, 2, 3, 4, 5].map((k) => vertex(c, k))
  const top = v[0]
  const oPt = { x: c.x, y: c.y - R - 34 }
  return (
    <g>
      {exo === 'O⁻' && highlightCharge && (
        <circle cx={oPt.x} cy={oPt.y} r={16} fill="var(--delta-minus)" fillOpacity={0.2} stroke="var(--delta-minus)" strokeWidth={1.5} />
      )}
      {charge !== undefined ? (
        <circle
          cx={v[charge].x}
          cy={v[charge].y}
          r={highlightCharge ? 16 : 12}
          fill={HILITE}
          stroke={highlightCharge ? ACCENT : 'none'}
          strokeWidth={1.5}
        />
      ) : null}
      {v.map((p, e) => (
        <Bond key={`e${e}`} a={p} b={v[(e + 1) % 6]} order={doubles.includes(e) ? 2 : 1} />
      ))}
      <Bond a={top} b={oPt} sb={LABEL_GAP} order={exo === 'O=' ? 2 : 1} />
      <Atom at={oPt} fill={exo === 'O⁻' ? 'var(--delta-minus)' : 'var(--atom-o)'}>
        {exo === 'O⁻' ? <>O<Sup>−</Sup></> : 'O'}
      </Atom>
      {charge !== undefined ? (
        <text
          x={v[charge].x + ((v[charge].x - c.x) / R) * 26}
          y={v[charge].y + ((v[charge].y - c.y) / R) * 26}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={18}
          fontFamily={FONT}
          fill={INK}
        >
          −
        </text>
      ) : null}
    </g>
  )
}

/** Step 4: phenoxide, the O⁻ form beside the two ring-carbanion forms (non-equivalent). */
function PhenoxideForms({
  play,
  cycle,
  reducedMotion,
  pinnedForm,
  onSelectForm,
}: {
  play: number
  cycle: number
  reducedMotion: boolean
  pinnedForm: 0 | 1 | 2 | null
  onSelectForm: (idx: 0 | 1 | 2) => void
}) {
  const cs = [
    { x: 110, y: 280 },
    { x: 290, y: 280 },
    { x: 470, y: 280 },
  ]
  const activeIdx = pinnedForm !== null ? pinnedForm : reducedMotion ? 0 : Math.floor(cycle * 3) % 3
  const arrowP = reducedMotion ? 1 : smooth01(segmentProgress(play, 0.15, 0.8))
  const labels = ['On oxygen', 'On ortho carbon', 'On para carbon'] as const
  const notes = [
    'Major contributor: charge on electronegative oxygen',
    'Minor contributor: negative charge on less electronegative ortho carbon',
    'Minor contributor: negative charge on less electronegative para carbon',
  ] as const

  return (
    <g>
      <Caption y={70}>C₆H₅O⁻ (phenoxide): three of its resonance forms</Caption>
      {cs.map((pt, i) => (
        <rect
          key={labels[i]}
          x={pt.x - 84}
          y={136}
          width={168}
          height={272}
          rx={12}
          fill="var(--surface-raised)"
          stroke={activeIdx === i ? ACCENT : 'var(--border)'}
          strokeWidth={activeIdx === i ? 2.2 : 1.2}
          opacity={pinnedForm !== null && pinnedForm !== i ? 0.45 : 1}
          className={motionStyles.clickable}
          role="button"
          tabIndex={0}
          aria-label={`Select phenoxide form: ${labels[i]}`}
          onClick={() => onSelectForm(i as 0 | 1 | 2)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              onSelectForm(i as 0 | 1 | 2)
            }
          }}
        />
      ))}
      <RingForm c={cs[0]} doubles={[1, 3, 5]} exo="O⁻" highlightCharge={activeIdx === 0} />
      <CurvedArrow from={{ x: 122, y: 196 }} to={{ x: 114, y: 214 }} bend={-0.35} progress={arrowP} headSize={9} />
      <RingForm c={cs[1]} doubles={[2, 4]} charge={1} exo="O=" highlightCharge={activeIdx === 1} />
      <RingForm c={cs[2]} doubles={[1, 4]} charge={3} exo="O=" highlightCharge={activeIdx === 2} />
      <ResonanceArrow x1={188} x2={212} y={260} />
      <ResonanceArrow x1={368} x2={392} y={260} />
      <text x={cs[0].x} y={386} textAnchor="middle" fontSize={15} fontFamily={FONT} fill={activeIdx === 0 ? ACCENT : INK}>
        On oxygen
      </text>
      <text x={cs[1].x} y={386} textAnchor="middle" fontSize={15} fontFamily={FONT} fill={activeIdx === 1 ? ACCENT : INK}>
        On ortho carbon
      </text>
      <text x={cs[2].x} y={386} textAnchor="middle" fontSize={15} fontFamily={FONT} fill={activeIdx === 2 ? ACCENT : INK}>
        On para carbon
      </text>
      <Caption y={450} fill={MUTED}>
        Shaded: the ring carbons that carry the charge
      </Caption>
      <Caption y={488} fill={activeIdx === 0 ? 'var(--success)' : 'var(--ox)'}>
        {notes[activeIdx]}
      </Caption>
    </g>
  )
}

function fmt(v: number, approx?: boolean): string {
  const s = Number.isInteger(v) ? v.toFixed(1) : v.toFixed(2)
  return (approx ? 'about ' : '') + s.replace('-', '−')
}

/** One tone per band (strong, moderately strong, weak, extremely weak). */
const BAND_TONE = ['var(--ox)', 'var(--success)', 'var(--accent)', 'var(--base)'] as const

/** Step 5: the pKa ruler with NCERT's values, bands, and GSAP useTween selection marker. */
function PkaScale({
  play,
  reducedMotion,
  selectedAcid,
  onSelectAcid,
}: {
  play: number
  reducedMotion: boolean
  selectedAcid: (typeof RULER_ACIDS)[number]
  onSelectAcid: (name: (typeof RULER_ACIDS)[number]) => void
}) {
  const AX = 300
  const nudge: Record<string, number> = { 'Benzoic acid': -7, 'Acetic acid': 9 }
  const activeRow = pkaRow(selectedAcid)
  const targetY = rulerY(activeRow.pKa) + (nudge[selectedAcid] ?? 0)
  const tweened = useTween({ markerY: targetY }, reducedMotion, 0.5, 'power2.out')

  return (
    <g>
      <text x={AX} y={78} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily={FONT} fill={INK}>
        pK<Sub>a</Sub> (NCERT values)
      </text>
      {RULER_BANDS.map((b, i) => (
        <g key={b.name}>
          <rect
            x={10}
            y={rulerY(b.from)}
            width={560}
            height={rulerY(b.to) - rulerY(b.from)}
            fill={`color-mix(in srgb, ${BAND_TONE[i]} 14%, transparent)`}
          />
          <text x={16} y={(rulerY(b.from) + rulerY(b.to)) / 2} dominantBaseline="central" fontSize={15} fontFamily={FONT} fill={INK}>
            {b.name}
          </text>
        </g>
      ))}
      <line x1={AX} y1={rulerY(-8)} x2={AX} y2={rulerY(17)} stroke={MUTED} strokeWidth={2} />
      {[0, 5, 10, 15].map((t) => (
        <g key={t}>
          <line x1={AX - 6} y1={rulerY(t)} x2={AX + 6} y2={rulerY(t)} stroke={MUTED} strokeWidth={2} />
          <text x={AX - 12} y={rulerY(t)} textAnchor="end" dominantBaseline="central" fontSize={14} fontFamily={FONT} fill={MUTED}>
            {t}
          </text>
        </g>
      ))}
      {/* GSAP tweened active marker ring */}
      <circle
        cx={AX}
        cy={tweened.markerY - (nudge[selectedAcid] ?? 0)}
        r={9}
        fill="none"
        stroke={ACCENT}
        strokeWidth={2.2}
      />
      {RULER_ACIDS.map((name, idx) => {
        const row = pkaRow(name)
        const y = rulerY(row.pKa)
        const rowOp = reducedMotion ? 1 : lerp(0.25, 1, smooth01(segmentProgress(play, idx * 0.08, idx * 0.08 + 0.4)))
        const isSel = name === selectedAcid
        return (
          <g
            key={name}
            opacity={rowOp}
            className={motionStyles.clickable}
            role="button"
            tabIndex={0}
            aria-label={`Select ${row.name}, pKa ${fmt(row.pKa, row.approx)}`}
            onClick={() => onSelectAcid(name)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onSelectAcid(name)
              }
            }}
          >
            <circle cx={AX} cy={y} r={isSel ? 5.5 : 4.5} fill={isSel ? ACCENT : INK} />
            <text
              x={AX + 18}
              y={y + (nudge[name] ?? 0)}
              dominantBaseline="central"
              fontSize={15}
              fontWeight={isSel ? 700 : 400}
              fontFamily={FONT}
              fill={isSel ? ACCENT : INK}
            >
              {`${row.name}, ${fmt(row.pKa, row.approx)}`}
            </text>
          </g>
        )
      })}
    </g>
  )
}

type StripFormula = (typeof STRIP_FORMULAS)[number]

const STRIP_EFFECT: Record<StripFormula, { left: string; mid: string; right: string; dir: 'pull' | 'neutral' | 'push'; note: string }> = {
  'CF₃COOH': { left: 'F₃C', mid: '—', right: 'COOH', dir: 'pull', note: 'Strong −I pull from three F atoms stabilises COO⁻' },
  'ClCH₂COOH': { left: 'Cl', mid: 'CH₂', right: 'COOH', dir: 'pull', note: '−I pull along the chain towards Cl stabilises COO⁻' },
  'HCOOH': { left: 'H', mid: '—', right: 'COOH', dir: 'neutral', note: 'Reference: no alkyl +I push and no halogen −I pull' },
  'C₆H₅COOH': { left: 'C₆H₅', mid: '—', right: 'COOH', dir: 'pull', note: 'sp² ring carbon withdraws electron density (−I)' },
  'CH₃COOH': { left: 'CH₃', mid: '—', right: 'COOH', dir: 'push', note: '+I push from CH₃ raises electron density on COO⁻' },
  'CH₃CH₂COOH': { left: 'C₂H₅', mid: '—', right: 'COOH', dir: 'push', note: 'Stronger +I push from ethyl weakens the acid further' },
}

/** Step 6: chloroacetic acid (or clicked acid) with -I/+I inductive arrows, and the ordered strip. */
function InductiveStrip({
  cycle,
  reducedMotion,
  selectedFormula,
  onSelectFormula,
}: {
  cycle: number
  reducedMotion: boolean
  selectedFormula: StripFormula
  onSelectFormula: (f: StripFormula) => void
}) {
  const y = 180
  const idx = STRIP_FORMULAS.indexOf(selectedFormula)
  const tweened = useTween({ rowY: 350 + idx * 36 }, reducedMotion, 0.4, 'power2.out')
  const info = STRIP_EFFECT[selectedFormula]
  const arrowTone = info.dir === 'pull' ? 'var(--delta-minus)' : info.dir === 'push' ? 'var(--delta-plus)' : MUTED

  return (
    <g>
      <text x={W / 2} y={56} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily={FONT} fill={INK}>
        Inductive effect (−I pulls, +I pushes)
      </text>
      <Atom at={{ x: 110, y }} fill={info.dir === 'pull' ? 'var(--atom-hal)' : INK}>
        {info.left}
      </Atom>
      {info.mid !== '—' ? (
        <>
          <Atom at={{ x: 205, y }}>
            CH<Sub>2</Sub>
          </Atom>
          <Bond a={{ x: 110, y }} b={{ x: 205, y }} sa={22} sb={22} />
          <Bond a={{ x: 205, y }} b={{ x: 310, y }} sa={22} sb={28} />
        </>
      ) : (
        <Bond a={{ x: 110, y }} b={{ x: 310, y }} sa={26} sb={28} />
      )}
      <Atom at={{ x: 310, y }}>COOH</Atom>

      {info.dir === 'pull' && (
        <>
          <InductiveArrow
            x1={info.mid !== '—' ? 190 : 284}
            x2={132}
            y={y - 36}
            pulsePhase={cycle}
            reducedMotion={reducedMotion}
            tone={arrowTone}
          />
          {info.mid !== '—' && (
            <InductiveArrow x1={290} x2={222} y={y - 36} pulsePhase={cycle} reducedMotion={reducedMotion} tone={arrowTone} />
          )}
        </>
      )}
      {info.dir === 'push' && (
        <InductiveArrow x1={134} x2={284} y={y - 36} pulsePhase={cycle} reducedMotion={reducedMotion} tone={arrowTone} />
      )}

      <Caption y={244} fill={MUTED}>
        {selectedFormula === 'ClCH₂COOH'
          ? 'Arrows: electron density pulled along the chain towards Cl'
          : info.note}
      </Caption>
      <text x={W / 2} y={306} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill={INK}>
        Acids from strongest to weakest
      </text>

      <rect x={140} y={tweened.rowY - 17} width={340} height={28} rx={7} fill="var(--accent-soft)" />

      {STRIP_FORMULAS.map((f, i) => {
        const isSel = f === selectedFormula
        return (
          <g
            key={f}
            className={motionStyles.clickable}
            role="button"
            tabIndex={0}
            aria-label={`Inspect inductive effect for ${f}`}
            onClick={() => onSelectFormula(f)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onSelectFormula(f)
              }
            }}
          >
            <text x={200} y={350 + i * 36} textAnchor="end" fontSize={15} fontFamily={FONT} fill={MUTED}>
              {i + 1}
            </text>
            <text
              x={220}
              y={350 + i * 36}
              fontSize={15}
              fontWeight={isSel ? 700 : 400}
              fontFamily={FONT}
              fill={isSel ? ACCENT : INK}
            >
              {f}
            </text>
          </g>
        )
      })}
      <text x={400} y={350} fontSize={14} fontFamily={FONT} fill={MUTED}>
        strongest
      </text>
      <text x={400} y={350 + (STRIP_FORMULAS.length - 1) * 36} fontSize={14} fontFamily={FONT} fill={MUTED}>
        weakest
      </text>
    </g>
  )
}

/** Acid strength Scrolly: animated & interactive across all six Steps. */
export function AcidStrengthScrolly({ step, reducedMotion }: AcidStrengthScrollyProps) {
  const index = Math.min(Math.max(Math.round(step), 0), ACID_STRENGTH_ALT.length - 1)
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)

  const [replay, setReplay] = useState<{ step: number; tick: number }>({ step: -1, tick: 0 })
  const [ringFocusState, setRingFocusState] = useState<{ step: number; on: boolean }>({ step: -1, on: false })
  const [acetateState, setAcetateState] = useState<{ step: number; form: 0 | 1 | null }>({ step: -1, form: null })
  const [phenoxideState, setPhenoxideState] = useState<{ step: number; form: 0 | 1 | 2 | null }>({ step: -1, form: null })
  const [pkaAcidState, setPkaAcidState] = useState<{ step: number; acid: (typeof RULER_ACIDS)[number] }>({
    step: -1,
    acid: 'Acetic acid',
  })
  const [stripState, setStripState] = useState<{ step: number; formula: StripFormula }>({
    step: -1,
    formula: 'ClCH₂COOH',
  })

  const ringFocus = ringFocusState.step === index ? ringFocusState.on : false
  const acetateForm = acetateState.step === index ? acetateState.form : null
  const phenoxideForm = phenoxideState.step === index ? phenoxideState.form : null
  const selectedAcid = pkaAcidState.step === index ? pkaAcidState.acid : 'Acetic acid'
  const selectedFormula = stripState.step === index ? stripState.formula : 'ClCH₂COOH'

  const playTick = replay.step === index ? replay.tick : 0
  const play = useProgressPlay(`${index}-${playTick}`, reducedMotion, 1.05)
  const cycle = useAmbientCycle(isActive && !reducedMotion, reducedMotion, 2.8, 0.35)

  const handleReplay = () => {
    setReplay((prev) => ({ step: index, tick: prev.step === index ? prev.tick + 1 : 1 }))
  }

  const hint =
    index === 0
      ? 'Click the dashed ring to isolate the cyclic H-bonded pair.'
      : index === 1
        ? 'Curved arrows show lone-pair attack on the acidic proton.'
        : index === 2
          ? 'Click either resonance form, or pulse resonance to compare.'
          : index === 3
            ? 'Click any contributor to pin where the negative charge sits.'
            : index === 4
              ? 'Click any acid on the pKₐ ladder to move the marker.'
              : 'Click any acid in the series to inspect its −I or +I effect.'

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        role="img"
        aria-label={ACID_STRENGTH_ALT[index]}
        data-step={index}
        className={motionStyles.scrollySvg}
      >
        {index === 0 && (
          <Dimer
            play={play}
            cycle={cycle}
            reducedMotion={reducedMotion}
            ringFocus={ringFocus}
            onToggleRing={() => setRingFocusState({ step: index, on: !ringFocus })}
          />
        )}
        {index === 1 && <ProtonTransfer play={play} cycle={cycle} reducedMotion={reducedMotion} />}
        {index === 2 && (
          <AcetateForms
            play={play}
            cycle={cycle}
            reducedMotion={reducedMotion}
            pinnedForm={acetateForm}
            onSelectForm={(f) => setAcetateState({ step: index, form: acetateForm === f ? null : f })}
          />
        )}
        {index === 3 && (
          <PhenoxideForms
            play={play}
            cycle={cycle}
            reducedMotion={reducedMotion}
            pinnedForm={phenoxideForm}
            onSelectForm={(f) => setPhenoxideState({ step: index, form: phenoxideForm === f ? null : f })}
          />
        )}
        {index === 4 && (
          <PkaScale
            play={play}
            reducedMotion={reducedMotion}
            selectedAcid={selectedAcid}
            onSelectAcid={(acid) => setPkaAcidState({ step: index, acid })}
          />
        )}
        {index === 5 && (
          <InductiveStrip
            cycle={cycle}
            reducedMotion={reducedMotion}
            selectedFormula={selectedFormula}
            onSelectFormula={(formula) => setStripState({ step: index, formula })}
          />
        )}
      </svg>

      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>{hint}</p>
        <div className={motionStyles.scrollyBtnGroup}>
          <button type="button" className={motionStyles.scrollyBtn} onClick={handleReplay}>
            {index === 2 || index === 3 ? 'Pulse resonance' : 'Replay step'}
          </button>
        </div>
      </div>
    </div>
  )
}
