'use client'

import type { ReactNode } from 'react'
import { NCERT_9_6_ANILINE_NITRATION_ISOMERS } from '@/lib/chem/ncert-c12-unit9-data'

export type RingBondPattern = 'A' | 'B' | 'quinoid-o1' | 'quinoid-p' | 'quinoid-o2'

export interface RingSub {
  /** Ring carbon position 1..6 (1 = top, clockwise). */
  pos: 1 | 2 | 3 | 4 | 5 | 6
  label: string
  color?: string
  /** Optional double bond from C-1 to substituent (for quinoid resonance structures). */
  doubleBond?: boolean
  /** Optional horizontal anchor override for pos === 1 or pos === 4 labels so bonds attach to the linking atom (e.g. N). */
  anchor?: 'middle' | 'start' | 'end'
  /** Optional horizontal offset (px) for label placement relative to the bond endpoint. */
  dx?: number
  /** Optional counterion text rendered to the right of the substituent (e.g. HSO₄⁻). */
  counterion?: string
  /** Optional fill color for counterion (defaults to substituent color). */
  counterionColor?: string
}

export interface AromaticRingProps {
  cx: number
  cy: number
  r?: number
  pattern?: RingBondPattern
  substituents?: readonly RingSub[]
  /** Highlight ortho/para carbons (2, 4, 6) with delta-minus electron density halos. */
  highlightOP?: boolean
  /** Highlight meta carbons (3, 5) as preferred attack sites in anilinium. */
  highlightMeta?: boolean
  /** Show an anionic lone-pair negative charge dot at a single carbon (for 5-structure resonance). */
  negativeAt?: 2 | 4 | 6
  /** Show lone-pair dots above the top C-1 nitrogen substituent. */
  showLonePair?: boolean
  /** Show steric shield arc around bulky top substituent (-NHCOCH3). */
  stericShield?: boolean
  /** Show ring numbering 1..4 on the right side (NCERT style for 4-bromoaniline). */
  showLocants?: boolean
  /** Show deactivation tint over the ring (for -NH3+ or -NH2+-AlCl3-). */
  deactivated?: boolean
  /** Primary label centered below the ring. */
  name?: string
  /** Secondary label below name. */
  sublabel?: string
  /** Override vertical offset for name below cy. */
  nameY?: number
  /** Font size for substituent labels (defaults to 16). */
  fontSize?: number
}

const ANGLES_DEG = [-90, -30, 30, 90, 150, 210] as const

function ringPoint(cx: number, cy: number, r: number, pos: number) {
  const rad = (ANGLES_DEG[pos - 1] * Math.PI) / 180
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad), rad }
}

const PATTERN_DOUBLE_EDGES: Record<RingBondPattern, readonly number[]> = {
  A: [0, 2, 4], // 1=2, 3=4, 5=6
  B: [1, 3, 5], // 2=3, 4=5, 6=1
  'quinoid-o1': [2, 4], // 3=4, 5=6 (lone pair at C-2)
  'quinoid-p': [1, 4], // 2=3, 5=6 (lone pair at C-4)
  'quinoid-o2': [1, 3], // 2=3, 4=5 (lone pair at C-6)
}

/**
 * Reusable Kekule aromatic ring tailored for NCERT Class 12 Unit 9 Section 9.6.7.
 * C-1 is at the top (-90 deg), matching NCERT pp. 272-273.
 */
export function AromaticRing({
  cx,
  cy,
  r = 38,
  pattern = 'A',
  substituents = [],
  highlightOP = false,
  highlightMeta = false,
  negativeAt,
  showLonePair = false,
  stericShield = false,
  showLocants = false,
  deactivated = false,
  name,
  sublabel,
  nameY,
  fontSize = 16,
}: AromaticRingProps) {
  const verts = [1, 2, 3, 4, 5, 6].map((p) => ringPoint(cx, cy, r, p))
  const doubleEdges = PATTERN_DOUBLE_EDGES[pattern]
  const bondLen = Math.max(16, r * 0.48)

  const innerLine = (edgeIdx: number) => {
    const p = verts[edgeIdx]
    const q = verts[(edgeIdx + 1) % 6]
    const dx = q.x - p.x
    const dy = q.y - p.y
    const len = Math.hypot(dx, dy)
    let nx = -dy / len
    let ny = dx / len
    const mx = (p.x + q.x) / 2 - cx
    const my = (p.y + q.y) / 2 - cy
    if (nx * mx + ny * my > 0) {
      nx = -nx
      ny = -ny
    }
    const off = Math.max(5.5, r * 0.16)
    const shrink = 0.16
    return {
      x1: p.x + dx * shrink + nx * off,
      y1: p.y + dy * shrink + ny * off,
      x2: q.x - dx * shrink + nx * off,
      y2: q.y - dy * shrink + ny * off,
    }
  }

  const labelYBase = nameY ?? cy + r + (substituents.some((s) => s.pos === 4) ? bondLen + 36 : 26)

  return (
    <g>
      {/* Subtle ring fill for deactivated or activated electronic states */}
      {deactivated ? (
        <polygon
          points={verts.map((v) => `${v.x.toFixed(1)},${v.y.toFixed(1)}`).join(' ')}
          fill="var(--acid)"
          fillOpacity={0.1}
          stroke="none"
        />
      ) : highlightOP ? (
        <polygon
          points={verts.map((v) => `${v.x.toFixed(1)},${v.y.toFixed(1)}`).join(' ')}
          fill="var(--delta-minus)"
          fillOpacity={0.08}
          stroke="none"
        />
      ) : null}

      {/* Steric shield arc around bulky amide group at C-1 */}
      {stericShield ? (
        <path
          d={`M ${(cx - r * 0.92).toFixed(1)} ${(cy - r * 0.65).toFixed(1)} Q ${cx.toFixed(1)} ${(cy - r * 1.15).toFixed(1)} ${(cx + r * 0.92).toFixed(1)} ${(cy - r * 0.65).toFixed(1)}`}
          fill="none"
          stroke="var(--caution)"
          strokeWidth={2.5}
          strokeDasharray="5 4"
          opacity={0.85}
        />
      ) : null}

      {/* Hexagon perimeter */}
      <polygon
        points={verts.map((v) => `${v.x.toFixed(1)},${v.y.toFixed(1)}`).join(' ')}
        fill="none"
        stroke="var(--fg)"
        strokeWidth={2.4}
        strokeLinejoin="round"
      />

      {/* Kekule double bonds */}
      {doubleEdges.map((edgeIdx) => {
        const l = innerLine(edgeIdx)
        return (
          <line
            key={`db-${edgeIdx}`}
            x1={l.x1}
            y1={l.y1}
            x2={l.x2}
            y2={l.y2}
            stroke="var(--fg)"
            strokeWidth={2}
            strokeLinecap="round"
          />
        )
      })}

      {/* Ortho / para electron-density halos */}
      {highlightOP
        ? ([2, 4, 6] as const).map((pos) => {
            const v = verts[pos - 1]
            return (
              <g key={`op-${pos}`}>
                <circle
                  cx={v.x}
                  cy={v.y}
                  r={Math.max(8, r * 0.22)}
                  fill="var(--delta-minus)"
                  fillOpacity={0.22}
                  stroke="var(--delta-minus)"
                  strokeWidth={1.6}
                />
              </g>
            )
          })
        : null}

      {/* Meta directing halos (C-3 and C-5) */}
      {highlightMeta
        ? ([3, 5] as const).map((pos) => {
            const v = verts[pos - 1]
            return (
              <circle
                key={`meta-${pos}`}
                cx={v.x}
                cy={v.y}
                r={Math.max(8, r * 0.22)}
                fill="var(--caution)"
                fillOpacity={0.22}
                stroke="var(--caution)"
                strokeWidth={1.6}
              />
            )
          })
        : null}

      {/* Negative charge site for resonance canonical forms */}
      {negativeAt ? (() => {
        const v = verts[negativeAt - 1]
        const rad = (ANGLES_DEG[negativeAt - 1] * Math.PI) / 180
        const ox = v.x + Math.cos(rad) * 16
        const oy = v.y + Math.sin(rad) * 16
        return (
          <g>
            <circle
              cx={v.x}
              cy={v.y}
              r={7}
              fill="var(--delta-minus)"
              fillOpacity={0.24}
            />
            <text
              x={ox}
              y={oy}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={16}
              fontWeight={700}
              fontFamily="var(--font-sans)"
              fill="var(--delta-minus)"
            >
              −
            </text>
          </g>
        )
      })() : null}

      {/* Optional ring numbering 1..4 */}
      {showLocants
        ? ([1, 2, 3, 4] as const).map((pos) => {
            const v = verts[pos - 1]
            const dx = pos === 1 || pos === 4 ? 13 : 11
            const dy = pos === 1 ? -4 : pos === 4 ? 6 : 0
            return (
              <text
                key={`loc-${pos}`}
                x={v.x + dx}
                y={v.y + dy}
                textAnchor="start"
                dominantBaseline="central"
                fontSize={15}
                fontWeight={600}
                fontFamily="var(--font-sans)"
                fill="var(--locant)"
              >
                {pos}
              </text>
            )
          })
        : null}

      {/* Substituent bonds and labels */}
      {substituents.map((sub) => {
        const v = verts[sub.pos - 1]
        const rad = (ANGLES_DEG[sub.pos - 1] * Math.PI) / 180
        const bx = v.x + Math.cos(rad) * bondLen
        const by = v.y + Math.sin(rad) * bondLen

        let lx = bx
        let ly = by
        let anchor: 'middle' | 'start' | 'end' = 'middle'

        if (sub.pos === 1) {
          ly = by - 12
          anchor = sub.anchor ?? 'middle'
          const autoDx =
            anchor === 'start'
              ? -fontSize * 0.36
              : anchor === 'end'
                ? fontSize * 0.36
                : 0
          lx = bx + (sub.dx ?? autoDx)
        } else if (sub.pos === 4) {
          ly = by + 13
          anchor = sub.anchor ?? 'middle'
          const autoDx =
            anchor === 'start'
              ? -fontSize * 0.36
              : anchor === 'end'
                ? fontSize * 0.36
                : 0
          lx = bx + (sub.dx ?? autoDx)
        } else if (sub.pos === 2 || sub.pos === 3) {
          lx = bx + 5 + (sub.dx ?? 0)
          anchor = 'start'
        } else {
          lx = bx - 5 + (sub.dx ?? 0)
          anchor = 'end'
        }

        const fill = sub.color ?? 'var(--fg)'
        const lpX = anchor === 'middle' ? lx : bx

        return (
          <g key={`sub-${sub.pos}`}>
            {sub.doubleBond ? (
              <>
                <line
                  x1={v.x - 3}
                  y1={v.y}
                  x2={bx - 3}
                  y2={by}
                  stroke="var(--fg)"
                  strokeWidth={2}
                  strokeLinecap="round"
                />
                <line
                  x1={v.x + 3}
                  y1={v.y}
                  x2={bx + 3}
                  y2={by}
                  stroke="var(--fg)"
                  strokeWidth={2}
                  strokeLinecap="round"
                />
              </>
            ) : (
              <line
                x1={v.x}
                y1={v.y}
                x2={bx}
                y2={by}
                stroke="var(--fg)"
                strokeWidth={2.2}
                strokeLinecap="round"
              />
            )}
            <text
              x={lx}
              y={ly}
              textAnchor={anchor}
              dominantBaseline="central"
              fontSize={fontSize}
              fontWeight={700}
              fontFamily="var(--font-sans)"
              fill={fill}
            >
              {sub.label}
              {sub.counterion ? (
                <tspan dx={5} fontWeight={600} fill={sub.counterionColor ?? fill}>
                  {sub.counterion}
                </tspan>
              ) : null}
            </text>
            {showLonePair && sub.pos === 1 ? (
              <g>
                <circle cx={lpX - 4} cy={ly - 13} r={2.4} fill="var(--e-arrow)" />
                <circle cx={lpX + 4} cy={ly - 13} r={2.4} fill="var(--e-arrow)" />
              </g>
            ) : null}
          </g>
        )
      })}

      {/* Molecule name & sublabel */}
      {name ? (
        <text
          x={cx}
          y={labelYBase}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={16}
          fontWeight={600}
          fontFamily="var(--font-sans)"
          fill="var(--fg)"
        >
          {name}
        </text>
      ) : null}
      {sublabel ? (
        <text
          x={cx}
          y={labelYBase + 20}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={15}
          fontFamily="var(--font-sans)"
          fill="var(--fg-muted)"
        >
          {sublabel}
        </text>
      ) : null}
    </g>
  )
}

export interface ReactionArrowProps {
  x1: number
  x2: number
  y: number
  above?: string
  below?: string
  blocked?: boolean
  equilibrium?: boolean
  fontSize?: number
}

/**
 * Clean horizontal reaction arrow with reagent/temperature annotations.
 */
export function ReactionArrow({
  x1,
  x2,
  y,
  above,
  below,
  blocked = false,
  equilibrium = false,
  fontSize = 15,
}: ReactionArrowProps) {
  const mx = (x1 + x2) / 2
  const stroke = blocked ? 'var(--acid)' : 'var(--fg)'

  return (
    <g>
      {equilibrium ? (
        <>
          {/* Top harpoon right */}
          <line x1={x1} y1={y - 4} x2={x2} y2={y - 4} stroke={stroke} strokeWidth={2.2} strokeLinecap="round" />
          <path
            d={`M ${x2 - 9} ${y - 10} L ${x2} ${y - 4}`}
            fill="none"
            stroke={stroke}
            strokeWidth={2.2}
            strokeLinecap="round"
          />
          {/* Bottom harpoon left */}
          <line x1={x1} y1={y + 4} x2={x2} y2={y + 4} stroke={stroke} strokeWidth={2.2} strokeLinecap="round" />
          <path
            d={`M ${x1 + 9} ${y + 10} L ${x1} ${y + 4}`}
            fill="none"
            stroke={stroke}
            strokeWidth={2.2}
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <line x1={x1} y1={y} x2={x2 - 4} y2={y} stroke={stroke} strokeWidth={2.4} strokeLinecap="round" />
          <path
            d={`M ${x2 - 11} ${y - 6} L ${x2} ${y} L ${x2 - 11} ${y + 6}`}
            fill="none"
            stroke={stroke}
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}

      {blocked ? (
        <g>
          <line x1={mx - 10} y1={y - 10} x2={mx + 10} y2={y + 10} stroke="var(--acid)" strokeWidth={3} strokeLinecap="round" />
          <line x1={mx + 10} y1={y - 10} x2={mx - 10} y2={y + 10} stroke="var(--acid)" strokeWidth={3} strokeLinecap="round" />
        </g>
      ) : null}

      {above ? (
        <text
          x={mx}
          y={blocked ? y - 23 : equilibrium ? y - 21 : y - 17}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={fontSize}
          fontWeight={600}
          fontFamily="var(--font-sans)"
          fill={blocked ? 'var(--acid)' : 'var(--fg)'}
        >
          {above}
        </text>
      ) : null}

      {below ? (
        <text
          x={mx}
          y={y + 20}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={fontSize}
          fontFamily="var(--font-sans)"
          fill="var(--fg-muted)"
        >
          {below}
        </text>
      ) : null}
    </g>
  )
}

/**
 * Exact NCERT p. 272 amide lone-pair delocalisation diagram:
 * >N: - C(=O) - CH3  <-->  >N+ = C(O-) - CH3
 */
export function AmideResonanceDiagram({ x, y, width = 480 }: { x: number; y: number; width?: number }) {
  const midX = x + width / 2
  const leftN = x + 68
  const leftC = leftN + 52
  const rightN = midX + 58
  const rightC = rightN + 56

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={116}
        rx={12}
        fill="var(--surface-raised)"
        stroke="var(--border)"
        strokeWidth={1.5}
      />

      {/* Left canonical form */}
      <line x1={leftN - 22} y1={y + 52} x2={leftN - 9} y2={y + 62} stroke="var(--fg)" strokeWidth={2} strokeLinecap="round" />
      <line x1={leftN - 22} y1={y + 72} x2={leftN - 9} y2={y + 62} stroke="var(--fg)" strokeWidth={2} strokeLinecap="round" />
      <text x={leftN} y={y + 62} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--atom-n)">
        N
      </text>
      {/* Lone pair dots on left N */}
      <circle cx={leftN - 4} cy={y + 47} r={2.3} fill="var(--e-arrow)" />
      <circle cx={leftN + 4} cy={y + 47} r={2.3} fill="var(--e-arrow)" />

      {/* N-C single bond */}
      <line x1={leftN + 11} y1={y + 62} x2={leftC - 11} y2={y + 62} stroke="var(--fg)" strokeWidth={2.2} strokeLinecap="round" />
      <text x={leftC} y={y + 62} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        C
      </text>

      {/* C=O double bond */}
      <line x1={leftC - 3} y1={y + 50} x2={leftC - 3} y2={y + 32} stroke="var(--fg)" strokeWidth={2} />
      <line x1={leftC + 3} y1={y + 50} x2={leftC + 3} y2={y + 32} stroke="var(--fg)" strokeWidth={2} />
      <text x={leftC} y={y + 20} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--atom-o)">
        O
      </text>

      {/* C-CH3 */}
      <line x1={leftC + 11} y1={y + 62} x2={leftC + 28} y2={y + 62} stroke="var(--fg)" strokeWidth={2.2} />
      <text x={leftC + 34} y={y + 62} textAnchor="start" dominantBaseline="central" fontSize={16} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
        CH₃
      </text>

      {/* Curved arrow 1: N lone pair -> N-C bond */}
      <path
        d={`M ${leftN + 7} ${y + 46} Q ${leftN + 22} ${y + 40} ${leftN + 25} ${y + 57}`}
        fill="none"
        stroke="var(--e-arrow)"
        strokeWidth={2}
        strokeLinecap="round"
      />
      <path d={`M ${leftN + 21} ${y + 53} L ${leftN + 25} ${y + 58} L ${leftN + 29} ${y + 52}`} fill="none" stroke="var(--e-arrow)" strokeWidth={2} strokeLinecap="round" />

      {/* Curved arrow 2: C=O pi bond -> O */}
      <path
        d={`M ${leftC + 6} ${y + 42} Q ${leftC + 24} ${y + 35} ${leftC + 14} ${y + 21}`}
        fill="none"
        stroke="var(--e-arrow)"
        strokeWidth={2}
        strokeLinecap="round"
      />
      <path d={`M ${leftC + 18} ${y + 25} L ${leftC + 13} ${y + 20} L ${leftC + 12} ${y + 27}`} fill="none" stroke="var(--e-arrow)" strokeWidth={2} strokeLinecap="round" />

      {/* Resonance double-headed arrow */}
      <line x1={midX - 24} y1={y + 62} x2={midX + 16} y2={y + 62} stroke="var(--fg)" strokeWidth={2.2} />
      <path d={`M ${midX - 17} ${y + 57} L ${midX - 25} ${y + 62} L ${midX - 17} ${y + 67}`} fill="none" stroke="var(--fg)" strokeWidth={2.2} strokeLinecap="round" />
      <path d={`M ${midX + 9} ${y + 57} L ${midX + 17} ${y + 62} L ${midX + 9} ${y + 67}`} fill="none" stroke="var(--fg)" strokeWidth={2.2} strokeLinecap="round" />

      {/* Right canonical form */}
      <line x1={rightN - 22} y1={y + 52} x2={rightN - 9} y2={y + 62} stroke="var(--fg)" strokeWidth={2} strokeLinecap="round" />
      <line x1={rightN - 22} y1={y + 72} x2={rightN - 9} y2={y + 62} stroke="var(--fg)" strokeWidth={2} strokeLinecap="round" />
      <text x={rightN} y={y + 62} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--atom-n)">
        N⁺
      </text>

      {/* N=C double bond */}
      <line x1={rightN + 14} y1={y + 59} x2={rightC - 11} y2={y + 59} stroke="var(--fg)" strokeWidth={2} />
      <line x1={rightN + 14} y1={y + 65} x2={rightC - 11} y2={y + 65} stroke="var(--fg)" strokeWidth={2} />
      <text x={rightC} y={y + 62} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
        C
      </text>

      {/* C-O- single bond */}
      <line x1={rightC} y1={y + 50} x2={rightC} y2={y + 32} stroke="var(--fg)" strokeWidth={2.2} />
      <text x={rightC + 4} y={y + 20} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--atom-o)">
        O⁻
      </text>

      {/* C-CH3 */}
      <line x1={rightC + 11} y1={y + 62} x2={rightC + 28} y2={y + 62} stroke="var(--fg)" strokeWidth={2.2} />
      <text x={rightC + 34} y={y + 62} textAnchor="start" dominantBaseline="central" fontSize={16} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
        CH₃
      </text>

      {/* Footer caption inside box */}
      <text
        x={midX}
        y={y + 98}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        Lone pair shared with C=O → weaker ring activation
      </text>
    </g>
  )
}

/**
 * Exact NCERT 51% para / 47% meta / 2% ortho bar chart for direct nitration at 288 K.
 */
export function NitrationBarChart({
  x,
  y,
  width = 480,
}: {
  x: number
  y: number
  width?: number
}) {
  const labelW = 148
  const pctW = 58
  const trackW = width - labelW - pctW - 24
  const rowH = 34

  const barColors: Record<'para' | 'meta' | 'ortho', string> = {
    para: 'var(--accent)',
    meta: 'var(--caution)',
    ortho: 'var(--fg-subtle)',
  }

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={rowH * 3 + 26}
        rx={12}
        fill="var(--surface-raised)"
        stroke="var(--border)"
        strokeWidth={1.5}
      />
      {NCERT_9_6_ANILINE_NITRATION_ISOMERS.map((iso, idx) => {
        const ry = y + 24 + idx * rowH
        const barW = Math.max(8, (iso.percent / 60) * trackW)
        return (
          <g key={iso.isomer}>
            <text
              x={x + 14}
              y={ry}
              textAnchor="start"
              dominantBaseline="central"
              fontSize={15}
              fontWeight={600}
              fontFamily="var(--font-sans)"
              fill="var(--fg)"
            >
              {iso.name}
            </text>
            <rect
              x={x + labelW}
              y={ry - 9}
              width={trackW}
              height={18}
              rx={5}
              fill="var(--border)"
            />
            <rect
              x={x + labelW}
              y={ry - 9}
              width={barW}
              height={18}
              rx={5}
              fill={barColors[iso.isomer]}
            />
            <text
              x={x + labelW + trackW + 12}
              y={ry}
              textAnchor="start"
              dominantBaseline="central"
              fontSize={15}
              fontWeight={700}
              fontFamily="var(--font-mono)"
              fill={barColors[iso.isomer]}
            >
              {iso.percent}%
            </text>
          </g>
        )
      })}
    </g>
  )
}

export function ScrollyFrame({
  width,
  height,
  title,
  caption,
  children,
}: {
  width: number
  height: number
  title: string
  caption: string
  children: ReactNode
}) {
  return (
    <>
      <text
        x={width / 2}
        y={26}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={18}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--fg)"
      >
        {title}
      </text>
      {children}
      <text
        x={width / 2}
        y={height - 22}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        {caption}
      </text>
    </>
  )
}
