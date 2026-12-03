'use client'

import type { ReactNode } from 'react'
import type { DyeAppearance, TemperatureId } from '@/lib/chem/c12-u9-s8-diazonium'

export type HexOrientation = 'pointy' | 'flat'
export type RingPos = 1 | 2 | 3 | 4 | 5 | 6

export interface RingSubstituent {
  position: RingPos
  label: string
  tone?: 'n' | 'o' | 'cl' | 'br' | 'f' | 'i' | 'c' | 'success' | 'accent' | 'muted'
  bondLength?: number
}

export interface ArylHexagonProps {
  cx: number
  cy: number
  radius?: number
  orientation?: HexOrientation
  ringStyle?: 'kekule' | 'circle' | 'hybrid'
  substituents?: readonly RingSubstituent[]
  highlightPositions?: readonly RingPos[]
  subFontSize?: number
  caption?: string | readonly string[]
  captionTone?: string
  captionYOffset?: number
  subCaption?: string
  subCaptionTone?: string
}

const TONE_COLOR: Record<NonNullable<RingSubstituent['tone']>, string> = {
  n: 'var(--atom-n)',
  o: 'var(--atom-o)',
  cl: 'var(--el-Cl)',
  br: 'var(--el-Br)',
  f: 'var(--el-F)',
  i: 'var(--el-I)',
  c: 'var(--fg)',
  success: 'var(--success)',
  accent: 'var(--accent)',
  muted: 'var(--fg-muted)',
}

const DEG = Math.PI / 180

export function hexExoAngleDeg(pos: RingPos, orientation: HexOrientation): number {
  const base = orientation === 'pointy' ? -90 : 0
  return base + 60 * (pos - 1)
}

export function hexVertices(R: number, orientation: HexOrientation): { x: number; y: number }[] {
  return [1, 2, 3, 4, 5, 6].map((p) => {
    const rad = hexExoAngleDeg(p as RingPos, orientation) * DEG
    return { x: R * Math.cos(rad), y: R * Math.sin(rad) }
  })
}

function innerDoubleEdge(
  p: { x: number; y: number },
  q: { x: number; y: number },
  offset: number,
  shrink = 0.16,
) {
  const dx = q.x - p.x
  const dy = q.y - p.y
  const len = Math.hypot(dx, dy) || 1
  let nx = -dy / len
  let ny = dx / len
  const mx = (p.x + q.x) / 2
  const my = (p.y + q.y) / 2
  if (nx * mx + ny * my > 0) {
    nx = -nx
    ny = -ny
  }
  return {
    x1: p.x + dx * shrink + nx * offset,
    y1: p.y + dy * shrink + ny * offset,
    x2: q.x - dx * shrink + nx * offset,
    y2: q.y - dy * shrink + ny * offset,
  }
}

export function toneForSubstituent(label: string): NonNullable<RingSubstituent['tone']> {
  if (label === 'Cl') return 'cl'
  if (label === 'Br') return 'br'
  if (label === 'F') return 'f'
  if (label === 'I') return 'i'
  if (label === 'OH' || label === 'HO') return 'o'
  if (label === 'H') return 'success'
  if (label === 'CH₃' || label === 'H₃C') return 'c'
  return 'n'
}

/**
 * Geometric benzene ring supporting both NCERT pointy-top (vertical) and flat-top (horizontal)
 * orientations with colour-coded heteroatoms and clean, overlap-free substituent placement.
 */
export function ArylHexagon({
  cx,
  cy,
  radius = 28,
  orientation = 'pointy',
  ringStyle = 'kekule',
  substituents = [],
  highlightPositions = [],
  subFontSize = 15,
  caption,
  captionTone = 'var(--fg)',
  captionYOffset,
  subCaption,
  subCaptionTone = 'var(--fg-muted)',
}: ArylHexagonProps) {
  const verts = hexVertices(radius, orientation)
  const bondStroke = Math.max(2, radius * 0.072)
  const innerOffset = Math.max(5.5, radius * 0.21)
  const defaultBondLen = Math.max(15, radius * 0.54)

  const hasBottom = substituents.some((s) => {
    const a = ((hexExoAngleDeg(s.position, orientation) % 360) + 360) % 360
    return a > 40 && a < 140
  })

  const autoCaptionY = hasBottom ? radius + defaultBondLen + 36 : radius + 24
  const finalCaptionY = captionYOffset ?? autoCaptionY

  const captionLines = caption ? (Array.isArray(caption) ? caption : [caption]) : []

  return (
    <g transform={`translate(${cx}, ${cy})`}>
      {highlightPositions.map((pos) => {
        const v = verts[pos - 1]
        return <circle key={`hi-${pos}`} cx={v.x} cy={v.y} r={radius * 0.34} fill="var(--highlight)" />
      })}

      {verts.map((p, i) => {
        const q = verts[(i + 1) % 6]
        return (
          <line
            key={`e-${i}`}
            x1={p.x}
            y1={p.y}
            x2={q.x}
            y2={q.y}
            stroke="var(--fg)"
            strokeWidth={bondStroke}
            strokeLinecap="round"
          />
        )
      })}

      {ringStyle === 'circle' || ringStyle === 'hybrid' ? (
        <circle
          cx={0}
          cy={0}
          r={radius * 0.56}
          fill="none"
          stroke={ringStyle === 'hybrid' ? 'var(--accent)' : 'var(--fg)'}
          strokeWidth={Math.max(1.8, bondStroke * 0.85)}
          strokeDasharray={ringStyle === 'hybrid' ? '4 4' : undefined}
        />
      ) : (
        [0, 2, 4].map((edgeIdx) => {
          const seg = innerDoubleEdge(verts[edgeIdx], verts[(edgeIdx + 1) % 6], innerOffset)
          return (
            <line
              key={`d-${edgeIdx}`}
              x1={seg.x1}
              y1={seg.y1}
              x2={seg.x2}
              y2={seg.y2}
              stroke="var(--fg)"
              strokeWidth={Math.max(1.8, bondStroke * 0.85)}
              strokeLinecap="round"
            />
          )
        })
      )}

      {substituents.map((sub) => {
        const deg = hexExoAngleDeg(sub.position, orientation)
        const rad = deg * DEG
        const ux = Math.cos(rad)
        const uy = Math.sin(rad)
        const v = verts[sub.position - 1]
        const len = sub.bondLength ?? defaultBondLen
        const endX = v.x + ux * len
        const endY = v.y + uy * len

        const isHorizRight = ux > 0.85
        const isHorizLeft = ux < -0.85
        const isVertTop = uy < -0.85
        const isVertBottom = uy > 0.85

        const anchor = isHorizRight || ux > 0.25 ? 'start' : isHorizLeft || ux < -0.25 ? 'end' : 'middle'
        const labelX = Math.abs(ux) < 0.25 ? endX : endX + (ux > 0 ? 5 : -5)
        const labelY = isVertTop ? endY - 11 : isVertBottom ? endY + 12 : endY + uy * 3

        const fill = sub.tone ? TONE_COLOR[sub.tone] : TONE_COLOR[toneForSubstituent(sub.label)]

        return (
          <g key={`sub-${sub.position}-${sub.label}`}>
            <line
              x1={v.x}
              y1={v.y}
              x2={endX}
              y2={endY}
              stroke="var(--fg)"
              strokeWidth={bondStroke}
              strokeLinecap="round"
            />
            <text
              x={labelX}
              y={labelY}
              textAnchor={anchor}
              dominantBaseline="central"
              fontSize={subFontSize}
              fontWeight={600}
              fontFamily="var(--font-sans)"
              fill={fill}
            >
              {sub.label}
            </text>
          </g>
        )
      })}

      {captionLines.map((line, idx) => (
        <text
          key={`cap-${idx}`}
          x={0}
          y={finalCaptionY + idx * 18}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={15}
          fontWeight={600}
          fontFamily="var(--font-sans)"
          fill={captionTone}
        >
          {line}
        </text>
      ))}

      {subCaption ? (
        <text
          x={0}
          y={finalCaptionY + Math.max(1, captionLines.length) * 18 + 1}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={15}
          fontFamily="var(--font-sans)"
          fill={subCaptionTone}
        >
          {subCaption}
        </text>
      ) : null}
    </g>
  )
}

export interface DiazoniumStickProps {
  /** Centre of the flat-top benzene ring. */
  cx: number
  cy: number
  radius?: number
  paraGroup?: string | null
  counterion?: 'Cl⁻' | 'BF₄⁻' | null
  /** Highlight the C-N bond as the breaking leaving-group link. */
  cleaving?: boolean
  /** Show formal + charge badge and lone pair on terminal N. */
  showDetails?: boolean
  fontSize?: number
}

/**
 * Horizontal benzenediazonium cation (Ar-N⁺≡N) with optional para group, explicit triple bond,
 * lone-pair dots, counterion, and leaving-group C-N highlight.
 */
export function DiazoniumStick({
  cx,
  cy,
  radius = 26,
  paraGroup = null,
  counterion = 'Cl⁻',
  cleaving = false,
  showDetails = true,
  fontSize = 16,
}: DiazoniumStickProps) {
  const bondStroke = Math.max(2, radius * 0.075)
  const rightV = radius
  const n1X = rightV + 26
  const n2X = n1X + 42

  return (
    <g transform={`translate(${cx}, ${cy})`}>
      <ArylHexagon
        cx={0}
        cy={0}
        radius={radius}
        orientation="flat"
        ringStyle="kekule"
        subFontSize={fontSize}
        substituents={
          paraGroup ? [{ position: 4, label: paraGroup === 'CH₃' ? 'H₃C' : paraGroup, tone: 'c', bondLength: 14 }] : []
        }
      />

      {/* C-N bond (optionally highlighted as breaking bond) */}
      {cleaving ? (
        <line
          x1={rightV}
          y1={0}
          x2={n1X - 9}
          y2={0}
          stroke="var(--highlight)"
          strokeWidth={11}
          strokeLinecap="round"
        />
      ) : null}
      <line
        x1={rightV}
        y1={0}
        x2={n1X - 9}
        y2={0}
        stroke={cleaving ? 'var(--delta-plus)' : 'var(--fg)'}
        strokeWidth={bondStroke}
        strokeDasharray={cleaving ? '4 3' : undefined}
        strokeLinecap="round"
      />

      {/* Inner nitrogen N⁺ */}
      <text
        x={n1X}
        y={0}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--atom-n)"
      >
        N
      </text>
      {showDetails ? (
        <text
          x={n1X + 8}
          y={-16}
          textAnchor="start"
          dominantBaseline="central"
          fontSize={15}
          fontWeight={700}
          fontFamily="var(--font-sans)"
          fill="var(--delta-plus)"
        >
          +
        </text>
      ) : null}

      {/* Triple bond ≡ */}
      <line x1={n1X + 9} y1={-4.5} x2={n2X - 9} y2={-4.5} stroke="var(--atom-n)" strokeWidth={1.9} strokeLinecap="round" />
      <line x1={n1X + 9} y1={0} x2={n2X - 9} y2={0} stroke="var(--atom-n)" strokeWidth={1.9} strokeLinecap="round" />
      <line x1={n1X + 9} y1={4.5} x2={n2X - 9} y2={4.5} stroke="var(--atom-n)" strokeWidth={1.9} strokeLinecap="round" />

      {/* Terminal nitrogen N */}
      <text
        x={n2X}
        y={0}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--atom-n)"
      >
        N
      </text>

      {showDetails ? (
        <g fill="var(--lone-pair-edge)">
          <circle cx={n2X + 11} cy={-3.5} r={2} />
          <circle cx={n2X + 11} cy={3.5} r={2} />
        </g>
      ) : null}

      {counterion ? (
        <text
          x={n2X + 20}
          y={0}
          textAnchor="start"
          dominantBaseline="central"
          fontSize={fontSize}
          fontWeight={600}
          fontFamily="var(--font-sans)"
          fill="var(--fg-muted)"
        >
          {counterion}
        </text>
      ) : null}
    </g>
  )
}

export interface AzoDimerProps {
  /** Midpoint x of the -N=N- bridge. */
  cx: number
  cy: number
  radius?: number
  leftParaGroup?: string | null
  partnerGroup: 'OH' | 'NH₂'
  dyeAppearance: DyeAppearance
  fontSize?: number
}

/**
 * Horizontal coupled azo dye product (Ar-N=N-C₆H₄-G) with an extended conjugation glow
 * across both benzene rings and the -N=N- azo bridge.
 */
export function AzoDimer({
  cx,
  cy,
  radius = 24,
  leftParaGroup = null,
  partnerGroup,
  dyeAppearance,
  fontSize = 15.5,
}: AzoDimerProps) {
  const bondStroke = Math.max(1.9, radius * 0.075)
  const nGap = 13
  const bridgeLen = 14
  const ringOffset = nGap + 8 + bridgeLen + radius
  const leftCx = -ringOffset
  const rightCx = ringOffset
  const glowFill =
    dyeAppearance === 'orange'
      ? 'var(--ion-cr2o7)'
      : dyeAppearance === 'yellow'
        ? 'var(--ion-cro4)'
        : 'var(--highlight)'

  return (
    <g transform={`translate(${cx}, ${cy})`}>
      {/* Extended conjugated system aura across Ring 1 - N=N - Ring 2 */}
      <rect
        x={leftCx - radius - 6}
        y={-radius - 4}
        width={(ringOffset + radius + 6) * 2}
        height={(radius + 4) * 2}
        rx={radius + 4}
        fill={glowFill}
        opacity={0.28}
      />

      <ArylHexagon
        cx={leftCx}
        cy={0}
        radius={radius}
        orientation="flat"
        ringStyle="kekule"
        subFontSize={fontSize}
        substituents={
          leftParaGroup ? [{ position: 4, label: leftParaGroup === 'CH₃' ? 'H₃C' : leftParaGroup, tone: 'c', bondLength: 13 }] : []
        }
      />

      {/* C1 - N */}
      <line
        x1={leftCx + radius}
        y1={0}
        x2={-nGap - 8}
        y2={0}
        stroke="var(--fg)"
        strokeWidth={bondStroke}
        strokeLinecap="round"
      />
      <text
        x={-nGap}
        y={0}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--atom-n)"
      >
        N
      </text>

      {/* N = N double bond */}
      <line x1={-nGap + 8} y1={-2.6} x2={nGap - 8} y2={-2.6} stroke="var(--atom-n)" strokeWidth={2} strokeLinecap="round" />
      <line x1={-nGap + 8} y1={2.6} x2={nGap - 8} y2={2.6} stroke="var(--atom-n)" strokeWidth={2} strokeLinecap="round" />

      <text
        x={nGap}
        y={0}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--atom-n)"
      >
        N
      </text>

      {/* N - C4' */}
      <line
        x1={nGap + 8}
        y1={0}
        x2={rightCx - radius}
        y2={0}
        stroke="var(--fg)"
        strokeWidth={bondStroke}
        strokeLinecap="round"
      />

      <ArylHexagon
        cx={rightCx}
        cy={0}
        radius={radius}
        orientation="flat"
        ringStyle="kekule"
        subFontSize={fontSize}
        substituents={[
          {
            position: 1,
            label: partnerGroup,
            tone: partnerGroup === 'OH' ? 'o' : 'n',
            bondLength: 13,
          },
        ]}
      />
    </g>
  )
}

export interface ChemArrowProps {
  x1: number
  x2: number
  y: number
  above?: string
  below?: string
  aboveTone?: string
  belowTone?: string
  strokeTone?: string
}

export function ChemArrow({
  x1,
  x2,
  y,
  above,
  below,
  aboveTone = 'var(--fg)',
  belowTone = 'var(--fg-muted)',
  strokeTone = 'var(--fg-muted)',
}: ChemArrowProps) {
  const mid = (x1 + x2) / 2

  return (
    <g>
      <line x1={x1} y1={y} x2={x2 - 9} y2={y} stroke={strokeTone} strokeWidth={2.4} strokeLinecap="round" />
      <polygon points={`${x2},${y} ${x2 - 11},${y - 5.5} ${x2 - 11},${y + 5.5}`} fill={strokeTone} />
      {above ? (
        <text
          x={mid}
          y={y - 16}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={15}
          fontWeight={600}
          fontFamily="var(--font-sans)"
          fill={aboveTone}
        >
          {above}
        </text>
      ) : null}
      {below ? (
        <text
          x={mid}
          y={y + 18}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={15}
          fontFamily="var(--font-sans)"
          fill={belowTone}
        >
          {below}
        </text>
      ) : null}
    </g>
  )
}

export interface LabVesselProps {
  x: number
  y: number
  width?: number
  height?: number
  dyeAppearance?: DyeAppearance
  n2Bubbles?: boolean
  precipitate?: boolean
  tempMode?: TemperatureId | 'room'
  label?: string
  subLabel?: string
  reducedMotion?: boolean
  children?: ReactNode
}

/**
 * Laboratory reaction vessel with colorimetric solution tint, crystalline precipitate,
 * rising N2 gas bubbles, and ice-bath or heat visual cues.
 */
export function LabVessel({
  x,
  y,
  width = 88,
  height = 96,
  dyeAppearance = 'colourless',
  n2Bubbles = false,
  precipitate = false,
  tempMode = 'cold',
  label,
  subLabel,
  reducedMotion = false,
  children,
}: LabVesselProps) {
  const liquidFill =
    dyeAppearance === 'orange'
      ? 'var(--ion-cr2o7)'
      : dyeAppearance === 'yellow'
        ? 'var(--ion-cro4)'
        : tempMode === 'cold'
          ? 'var(--liquid)'
          : 'var(--sol-clear)'

  const bodyLeft = 8
  const bodyW = width - 16
  const bodyTop = 10
  const bodyH = height - 16
  const liquidTop = bodyTop + bodyH * 0.36
  const liquidH = bodyH * 0.64 - 2

  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Optional cold ice-bath tray around base */}
      {tempMode === 'cold' ? (
        <g>
          <rect
            x={0}
            y={bodyTop + bodyH * 0.54}
            width={width}
            height={bodyH * 0.48 + 4}
            rx={8}
            fill="var(--liquid)"
            stroke="var(--coolant)"
            strokeWidth={1.6}
          />
          <rect x={4} y={bodyTop + bodyH * 0.68} width={11} height={11} rx={2} fill="var(--glass-sheen)" stroke="var(--coolant)" strokeWidth={1.2} />
          <rect x={width - 15} y={bodyTop + bodyH * 0.64} width={11} height={11} rx={2} fill="var(--glass-sheen)" stroke="var(--coolant)" strokeWidth={1.2} />
        </g>
      ) : null}

      {/* Glass beaker / tube */}
      <path
        d={`M ${bodyLeft - 3} ${bodyTop} L ${bodyLeft} ${bodyTop + bodyH - 8} Q ${bodyLeft} ${bodyTop + bodyH} ${bodyLeft + 8} ${bodyTop + bodyH} L ${bodyLeft + bodyW - 8} ${bodyTop + bodyH} Q ${bodyLeft + bodyW} ${bodyTop + bodyH} ${bodyLeft + bodyW} ${bodyTop + bodyH - 8} L ${bodyLeft + bodyW + 3} ${bodyTop}`}
        fill="var(--glass-fill)"
        stroke="var(--glass-wall)"
        strokeWidth={2}
        strokeLinejoin="round"
      />

      {/* Liquid interior */}
      <rect
        x={bodyLeft + 2}
        y={liquidTop}
        width={bodyW - 4}
        height={liquidH}
        rx={5}
        fill={liquidFill}
      />

      {/* Precipitate crystals at base */}
      {precipitate ? (
        <g>
          <path
            d={`M ${bodyLeft + 6} ${bodyTop + bodyH - 3} L ${bodyLeft + 16} ${bodyTop + bodyH - 14} L ${bodyLeft + 28} ${bodyTop + bodyH - 7} L ${bodyLeft + 42} ${bodyTop + bodyH - 16} L ${bodyLeft + 56} ${bodyTop + bodyH - 8} L ${bodyLeft + bodyW - 6} ${bodyTop + bodyH - 3} Z`}
            fill="var(--precipitate)"
            stroke="var(--border)"
            strokeWidth={1}
          />
        </g>
      ) : null}

      {/* Escaping N2 bubbles */}
      {n2Bubbles ? (
        <g>
          <circle cx={bodyLeft + bodyW * 0.34} cy={liquidTop + liquidH * 0.56} r={3.2} fill="var(--bubble-fill)" stroke="var(--accent)" strokeWidth={1.2} />
          <circle cx={bodyLeft + bodyW * 0.6} cy={liquidTop + liquidH * 0.32} r={3.8} fill="var(--bubble-fill)" stroke="var(--accent)" strokeWidth={1.2} />
          <circle cx={bodyLeft + bodyW * 0.48} cy={liquidTop - 6} r={4} fill="var(--bubble-fill)" stroke="var(--accent)" strokeWidth={1.2} />
          <text
            x={width / 2}
            y={bodyTop - 4}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={15}
            fontWeight={700}
            fontFamily="var(--font-sans)"
            fill="var(--accent)"
            opacity={reducedMotion ? 1 : 0.95}
          >
            N₂↑
          </text>
        </g>
      ) : null}

      {/* Warm / strong heat wave */}
      {tempMode === 'warm' || tempMode === 'heat' ? (
        <g stroke="var(--heat)" strokeWidth={2} fill="none" strokeLinecap="round">
          <path d={`M ${width * 0.3} ${bodyTop + bodyH + 10} Q ${width * 0.38} ${bodyTop + bodyH + 4} ${width * 0.44} ${bodyTop + bodyH + 10}`} />
          <path d={`M ${width * 0.54} ${bodyTop + bodyH + 10} Q ${width * 0.62} ${bodyTop + bodyH + 4} ${width * 0.7} ${bodyTop + bodyH + 10}`} />
        </g>
      ) : null}

      {children}

      {label ? (
        <text
          x={width / 2}
          y={bodyTop + bodyH + (tempMode === 'cold' ? 20 : 24)}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={15}
          fontWeight={600}
          fontFamily="var(--font-sans)"
          fill="var(--fg)"
        >
          {label}
        </text>
      ) : null}

      {subLabel ? (
        <text
          x={width / 2}
          y={bodyTop + bodyH + (tempMode === 'cold' ? 39 : 43)}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={15}
          fontFamily="var(--font-sans)"
          fill="var(--fg-muted)"
        >
          {subLabel}
        </text>
      ) : null}
    </g>
  )
}
