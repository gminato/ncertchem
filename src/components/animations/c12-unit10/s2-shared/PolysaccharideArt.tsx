'use client'

import React from 'react'
import { SMath } from '@/lib/stable-math'
import {
  CARB_COLORS,
  CARB_FONT,
  HaworthPyranose,
  getPyranoseAnchors,
} from './CarbohydrateArt'

export type PolysaccharideVisualKind =
  | 'amylose'
  | 'amylopectin'
  | 'glycogen'
  | 'cellulose'
  | 'synthetic-beta-branched'

/**
 * Zoomed Haworth repeating-unit diagram for Polysaccharides:
 * - Amylose: 3 alpha-D-glucose rings via C1-O-C4
 * - Amylopectin / Glycogen / synthetic-beta-branched: 3 main-chain rings + 2-ring C1-O-C6 branch
 * - Cellulose: 3 beta-D-glucose rings stepped diagonally via C1(up)-O-C4(down)
 */
export function PolysaccharideHaworthView({
  kind,
  offsetY = 0,
  fontSize = 15.5,
}: {
  kind: PolysaccharideVisualKind
  offsetY?: number
  fontSize?: number
}) {
  if (kind === 'amylose') {
    const s = 0.66
    const cy = 152 + offsetY
    const r1 = getPyranoseAnchors(136, cy, s)
    const r2 = getPyranoseAnchors(300, cy, s)
    const r3 = getPyranoseAnchors(464, cy, s)
    const bridgeY = cy + 36
    const mid12 = (r1.c1.x + r2.c4.x) / 2
    const mid23 = (r2.c1.x + r3.c4.x) / 2

    return (
      <g>
        <HaworthPyranose cx={136} cy={cy} scale={s} variant="alpha-glucose" detail="chain" c1Connected c4Connected fontSize={fontSize} />
        <HaworthPyranose cx={300} cy={cy} scale={s} variant="alpha-glucose" detail="chain" c1Connected c4Connected fontSize={fontSize} />
        <HaworthPyranose cx={464} cy={cy} scale={s} variant="alpha-glucose" detail="chain" c1Connected c4Connected fontSize={fontSize} />

        {/* Left & right polymer continuations */}
        <path d={`M 54 ${bridgeY} L ${r1.c4.x} ${bridgeY} L ${r1.c4.x} ${r1.c4.y}`} fill="none" stroke={CARB_COLORS.atomO} strokeWidth={2.2} strokeLinejoin="round" />
        <text x={44} y={bridgeY} textAnchor="end" dominantBaseline="central" fontSize={fontSize} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.muted}>
          −O−
        </text>
        <path d={`M ${r3.c1.x} ${r3.c1.y} L ${r3.c1.x} ${bridgeY} L 542 ${bridgeY}`} fill="none" stroke={CARB_COLORS.atomO} strokeWidth={2.2} strokeLinejoin="round" />
        <text x={548} y={bridgeY} textAnchor="start" dominantBaseline="central" fontSize={fontSize} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.muted}>
          −O−
        </text>

        {/* Bridges 1->2 and 2->3 */}
        {[
          { left: r1.c1, right: r2.c4, mid: mid12 },
          { left: r2.c1, right: r3.c4, mid: mid23 },
        ].map((b, i) => (
          <g key={i}>
            <path d={`M ${b.left.x} ${b.left.y} L ${b.left.x} ${bridgeY} L ${b.mid - 14} ${bridgeY}`} fill="none" stroke={CARB_COLORS.atomO} strokeWidth={2.3} strokeLinejoin="round" />
            <path d={`M ${b.mid + 14} ${bridgeY} L ${b.right.x} ${bridgeY} L ${b.right.x} ${b.right.y}`} fill="none" stroke={CARB_COLORS.atomO} strokeWidth={2.3} strokeLinejoin="round" />
            <circle cx={b.mid} cy={bridgeY} r={12} fill={CARB_COLORS.surface} stroke={CARB_COLORS.atomO} strokeWidth={1.6} />
            <text x={b.mid} y={bridgeY} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.atomO}>
              O
            </text>
            <text x={b.mid} y={bridgeY + 26} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.accent}>
              α-1,4
            </text>
          </g>
        ))}
      </g>
    )
  }

  if (kind === 'cellulose') {
    const s = 0.6
    const c1y = 198 + offsetY
    const c2y = 154 + offsetY
    const c3y = 110 + offsetY
    const r1 = getPyranoseAnchors(136, c1y, s)
    const r2 = getPyranoseAnchors(300, c2y, s)
    const r3 = getPyranoseAnchors(464, c3y, s)
    const mid12 = (r1.c1.x + r2.c4.x) / 2
    const mid23 = (r2.c1.x + r3.c4.x) / 2
    const mid12Y = (r1.c1.y + r2.c4.y) / 2
    const mid23Y = (r2.c1.y + r3.c4.y) / 2

    return (
      <g>
        <HaworthPyranose cx={136} cy={c1y} scale={s} variant="beta-glucose" detail="chain" c1Connected c4Connected fontSize={fontSize} />
        <HaworthPyranose cx={300} cy={c2y} scale={s} variant="beta-glucose" detail="chain" c1Connected c4Connected fontSize={fontSize} />
        <HaworthPyranose cx={464} cy={c3y} scale={s} variant="beta-glucose" detail="chain" c1Connected c4Connected fontSize={fontSize} />

        {/* Left & right polymer continuations */}
        <path d={`M 60 ${r1.c4.y + 20} L ${r1.c4.x} ${r1.c4.y + 20} L ${r1.c4.x} ${r1.c4.y}`} fill="none" stroke={CARB_COLORS.polymer} strokeWidth={2.2} strokeLinejoin="round" />
        <text x={54} y={r1.c4.y + 20} textAnchor="end" dominantBaseline="central" fontSize={fontSize} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.muted}>
          −O−
        </text>
        <path d={`M ${r3.c1.x} ${r3.c1.y} L ${r3.c1.x} ${r3.c1.y - 20} L 542 ${r3.c1.y - 20}`} fill="none" stroke={CARB_COLORS.polymer} strokeWidth={2.2} strokeLinejoin="round" />
        <text x={546} y={r3.c1.y - 20} textAnchor="start" dominantBaseline="central" fontSize={fontSize} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.muted}>
          −O−
        </text>

        {/* Stepped beta-1,4 bridges */}
        {[
          { left: r1.c1, right: r2.c4, mx: mid12, my: mid12Y },
          { left: r2.c1, right: r3.c4, mx: mid23, my: mid23Y },
        ].map((b, i) => (
          <g key={i}>
            <path d={`M ${b.left.x} ${b.left.y} L ${b.left.x} ${b.left.y - 24} L ${b.mx - 12} ${b.my - 5}`} fill="none" stroke={CARB_COLORS.polymer} strokeWidth={2.4} strokeLinejoin="round" />
            <path d={`M ${b.mx + 12} ${b.my + 5} L ${b.right.x} ${b.right.y + 24} L ${b.right.x} ${b.right.y}`} fill="none" stroke={CARB_COLORS.polymer} strokeWidth={2.4} strokeLinejoin="round" />
            <circle cx={b.mx} cy={b.my} r={12} fill={CARB_COLORS.surface} stroke={CARB_COLORS.polymer} strokeWidth={1.6} />
            <text x={b.mx} y={b.my} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.polymer}>
              O
            </text>
            <text x={b.mx} y={b.my + 30} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.polymer}>
              β-1,4
            </text>
          </g>
        ))}
      </g>
    )
  }

  // Branched (Amylopectin, Glycogen, or synthetic-beta-branched)
  const isBeta = kind === 'synthetic-beta-branched'
  const ringVariant = isBeta ? 'beta-glucose' : 'alpha-glucose'
  const s = 0.54
  const lowY = 210 + offsetY
  const upY = 102 + offsetY

  const low1 = getPyranoseAnchors(140, lowY, s)
  const low2 = getPyranoseAnchors(306, lowY, s)
  const low3 = getPyranoseAnchors(470, lowY, s)
  const up1 = getPyranoseAnchors(122, upY, s)
  const up2 = getPyranoseAnchors(244, upY, s)

  const lowBridgeY = lowY + 24
  const upBridgeY = upY + 24
  const lowMid12 = (low1.c1.x + low2.c4.x) / 2
  const lowMid23 = (low2.c1.x + low3.c4.x) / 2
  const upMid = (up1.c1.x + up2.c4.x) / 2
  const branchX = low2.c5.x
  const branchTopY = up2.c1.y + 14
  const branchOxygenY = 140 + offsetY

  return (
    <g>
      {/* Main chain */}
      <HaworthPyranose cx={140} cy={lowY} scale={s} variant={ringVariant} detail="chain" c1Connected c4Connected fontSize={fontSize} />
      <HaworthPyranose cx={306} cy={lowY} scale={s} variant={ringVariant} detail="chain" c1Connected c4Connected c6Branched fontSize={fontSize} />
      <HaworthPyranose cx={470} cy={lowY} scale={s} variant={ringVariant} detail="chain" c1Connected c4Connected fontSize={fontSize} />

      {/* Upper branch chain */}
      <HaworthPyranose cx={122} cy={upY} scale={s} variant={ringVariant} detail="chain" c1Connected c4Connected fontSize={fontSize} />
      <HaworthPyranose cx={244} cy={upY} scale={s} variant={ringVariant} detail="chain" c1Connected c4Connected fontSize={fontSize} />

      {/* Main chain continuation ends */}
      <path d={`M 62 ${lowBridgeY} L ${low1.c4.x} ${lowBridgeY} L ${low1.c4.x} ${low1.c4.y}`} fill="none" stroke={CARB_COLORS.atomO} strokeWidth={2} strokeLinejoin="round" />
      <text x={54} y={lowBridgeY} textAnchor="end" dominantBaseline="central" fontSize={fontSize} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.muted}>
        −O−
      </text>
      <path d={`M ${low3.c1.x} ${low3.c1.y} L ${low3.c1.x} ${lowBridgeY} L 538 ${lowBridgeY}`} fill="none" stroke={CARB_COLORS.atomO} strokeWidth={2} strokeLinejoin="round" />
      <text x={544} y={lowBridgeY} textAnchor="start" dominantBaseline="central" fontSize={fontSize} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.muted}>
        −O−
      </text>

      {/* Main chain C1-O-C4 links */}
      {[
        { left: low1.c1, right: low2.c4, mid: lowMid12 },
        { left: low2.c1, right: low3.c4, mid: lowMid23 },
      ].map((b, i) => (
        <g key={i}>
          <path d={`M ${b.left.x} ${b.left.y} L ${b.left.x} ${lowBridgeY} L ${b.mid - 12} ${lowBridgeY}`} fill="none" stroke={CARB_COLORS.atomO} strokeWidth={2.2} strokeLinejoin="round" />
          <path d={`M ${b.mid + 12} ${lowBridgeY} L ${b.right.x} ${lowBridgeY} L ${b.right.x} ${b.right.y}`} fill="none" stroke={CARB_COLORS.atomO} strokeWidth={2.2} strokeLinejoin="round" />
          <circle cx={b.mid} cy={lowBridgeY} r={11} fill={CARB_COLORS.surface} stroke={CARB_COLORS.atomO} strokeWidth={1.5} />
          <text x={b.mid} y={lowBridgeY} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.atomO}>
            O
          </text>
        </g>
      ))}

      {/* Upper branch C1-O-C4 link */}
      <path d={`M 54 ${upBridgeY} L ${up1.c4.x} ${upBridgeY} L ${up1.c4.x} ${up1.c4.y}`} fill="none" stroke={CARB_COLORS.atomO} strokeWidth={2} strokeLinejoin="round" />
      <text x={48} y={upBridgeY} textAnchor="end" dominantBaseline="central" fontSize={fontSize} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.muted}>
        −O−
      </text>
      <path d={`M ${up1.c1.x} ${up1.c1.y} L ${up1.c1.x} ${upBridgeY} L ${upMid - 12} ${upBridgeY}`} fill="none" stroke={CARB_COLORS.atomO} strokeWidth={2.2} strokeLinejoin="round" />
      <path d={`M ${upMid + 12} ${upBridgeY} L ${up2.c4.x} ${upBridgeY} L ${up2.c4.x} ${up2.c4.y}`} fill="none" stroke={CARB_COLORS.atomO} strokeWidth={2.2} strokeLinejoin="round" />
      <circle cx={upMid} cy={upBridgeY} r={11} fill={CARB_COLORS.surface} stroke={CARB_COLORS.atomO} strokeWidth={1.5} />
      <text x={upMid} y={upBridgeY} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.atomO}>
        O
      </text>

      {/* C1-O-C6 Branch junction */}
      <path
        d={`M ${up2.c1.x} ${up2.c1.y} L ${up2.c1.x} ${branchTopY} L ${branchX} ${branchTopY} L ${branchX} ${branchOxygenY - 11}`}
        fill="none"
        stroke={CARB_COLORS.ox}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <line x1={branchX} y1={branchOxygenY + 11} x2={branchX} y2={low2.c5.y - 32} stroke={CARB_COLORS.ox} strokeWidth={2.5} />
      <circle cx={branchX} cy={branchOxygenY} r={11} fill={CARB_COLORS.highlight} stroke={CARB_COLORS.ox} strokeWidth={1.7} />
      <text x={branchX} y={branchOxygenY} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.ox}>
        O
      </text>
      <text x={branchX + 18} y={branchOxygenY} textAnchor="start" dominantBaseline="central" fontSize={fontSize} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.ox}>
        {isBeta ? 'β-1,6 branch at C-6' : 'α-1,6 branch at C-6'}
      </text>
    </g>
  )
}

/**
 * Macromolecular architecture view inside a compact panel (x0, y0, w, h):
 * - amylose: smooth unbranched helical coil
 * - amylopectin: moderately branched tree
 * - glycogen: densely multi-branched tree with enzymatic cleavage tips
 * - cellulose: parallel straight rigid fibres with cross-link ticks
 */
export function PolysaccharideMacroVisual({
  kind,
  x,
  y,
  w,
  h,
  fontSize = 15.5,
}: {
  kind: PolysaccharideVisualKind
  x: number
  y: number
  w: number
  h: number
  fontSize?: number
}) {
  const cy = y + h / 2

  if (kind === 'amylose') {
    // Smooth helical coil made of looping ellipses/waves + glucose beads
    const coilCy = cy - 8
    const amp = 18
    const loops = 6
    const startX = x + 22
    const span = w - 44
    const pts: string[] = []
    for (let i = 0; i <= 60; i++) {
      const t = i / 60
      const px = startX + t * span
      const py = coilCy + SMath.sin(t * loops * Math.PI * 2) * amp
      pts.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`)
    }
    return (
      <g>
        <path d={pts.join(' ')} fill="none" stroke={CARB_COLORS.accent} strokeWidth={3.2} strokeLinecap="round" />
        {[0.1, 0.28, 0.46, 0.64, 0.82, 0.96].map((t, i) => (
          <circle
            key={i}
            cx={startX + t * span}
            cy={coilCy + SMath.sin(t * loops * Math.PI * 2) * amp}
            r={5}
            fill={CARB_COLORS.surface}
            stroke={CARB_COLORS.accent}
            strokeWidth={2}
          />
        ))}
        <text x={x + w / 2} y={y + h - 14} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight={600} fontFamily={CARB_FONT} fill={CARB_COLORS.accent}>
          Unbranched helix (200–1000 units)
        </text>
      </g>
    )
  }

  if (kind === 'cellulose') {
    const rows = [cy - 32, cy - 11, cy + 10]
    return (
      <g>
        {rows.map((ry, idx) => (
          <g key={idx}>
            <line x1={x + 24} y1={ry} x2={x + w - 24} y2={ry} stroke={CARB_COLORS.polymer} strokeWidth={4} strokeLinecap="round" />
            {[0.16, 0.38, 0.62, 0.84].map((t, j) => (
              <rect
                key={j}
                x={x + 24 + t * (w - 48) - 8}
                y={ry - 6}
                width={16}
                height={12}
                rx={3}
                fill={CARB_COLORS.surface}
                stroke={CARB_COLORS.polymer}
                strokeWidth={1.8}
              />
            ))}
          </g>
        ))}
        {/* Subtle parallel packing cross-ticks */}
        {[0.27, 0.5, 0.73].map((t, i) => (
          <g key={i}>
            <line
              x1={x + 24 + t * (w - 48)}
              y1={rows[0] + 6}
              x2={x + 24 + t * (w - 48)}
              y2={rows[1] - 6}
              stroke={CARB_COLORS.muted}
              strokeWidth={1.5}
              strokeDasharray="3 3"
            />
            <line
              x1={x + 24 + t * (w - 48)}
              y1={rows[1] + 6}
              x2={x + 24 + t * (w - 48)}
              y2={rows[2] - 6}
              stroke={CARB_COLORS.muted}
              strokeWidth={1.5}
              strokeDasharray="3 3"
            />
          </g>
        ))}
        <text x={x + w / 2} y={y + h - 14} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight={600} fontFamily={CARB_FONT} fill={CARB_COLORS.polymer}>
          Parallel packed straight β-chains
        </text>
      </g>
    )
  }

  if (kind === 'amylopectin' || kind === 'synthetic-beta-branched') {
    const color = kind === 'synthetic-beta-branched' ? CARB_COLORS.caution : CARB_COLORS.ox
    const base = cy + 8
    return (
      <g>
        <path d={`M ${x + 24} ${base} Q ${x + w / 2} ${base - 12} ${x + w - 24} ${base}`} fill="none" stroke={color} strokeWidth={3.4} strokeLinecap="round" />
        {/* 3 moderate branches */}
        <path d={`M ${x + w * 0.28} ${base - 5} L ${x + w * 0.38} ${base - 30} L ${x + w * 0.56} ${base - 30}`} fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round" />
        <path d={`M ${x + w * 0.62} ${base - 6} L ${x + w * 0.72} ${base - 34} L ${x + w * 0.88} ${base - 34}`} fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round" />
        <path d={`M ${x + w * 0.44} ${base - 30} L ${x + w * 0.5} ${base - 48}`} fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
        <circle cx={x + w * 0.28} cy={base - 5} r={4.5} fill={CARB_COLORS.highlight} stroke={color} strokeWidth={1.8} />
        <circle cx={x + w * 0.62} cy={base - 6} r={4.5} fill={CARB_COLORS.highlight} stroke={color} strokeWidth={1.8} />
        <text x={x + w / 2} y={y + h - 14} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight={600} fontFamily={CARB_FONT} fill={color}>
          {kind === 'synthetic-beta-branched' ? 'Hypothetical branched β-chain' : 'Moderately branched tree'}
        </text>
      </g>
    )
  }

  // Glycogen: dense multi-branched tree with rapid release terminal tips
  const base = cy + 12
  const branches = [
    `M ${x + 22} ${base} L ${x + w - 22} ${base}`,
    `M ${x + w * 0.2} ${base} L ${x + w * 0.28} ${base - 24} L ${x + w * 0.45} ${base - 24}`,
    `M ${x + w * 0.28} ${base - 24} L ${x + w * 0.22} ${base - 44}`,
    `M ${x + w * 0.38} ${base - 24} L ${x + w * 0.44} ${base - 46}`,
    `M ${x + w * 0.48} ${base} L ${x + w * 0.54} ${base - 26} L ${x + w * 0.7} ${base - 26}`,
    `M ${x + w * 0.54} ${base - 26} L ${x + w * 0.52} ${base - 48}`,
    `M ${x + w * 0.64} ${base - 26} L ${x + w * 0.72} ${base - 46}`,
    `M ${x + w * 0.74} ${base} L ${x + w * 0.82} ${base - 24} L ${x + w * 0.92} ${base - 24}`,
    `M ${x + w * 0.82} ${base - 24} L ${x + w * 0.86} ${base - 44}`,
  ]
  const tips = [
    [x + w * 0.22, base - 44],
    [x + w * 0.44, base - 46],
    [x + w * 0.52, base - 48],
    [x + w * 0.72, base - 46],
    [x + w * 0.86, base - 44],
    [x + w - 22, base],
  ]
  return (
    <g>
      {branches.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={CARB_COLORS.rev} strokeWidth={i === 0 ? 3.4 : 2.3} strokeLinecap="round" />
      ))}
      {tips.map(([tx, ty], i) => (
        <circle key={i} cx={tx} cy={ty} r={4.2} fill={CARB_COLORS.success} />
      ))}
      <text x={x + w / 2} y={y + h - 14} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight={600} fontFamily={CARB_FONT} fill={CARB_COLORS.rev}>
        Highly branched (many ends)
      </text>
    </g>
  )
}
