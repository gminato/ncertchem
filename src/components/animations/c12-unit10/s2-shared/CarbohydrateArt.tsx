'use client'

import React from 'react'
import { SMath } from '@/lib/stable-math'

export const CARB_COLORS = {
  fg: 'var(--fg)',
  muted: 'var(--fg-muted)',
  subtle: 'var(--fg-subtle)',
  surface: 'var(--surface)',
  raised: 'var(--surface-raised)',
  border: 'var(--border)',
  accent: 'var(--accent)',
  accentSoft: 'var(--accent-soft)',
  atomO: 'var(--atom-o)',
  eArrow: 'var(--e-arrow)',
  highlight: 'var(--highlight)',
  locant: 'var(--locant)',
  success: 'var(--success)',
  successSoft: 'var(--success-soft)',
  caution: 'var(--caution)',
  cautionSoft: 'var(--caution-soft)',
  ox: 'var(--ox)',
  rev: 'var(--rev)',
  fwd: 'var(--fwd)',
  polymer: 'var(--polymer)',
  glass: 'var(--glass)',
  glassFill: 'var(--glass-fill)',
} as const

export const CARB_FONT = 'var(--font-sans)'

/** Rounded pill readout box inside SVG. Always uses >=15px text for crisp legibility. */
export function SvgPill({
  x,
  y,
  w,
  h = 32,
  text,
  fill = CARB_COLORS.raised,
  stroke = CARB_COLORS.border,
  color = CARB_COLORS.fg,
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
      <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={fill} stroke={stroke} strokeWidth={1.4} />
      <text
        x={x + w / 2}
        y={y + h / 2}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight={fontWeight}
        fontFamily={CARB_FONT}
        fill={color}
      >
        {text}
      </text>
    </g>
  )
}

/** Small circular carbon locant tag (e.g. "1", "2", "4", "5", "6"). */
export function CarbonBadge({
  cx,
  cy,
  label,
  color = CARB_COLORS.accent,
  fill = CARB_COLORS.surface,
  r = 11,
  fontSize = 15,
}: {
  cx: number
  cy: number
  label: string
  color?: string
  fill?: string
  r?: number
  fontSize?: number
}) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={fill} stroke={color} strokeWidth={1.6} />
      <text
        x={cx}
        y={cy}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight={700}
        fontFamily={CARB_FONT}
        fill={color}
      >
        {label}
      </text>
    </g>
  )
}

/** Parent heterocycle diagram: Furan (5-ring, 4 C + 1 O) or Pyran (6-ring, 5 C + 1 O). */
export function ParentHeterocycle({
  kind,
  cx,
  cy,
  r = 34,
  active = true,
  showCaption = true,
  fontSize = 16,
}: {
  kind: 'furan' | 'pyran'
  cx: number
  cy: number
  r?: number
  active?: boolean
  showCaption?: boolean
  fontSize?: number
}) {
  const stroke = active ? CARB_COLORS.accent : CARB_COLORS.muted
  const fill = active ? CARB_COLORS.accentSoft : CARB_COLORS.surface

  if (kind === 'furan') {
    const oPt = { x: cx, y: cy - r }
    const vLeft = { x: cx - r * 0.95, y: cy - r * 0.25 }
    const vBotL = { x: cx - r * 0.6, y: cy + r * 0.85 }
    const vBotR = { x: cx + r * 0.6, y: cy + r * 0.85 }
    const vRight = { x: cx + r * 0.95, y: cy - r * 0.25 }
    return (
      <g>
        <polygon
          points={`${oPt.x},${oPt.y} ${vRight.x},${vRight.y} ${vBotR.x},${vBotR.y} ${vBotL.x},${vBotL.y} ${vLeft.x},${vLeft.y}`}
          fill={fill}
          stroke={stroke}
          strokeWidth={2.2}
          strokeLinejoin="round"
        />
        {/* Conjugated double bonds inside furan */}
        <line
          x1={vLeft.x + 6}
          y1={vLeft.y + 4}
          x2={vBotL.x + 4}
          y2={vBotL.y - 6}
          stroke={stroke}
          strokeWidth={2}
          strokeLinecap="round"
        />
        <line
          x1={vRight.x - 6}
          y1={vRight.y + 4}
          x2={vBotR.x - 4}
          y2={vBotR.y - 6}
          stroke={stroke}
          strokeWidth={2}
          strokeLinecap="round"
        />
        <circle cx={oPt.x} cy={oPt.y} r={11} fill={CARB_COLORS.surface} />
        <text
          x={oPt.x}
          y={oPt.y}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={fontSize}
          fontWeight={700}
          fontFamily={CARB_FONT}
          fill={CARB_COLORS.atomO}
        >
          O
        </text>
        {showCaption && (
          <>
            <text
              x={cx}
              y={cy + r + 20}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={fontSize}
              fontWeight={700}
              fontFamily={CARB_FONT}
              fill={stroke}
            >
              Furan
            </text>
            <text
              x={cx}
              y={cy + r + 40}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={Math.max(15, fontSize - 0.5)}
              fontFamily={CARB_FONT}
              fill={CARB_COLORS.muted}
            >
              4 C + 1 O (5-ring)
            </text>
          </>
        )}
      </g>
    )
  }

  // Pyran (6-membered: O at top, 2 double bonds on left & right sides, matching NCERT p-06.png)
  const pts = [
    { x: cx, y: cy - r }, // O top
    { x: cx + r * 0.88, y: cy - r * 0.48 },
    { x: cx + r * 0.88, y: cy + r * 0.52 },
    { x: cx, y: cy + r },
    { x: cx - r * 0.88, y: cy + r * 0.52 },
    { x: cx - r * 0.88, y: cy - r * 0.48 },
  ]
  return (
    <g>
      <polygon
        points={pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}
        fill={fill}
        stroke={stroke}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      <line
        x1={pts[5].x + 6}
        y1={pts[5].y + 5}
        x2={pts[4].x + 6}
        y2={pts[4].y - 5}
        stroke={stroke}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <line
        x1={pts[1].x - 6}
        y1={pts[1].y + 5}
        x2={pts[2].x - 6}
        y2={pts[2].y - 5}
        stroke={stroke}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <circle cx={pts[0].x} cy={pts[0].y} r={11} fill={CARB_COLORS.surface} />
      <text
        x={pts[0].x}
        y={pts[0].y}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight={700}
        fontFamily={CARB_FONT}
        fill={CARB_COLORS.atomO}
      >
        O
      </text>
      {showCaption && (
        <>
          <text
            x={cx}
            y={cy + r + 20}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={fontSize}
            fontWeight={700}
            fontFamily={CARB_FONT}
            fill={stroke}
          >
            Pyran
          </text>
          <text
            x={cx}
            y={cy + r + 40}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={Math.max(15, fontSize - 0.5)}
            fontFamily={CARB_FONT}
            fill={CARB_COLORS.muted}
          >
            5 C + 1 O (6-ring)
          </text>
        </>
      )}
    </g>
  )
}

/**
 * Haworth Pyranose Ring centred at (cx, cy).
 * Geometry matches NCERT p-06, p-07, p-08, p-09:
 * - Ring O top-right, C5 top-left, C4 left, C3 bottom-left, C2 bottom-right, C1 right.
 * - Bold front wedge edges C4-C3-C2-C1 for crisp 3D Haworth perspective.
 */
export type PyranoseVariant = 'alpha-glucose' | 'beta-glucose' | 'beta-galactose'

export interface PyranoseAnchors {
  o: { x: number; y: number }
  c5: { x: number; y: number }
  c4: { x: number; y: number }
  c3: { x: number; y: number }
  c2: { x: number; y: number }
  c1: { x: number; y: number }
  c1BondDown: { x: number; y: number }
  c1BondUp: { x: number; y: number }
  c4BondDown: { x: number; y: number }
  c6Top: { x: number; y: number }
}

export function getPyranoseAnchors(cx: number, cy: number, scale = 1): PyranoseAnchors {
  const s = scale
  const c5 = { x: cx - 34 * s, y: cy - 28 * s }
  const o = { x: cx + 26 * s, y: cy - 28 * s }
  const c4 = { x: cx - 58 * s, y: cy + 4 * s }
  const c3 = { x: cx - 22 * s, y: cy + 34 * s }
  const c2 = { x: cx + 28 * s, y: cy + 34 * s }
  const c1 = { x: cx + 56 * s, y: cy + 4 * s }
  return {
    o,
    c5,
    c4,
    c3,
    c2,
    c1,
    c1BondDown: { x: c1.x, y: c1.y + 30 * s },
    c1BondUp: { x: c1.x, y: c1.y - 30 * s },
    c4BondDown: { x: c4.x, y: c4.y + 30 * s },
    c6Top: { x: c5.x, y: c5.y - 34 * s },
  }
}

export function HaworthPyranose({
  cx,
  cy,
  scale = 1,
  variant = 'alpha-glucose',
  detail = 'full',
  c1Connected = false,
  c4Connected = false,
  c6Branched = false,
  c1FreeHighlight = false,
  c4EpimerHighlight = false,
  showLocants = false,
  fontSize = 15.5,
}: {
  cx: number
  cy: number
  scale?: number
  variant?: PyranoseVariant
  detail?: 'full' | 'disaccharide' | 'chain'
  c1Connected?: boolean
  c4Connected?: boolean
  c6Branched?: boolean
  c1FreeHighlight?: boolean
  c4EpimerHighlight?: boolean
  showLocants?: boolean
  fontSize?: number
}) {
  const s = scale
  const a = getPyranoseAnchors(cx, cy, s)
  const isAlpha = variant === 'alpha-glucose'
  const isGalactose = variant === 'beta-galactose'

  const polyPts = `${a.c5.x},${a.c5.y} ${a.o.x},${a.o.y} ${a.c1.x},${a.c1.y} ${a.c2.x},${a.c2.y} ${a.c3.x},${a.c3.y} ${a.c4.x},${a.c4.y}`
  const ringStroke = CARB_COLORS.fg
  const stick = 24 * s
  const innerStick = 16 * s

  return (
    <g>
      <polygon points={polyPts} fill={CARB_COLORS.raised} fillOpacity={0.45} stroke="none" />
      {/* Back edges */}
      <line x1={a.c5.x} y1={a.c5.y} x2={a.o.x} y2={a.o.y} stroke={ringStroke} strokeWidth={2.0 * s} strokeLinecap="round" />
      <line x1={a.o.x} y1={a.o.y} x2={a.c1.x} y2={a.c1.y} stroke={ringStroke} strokeWidth={2.0 * s} strokeLinecap="round" />
      <line x1={a.c5.x} y1={a.c5.y} x2={a.c4.x} y2={a.c4.y} stroke={ringStroke} strokeWidth={2.2 * s} strokeLinecap="round" />
      {/* Perspective front edges */}
      <line x1={a.c4.x} y1={a.c4.y} x2={a.c3.x} y2={a.c3.y} stroke={ringStroke} strokeWidth={3.0 * s} strokeLinecap="round" />
      <line x1={a.c3.x} y1={a.c3.y} x2={a.c2.x} y2={a.c2.y} stroke={ringStroke} strokeWidth={4.2 * s} strokeLinecap="round" />
      <line x1={a.c2.x} y1={a.c2.y} x2={a.c1.x} y2={a.c1.y} stroke={ringStroke} strokeWidth={3.0 * s} strokeLinecap="round" />

      {/* Ring Oxygen badge */}
      <circle cx={a.o.x} cy={a.o.y} r={10.5 * s} fill={CARB_COLORS.surface} />
      <text
        x={a.o.x}
        y={a.o.y}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={Math.max(15, fontSize)}
        fontWeight={700}
        fontFamily={CARB_FONT}
        fill={CARB_COLORS.atomO}
      >
        O
      </text>

      {/* C-5: CH2OH (or CH2 when branched at C6) UP, H DOWN */}
      <line x1={a.c5.x} y1={a.c5.y} x2={a.c5.x} y2={a.c5.y - stick} stroke={ringStroke} strokeWidth={1.8 * s} />
      <text
        x={isGalactose && c4EpimerHighlight ? a.c5.x + 5 : a.c5.x}
        y={a.c5.y - stick - 10}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight={600}
        fontFamily={CARB_FONT}
        fill={c6Branched ? CARB_COLORS.ox : CARB_COLORS.fg}
      >
        {c6Branched ? 'CH₂' : 'CH₂OH'}
      </text>
      {detail === 'full' && (
        <>
          <line x1={a.c5.x} y1={a.c5.y} x2={a.c5.x} y2={a.c5.y + innerStick} stroke={ringStroke} strokeWidth={1.6 * s} />
          <text
            x={a.c5.x}
            y={a.c5.y + innerStick + 9}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={fontSize}
            fontFamily={CARB_FONT}
            fill={CARB_COLORS.muted}
          >
            H
          </text>
        </>
      )}

      {/* C-4: Galactose has HO UP & H DOWN; Glucose has H UP & OH DOWN */}
      {isGalactose ? (
        <>
          <line
            x1={a.c4.x}
            y1={a.c4.y}
            x2={a.c4.x}
            y2={a.c4.y - stick}
            stroke={c4EpimerHighlight ? CARB_COLORS.ox : ringStroke}
            strokeWidth={c4EpimerHighlight ? 2.4 * s : 1.8 * s}
          />
          {c4EpimerHighlight && (
            <rect
              x={a.c4.x - 14}
              y={a.c4.y - stick - 22}
              width={28}
              height={22}
              rx={8}
              fill={CARB_COLORS.highlight}
              stroke={CARB_COLORS.ox}
              strokeWidth={1.5}
            />
          )}
          <text
            x={a.c4.x}
            y={a.c4.y - stick - 11}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={fontSize}
            fontWeight={700}
            fontFamily={CARB_FONT}
            fill={c4EpimerHighlight ? CARB_COLORS.ox : CARB_COLORS.atomO}
          >
            HO
          </text>
          {!c4Connected && detail !== 'chain' && (
            <>
              <line x1={a.c4.x} y1={a.c4.y} x2={a.c4.x} y2={a.c4.y + stick} stroke={ringStroke} strokeWidth={1.6 * s} />
              <text
                x={a.c4.x}
                y={a.c4.y + stick + 10}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={fontSize}
                fontFamily={CARB_FONT}
                fill={CARB_COLORS.muted}
              >
                H
              </text>
            </>
          )}
        </>
      ) : (
        <>
          {detail !== 'chain' && (
            <>
              <line x1={a.c4.x} y1={a.c4.y} x2={a.c4.x} y2={a.c4.y - stick} stroke={ringStroke} strokeWidth={1.6 * s} />
              <text
                x={a.c4.x}
                y={a.c4.y - stick - 10}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={fontSize}
                fontFamily={CARB_FONT}
                fill={CARB_COLORS.muted}
              >
                H
              </text>
            </>
          )}
          {!c4Connected && (
            <>
              <line x1={a.c4.x} y1={a.c4.y} x2={a.c4.x} y2={a.c4.y + stick} stroke={ringStroke} strokeWidth={1.8 * s} />
              <text
                x={a.c4.x}
                y={a.c4.y + stick + 10}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={fontSize}
                fontWeight={600}
                fontFamily={CARB_FONT}
                fill={CARB_COLORS.atomO}
              >
                HO
              </text>
            </>
          )}
        </>
      )}

      {/* C-3: OH UP (inside), H DOWN */}
      {detail !== 'chain' && (
        <>
          <line x1={a.c3.x} y1={a.c3.y} x2={a.c3.x} y2={a.c3.y - innerStick} stroke={ringStroke} strokeWidth={1.6 * s} />
          <text
            x={a.c3.x}
            y={a.c3.y - innerStick - 9}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={fontSize}
            fontWeight={600}
            fontFamily={CARB_FONT}
            fill={CARB_COLORS.atomO}
          >
            OH
          </text>
          <line x1={a.c3.x} y1={a.c3.y} x2={a.c3.x} y2={a.c3.y + stick} stroke={ringStroke} strokeWidth={1.6 * s} />
          <text
            x={a.c3.x}
            y={a.c3.y + stick + 10}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={fontSize}
            fontFamily={CARB_FONT}
            fill={CARB_COLORS.muted}
          >
            H
          </text>
        </>
      )}
      {detail === 'chain' && (
        <>
          <line x1={a.c3.x} y1={a.c3.y} x2={a.c3.x} y2={a.c3.y - innerStick} stroke={ringStroke} strokeWidth={1.6 * s} />
          <text
            x={s < 0.6 ? a.c3.x + 7 : s <= 0.62 ? a.c3.x + 4 : a.c3.x}
            y={a.c3.y - innerStick - 9}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={fontSize}
            fontWeight={600}
            fontFamily={CARB_FONT}
            fill={CARB_COLORS.atomO}
          >
            OH
          </text>
        </>
      )}

      {/* C-2: H UP (inside), OH DOWN */}
      {detail === 'full' && (
        <>
          <line x1={a.c2.x} y1={a.c2.y} x2={a.c2.x} y2={a.c2.y - innerStick} stroke={ringStroke} strokeWidth={1.6 * s} />
          <text
            x={a.c2.x}
            y={a.c2.y - innerStick - 9}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={fontSize}
            fontFamily={CARB_FONT}
            fill={CARB_COLORS.muted}
          >
            H
          </text>
        </>
      )}
      <line x1={a.c2.x} y1={a.c2.y} x2={a.c2.x} y2={a.c2.y + stick} stroke={ringStroke} strokeWidth={1.6 * s} />
      <text
        x={a.c2.x}
        y={a.c2.y + stick + 10}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight={600}
        fontFamily={CARB_FONT}
        fill={CARB_COLORS.atomO}
      >
        OH
      </text>

      {/* C-1 (Anomeric): alpha -> H UP, OH DOWN; beta -> OH UP, H DOWN */}
      {c1FreeHighlight && (
        <circle
          cx={a.c1.x}
          cy={a.c1.y}
          r={15 * s}
          fill={CARB_COLORS.successSoft}
          stroke={CARB_COLORS.success}
          strokeWidth={2}
          strokeDasharray="4 3"
        />
      )}
      {isAlpha ? (
        <>
          {detail !== 'chain' && (
            <>
              <line x1={a.c1.x} y1={a.c1.y} x2={a.c1.x} y2={a.c1.y - stick} stroke={ringStroke} strokeWidth={1.6 * s} />
              <text
                x={a.c1.x}
                y={a.c1.y - stick - 10}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={fontSize}
                fontFamily={CARB_FONT}
                fill={CARB_COLORS.muted}
              >
                H
              </text>
            </>
          )}
          {!c1Connected && (
            <>
              <line
                x1={a.c1.x}
                y1={a.c1.y}
                x2={a.c1.x}
                y2={a.c1.y + stick}
                stroke={c1FreeHighlight ? CARB_COLORS.success : ringStroke}
                strokeWidth={2 * s}
              />
              <text
                x={a.c1.x}
                y={a.c1.y + stick + 10}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={fontSize}
                fontWeight={700}
                fontFamily={CARB_FONT}
                fill={c1FreeHighlight ? CARB_COLORS.success : CARB_COLORS.atomO}
              >
                OH
              </text>
            </>
          )}
        </>
      ) : (
        <>
          {!c1Connected && (
            <>
              <line
                x1={a.c1.x}
                y1={a.c1.y}
                x2={a.c1.x}
                y2={a.c1.y - stick}
                stroke={c1FreeHighlight ? CARB_COLORS.success : ringStroke}
                strokeWidth={2 * s}
              />
              <text
                x={a.c1.x}
                y={a.c1.y - stick - 10}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={fontSize}
                fontWeight={700}
                fontFamily={CARB_FONT}
                fill={c1FreeHighlight ? CARB_COLORS.success : CARB_COLORS.atomO}
              >
                OH
              </text>
            </>
          )}
          {detail !== 'chain' && (
            <>
              <line x1={a.c1.x} y1={a.c1.y} x2={a.c1.x} y2={a.c1.y + stick} stroke={ringStroke} strokeWidth={1.6 * s} />
              <text
                x={a.c1.x}
                y={a.c1.y + stick + 10}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={fontSize}
                fontFamily={CARB_FONT}
                fill={CARB_COLORS.muted}
              >
                H
              </text>
            </>
          )}
        </>
      )}

      {showLocants && (
        <g>
          <text x={a.c1.x + 13 * s} y={a.c1.y} textAnchor="start" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.accent}>
            1
          </text>
          <text x={a.c4.x - 13 * s} y={a.c4.y} textAnchor="end" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.locant}>
            4
          </text>
          <text x={a.c5.x - 13 * s} y={a.c5.y} textAnchor="end" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.locant}>
            5
          </text>
        </g>
      )}
    </g>
  )
}

/**
 * Haworth Furanose Ring centred at (cx, cy).
 * Variants:
 * - 'alpha-fructose': C2 (right) has CH2OH UP, OH DOWN
 * - 'beta-fructose': C2 (right) has OH UP, CH2OH DOWN
 * - 'sucrose-inverted': rotated 180 deg around vertical axis through O (NCERT p-07.png):
 *     C2 (left) has HOH2C UP and downward glycosidic bond;
 *     C3 (bot-left) has H UP, OH DOWN; C4 (bot-right) has HO UP, H DOWN; C5 (right) has H UP, CH2OH DOWN.
 */
export type FuranoseVariant = 'alpha-fructose' | 'beta-fructose' | 'sucrose-inverted'

export interface FuranoseAnchors {
  o: { x: number; y: number }
  left: { x: number; y: number }
  botLeft: { x: number; y: number }
  botRight: { x: number; y: number }
  right: { x: number; y: number }
  leftBondDown: { x: number; y: number }
}

export function getFuranoseAnchors(cx: number, cy: number, scale = 1): FuranoseAnchors {
  const s = scale
  const left = { x: cx - 54 * s, y: cy - 2 * s }
  return {
    o: { x: cx, y: cy - 34 * s },
    left,
    botLeft: { x: cx - 28 * s, y: cy + 34 * s },
    botRight: { x: cx + 28 * s, y: cy + 34 * s },
    right: { x: cx + 54 * s, y: cy - 2 * s },
    leftBondDown: { x: left.x, y: left.y + 34 * s },
  }
}

export function HaworthFuranose({
  cx,
  cy,
  scale = 1,
  variant = 'beta-fructose',
  c2Connected = false,
  highlightC2 = false,
  showLocants = false,
  fontSize = 15.5,
}: {
  cx: number
  cy: number
  scale?: number
  variant?: FuranoseVariant
  c2Connected?: boolean
  highlightC2?: boolean
  showLocants?: boolean
  fontSize?: number
}) {
  const s = scale
  const a = getFuranoseAnchors(cx, cy, s)
  const ringStroke = CARB_COLORS.fg
  const stick = 24 * s
  const innerStick = 16 * s

  const polyPts = `${a.o.x},${a.o.y} ${a.right.x},${a.right.y} ${a.botRight.x},${a.botRight.y} ${a.botLeft.x},${a.botLeft.y} ${a.left.x},${a.left.y}`

  if (variant === 'sucrose-inverted') {
    return (
      <g>
        <polygon points={polyPts} fill={CARB_COLORS.raised} fillOpacity={0.45} stroke="none" />
        <line x1={a.left.x} y1={a.left.y} x2={a.o.x} y2={a.o.y} stroke={ringStroke} strokeWidth={2.0 * s} strokeLinecap="round" />
        <line x1={a.o.x} y1={a.o.y} x2={a.right.x} y2={a.right.y} stroke={ringStroke} strokeWidth={2.0 * s} strokeLinecap="round" />
        <line x1={a.left.x} y1={a.left.y} x2={a.botLeft.x} y2={a.botLeft.y} stroke={ringStroke} strokeWidth={2.8 * s} strokeLinecap="round" />
        <line x1={a.botLeft.x} y1={a.botLeft.y} x2={a.botRight.x} y2={a.botRight.y} stroke={ringStroke} strokeWidth={4.2 * s} strokeLinecap="round" />
        <line x1={a.botRight.x} y1={a.botRight.y} x2={a.right.x} y2={a.right.y} stroke={ringStroke} strokeWidth={2.8 * s} strokeLinecap="round" />

        <circle cx={a.o.x} cy={a.o.y} r={10.5 * s} fill={CARB_COLORS.surface} />
        <text x={a.o.x} y={a.o.y} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.atomO}>
          O
        </text>

        {/* Left vertex (C2): HOH2C UP, glycosidic downward bond when connected */}
        <line x1={a.left.x} y1={a.left.y} x2={a.left.x} y2={a.left.y - stick} stroke={ringStroke} strokeWidth={1.8 * s} />
        <text x={a.left.x - 2} y={a.left.y - stick - 10} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight={600} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
          HOH₂C
        </text>
        {!c2Connected && (
          <>
            <line x1={a.left.x} y1={a.left.y} x2={a.left.x} y2={a.left.y + stick} stroke={ringStroke} strokeWidth={1.8 * s} />
            <text x={a.left.x} y={a.left.y + stick + 10} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight={600} fontFamily={CARB_FONT} fill={CARB_COLORS.atomO}>
              OH
            </text>
          </>
        )}

        {/* C3 (botLeft): H UP, OH DOWN */}
        <line x1={a.botLeft.x} y1={a.botLeft.y} x2={a.botLeft.x} y2={a.botLeft.y - innerStick} stroke={ringStroke} strokeWidth={1.6 * s} />
        <text x={a.botLeft.x} y={a.botLeft.y - innerStick - 9} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontFamily={CARB_FONT} fill={CARB_COLORS.muted}>
          H
        </text>
        <line x1={a.botLeft.x} y1={a.botLeft.y} x2={a.botLeft.x} y2={a.botLeft.y + stick} stroke={ringStroke} strokeWidth={1.8 * s} />
        <text x={a.botLeft.x} y={a.botLeft.y + stick + 10} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight={600} fontFamily={CARB_FONT} fill={CARB_COLORS.atomO}>
          OH
        </text>

        {/* C4 (botRight): HO UP, H DOWN */}
        <line x1={a.botRight.x} y1={a.botRight.y} x2={a.botRight.x} y2={a.botRight.y - innerStick} stroke={ringStroke} strokeWidth={1.6 * s} />
        <text x={a.botRight.x} y={a.botRight.y - innerStick - 9} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight={600} fontFamily={CARB_FONT} fill={CARB_COLORS.atomO}>
          HO
        </text>
        <line x1={a.botRight.x} y1={a.botRight.y} x2={a.botRight.x} y2={a.botRight.y + stick} stroke={ringStroke} strokeWidth={1.6 * s} />
        <text x={a.botRight.x} y={a.botRight.y + stick + 10} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontFamily={CARB_FONT} fill={CARB_COLORS.muted}>
          H
        </text>

        {/* C5 (right): H UP, CH2OH DOWN */}
        <line x1={a.right.x} y1={a.right.y} x2={a.right.x} y2={a.right.y - stick} stroke={ringStroke} strokeWidth={1.6 * s} />
        <text x={a.right.x} y={a.right.y - stick - 10} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontFamily={CARB_FONT} fill={CARB_COLORS.muted}>
          H
        </text>
        <line x1={a.right.x} y1={a.right.y} x2={a.right.x} y2={a.right.y + stick} stroke={ringStroke} strokeWidth={1.8 * s} />
        <text x={a.right.x - 4} y={a.right.y + stick + 12} textAnchor="start" dominantBaseline="central" fontSize={fontSize} fontWeight={600} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
          CH₂OH
        </text>

        {showLocants && (
          <text x={a.left.x - 13 * s} y={a.left.y} textAnchor="end" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.accent}>
            2
          </text>
        )}
      </g>
    )
  }

  // Standard alpha or beta fructofuranose (O top, C5 left, C4 botLeft, C3 botRight, C2 right)
  const isAlpha = variant === 'alpha-fructose'

  return (
    <g>
      <polygon points={polyPts} fill={CARB_COLORS.raised} fillOpacity={0.45} stroke="none" />
      <line x1={a.left.x} y1={a.left.y} x2={a.o.x} y2={a.o.y} stroke={ringStroke} strokeWidth={2.0 * s} strokeLinecap="round" />
      <line x1={a.o.x} y1={a.o.y} x2={a.right.x} y2={a.right.y} stroke={ringStroke} strokeWidth={2.0 * s} strokeLinecap="round" />
      <line x1={a.left.x} y1={a.left.y} x2={a.botLeft.x} y2={a.botLeft.y} stroke={ringStroke} strokeWidth={2.8 * s} strokeLinecap="round" />
      <line x1={a.botLeft.x} y1={a.botLeft.y} x2={a.botRight.x} y2={a.botRight.y} stroke={ringStroke} strokeWidth={4.2 * s} strokeLinecap="round" />
      <line x1={a.botRight.x} y1={a.botRight.y} x2={a.right.x} y2={a.right.y} stroke={ringStroke} strokeWidth={2.8 * s} strokeLinecap="round" />

      <circle cx={a.o.x} cy={a.o.y} r={10.5 * s} fill={CARB_COLORS.surface} />
      <text x={a.o.x} y={a.o.y} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.atomO}>
        O
      </text>

      {/* C5 (left): HOH2C (C6) UP, H DOWN */}
      <line x1={a.left.x} y1={a.left.y} x2={a.left.x} y2={a.left.y - stick} stroke={ringStroke} strokeWidth={1.8 * s} />
      <text x={a.left.x - 4} y={a.left.y - stick - 10} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight={600} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
        HOH₂C
      </text>
      <line x1={a.left.x} y1={a.left.y} x2={a.left.x} y2={a.left.y + stick} stroke={ringStroke} strokeWidth={1.6 * s} />
      <text x={a.left.x} y={a.left.y + stick + 10} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontFamily={CARB_FONT} fill={CARB_COLORS.muted}>
        H
      </text>

      {/* C4 (botLeft): H UP, OH DOWN */}
      <line x1={a.botLeft.x} y1={a.botLeft.y} x2={a.botLeft.x} y2={a.botLeft.y - innerStick} stroke={ringStroke} strokeWidth={1.6 * s} />
      <text x={a.botLeft.x} y={a.botLeft.y - innerStick - 9} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontFamily={CARB_FONT} fill={CARB_COLORS.muted}>
        H
      </text>
      <line x1={a.botLeft.x} y1={a.botLeft.y} x2={a.botLeft.x} y2={a.botLeft.y + stick} stroke={ringStroke} strokeWidth={1.8 * s} />
      <text x={a.botLeft.x} y={a.botLeft.y + stick + 10} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight={600} fontFamily={CARB_FONT} fill={CARB_COLORS.atomO}>
        OH
      </text>

      {/* C3 (botRight): OH UP, H DOWN */}
      <line x1={a.botRight.x} y1={a.botRight.y} x2={a.botRight.x} y2={a.botRight.y - innerStick} stroke={ringStroke} strokeWidth={1.6 * s} />
      <text x={a.botRight.x} y={a.botRight.y - innerStick - 9} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight={600} fontFamily={CARB_FONT} fill={CARB_COLORS.atomO}>
        OH
      </text>
      <line x1={a.botRight.x} y1={a.botRight.y} x2={a.botRight.x} y2={a.botRight.y + stick} stroke={ringStroke} strokeWidth={1.6 * s} />
      <text x={a.botRight.x} y={a.botRight.y + stick + 10} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontFamily={CARB_FONT} fill={CARB_COLORS.muted}>
        H
      </text>

      {/* C2 (right, anomeric) */}
      {highlightC2 && (
        <circle
          cx={a.right.x}
          cy={a.right.y}
          r={15 * s}
          fill={CARB_COLORS.accentSoft}
          stroke={CARB_COLORS.accent}
          strokeWidth={2}
          strokeDasharray="4 3"
        />
      )}
      <line x1={a.right.x} y1={a.right.y} x2={a.right.x} y2={a.right.y - stick} stroke={highlightC2 ? CARB_COLORS.accent : ringStroke} strokeWidth={2 * s} />
      <line x1={a.right.x} y1={a.right.y} x2={a.right.x} y2={a.right.y + stick} stroke={highlightC2 ? CARB_COLORS.accent : ringStroke} strokeWidth={2 * s} />

      {isAlpha ? (
        <>
          <text x={a.right.x + 4} y={a.right.y - stick - 10} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
            CH₂OH
          </text>
          <text x={a.right.x} y={a.right.y + stick + 10} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.accent}>
            OH
          </text>
        </>
      ) : (
        <>
          <text x={a.right.x} y={a.right.y - stick - 10} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.success}>
            OH
          </text>
          <text x={a.right.x + 4} y={a.right.y + stick + 10} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
            CH₂OH
          </text>
        </>
      )}

      {showLocants && (
        <g>
          <text x={a.right.x + 14 * s} y={a.right.y} textAnchor="start" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.accent}>
            2
          </text>
          <text x={a.left.x - 14 * s} y={a.left.y} textAnchor="end" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.locant}>
            5
          </text>
          <text x={a.left.x - 28 * s} y={a.left.y - stick - 24} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.locant}>
            C6
          </text>
          <text
            x={a.right.x + 28 * s}
            y={isAlpha ? a.right.y - stick - 24 : a.right.y + stick + 24}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={15}
            fontWeight={700}
            fontFamily={CARB_FONT}
            fill={CARB_COLORS.locant}
          >
            C1
          </text>
        </g>
      )}
    </g>
  )
}

/**
 * Polarimeter dial gauge: left arc = Laevorotatory (−), top = 0°, right arc = Dextrorotatory (+).
 * `needleDeg` ranges from -40 (left) through 0 (top) to +40 (right).
 */
export function PolarimeterDial({
  cx,
  cy,
  r = 56,
  needleDeg,
  readout,
  subLabel,
  reducedMotion = true,
  fontSize = 15.5,
}: {
  cx: number
  cy: number
  r?: number
  needleDeg: number
  readout: string
  subLabel?: string
  reducedMotion?: boolean
  fontSize?: number
}) {
  const clamped = Math.max(-40, Math.min(40, needleDeg))
  // Map [-40, +40] -> visual angle [-58, +58] degrees from straight up (-90 deg)
  const visualDeg = (clamped / 40) * 58
  const rad = ((visualDeg - 90) * Math.PI) / 180
  const tipX = cx + (r - 10) * SMath.cos(rad)
  const tipY = cy + (r - 10) * SMath.sin(rad)

  const leftStart = { x: cx - r * SMath.cos((25 * Math.PI) / 180), y: cy - r * SMath.sin((25 * Math.PI) / 180) }
  const topPt = { x: cx, y: cy - r }
  const rightEnd = { x: cx + r * SMath.cos((25 * Math.PI) / 180), y: cy - r * SMath.sin((25 * Math.PI) / 180) }

  const isNegative = clamped < -0.8
  const isPositive = clamped > 0.8
  const needleColor = isNegative ? CARB_COLORS.rev : isPositive ? CARB_COLORS.accent : CARB_COLORS.fg

  return (
    <g>
      {/* Left arc (laevo -) */}
      <path
        d={`M ${leftStart.x.toFixed(1)} ${leftStart.y.toFixed(1)} A ${r} ${r} 0 0 1 ${topPt.x.toFixed(1)} ${topPt.y.toFixed(1)}`}
        fill="none"
        stroke={CARB_COLORS.rev}
        strokeWidth={6}
        strokeLinecap="round"
        opacity={isNegative ? 1 : 0.4}
      />
      {/* Right arc (dextro +) */}
      <path
        d={`M ${topPt.x.toFixed(1)} ${topPt.y.toFixed(1)} A ${r} ${r} 0 0 1 ${rightEnd.x.toFixed(1)} ${rightEnd.y.toFixed(1)}`}
        fill="none"
        stroke={CARB_COLORS.accent}
        strokeWidth={6}
        strokeLinecap="round"
        opacity={isPositive ? 1 : 0.4}
      />
      {/* Zero tick */}
      <line x1={cx} y1={cy - r - 5} x2={cx} y2={cy - r + 7} stroke={CARB_COLORS.muted} strokeWidth={2} />
      <text x={cx} y={cy - r - 14} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.muted}>
        0°
      </text>
      <text x={leftStart.x - 10} y={leftStart.y - 4} textAnchor="end" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.rev}>
        (−)
      </text>
      <text x={rightEnd.x + 10} y={rightEnd.y - 4} textAnchor="start" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.accent}>
        (+)
      </text>

      {/* Needle */}
      <line
        x1={cx}
        y1={cy}
        x2={tipX}
        y2={tipY}
        stroke={needleColor}
        strokeWidth={3.2}
        strokeLinecap="round"
        style={reducedMotion ? undefined : { transition: 'all 0.85s cubic-bezier(0.42, 0, 0.58, 1)' }}
      />
      <circle cx={cx} cy={cy} r={5.5} fill={needleColor} stroke={CARB_COLORS.surface} strokeWidth={1.6} />

      <text x={cx} y={cy + 20} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight={700} fontFamily={CARB_FONT} fill={needleColor}>
        {readout}
      </text>
      {subLabel && (
        <text x={cx} y={cy + 40} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontFamily={CARB_FONT} fill={CARB_COLORS.muted}>
          {subLabel}
        </text>
      )}
    </g>
  )
}

/**
 * Fischer projection of D-(−)-Fructose:
 * - 'open': C1 CH2OH, C2 C=O, C3 HO-C-H, C4 H-C-OH, C5 H-C-OH (D-marker), C6 CH2OH.
 * - 'alpha-cyclic' / 'beta-cyclic': C2 hemiketal with C5-O-C2 oxygen bridge on the right (NCERT p-06.png).
 */
export function FructoseFischerChain({
  cx,
  topY,
  mode,
  showAttackArrow = false,
  showCarbonNumbers = true,
  fontSize = 16,
}: {
  cx: number
  topY: number
  mode: 'open' | 'alpha-cyclic' | 'beta-cyclic'
  showAttackArrow?: boolean
  showCarbonNumbers?: boolean
  fontSize?: number
}) {
  const dy = 48
  const y1 = topY
  const y2 = topY + dy
  const y3 = topY + dy * 2
  const y4 = topY + dy * 3
  const y5 = topY + dy * 4
  const y6 = topY + dy * 5
  const arm = 36

  const backboneStroke = CARB_COLORS.fg

  if (mode === 'open') {
    return (
      <g>
        {/* Vertical C1-C6 chain */}
        <line x1={cx} y1={y1 + 14} x2={cx} y2={y2 - 14} stroke={backboneStroke} strokeWidth={2.2} />
        <line x1={cx} y1={y2 + 14} x2={cx} y2={y6 - 14} stroke={backboneStroke} strokeWidth={2.2} />

        {/* Horizontal Fischer crossbars at C3, C4, C5 */}
        {[y3, y4, y5].map((y) => (
          <line key={y} x1={cx - arm} y1={y} x2={cx + arm} y2={y} stroke={backboneStroke} strokeWidth={2.2} />
        ))}

        {/* C1 */}
        <text x={cx} y={y1} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
          CH₂OH
        </text>

        {/* C2: ketonic C=O */}
        <rect x={cx - 38} y={y2 - 15} width={98} height={30} rx={8} fill={CARB_COLORS.accentSoft} stroke={CARB_COLORS.accent} strokeWidth={1.5} />
        <text x={cx} y={y2} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.accent}>
          C
        </text>
        <line x1={cx + 10} y1={y2 - 3} x2={cx + 32} y2={y2 - 3} stroke={CARB_COLORS.accent} strokeWidth={2} />
        <line x1={cx + 10} y1={y2 + 3} x2={cx + 32} y2={y2 + 3} stroke={CARB_COLORS.accent} strokeWidth={2} />
        <text x={cx + 44} y={y2} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.atomO}>
          O
        </text>

        {/* C3: HO left, H right */}
        <text x={cx - arm - 6} y={y3} textAnchor="end" dominantBaseline="central" fontSize={fontSize} fontWeight={600} fontFamily={CARB_FONT} fill={CARB_COLORS.atomO}>
          HO
        </text>
        <text x={cx + arm + 6} y={y3} textAnchor="start" dominantBaseline="central" fontSize={fontSize} fontFamily={CARB_FONT} fill={CARB_COLORS.muted}>
          H
        </text>

        {/* C4: H left, OH right */}
        <text x={cx - arm - 6} y={y4} textAnchor="end" dominantBaseline="central" fontSize={fontSize} fontFamily={CARB_FONT} fill={CARB_COLORS.muted}>
          H
        </text>
        <text x={cx + arm + 6} y={y4} textAnchor="start" dominantBaseline="central" fontSize={fontSize} fontWeight={600} fontFamily={CARB_FONT} fill={CARB_COLORS.atomO}>
          OH
        </text>

        {/* C5: H left, OH right (D-series marker) */}
        <text x={cx - arm - 6} y={y5} textAnchor="end" dominantBaseline="central" fontSize={fontSize} fontFamily={CARB_FONT} fill={CARB_COLORS.muted}>
          H
        </text>
        <rect x={cx + arm + 1} y={y5 - 14} width={40} height={28} rx={8} fill={CARB_COLORS.successSoft} stroke={CARB_COLORS.success} strokeWidth={1.5} />
        <text x={cx + arm + 21} y={y5} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.success}>
          OH
        </text>

        {/* C6 */}
        <text x={cx} y={y6} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
          CH₂OH
        </text>

        {showCarbonNumbers && (
          <g>
            {[
              { n: '1', y: y1 },
              { n: '2', y: y2 },
              { n: '3', y: y3 },
              { n: '4', y: y4 },
              { n: '5', y: y5 },
              { n: '6', y: y6 },
            ].map((row) => (
              <text
                key={row.n}
                x={cx - 86}
                y={row.y}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={fontSize}
                fontWeight={700}
                fontFamily={CARB_FONT}
                fill={row.n === '2' ? CARB_COLORS.accent : row.n === '5' ? CARB_COLORS.success : CARB_COLORS.locant}
              >
                C{row.n}
              </text>
            ))}
          </g>
        )}

        {showAttackArrow && (
          <g>
            <path
              d={`M ${cx + arm + 44} ${y5 - 2} C ${cx + 124} ${y4 + 14}, ${cx + 122} ${y2 + 22}, ${cx + 62} ${y2 + 4}`}
              fill="none"
              stroke={CARB_COLORS.eArrow}
              strokeWidth={2.5}
              strokeLinecap="round"
            />
            <polygon
              points={`${cx + 55},${y2 + 2} ${cx + 68},${y2 - 3} ${cx + 65},${y2 + 10}`}
              fill={CARB_COLORS.eArrow}
            />
          </g>
        )}
      </g>
    )
  }

  // Cyclic Fischer (alpha or beta): C2 cross at y2, C5 connected via right-side -O- bridge
  const isAlpha = mode === 'alpha-cyclic'
  const bridgeX = cx + 98
  const bridgeStartY = y2 + 18

  return (
    <g>
      {/* Backbone C2 -> C6 */}
      <line x1={cx} y1={y2 + 12} x2={cx} y2={y6 - 14} stroke={backboneStroke} strokeWidth={2.2} />

      {/* C2 crossbars (broken cleanly around the C badge) */}
      <line x1={cx - 24} y1={y2} x2={cx - 12} y2={y2} stroke={CARB_COLORS.accent} strokeWidth={2.2} />
      <line x1={cx + 12} y1={y2} x2={cx + 24} y2={y2} stroke={CARB_COLORS.accent} strokeWidth={2.2} />
      <circle cx={cx} cy={y2} r={12} fill={CARB_COLORS.surface} />
      <circle cx={cx} cy={y2} r={12} fill={CARB_COLORS.accentSoft} stroke={CARB_COLORS.accent} strokeWidth={1.6} />
      <text x={cx} y={y2} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.accent}>
        C
      </text>

      {isAlpha ? (
        <>
          <text x={cx - 30} y={y2} textAnchor="end" dominantBaseline="central" fontSize={fontSize} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
            HOH₂C
          </text>
          <text x={cx + 30} y={y2} textAnchor="start" dominantBaseline="central" fontSize={fontSize} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.accent}>
            OH
          </text>
        </>
      ) : (
        <>
          <text x={cx - 30} y={y2} textAnchor="end" dominantBaseline="central" fontSize={fontSize} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.success}>
            HO
          </text>
          <text x={cx + 30} y={y2} textAnchor="start" dominantBaseline="central" fontSize={fontSize} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
            CH₂OH
          </text>
        </>
      )}

      {/* C3 & C4 crossbars */}
      {[y3, y4].map((y) => (
        <line key={y} x1={cx - arm} y1={y} x2={cx + arm} y2={y} stroke={backboneStroke} strokeWidth={2.2} />
      ))}
      <text x={cx - arm - 6} y={y3} textAnchor="end" dominantBaseline="central" fontSize={fontSize} fontWeight={600} fontFamily={CARB_FONT} fill={CARB_COLORS.atomO}>
        HO
      </text>
      <text x={cx + arm + 6} y={y3} textAnchor="start" dominantBaseline="central" fontSize={fontSize} fontFamily={CARB_FONT} fill={CARB_COLORS.muted}>
        H
      </text>
      <text x={cx - arm - 6} y={y4} textAnchor="end" dominantBaseline="central" fontSize={fontSize} fontFamily={CARB_FONT} fill={CARB_COLORS.muted}>
        H
      </text>
      <text x={cx + arm + 6} y={y4} textAnchor="start" dominantBaseline="central" fontSize={fontSize} fontWeight={600} fontFamily={CARB_FONT} fill={CARB_COLORS.atomO}>
        OH
      </text>

      {/* C5 left H and right ring oxygen bridge */}
      <line x1={cx - arm} y1={y5} x2={cx} y2={y5} stroke={backboneStroke} strokeWidth={2.2} />
      <text x={cx - arm - 6} y={y5} textAnchor="end" dominantBaseline="central" fontSize={fontSize} fontFamily={CARB_FONT} fill={CARB_COLORS.muted}>
        H
      </text>

      {/* Hemiketal oxygen bridge connecting C2 to C5 on right without overlapping text */}
      <path
        d={`M ${cx + 7} ${y2 + 10} L ${cx + 22} ${bridgeStartY} L ${bridgeX} ${bridgeStartY} L ${bridgeX} ${y5} L ${cx} ${y5}`}
        fill="none"
        stroke={CARB_COLORS.atomO}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      <circle cx={bridgeX} cy={(bridgeStartY + y5) / 2 + 8} r={12} fill={CARB_COLORS.surface} />
      <text x={bridgeX} y={(bridgeStartY + y5) / 2 + 8} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.atomO}>
        O
      </text>

      {/* C6 */}
      <text x={cx} y={y6} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
        CH₂OH
      </text>

      {showCarbonNumbers && (
        <g>
          {[
            { n: '2', y: y2 },
            { n: '3', y: y3 },
            { n: '4', y: y4 },
            { n: '5', y: y5 },
            { n: '6', y: y6 },
          ].map((row) => (
            <text
              key={row.n}
              x={cx - 106}
              y={row.y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={fontSize}
              fontWeight={700}
              fontFamily={CARB_FONT}
              fill={row.n === '2' ? CARB_COLORS.accent : CARB_COLORS.locant}
            >
              C{row.n}
            </text>
          ))}
        </g>
      )}
    </g>
  )
}

