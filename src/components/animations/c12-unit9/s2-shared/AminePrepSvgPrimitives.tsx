'use client'

import type { ReactNode } from 'react'

/** Clamp a Scrolly step index safely to [0, count - 1]. */
export function clampStep(step: number, count: number): number {
  if (!Number.isFinite(step)) return 0
  return Math.max(0, Math.min(count - 1, Math.round(step)))
}

export type Tone = 'neutral' | 'accent' | 'success' | 'caution'

const TONE_PALETTE: Readonly<Record<Tone, { fill: string; stroke: string; text: string }>> = {
  neutral: {
    fill: 'var(--surface-raised)',
    stroke: 'var(--border)',
    text: 'var(--fg)',
  },
  accent: {
    fill: 'var(--accent-soft)',
    stroke: 'var(--accent)',
    text: 'var(--accent)',
  },
  success: {
    fill: 'var(--success-soft)',
    stroke: 'var(--success)',
    text: 'var(--success)',
  },
  caution: {
    fill: 'var(--caution-soft)',
    stroke: 'var(--caution)',
    text: 'var(--caution)',
  },
}

/** Title and optional subtitle centred inside an SVG canvas. */
export function SvgHeader({
  width,
  title,
  subtitle,
}: {
  width: number
  title: string
  subtitle?: string
}) {
  return (
    <g>
      <text
        x={width / 2}
        y={28}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={19}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--fg)"
      >
        {title}
      </text>
      {subtitle ? (
        <text
          x={width / 2}
          y={54}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={15}
          fontWeight={500}
          fontFamily="var(--font-sans)"
          fill="var(--fg-muted)"
        >
          {subtitle}
        </text>
      ) : null}
    </g>
  )
}

/** Rounded surface card inside an SVG scene. */
export function SvgCard({
  x,
  y,
  width,
  height,
  tone = 'neutral',
}: {
  x: number
  y: number
  width: number
  height: number
  tone?: Tone
}) {
  const pal = TONE_PALETTE[tone]
  return (
    <rect
      x={x}
      y={y}
      width={width}
      height={height}
      rx={12}
      fill={pal.fill}
      fillOpacity={tone === 'neutral' ? 0.65 : 0.45}
      stroke={pal.stroke}
      strokeWidth={1.5}
    />
  )
}

/** Pill-shaped status or summary badge centred at (cx, cy). */
export function StatusPill({
  cx,
  cy,
  width,
  height = 32,
  tone = 'neutral',
  children,
}: {
  cx: number
  cy: number
  width: number
  height?: number
  tone?: Tone
  children: ReactNode
}) {
  const pal = TONE_PALETTE[tone]
  return (
    <g>
      <rect
        x={cx - width / 2}
        y={cy - height / 2}
        width={width}
        height={height}
        rx={height / 2}
        fill={pal.fill}
        stroke={pal.stroke}
        strokeWidth={1.6}
      />
      <text
        x={cx}
        y={cy}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill={pal.text}
      >
        {children}
      </text>
    </g>
  )
}

/** Compact carbon-count or delta tag centred at (cx, cy). Uses 15px text so Simulation audits pass comfortably. */
export function CarbonBadge({
  cx,
  cy,
  label,
  tone = 'accent',
  width = 66,
}: {
  cx: number
  cy: number
  label: string
  tone?: Tone
  width?: number
}) {
  const pal = TONE_PALETTE[tone]
  return (
    <g>
      <rect
        x={cx - width / 2}
        y={cy - 13}
        width={width}
        height={26}
        rx={13}
        fill={pal.fill}
        stroke={pal.stroke}
        strokeWidth={1.4}
      />
      <text
        x={cx}
        y={cy}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill={pal.text}
      >
        {label}
      </text>
    </g>
  )
}

/** Lone-pair dots with an optional soft sp3 orbital lobe around an atom. */
export function LonePairDots({
  cx,
  cy,
  angleDeg,
  radius = 18,
  spreadPx = 4.5,
  dotR = 2.6,
  withLobe = false,
}: {
  cx: number
  cy: number
  angleDeg: number
  radius?: number
  spreadPx?: number
  dotR?: number
  withLobe?: boolean
}) {
  const rad = (angleDeg * Math.PI) / 180
  const px = cx + Math.cos(rad) * radius
  const py = cy + Math.sin(rad) * radius
  const perp = rad + Math.PI / 2
  const dx = Math.cos(perp) * spreadPx
  const dy = Math.sin(perp) * spreadPx
  return (
    <g aria-hidden="true">
      {withLobe ? (
        <ellipse
          cx={px}
          cy={py}
          rx={11}
          ry={8}
          transform={`rotate(${angleDeg} ${px.toFixed(1)} ${py.toFixed(1)})`}
          fill="var(--lone-pair)"
          fillOpacity={0.22}
          stroke="var(--lone-pair-edge)"
          strokeWidth={1.2}
        />
      ) : null}
      <circle cx={px - dx} cy={py - dy} r={dotR} fill="var(--lone-pair-edge)" />
      <circle cx={px + dx} cy={py + dy} r={dotR} fill="var(--lone-pair-edge)" />
    </g>
  )
}

/** Horizontal reaction arrow with reagent/condition labels above and below. */
export function ChemArrow({
  x1,
  x2,
  y,
  topLabel,
  bottomLabel,
  tone = 'var(--fg-muted)',
  blocked = false,
  dashed = false,
}: {
  x1: number
  x2: number
  y: number
  topLabel?: string
  bottomLabel?: string
  tone?: string
  blocked?: boolean
  dashed?: boolean
}) {
  const dir = x2 >= x1 ? 1 : -1
  const tip = x2
  const barb = tip - dir * 10
  const midX = (x1 + x2) / 2
  return (
    <g>
      <line
        x1={x1}
        y1={y}
        x2={x2 - dir * 3}
        y2={y}
        stroke={tone}
        strokeWidth={2.4}
        strokeDasharray={dashed ? '5 4' : undefined}
        strokeLinecap="round"
      />
      <polygon points={`${tip},${y} ${barb},${y - 5.5} ${barb},${y + 5.5}`} fill={tone} />
      {blocked ? (
        <g stroke="var(--caution)" strokeWidth={3.2} strokeLinecap="round">
          <line x1={midX - 9} y1={y - 9} x2={midX + 9} y2={y + 9} />
          <line x1={midX + 9} y1={y - 9} x2={midX - 9} y2={y + 9} />
        </g>
      ) : null}
      {topLabel ? (
        <text
          x={midX}
          y={y - (blocked ? 23 : 16)}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={15}
          fontWeight={600}
          fontFamily="var(--font-sans)"
          fill="var(--fg)"
        >
          {topLabel}
        </text>
      ) : null}
      {bottomLabel ? (
        <text
          x={midX}
          y={y + (blocked ? 23 : 20)}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={15}
          fontWeight={500}
          fontFamily="var(--font-sans)"
          fill={blocked ? 'var(--caution)' : 'var(--fg-muted)'}
        >
          {bottomLabel}
        </text>
      ) : null}
    </g>
  )
}

/** Pointy-top benzene ring centred at (cx, cy) with inscribed aromatic circle or Kekulé lines. */
export function PointyBenzene({
  cx,
  cy,
  r = 26,
  mode = 'circle',
}: {
  cx: number
  cy: number
  r?: number
  mode?: 'circle' | 'kekule'
}) {
  const verts = Array.from({ length: 6 }, (_, i) => {
    const a = ((-90 + 60 * i) * Math.PI) / 180
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) }
  })
  return (
    <g>
      <polygon
        points={verts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}
        fill="none"
        stroke="var(--fg)"
        strokeWidth={2.3}
        strokeLinejoin="round"
      />
      {mode === 'circle' ? (
        <circle cx={cx} cy={cy} r={r * 0.6} fill="none" stroke="var(--fg)" strokeWidth={1.7} />
      ) : (
        [0, 2, 4].map((i) => {
          const p = verts[i]
          const q = verts[(i + 1) % 6]
          const dx = q.x - p.x
          const dy = q.y - p.y
          const len = Math.hypot(dx, dy) || 1
          let nx = -dy / len
          let ny = dx / len
          const mx = (p.x + q.x) / 2 - cx
          const my = (p.y + q.y) / 2 - cy
          if (nx * mx + ny * my > 0) {
            nx = -nx
            ny = -ny
          }
          const off = 4.8
          const s = 0.16
          return (
            <line
              key={i}
              x1={p.x + dx * s + nx * off}
              y1={p.y + dy * s + ny * off}
              x2={q.x - dx * s + nx * off}
              y2={q.y - dy * s + ny * off}
              stroke="var(--fg)"
              strokeWidth={1.9}
              strokeLinecap="round"
            />
          )
        })
      )}
    </g>
  )
}

export type PhthalimideVariant = 'nh' | 'nk' | 'nr' | 'phthalate'

/**
 * Exact textbook bicyclic phthalimide / potassium phthalimide / N-alkylphthalimide /
 * disodium phthalate drawing matching NCERT Class 12 Section 9.4(5).
 * Centred horizontally on the benzene ring centre `(cx, cy)`.
 */
export function PhthalimideRing({
  cx,
  cy,
  r = 22,
  variant,
  rLabel = 'R',
}: {
  cx: number
  cy: number
  r?: number
  variant: PhthalimideVariant
  rLabel?: string
}) {
  const xRight = cx + r * Math.cos(Math.PI / 6)
  const yTop = cy - 0.5 * r
  const yBot = cy + 0.5 * r
  // Exact regular pentagon sharing the vertical edge [yTop, yBot] of length r
  const cX = xRight + r * Math.cos((18 * Math.PI) / 180)
  const cTopY = yTop - r * Math.sin((18 * Math.PI) / 180)
  const cBotY = yBot + r * Math.sin((18 * Math.PI) / 180)
  const nX = cX + r * Math.cos((54 * Math.PI) / 180)
  const nY = cy
  const oTopY = cTopY - r * 0.88
  const oBotY = cBotY + r * 0.88

  return (
    <g>
      <PointyBenzene cx={cx} cy={cy} r={r} mode="circle" />
      {/* Top & bottom C=O bonds */}
      <line x1={xRight} y1={yTop} x2={cX} y2={cTopY} stroke="var(--fg)" strokeWidth={2.2} strokeLinecap="round" />
      <line x1={xRight} y1={yBot} x2={cX} y2={cBotY} stroke="var(--fg)" strokeWidth={2.2} strokeLinecap="round" />

      {/* Top C=O */}
      <line x1={cX - 2.6} y1={cTopY} x2={cX - 2.6} y2={oTopY + 9} stroke="var(--fg)" strokeWidth={2} />
      <line x1={cX + 2.6} y1={cTopY} x2={cX + 2.6} y2={oTopY + 9} stroke="var(--fg)" strokeWidth={2} />
      <text
        x={cX}
        y={oTopY}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--atom-o)"
      >
        O
      </text>

      {/* Bottom C=O */}
      <line x1={cX - 2.6} y1={cBotY} x2={cX - 2.6} y2={oBotY - 9} stroke="var(--fg)" strokeWidth={2} />
      <line x1={cX + 2.6} y1={cBotY} x2={cX + 2.6} y2={oBotY - 9} stroke="var(--fg)" strokeWidth={2} />
      <text
        x={cX}
        y={oBotY}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--atom-o)"
      >
        O
      </text>

      {variant === 'phthalate' ? (
        <g>
          <line x1={cX} y1={cTopY} x2={cX + 14} y2={cTopY} stroke="var(--fg)" strokeWidth={2.1} />
          <text
            x={cX + 17}
            y={cTopY}
            textAnchor="start"
            dominantBaseline="central"
            fontSize={15}
            fontWeight={700}
            fontFamily="var(--font-sans)"
            fill="var(--atom-o)"
          >
            O⁻Na⁺
          </text>
          <line x1={cX} y1={cBotY} x2={cX + 14} y2={cBotY} stroke="var(--fg)" strokeWidth={2.1} />
          <text
            x={cX + 17}
            y={cBotY}
            textAnchor="start"
            dominantBaseline="central"
            fontSize={15}
            fontWeight={700}
            fontFamily="var(--font-sans)"
            fill="var(--atom-o)"
          >
            O⁻Na⁺
          </text>
        </g>
      ) : (
        <g>
          {/* Imide C-N bonds */}
          <line x1={cX} y1={cTopY} x2={nX - 6} y2={nY - 7} stroke="var(--fg)" strokeWidth={2.2} strokeLinecap="round" />
          <line x1={cX} y1={cBotY} x2={nX - 6} y2={nY + 7} stroke="var(--fg)" strokeWidth={2.2} strokeLinecap="round" />
          {variant === 'nk' ? (
            <circle cx={nX} cy={nY} r={11} fill="var(--highlight)" />
          ) : null}
          <text
            x={nX}
            y={nY}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={15}
            fontWeight={700}
            fontFamily="var(--font-sans)"
            fill="var(--atom-n)"
          >
            N
          </text>
          {variant === 'nh' ? (
            <text
              x={nX + 14}
              y={nY}
              textAnchor="start"
              dominantBaseline="central"
              fontSize={15}
              fontWeight={600}
              fontFamily="var(--font-sans)"
              fill="var(--fg)"
            >
              –H
            </text>
          ) : variant === 'nk' ? (
            <text
              x={nX + 9}
              y={nY}
              textAnchor="start"
              dominantBaseline="central"
              fontSize={15}
              fontWeight={700}
              fontFamily="var(--font-sans)"
              fill="var(--ion-cation)"
            >
              ⁻K⁺
            </text>
          ) : (
            <text
              x={nX + 11}
              y={nY}
              textAnchor="start"
              dominantBaseline="central"
              fontSize={15}
              fontWeight={700}
              fontFamily="var(--font-sans)"
              fill="var(--accent)"
            >
              {`–${rLabel}`}
            </text>
          )}
        </g>
      )}
    </g>
  )
}
