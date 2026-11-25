'use client'

import type { ReactNode } from 'react'
import { SMath } from '@/lib/stable-math'

/**
 * Shared scientific SVG motifs for Class 12 Unit 10 Section 10.6 (Hormones).
 * All colours use `tokens.css` variables (light & dark theme safe) and all labels
 * stay >= 15.5 viewBox units so rendered text passes both 13px (Scrolly) and 14px (Sim) audits.
 */

export function HormoneBadgeText({
  x,
  y,
  label,
  tone = 'fg',
  size = 15.5,
  weight = 600,
  anchor = 'middle',
}: {
  x: number
  y: number
  label: string
  tone?: 'fg' | 'muted' | 'accent' | 'success' | 'caution' | 'o' | 'n' | 'i' | 'proton'
  size?: number
  weight?: number
  anchor?: 'start' | 'middle' | 'end'
}) {
  const fillMap = {
    fg: 'var(--fg)',
    muted: 'var(--fg-muted)',
    accent: 'var(--accent)',
    success: 'var(--success)',
    caution: 'var(--caution)',
    o: 'var(--atom-o)',
    n: 'var(--atom-n)',
    i: 'var(--el-I)',
    proton: 'var(--proton)',
  } as const

  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      dominantBaseline="central"
      fontSize={size}
      fontWeight={weight}
      fontFamily="var(--font-sans)"
      fill={fillMap[tone]}
    >
      {label}
    </text>
  )
}

/**
 * Ductless Endocrine Gland -> Bloodstream Capillary -> Target Cell ("Site of Action").
 */
export function EndocrineCapillaryFlow({
  x = 16,
  y = 44,
  width = 568,
  height = 158,
  glandLabel = 'Endocrine Gland',
  glandSub = 'Ductless cells',
  targetLabel = 'Target Cell',
  targetSub = 'Site of Action',
  messengerTone = 'var(--accent)',
  highlightPathway = true,
  reducedMotion = false,
}: {
  x?: number
  y?: number
  width?: number
  height?: number
  glandLabel?: string
  glandSub?: string
  targetLabel?: string
  targetSub?: string
  messengerTone?: string
  highlightPathway?: boolean
  reducedMotion?: boolean
}) {
  const midY = y + 66
  const glandCx = x + 66
  const targetCx = x + width - 66
  const streamLeft = x + 132
  const streamRight = x + width - 134

  const rbcOffsets = [0.18, 0.5, 0.82]
  const dotOffsets = [0.08, 0.28, 0.48, 0.68, 0.88]

  return (
    <g>
      {/* Container frame */}
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={14}
        fill="var(--surface-raised)"
        stroke={highlightPathway ? messengerTone : 'var(--border)'}
        strokeWidth={highlightPathway ? 1.5 : 1.2}
      />

      {/* Left: Ductless endocrine gland cell acinus (5 organic cells, NO duct) */}
      <g>
        {[
          { dx: -22, dy: -16 },
          { dx: 12, dy: -18 },
          { dx: -24, dy: 12 },
          { dx: 10, dy: 14 },
          { dx: -6, dy: -2 },
        ].map((c, idx) => (
          <g key={`ec-${idx}`}>
            <circle
              cx={glandCx + c.dx}
              cy={midY - 6 + c.dy}
              r={16.5}
              fill="var(--surface)"
              stroke={messengerTone}
              strokeWidth={1.4}
            />
            <circle cx={glandCx + c.dx - 2} cy={midY - 7 + c.dy} r={4.2} fill={messengerTone} opacity={0.35} />
          </g>
        ))}
        {/* Secreted granules exiting directly into bloodstream */}
        <circle cx={glandCx + 34} cy={midY - 12} r={4.2} fill={messengerTone} />
        <circle cx={glandCx + 42} cy={midY - 2} r={4.2} fill={messengerTone} />
        <circle cx={glandCx + 36} cy={midY + 8} r={3.8} fill={messengerTone} />

        <HormoneBadgeText x={glandCx} y={y + height - 38} label={glandLabel} tone="fg" size={15.5} weight={700} />
        <HormoneBadgeText x={glandCx} y={y + height - 15} label={glandSub} tone="muted" size={15.5} weight={500} />
      </g>

      {/* Center: Bloodstream capillary tube */}
      <g>
        <path
          d={`M ${streamLeft} ${midY - 24} Q ${(streamLeft + streamRight) / 2} ${midY - 32} ${streamRight} ${midY - 24} L ${streamRight} ${midY + 14} Q ${(streamLeft + streamRight) / 2} ${midY + 22} ${streamLeft} ${midY + 14} Z`}
          fill="var(--nucleus-glow)"
          stroke="var(--proton)"
          strokeWidth={1.6}
        />
        <HormoneBadgeText
          x={(streamLeft + streamRight) / 2}
          y={y + 18}
          label="Bloodstream (direct secretion)"
          tone="proton"
          size={15.5}
          weight={700}
        />

        {/* Biconcave red blood cells */}
        {rbcOffsets.map((frac, idx) => {
          const rx = streamLeft + 26 + frac * (streamRight - streamLeft - 52)
          const ry = midY - 5 + (idx % 2 === 0 ? -4 : 5)
          return (
            <ellipse
              key={`rbc-${idx}`}
              cx={rx}
              cy={ry}
              rx={11}
              ry={6.5}
              fill="var(--proton)"
              opacity={0.32}
              stroke="var(--proton)"
              strokeWidth={1}
            />
          )
        })}

        {/* Messenger particles flowing through capillary */}
        {dotOffsets.map((frac, idx) => {
          const px = streamLeft + 18 + frac * (streamRight - streamLeft - 36)
          const py = midY - 6 + (idx % 2 === 0 ? 5 : -6)
          return (
            <g key={`m-${idx}`}>
              <circle cx={px} cy={py} r={5.2} fill={messengerTone}>
                {!reducedMotion ? (
                  <animate
                    attributeName="cx"
                    values={`${px - 10};${px + 12};${px - 10}`}
                    dur={`${2.6 + idx * 0.25}s`}
                    repeatCount="indefinite"
                  />
                ) : null}
              </circle>
              <circle cx={px} cy={py} r={8.5} fill={messengerTone} opacity={0.18} />
            </g>
          )
        })}

        {/* Direction chevron */}
        <line
          x1={streamLeft + 34}
          y1={midY + 34}
          x2={streamRight - 42}
          y2={midY + 34}
          stroke="var(--fg-muted)"
          strokeWidth={1.8}
          strokeLinecap="round"
        />
        <polygon
          points={`${streamRight - 30},${midY + 34} ${streamRight - 44},${midY + 29} ${streamRight - 44},${midY + 39}`}
          fill="var(--fg-muted)"
        />
      </g>

      {/* Right: Target cell with receptor pockets */}
      <g>
        <rect
          x={targetCx - 44}
          y={midY - 34}
          width={88}
          height={62}
          rx={22}
          fill="var(--surface)"
          stroke="var(--success)"
          strokeWidth={1.6}
        />
        {/* Receptor pockets on left membrane face */}
        <path
          d={`M ${targetCx - 46} ${midY - 17} C ${targetCx - 34} ${midY - 17} ${targetCx - 34} ${midY - 5} ${targetCx - 46} ${midY - 5}`}
          fill="none"
          stroke={messengerTone}
          strokeWidth={2.4}
          strokeLinecap="round"
        />
        <path
          d={`M ${targetCx - 46} ${midY + 6} C ${targetCx - 34} ${midY + 6} ${targetCx - 34} ${midY + 18} ${targetCx - 46} ${midY + 18}`}
          fill="none"
          stroke={messengerTone}
          strokeWidth={2.4}
          strokeLinecap="round"
        />
        <circle cx={targetCx - 41} cy={midY - 11} r={5} fill={messengerTone} />
        <circle cx={targetCx - 41} cy={midY + 12} r={5} fill={messengerTone} />
        <circle cx={targetCx + 10} cy={midY - 3} r={12} fill="var(--success-soft)" stroke="var(--success)" strokeWidth={1.2} />
        <HormoneBadgeText x={targetCx + 10} y={midY - 3} label="R" tone="success" size={15.5} weight={700} />

        <HormoneBadgeText x={targetCx} y={y + height - 38} label={targetLabel} tone="fg" size={15.5} weight={700} />
        <HormoneBadgeText x={targetCx} y={y + height - 15} label={targetSub} tone="success" size={15.5} weight={600} />
      </g>
    </g>
  )
}

/**
 * Fused four-ring steroid core (rings A, B, C, D + angular methyls) centered at (cx, cy).
 */
export function SteroidRingSkeleton({
  cx,
  cy,
  bondLen = 24,
  stroke = 'var(--accent)',
  showRingLetters = true,
}: {
  cx: number
  cy: number
  bondLen?: number
  stroke?: string
  showRingLetters?: boolean
}) {
  const s = bondLen
  const sq3 = Math.sqrt(3)
  const sq3_2 = sq3 / 2

  // Offset so fused core sits visually centered around (cx, cy)
  const ox = cx - 2.08 * s
  const oy = cy + 0.85 * s

  const p = (dx: number, dy: number): [number, number] => [ox + dx * s, oy + dy * s]

  const aPts = [
    p(0, -1),
    p(sq3_2, -0.5),
    p(sq3_2, 0.5),
    p(0, 1),
    p(-sq3_2, 0.5),
    p(-sq3_2, -0.5),
  ]
  const bPts = [
    p(sq3_2, -0.5),
    p(sq3, -1),
    p(1.5 * sq3, -0.5),
    p(1.5 * sq3, 0.5),
    p(sq3, 1),
    p(sq3_2, 0.5),
  ]
  const cPts = [
    p(sq3, -2),
    p(1.5 * sq3, -2.5),
    p(2 * sq3, -2),
    p(2 * sq3, -1),
    p(1.5 * sq3, -0.5),
    p(sq3, -1),
  ]
  const xEdge = 2 * sq3
  const dPts = [
    p(xEdge, -2),
    p(xEdge + 0.951, -2.309),
    p(xEdge + 1.539, -1.5),
    p(xEdge + 0.951, -0.691),
    p(xEdge, -1),
  ]

  const toPoints = (pts: [number, number][]) => pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')

  // Angular methyl sticks at C10 (A1) and C13 (C2)
  const m1Start = p(sq3_2, -0.5)
  const m1End = p(sq3_2, -1.28)
  const m2Start = p(2 * sq3, -2)
  const m2End = p(2 * sq3, -2.78)

  return (
    <g>
      <polygon points={toPoints(aPts)} fill="var(--accent-soft)" stroke={stroke} strokeWidth={2.2} strokeLinejoin="round" />
      <polygon points={toPoints(bPts)} fill="var(--accent-soft)" stroke={stroke} strokeWidth={2.2} strokeLinejoin="round" />
      <polygon points={toPoints(cPts)} fill="var(--accent-soft)" stroke={stroke} strokeWidth={2.2} strokeLinejoin="round" />
      <polygon points={toPoints(dPts)} fill="var(--accent-soft)" stroke={stroke} strokeWidth={2.2} strokeLinejoin="round" />

      {/* Angular methyl substituents */}
      <line x1={m1Start[0]} y1={m1Start[1]} x2={m1End[0]} y2={m1End[1]} stroke={stroke} strokeWidth={2.2} strokeLinecap="round" />
      <line x1={m2Start[0]} y1={m2Start[1]} x2={m2End[0]} y2={m2End[1]} stroke={stroke} strokeWidth={2.2} strokeLinecap="round" />

      {showRingLetters ? (
        <>
          <HormoneBadgeText x={ox} y={oy} label="A" tone="accent" size={15.5} weight={700} />
          <HormoneBadgeText x={ox + sq3 * s} y={oy} label="B" tone="accent" size={15.5} weight={700} />
          <HormoneBadgeText x={ox + 1.5 * sq3 * s} y={oy - 1.5 * s} label="C" tone="accent" size={15.5} weight={700} />
          <HormoneBadgeText x={ox + (xEdge + 0.68) * s} y={oy - 1.5 * s} label="D" tone="accent" size={15.5} weight={700} />
        </>
      ) : null}
    </g>
  )
}

/**
 * Folded polypeptide chain ribbon + magnified -CO-NH- peptide linkage showcase.
 */
export function PolypeptideChainDiagram({
  cx,
  cy,
  showMagnifiedPeptideBond = true,
}: {
  cx: number
  cy: number
  showMagnifiedPeptideBond?: boolean
}) {
  // Smooth coiled backbone ribbon + 7 residue beads
  const beads = [
    { x: cx - 76, y: cy - 30 },
    { x: cx - 44, y: cy - 52 },
    { x: cx - 10, y: cy - 32 },
    { x: cx + 22, y: cy - 54 },
    { x: cx + 56, y: cy - 32 },
    { x: cx + 78, y: cy - 8 },
    { x: cx + 44, y: cy + 8 },
  ]

  return (
    <g>
      <path
        d={`M ${cx - 82} ${cy - 28} C ${cx - 56} ${cy - 64} ${cx - 24} ${cy - 44} ${cx - 10} ${cy - 32} C ${cx + 8} ${cy - 64} ${cx + 44} ${cy - 54} ${cx + 56} ${cy - 32} C ${cx + 84} ${cy - 14} ${cx + 72} ${cy + 14} ${cx + 38} ${cy + 8}`}
        fill="none"
        stroke="var(--work)"
        strokeWidth={4.2}
        strokeLinecap="round"
      />
      {/* Disulphide bridge cue */}
      <path
        d={`M ${cx - 44} ${cy - 46} Q ${cx - 2} ${cy - 6} ${cx + 44} ${cy + 4}`}
        fill="none"
        stroke="var(--el-S)"
        strokeWidth={2}
        strokeDasharray="4 4"
      />
      {beads.map((b, i) => (
        <circle
          key={`aa-${i}`}
          cx={b.x}
          cy={b.y}
          r={6.5}
          fill={i % 2 === 0 ? 'var(--work)' : 'var(--accent)'}
          stroke="var(--surface)"
          strokeWidth={1.6}
        />
      ))}

      {showMagnifiedPeptideBond ? (
        <g>
          {/* Highlighted peptide bond box at bottom */}
          <rect
            x={cx - 116}
            y={cy + 24}
            width={232}
            height={78}
            rx={10}
            fill="var(--surface)"
            stroke="var(--work)"
            strokeWidth={1.3}
          />
          {/* Highlight band over -CO-NH- */}
          <rect x={cx - 44} y={cy + 46} width={88} height={32} rx={7} fill="var(--highlight)" />

          {/* Backbone: Cα — C(=O) — NH — Cα */}
          <line x1={cx - 72} y1={cy + 62} x2={cx - 28} y2={cy + 62} stroke="var(--fg)" strokeWidth={2.2} />
          <line x1={cx - 12} y1={cy + 62} x2={cx + 22} y2={cy + 62} stroke="var(--work)" strokeWidth={3} />
          <line x1={cx + 42} y1={cy + 62} x2={cx + 76} y2={cy + 62} stroke="var(--fg)" strokeWidth={2.2} />

          {/* C=O double bond upwards */}
          <line x1={cx - 23} y1={cy + 53} x2={cx - 23} y2={cy + 38} stroke="var(--atom-o)" strokeWidth={2} />
          <line x1={cx - 17} y1={cy + 53} x2={cx - 17} y2={cy + 38} stroke="var(--atom-o)" strokeWidth={2} />

          <HormoneBadgeText x={cx - 84} y={cy + 62} label="Cα" tone="muted" size={15.5} weight={600} />
          <HormoneBadgeText x={cx - 20} y={cy + 62} label="C" tone="fg" size={16} weight={700} />
          <HormoneBadgeText x={cx - 20} y={cy + 31} label="O" tone="o" size={15.5} weight={700} />
          <HormoneBadgeText x={cx + 32} y={cy + 62} label="NH" tone="n" size={16} weight={700} />
          <HormoneBadgeText x={cx + 86} y={cy + 62} label="Cα" tone="muted" size={15.5} weight={600} />
          <HormoneBadgeText x={cx} y={cy + 90} label="Peptide bond (-CO-NH-)" tone="accent" size={15.5} weight={600} />
        </g>
      ) : null}
    </g>
  )
}

/**
 * Compact iodinated tyrosine motif or full Tyrosine -> Thyroxine (4 I atoms) visual.
 */
export function TyrosineThyroxineDiagram({
  cx,
  cy,
  showFullConversion = true,
}: {
  cx: number
  cy: number
  showFullConversion?: boolean
}) {
  const hexPts = (hx: number, hy: number, r: number) =>
    [0, 60, 120, 180, 240, 300]
      .map((deg) => {
        const rad = (deg * Math.PI) / 180
        return `${(hx + r * SMath.cos(rad)).toFixed(1)},${(hy + r * SMath.sin(rad)).toFixed(1)}`
      })
      .join(' ')

  if (!showFullConversion) {
    // Compact unscaled iodinated-tyrosine motif (all labels >= 15.5 viewBox units)
    const rx = cx - 30
    const ry = cy + 4
    const r = 14
    const orthoX = rx - 0.5 * r
    const orthoY = ry - 0.866 * r
    const iodineX = cx - 41
    const iodineY = cy - 26

    return (
      <g>
        <polygon points={hexPts(rx, ry, r)} fill="var(--accent-soft)" stroke="var(--fg)" strokeWidth={2} />
        <circle cx={rx} cy={ry} r={7.5} fill="none" stroke="var(--fg)" strokeWidth={1.4} />
        {/* p-HO */}
        <line x1={rx - r} y1={ry} x2={rx - r - 8} y2={ry} stroke="var(--atom-o)" strokeWidth={2} />
        <HormoneBadgeText x={rx - r - 10} y={ry} label="HO" tone="o" size={15.5} weight={700} anchor="end" />
        {/* Covalently bonded ortho-I substituent */}
        <line x1={orthoX} y1={orthoY} x2={iodineX} y2={iodineY} stroke="var(--el-I)" strokeWidth={1.9} />
        <circle cx={iodineX} cy={iodineY} r={10} fill="var(--surface)" stroke="var(--el-I)" strokeWidth={1.9} />
        <HormoneBadgeText x={iodineX} y={iodineY} label="I" tone="i" size={15.5} weight={700} />
        {/* -CH2-CH(NH2)-COOH */}
        <polyline
          points={`${rx + r},${ry} ${cx - 3},${cy - 8} ${cx + 10},${ry} ${cx + 23},${cy - 8}`}
          fill="none"
          stroke="var(--fg)"
          strokeWidth={2}
          strokeLinejoin="round"
        />
        <line x1={cx + 10} y1={ry} x2={cx + 10} y2={cy + 17} stroke="var(--atom-n)" strokeWidth={2} />
        <HormoneBadgeText x={cx + 10} y={cy + 28} label="NH₂" tone="n" size={15.5} weight={700} />
        <HormoneBadgeText x={cx + 25} y={cy - 8} label="COOH" tone="o" size={15.5} weight={700} anchor="start" />
      </g>
    )
  }

  // Full Tyrosine (left) -> + I⁻ -> Thyroxine with 4 I atoms (right)
  const tyrX = cx - 210
  const tyrY = cy - 8
  const r1 = 16

  const outX = cx + 10
  const outY = cy - 8
  const inX = cx + 74
  const inY = cy - 8
  const r2 = 16

  const iodineCoords = [
    { x: outX - 16, y: outY - 34, ox: outX - 8, oy: outY - 14 },
    { x: outX - 16, y: outY + 34, ox: outX - 8, oy: outY + 14 },
    { x: inX - 12, y: inY - 36, ox: inX - 8, oy: inY - 14 },
    { x: inX - 12, y: inY + 36, ox: inX - 8, oy: inY + 14 },
  ]

  return (
    <g>
      {/* Left: Tyrosine */}
      <polygon points={hexPts(tyrX, tyrY, r1)} fill="var(--surface)" stroke="var(--fg)" strokeWidth={2} />
      <circle cx={tyrX} cy={tyrY} r={8.5} fill="none" stroke="var(--fg)" strokeWidth={1.5} />
      <line x1={tyrX - r1} y1={tyrY} x2={tyrX - r1 - 11} y2={tyrY} stroke="var(--atom-o)" strokeWidth={2} />
      <HormoneBadgeText x={tyrX - r1 - 15} y={tyrY} label="HO" tone="o" size={15.5} weight={700} anchor="end" />
      <polyline
        points={`${tyrX + r1},${tyrY} ${tyrX + r1 + 14},${tyrY - 10} ${tyrX + r1 + 28},${tyrY + 4} ${tyrX + r1 + 42},${tyrY - 8}`}
        fill="none"
        stroke="var(--fg)"
        strokeWidth={2}
      />
      <line x1={tyrX + r1 + 28} y1={tyrY + 4} x2={tyrX + r1 + 28} y2={tyrY + 21} stroke="var(--atom-n)" strokeWidth={2} />
      <HormoneBadgeText x={tyrX + r1 + 28} y={tyrY + 34} label="NH₂" tone="n" size={15.5} weight={700} />
      <HormoneBadgeText x={tyrX + r1 + 46} y={tyrY - 8} label="COOH" tone="o" size={15.5} weight={600} anchor="start" />
      <HormoneBadgeText x={tyrX + 18} y={tyrY + 62} label="Tyrosine" tone="fg" size={15.5} weight={700} />

      {/* Center arrow: + I⁻ */}
      <line x1={cx - 92} y1={tyrY} x2={cx - 60} y2={tyrY} stroke="var(--el-I)" strokeWidth={2.4} strokeLinecap="round" />
      <polygon points={`${cx - 52},${tyrY} ${cx - 64},${tyrY - 5} ${cx - 64},${tyrY + 5}`} fill="var(--el-I)" />
      <HormoneBadgeText x={cx - 72} y={tyrY - 20} label="+ I⁻" tone="i" size={15.5} weight={700} />

      {/* Right: Thyroxine (tetraiodinated diphenyl ether) */}
      <polygon points={hexPts(outX, outY, r2)} fill="var(--accent-soft)" stroke="var(--fg)" strokeWidth={2} />
      <circle cx={outX} cy={outY} r={8.5} fill="none" stroke="var(--fg)" strokeWidth={1.4} />
      <line x1={outX - r2} y1={outY} x2={outX - r2 - 11} y2={outY} stroke="var(--atom-o)" strokeWidth={2} />
      <HormoneBadgeText x={outX - r2 - 15} y={outY} label="HO" tone="o" size={15.5} weight={700} anchor="end" />

      {/* -O- ether bridge */}
      <polyline
        points={`${outX + r2},${outY} ${outX + 32},${outY - 12} ${inX - r2},${inY}`}
        fill="none"
        stroke="var(--atom-o)"
        strokeWidth={2}
      />
      <circle cx={outX + 32} cy={outY - 12} r={8.5} fill="var(--surface)" />
      <HormoneBadgeText x={outX + 32} y={outY - 12} label="O" tone="o" size={15.5} weight={700} />

      {/* Inner ring + alanine tail */}
      <polygon points={hexPts(inX, inY, r2)} fill="var(--accent-soft)" stroke="var(--fg)" strokeWidth={2} />
      <circle cx={inX} cy={inY} r={8.5} fill="none" stroke="var(--fg)" strokeWidth={1.4} />
      <polyline
        points={`${inX + r2},${inY} ${inX + r2 + 14},${inY - 10} ${inX + r2 + 28},${inY + 4} ${inX + r2 + 42},${inY - 8}`}
        fill="none"
        stroke="var(--fg)"
        strokeWidth={2}
      />
      <line x1={inX + r2 + 28} y1={inY + 4} x2={inX + r2 + 28} y2={inY + 21} stroke="var(--atom-n)" strokeWidth={2} />
      <HormoneBadgeText x={inX + r2 + 28} y={inY + 34} label="NH₂" tone="n" size={15.5} weight={700} />
      <HormoneBadgeText x={inX + r2 + 46} y={inY - 8} label="COOH" tone="o" size={15.5} weight={600} anchor="start" />

      {/* 4 Iodine atoms */}
      {iodineCoords.map((ic, idx) => (
        <g key={`iod-${idx}`}>
          <line x1={ic.ox} y1={ic.oy} x2={ic.x} y2={ic.y} stroke="var(--el-I)" strokeWidth={1.8} />
          <circle cx={ic.x} cy={ic.y} r={10.5} fill="var(--surface)" stroke="var(--el-I)" strokeWidth={1.8} />
          <HormoneBadgeText x={ic.x} y={ic.y} label="I" tone="i" size={15.5} weight={700} />
        </g>
      ))}
      <HormoneBadgeText x={inX - 18} y={inY + 62} label="Thyroxine (4 I atoms)" tone="i" size={15.5} weight={700} />
    </g>
  )
}

/**
 * Butterfly-shaped Thyroid gland around trachea; scales smoothly when enlarged (goitre).
 */
export function ThyroidButterfly({
  cx,
  cy,
  scale = 1,
  enlarged = false,
  hyperactive = false,
}: {
  cx: number
  cy: number
  scale?: number
  enlarged?: boolean
  hyperactive?: boolean
}) {
  const lobeScale = enlarged ? 1.38 : 1.0
  const fill = enlarged ? 'var(--caution-soft)' : hyperactive ? 'var(--highlight)' : 'var(--accent-soft)'
  const stroke = enlarged ? 'var(--caution)' : hyperactive ? 'var(--heat)' : 'var(--accent)'

  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      {/* Subtle trachea cartilage tube behind gland */}
      <rect x={-10} y={-40} width={20} height={80} rx={5} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.4} />
      {[-28, -16, -4, 8, 20].map((ry) => (
        <line key={ry} x1={-8} y1={ry} x2={8} y2={ry} stroke="var(--border)" strokeWidth={1.2} />
      ))}

      {/* Thyroid lobes morphing on enlargement */}
      <g transform={`scale(${lobeScale})`}>
        <path
          d="M -6 -6 C -16 -28 -36 -28 -36 -4 C -36 22 -18 28 -6 10 Q 0 13 6 10 C 18 28 36 22 36 -4 C 36 -28 16 -28 6 -6 Q 0 -3 -6 -6 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={2}
          strokeLinejoin="round"
        />
        {hyperactive ? (
          <>
            <line x1={-40} y1={-16} x2={-48} y2={-22} stroke="var(--heat)" strokeWidth={2} strokeLinecap="round" />
            <line x1={40} y1={-16} x2={48} y2={-22} stroke="var(--heat)" strokeWidth={2} strokeLinecap="round" />
            <line x1={-42} y1={4} x2={-51} y2={4} stroke="var(--heat)" strokeWidth={2} strokeLinecap="round" />
            <line x1={42} y1={4} x2={51} y2={4} stroke="var(--heat)" strokeWidth={2} strokeLinecap="round" />
          </>
        ) : null}
      </g>
    </g>
  )
}

/**
 * Bean-shaped Kidney topped by an Adrenal Cortex cap.
 */
export function KidneyAdrenalCap({
  cx,
  cy,
  scale = 1,
  cortexHealthy = true,
}: {
  cx: number
  cy: number
  scale?: number
  cortexHealthy?: boolean
}) {
  const capFill = cortexHealthy ? 'var(--highlight)' : 'var(--caution-soft)'
  const capStroke = cortexHealthy ? 'var(--ox)' : 'var(--caution)'

  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      {/* Kidney body */}
      <path
        d="M -12 -18 C -36 -18 -42 18 -14 36 C 4 46 22 36 20 18 C 18 10 8 10 8 2 C 8 -6 22 -8 18 -18 C 14 -24 2 -18 -12 -18 Z"
        fill="var(--nucleus-glow)"
        stroke="var(--proton)"
        strokeWidth={2}
      />
      {/* Adrenal cortex outer cap perched atop kidney */}
      <path
        d="M -24 -22 L 0 -46 L 24 -22 Q 0 -16 -24 -22 Z"
        fill={capFill}
        stroke={capStroke}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      {/* Inner adrenal medulla cue */}
      <path
        d="M -11 -24 L 0 -36 L 11 -24 Z"
        fill="var(--surface)"
        stroke={capStroke}
        strokeWidth={1.2}
        opacity={0.85}
      />
    </g>
  )
}

/**
 * Lobular Pancreas silhouette with endocrine islet dots.
 */
export function PancreasLobule({ cx, cy, scale = 1 }: { cx: number; cy: number; scale?: number }) {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      <path
        d="M -42 8 C -46 -12 -24 -18 -4 -14 C 14 -10 34 -18 46 -10 C 52 -4 44 10 24 12 C 4 14 -18 22 -36 18 C -40 16 -41 12 -42 8 Z"
        fill="var(--accent-soft)"
        stroke="var(--accent)"
        strokeWidth={2}
      />
      <circle cx={-18} cy={2} r={4.5} fill="var(--work)" />
      <circle cx={4} cy={0} r={5} fill="var(--accent)" />
      <circle cx={26} cy={-3} r={4} fill="var(--work)" />
    </g>
  )
}

/**
 * Frame wrapper for Scrolly SVGs ensuring crisp centered title & caption inside viewBox.
 */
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
      <HormoneBadgeText x={width / 2} y={24} label={title} tone="fg" size={17.5} weight={700} />
      {children}
      <HormoneBadgeText x={width / 2} y={height - 20} label={caption} tone="muted" size={15.5} weight={500} />
    </>
  )
}
