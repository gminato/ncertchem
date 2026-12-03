'use client'

import { BenzeneRing, CurvedArrow, benzeneVertices, deltaText } from '@/components/organic'
import { DIAZONIUM_RESONANCE_STEP_COUNT, getDiazoniumResonanceStep } from './resonance-steps'

export interface DiazoniumResonanceStabilityProps {
  /** 0-based Step index from Scrolly. */
  step: number
  reducedMotion: boolean
}

const W = 600
const H = 490

const FG = 'var(--fg)'
const MUTED = 'var(--fg-muted)'
const SURFACE = 'var(--surface)'
const RAISED = 'var(--surface-raised)'
const BORDER = 'var(--border)'
const ACCENT = 'var(--accent)'
const ACCENT_SOFT = 'var(--accent-soft)'
const N_TONE = 'var(--atom-n)'
const SUCCESS = 'var(--success)'
const SUCCESS_SOFT = 'var(--success-soft)'
const CAUTION = 'var(--caution)'
const CAUTION_SOFT = 'var(--caution-soft)'
const D_PLUS = 'var(--delta-plus)'
const D_MINUS = 'var(--delta-minus)'
const HIGHLIGHT = 'var(--highlight)'

/** Ring with explicit double-bond edges (0: 1=2, 1: 2=3, 2: 3=4, 3: 4=5, 4: 5=6, 5: 6=1). */
function PartialDoubleRing({
  cx,
  cy,
  r,
  doubleEdges,
}: {
  cx: number
  cy: number
  r: number
  doubleEdges: readonly number[]
}) {
  const verts = benzeneVertices(r).map((p) => ({ x: cx + p.x, y: cy + p.y }))
  const dblSet = new Set(doubleEdges)

  const innerLine = (i: number) => {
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
    const off = 8.5
    const shrink = 0.15
    return {
      x1: p.x + dx * shrink + nx * off,
      y1: p.y + dy * shrink + ny * off,
      x2: q.x - dx * shrink + nx * off,
      y2: q.y - dy * shrink + ny * off,
    }
  }

  return (
    <g>
      <polygon
        points={verts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}
        fill="none"
        stroke={FG}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      {verts.map((_, i) => {
        if (!dblSet.has(i)) return null
        const l = innerLine(i)
        return (
          <line
            key={`dbl-${i}`}
            x1={l.x1}
            y1={l.y1}
            x2={l.x2}
            y2={l.y2}
            stroke={FG}
            strokeWidth={2.1}
            strokeLinecap="round"
          />
        )
      })}
    </g>
  )
}

function LonePairDots({ x, y, horizontal = true }: { x: number; y: number; horizontal?: boolean }) {
  const dx = horizontal ? 4.2 : 0
  const dy = horizontal ? 0 : 4.2
  return (
    <g fill={ACCENT}>
      <circle cx={x - dx} cy={y - dy} r={2.4} />
      <circle cx={x + dx} cy={y + dy} r={2.4} />
    </g>
  )
}

function FormalBadge({
  x,
  y,
  sign,
  tone,
}: {
  x: number
  y: number
  sign: '+' | '−'
  tone: string
}) {
  return (
    <g>
      <circle cx={x} cy={y} r={10.5} fill={SURFACE} stroke={tone} strokeWidth={1.6} />
      <text
        x={x}
        y={y}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={16}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill={tone}
      >
        {sign}
      </text>
    </g>
  )
}

function PositiveSite({ x, y, badgeX, badgeY }: { x: number; y: number; badgeX: number; badgeY: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={13} fill={HIGHLIGHT} />
      <FormalBadge x={badgeX} y={badgeY} sign="+" tone={D_PLUS} />
    </g>
  )
}

function ResonanceHarpoons({ x, y }: { x: number; y: number }) {
  return (
    <g stroke={MUTED} fill={MUTED} strokeWidth={2}>
      <line x1={x - 22} y1={y} x2={x + 22} y2={y} strokeLinecap="round" />
      <polygon points={`${x - 26},${y} ${x - 14},${y - 5.5} ${x - 14},${y + 5.5}`} stroke="none" />
      <polygon points={`${x + 26},${y} ${x + 14},${y - 5.5} ${x + 14},${y + 5.5}`} stroke="none" />
    </g>
  )
}

/** Vertical -N+#N: group sitting on top vertex (cx, yTop) for Contributor I. */
function TripleDiazoniumTop({
  cx,
  yTop,
  bondLen = 30,
  nGap = 34,
  chargeSide = 'left',
}: {
  cx: number
  yTop: number
  bondLen?: number
  nGap?: number
  chargeSide?: 'left' | 'right'
}) {
  const yN1 = yTop - bondLen - 12
  const yN2 = yN1 - nGap - 22
  const plusX = chargeSide === 'left' ? cx - 22 : cx + 22
  return (
    <g>
      <line x1={cx} y1={yTop} x2={cx} y2={yTop - bondLen} stroke={FG} strokeWidth={2.5} strokeLinecap="round" />
      <text
        x={cx}
        y={yN1}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={18}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill={N_TONE}
      >
        N
      </text>
      <FormalBadge x={plusX} y={yN1} sign="+" tone={D_PLUS} />

      {/* N≡N triple bond */}
      <line x1={cx - 5} y1={yN1 - 12} x2={cx - 5} y2={yN2 + 12} stroke={FG} strokeWidth={2} strokeLinecap="round" />
      <line x1={cx} y1={yN1 - 12} x2={cx} y2={yN2 + 12} stroke={FG} strokeWidth={2.2} strokeLinecap="round" />
      <line x1={cx + 5} y1={yN1 - 12} x2={cx + 5} y2={yN2 + 12} stroke={FG} strokeWidth={2} strokeLinecap="round" />

      <text
        x={cx}
        y={yN2}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={18}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill={N_TONE}
      >
        N
      </text>
      <LonePairDots x={cx} y={yN2 - 16} horizontal />
    </g>
  )
}

/** Vertical =N+=N- group sitting on top vertex (cx, yTop) for Contributors II, III, IV. */
function DoubleDiazoniumTop({
  cx,
  yTop,
  bondLen = 30,
  nGap = 32,
}: {
  cx: number
  yTop: number
  bondLen?: number
  nGap?: number
}) {
  const yN1 = yTop - bondLen - 12
  const yN2 = yN1 - nGap - 22
  return (
    <g>
      {/* C=N double bond */}
      <line x1={cx - 3.2} y1={yTop} x2={cx - 3.2} y2={yTop - bondLen} stroke={FG} strokeWidth={2.2} strokeLinecap="round" />
      <line x1={cx + 3.2} y1={yTop} x2={cx + 3.2} y2={yTop - bondLen} stroke={FG} strokeWidth={2.2} strokeLinecap="round" />

      <text
        x={cx}
        y={yN1}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={18}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill={N_TONE}
      >
        N
      </text>
      <FormalBadge x={cx - 22} y={yN1} sign="+" tone={D_PLUS} />

      {/* N=N double bond */}
      <line x1={cx - 3.2} y1={yN1 - 12} x2={cx - 3.2} y2={yN2 + 12} stroke={FG} strokeWidth={2.2} strokeLinecap="round" />
      <line x1={cx + 3.2} y1={yN1 - 12} x2={cx + 3.2} y2={yN2 + 12} stroke={FG} strokeWidth={2.2} strokeLinecap="round" />

      <text
        x={cx}
        y={yN2}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={18}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill={N_TONE}
      >
        N
      </text>
      <FormalBadge x={cx + 22} y={yN2} sign="−" tone={D_MINUS} />
      <LonePairDots x={cx} y={yN2 - 16} horizontal />
      <LonePairDots x={cx - 17} y={yN2} horizontal={false} />
    </g>
  )
}

function Step0AlkylVsAryl() {
  return (
    <g>
      {/* Left panel: Alkyldiazonium */}
      <rect x={26} y={58} width={264} height={372} rx={10} fill={SURFACE} stroke={BORDER} strokeWidth={1.3} />
      <rect x={42} y={70} width={232} height={30} rx={15} fill={CAUTION_SOFT} stroke={CAUTION} strokeWidth={1.2} />
      <text x={158} y={85} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={FG}>
        No π system adjacent
      </text>
      <text x={158} y={118} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fill={FG}>
        Alkyl: CH₃CH₂-N₂⁺
      </text>

      {/* CH3 - CH2(sp3) -/- N+≡N: */}
      <text x={58} y={196} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={600} fill={FG}>
        CH₃
      </text>
      <line x1={79} y1={196} x2={106} y2={196} stroke={FG} strokeWidth={2.4} strokeLinecap="round" />
      <text x={127} y={196} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={FG}>
        CH₂
      </text>
      <rect x={107} y={214} width={40} height={24} rx={6} fill={CAUTION_SOFT} stroke={CAUTION} strokeWidth={1.1} />
      <text x={127} y={226} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={CAUTION}>
        sp³
      </text>

      {/* Breaking C-N bond */}
      <line x1={149} y1={196} x2={192} y2={196} stroke={FG} strokeWidth={2.2} strokeDasharray="5 3" />
      <line x1={170} y1={172} x2={170} y2={220} stroke={D_PLUS} strokeWidth={2} strokeDasharray="3 3" />

      <text x={206} y={196} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fill={N_TONE}>
        N
      </text>
      <FormalBadge x={206} y={166} sign="+" tone={D_PLUS} />

      <line x1={219} y1={190} x2={244} y2={190} stroke={FG} strokeWidth={1.9} />
      <line x1={219} y1={196} x2={244} y2={196} stroke={FG} strokeWidth={2.1} />
      <line x1={219} y1={202} x2={244} y2={202} stroke={FG} strokeWidth={1.9} />

      <text x={257} y={196} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fill={N_TONE}>
        N
      </text>
      <LonePairDots x={273} y={196} horizontal={false} />

      <CurvedArrow from={{ x: 168, y: 186 }} to={{ x: 198, y: 182 }} bend={0.5} gap={2} />

      <text x={158} y={270} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fill={MUTED}>
        +1 charge locked on N
      </text>
      <line x1={158} y1={288} x2={158} y2={316} stroke={CAUTION} strokeWidth={2.2} />
      <polygon points="152,312 164,312 158,322" fill={CAUTION} />

      <rect x={44} y={328} width={228} height={38} rx={10} fill={CAUTION_SOFT} stroke={CAUTION} strokeWidth={1.3} />
      <text x={158} y={347} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={FG}>
        N₂↑ breaks away at once
      </text>
      <text x={158} y={396} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fill={CAUTION}>
        0 ring resonance contributors
      </text>

      {/* Right panel: Arenediazonium */}
      <rect x={310} y={58} width={264} height={372} rx={10} fill={SURFACE} stroke={BORDER} strokeWidth={1.3} />
      <rect x={326} y={70} width={232} height={30} rx={15} fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth={1.2} />
      <text x={442} y={85} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={FG}>
        Ring π cloud adjacent
      </text>
      <text x={442} y={118} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fill={FG}>
        Aryl: C₆H₅-N₂⁺
      </text>

      {/* Benzene ring with π cloud wash */}
      <circle cx={442} cy={274} r={34} fill={ACCENT_SOFT} stroke="none" />
      <PartialDoubleRing cx={442} cy={274} r={46} doubleEdges={[0, 2, 4]} />
      <ellipse
        cx={442}
        cy={214}
        rx={14}
        ry={17}
        fill={ACCENT_SOFT}
        stroke={ACCENT}
        strokeDasharray="3 3"
        strokeWidth={1.3}
      />
      <TripleDiazoniumTop cx={442} yTop={228} bondLen={22} nGap={24} chargeSide="left" />

      <text x={442} y={344} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fill={MUTED}>
        π electrons delocalise +1
      </text>
      <rect x={318} y={366} width={248} height={44} rx={10} fill={SUCCESS_SOFT} stroke={SUCCESS} strokeWidth={1.4} />
      <text x={442} y={388} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={FG}>
        4 resonance forms (273-278 K)
      </text>
    </g>
  )
}

function Step1ContributorI() {
  const cx = 178
  const cy = 286
  const R = 74
  const verts = benzeneVertices(R).map((p) => ({ x: cx + p.x, y: cy + p.y }))
  const c1c2Mid = { x: (verts[0].x + verts[1].x) / 2, y: (verts[0].y + verts[1].y) / 2 }
  const yTop = cy - R
  const yN1 = yTop - 32 - 12
  const yN2 = yN1 - 36 - 22

  return (
    <g>
      <g transform={`translate(${cx} ${cy}) scale(${(R / 92).toFixed(3)})`}>
        <BenzeneRing variant="kekule" kekuleMix={0} />
      </g>
      <TripleDiazoniumTop cx={cx} yTop={yTop} bondLen={32} nGap={36} chargeSide="left" />

      {/* Electron pushing arrows preparing Contributor II */}
      <CurvedArrow from={c1c2Mid} to={{ x: cx + 6, y: yTop - 16 }} bend={0.62} gap={3} />
      <CurvedArrow from={{ x: cx + 8, y: (yN1 + yN2) / 2 }} to={{ x: cx + 12, y: yN2 + 2 }} bend={0.85} gap={2} />

      {/* Position markers around ring */}
      <text x={verts[1].x + 16} y={verts[1].y - 6} textAnchor="start" dominantBaseline="central" fontSize={15} fontWeight={700} fill={ACCENT}>
        o (C-2)
      </text>
      <text x={verts[3].x} y={verts[3].y + 20} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={ACCENT}>
        p (C-4)
      </text>
      <text x={verts[5].x - 16} y={verts[5].y - 6} textAnchor="end" dominantBaseline="central" fontSize={15} fontWeight={700} fill={ACCENT}>
        o (C-6)
      </text>

      {/* Right feature cards */}
      <rect x={324} y={66} width={246} height={356} rx={10} fill={SURFACE} stroke={BORDER} strokeWidth={1.3} />
      <text x={447} y={96} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fill={FG}>
        Contributor I
      </text>

      <rect x={340} y={122} width={214} height={54} rx={8} fill={RAISED} stroke={BORDER} />
      <text x={447} y={140} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={FG}>
        Aromatic sextet intact
      </text>
      <text x={447} y={162} textAnchor="middle" dominantBaseline="central" fontSize={15} fill={MUTED}>
        3 alternating C=C π bonds
      </text>

      <rect x={340} y={188} width={214} height={54} rx={8} fill={RAISED} stroke={BORDER} />
      <text x={447} y={206} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={FG}>
        Triple bond -N⁺≡N:
      </text>
      <text x={447} y={228} textAnchor="middle" dominantBaseline="central" fontSize={15} fill={MUTED}>
        Terminal N holds 1 lone pair
      </text>

      <rect x={340} y={254} width={214} height={54} rx={8} fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth={1.2} />
      <text x={447} y={272} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={FG}>
        Inner N carries +1 charge
      </text>
      <text x={447} y={294} textAnchor="middle" dominantBaseline="central" fontSize={15} fill={MUTED}>
        4 covalent bonds on inner N
      </text>

      <rect x={340} y={320} width={214} height={54} rx={8} fill={RAISED} stroke={BORDER} />
      <text x={447} y={338} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={FG}>
        Next: π shift to C1=N
      </text>
      <text x={447} y={360} textAnchor="middle" dominantBaseline="central" fontSize={15} fill={MUTED}>
        N≡N π moves onto outer N
      </text>

      <text x={447} y={398} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={SUCCESS}>
        Net cation charge = +1
      </text>
    </g>
  )
}

function Step2ContributorII() {
  const r = 56
  const c1 = { x: 146, y: 266 }
  const c2 = { x: 454, y: 266 }
  const v1 = benzeneVertices(r).map((p) => ({ x: c1.x + p.x, y: c1.y + p.y }))
  const v2 = benzeneVertices(r).map((p) => ({ x: c2.x + p.x, y: c2.y + p.y }))
  const yTop1 = c1.y - r
  const yN1 = yTop1 - 26 - 12
  const yN2 = yN1 - 28 - 22

  return (
    <g>
      {/* Left: Contributor I with curved arrows */}
      <g transform={`translate(${c1.x} ${c1.y}) scale(${(r / 92).toFixed(3)})`}>
        <BenzeneRing variant="kekule" kekuleMix={0} />
      </g>
      <TripleDiazoniumTop cx={c1.x} yTop={yTop1} bondLen={26} nGap={28} chargeSide="left" />
      <CurvedArrow
        from={{ x: (v1[0].x + v1[1].x) / 2, y: (v1[0].y + v1[1].y) / 2 }}
        to={{ x: c1.x + 5, y: yTop1 - 13 }}
        bend={0.55}
        gap={2}
      />
      <CurvedArrow
        from={{ x: c1.x + 7, y: (yN1 + yN2) / 2 }}
        to={{ x: c1.x + 11, y: yN2 + 2 }}
        bend={0.85}
        gap={2}
      />

      <ResonanceHarpoons x={300} y={248} />
      <text x={300} y={220} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fill={MUTED}>
        π shift
      </text>

      {/* Right: Contributor II (ortho C-2+) */}
      <PartialDoubleRing cx={c2.x} cy={c2.y} r={r} doubleEdges={[2, 4]} />
      <DoubleDiazoniumTop cx={c2.x} yTop={c2.y - r} bondLen={26} nGap={28} />
      <PositiveSite x={v2[1].x} y={v2[1].y} badgeX={v2[1].x + 22} badgeY={v2[1].y - 8} />

      <text x={c1.x} y={356} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={FG}>
        Contributor I
      </text>
      <text x={c2.x} y={356} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={D_PLUS}>
        Contributor II (ortho C-2⁺)
      </text>

      <rect x={36} y={384} width={528} height={42} rx={10} fill={SURFACE} stroke={BORDER} />
      <text x={300} y={405} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fill={FG}>
        C=N⁺=N⁻ forms; terminal N is −1 while ortho C-2 takes +1 charge
      </text>
    </g>
  )
}

function Step3ContributorIII() {
  const r = 56
  const c2 = { x: 146, y: 266 }
  const c3 = { x: 454, y: 266 }
  const v2 = benzeneVertices(r).map((p) => ({ x: c2.x + p.x, y: c2.y + p.y }))
  const v3 = benzeneVertices(r).map((p) => ({ x: c3.x + p.x, y: c3.y + p.y }))

  const mid34 = { x: (v2[2].x + v2[3].x) / 2, y: (v2[2].y + v2[3].y) / 2 }
  const mid23 = { x: (v2[1].x + v2[2].x) / 2, y: (v2[1].y + v2[2].y) / 2 }

  return (
    <g>
      {/* Left: Contributor II with arrow from 3=4 -> 2-3 */}
      <PartialDoubleRing cx={c2.x} cy={c2.y} r={r} doubleEdges={[2, 4]} />
      <DoubleDiazoniumTop cx={c2.x} yTop={c2.y - r} bondLen={26} nGap={28} />
      <PositiveSite x={v2[1].x} y={v2[1].y} badgeX={v2[1].x + 22} badgeY={v2[1].y - 8} />
      <CurvedArrow from={mid34} to={mid23} bend={-0.65} gap={3} />

      <ResonanceHarpoons x={300} y={248} />
      <text x={300} y={220} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fill={MUTED}>
        π shift
      </text>

      {/* Right: Contributor III (para C-4+) */}
      <PartialDoubleRing cx={c3.x} cy={c3.y} r={r} doubleEdges={[1, 4]} />
      <DoubleDiazoniumTop cx={c3.x} yTop={c3.y - r} bondLen={26} nGap={28} />
      <PositiveSite x={v3[3].x} y={v3[3].y} badgeX={v3[3].x + 22} badgeY={v3[3].y + 8} />

      <text x={v3[2].x + 16} y={v3[2].y} textAnchor="start" dominantBaseline="central" fontSize={15} fill={MUTED}>
        m
      </text>
      <text x={v3[4].x - 16} y={v3[4].y} textAnchor="end" dominantBaseline="central" fontSize={15} fill={MUTED}>
        m
      </text>

      <text x={c2.x} y={356} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={FG}>
        Contributor II (ortho C-2⁺)
      </text>
      <text x={c3.x} y={356} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={D_PLUS}>
        Contributor III (para C-4⁺)
      </text>

      <rect x={36} y={384} width={528} height={42} rx={10} fill={SURFACE} stroke={BORDER} />
      <text x={300} y={405} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fill={FG}>
        Positive charge shifts to para C-4, shared far from the leaving N₂ unit
      </text>
    </g>
  )
}

function Step4ContributorIVAndHybrid() {
  const r4 = 52
  const c4 = { x: 138, y: 254 }
  const v4 = benzeneVertices(r4).map((p) => ({ x: c4.x + p.x, y: c4.y + p.y }))

  const rH = 56
  const cH = { x: 430, y: 254 }
  const vH = benzeneVertices(rH).map((p) => ({ x: cH.x + p.x, y: cH.y + p.y }))
  const yTopH = cH.y - rH
  const yN1H = yTopH - 28 - 12
  const yN2H = yN1H - 30 - 22

  return (
    <g>
      {/* Left: Contributor IV (ortho C-6+) */}
      <PartialDoubleRing cx={c4.x} cy={c4.y} r={r4} doubleEdges={[1, 3]} />
      <DoubleDiazoniumTop cx={c4.x} yTop={c4.y - r4} bondLen={24} nGap={26} />
      <PositiveSite x={v4[5].x} y={v4[5].y} badgeX={v4[5].x - 22} badgeY={v4[5].y - 8} />

      <text x={c4.x} y={338} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={D_PLUS}>
        Contributor IV (ortho C-6⁺)
      </text>

      {/* Center equivalence symbol */}
      <text x={282} y={240} textAnchor="middle" dominantBaseline="central" fontSize={22} fontWeight={700} fill={MUTED}>
        ≡
      </text>
      <text x={282} y={266} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fill={MUTED}>
        hybrid
      </text>

      {/* Right: Resonance Hybrid */}
      <rect x={312} y={62} width={258} height={304} rx={10} fill={SURFACE} stroke={SUCCESS} strokeWidth={1.6} />
      <text x={441} y={84} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={SUCCESS}>
        Resonance hybrid (4 forms)
      </text>

      {/* Aromatic hexagon + dashed inner circle */}
      <polygon
        points={vH.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}
        fill="none"
        stroke={FG}
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
      <circle
        cx={cH.x}
        cy={cH.y}
        r={rH * 0.62}
        fill="none"
        stroke={ACCENT}
        strokeWidth={2}
        strokeDasharray="5 4"
      />

      {/* Partial C---N and N===N bonds */}
      <line x1={cH.x} y1={yTopH} x2={cH.x} y2={yTopH - 28} stroke={FG} strokeWidth={2.4} strokeLinecap="round" />
      <line x1={cH.x + 5} y1={yTopH - 3} x2={cH.x + 5} y2={yTopH - 25} stroke={ACCENT} strokeWidth={2} strokeDasharray="4 3" />

      <text x={cH.x} y={yN1H} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fill={N_TONE}>
        N
      </text>
      <text x={cH.x - 24} y={yN1H} textAnchor="end" dominantBaseline="central" fontSize={15} fontWeight={700} fill={D_PLUS}>
        {deltaText('δ+')}
      </text>

      <line x1={cH.x - 3} y1={yN1H - 12} x2={cH.x - 3} y2={yN2H + 12} stroke={FG} strokeWidth={2.1} />
      <line x1={cH.x + 3} y1={yN1H - 12} x2={cH.x + 3} y2={yN2H + 12} stroke={FG} strokeWidth={2.1} />
      <line x1={cH.x + 8} y1={yN1H - 12} x2={cH.x + 8} y2={yN2H + 12} stroke={ACCENT} strokeWidth={1.8} strokeDasharray="3 3" />

      <text x={cH.x} y={yN2H} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fill={N_TONE}>
        N
      </text>
      <text x={cH.x + 22} y={yN2H} textAnchor="start" dominantBaseline="central" fontSize={15} fontWeight={700} fill={D_MINUS}>
        {deltaText('δ−')}
      </text>

      {/* Highlighted ortho/para δ+ sites */}
      {[1, 3, 5].map((idx) => (
        <circle key={`hyb-${idx}`} cx={vH[idx].x} cy={vH[idx].y} r={12} fill={HIGHLIGHT} />
      ))}
      <text x={vH[1].x + 18} y={vH[1].y - 6} textAnchor="start" dominantBaseline="central" fontSize={15} fontWeight={700} fill={D_PLUS}>
        {deltaText('δ+')}
      </text>
      <text x={vH[3].x} y={vH[3].y + 22} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={D_PLUS}>
        {deltaText('δ+')}
      </text>
      <text x={vH[5].x - 18} y={vH[5].y - 6} textAnchor="end" dominantBaseline="central" fontSize={15} fontWeight={700} fill={D_PLUS}>
        {deltaText('δ+')}
      </text>

      {/* Uncharged meta sites */}
      <text x={vH[2].x + 16} y={vH[2].y + 4} textAnchor="start" dominantBaseline="central" fontSize={15} fill={MUTED}>
        m
      </text>
      <text x={vH[4].x - 16} y={vH[4].y + 4} textAnchor="end" dominantBaseline="central" fontSize={15} fill={MUTED}>
        m
      </text>

      <rect x={36} y={384} width={528} height={42} rx={10} fill={SUCCESS_SOFT} stroke={SUCCESS} strokeWidth={1.3} />
      <text x={300} y={405} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={FG}>
        Meta C-3, C-5 stay uncharged; o/p dispersal stabilises at 273-278 K
      </text>
    </g>
  )
}

const VIEWS = [
  Step0AlkylVsAryl,
  Step1ContributorI,
  Step2ContributorII,
  Step3ContributorIII,
  Step4ContributorIVAndHybrid,
] as const

export function DiazoniumResonanceStability({ step, reducedMotion }: DiazoniumResonanceStabilityProps) {
  const spec = getDiazoniumResonanceStep(step)
  const View = VIEWS[spec.index]
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`Benzenediazonium resonance stability, ${spec.badge}: ${spec.title}`}
      data-step={spec.index}
      style={{
        width: '100%',
        height: '100%',
        maxHeight: '100%',
        display: 'block',
        transition: reducedMotion ? 'none' : 'opacity 0.85s cubic-bezier(0.42, 0, 0.58, 1)',
      }}
    >
      <rect x={14} y={10} width={108} height={28} rx={14} fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth={1.2} />
      <text
        x={68}
        y={24}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill={FG}
      >
        {spec.badge}
      </text>
      <text
        x={134}
        y={24}
        dominantBaseline="central"
        fontSize={18}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill={FG}
      >
        {spec.title}
      </text>

      <rect x={14} y={46} width={572} height={396} rx={12} fill={RAISED} stroke={BORDER} strokeWidth={1.3} />
      <View />

      <text
        x={W / 2}
        y={466}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill={MUTED}
      >
        {spec.footer}
      </text>
    </svg>
  )
}

export { DIAZONIUM_RESONANCE_STEP_COUNT }
