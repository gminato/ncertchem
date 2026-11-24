'use client'

import { SMath } from '@/lib/stable-math'
import type { BaseSymbol, NucleicAcidKind } from '@/lib/chem/c12-u10-s7-nucleic-acids'

export const BASE_TONE: Record<BaseSymbol, string> = {
  A: 'var(--accent)',
  G: 'var(--fwd)',
  C: 'var(--ox)',
  T: 'var(--rev)',
  U: 'var(--field-b)',
}

export const BASE_SOFT_TONE: Record<BaseSymbol, string> = {
  A: 'var(--accent-soft)',
  G: 'var(--success-soft)',
  C: 'var(--caution-soft)',
  T: 'var(--accent-soft)',
  U: 'var(--accent-soft)',
}

interface Pt {
  x: number
  y: number
}

function insetSegment(p: Pt, q: Pt, towards: Pt, inset: number): [Pt, Pt] {
  const dx = q.x - p.x
  const dy = q.y - p.y
  const len = Math.hypot(dx, dy) || 1
  const mx = (p.x + q.x) / 2
  const my = (p.y + q.y) / 2
  let nx = -dy / len
  let ny = dx / len
  if (nx * (towards.x - mx) + ny * (towards.y - my) < 0) {
    nx = -nx
    ny = -ny
  }
  const ux = dx / len
  const uy = dy / len
  const trim = 5
  return [
    { x: p.x + ux * trim + nx * inset, y: p.y + uy * trim + ny * inset },
    { x: q.x - ux * trim + nx * inset, y: q.y - uy * trim + ny * inset },
  ]
}

export interface KekuleBaseProps {
  symbol: BaseSymbol
  cx: number
  cy: number
  scale?: number
  surfaceFill?: string
  highlightMethylDiff?: boolean
}

/**
 * Chemically accurate Kekule skeletal structures for A, G (purines) and C, T, U (pyrimidines),
 * with exact NCERT Unit 10 valencies and clean surface masks behind heteroatom labels.
 */
export function KekuleBaseStructure({
  symbol,
  cx,
  cy,
  scale = 1,
  surfaceFill = 'var(--surface)',
  highlightMethylDiff = false,
}: KekuleBaseProps) {
  const fg = 'var(--fg)'
  const nTone = 'var(--atom-n)'
  const oTone = 'var(--atom-o)'
  const fs = 15

  const transform = `translate(${cx}, ${cy}) scale(${scale})`

  if (symbol === 'A' || symbol === 'G') {
    // Fused 5-membered imidazole (left) + 6-membered pyrimidine (right)
    const c5: Pt = { x: -6, y: -13 }
    const c4: Pt = { x: -6, y: 13 }
    const c6: Pt = { x: 16, y: -26 }
    const n1: Pt = { x: 38, y: -13 }
    const c2: Pt = { x: 38, y: 13 }
    const n3: Pt = { x: 16, y: 26 }
    const n7: Pt = { x: -30, y: -21 }
    const c8: Pt = { x: -45, y: 0 }
    const n9: Pt = { x: -30, y: 21 }

    const hexCentre: Pt = { x: 16, y: 0 }
    const pentCentre: Pt = { x: -24, y: 0 }

    const [d54a, d54b] = insetSegment(c5, c4, hexCentre, 4.5)
    const [d78a, d78b] = insetSegment(n7, c8, pentCentre, 4.5)
    const [d61a, d61b] = insetSegment(c6, n1, hexCentre, 4.5)
    const [d23a, d23b] = insetSegment(c2, n3, hexCentre, 4.5)

    const isA = symbol === 'A'

    return (
      <g transform={transform}>
        {/* Outer framework */}
        <polygon
          points={`${c5.x},${c5.y} ${c6.x},${c6.y} ${n1.x},${n1.y} ${c2.x},${c2.y} ${n3.x},${n3.y} ${c4.x},${c4.y}`}
          fill="none"
          stroke={fg}
          strokeWidth={2.1}
          strokeLinejoin="round"
        />
        <polyline
          points={`${c5.x},${c5.y} ${n7.x},${n7.y} ${c8.x},${c8.y} ${n9.x},${n9.y} ${c4.x},${c4.y}`}
          fill="none"
          stroke={fg}
          strokeWidth={2.1}
          strokeLinejoin="round"
        />
        {/* Double bonds */}
        <line x1={d54a.x} y1={d54a.y} x2={d54b.x} y2={d54b.y} stroke={fg} strokeWidth={1.8} strokeLinecap="round" />
        <line x1={d78a.x} y1={d78a.y} x2={d78b.x} y2={d78b.y} stroke={fg} strokeWidth={1.8} strokeLinecap="round" />
        <line x1={d23a.x} y1={d23a.y} x2={d23b.x} y2={d23b.y} stroke={fg} strokeWidth={1.8} strokeLinecap="round" />
        {isA && (
          <line x1={d61a.x} y1={d61a.y} x2={d61b.x} y2={d61b.y} stroke={fg} strokeWidth={1.8} strokeLinecap="round" />
        )}

        {/* Exocyclic substituent at C6 (top) */}
        {isA ? (
          <>
            <line x1={c6.x} y1={c6.y} x2={c6.x} y2={c6.y - 18} stroke={fg} strokeWidth={2.1} />
            <text
              x={c6.x}
              y={c6.y - 28}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={fs}
              fontWeight={700}
              fontFamily="var(--font-sans)"
              fill={nTone}
            >
              NH₂
            </text>
          </>
        ) : (
          <>
            <line x1={c6.x - 2.5} y1={c6.y} x2={c6.x - 2.5} y2={c6.y - 18} stroke={fg} strokeWidth={1.9} />
            <line x1={c6.x + 2.5} y1={c6.y} x2={c6.x + 2.5} y2={c6.y - 18} stroke={fg} strokeWidth={1.9} />
            <text
              x={c6.x}
              y={c6.y - 28}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={fs}
              fontWeight={700}
              fontFamily="var(--font-sans)"
              fill={oTone}
            >
              O
            </text>
            {/* Guanine C2 -NH2 */}
            <line x1={c2.x} y1={c2.y} x2={c2.x + 17} y2={c2.y + 8} stroke={fg} strokeWidth={2.1} />
            <text
              x={c2.x + 21}
              y={c2.y + 11}
              textAnchor="start"
              dominantBaseline="central"
              fontSize={fs}
              fontWeight={700}
              fontFamily="var(--font-sans)"
              fill={nTone}
            >
              NH₂
            </text>
          </>
        )}

        {/* Ring heteroatoms with clean surface discs */}
        {[
          { p: n7, label: 'N', w: 16 },
          { p: n9, label: 'NH', w: 24 },
          { p: n1, label: isA ? 'N' : 'NH', w: isA ? 16 : 24 },
          { p: n3, label: 'N', w: 16 },
        ].map((item, idx) => (
          <g key={idx}>
            <rect
              x={item.p.x - item.w / 2}
              y={item.p.y - 9}
              width={item.w}
              height={18}
              rx={7}
              fill={surfaceFill}
            />
            <text
              x={item.p.x}
              y={item.p.y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={fs}
              fontWeight={700}
              fontFamily="var(--font-sans)"
              fill={nTone}
            >
              {item.label}
            </text>
          </g>
        ))}
      </g>
    )
  }

  // Monocyclic Pyrimidines: C, T, U
  const c4: Pt = { x: 0, y: -25 }
  const n3: Pt = { x: 22, y: -12.5 }
  const c2: Pt = { x: 22, y: 12.5 }
  const n1: Pt = { x: 0, y: 25 }
  const c6: Pt = { x: -22, y: 12.5 }
  const c5: Pt = { x: -22, y: -12.5 }
  const hexCentre: Pt = { x: 0, y: 0 }

  const [d43a, d43b] = insetSegment(c4, n3, hexCentre, 4.4)
  const [d65a, d65b] = insetSegment(c6, c5, hexCentre, 4.4)

  const isC = symbol === 'C'
  const isT = symbol === 'T'

  return (
    <g transform={transform}>
      <polygon
        points={`${c4.x},${c4.y} ${n3.x},${n3.y} ${c2.x},${c2.y} ${n1.x},${n1.y} ${c6.x},${c6.y} ${c5.x},${c5.y}`}
        fill="none"
        stroke={fg}
        strokeWidth={2.1}
        strokeLinejoin="round"
      />
      <line x1={d65a.x} y1={d65a.y} x2={d65b.x} y2={d65b.y} stroke={fg} strokeWidth={1.8} strokeLinecap="round" />
      {isC && (
        <line x1={d43a.x} y1={d43a.y} x2={d43b.x} y2={d43b.y} stroke={fg} strokeWidth={1.8} strokeLinecap="round" />
      )}

      {/* Top C4 substituent */}
      {isC ? (
        <>
          <line x1={c4.x} y1={c4.y} x2={c4.x} y2={c4.y - 18} stroke={fg} strokeWidth={2.1} />
          <text
            x={c4.x}
            y={c4.y - 28}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={fs}
            fontWeight={700}
            fontFamily="var(--font-sans)"
            fill={nTone}
          >
            NH₂
          </text>
        </>
      ) : (
        <>
          <line x1={c4.x - 2.5} y1={c4.y} x2={c4.x - 2.5} y2={c4.y - 17} stroke={fg} strokeWidth={1.9} />
          <line x1={c4.x + 2.5} y1={c4.y} x2={c4.x + 2.5} y2={c4.y - 17} stroke={fg} strokeWidth={1.9} />
          <text
            x={c4.x}
            y={c4.y - 27}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={fs}
            fontWeight={700}
            fontFamily="var(--font-sans)"
            fill={oTone}
          >
            O
          </text>
        </>
      )}

      {/* Bottom-right C2 =O */}
      <line x1={c2.x - 1.5} y1={c2.y + 2.5} x2={c2.x + 14} y2={c2.y + 11.5} stroke={fg} strokeWidth={1.9} />
      <line x1={c2.x + 1.5} y1={c2.y - 2.5} x2={c2.x + 17} y2={c2.y + 6.5} stroke={fg} strokeWidth={1.9} />
      <text
        x={c2.x + 24}
        y={c2.y + 12}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fs}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill={oTone}
      >
        O
      </text>

      {/* C5 substituent: Thymine -CH3 vs Uracil -H */}
      {isT ? (
        <>
          {highlightMethylDiff && (
            <rect
              x={c5.x - 56}
              y={c5.y - 28}
              width={46}
              height={24}
              rx={12}
              fill="var(--highlight)"
              stroke="var(--rev)"
              strokeWidth={1.3}
            />
          )}
          <line x1={c5.x} y1={c5.y} x2={c5.x - 15} y2={c5.y - 9} stroke={fg} strokeWidth={2.1} />
          <text
            x={c5.x - 33}
            y={c5.y - 16}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={fs}
            fontWeight={700}
            fontFamily="var(--font-sans)"
            fill={highlightMethylDiff ? 'var(--rev)' : fg}
          >
            CH₃
          </text>
        </>
      ) : symbol === 'U' && highlightMethylDiff ? (
        <>
          <rect
            x={c5.x - 46}
            y={c5.y - 28}
            width={30}
            height={24}
            rx={12}
            fill="var(--accent-soft)"
            stroke="var(--field-b)"
            strokeWidth={1.3}
            strokeDasharray="3 2"
          />
          <line x1={c5.x} y1={c5.y} x2={c5.x - 15} y2={c5.y - 9} stroke={fg} strokeWidth={2} />
          <text
            x={c5.x - 31}
            y={c5.y - 16}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={fs}
            fontWeight={700}
            fontFamily="var(--font-sans)"
            fill="var(--field-b)"
          >
            H
          </text>
        </>
      ) : null}

      {/* Ring N1 (NH) and N3 (N or NH) */}
      {[
        { p: n3, label: isC ? 'N' : 'NH', w: isC ? 16 : 24 },
        { p: n1, label: 'NH', w: 24 },
      ].map((item, idx) => (
        <g key={idx}>
          <rect
            x={item.p.x - item.w / 2}
            y={item.p.y - 9}
            width={item.w}
            height={18}
            rx={7}
            fill={surfaceFill}
          />
          <text
            x={item.p.x}
            y={item.p.y}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={fs}
            fontWeight={700}
            fontFamily="var(--font-sans)"
            fill={nTone}
          >
            {item.label}
          </text>
        </g>
      ))}
    </g>
  )
}

export interface HaworthSugarProps {
  cx: number
  cy: number
  kind: NucleicAcidKind
  scale?: number
  surfaceFill?: string
  showPrimes?: boolean
  c1Attachment?: 'OH' | 'Base' | BaseSymbol
  c5Mode?: 'free-ch2oh' | 'ch2-open' | 'bridge-up'
  c3Mode?: 'OH' | 'bridge-down'
  highlightC2?: boolean
  highlightC1?: boolean
  highlightC5?: boolean
}

/**
 * Haworth beta-D-furanose pentose ring with primed carbon locants (1'-5'),
 * bold front C3'-C2' edge, and optional C-2' / C-1' / C-5' highlights.
 */
export function HaworthPentose({
  cx,
  cy,
  kind,
  scale = 1,
  surfaceFill = 'var(--surface)',
  showPrimes = true,
  c1Attachment = 'OH',
  c5Mode = 'free-ch2oh',
  c3Mode = 'OH',
  highlightC2 = false,
  highlightC1 = false,
  highlightC5 = false,
}: HaworthSugarProps) {
  const fg = 'var(--fg)'
  const oTone = 'var(--atom-o)'
  const fs = 15

  const ringO: Pt = { x: 0, y: -32 }
  const c4: Pt = { x: -50, y: -4 }
  const c3: Pt = { x: -30, y: 34 }
  const c2: Pt = { x: 30, y: 34 }
  const c1: Pt = { x: 50, y: -4 }

  const isDna = kind === 'DNA'
  const c2Label = isDna ? 'H' : 'OH'
  const c2Color = isDna ? 'var(--accent)' : oTone

  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      {/* Soft highlights */}
      {highlightC2 && (
        <rect
          x={c2.x - 24}
          y={c2.y + 24}
          width={48}
          height={26}
          rx={13}
          fill={isDna ? 'var(--accent-soft)' : 'var(--caution-soft)'}
          stroke={isDna ? 'var(--accent)' : 'var(--atom-o)'}
          strokeWidth={1.4}
        />
      )}
      {highlightC1 && (
        <circle cx={c1.x} cy={c1.y} r={17} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth={1.4} />
      )}
      {highlightC5 && (
        <circle cx={c4.x} cy={c4.y - 38} r={20} fill="var(--success-soft)" stroke="var(--success)" strokeWidth={1.4} />
      )}

      {/* Back & tapered Haworth ring edges */}
      <line x1={c4.x} y1={c4.y} x2={ringO.x} y2={ringO.y} stroke={fg} strokeWidth={2.2} strokeLinecap="round" />
      <line x1={ringO.x} y1={ringO.y} x2={c1.x} y2={c1.y} stroke={fg} strokeWidth={2.2} strokeLinecap="round" />
      <line x1={c4.x} y1={c4.y} x2={c3.x} y2={c3.y} stroke={fg} strokeWidth={2.8} strokeLinecap="round" />
      <line x1={c1.x} y1={c1.y} x2={c2.x} y2={c2.y} stroke={fg} strokeWidth={2.8} strokeLinecap="round" />
      <line x1={c3.x} y1={c3.y} x2={c2.x} y2={c2.y} stroke={fg} strokeWidth={4.2} strokeLinecap="round" />

      {/* Ring Oxygen */}
      <circle cx={ringO.x} cy={ringO.y} r={11} fill={surfaceFill} />
      <text
        x={ringO.x}
        y={ringO.y}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fs}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill={oTone}
      >
        O
      </text>

      {/* Primed carbon locants inside ring */}
      {showPrimes && (
        <>
          <text x={33} y={-2} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fill="var(--fg-muted)">
            1&apos;
          </text>
          <text x={20} y={19} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fill="var(--fg-muted)">
            2&apos;
          </text>
          <text x={-20} y={19} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fill="var(--fg-muted)">
            3&apos;
          </text>
          <text x={-33} y={-2} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fill="var(--fg-muted)">
            4&apos;
          </text>
        </>
      )}

      {/* C-4' -> C-5' upward bond */}
      <line x1={c4.x} y1={c4.y} x2={c4.x} y2={c4.y - 28} stroke={fg} strokeWidth={2.2} strokeLinecap="round" />
      {c5Mode === 'free-ch2oh' ? (
        <text
          x={c4.x - 4}
          y={c4.y - 42}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={fs}
          fontWeight={700}
          fontFamily="var(--font-sans)"
          fill={fg}
        >
          5&apos; CH₂OH
        </text>
      ) : (
        <text
          x={c4.x}
          y={c4.y - 40}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={fs}
          fontWeight={700}
          fontFamily="var(--font-sans)"
          fill={fg}
        >
          5&apos; CH₂
        </text>
      )}

      {/* C-3' downward */}
      {c3Mode === 'OH' ? (
        <>
          <line x1={c3.x} y1={c3.y} x2={c3.x} y2={c3.y + 24} stroke={fg} strokeWidth={2.2} strokeLinecap="round" />
          <text
            x={c3.x}
            y={c3.y + 37}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={fs}
            fontWeight={700}
            fontFamily="var(--font-sans)"
            fill={oTone}
          >
            OH
          </text>
        </>
      ) : (
        <line x1={c3.x} y1={c3.y} x2={c3.x} y2={c3.y + 22} stroke={fg} strokeWidth={2.2} strokeLinecap="round" />
      )}

      {/* C-2' downward (-OH in RNA vs -H in DNA) */}
      <line x1={c2.x} y1={c2.y} x2={c2.x} y2={c2.y + 24} stroke={fg} strokeWidth={2.2} strokeLinecap="round" />
      <text
        x={c2.x}
        y={c2.y + 37}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fs}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill={c2Color}
      >
        {c2Label}
      </text>

      {/* C-1' upward (beta-OH or Base) */}
      <line x1={c1.x} y1={c1.y} x2={c1.x} y2={c1.y - 26} stroke={fg} strokeWidth={2.2} strokeLinecap="round" />
      {c1Attachment === 'OH' ? (
        <text
          x={c1.x}
          y={c1.y - 39}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={fs}
          fontWeight={700}
          fontFamily="var(--font-sans)"
          fill={oTone}
        >
          OH
        </text>
      ) : c1Attachment === 'Base' ? (
        <g>
          <rect
            x={c1.x - 32}
            y={c1.y - 58}
            width={64}
            height={30}
            rx={8}
            fill="var(--accent-soft)"
            stroke="var(--accent)"
            strokeWidth={1.6}
          />
          <text
            x={c1.x}
            y={c1.y - 43}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={fs}
            fontWeight={700}
            fontFamily="var(--font-sans)"
            fill="var(--accent)"
          >
            Base
          </text>
        </g>
      ) : (
        <g>
          <rect
            x={c1.x - 24}
            y={c1.y - 58}
            width={48}
            height={30}
            rx={8}
            fill={BASE_SOFT_TONE[c1Attachment]}
            stroke={BASE_TONE[c1Attachment]}
            strokeWidth={1.8}
          />
          <text
            x={c1.x}
            y={c1.y - 43}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={16}
            fontWeight={700}
            fontFamily="var(--font-sans)"
            fill={BASE_TONE[c1Attachment]}
          >
            {c1Attachment}
          </text>
        </g>
      )}
    </g>
  )
}

export interface HelixRungSpec {
  leftBase: BaseSymbol
  rightBase: BaseSymbol
  hBonds: 2 | 3
}

/**
 * Generates deterministic, hydration-safe helical DNA backbone ribbon paths and
 * complementary base-pair rungs inside (x0..x0+width, y0..y0+height).
 */
export function DoubleHelixGraphic({
  cx,
  yTop,
  height,
  amplitude = 46,
  turns = 1.65,
  rungs,
}: {
  cx: number
  yTop: number
  height: number
  amplitude?: number
  turns?: number
  rungs: readonly HelixRungSpec[]
}) {
  const sampleCount = 72
  const strand1Pts: { x: number; y: number; z: number }[] = []
  const strand2Pts: { x: number; y: number; z: number }[] = []

  for (let i = 0; i <= sampleCount; i++) {
    const t = i / sampleCount
    const y = yTop + t * height
    const angle = t * turns * 2 * Math.PI + 0.35
    const x1 = cx + amplitude * SMath.sin(angle)
    const x2 = cx - amplitude * SMath.sin(angle)
    const z1 = SMath.cos(angle)
    const z2 = -SMath.cos(angle)
    strand1Pts.push({ x: Number(x1.toFixed(1)), y: Number(y.toFixed(1)), z: z1 })
    strand2Pts.push({ x: Number(x2.toFixed(1)), y: Number(y.toFixed(1)), z: z2 })
  }

  const toPath = (pts: readonly Pt[]) =>
    pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')

  const rungItems = rungs.map((r, idx) => {
    const t = (idx + 0.65) / (rungs.length + 0.3)
    const y = yTop + t * height
    const angle = t * turns * 2 * Math.PI + 0.35
    const x1 = cx + amplitude * SMath.sin(angle)
    const x2 = cx - amplitude * SMath.sin(angle)
    return {
      ...r,
      y: Number(y.toFixed(1)),
      x1: Number(x1.toFixed(1)),
      x2: Number(x2.toFixed(1)),
      leftX: Number(Math.min(x1, x2).toFixed(1)),
      rightX: Number(Math.max(x1, x2).toFixed(1)),
      leftOnStrand1: x1 <= x2,
    }
  })

  return (
    <g>
      {/* Back-layer strand segments */}
      <path d={toPath(strand2Pts)} fill="none" stroke="var(--fwd)" strokeWidth={7} strokeLinecap="round" opacity={0.32} />
      <path d={toPath(strand1Pts)} fill="none" stroke="var(--accent)" strokeWidth={7} strokeLinecap="round" opacity={0.32} />

      {/* Internal base-pair rungs */}
      {rungItems.map((r, idx) => {
        const span = r.rightX - r.leftX
        if (span < 16) return null
        const midX = (r.leftX + r.rightX) / 2
        const lBase = r.leftOnStrand1 ? r.leftBase : r.rightBase
        const rBase = r.leftOnStrand1 ? r.rightBase : r.leftBase
        const lIsPurine = lBase === 'A' || lBase === 'G'
        const gapHalf = 11
        const lEnd = midX + (lIsPurine ? 4 : -4) - gapHalf
        const rStart = lEnd + gapHalf * 2

        return (
          <g key={`rung-${idx}`}>
            <line
              x1={r.leftX + 3}
              y1={r.y}
              x2={Math.max(r.leftX + 5, lEnd)}
              y2={r.y}
              stroke={BASE_TONE[lBase]}
              strokeWidth={4.5}
              strokeLinecap="round"
            />
            <line
              x1={Math.min(r.rightX - 5, rStart)}
              y1={r.y}
              x2={r.rightX - 3}
              y2={r.y}
              stroke={BASE_TONE[rBase]}
              strokeWidth={4.5}
              strokeLinecap="round"
            />
            {r.hBonds === 2 ? (
              <>
                <line x1={lEnd + 3} y1={r.y - 3} x2={rStart - 3} y2={r.y - 3} stroke="var(--fg-muted)" strokeWidth={1.6} strokeDasharray="3 2" />
                <line x1={lEnd + 3} y1={r.y + 3} x2={rStart - 3} y2={r.y + 3} stroke="var(--fg-muted)" strokeWidth={1.6} strokeDasharray="3 2" />
              </>
            ) : (
              <>
                <line x1={lEnd + 3} y1={r.y - 4.5} x2={rStart - 3} y2={r.y - 4.5} stroke="var(--fg-muted)" strokeWidth={1.5} strokeDasharray="3 2" />
                <line x1={lEnd + 3} y1={r.y} x2={rStart - 3} y2={r.y} stroke="var(--fg-muted)" strokeWidth={1.5} strokeDasharray="3 2" />
                <line x1={lEnd + 3} y1={r.y + 4.5} x2={rStart - 3} y2={r.y + 4.5} stroke="var(--fg-muted)" strokeWidth={1.5} strokeDasharray="3 2" />
              </>
            )}
            {span > 68 && (
              <>
                <rect x={midX - 28} y={r.y - 10} width={56} height={20} rx={10} fill="var(--surface)" stroke="var(--border)" strokeWidth={1} />
                <text
                  x={midX}
                  y={r.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={15}
                  fontWeight={700}
                  fontFamily="var(--font-sans)"
                  fill="var(--fg)"
                >
                  {`${r.leftBase}${r.hBonds === 2 ? '=' : '≡'}${r.rightBase}`}
                </text>
              </>
            )}
          </g>
        )
      })}

      {/* Depth-ordered foreground segments for true helical over/under weave */}
      {strand1Pts.slice(0, -1).map((p, i) =>
        p.z >= 0 ? (
          <line
            key={`s1f-${i}`}
            x1={p.x}
            y1={p.y}
            x2={strand1Pts[i + 1].x}
            y2={strand1Pts[i + 1].y}
            stroke="var(--accent)"
            strokeWidth={7.2}
            strokeLinecap="round"
          />
        ) : null,
      )}
      {strand2Pts.slice(0, -1).map((p, i) =>
        p.z >= 0 ? (
          <line
            key={`s2f-${i}`}
            x1={p.x}
            y1={p.y}
            x2={strand2Pts[i + 1].x}
            y2={strand2Pts[i + 1].y}
            stroke="var(--fwd)"
            strokeWidth={7.2}
            strokeLinecap="round"
          />
        ) : null,
      )}
    </g>
  )
}
