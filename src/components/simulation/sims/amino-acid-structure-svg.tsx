'use client'

import type { AminoAcidRecord } from '@/lib/chem/ncert-c12-unit10-data'
import type { IonisationSnapshot, ReagentAction } from '@/lib/chem/c12-u10-s3-amino-acids'
import { SMath } from '@/lib/stable-math'

export type StructureViewMode = 'ionic' | 'fischer'

export interface AminoAcidStructureSvgProps {
  aa: AminoAcidRecord
  snapshot: IonisationSnapshot
  viewMode: StructureViewMode
  lastReagent: ReagentAction
  className?: string
}

const W = 540
const H = 420
const FONT = 'var(--font-sans)'

function FormalChargeBadge({
  cx,
  cy,
  sign,
  tone,
}: {
  cx: number
  cy: number
  sign: '+' | '−'
  tone: 'cation' | 'anion'
}) {
  const color = tone === 'cation' ? 'var(--ion-cation)' : 'var(--ion-anion)'
  return (
    <g>
      <circle cx={cx} cy={cy} r={11} fill="var(--surface)" stroke={color} strokeWidth={1.7} />
      <text
        x={cx}
        y={cy}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={16}
        fontWeight={700}
        fontFamily={FONT}
        fill={color}
      >
        {sign}
      </text>
    </g>
  )
}

function regularPolygonPoints(
  cx: number,
  cy: number,
  r: number,
  sides: number,
  startDeg: number
): [number, number][] {
  const pts: [number, number][] = []
  for (let i = 0; i < sides; i++) {
    const rad = ((startDeg + (i * 360) / sides) * Math.PI) / 180
    pts.push([cx + r * SMath.cos(rad), cy + r * SMath.sin(rad)])
  }
  return pts
}

/**
 * Renders the characteristic 2D side chain R anchored downward from (ax, ay).
 * Designed to fit safely within x in [120, 410] and y in [ay, 344] for all 20 amino acids.
 */
function SideChainSvg({
  aa,
  ax,
  ay,
  sideChainCharge,
}: {
  aa: AminoAcidRecord
  ax: number
  ay: number
  sideChainCharge: -1 | 0 | 1
}) {
  const code = aa.threeLetter

  if (code === 'Gly') {
    return (
      <g>
        <line x1={ax} y1={ay} x2={ax} y2={ay + 52} stroke="var(--bond)" strokeWidth={2.6} strokeLinecap="round" />
        <text x={ax} y={ay + 72} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          H
        </text>
      </g>
    )
  }

  if (code === 'Ala') {
    return (
      <g>
        <line x1={ax} y1={ay} x2={ax} y2={ay + 52} stroke="var(--bond)" strokeWidth={2.6} strokeLinecap="round" />
        <text x={ax} y={ay + 74} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          CH₃
        </text>
      </g>
    )
  }

  if (code === 'Val') {
    return (
      <g>
        <line x1={ax} y1={ay} x2={ax} y2={ay + 36} stroke="var(--bond)" strokeWidth={2.6} />
        <text x={ax} y={ay + 52} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          CH
        </text>
        <line x1={ax - 14} y1={ay + 64} x2={ax - 44} y2={ay + 90} stroke="var(--bond)" strokeWidth={2.4} />
        <line x1={ax + 14} y1={ay + 64} x2={ax + 44} y2={ay + 90} stroke="var(--bond)" strokeWidth={2.4} />
        <text x={ax - 60} y={ay + 106} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          CH₃
        </text>
        <text x={ax + 60} y={ay + 106} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          CH₃
        </text>
      </g>
    )
  }

  if (code === 'Leu') {
    return (
      <g>
        <line x1={ax} y1={ay} x2={ax} y2={ay + 28} stroke="var(--bond)" strokeWidth={2.4} />
        <text x={ax} y={ay + 44} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          CH₂
        </text>
        <line x1={ax} y1={ay + 58} x2={ax} y2={ay + 82} stroke="var(--bond)" strokeWidth={2.4} />
        <text x={ax} y={ay + 98} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          CH
        </text>
        <line x1={ax - 14} y1={ay + 108} x2={ax - 44} y2={ay + 132} stroke="var(--bond)" strokeWidth={2.4} />
        <line x1={ax + 14} y1={ay + 108} x2={ax + 44} y2={ay + 132} stroke="var(--bond)" strokeWidth={2.4} />
        <text x={ax - 60} y={ay + 146} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          CH₃
        </text>
        <text x={ax + 60} y={ay + 146} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          CH₃
        </text>
      </g>
    )
  }

  if (code === 'Ile') {
    return (
      <g>
        <line x1={ax} y1={ay} x2={ax} y2={ay + 34} stroke="var(--bond)" strokeWidth={2.4} />
        <text x={ax} y={ay + 50} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          CH
        </text>
        {/* Left methyl branch */}
        <line x1={ax - 18} y1={ay + 50} x2={ax - 52} y2={ay + 50} stroke="var(--bond)" strokeWidth={2.4} />
        <text x={ax - 74} y={ay + 50} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          CH₃
        </text>
        {/* Down ethyl branch */}
        <line x1={ax} y1={ay + 64} x2={ax} y2={ay + 92} stroke="var(--bond)" strokeWidth={2.4} />
        <text x={ax} y={ay + 108} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          CH₂
        </text>
        <line x1={ax + 18} y1={ay + 114} x2={ax + 48} y2={ay + 132} stroke="var(--bond)" strokeWidth={2.4} />
        <text x={ax + 70} y={ay + 142} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          CH₃
        </text>
      </g>
    )
  }

  if (code === 'Ser') {
    return (
      <g>
        <line x1={ax} y1={ay} x2={ax} y2={ay + 34} stroke="var(--bond)" strokeWidth={2.6} />
        <text x={ax} y={ay + 50} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          CH₂
        </text>
        <line x1={ax} y1={ay + 66} x2={ax} y2={ay + 96} stroke="var(--bond)" strokeWidth={2.6} />
        <text x={ax} y={ay + 114} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
          OH
        </text>
      </g>
    )
  }

  if (code === 'Thr') {
    return (
      <g>
        <line x1={ax} y1={ay} x2={ax} y2={ay + 34} stroke="var(--bond)" strokeWidth={2.6} />
        <text x={ax} y={ay + 50} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          CH
        </text>
        <line x1={ax - 14} y1={ay + 62} x2={ax - 44} y2={ay + 88} stroke="var(--bond)" strokeWidth={2.4} />
        <line x1={ax + 14} y1={ay + 62} x2={ax + 44} y2={ay + 88} stroke="var(--bond)" strokeWidth={2.4} />
        <text x={ax - 60} y={ay + 104} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
          OH
        </text>
        <text x={ax + 62} y={ay + 104} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          CH₃
        </text>
      </g>
    )
  }

  if (code === 'Cys') {
    const isDeprot = sideChainCharge === -1
    return (
      <g>
        <line x1={ax} y1={ay} x2={ax} y2={ay + 34} stroke="var(--bond)" strokeWidth={2.6} />
        <text x={ax} y={ay + 50} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          CH₂
        </text>
        <line x1={ax} y1={ay + 66} x2={ax} y2={ay + 96} stroke="var(--bond)" strokeWidth={2.6} />
        <text x={ax} y={ay + 114} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={700} fontFamily={FONT} fill="var(--atom-s)">
          {isDeprot ? 'S' : 'SH'}
        </text>
        {isDeprot && <FormalChargeBadge cx={ax + 24} cy={ay + 102} sign="−" tone="anion" />}
      </g>
    )
  }

  if (code === 'Met') {
    return (
      <g>
        <line x1={ax} y1={ay} x2={ax} y2={ay + 24} stroke="var(--bond)" strokeWidth={2.4} />
        <text x={ax} y={ay + 38} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          CH₂
        </text>
        <line x1={ax} y1={ay + 52} x2={ax} y2={ay + 74} stroke="var(--bond)" strokeWidth={2.4} />
        <text x={ax} y={ay + 88} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          CH₂
        </text>
        <line x1={ax} y1={ay + 102} x2={ax} y2={ay + 124} stroke="var(--bond)" strokeWidth={2.4} />
        <text x={ax} y={ay + 138} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--atom-s)">
          S
        </text>
        <line x1={ax + 14} y1={ay + 140} x2={ax + 44} y2={ay + 150} stroke="var(--bond)" strokeWidth={2.4} />
        <text x={ax + 68} y={ay + 152} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          CH₃
        </text>
      </g>
    )
  }

  if (code === 'Asp' || code === 'Asn') {
    const isAsp = code === 'Asp'
    const isDeprot = isAsp && sideChainCharge === -1
    return (
      <g>
        <line x1={ax} y1={ay} x2={ax} y2={ay + 30} stroke="var(--bond)" strokeWidth={2.4} />
        <text x={ax} y={ay + 44} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          CH₂
        </text>
        <line x1={ax} y1={ay + 58} x2={ax} y2={ay + 84} stroke="var(--bond)" strokeWidth={2.4} />
        <text x={ax} y={ay + 98} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          C
        </text>
        {/* =O left-down */}
        <line x1={ax - 12} y1={ay + 105} x2={ax - 38} y2={ay + 124} stroke="var(--bond)" strokeWidth={2.2} />
        <line x1={ax - 16} y1={ay + 112} x2={ax - 42} y2={ay + 131} stroke="var(--bond)" strokeWidth={2.2} />
        <text x={ax - 54} y={ay + 136} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
          O
        </text>
        {/* -OH / -O- / -NH2 right-down */}
        <line x1={ax + 12} y1={ay + 106} x2={ax + 40} y2={ay + 126} stroke="var(--bond)" strokeWidth={2.4} />
        <text
          x={ax + 60}
          y={ay + 136}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={18}
          fontWeight={700}
          fontFamily={FONT}
          fill={isAsp ? 'var(--atom-o)' : 'var(--atom-n)'}
        >
          {isAsp ? (isDeprot ? 'O' : 'OH') : 'NH₂'}
        </text>
        {isDeprot && <FormalChargeBadge cx={ax + 84} cy={ay + 122} sign="−" tone="anion" />}
      </g>
    )
  }

  if (code === 'Glu' || code === 'Gln') {
    const isGlu = code === 'Glu'
    const isDeprot = isGlu && sideChainCharge === -1
    return (
      <g>
        <line x1={ax} y1={ay} x2={ax} y2={ay + 22} stroke="var(--bond)" strokeWidth={2.4} />
        <text x={ax} y={ay + 36} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          CH₂
        </text>
        <line x1={ax} y1={ay + 50} x2={ax} y2={ay + 70} stroke="var(--bond)" strokeWidth={2.4} />
        <text x={ax} y={ay + 84} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          CH₂
        </text>
        <line x1={ax} y1={ay + 98} x2={ax} y2={ay + 116} stroke="var(--bond)" strokeWidth={2.4} />
        <text x={ax} y={ay + 128} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          C
        </text>
        <line x1={ax - 12} y1={ay + 134} x2={ax - 38} y2={ay + 148} stroke="var(--bond)" strokeWidth={2.2} />
        <line x1={ax - 16} y1={ay + 141} x2={ax - 42} y2={ay + 155} stroke="var(--bond)" strokeWidth={2.2} />
        <text x={ax - 56} y={ay + 158} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
          O
        </text>
        <line x1={ax + 12} y1={ay + 134} x2={ax + 40} y2={ay + 148} stroke="var(--bond)" strokeWidth={2.4} />
        <text
          x={ax + 62}
          y={ay + 158}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={18}
          fontWeight={700}
          fontFamily={FONT}
          fill={isGlu ? 'var(--atom-o)' : 'var(--atom-n)'}
        >
          {isGlu ? (isDeprot ? 'O' : 'OH') : 'NH₂'}
        </text>
        {isDeprot && <FormalChargeBadge cx={ax + 86} cy={ay + 146} sign="−" tone="anion" />}
      </g>
    )
  }

  if (code === 'Lys') {
    const isProt = sideChainCharge === 1
    // 4-carbon skeletal zigzag ending at NH3+ / NH2
    const pts: [number, number][] = [
      [ax, ay],
      [ax + 30, ay + 24],
      [ax, ay + 52],
      [ax + 30, ay + 80],
      [ax, ay + 110],
      [ax, ay + 138],
    ]
    return (
      <g>
        <polyline
          points={pts.map((p) => `${p[0]},${p[1]}`).join(' ')}
          fill="none"
          stroke="var(--bond)"
          strokeWidth={2.6}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <text x={ax - 42} y={ay + 66} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
          (CH₂)₄
        </text>
        <text x={ax} y={ay + 156} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
          {isProt ? 'NH₃' : 'NH₂'}
        </text>
        {isProt && <FormalChargeBadge cx={ax + 36} cy={ay + 146} sign="+" tone="cation" />}
      </g>
    )
  }

  if (code === 'Arg') {
    const isProt = sideChainCharge === 1
    // (CH2)3 zigzag -> NH -> C(=NH2+)NH2
    const pts: [number, number][] = [
      [ax, ay],
      [ax + 26, ay + 22],
      [ax, ay + 44],
      [ax + 26, ay + 66],
      [ax, ay + 90],
    ]
    return (
      <g>
        <polyline
          points={pts.map((p) => `${p[0]},${p[1]}`).join(' ')}
          fill="none"
          stroke="var(--bond)"
          strokeWidth={2.4}
          strokeLinejoin="round"
        />
        <text x={ax - 38} y={ay + 46} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
          (CH₂)₃
        </text>
        <text x={ax} y={ay + 108} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
          NH
        </text>
        <line x1={ax} y1={ay + 122} x2={ax} y2={ay + 144} stroke="var(--bond)" strokeWidth={2.4} />
        <text x={ax} y={ay + 158} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          C
        </text>
        {/* =NH2+ or =NH to left */}
        <line x1={ax - 14} y1={ay + 154} x2={ax - 46} y2={ay + 154} stroke="var(--bond)" strokeWidth={2.2} />
        <line x1={ax - 14} y1={ay + 162} x2={ax - 46} y2={ay + 162} stroke="var(--bond)" strokeWidth={2.2} />
        <text x={ax - 70} y={ay + 158} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
          {isProt ? 'H₂N' : 'HN'}
        </text>
        {isProt && <FormalChargeBadge cx={ax - 104} cy={ay + 146} sign="+" tone="cation" />}
        {/* -NH2 to right */}
        <line x1={ax + 14} y1={ay + 158} x2={ax + 46} y2={ay + 158} stroke="var(--bond)" strokeWidth={2.4} />
        <text x={ax + 70} y={ay + 158} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
          NH₂
        </text>
      </g>
    )
  }

  if (code === 'Phe' || code === 'Tyr') {
    const isTyr = code === 'Tyr'
    const isDeprot = isTyr && sideChainCharge === -1
    const ringCy = ay + 94
    const r = 34
    const verts = regularPolygonPoints(ax, ringCy, r, 6, -90)
    return (
      <g>
        <line x1={ax} y1={ay} x2={ax} y2={ay + 22} stroke="var(--bond)" strokeWidth={2.4} />
        <text x={ax} y={ay + 36} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          CH₂
        </text>
        <line x1={ax} y1={ay + 48} x2={ax} y2={ringCy - r} stroke="var(--bond)" strokeWidth={2.4} />
        <polygon
          points={verts.map((v) => `${v[0].toFixed(1)},${v[1].toFixed(1)}`).join(' ')}
          fill="var(--surface-raised)"
          stroke="var(--fg)"
          strokeWidth={2.3}
          strokeLinejoin="round"
        />
        <circle cx={ax} cy={ringCy} r={r * 0.56} fill="none" stroke="var(--fg)" strokeWidth={1.6} />
        {isTyr && (
          <g>
            <line x1={ax} y1={ringCy + r} x2={ax} y2={ringCy + r + 18} stroke="var(--bond)" strokeWidth={2.4} />
            <text x={ax} y={ringCy + r + 32} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
              {isDeprot ? 'O' : 'OH'}
            </text>
            {isDeprot && <FormalChargeBadge cx={ax + 24} cy={ringCy + r + 24} sign="−" tone="anion" />}
          </g>
        )}
      </g>
    )
  }

  if (code === 'His') {
    const isProt = sideChainCharge === 1
    // 5-membered imidazole ring anchored at C4 (top)
    const c4: [number, number] = [ax, ay + 62]
    const n3: [number, number] = [ax + 36, ay + 88]
    const c2: [number, number] = [ax + 22, ay + 130]
    const n1: [number, number] = [ax - 22, ay + 130]
    const c5: [number, number] = [ax - 36, ay + 88]
    const ring = [c4, n3, c2, n1, c5]
    return (
      <g>
        <line x1={ax} y1={ay} x2={ax} y2={ay + 22} stroke="var(--bond)" strokeWidth={2.4} />
        <text x={ax} y={ay + 36} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          CH₂
        </text>
        <line x1={ax} y1={ay + 48} x2={c4[0]} y2={c4[1]} stroke="var(--bond)" strokeWidth={2.4} />
        <polygon
          points={ring.map((p) => `${p[0]},${p[1]}`).join(' ')}
          fill="var(--surface-raised)"
          stroke="var(--fg)"
          strokeWidth={2.3}
          strokeLinejoin="round"
        />
        {/* Inner double bonds: C4=C5 and C2=N3 */}
        <line x1={c4[0] - 4} y1={c4[1] + 9} x2={c5[0] + 7} y2={c5[1] + 2} stroke="var(--fg)" strokeWidth={1.8} />
        <line x1={c2[0] - 5} y1={c2[1] - 6} x2={n3[0] - 7} y2={n3[1] + 2} stroke="var(--fg)" strokeWidth={1.8} />

        {/* N1 (NH) */}
        <circle cx={n1[0]} cy={n1[1]} r={15} fill="var(--surface)" />
        <text x={n1[0]} y={n1[1]} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
          NH
        </text>

        {/* N3 (N or NH+) */}
        <circle cx={n3[0]} cy={n3[1]} r={15} fill="var(--surface)" />
        <text x={n3[0]} y={n3[1]} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
          {isProt ? 'NH' : 'N'}
        </text>
        {isProt && <FormalChargeBadge cx={n3[0] + 24} cy={n3[1] - 12} sign="+" tone="cation" />}
      </g>
    )
  }

  if (code === 'Trp') {
    // Indole bicyclic ring: pyrrole fused to benzene on C3a-C7a
    const c3: [number, number] = [ax - 12, ay + 64]
    const c2: [number, number] = [ax - 48, ay + 88]
    const n1: [number, number] = [ax - 34, ay + 130]
    const c7a: [number, number] = [ax + 12, ay + 130]
    const c3a: [number, number] = [ax + 26, ay + 88]
    const c4: [number, number] = [ax + 64, ay + 66]
    const c5: [number, number] = [ax + 98, ay + 88]
    const c6: [number, number] = [ax + 98, ay + 130]
    const c7: [number, number] = [ax + 64, ay + 152]

    return (
      <g>
        <line x1={ax} y1={ay} x2={ax} y2={ay + 22} stroke="var(--bond)" strokeWidth={2.4} />
        <text x={ax} y={ay + 36} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          CH₂
        </text>
        <line x1={ax - 4} y1={ay + 48} x2={c3[0]} y2={c3[1]} stroke="var(--bond)" strokeWidth={2.4} />

        {/* Pyrrole + Benzene polygons */}
        <polygon
          points={[c3, c2, n1, c7a, c3a].map((p) => `${p[0]},${p[1]}`).join(' ')}
          fill="var(--surface-raised)"
          stroke="var(--fg)"
          strokeWidth={2.2}
          strokeLinejoin="round"
        />
        <polygon
          points={[c3a, c4, c5, c6, c7, c7a].map((p) => `${p[0]},${p[1]}`).join(' ')}
          fill="var(--surface-raised)"
          stroke="var(--fg)"
          strokeWidth={2.2}
          strokeLinejoin="round"
        />
        {/* Double bond inside pyrrole (C2=C3) & aromatic circle inside benzene */}
        <line x1={c3[0] - 4} y1={c3[1] + 9} x2={c2[0] + 6} y2={c2[1] + 3} stroke="var(--fg)" strokeWidth={1.8} />
        <circle cx={(c3a[0] + c5[0]) / 2} cy={(c4[1] + c7[1]) / 2} r={20} fill="none" stroke="var(--fg)" strokeWidth={1.6} />

        {/* Indole NH */}
        <circle cx={n1[0]} cy={n1[1]} r={15} fill="var(--surface)" />
        <text x={n1[0]} y={n1[1]} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
          NH
        </text>
      </g>
    )
  }

  return null
}

function ProlineIonicView({
  snapshot,
  lastReagent,
}: {
  snapshot: IonisationSnapshot
  lastReagent: ReagentAction
}) {
  const isNhProt = snapshot.alphaNhCharge === 1
  const isCoohDeprot = snapshot.alphaCoohCharge === -1
  const cx = 236
  const cy = 148
  const nPos: [number, number] = [150, 148]
  const c2: [number, number] = [128, 220]
  const c3: [number, number] = [184, 266]
  const c4: [number, number] = [246, 220]

  return (
    <g>
      {/* Pyrrolidine ring */}
      <polygon
        points={`${cx},${cy} ${nPos[0]},${nPos[1]} ${c2[0]},${c2[1]} ${c3[0]},${c3[1]} ${c4[0]},${c4[1]}`}
        fill="var(--caution-soft)"
        fillOpacity={0.5}
        stroke="var(--bond)"
        strokeWidth={2.6}
        strokeLinejoin="round"
      />
      <text x={184} y={214} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--caution)">
        (CH₂)₃
      </text>

      {/* C-alpha */}
      <circle cx={cx} cy={cy} r={21} fill="var(--surface)" stroke="var(--accent)" strokeWidth={1.8} />
      <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        CH
      </text>
      <text x={cx} y={cy - 34} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
        Cα
      </text>

      {/* Secondary amine inside ring */}
      <rect x={nPos[0] - 32} y={nPos[1] - 18} width={64} height={36} rx={12} fill="var(--surface)" />
      <text x={nPos[0]} y={nPos[1]} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
        {isNhProt ? 'NH₂' : 'NH'}
      </text>
      {isNhProt ? (
        <FormalChargeBadge cx={nPos[0] - 28} cy={nPos[1] - 22} sign="+" tone="cation" />
      ) : (
        <g>
          <circle cx={nPos[0] - 34} cy={nPos[1] - 6} r={3} fill="var(--lone-pair-edge)" />
          <circle cx={nPos[0] - 34} cy={nPos[1] + 6} r={3} fill="var(--lone-pair-edge)" />
        </g>
      )}

      {/* Carboxyl group on right */}
      <line x1={cx + 22} y1={cy} x2={326} y2={cy} stroke="var(--bond)" strokeWidth={2.6} />
      <text x={344} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        C
      </text>
      <line x1={339} y1={cy - 18} x2={339} y2={cy - 50} stroke="var(--bond)" strokeWidth={2.4} />
      <line x1={349} y1={cy - 18} x2={349} y2={cy - 50} stroke="var(--bond)" strokeWidth={2.4} />
      <text x={344} y={cy - 68} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
        O
      </text>
      <line x1={362} y1={cy} x2={408} y2={cy} stroke="var(--bond)" strokeWidth={2.6} />
      <text
        x={428}
        y={cy}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={19}
        fontWeight={700}
        fontFamily={FONT}
        fill={isCoohDeprot ? 'var(--atom-o)' : 'var(--acid)'}
      >
        {isCoohDeprot ? 'O' : 'OH'}
      </text>
      {isCoohDeprot && <FormalChargeBadge cx={452} cy={cy - 22} sign="−" tone="anion" />}

      {/* Reagent curved arrow */}
      {lastReagent === 'acid' && (
        <g>
          <circle cx={478} cy={204} r={17} fill="var(--caution-soft)" stroke="var(--acid)" strokeWidth={1.6} />
          <text x={478} y={204} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--acid)">
            H⁺
          </text>
          {isCoohDeprot ? (
            <path d="M 436 164 Q 454 176 466 188" fill="none" stroke="var(--e-arrow)" strokeWidth={2.2} markerEnd="url(#sim-arrow-e)" />
          ) : (
            <text x={478} y={236} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--acid)">
              captured
            </text>
          )}
        </g>
      )}
      {lastReagent === 'base' && (
        <g>
          <rect x={34} y={190} width={56} height={34} rx={17} fill="var(--accent-soft)" stroke="var(--base)" strokeWidth={1.6} />
          <text x={62} y={207} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--base)">
            OH⁻
          </text>
          {isNhProt ? (
            <path d="M 84 190 Q 104 174 126 164" fill="none" stroke="var(--e-arrow)" strokeWidth={2.2} markerEnd="url(#sim-arrow-e)" />
          ) : (
            <text x={62} y={240} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--base)">
              → H₂O
            </text>
          )}
        </g>
      )}

      <text x={270} y={322} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
        Cyclic secondary amine (Footnote a: entire pyrrolidine structure)
      </text>
    </g>
  )
}

function IonicView({
  aa,
  snapshot,
  lastReagent,
}: {
  aa: AminoAcidRecord
  snapshot: IonisationSnapshot
  lastReagent: ReagentAction
}) {
  if (aa.threeLetter === 'Pro') {
    return <ProlineIonicView snapshot={snapshot} lastReagent={lastReagent} />
  }

  const cx = 232
  const cy = 132
  const isNhProt = snapshot.alphaNhCharge === 1
  const isCoohDeprot = snapshot.alphaCoohCharge === -1

  return (
    <g>
      {/* Hydration bubbles when in zwitterion state */}
      {snapshot.isZwitterion && (
        <g>
          <line x1={74} y1={94} x2={98} y2={114} stroke="var(--liquid-edge)" strokeWidth={2} strokeDasharray="4 3" />
          <rect x={22} y={62} width={68} height={32} rx={16} fill="var(--liquid)" stroke="var(--liquid-edge)" strokeWidth={1.3} />
          <text x={56} y={78} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
            H₂O
          </text>

          <line x1={462} y1={94} x2={438} y2={114} stroke="var(--liquid-edge)" strokeWidth={2} strokeDasharray="4 3" />
          <rect x={450} y={62} width={68} height={32} rx={16} fill="var(--liquid)" stroke="var(--liquid-edge)" strokeWidth={1.3} />
          <text x={484} y={78} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
            H₂O
          </text>
        </g>
      )}

      {/* Alpha-amino on left */}
      <line x1={cx - 22} y1={cy} x2={156} y2={cy} stroke="var(--bond)" strokeWidth={2.6} />
      <text x={126} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
        {isNhProt ? 'H₃N' : 'H₂N'}
      </text>
      {isNhProt ? (
        <FormalChargeBadge cx={154} cy={cy - 22} sign="+" tone="cation" />
      ) : (
        <g>
          <circle cx={90} cy={cy - 6} r={3} fill="var(--lone-pair-edge)" />
          <circle cx={90} cy={cy + 6} r={3} fill="var(--lone-pair-edge)" />
        </g>
      )}

      {/* C-alpha */}
      <circle cx={cx} cy={cy} r={21} fill="var(--surface)" stroke="var(--accent)" strokeWidth={1.8} />
      <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        CH
      </text>
      <text x={cx} y={cy - 34} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
        Cα
      </text>

      {/* Alpha-carboxyl on right */}
      <line x1={cx + 22} y1={cy} x2={326} y2={cy} stroke="var(--bond)" strokeWidth={2.6} />
      <text x={344} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        C
      </text>
      <line x1={339} y1={cy - 18} x2={339} y2={cy - 48} stroke="var(--bond)" strokeWidth={2.4} />
      <line x1={349} y1={cy - 18} x2={349} y2={cy - 48} stroke="var(--bond)" strokeWidth={2.4} />
      <text x={344} y={cy - 66} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
        O
      </text>
      <line x1={362} y1={cy} x2={406} y2={cy} stroke="var(--bond)" strokeWidth={2.6} />
      <text
        x={428}
        y={cy}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={19}
        fontWeight={700}
        fontFamily={FONT}
        fill={isCoohDeprot ? 'var(--atom-o)' : 'var(--acid)'}
      >
        {isCoohDeprot ? 'O' : 'OH'}
      </text>
      {isCoohDeprot && <FormalChargeBadge cx={452} cy={cy - 22} sign="−" tone="anion" />}

      {/* Reagent shift curved arrow */}
      {lastReagent === 'acid' && (
        <g>
          <circle cx={484} cy={190} r={17} fill="var(--caution-soft)" stroke="var(--acid)" strokeWidth={1.6} />
          <text x={484} y={190} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--acid)">
            H⁺
          </text>
          {isCoohDeprot ? (
            <path d="M 436 148 Q 456 160 470 174" fill="none" stroke="var(--e-arrow)" strokeWidth={2.2} markerEnd="url(#sim-arrow-e)" />
          ) : (
            <text x={484} y={222} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--acid)">
              captured
            </text>
          )}
        </g>
      )}
      {lastReagent === 'base' && (
        <g>
          <rect x={28} y={176} width={56} height={34} rx={17} fill="var(--accent-soft)" stroke="var(--base)" strokeWidth={1.6} />
          <text x={56} y={193} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--base)">
            OH⁻
          </text>
          {isNhProt ? (
            <path d="M 76 174 Q 94 158 110 148" fill="none" stroke="var(--e-arrow)" strokeWidth={2.2} markerEnd="url(#sim-arrow-e)" />
          ) : (
            <text x={56} y={226} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--base)">
              → H₂O
            </text>
          )}
        </g>
      )}

      {/* Side chain R anchored below C-alpha */}
      <SideChainSvg
        aa={aa}
        ax={cx}
        ay={cy + 22}
        sideChainCharge={snapshot.sideChainCharge}
      />
    </g>
  )
}

function FischerView({
  aa,
  snapshot,
}: {
  aa: AminoAcidRecord
  snapshot: IonisationSnapshot
}) {
  const isNhProt = snapshot.alphaNhCharge === 1
  const isCoohDeprot = snapshot.alphaCoohCharge === -1
  const nhLabel = isNhProt ? 'H₃N⁺' : 'H₂N'
  const coohLabel = isCoohDeprot ? 'COO⁻' : 'COOH'

  if (!aa.opticallyActive) {
    // Glycine with mirror symmetry plane
    const lx = 148
    const rx = 392
    const cy = 190
    return (
      <g>
        {/* Left Glycine Fischer cross */}
        <line x1={lx} y1={134} x2={lx} y2={246} stroke="var(--bond)" strokeWidth={2.6} />
        <line x1={lx - 54} y1={cy} x2={lx + 54} y2={cy} stroke="var(--bond)" strokeWidth={2.6} />
        <circle cx={lx} cy={cy} r={16} fill="var(--surface)" stroke="var(--accent)" strokeWidth={1.8} />
        <text x={lx} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
          Cα
        </text>
        <text x={lx} y={116} textAnchor="middle" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
          {coohLabel}
        </text>
        <text x={lx} y={270} textAnchor="middle" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          H
        </text>
        <text x={lx - 78} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
          {nhLabel}
        </text>
        <text x={lx + 72} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          H
        </text>

        {/* Mirror symmetry plane */}
        <text x={270} y={84} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fwd)">
          Mirror plane (σ)
        </text>
        <line x1={270} y1={96} x2={270} y2={288} stroke="var(--fwd)" strokeWidth={2.2} strokeDasharray="6 4" />

        {/* Reflected Glycine */}
        <line x1={rx} y1={134} x2={rx} y2={246} stroke="var(--bond)" strokeWidth={2.6} />
        <line x1={rx - 54} y1={cy} x2={rx + 54} y2={cy} stroke="var(--bond)" strokeWidth={2.6} />
        <circle cx={rx} cy={cy} r={16} fill="var(--surface)" stroke="var(--accent)" strokeWidth={1.8} />
        <text x={rx} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
          Cα
        </text>
        <text x={rx} y={116} textAnchor="middle" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
          {coohLabel}
        </text>
        <text x={rx} y={270} textAnchor="middle" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          H
        </text>
        <text x={rx - 72} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          H
        </text>
        <text x={rx + 78} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
          {isNhProt ? 'NH₃⁺' : 'NH₂'}
        </text>

        <text x={270} y={322} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fwd)">
          Superposable onto mirror image (2 identical H ligands)
        </text>
      </g>
    )
  }

  if (aa.threeLetter === 'Pro') {
    const cx = 270
    const cy = 166
    return (
      <g>
        {/* Table 10.2 Footnote a Proline Fischer layout */}
        <polygon
          points={`${cx},${cy} 194,${cy} 174,234 226,274 282,234`}
          fill="var(--caution-soft)"
          fillOpacity={0.55}
          stroke="var(--bond)"
          strokeWidth={2.6}
          strokeLinejoin="round"
        />
        <line x1={cx} y1={114} x2={cx} y2={cy} stroke="var(--bond)" strokeWidth={2.6} />
        <line x1={cx} y1={cy} x2={342} y2={cy} stroke="var(--bond)" strokeWidth={2.6} />

        <circle cx={cx} cy={cy} r={16} fill="var(--surface)" stroke="var(--accent)" strokeWidth={1.8} />
        <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
          Cα
        </text>

        <text x={cx} y={96} textAnchor="middle" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
          {isCoohDeprot ? 'COO⁻ᵃ' : 'COOHᵃ'}
        </text>
        <text x={360} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          H
        </text>

        <rect x={156} y={cy - 18} width={66} height={36} rx={12} fill="var(--surface)" />
        <text x={189} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
          {isNhProt ? 'H₂N⁺' : 'HN'}
        </text>
        <text x={228} y={228} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--caution)">
          (CH₂)₃
        </text>
        <text x={270} y={320} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
          Table 10.2 Footnote a: entire cyclic structure shown (L-Proline)
        </text>
      </g>
    )
  }

  // Standard 18 chiral L-amino acids: COOH/COO- top, H2N/H3N+ left, H right, R bottom
  const cx = 250
  const cy = 148
  return (
    <g>
      <line x1={cx} y1={104} x2={cx} y2={cy + 20} stroke="var(--bond)" strokeWidth={2.6} />
      <line x1={cx - 64} y1={cy} x2={cx + 64} y2={cy} stroke="var(--bond)" strokeWidth={2.6} />

      <circle cx={cx} cy={cy} r={16} fill="var(--surface)" stroke="var(--accent)" strokeWidth={1.8} />
      <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
        Cα
      </text>

      <text x={cx} y={88} textAnchor="middle" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
        {coohLabel}
      </text>

      <rect x={cx - 134} y={cy - 18} width={68} height={36} rx={18} fill="var(--accent-soft)" stroke="var(--atom-n)" strokeWidth={1.6} />
      <text x={cx - 100} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
        {nhLabel}
      </text>

      <text x={cx + 82} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        H
      </text>

      <text x={cx - 100} y={cy + 36} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fwd)">
        Left → L-form
      </text>

      {/* Bottom R group */}
      <SideChainSvg
        aa={aa}
        ax={cx}
        ay={cy + 20}
        sideChainCharge={snapshot.sideChainCharge}
      />
    </g>
  )
}

export function AminoAcidStructureSvg({
  aa,
  snapshot,
  viewMode,
  lastReagent,
  className,
}: AminoAcidStructureSvgProps) {
  const statusPill =
    viewMode === 'fischer'
      ? aa.opticallyActive
        ? 'L-Configuration (Chiral)'
        : 'Achiral (Optically inactive)'
      : snapshot.speciesLabel

  const statusColor =
    viewMode === 'fischer'
      ? aa.opticallyActive
        ? 'var(--accent)'
        : 'var(--fwd)'
      : snapshot.dominantNetCharge >= 1
        ? 'var(--acid)'
        : snapshot.dominantNetCharge <= -1
          ? 'var(--base)'
          : 'var(--accent)'

  const bottomBanner =
    viewMode === 'fischer'
      ? aa.opticallyActive
        ? 'Chiral / Optically active (L-form): 4 distinct groups on Cα'
        : 'Achiral / Optically inactive: symmetric Cα with two H atoms'
      : snapshot.isZwitterion
        ? 'Zwitterion: dipolar (+ / −) crystal lattice & H₂O hydration shell'
        : `pH ${snapshot.pH.toFixed(1)}: ${snapshot.speciesLabel} (${snapshot.alphaNhLabel}, ${snapshot.alphaCoohLabel})`

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`${aa.name} in ${viewMode === 'ionic' ? 'ionic and zwitterion' : 'Fischer L-projection'} view`}
      className={className}
      data-testid="amino-acid-structure-svg"
    >
      <defs>
        <marker
          id="sim-arrow-e"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--e-arrow)" />
        </marker>
      </defs>

      {/* Top header */}
      <text x={18} y={30} fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        {`${aa.printedName} (${aa.threeLetter}, ${aa.oneLetter})`}
      </text>
      <text x={W - 18} y={30} textAnchor="end" fontSize={16} fontWeight={700} fontFamily={FONT} fill={statusColor}>
        {statusPill}
      </text>
      <line x1={16} y1={46} x2={W - 16} y2={46} stroke="var(--border)" strokeWidth={1.5} />

      {viewMode === 'ionic' ? (
        <IonicView aa={aa} snapshot={snapshot} lastReagent={lastReagent} />
      ) : (
        <FischerView aa={aa} snapshot={snapshot} />
      )}

      {/* Bottom status bar */}
      <rect x={16} y={362} width={W - 32} height={42} rx={10} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.2} />
      <text x={W / 2} y={388} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
        {bottomBanner}
      </text>
    </svg>
  )
}
