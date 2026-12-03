'use client'

import React from 'react'

export const BIO_COLORS = {
  fg: 'var(--fg)',
  muted: 'var(--fg-muted)',
  subtle: 'var(--fg-subtle)',
  surface: 'var(--surface)',
  raised: 'var(--surface-raised)',
  border: 'var(--border)',
  accent: 'var(--accent)',
  accentSoft: 'var(--accent-soft)',
  accentFg: 'var(--accent-fg)',
  atomO: 'var(--atom-o)',
  atomN: 'var(--atom-n)',
  eArrow: 'var(--e-arrow)',
  highlight: 'var(--highlight)',
  locant: 'var(--locant)',
  success: 'var(--success)',
  successSoft: 'var(--success-soft)',
  caution: 'var(--caution)',
  cautionSoft: 'var(--caution-soft)',
  heat: 'var(--heat)',
  coolant: 'var(--coolant)',
  glassWall: 'var(--glass-wall)',
  glassFill: 'var(--glass-fill)',
  liquid: 'var(--liquid)',
  liquidEdge: 'var(--liquid-edge)',
  solCu: 'var(--sol-cu)',
  metalAg: 'var(--metal-ag)',
  bromine: 'var(--bromine)',
  bond: 'var(--bond)',
} as const

export const BIO_FONT = 'var(--font-sans)'

export function BioHeader({
  title,
  badge,
  width = 600,
}: {
  title: string
  badge: string
  width?: number
}) {
  const pillW = Math.max(106, badge.length * 8.5 + 24)
  const pillX = width - 18 - pillW
  return (
    <g>
      <text
        x={20}
        y={31}
        fontSize={17.5}
        fontWeight={700}
        fontFamily={BIO_FONT}
        fill={BIO_COLORS.fg}
      >
        {title}
      </text>
      <rect
        x={pillX}
        y={12}
        width={pillW}
        height={28}
        rx={14}
        fill={BIO_COLORS.accentSoft}
        stroke={BIO_COLORS.accent}
        strokeWidth={1.3}
      />
      <text
        x={pillX + pillW / 2}
        y={26}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={700}
        fontFamily={BIO_FONT}
        fill={BIO_COLORS.accent}
      >
        {badge}
      </text>
      <line
        x1={18}
        y1={48}
        x2={width - 18}
        y2={48}
        stroke={BIO_COLORS.border}
        strokeWidth={1.2}
      />
    </g>
  )
}

export function BioPill({
  x,
  y,
  w,
  h = 34,
  text,
  fill = BIO_COLORS.raised,
  stroke = BIO_COLORS.border,
  color = BIO_COLORS.fg,
  fontSize = 15.5,
  fontWeight = 600,
}: {
  x: number
  y: number
  w: number
  h?: number
  text: string
  fill?: string
  stroke?: string
  color?: string
  fontSize?: number
  fontWeight?: number
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={h / 2}
        fill={fill}
        stroke={stroke}
        strokeWidth={1.4}
      />
      <text
        x={x + w / 2}
        y={y + h / 2}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight={fontWeight}
        fontFamily={BIO_FONT}
        fill={color}
      >
        {text}
      </text>
    </g>
  )
}

export function LabTestTube({
  cx,
  topY,
  height = 122,
  width = 52,
  liquidFill = BIO_COLORS.liquid,
  liquidEdge = BIO_COLORS.liquidEdge,
  liquidHeight = 64,
  variant = 'normal',
}: {
  cx: number
  topY: number
  height?: number
  width?: number
  liquidFill?: string
  liquidEdge?: string
  liquidHeight?: number
  variant?: 'normal' | 'brick-red-ppt' | 'silver-mirror' | 'negative-cross'
}) {
  const x0 = cx - width / 2
  const r = width / 2
  const bodyBottom = topY + height - r
  const liqTop = topY + height - liquidHeight
  return (
    <g>
      <path
        d={`M ${x0 + 3} ${liqTop} L ${x0 + 3} ${bodyBottom} A ${r - 3} ${r - 3} 0 0 0 ${x0 + width - 3} ${bodyBottom} L ${x0 + width - 3} ${liqTop} Z`}
        fill={liquidFill}
      />
      <line
        x1={x0 + 3}
        y1={liqTop}
        x2={x0 + width - 3}
        y2={liqTop}
        stroke={liquidEdge}
        strokeWidth={1.6}
      />

      {variant === 'silver-mirror' && (
        <path
          d={`M ${x0 + 3.5} ${liqTop + 6} L ${x0 + 3.5} ${bodyBottom} A ${r - 3.5} ${r - 3.5} 0 0 0 ${x0 + width - 3.5} ${bodyBottom} L ${x0 + width - 3.5} ${liqTop + 6}`}
          fill="none"
          stroke={BIO_COLORS.metalAg}
          strokeWidth={5.5}
          strokeLinecap="round"
        />
      )}

      {variant === 'brick-red-ppt' && (
        <g>
          <path
            d={`M ${x0 + 4} ${bodyBottom - 4} A ${r - 4} ${r - 4} 0 0 0 ${x0 + width - 4} ${bodyBottom - 4} Q ${cx} ${bodyBottom + 4} ${x0 + 4} ${bodyBottom - 4} Z`}
            fill={BIO_COLORS.heat}
            stroke={BIO_COLORS.atomO}
            strokeWidth={1.2}
          />
          <circle cx={cx - 8} cy={bodyBottom + 3} r={3} fill={BIO_COLORS.atomO} />
          <circle cx={cx + 7} cy={bodyBottom + 4} r={3.2} fill={BIO_COLORS.atomO} />
          <circle cx={cx} cy={bodyBottom + 8} r={2.8} fill={BIO_COLORS.heat} />
        </g>
      )}

      <path
        d={`M ${x0} ${topY} L ${x0} ${bodyBottom} A ${r} ${r} 0 0 0 ${x0 + width} ${bodyBottom} L ${x0 + width} ${topY}`}
        fill={BIO_COLORS.glassFill}
        stroke={BIO_COLORS.glassWall}
        strokeWidth={2.2}
      />
      <line
        x1={x0 - 5}
        y1={topY}
        x2={x0 + width + 5}
        y2={topY}
        stroke={BIO_COLORS.glassWall}
        strokeWidth={3}
        strokeLinecap="round"
      />

      {variant === 'negative-cross' && (
        <g stroke={BIO_COLORS.caution} strokeWidth={3.2} strokeLinecap="round">
          <line x1={cx - 12} y1={topY + height * 0.45} x2={cx + 12} y2={topY + height * 0.68} />
          <line x1={cx + 12} y1={topY + height * 0.45} x2={cx - 12} y2={topY + height * 0.68} />
        </g>
      )}
    </g>
  )
}

/** Parent heterocycle Pyran (6-membered: 5 C + 1 O, matching NCERT p. 286). */
export function PyranParentRing({
  cx,
  cy,
  r = 34,
  label = 'Pyran (5 C + 1 O)',
}: {
  cx: number
  cy: number
  r?: number
  label?: string
}) {
  const dx = r * 0.866
  const dy = r * 0.5
  const top = { x: cx, y: cy - r }
  const ur = { x: cx + dx, y: cy - dy }
  const lr = { x: cx + dx, y: cy + dy }
  const bot = { x: cx, y: cy + r }
  const ll = { x: cx - dx, y: cy + dy }
  const ul = { x: cx - dx, y: cy - dy }

  return (
    <g>
      <line x1={top.x - 10} y1={top.y + 6} x2={ul.x} y2={ul.y} stroke={BIO_COLORS.fg} strokeWidth={2.2} />
      <line x1={top.x + 10} y1={top.y + 6} x2={ur.x} y2={ur.y} stroke={BIO_COLORS.fg} strokeWidth={2.2} />
      <line x1={ul.x} y1={ul.y} x2={ll.x} y2={ll.y} stroke={BIO_COLORS.fg} strokeWidth={2.2} />
      <line x1={ul.x + 5.5} y1={ul.y + 4} x2={ll.x + 5.5} y2={ll.y - 4} stroke={BIO_COLORS.accent} strokeWidth={2} />
      <line x1={ur.x} y1={ur.y} x2={lr.x} y2={lr.y} stroke={BIO_COLORS.fg} strokeWidth={2.2} />
      <line x1={ur.x - 5.5} y1={ur.y + 4} x2={lr.x - 5.5} y2={lr.y - 4} stroke={BIO_COLORS.accent} strokeWidth={2} />
      <line x1={ll.x} y1={ll.y} x2={bot.x} y2={bot.y} stroke={BIO_COLORS.fg} strokeWidth={2.2} />
      <line x1={lr.x} y1={lr.y} x2={bot.x} y2={bot.y} stroke={BIO_COLORS.fg} strokeWidth={2.2} />
      <circle cx={top.x} cy={top.y} r={10} fill={BIO_COLORS.surface} />
      <text
        x={top.x}
        y={top.y}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={16}
        fontWeight={700}
        fontFamily={BIO_FONT}
        fill={BIO_COLORS.atomO}
      >
        O
      </text>
      {label && (
        <text
          x={cx}
          y={cy + r + 20}
          textAnchor="middle"
          fontSize={15}
          fontWeight={700}
          fontFamily={BIO_FONT}
          fill={BIO_COLORS.muted}
        >
          {label}
        </text>
      )}
    </g>
  )
}

/** Parent heterocycle Furan (5-membered: 4 C + 1 O, matching NCERT p. 286). */
export function FuranParentRing({
  cx,
  cy,
  r = 34,
  label = 'Furan (4 C + 1 O)',
}: {
  cx: number
  cy: number
  r?: number
  label?: string
}) {
  const top = { x: cx, y: cy - r }
  const right = { x: cx + r * 0.96, y: cy - r * 0.14 }
  const lr = { x: cx + r * 0.62, y: cy + r * 0.88 }
  const ll = { x: cx - r * 0.62, y: cy + r * 0.88 }
  const left = { x: cx - r * 0.96, y: cy - r * 0.14 }

  return (
    <g>
      <line x1={top.x - 10} y1={top.y + 7} x2={left.x} y2={left.y} stroke={BIO_COLORS.fg} strokeWidth={2.2} />
      <line x1={top.x + 10} y1={top.y + 7} x2={right.x} y2={right.y} stroke={BIO_COLORS.fg} strokeWidth={2.2} />
      <line x1={left.x} y1={left.y} x2={ll.x} y2={ll.y} stroke={BIO_COLORS.fg} strokeWidth={2.2} />
      <line x1={left.x + 6} y1={left.y - 1} x2={ll.x + 4} y2={ll.y - 6} stroke={BIO_COLORS.accent} strokeWidth={2} />
      <line x1={right.x} y1={right.y} x2={lr.x} y2={lr.y} stroke={BIO_COLORS.fg} strokeWidth={2.2} />
      <line x1={right.x - 6} y1={right.y - 1} x2={lr.x - 4} y2={lr.y - 6} stroke={BIO_COLORS.accent} strokeWidth={2} />
      <line x1={ll.x} y1={ll.y} x2={lr.x} y2={lr.y} stroke={BIO_COLORS.fg} strokeWidth={2.2} />
      <circle cx={top.x} cy={top.y} r={10} fill={BIO_COLORS.surface} />
      <text
        x={top.x}
        y={top.y}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={16}
        fontWeight={700}
        fontFamily={BIO_FONT}
        fill={BIO_COLORS.atomO}
      >
        O
      </text>
      {label && (
        <text
          x={cx}
          y={cy + r + 22}
          textAnchor="middle"
          fontSize={15}
          fontWeight={700}
          fontFamily={BIO_FONT}
          fill={BIO_COLORS.muted}
        >
          {label}
        </text>
      )}
    </g>
  )
}

/** Perspective Haworth Glucopyranose (alpha, beta, or cyclic pentaacetate). */
export function HaworthGlucopyranose({
  cx,
  cy,
  anomer,
  rx = 80,
  ry = 52,
  showNumbers = true,
  highlightAnomer = true,
  pentaacetate = false,
  fontSize = 15.5,
}: {
  cx: number
  cy: number
  anomer: 'alpha' | 'beta'
  rx?: number
  ry?: number
  showNumbers?: boolean
  highlightAnomer?: boolean
  pentaacetate?: boolean
  fontSize?: number
}) {
  const c5 = { x: cx - 0.5 * rx, y: cy - ry }
  const o = { x: cx + 0.5 * rx, y: cy - ry }
  const c1 = { x: cx + rx, y: cy }
  const c2 = { x: cx + 0.5 * rx, y: cy + ry }
  const c3 = { x: cx - 0.5 * rx, y: cy + ry }
  const c4 = { x: cx - rx, y: cy }

  const ohLabel = pentaacetate ? 'OAc' : 'OH'
  const c6Label = pentaacetate ? 'CH₂OAc' : 'CH₂OH'

  const bondLenOut = Math.round(ry * 0.56)
  const bondLenIn = Math.round(ry * 0.44)
  const labelOffOut = bondLenOut + 12
  const labelOffIn = bondLenIn + 11

  const c1TopIsOh = anomer === 'beta'
  const anomerColor = anomer === 'alpha' ? BIO_COLORS.accent : BIO_COLORS.success

  return (
    <g>
      {/* Back bonds */}
      <line x1={c5.x} y1={c5.y} x2={o.x - 10} y2={o.y} stroke={BIO_COLORS.fg} strokeWidth={2.1} strokeLinecap="round" />
      <line x1={o.x + 8} y1={o.y + 8} x2={c1.x} y2={c1.y} stroke={BIO_COLORS.fg} strokeWidth={2.1} strokeLinecap="round" />
      <line x1={c4.x} y1={c4.y} x2={c5.x} y2={c5.y} stroke={BIO_COLORS.fg} strokeWidth={2.1} strokeLinecap="round" />

      {/* Perspective tapered side wedges */}
      <polygon
        points={`${c4.x - 1},${c4.y - 1} ${c4.x + 1},${c4.y + 1} ${c3.x + 2.5},${c3.y + 2} ${c3.x - 2.5},${c3.y - 2}`}
        fill={BIO_COLORS.fg}
      />
      <polygon
        points={`${c1.x - 1},${c1.y - 1} ${c1.x + 1},${c1.y + 1} ${c2.x + 2.5},${c2.y - 2} ${c2.x - 2.5},${c2.y + 2}`}
        fill={BIO_COLORS.fg}
      />
      {/* Front bold C3-C2 bond */}
      <line x1={c3.x} y1={c3.y} x2={c2.x} y2={c2.y} stroke={BIO_COLORS.fg} strokeWidth={5.2} strokeLinecap="round" />

      {/* Ring oxygen */}
      <circle cx={o.x} cy={o.y} r={11} fill={BIO_COLORS.surface} />
      <text
        x={o.x}
        y={o.y}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize + 1.5}
        fontWeight={700}
        fontFamily={BIO_FONT}
        fill={BIO_COLORS.atomO}
      >
        O
      </text>

      {/* C5: CH2OH up, H down */}
      <line x1={c5.x} y1={c5.y} x2={c5.x} y2={c5.y - bondLenOut} stroke={BIO_COLORS.bond} strokeWidth={1.9} />
      <text
        x={c5.x}
        y={c5.y - labelOffOut}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight={700}
        fontFamily={BIO_FONT}
        fill={pentaacetate ? BIO_COLORS.caution : BIO_COLORS.fg}
      >
        {c6Label}
      </text>
      <line x1={c5.x} y1={c5.y} x2={c5.x} y2={c5.y + bondLenIn} stroke={BIO_COLORS.bond} strokeWidth={1.8} />
      <text
        x={c5.x}
        y={c5.y + labelOffIn}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight={600}
        fontFamily={BIO_FONT}
        fill={BIO_COLORS.muted}
      >
        H
      </text>

      {/* C4: H up, OH down */}
      <line x1={c4.x} y1={c4.y} x2={c4.x} y2={c4.y - bondLenOut} stroke={BIO_COLORS.bond} strokeWidth={1.8} />
      <text
        x={c4.x}
        y={c4.y - labelOffOut}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight={600}
        fontFamily={BIO_FONT}
        fill={BIO_COLORS.muted}
      >
        H
      </text>
      <line x1={c4.x} y1={c4.y} x2={c4.x} y2={c4.y + bondLenOut} stroke={BIO_COLORS.bond} strokeWidth={1.9} />
      <text
        x={c4.x - 4}
        y={c4.y + labelOffOut}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight={700}
        fontFamily={BIO_FONT}
        fill={pentaacetate ? BIO_COLORS.caution : BIO_COLORS.fg}
      >
        {ohLabel}
      </text>

      {/* C3: OH up, H down */}
      <line x1={c3.x} y1={c3.y} x2={c3.x} y2={c3.y - bondLenIn} stroke={BIO_COLORS.bond} strokeWidth={1.9} />
      <text
        x={c3.x}
        y={c3.y - labelOffIn}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight={700}
        fontFamily={BIO_FONT}
        fill={pentaacetate ? BIO_COLORS.caution : BIO_COLORS.fg}
      >
        {ohLabel}
      </text>
      <line x1={c3.x} y1={c3.y} x2={c3.x} y2={c3.y + bondLenOut} stroke={BIO_COLORS.bond} strokeWidth={1.8} />
      <text
        x={c3.x}
        y={c3.y + labelOffOut}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight={600}
        fontFamily={BIO_FONT}
        fill={BIO_COLORS.muted}
      >
        H
      </text>

      {/* C2: H up, OH down */}
      <line x1={c2.x} y1={c2.y} x2={c2.x} y2={c2.y - bondLenIn} stroke={BIO_COLORS.bond} strokeWidth={1.8} />
      <text
        x={c2.x}
        y={c2.y - labelOffIn}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight={600}
        fontFamily={BIO_FONT}
        fill={BIO_COLORS.muted}
      >
        H
      </text>
      <line x1={c2.x} y1={c2.y} x2={c2.x} y2={c2.y + bondLenOut} stroke={BIO_COLORS.bond} strokeWidth={1.9} />
      <text
        x={c2.x}
        y={c2.y + labelOffOut}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight={700}
        fontFamily={BIO_FONT}
        fill={pentaacetate ? BIO_COLORS.caution : BIO_COLORS.fg}
      >
        {ohLabel}
      </text>

      {/* C1 (Anomeric Carbon) highlight + vertical bonds */}
      {highlightAnomer && (
        <circle
          cx={c1.x}
          cy={c1.y}
          r={11}
          fill={anomer === 'alpha' ? BIO_COLORS.accentSoft : BIO_COLORS.successSoft}
          stroke={anomerColor}
          strokeWidth={1.8}
        />
      )}
      <line
        x1={c1.x}
        y1={c1.y}
        x2={c1.x}
        y2={c1.y - bondLenOut}
        stroke={c1TopIsOh ? anomerColor : BIO_COLORS.bond}
        strokeWidth={c1TopIsOh ? 2.4 : 1.8}
      />
      <text
        x={c1.x + 4}
        y={c1.y - labelOffOut}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight={c1TopIsOh ? 700 : 600}
        fontFamily={BIO_FONT}
        fill={c1TopIsOh ? (pentaacetate ? BIO_COLORS.caution : anomerColor) : BIO_COLORS.muted}
      >
        {c1TopIsOh ? ohLabel : 'H'}
      </text>

      <line
        x1={c1.x}
        y1={c1.y}
        x2={c1.x}
        y2={c1.y + bondLenOut}
        stroke={!c1TopIsOh ? anomerColor : BIO_COLORS.bond}
        strokeWidth={!c1TopIsOh ? 2.4 : 1.8}
      />
      <text
        x={c1.x + 4}
        y={c1.y + labelOffOut}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight={!c1TopIsOh ? 700 : 600}
        fontFamily={BIO_FONT}
        fill={!c1TopIsOh ? (pentaacetate ? BIO_COLORS.caution : anomerColor) : BIO_COLORS.muted}
      >
        {!c1TopIsOh ? ohLabel : 'H'}
      </text>

      {/* Carbon numbers 1-6 */}
      {showNumbers && (
        <g fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.locant}>
          <text x={c1.x + 15} y={c1.y} textAnchor="start" dominantBaseline="central">
            1
          </text>
          <text x={c2.x + 17} y={c2.y + 13} textAnchor="start" dominantBaseline="central">
            2
          </text>
          <text x={c3.x - 17} y={c3.y + 13} textAnchor="end" dominantBaseline="central">
            3
          </text>
          <text x={c4.x - 15} y={c4.y} textAnchor="end" dominantBaseline="central">
            4
          </text>
          <text x={c5.x - 17} y={c5.y - 12} textAnchor="end" dominantBaseline="central">
            5
          </text>
          <text x={c5.x} y={c5.y - labelOffOut - 20} textAnchor="middle" dominantBaseline="central">
            6
          </text>
        </g>
      )}
    </g>
  )
}

/** Perspective Haworth Fructofuranose (alpha or beta, matching NCERT p. 286). */
export function HaworthFructofuranose({
  cx,
  cy,
  anomer,
  rx = 84,
  ry = 50,
  showNumbers = true,
  highlightAnomer = true,
  fontSize = 15.5,
}: {
  cx: number
  cy: number
  anomer: 'alpha' | 'beta'
  rx?: number
  ry?: number
  showNumbers?: boolean
  highlightAnomer?: boolean
  fontSize?: number
}) {
  const o = { x: cx, y: cy - ry }
  const c5 = { x: cx - rx, y: cy - 0.24 * ry }
  const c2 = { x: cx + rx, y: cy - 0.24 * ry }
  const c4 = { x: cx - 0.52 * rx, y: cy + ry }
  const c3 = { x: cx + 0.52 * rx, y: cy + ry }

  const bondLenOut = Math.round(ry * 0.62)
  const bondLenIn = Math.round(ry * 0.44)
  const labelOffOut = bondLenOut + 12
  const labelOffIn = bondLenIn + 11

  const anomerColor = anomer === 'alpha' ? BIO_COLORS.accent : BIO_COLORS.success

  return (
    <g>
      {/* Back O bonds */}
      <line x1={o.x - 10} y1={o.y + 4} x2={c5.x} y2={c5.y} stroke={BIO_COLORS.fg} strokeWidth={2.1} strokeLinecap="round" />
      <line x1={o.x + 10} y1={o.y + 4} x2={c2.x} y2={c2.y} stroke={BIO_COLORS.fg} strokeWidth={2.1} strokeLinecap="round" />

      {/* Perspective tapered side wedges */}
      <polygon
        points={`${c5.x - 1},${c5.y - 1} ${c5.x + 1},${c5.y + 1} ${c4.x + 2.5},${c4.y + 2} ${c4.x - 2.5},${c4.y - 2}`}
        fill={BIO_COLORS.fg}
      />
      <polygon
        points={`${c2.x - 1},${c2.y - 1} ${c2.x + 1},${c2.y + 1} ${c3.x + 2.5},${c3.y - 2} ${c3.x - 2.5},${c3.y + 2}`}
        fill={BIO_COLORS.fg}
      />
      {/* Front bold C4-C3 bond */}
      <line x1={c4.x} y1={c4.y} x2={c3.x} y2={c3.y} stroke={BIO_COLORS.fg} strokeWidth={5.2} strokeLinecap="round" />

      {/* Ring oxygen */}
      <circle cx={o.x} cy={o.y} r={11} fill={BIO_COLORS.surface} />
      <text
        x={o.x}
        y={o.y}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize + 1.5}
        fontWeight={700}
        fontFamily={BIO_FONT}
        fill={BIO_COLORS.atomO}
      >
        O
      </text>

      {/* C5: HOH2C (6) up, H down */}
      <line x1={c5.x} y1={c5.y} x2={c5.x} y2={c5.y - bondLenOut} stroke={BIO_COLORS.bond} strokeWidth={1.9} />
      <text
        x={c5.x}
        y={c5.y - labelOffOut}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight={700}
        fontFamily={BIO_FONT}
        fill={BIO_COLORS.fg}
      >
        HOH₂C
      </text>
      <line x1={c5.x} y1={c5.y} x2={c5.x} y2={c5.y + bondLenOut} stroke={BIO_COLORS.bond} strokeWidth={1.8} />
      <text
        x={c5.x}
        y={c5.y + labelOffOut}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight={600}
        fontFamily={BIO_FONT}
        fill={BIO_COLORS.muted}
      >
        H
      </text>

      {/* C4: H up (inside), OH down */}
      <line x1={c4.x} y1={c4.y} x2={c4.x} y2={c4.y - bondLenIn} stroke={BIO_COLORS.bond} strokeWidth={1.8} />
      <text
        x={c4.x}
        y={c4.y - labelOffIn}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight={600}
        fontFamily={BIO_FONT}
        fill={BIO_COLORS.muted}
      >
        H
      </text>
      <line x1={c4.x} y1={c4.y} x2={c4.x} y2={c4.y + bondLenOut} stroke={BIO_COLORS.bond} strokeWidth={1.9} />
      <text
        x={c4.x}
        y={c4.y + labelOffOut}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight={700}
        fontFamily={BIO_FONT}
        fill={BIO_COLORS.fg}
      >
        OH
      </text>

      {/* C3: OH up (inside), H down */}
      <line x1={c3.x} y1={c3.y} x2={c3.x} y2={c3.y - bondLenIn} stroke={BIO_COLORS.bond} strokeWidth={1.9} />
      <text
        x={c3.x}
        y={c3.y - labelOffIn}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight={700}
        fontFamily={BIO_FONT}
        fill={BIO_COLORS.fg}
      >
        OH
      </text>
      <line x1={c3.x} y1={c3.y} x2={c3.x} y2={c3.y + bondLenOut} stroke={BIO_COLORS.bond} strokeWidth={1.8} />
      <text
        x={c3.x}
        y={c3.y + labelOffOut}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight={600}
        fontFamily={BIO_FONT}
        fill={BIO_COLORS.muted}
      >
        H
      </text>

      {/* C2 (Anomeric Carbon): alpha = CH2OH up, OH down; beta = OH up, CH2OH down */}
      {highlightAnomer && (
        <circle
          cx={c2.x}
          cy={c2.y}
          r={11}
          fill={anomer === 'alpha' ? BIO_COLORS.accentSoft : BIO_COLORS.successSoft}
          stroke={anomerColor}
          strokeWidth={1.8}
        />
      )}
      <line
        x1={c2.x}
        y1={c2.y}
        x2={c2.x}
        y2={c2.y - bondLenOut}
        stroke={anomer === 'beta' ? anomerColor : BIO_COLORS.bond}
        strokeWidth={anomer === 'beta' ? 2.4 : 1.9}
      />
      <text
        x={anomer === 'alpha' ? c2.x - 6 : c2.x - 5}
        y={c2.y - labelOffOut}
        textAnchor="start"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight={700}
        fontFamily={BIO_FONT}
        fill={anomer === 'beta' ? anomerColor : BIO_COLORS.fg}
      >
        {anomer === 'alpha' ? 'CH₂OH' : 'OH'}
      </text>

      <line
        x1={c2.x}
        y1={c2.y}
        x2={c2.x}
        y2={c2.y + bondLenOut}
        stroke={anomer === 'alpha' ? anomerColor : BIO_COLORS.bond}
        strokeWidth={anomer === 'alpha' ? 2.4 : 1.9}
      />
      <text
        x={anomer === 'beta' ? c2.x - 6 : c2.x - 5}
        y={c2.y + labelOffOut}
        textAnchor="start"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight={700}
        fontFamily={BIO_FONT}
        fill={anomer === 'alpha' ? anomerColor : BIO_COLORS.fg}
      >
        {anomer === 'alpha' ? 'OH' : 'CH₂OH'}
      </text>

      {/* Carbon numbers 1-6 */}
      {showNumbers && (
        <g fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.locant}>
          <text
            x={c2.x + 14}
            y={anomer === 'alpha' ? c2.y - labelOffOut - 20 : c2.y + labelOffOut + 20}
            textAnchor="middle"
            dominantBaseline="central"
          >
            1
          </text>
          <text x={c2.x + 15} y={c2.y} textAnchor="start" dominantBaseline="central">
            2
          </text>
          <text x={c3.x + 17} y={c3.y + 13} textAnchor="start" dominantBaseline="central">
            3
          </text>
          <text x={c4.x - 17} y={c4.y + 13} textAnchor="end" dominantBaseline="central">
            4
          </text>
          <text x={c5.x - 15} y={c5.y} textAnchor="end" dominantBaseline="central">
            5
          </text>
          <text x={c5.x} y={c5.y - labelOffOut - 20} textAnchor="middle" dominantBaseline="central">
            6
          </text>
        </g>
      )}
    </g>
  )
}
