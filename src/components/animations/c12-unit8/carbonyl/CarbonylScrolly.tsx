'use client'

import { useRef, useState, type ReactNode } from 'react'
import {
  drawingFrame,
  elementColour,
  freeAngle,
  lonePairPoint,
  SkeletalFormula,
} from '@/components/organic'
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
import { neighbours, parseSmiles } from '@/lib/chem/molecule-parse'
import { unit8Name } from '@/lib/chem/ncert-c12-unit8-data'
import { SMath } from '@/lib/stable-math'
import {
  ACETALDEHYDE,
  ACETONE,
  ACETOPHENONE,
  BENZALDEHYDE,
  beatAt,
  CARBONYL_BEATS,
  CHLOROBUTANAL,
  type CarbonylBeat,
  FORMALDEHYDE,
  METHYLCYCLOHEXANECARBALDEHYDE,
} from './carbonyl-steps'

export interface CarbonylScrollyProps {
  /** 0-based Step index from Scrolly. */
  step: number
  reducedMotion: boolean
}

/** One viewBox for every Step, so the panel keeps its size as the reader scrolls. */
const W = 580
const H = 640
const INK = 'var(--fg)'
const MUTED = 'var(--fg-muted)'
const ACCENT = 'var(--accent)'
const SUBSCRIPT = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉']

function subscripted(formula: string): string {
  return formula.replace(/\d/g, (d) => SUBSCRIPT[Number(d)])
}

function Caption({
  x = W / 2,
  y,
  children,
  size = 14,
  fill = INK,
  weight = 400,
  opacity = 1,
}: {
  x?: number
  y: number
  children: ReactNode
  size?: number
  fill?: string
  weight?: number
  opacity?: number
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      fontSize={size}
      fontWeight={weight}
      fontFamily="var(--font-sans)"
      fill={fill}
      opacity={opacity}
    >
      {children}
    </text>
  )
}

/** Atom positions of a drawing placed at (x, y), in the same frame SkeletalFormula uses. */
function placed(smiles: string, scale: number, x: number, y: number) {
  const frame = drawingFrame(parseSmiles(smiles), scale)
  return (i: number) => ({ x: x + frame.points[i].x, y: y + frame.points[i].y })
}

/** A soft tone behind the carbonyl carbon: the electrophilic carbon, pulsing gently when active. */
function CarbonylHalo({
  p,
  pulse = 0.5,
  reducedMotion,
  emphasized = false,
}: {
  p: { x: number; y: number }
  pulse?: number
  reducedMotion: boolean
  emphasized?: boolean
}) {
  const r = emphasized ? 20 + (reducedMotion ? 0 : 4 * pulse) : 15 + (reducedMotion ? 0 : 3 * pulse)
  const opacity = emphasized ? 0.55 - (reducedMotion ? 0 : 0.14 * pulse) : 0.34 - (reducedMotion ? 0 : 0.08 * pulse)
  return <circle cx={p.x} cy={p.y} r={r} fill={ROLE_TONE.electrophilicCarbon} fillOpacity={opacity} />
}

type Pt = { x: number; y: number }

/** Bond length of the methanal drawing in Steps 1 and 2, in viewBox units. */
const PLANAR_BOND = 200
/** Height of the molecular plane in Step 1 (and the centre line of Step 2). */
const PLANE_Y = 250
/** Gap between a bond end and an atom letter. */
const ATOM_GAP = 13

/**
 * Methanal, H₂C=O, drawn in full: C at (x0, y), O to its right on the same line, and both H atoms
 * at 120° to the C=O bond. The hydrogens are drawn, so the three σ bonds can be seen.
 */
function methanal(x0: number, y: number, bond: number) {
  const dx = bond / 2
  const dy = (bond * Math.sqrt(3)) / 2
  return {
    c: { x: x0, y },
    o: { x: x0 + bond, y },
    h1: { x: x0 - dx, y: y - dy },
    h2: { x: x0 - dx, y: y + dy },
  }
}
type Methanal = ReturnType<typeof methanal>

/** Centres a methanal drawing on X: it runs from the H atoms (x0 - bond/2) to O (x0 + bond). */
function methanalCentred(X: number, y: number, bond: number): Methanal {
  return methanal(X - bond / 4, y, bond)
}

/** The part of segment a→b that is left after `from` is cut off the start and `to` off the end. */
function between(a: Pt, b: Pt, from: number, to: number) {
  const len = Math.hypot(b.x - a.x, b.y - a.y)
  const ux = (b.x - a.x) / len
  const uy = (b.y - a.y) / len
  return { x1: a.x + ux * from, y1: a.y + uy * from, x2: b.x - ux * to, y2: b.y - uy * to }
}

/** The C–H bonds, and the C=O bond (doubled, or single in the dipolar form), growing smoothly with `drawP`. */
function MethanalBonds({
  m,
  doubleBond,
  drawP = 1,
  highlightCo = false,
}: {
  m: Methanal
  doubleBond: boolean
  drawP?: number
  highlightCo?: boolean
}) {
  const hs = [between(m.c, m.h1, ATOM_GAP, ATOM_GAP), between(m.c, m.h2, ATOM_GAP, ATOM_GAP)]
  const co = between(m.c, m.o, ATOM_GAP, ATOM_GAP)
  const offsets = doubleBond ? [-5, 5] : [0]
  return (
    <g strokeLinecap="round">
      {highlightCo && (
        <line
          x1={co.x1}
          y1={co.y1}
          x2={lerp(co.x1, co.x2, drawP)}
          y2={lerp(co.y1, co.y2, drawP)}
          stroke={ACCENT}
          strokeOpacity={0.28}
          strokeWidth={16}
        />
      )}
      <g stroke={INK} strokeWidth={2}>
        {hs.map((l, i) => (
          <line
            key={`ch-${i}`}
            x1={l.x1}
            y1={l.y1}
            x2={lerp(l.x1, l.x2, drawP)}
            y2={lerp(l.y1, l.y2, drawP)}
          />
        ))}
        {offsets.map((d) => (
          <line
            key={`co-${d}`}
            x1={co.x1}
            y1={co.y1 + d}
            x2={lerp(co.x1, co.x2, drawP)}
            y2={lerp(co.y1, co.y2, drawP) + d}
          />
        ))}
      </g>
    </g>
  )
}

/** The letters of methanal, with optional charges: ⊕ up and right of C, ⊖ up and right of O. */
function MethanalAtoms({
  m,
  carbonCharge,
  oxygenCharge,
  opacity = 1,
}: {
  m: Methanal
  carbonCharge?: string
  oxygenCharge?: string
  opacity?: number
}) {
  return (
    <g fontSize={18} fontFamily="var(--font-sans)" textAnchor="middle" dominantBaseline="central" opacity={opacity}>
      <text x={m.c.x} y={m.c.y} fill={INK}>C</text>
      <text x={m.o.x} y={m.o.y} fill={elementColour('O')}>O</text>
      <text x={m.h1.x} y={m.h1.y} fill={INK}>H</text>
      <text x={m.h2.x} y={m.h2.y} fill={INK}>H</text>
      {carbonCharge && (
        <text x={m.c.x + 9} y={m.c.y - 12} fontSize={14} fontFamily="var(--font-sans)" textAnchor="start" fill="var(--delta-plus)">
          {carbonCharge}
        </text>
      )}
      {oxygenCharge && (
        <text x={m.o.x + 9} y={m.o.y - 12} fontSize={14} fontFamily="var(--font-sans)" textAnchor="start" fill="var(--delta-minus)">
          {oxygenCharge}
        </text>
      )}
    </g>
  )
}

/** One lone pair: two dots side by side, 16 units out from the atom in direction (ux, uy). */
function LonePair({
  x,
  y,
  ux,
  uy,
  fill = INK,
  r = 2.2,
}: {
  x: number
  y: number
  ux: number
  uy: number
  fill?: string
  r?: number
}) {
  const px = -uy * 3
  const py = ux * 3
  return (
    <g fill={fill}>
      <circle cx={x + ux * 16 + px} cy={y + uy * 16 + py} r={r} />
      <circle cx={x + ux * 16 - px} cy={y + uy * 16 - py} r={r} />
    </g>
  )
}

/** Neutral oxygen has two lone pairs, to the right; the O⁻ of the dipolar form has three. */
function OxygenPairs({
  o,
  kind,
  emphasized = false,
  pulse = 0.5,
  reducedMotion = false,
}: {
  o: Pt
  kind: 'neutral' | 'anion'
  emphasized?: boolean
  pulse?: number
  reducedMotion?: boolean
}) {
  const dirs = kind === 'neutral' ? [[0.707, -0.707], [0.707, 0.707]] : [[0, -1], [0, 1], [1, 0]]
  const r = emphasized ? 2.8 + (reducedMotion ? 0 : 0.6 * pulse) : 2.2
  return (
    <g>
      {dirs.map(([ux, uy]) => (
        <LonePair key={`${ux},${uy}`} x={o.x} y={o.y} ux={ux} uy={uy} fill={emphasized ? ACCENT : INK} r={r} />
      ))}
    </g>
  )
}

function PlanarView({
  progress,
  pulseWave,
  reducedMotion,
  focus,
  onToggleFocus,
}: {
  progress: number
  pulseWave: number
  reducedMotion: boolean
  focus: string | null
  onToggleFocus: (id: string) => void
}) {
  const m = methanalCentred(W / 2, PLANE_Y, PLANAR_BOND)
  const r = 30
  const planeP = smooth01(segmentProgress(progress, 0.02, 0.36))
  const bondP = smooth01(segmentProgress(progress, 0.1, 0.56))
  const arcP = smooth01(segmentProgress(progress, 0.48, 0.85))
  const textP = smooth01(segmentProgress(progress, 0.58, 0.96))

  const startAngle = 0
  const endAngle = lerp(0, (-2 * Math.PI) / 3, arcP)
  const arcStart = { x: m.c.x + r * SMath.cos(startAngle), y: m.c.y + r * SMath.sin(startAngle) }
  const arcEnd = { x: m.c.x + r * SMath.cos(endAngle), y: m.c.y + r * SMath.sin(endAngle) }
  const label = { x: m.c.x + 31, y: m.c.y - 54 }
  const planeBreath = reducedMotion ? 1 : 1 + 0.018 * pulseWave
  const coFocused = focus === 'co'
  const planeFocused = focus === 'plane'

  return (
    <g>
      <g
        role="button"
        tabIndex={0}
        aria-label="Highlight sp2 trigonal plane"
        className={motionStyles.clickable}
        onClick={() => onToggleFocus('plane')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onToggleFocus('plane')
          }
        }}
      >
        <ellipse
          cx={W / 2}
          cy={PLANE_Y}
          rx={270 * planeBreath}
          ry={230 * planeBreath}
          fill={planeFocused ? ACCENT : MUTED}
          fillOpacity={(planeFocused ? 0.14 : 0.08) * planeP}
          stroke={planeFocused ? ACCENT : 'none'}
          strokeWidth={planeFocused ? 1.5 : 0}
        />
      </g>

      <CarbonylHalo p={m.c} pulse={pulseWave} reducedMotion={reducedMotion} emphasized={coFocused} />
      <MethanalBonds m={m} doubleBond drawP={bondP} highlightCo={coFocused} />
      <MethanalAtoms m={m} opacity={smooth01(segmentProgress(progress, 0.05, 0.35))} />
      <g opacity={smooth01(segmentProgress(progress, 0.35, 0.7))}>
        <OxygenPairs o={m.o} kind="neutral" emphasized={coFocused} pulse={pulseWave} reducedMotion={reducedMotion} />
      </g>

      <g
        role="button"
        tabIndex={0}
        aria-label="Highlight C=O bond and 120 degree angle"
        className={motionStyles.clickable}
        onClick={() => onToggleFocus('co')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onToggleFocus('co')
          }
        }}
      >
        {arcP > 0.05 && (
          <path
            d={`M ${arcStart.x} ${arcStart.y} A ${r} ${r} 0 0 0 ${arcEnd.x} ${arcEnd.y}`}
            fill="none"
            stroke={coFocused ? ACCENT : INK}
            strokeWidth={coFocused ? 2.2 : 1.5}
          />
        )}
        <Caption x={label.x} y={label.y + 5} size={14} fill={coFocused ? ACCENT : INK} weight={coFocused ? 600 : 400} opacity={arcP}>
          ≈ 120°
        </Caption>
      </g>

      <Caption y={500} size={16} weight={600} opacity={textP}>
        {unit8Name(FORMALDEHYDE.smiles)} (formaldehyde)
      </Caption>
      <Caption y={H - 56} opacity={textP}>Three σ bonds leave the carbonyl carbon, at about 120°</Caption>
      <Caption y={H - 28} fill={MUTED} opacity={textP}>All four atoms lie in one plane</Caption>
    </g>
  )
}

function PiView({
  progress,
  cycle,
  pulseWave,
  reducedMotion,
  focus,
  onToggleFocus,
}: {
  progress: number
  cycle: number
  pulseWave: number
  reducedMotion: boolean
  focus: string | null
  onToggleFocus: (id: string) => void
}) {
  const m = methanalCentred(W / 2, PLANE_Y, PLANAR_BOND)
  const mid = { x: (m.c.x + m.o.x) / 2, y: PLANE_Y }
  const half = PLANAR_BOND / 2
  const lobeY = 46

  const sigmaP = smooth01(segmentProgress(progress, 0.0, 0.3))
  const lobeP = smooth01(segmentProgress(progress, 0.16, 0.56))
  const piP = smooth01(segmentProgress(progress, 0.45, 0.88))
  const textP = smooth01(segmentProgress(progress, 0.55, 0.96))

  const cloudBreath = reducedMotion ? 0 : 2.5 * pulseWave
  const cloudOp = (focus === 'pi' ? 0.34 : 0.2) + (reducedMotion ? 0 : 0.08 * pulseWave)
  const tracerT = 0.5 + 0.42 * SMath.sin(cycle * Math.PI * 2)
  const topDot = quadPoint(
    { x: m.c.x + 8, y: PLANE_Y - lobeY },
    { x: mid.x, y: PLANE_Y - lobeY - 12 },
    { x: m.o.x - 8, y: PLANE_Y - lobeY },
    tracerT,
  )
  const botDot = quadPoint(
    { x: m.o.x - 8, y: PLANE_Y + lobeY },
    { x: mid.x, y: PLANE_Y + lobeY + 12 },
    { x: m.c.x + 8, y: PLANE_Y + lobeY },
    tracerT,
  )

  return (
    <g>
      <g
        role="button"
        tabIndex={0}
        aria-label="Highlight sideways pi overlap"
        className={motionStyles.clickable}
        onClick={() => onToggleFocus('pi')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onToggleFocus('pi')
          }
        }}
      >
        <ellipse
          cx={mid.x}
          cy={PLANE_Y - lobeY}
          rx={lerp(18, half + 20, piP)}
          ry={lerp(4, 22, lobeP) + cloudBreath}
          fill={ACCENT}
          fillOpacity={cloudOp * piP}
        />
        <ellipse
          cx={mid.x}
          cy={PLANE_Y + lobeY}
          rx={lerp(18, half + 20, piP)}
          ry={lerp(4, 22, lobeP) + cloudBreath}
          fill={ACCENT}
          fillOpacity={cloudOp * piP}
        />
        {[m.c, m.o].flatMap((p) => [
          <ellipse
            key={`up-${p.x}`}
            cx={p.x}
            cy={lerp(p.y - 12, p.y - lobeY, lobeP)}
            rx={13}
            ry={lerp(3, 22, lobeP)}
            fill={ACCENT}
            fillOpacity={(focus === 'pi' ? 0.68 : 0.52) * lobeP}
          />,
          <ellipse
            key={`dn-${p.x}`}
            cx={p.x}
            cy={lerp(p.y + 12, p.y + lobeY, lobeP)}
            rx={13}
            ry={lerp(3, 22, lobeP)}
            fill={ACCENT}
            fillOpacity={(focus === 'pi' ? 0.68 : 0.52) * lobeP}
          />,
        ])}
        {!reducedMotion && piP > 0.7 && (
          <g opacity={piP}>
            <circle cx={topDot.x} cy={topDot.y} r={4} fill={ACCENT} />
            <circle cx={botDot.x} cy={botDot.y} r={4} fill={ACCENT} />
          </g>
        )}
      </g>

      <CarbonylHalo p={m.c} pulse={pulseWave} reducedMotion={reducedMotion} />
      <MethanalBonds m={m} doubleBond drawP={sigmaP} />
      <MethanalAtoms m={m} opacity={sigmaP} />

      <g
        role="button"
        tabIndex={0}
        aria-label="Highlight oxygen lone pairs"
        className={motionStyles.clickable}
        onClick={() => onToggleFocus('lp')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onToggleFocus('lp')
          }
        }}
      >
        <circle cx={m.o.x + 14} cy={m.o.y} r={24} fill="transparent" />
        <OxygenPairs
          o={m.o}
          kind="neutral"
          emphasized={focus === 'lp'}
          pulse={pulseWave}
          reducedMotion={reducedMotion}
        />
      </g>

      <Caption y={500} size={16} weight={600} opacity={textP}>p orbitals overlap sideways</Caption>
      <Caption y={H - 56} opacity={textP}>The overlap forms the π bond, above and below the plane</Caption>
      <Caption y={H - 28} fill={MUTED} opacity={textP}>Oxygen keeps its two lone pairs</Caption>
    </g>
  )
}

function PolarisedView({
  progress,
  cycle,
  pulseWave,
  reducedMotion,
  focus,
  onToggleFocus,
}: {
  progress: number
  cycle: number
  pulseWave: number
  reducedMotion: boolean
  focus: string | null
  onToggleFocus: (id: string) => void
}) {
  const top = methanalCentred(W / 2, 150, 120)
  const left = methanalCentred(180, 400, 84)
  const right = methanalCentred(400, 400, 84)

  const topP = smooth01(segmentProgress(progress, 0.0, 0.38))
  const leftP = smooth01(segmentProgress(progress, 0.25, 0.58))
  const arrowP = smooth01(segmentProgress(progress, 0.45, 0.72))
  const rightP = smooth01(segmentProgress(progress, 0.55, 0.9))
  const textP = smooth01(segmentProgress(progress, 0.65, 0.96))

  const pullDot = quadPoint(
    { x: top.c.x + 18, y: top.c.y },
    { x: (top.c.x + top.o.x) / 2, y: top.c.y - 18 },
    { x: top.o.x - 16, y: top.o.y },
    cycle,
  )

  const leftOp = leftP * (focus === 'dipolar' ? 0.45 : 1)
  const rightOp = rightP * (focus === 'neutral' ? 0.45 : 1)

  return (
    <g>
      <g opacity={topP}>
        <CarbonylHalo p={top.c} pulse={pulseWave} reducedMotion={reducedMotion} emphasized />
        {!reducedMotion && (
          <circle
            cx={top.o.x}
            cy={top.o.y}
            r={18 + 4 * pulseWave}
            fill="var(--delta-minus)"
            fillOpacity={0.2 - 0.08 * pulseWave}
          />
        )}
        <MethanalBonds m={top} doubleBond />
        <MethanalAtoms m={top} />
        <OxygenPairs o={top.o} kind="neutral" pulse={pulseWave} reducedMotion={reducedMotion} />
        {!reducedMotion && (
          <circle cx={pullDot.x} cy={pullDot.y} r={3.5} fill={ACCENT} opacity={0.85} />
        )}
        <text
          x={top.c.x + 12}
          y={top.c.y + 22}
          fontSize={14 + (reducedMotion ? 0 : 1.2 * pulseWave)}
          fontWeight={700}
          fontFamily="var(--font-sans)"
          fill="var(--delta-plus)"
        >
          δ⁺
        </text>
        <text
          x={top.o.x + 24}
          y={top.o.y + 5}
          fontSize={14 + (reducedMotion ? 0 : 1.2 * pulseWave)}
          fontWeight={700}
          fontFamily="var(--font-sans)"
          fill="var(--delta-minus)"
        >
          δ⁻
        </text>
      </g>

      <g
        role="button"
        tabIndex={0}
        aria-label="Focus neutral resonance form"
        className={motionStyles.clickable}
        opacity={leftOp}
        onClick={() => onToggleFocus('neutral')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onToggleFocus('neutral')
          }
        }}
      >
        {focus === 'neutral' && (
          <rect x={92} y={310} width={174} height={206} rx={12} fill="var(--accent-soft)" fillOpacity={0.35} stroke={ACCENT} strokeWidth={1.5} />
        )}
        <CarbonylHalo p={left.c} pulse={pulseWave} reducedMotion={reducedMotion} />
        <MethanalBonds m={left} doubleBond />
        <MethanalAtoms m={left} />
        <OxygenPairs o={left.o} kind="neutral" />
        <Caption x={180} y={500} size={14} fill={focus === 'neutral' ? ACCENT : MUTED} weight={focus === 'neutral' ? 600 : 400}>
          neutral form
        </Caption>
      </g>

      <g opacity={arrowP}>
        <line x1={lerp(290, 268, arrowP)} y1={400} x2={lerp(290, 312, arrowP)} y2={400} stroke={INK} strokeWidth={1.6} />
        <polygon points="262,400 270,396 270,404" fill={INK} />
        <polygon points="318,400 310,396 310,404" fill={INK} />
      </g>

      <g
        role="button"
        tabIndex={0}
        aria-label="Focus dipolar resonance form"
        className={motionStyles.clickable}
        opacity={rightOp}
        onClick={() => onToggleFocus('dipolar')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onToggleFocus('dipolar')
          }
        }}
      >
        {focus === 'dipolar' && (
          <rect x={314} y={310} width={174} height={206} rx={12} fill="var(--accent-soft)" fillOpacity={0.35} stroke={ACCENT} strokeWidth={1.5} />
        )}
        <CarbonylHalo p={right.c} pulse={pulseWave} reducedMotion={reducedMotion} emphasized />
        <MethanalBonds m={right} doubleBond={false} />
        <MethanalAtoms m={right} carbonCharge="⊕" oxygenCharge="⊖" />
        <OxygenPairs o={right.o} kind="anion" />
        <Caption x={400} y={500} size={14} fill={focus === 'dipolar' ? ACCENT : MUTED} weight={focus === 'dipolar' ? 600 : 400}>
          dipolar form
        </Caption>
      </g>

      <Caption y={H - 56} opacity={textP}>δ⁺ on the carbon, δ⁻ on the oxygen</Caption>
      <Caption y={H - 28} fill={MUTED} opacity={textP}>Neutral and dipolar forms; the real molecule is a blend</Caption>
    </g>
  )
}

function AldehydeKetoneView({
  progress,
  pulseWave,
  reducedMotion,
  focus,
  onToggleFocus,
}: {
  progress: number
  pulseWave: number
  reducedMotion: boolean
  focus: string | null
  onToggleFocus: (id: string) => void
}) {
  const scale = 62
  const left = 150
  const right = 430
  const y = 230

  const leftP = smooth01(segmentProgress(progress, 0.05, 0.5))
  const rightP = smooth01(segmentProgress(progress, 0.35, 0.8))
  const textP = smooth01(segmentProgress(progress, 0.6, 0.96))

  const leftAt = placed(ACETALDEHYDE.smiles, scale, left, y)
  const rightAt = placed(ACETONE.smiles, scale, right, y)

  return (
    <g>
      <line x1={W / 2} y1={120} x2={W / 2} y2={340} stroke={MUTED} strokeOpacity={0.35} strokeWidth={1} />

      <g
        role="button"
        tabIndex={0}
        aria-label="Focus aldehyde ethanal"
        className={motionStyles.clickable}
        opacity={leftP * (focus === 'ketone' ? 0.42 : 1)}
        onClick={() => onToggleFocus('aldehyde')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onToggleFocus('aldehyde')
          }
        }}
      >
        {focus === 'aldehyde' && (
          <rect x={24} y={118} width={250} height={270} rx={12} fill="var(--accent-soft)" fillOpacity={0.3} stroke={ACCENT} strokeWidth={1.5} />
        )}
        <CarbonylHalo p={leftAt(ACETALDEHYDE.carbonyl)} pulse={pulseWave} reducedMotion={reducedMotion} emphasized={focus === 'aldehyde'} />
        <SkeletalFormula graph={parseSmiles(ACETALDEHYDE.smiles)} scale={scale} x={left} y={y} showLonePairs />
        <Caption x={left} y={345} size={16} weight={600}>{unit8Name(ACETALDEHYDE.smiles)}</Caption>
        <Caption x={left} y={370} fill={MUTED}>aldehyde: one H on the C=O</Caption>
      </g>

      <g
        role="button"
        tabIndex={0}
        aria-label="Focus ketone propan-2-one"
        className={motionStyles.clickable}
        opacity={rightP * (focus === 'aldehyde' ? 0.42 : 1)}
        onClick={() => onToggleFocus('ketone')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onToggleFocus('ketone')
          }
        }}
      >
        {focus === 'ketone' && (
          <rect x={306} y={118} width={250} height={270} rx={12} fill="var(--accent-soft)" fillOpacity={0.3} stroke={ACCENT} strokeWidth={1.5} />
        )}
        <CarbonylHalo p={rightAt(ACETONE.carbonyl)} pulse={pulseWave} reducedMotion={reducedMotion} emphasized={focus === 'ketone'} />
        <SkeletalFormula graph={parseSmiles(ACETONE.smiles)} scale={scale} x={right} y={y} showLonePairs />
        <Caption x={right} y={345} size={16} weight={600}>{unit8Name(ACETONE.smiles)}</Caption>
        <Caption x={right} y={370} fill={MUTED}>ketone: two C groups; acetone</Caption>
      </g>

      <Caption y={H - 56} opacity={textP}>The C=O unit is the same planar shape in both</Caption>
      <Caption y={H - 28} fill={MUTED} opacity={textP}>Only the groups on the carbonyl carbon change</Caption>
    </g>
  )
}

function ChainNameView({
  progress,
  pulseWave,
  reducedMotion,
  focus,
  onToggleFocus,
}: {
  progress: number
  pulseWave: number
  reducedMotion: boolean
  focus: string | null
  onToggleFocus: (id: string) => void
}) {
  const graph = parseSmiles(CHLOROBUTANAL.smiles)
  const scale = 72
  const cx = W / 2
  const cy = 240
  const frame = drawingFrame(graph, scale)

  // Chain carbons ordered C1 -> C2 -> C3 -> C4 in CC(Cl)CC=O: 4 (CHO), 3 (α), 1 (β, carries Cl), 0 (γ)
  const chainOrder = [
    { atom: 4, label: 'C1', role: 'CHO' },
    { atom: 3, label: 'C2 · α', role: 'α' },
    { atom: 1, label: 'C3 · β', role: 'β (Cl)' },
    { atom: 0, label: 'C4', role: 'terminal' },
  ] as const

  const chainBonds = [
    graph.bonds.findIndex((b) => (b.a === 4 && b.b === 3) || (b.a === 3 && b.b === 4)),
    graph.bonds.findIndex((b) => (b.a === 3 && b.b === 1) || (b.a === 1 && b.b === 3)),
    graph.bonds.findIndex((b) => (b.a === 1 && b.b === 0) || (b.a === 0 && b.b === 1)),
  ].filter((bi) => bi >= 0)

  const revealedCount = reducedMotion
    ? chainOrder.length
    : Math.max(1, Math.min(chainOrder.length, Math.floor(segmentProgress(progress, 0.06, 0.78) * chainOrder.length + 0.999)))

  const activeHighlightAtoms = chainOrder.slice(0, revealedCount).map((c) => c.atom)
  const activeHighlightBonds = chainBonds.slice(0, Math.max(0, revealedCount - 1))
  const textP = smooth01(segmentProgress(progress, 0.58, 0.96))

  return (
    <g>
      <CarbonylHalo
        p={{ x: cx + frame.points[CHLOROBUTANAL.carbonyl].x, y: cy + frame.points[CHLOROBUTANAL.carbonyl].y }}
        pulse={pulseWave}
        reducedMotion={reducedMotion}
        emphasized
      />
      <SkeletalFormula
        graph={graph}
        scale={scale}
        x={cx}
        y={cy}
        showLonePairs
        highlightAtoms={activeHighlightAtoms}
        highlightBonds={activeHighlightBonds}
        overlay={
          <g>
            {chainOrder.map((entry, idx) => {
              const stepP = reducedMotion
                ? 1
                : smooth01(segmentProgress(progress, 0.06 + idx * 0.17, 0.3 + idx * 0.17))
              if (stepP <= 0.02) return null
              const pt = frame.points[entry.atom]
              const th = freeAngle(frame.points, frame.adj, entry.atom, [])
              const pos = lonePairPoint(pt, th, 0.68 * scale)
              const isFocused = focus === entry.label
              const pop = reducedMotion ? 1 : lerp(0.7, 1, stepP)
              const pulseScale = isFocused || (idx === 0 && !reducedMotion) ? 1 + (reducedMotion ? 0 : 0.06 * pulseWave) : 1
              return (
                <g
                  key={entry.atom}
                  role="button"
                  tabIndex={0}
                  aria-label={`Focus ${entry.label}`}
                  className={motionStyles.clickable}
                  opacity={stepP * (focus && !isFocused ? 0.45 : 1)}
                  transform={`translate(${pos.x}, ${pos.y}) scale(${pop * pulseScale})`}
                  onClick={() => onToggleFocus(entry.label)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      onToggleFocus(entry.label)
                    }
                  }}
                >
                  {(isFocused || idx === 0) && (
                    <circle cx={0} cy={0} r={17} fill="var(--accent-soft)" stroke={ACCENT} strokeWidth={1.4} />
                  )}
                  <text
                    x={0}
                    y={0}
                    fontSize={15}
                    fontWeight={isFocused || idx === 0 ? 700 : 600}
                    fontFamily="var(--font-sans)"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={isFocused || idx === 0 ? ACCENT : 'var(--locant)'}
                  >
                    {entry.label}
                  </text>
                </g>
              )
            })}
          </g>
        }
      />
      <Caption y={378} size={16} weight={600} opacity={textP}>{unit8Name(CHLOROBUTANAL.smiles)}</Caption>
      <Caption y={404} fill={MUTED} opacity={textP}>common name: β-chlorobutyraldehyde</Caption>
      <Caption y={H - 56} opacity={textP}>The chain is numbered from the CHO carbon, which is C1</Caption>
      <Caption y={H - 28} fill={MUTED} opacity={textP}>α is next to the CHO group; β carries the chlorine</Caption>
    </g>
  )
}

/** Ring carbons C1 -> C2 -> C3 of 3-methylcyclohexanecarbaldehyde computed from the graph. */
function carbaldehydeRingPath(): number[] {
  const g = parseSmiles(METHYLCYCLOHEXANECARBALDEHYDE.smiles)
  const c1 = neighbours(g, METHYLCYCLOHEXANECARBALDEHYDE.carbonyl).find((nb) => g.atoms[nb.atom].element === 'C')?.atom
  const methyl = g.atoms.findIndex(
    (a, i) => a.element === 'C' && neighbours(g, i).length === 1 && neighbours(g, i)[0].atom !== METHYLCYCLOHEXANECARBALDEHYDE.carbonyl,
  )
  const c3 = methyl >= 0 ? neighbours(g, methyl)[0]?.atom : undefined
  if (c1 === undefined || c3 === undefined) return []
  const c1Neighbors = neighbours(g, c1).map((n) => n.atom)
  const c3Neighbors = neighbours(g, c3).map((n) => n.atom)
  const c2 = c1Neighbors.find((n) => c3Neighbors.includes(n))
  return c2 !== undefined ? [c1, c2, c3] : [c1, c3]
}

const CARBALDEHYDE_C1_C3 = carbaldehydeRingPath()

function RingsView({
  progress,
  pulseWave,
  reducedMotion,
  focus,
  onToggleFocus,
}: {
  progress: number
  pulseWave: number
  reducedMotion: boolean
  focus: string | null
  onToggleFocus: (id: string) => void
}) {
  const rows = [
    { id: 'benzaldehyde', y: 118, molecule: BENZALDEHYDE, note: 'IUPAC accepts the name benzaldehyde' },
    { id: 'carbaldehyde', y: 308, molecule: METHYLCYCLOHEXANECARBALDEHYDE, note: '-carbaldehyde: ring numbered from CHO' },
    { id: 'acetophenone', y: 498, molecule: ACETOPHENONE, note: 'common name acetophenone, a phenone' },
  ] as const

  const scale = 40
  const molX = 130

  return (
    <g>
      {rows.map((row, i) => {
        const rowP = smooth01(segmentProgress(progress, i * 0.22, 0.42 + i * 0.22))
        const isFocused = focus === row.id
        const dimmed = focus !== null && !isFocused
        const graph = parseSmiles(row.molecule.smiles)
        const frame = drawingFrame(graph, scale)
        const carbPt = { x: molX + frame.points[row.molecule.carbonyl].x, y: row.y + frame.points[row.molecule.carbonyl].y }

        return (
          <g
            key={row.molecule.smiles}
            role="button"
            tabIndex={0}
            aria-label={`Focus ${unit8Name(row.molecule.smiles)}`}
            className={motionStyles.clickable}
            opacity={rowP * (dimmed ? 0.42 : 1)}
            onClick={() => onToggleFocus(row.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onToggleFocus(row.id)
              }
            }}
          >
            {i > 0 && <line x1={20} y1={row.y - 96} x2={W - 20} y2={row.y - 96} stroke={MUTED} strokeOpacity={0.3} />}
            {isFocused && (
              <rect
                x={14}
                y={row.y - 84}
                width={W - 28}
                height={168}
                rx={12}
                fill="var(--accent-soft)"
                fillOpacity={0.28}
                stroke={ACCENT}
                strokeWidth={1.4}
              />
            )}
            <CarbonylHalo p={carbPt} pulse={pulseWave} reducedMotion={reducedMotion} emphasized={isFocused} />
            <SkeletalFormula
              graph={graph}
              scale={scale}
              x={molX}
              y={row.y}
              showLonePairs
              highlightAtoms={row.id === 'carbaldehyde' ? CARBALDEHYDE_C1_C3 : [row.molecule.carbonyl]}
              overlay={
                row.id === 'carbaldehyde' ? (
                  <g>
                    {CARBALDEHYDE_C1_C3.map((atom, idx) => {
                      const locP = reducedMotion
                        ? 1
                        : smooth01(segmentProgress(progress, 0.28 + idx * 0.14, 0.5 + idx * 0.14))
                      if (locP <= 0.02) return null
                      const pt = frame.points[atom]
                      const th = freeAngle(frame.points, frame.adj, atom, [])
                      const pos = lonePairPoint(pt, th, 0.58 * scale)
                      return (
                        <text
                          key={`rc-${atom}`}
                          x={pos.x}
                          y={pos.y}
                          fontSize={14}
                          fontWeight={700}
                          fontFamily="var(--font-sans)"
                          textAnchor="middle"
                          dominantBaseline="central"
                          fill="var(--locant)"
                          opacity={locP}
                        >
                          {idx + 1}
                        </text>
                      )
                    })}
                  </g>
                ) : undefined
              }
            />
            <text x={262} y={row.y - 14} fontSize={16} fontWeight={600} fontFamily="var(--font-sans)" fill={INK}>
              {unit8Name(row.molecule.smiles)}
            </text>
            <text x={262} y={row.y + 10} fontSize={14} fontFamily="var(--font-sans)" fill={MUTED}>
              {subscripted(row.molecule.formula)}
            </text>
            <text x={262} y={row.y + 32} fontSize={14} fontFamily="var(--font-sans)" fill={MUTED}>
              {row.note}
            </text>
          </g>
        )
      })}
    </g>
  )
}

function hintFor(beat: CarbonylBeat, focus: string | null): string {
  switch (beat) {
    case 'planar':
      return focus === 'co'
        ? 'Focused on C=O double bond & ≈120° trigonal angle.'
        : focus === 'plane'
          ? 'Focused on the sp² planar geometry (all 4 atoms coplanar).'
          : 'Click the plane or ≈120° angle to focus a feature.'
    case 'pi-overlap':
      return focus === 'pi'
        ? 'Focused on sideways p–p overlap forming the π bond.'
        : focus === 'lp'
          ? 'Focused on the two non-bonding lone pairs on oxygen.'
          : 'Click the π clouds or oxygen lone pairs to focus.'
    case 'polarised':
      return focus === 'neutral'
        ? 'Showing the neutral covalent resonance contributor.'
        : focus === 'dipolar'
          ? 'Showing the charge-separated dipolar contributor (C⁺–O⁻).'
          : 'Click either resonance form to compare contributors.'
    case 'aldehyde-ketone':
      return focus === 'aldehyde'
        ? 'Aldehyde: carbonyl carbon bonded to at least one H.'
        : focus === 'ketone'
          ? 'Ketone: carbonyl carbon flanked by two carbon groups.'
          : 'Click ethanal or propan-2-one to compare groups.'
    case 'chain-name':
      return focus
        ? `Highlighted ${focus} along the parent aldehyde chain.`
        : 'Numbering begins at C1 (CHO); click any locant to inspect.'
    case 'rings':
      return focus
        ? `Spotlighted ${focus} ring nomenclature example.`
        : 'Click any ring compound to highlight its carbonyl group.'
  }
}

export function CarbonylScrolly({ step, reducedMotion }: CarbonylScrollyProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const beat = beatAt(step)
  const index = CARBONYL_BEATS.indexOf(beat)
  const [replayTick, setReplayTick] = useState(0)
  const [focusState, setFocusState] = useState<{ step: number; feature: string | null }>({
    step: index,
    feature: null,
  })
  const focus = focusState.step === index ? focusState.feature : null

  const toggleFocus = (id: string) => {
    setFocusState((prev) => ({
      step: index,
      feature: prev.step === index && prev.feature === id ? null : id,
    }))
  }

  const progress = useProgressPlay(`${index}-${replayTick}`, reducedMotion, 1.15)
  const cycle = useAmbientCycle(isActive, reducedMotion, 3.0, 0.35)
  const pulseWave = reducedMotion ? 0.5 : 0.5 + 0.5 * SMath.sin(cycle * Math.PI * 2)

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Carbonyl group, Step ${index + 1} of ${CARBONYL_BEATS.length}`}
        data-step={index}
        className={motionStyles.scrollySvg}
      >
        {beat === 'planar' && (
          <PlanarView
            progress={progress}
            pulseWave={pulseWave}
            reducedMotion={reducedMotion}
            focus={focus}
            onToggleFocus={toggleFocus}
          />
        )}
        {beat === 'pi-overlap' && (
          <PiView
            progress={progress}
            cycle={cycle}
            pulseWave={pulseWave}
            reducedMotion={reducedMotion}
            focus={focus}
            onToggleFocus={toggleFocus}
          />
        )}
        {beat === 'polarised' && (
          <PolarisedView
            progress={progress}
            cycle={cycle}
            pulseWave={pulseWave}
            reducedMotion={reducedMotion}
            focus={focus}
            onToggleFocus={toggleFocus}
          />
        )}
        {beat === 'aldehyde-ketone' && (
          <AldehydeKetoneView
            progress={progress}
            pulseWave={pulseWave}
            reducedMotion={reducedMotion}
            focus={focus}
            onToggleFocus={toggleFocus}
          />
        )}
        {beat === 'chain-name' && (
          <ChainNameView
            progress={progress}
            pulseWave={pulseWave}
            reducedMotion={reducedMotion}
            focus={focus}
            onToggleFocus={toggleFocus}
          />
        )}
        {beat === 'rings' && (
          <RingsView
            progress={progress}
            pulseWave={pulseWave}
            reducedMotion={reducedMotion}
            focus={focus}
            onToggleFocus={toggleFocus}
          />
        )}
      </svg>

      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>{hintFor(beat, focus)}</p>
        <div className={motionStyles.scrollyBtnGroup}>
          {beat === 'polarised' && (
            <>
              <button
                type="button"
                className={motionStyles.scrollyBtn}
                aria-pressed={focus === 'neutral'}
                onClick={() => toggleFocus('neutral')}
              >
                Neutral
              </button>
              <button
                type="button"
                className={motionStyles.scrollyBtn}
                aria-pressed={focus === 'dipolar'}
                onClick={() => toggleFocus('dipolar')}
              >
                Dipolar
              </button>
            </>
          )}
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            onClick={() => setReplayTick((t) => t + 1)}
          >
            {beat === 'chain-name' || beat === 'rings' ? 'Trace numbering' : 'Replay step'}
          </button>
        </div>
      </div>
    </div>
  )
}
