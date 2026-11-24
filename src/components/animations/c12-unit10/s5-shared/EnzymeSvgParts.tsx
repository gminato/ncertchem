'use client'

import { SMath } from '@/lib/stable-math'

export type PocketShape = 'sucrase' | 'maltase' | 'oxidoreductase'

/**
 * Draws a compact globular protein with coiled 2°/3° ribbon loops, stabilising
 * H-bonds, continuous 1° peptide chain beads, and a sculpted active-site pocket.
 * As `foldFraction` falls from 1 (native) toward 0 (denatured), the globule
 * uncoils into an extended strand, H-bonds break, and the pocket flattens.
 */
export function EnzymeGlobule({
  cx,
  cy,
  scale = 1,
  pocket = 'sucrase',
  foldFraction = 1,
  showFunctionalGroups = true,
  label,
}: {
  cx: number
  cy: number
  scale?: number
  pocket?: PocketShape
  foldFraction?: number
  showFunctionalGroups?: boolean
  label?: string
}) {
  const f = Math.min(1, Math.max(0, foldFraction))
  const d = 1 - f // denaturation factor (0 = compact native, 1 = uncoiled)

  // Interpolated silhouette / ribbon geometry
  const rx = (68 + d * 42) * scale
  const ry = (56 - d * 24) * scale

  // Outer globular body path with active-site indentation on the right face (native)
  // that flattens out smoothly as d -> 1.
  const notchDepth = (1 - d * 0.92) * 26 * scale
  const x0 = cx - rx
  const x1 = cx + rx
  const y0 = cy - ry
  const y1 = cy + ry

  let pocketSegment: string
  if (pocket === 'maltase') {
    // Twin symmetrical rounded pockets for two alpha-glucose units
    pocketSegment = [
      `C ${x1 + 6 * scale} ${cy - 34 * scale}, ${x1 - notchDepth} ${cy - 30 * scale}, ${x1 - notchDepth} ${cy - 14 * scale}`,
      `Q ${x1 - notchDepth * 0.45} ${cy}, ${x1 - notchDepth} ${cy + 14 * scale}`,
      `C ${x1 - notchDepth} ${cy + 30 * scale}, ${x1 + 6 * scale} ${cy + 34 * scale}, ${cx + 28 * scale} ${y1}`,
    ].join(' ')
  } else if (pocket === 'oxidoreductase') {
    // Wide dual donor/acceptor cradle on the right-upper quadrant
    pocketSegment = [
      `C ${x1 + 8 * scale} ${cy - 36 * scale}, ${x1 - notchDepth * 1.15} ${cy - 28 * scale}, ${x1 - notchDepth * 0.85} ${cy - 8 * scale}`,
      `L ${x1 - notchDepth * 0.5} ${cy}`,
      `L ${x1 - notchDepth * 0.85} ${cy + 8 * scale}`,
      `C ${x1 - notchDepth * 1.15} ${cy + 28 * scale}, ${x1 + 8 * scale} ${cy + 36 * scale}, ${cx + 28 * scale} ${y1}`,
    ].join(' ')
  } else {
    // Asymmetrical pyranose (upper) + furanose (lower) notch for sucrase
    pocketSegment = [
      `C ${x1 + 6 * scale} ${cy - 36 * scale}, ${x1 - notchDepth * 1.1} ${cy - 30 * scale}, ${x1 - notchDepth * 1.05} ${cy - 10 * scale}`,
      `Q ${x1 - notchDepth * 0.5} ${cy + 2 * scale}, ${x1 - notchDepth * 0.78} ${cy + 16 * scale}`,
      `C ${x1 - notchDepth * 0.75} ${cy + 30 * scale}, ${x1 + 4 * scale} ${cy + 36 * scale}, ${cx + 28 * scale} ${y1}`,
    ].join(' ')
  }

  const closedGlobulePath = [
    `M ${cx + 28 * scale} ${y0}`,
    pocketSegment,
    `C ${cx - 32 * scale} ${y1 + 6 * scale}, ${x0} ${cy + 38 * scale}, ${x0} ${cy}`,
    `C ${x0} ${cy - 38 * scale}, ${cx - 32 * scale} ${y0 - 6 * scale}, ${cx + 28 * scale} ${y0}`,
    'Z',
  ].join(' ')

  // Polypeptide backbone points: compact helix-turn coils at d=0, extended wavy chain at d=1
  const strandPts: Array<[number, number]> = Array.from({ length: 13 }, (_, i) => {
    const t = i / 12
    const nativeAngle = t * Math.PI * 3.1 + 0.6
    const nx = cx - 22 * scale + SMath.cos(nativeAngle) * (34 * scale) * (1 - 0.15 * t)
    const ny = cy + SMath.sin(nativeAngle * 1.35) * (32 * scale)
    const denatX = cx - 98 * scale + t * 196 * scale
    const denatY = cy + SMath.sin(t * Math.PI * 3.5) * 18 * scale
    return [nx * (1 - d) + denatX * d, ny * (1 - d) + denatY * d]
  })

  const strandD = strandPts
    .map(([px, py], i) => `${i === 0 ? 'M' : 'L'}${px.toFixed(1)} ${py.toFixed(1)}`)
    .join(' ')

  const bodyFill =
    d > 0.85 ? 'var(--caution-soft)' : 'var(--accent-soft)'
  const bodyStroke =
    d > 0.85 ? 'var(--caution)' : 'var(--accent)'

  // Functional group pin positions inside the active-site edge
  const pinX = x1 - notchDepth * 0.72

  return (
    <g>
      {/* Outer globular envelope (fades to wispy shadow when fully unfolded) */}
      <path
        d={closedGlobulePath}
        fill={bodyFill}
        fillOpacity={Math.max(0.18, 1 - d * 0.75)}
        stroke={bodyStroke}
        strokeWidth={2.2}
        strokeDasharray={d > 0.5 ? '6 4' : undefined}
        strokeLinejoin="round"
      />

      {/* Stabilising intramolecular H-bond bridges (intact when native, broken when denaturing) */}
      <g
        stroke={d > 0.45 ? 'var(--proton)' : 'var(--fwd)'}
        strokeWidth={1.6}
        strokeDasharray="3 3"
        opacity={Math.max(0.12, 1 - d * 0.85)}
      >
        <line x1={cx - 42 * scale} y1={cy - 18 * scale} x2={cx - 10 * scale} y2={cy - 18 * scale} />
        <line x1={cx - 38 * scale} y1={cy + 14 * scale} x2={cx - 6 * scale} y2={cy + 14 * scale} />
        <line x1={cx - 24 * scale} y1={cy - 30 * scale} x2={cx - 24 * scale} y2={cy + 26 * scale} />
      </g>

      {/* Continuous 1° polypeptide ribbon & peptide nodes (always unbroken!) */}
      <path
        d={strandD}
        fill="none"
        stroke={d > 0.7 ? 'var(--fg)' : 'var(--accent)'}
        strokeWidth={3 * scale}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.9}
      />
      {strandPts
        .filter((_, idx) => idx % 2 === 0)
        .map(([px, py], idx) => (
          <circle
            key={idx}
            cx={px}
            cy={py}
            r={3.4 * scale}
            fill="var(--surface)"
            stroke={d > 0.7 ? 'var(--fg)' : 'var(--accent)'}
            strokeWidth={1.4}
          />
        ))}

      {/* Active-site functional group pins (visible when pocket is folded) */}
      {showFunctionalGroups && f > 0.35 && (
        <g opacity={f}>
          <circle cx={pinX} cy={cy - 16 * scale} r={4 * scale} fill="var(--atom-n)" />
          <circle cx={pinX + 3 * scale} cy={cy} r={4 * scale} fill="var(--atom-o)" />
          <circle cx={pinX} cy={cy + 16 * scale} r={4 * scale} fill="var(--atom-s)" />
        </g>
      )}

      {/* Optional compact label inside/below globule */}
      {label && (
        <text
          x={cx - 18 * scale}
          y={cy + 4 * scale}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={16}
          fontWeight={700}
          fontFamily="var(--font-sans)"
          fill="var(--fg)"
          style={{ paintOrder: 'stroke', stroke: 'var(--surface)', strokeWidth: 4, strokeLinejoin: 'round' }}
        >
          {label}
        </text>
      )}

    </g>
  )
}

/** 6-membered pyranose hexagon ring representing D-glucose. */
export function GlucoseHexagon({
  cx,
  cy,
  r = 22,
  fill = 'var(--accent-soft)',
  stroke = 'var(--accent)',
  label = 'Glc',
}: {
  cx: number
  cy: number
  r?: number
  fill?: string
  stroke?: string
  label?: string
}) {
  const pts = Array.from({ length: 6 }, (_, i) => {
    const angle = (i * 60 - 30) * (Math.PI / 180)
    return `${(cx + r * SMath.cos(angle)).toFixed(1)},${(cy + r * SMath.sin(angle)).toFixed(1)}`
  }).join(' ')

  return (
    <g>
      <polygon points={pts} fill={fill} stroke={stroke} strokeWidth={2} strokeLinejoin="round" />
      <circle cx={cx + r * 0.45} cy={cy - r * 0.72} r={4.5} fill="var(--surface)" stroke="var(--atom-o)" strokeWidth={1.6} />
      {label && (
        <text
          x={cx}
          y={cy + 1}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={16}
          fontWeight={700}
          fontFamily="var(--font-sans)"
          fill="var(--fg)"
        >
          {label}
        </text>
      )}
    </g>
  )
}

/** 5-membered furanose pentagon ring representing D-fructose. */
export function FructosePentagon({
  cx,
  cy,
  r = 23,
  fill = 'var(--caution-soft)',
  stroke = 'var(--caution)',
  label = 'Fru',
}: {
  cx: number
  cy: number
  r?: number
  fill?: string
  stroke?: string
  label?: string
}) {
  const pts = Array.from({ length: 5 }, (_, i) => {
    const angle = (i * 72 - 90) * (Math.PI / 180)
    return `${(cx + r * SMath.cos(angle)).toFixed(1)},${(cy + r * SMath.sin(angle)).toFixed(1)}`
  }).join(' ')

  return (
    <g>
      <polygon points={pts} fill={fill} stroke={stroke} strokeWidth={2} strokeLinejoin="round" />
      <circle cx={cx} cy={cy - r * 0.85} r={4.5} fill="var(--surface)" stroke="var(--atom-o)" strokeWidth={1.6} />
      {label && (
        <text
          x={cx}
          y={cy + 3}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={16}
          fontWeight={700}
          fontFamily="var(--font-sans)"
          fill="var(--fg)"
        >
          {label}
        </text>
      )}
    </g>
  )
}

/** Intact Sucrose disaccharide (alpha-Glc bridged to beta-Fru via glycosidic -O-). */
export function SucroseGlyph({
  cx,
  cy,
  split = false,
  splitGap = 18,
}: {
  cx: number
  cy: number
  split?: boolean
  splitGap?: number
}) {
  const gap = split ? splitGap : 0
  return (
    <g>
      {!split && (
        <g>
          <line x1={cx - 8} y1={cy} x2={cx + 8} y2={cy} stroke="var(--atom-o)" strokeWidth={2.5} />
          <circle cx={cx} cy={cy} r={4.5} fill="var(--surface)" stroke="var(--atom-o)" strokeWidth={1.8} />
        </g>
      )}
      <GlucoseHexagon cx={cx - 25 - gap} cy={cy} r={20} label="Glc" />
      <FructosePentagon cx={cx + 28 + gap} cy={cy} r={23} label="Fru" />
    </g>
  )
}

/** Intact Maltose disaccharide (two alpha-Glc hexagons linked via alpha-1,4 glycosidic -O-). */
export function MaltoseGlyph({
  cx,
  cy,
  split = false,
  splitGap = 18,
}: {
  cx: number
  cy: number
  split?: boolean
  splitGap?: number
}) {
  const gap = split ? splitGap : 0
  return (
    <g>
      {!split && (
        <g>
          <line x1={cx - 8} y1={cy} x2={cx + 8} y2={cy} stroke="var(--atom-o)" strokeWidth={2.5} />
          <circle cx={cx} cy={cy} r={4.5} fill="var(--surface)" stroke="var(--atom-o)" strokeWidth={1.8} />
        </g>
      )}
      <GlucoseHexagon cx={cx - 25 - gap} cy={cy} r={20} fill="var(--success-soft)" stroke="var(--fwd)" label="Glc" />
      <GlucoseHexagon cx={cx + 25 + gap} cy={cy} r={20} fill="var(--success-soft)" stroke="var(--fwd)" label="Glc" />
    </g>
  )
}


/** Coupled redox substrate pair S1 + S2 before/after electron transfer. */
export function RedoxPairGlyph({
  cx,
  cy,
  converted = false,
  gap = 28,
}: {
  cx: number
  cy: number
  converted?: boolean
  gap?: number
}) {
  const s1Label = converted ? 'S₁(ox)' : 'S₁(red)'
  const s2Label = converted ? 'S₂(red)' : 'S₂(ox)'
  const s1Tone = converted ? 'var(--red)' : 'var(--ox)'
  const s2Tone = converted ? 'var(--ox)' : 'var(--red)'

  return (
    <g>
      <rect
        x={cx - gap - 34}
        y={cy - 18}
        width={68}
        height={36}
        rx={12}
        fill="var(--surface)"
        stroke={s1Tone}
        strokeWidth={2.2}
      />
      <text
        x={cx - gap}
        y={cy}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={16}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill={s1Tone}
      >
        {s1Label}
      </text>

      <rect
        x={cx + gap - 34}
        y={cy - 18}
        width={68}
        height={36}
        rx={12}
        fill="var(--surface)"
        stroke={s2Tone}
        strokeWidth={2.2}
      />
      <text
        x={cx + gap}
        y={cy}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={16}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill={s2Tone}
      >
        {s2Label}
      </text>
    </g>
  )
}

/** Double-headed or single-headed vertical energy arrow cleanly capped inside [y1, y2]. */
export function VerticalEnergyArrow({
  x,
  y1,
  y2,
  tone,
  doubleHeaded = true,
}: {
  x: number
  y1: number
  y2: number
  tone: string
  doubleHeaded?: boolean
}) {
  const top = Math.min(y1, y2)
  const bottom = Math.max(y1, y2)
  const h = 6
  const startY = doubleHeaded ? top + h : top + h
  const endY = doubleHeaded ? bottom - h : bottom
  return (
    <g stroke={tone} fill={tone} strokeWidth={2.2}>
      <line x1={x} x2={x} y1={startY} y2={endY} strokeLinecap="round" />
      <path d={`M ${x - 4.5} ${top + 7} L ${x} ${top} L ${x + 4.5} ${top + 7} Z`} stroke="none" />
      {doubleHeaded && (
        <path d={`M ${x - 4.5} ${bottom - 7} L ${x} ${bottom} L ${x + 4.5} ${bottom - 7} Z`} stroke="none" />
      )}
    </g>
  )
}
