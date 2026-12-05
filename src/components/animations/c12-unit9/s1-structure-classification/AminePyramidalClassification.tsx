'use client'

import { stereoPath } from '@/components/organic'
import {
  PYRAMIDAL_STEP_ALTS,
  PYRAMIDAL_STEP_COUNT,
  STEP_0_AMMONIA_TO_METHANAMINE,
  STEP_1_TRIMETHYLAMINE,
  STEP_2_CLASS_CARDS,
  STEP_3_SIMPLE_MIXED_AND_TRAP,
  STEP_4_ARYL_AND_BIO,
} from './amine-pyramidal-steps'
import stageStyles from '@/components/animations/c12-stage.module.css'

const W = 600
const H = 440

const FG = 'var(--fg)'
const MUTED = 'var(--fg-muted)'
const SURFACE = 'var(--surface)'
const SURFACE_RAISED = 'var(--surface-raised)'
const BORDER = 'var(--border)'
const ACCENT = 'var(--accent)'
const ACCENT_SOFT = 'var(--accent-soft)'
const ATOM_N = 'var(--atom-n)'
const LONE_PAIR = 'var(--lone-pair)'
const LONE_PAIR_EDGE = 'var(--lone-pair-edge)'
const OX = 'var(--ox)'
const SUCCESS = 'var(--success)'
const SUCCESS_SOFT = 'var(--success-soft)'
const E_ARROW = 'var(--e-arrow)'

const FONT = 'var(--font-sans)'

interface Pt {
  x: number
  y: number
}

/** Smooth teardrop sp3 lone-pair orbital lobe pointing upward from nitrogen at (cx, cy). */
function LonePairLobe({
  cx,
  cy,
  height = 68,
  width = 36,
  showDots = true,
}: {
  cx: number
  cy: number
  height?: number
  width?: number
  showDots?: boolean
}) {
  const topY = cy - height
  const ctrlY = cy - height * 0.78
  const d = [
    `M ${cx} ${cy - 12}`,
    `C ${cx - width} ${ctrlY}, ${cx - width * 0.78} ${topY}, ${cx} ${topY}`,
    `C ${cx + width * 0.78} ${topY}, ${cx + width} ${ctrlY}, ${cx} ${cy - 12}`,
    'Z',
  ].join(' ')
  return (
    <g>
      <path d={d} fill={LONE_PAIR} fillOpacity={0.24} stroke={LONE_PAIR_EDGE} strokeWidth={1.8} />
      {showDots && (
        <>
          <circle cx={cx - 6} cy={topY + height * 0.34} r={3.2} fill={LONE_PAIR_EDGE} />
          <circle cx={cx + 6} cy={topY + height * 0.34} r={3.2} fill={LONE_PAIR_EDGE} />
        </>
      )}
    </g>
  )
}

/** Reusable 3D trigonal pyramidal nitrogen drawing centred on N at (nx, ny). */
function NitrogenPyramid({
  nx,
  ny,
  scale = 1,
  arms,
  armColors,
  showBaseTriangle = true,
  showOverlapHalos = false,
}: {
  nx: number
  ny: number
  scale?: number
  arms: readonly [string, string, string]
  armColors: readonly [string, string, string]
  showBaseTriangle?: boolean
  showOverlapHalos?: boolean
}) {
  const leftEnd: Pt = { x: nx - 64 * scale, y: ny + 26 * scale }
  const frontEnd: Pt = { x: nx - 12 * scale, y: ny + 62 * scale }
  const rightEnd: Pt = { x: nx + 64 * scale, y: ny + 24 * scale }

  const leftStart: Pt = { x: nx - 14 * scale, y: ny + 6 * scale }
  const frontStart: Pt = { x: nx - 3 * scale, y: ny + 14 * scale }
  const rightStart: Pt = { x: nx + 14 * scale, y: ny + 5 * scale }

  const leftLabel: Pt = { x: leftEnd.x - 16 * scale, y: leftEnd.y + 4 * scale }
  const frontLabel: Pt = { x: frontEnd.x, y: frontEnd.y + 20 * scale }
  const rightLabel: Pt = { x: rightEnd.x + 18 * scale, y: rightEnd.y + 4 * scale }

  const labelFs = Math.max(16, Math.round(18 * scale))

  return (
    <g>
      {showBaseTriangle && (
        <polygon
          points={`${leftEnd.x},${leftEnd.y} ${frontEnd.x},${frontEnd.y} ${rightEnd.x},${rightEnd.y}`}
          fill={ACCENT_SOFT}
          stroke={BORDER}
          strokeWidth={1.3}
          strokeDasharray="4 4"
        />
      )}

      {showOverlapHalos && (
        <g>
          <ellipse
            cx={(nx + leftEnd.x) / 2}
            cy={(ny + leftEnd.y) / 2}
            rx={34 * scale}
            ry={16 * scale}
            transform={`rotate(-22 ${(nx + leftEnd.x) / 2} ${(ny + leftEnd.y) / 2})`}
            fill={LONE_PAIR}
            fillOpacity={0.14}
          />
          <ellipse
            cx={(nx + frontEnd.x) / 2}
            cy={(ny + frontEnd.y) / 2}
            rx={32 * scale}
            ry={15 * scale}
            transform={`rotate(79 ${(nx + frontEnd.x) / 2} ${(ny + frontEnd.y) / 2})`}
            fill={LONE_PAIR}
            fillOpacity={0.14}
          />
          <ellipse
            cx={(nx + rightEnd.x) / 2}
            cy={(ny + rightEnd.y) / 2}
            rx={34 * scale}
            ry={16 * scale}
            transform={`rotate(20 ${(nx + rightEnd.x) / 2} ${(ny + rightEnd.y) / 2})`}
            fill={LONE_PAIR}
            fillOpacity={0.14}
          />
        </g>
      )}

      <LonePairLobe cx={nx} cy={ny} height={64 * scale} width={32 * scale} />

      {/* Left bond: in-plane */}
      <line
        x1={leftStart.x}
        y1={leftStart.y}
        x2={leftEnd.x}
        y2={leftEnd.y}
        stroke={armColors[0]}
        strokeWidth={2.8 * scale}
        strokeLinecap="round"
      />

      {/* Front bond: solid wedge */}
      <path
        d={stereoPath(frontStart, frontEnd, 'wedge', 7.5 * scale)}
        fill={armColors[1]}
        stroke={armColors[1]}
        strokeWidth={0.8}
        strokeLinejoin="round"
      />

      {/* Right-back bond: hashed wedge */}
      <path
        d={stereoPath(rightStart, rightEnd, 'dash', 7 * scale)}
        fill="none"
        stroke={armColors[2]}
        strokeWidth={2.1 * scale}
        strokeLinecap="round"
      />

      {/* Central N badge */}
      <circle cx={nx} cy={ny} r={15 * scale} fill={SURFACE} stroke={ATOM_N} strokeWidth={2.2} />
      <text
        x={nx}
        y={ny}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={Math.max(16, Math.round(19 * scale))}
        fontWeight={700}
        fontFamily={FONT}
        fill={ATOM_N}
      >
        N
      </text>

      {/* Arm terminal labels */}
      <text
        x={leftLabel.x}
        y={leftLabel.y}
        textAnchor="end"
        dominantBaseline="central"
        fontSize={labelFs}
        fontWeight={600}
        fontFamily={FONT}
        fill={armColors[0]}
      >
        {arms[0]}
      </text>
      <text
        x={frontLabel.x}
        y={frontLabel.y}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={labelFs}
        fontWeight={600}
        fontFamily={FONT}
        fill={armColors[1]}
      >
        {arms[1]}
      </text>
      <text
        x={rightLabel.x}
        y={rightLabel.y}
        textAnchor="start"
        dominantBaseline="central"
        fontSize={labelFs}
        fontWeight={600}
        fontFamily={FONT}
        fill={armColors[2]}
      >
        {arms[2]}
      </text>
    </g>
  )
}

/** Pill readout box inside SVG. */
function Pill({
  x,
  y,
  w,
  h = 34,
  text,
  fill = SURFACE_RAISED,
  stroke = BORDER,
  color = FG,
}: {
  x: number
  y: number
  w: number
  h?: number
  text: string
  fill?: string
  stroke?: string
  color?: string
}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={fill} stroke={stroke} strokeWidth={1.4} />
      <text
        x={x + w / 2}
        y={y + h / 2}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={16}
        fontWeight={600}
        fontFamily={FONT}
        fill={color}
      >
        {text}
      </text>
    </g>
  )
}

/** Compact benzene hexagon with inscribed circle centred at (cx, cy). */
function MiniBenzene({ cx, cy, r = 34 }: { cx: number; cy: number; r?: number }) {
  const pts: string[] = []
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`)
  }
  return (
    <g>
      <polygon points={pts.join(' ')} fill="none" stroke={ACCENT} strokeWidth={2.4} strokeLinejoin="round" />
      <circle cx={cx} cy={cy} r={r * 0.56} fill="none" stroke={ACCENT} strokeWidth={1.8} />
    </g>
  )
}

/** Step 0: NH3 template morphing into CH3NH2. */
function Step0() {
  return (
    <g>
      <text x={300} y={32} textAnchor="middle" fontSize={19} fontWeight={700} fontFamily={FONT} fill={FG}>
        From Ammonia Template to Primary Amine
      </text>

      {/* Left panel: NH3 */}
      <rect x={22} y={56} width={226} height={290} rx={14} fill={SURFACE} stroke={BORDER} strokeWidth={1.4} />
      <text x={135} y={84} textAnchor="middle" fontSize={17} fontWeight={700} fontFamily={FONT} fill={MUTED}>
        Ammonia ({STEP_0_AMMONIA_TO_METHANAMINE.ammoniaFormula})
      </text>
      <NitrogenPyramid
        nx={135}
        ny={192}
        scale={0.86}
        arms={['H', 'H', 'H']}
        armColors={[MUTED, MUTED, MUTED]}
      />
      <text x={135} y={326} textAnchor="middle" fontSize={16} fontWeight={500} fontFamily={FONT} fill={MUTED}>
        3 N-H · 1 lone pair
      </text>

      {/* Transition arrow */}
      <line x1={256} y1={198} x2={334} y2={198} stroke={ACCENT} strokeWidth={2.6} strokeLinecap="round" />
      <polygon points="344,198 331,191 331,205" fill={ACCENT} />
      <text x={298} y={176} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill={ACCENT}>
        -H, +CH₃
      </text>

      {/* Right panel: CH3NH2 */}
      <rect x={352} y={56} width={226} height={290} rx={14} fill={SURFACE} stroke={ACCENT} strokeWidth={1.8} />
      <text x={465} y={84} textAnchor="middle" fontSize={17} fontWeight={700} fontFamily={FONT} fill={ACCENT}>
        {STEP_0_AMMONIA_TO_METHANAMINE.amineName} ({STEP_0_AMMONIA_TO_METHANAMINE.amineFormula})
      </text>
      <NitrogenPyramid
        nx={465}
        ny={192}
        scale={0.86}
        arms={['CH₃', 'H', 'H']}
        armColors={[ACCENT, MUTED, MUTED]}
      />
      <text x={465} y={326} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily={FONT} fill={FG}>
        sp³ pyramidal N
      </text>

      {/* Bottom counter strip */}
      <Pill x={42} y={376} w={160} text="C-N bonds: 1" fill={ACCENT_SOFT} stroke={ACCENT} color={ACCENT} />
      <Pill x={220} y={376} w={160} text="N-H bonds: 2" />
      <Pill x={398} y={376} w={160} text="Class: 1° Amine" fill={SUCCESS_SOFT} stroke={SUCCESS} color={SUCCESS} />
    </g>
  )
}

/** Step 1: Trimethylamine (CH3)3N, NCERT Fig. 9.1 with 108° vs 109.5° compression. */
function Step1() {
  const nx = 300
  const ny = 186
  return (
    <g>
      <text x={300} y={30} textAnchor="middle" fontSize={19} fontWeight={700} fontFamily={FONT} fill={FG}>
        Trimethylamine, {STEP_1_TRIMETHYLAMINE.formula} (NCERT Fig. 9.1)
      </text>

      {/* Apex lone-pair callout */}
      <text x={426} y={78} textAnchor="start" fontSize={16} fontWeight={600} fontFamily={FONT} fill={LONE_PAIR_EDGE}>
        Unshared e⁻ pair
      </text>
      <text x={426} y={100} textAnchor="start" fontSize={16} fontFamily={FONT} fill={MUTED}>
        (4th sp³ orbital)
      </text>
      <line x1={418} y1={84} x2={346} y2={112} stroke={LONE_PAIR_EDGE} strokeWidth={1.6} strokeDasharray="3 3" />

      {/* Lone-pair repulsion curved arrows pushing bonds down */}
      <path
        d="M 252 126 Q 214 146 218 186"
        fill="none"
        stroke={E_ARROW}
        strokeWidth={2}
        strokeDasharray="4 3"
      />
      <polygon points="218,193 213,182 224,183" fill={E_ARROW} />
      <path
        d="M 348 126 Q 386 146 382 186"
        fill="none"
        stroke={E_ARROW}
        strokeWidth={2}
        strokeDasharray="4 3"
      />
      <polygon points="382,193 376,183 387,182" fill={E_ARROW} />
      <text x={156} y={136} textAnchor="end" fontSize={16} fontWeight={600} fontFamily={FONT} fill={E_ARROW}>
        lp-bp repulsion
      </text>

      {/* Main 3D pyramid */}
      <NitrogenPyramid
        nx={nx}
        ny={ny}
        scale={1.18}
        arms={['CH₃', 'CH₃', 'CH₃']}
        armColors={[ACCENT, ACCENT, ACCENT]}
        showOverlapHalos
      />

      {/* Dashed tetrahedral 109.5° reference arc (wider) */}
      <path
        d="M 276 320 A 118 118 0 0 0 434 256"
        fill="none"
        stroke={MUTED}
        strokeWidth={1.8}
        strokeDasharray="5 4"
      />
      <text x={456} y={306} textAnchor="start" fontSize={16} fontWeight={500} fontFamily={FONT} fill={MUTED}>
        109.5° ideal
      </text>

      {/* Solid compressed 108° C-N-C arc (inner) */}
      <path
        d="M 294 294 A 86 86 0 0 0 404 244"
        fill="none"
        stroke={ACCENT}
        strokeWidth={2.6}
      />
      <rect x={344} y={270} width={58} height={28} rx={14} fill={SURFACE} stroke={ACCENT} strokeWidth={1.6} />
      <text x={373} y={284} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill={ACCENT}>
        108°
      </text>

      {/* Bottom counter strip */}
      <Pill x={24} y={376} w={172} text="Hybridisation: sp³" fill={ACCENT_SOFT} stroke={ACCENT} color={ACCENT} />
      <Pill x={210} y={376} w={180} text="Shape: Pyramidal" />
      <Pill x={404} y={376} w={172} text="C-N: 3 · N-H: 0" fill={SUCCESS_SOFT} stroke={SUCCESS} color={SUCCESS} />
    </g>
  )
}

/** Step 2: Three side-by-side pyramids for 1°, 2°, 3°. */
function Step2() {
  const centers = [104, 300, 496]
  return (
    <g>
      <text x={300} y={30} textAnchor="middle" fontSize={19} fontWeight={700} fontFamily={FONT} fill={FG}>
        Classification by Carbon Groups on Nitrogen
      </text>

      {STEP_2_CLASS_CARDS.map((card, i) => {
        const cx = centers[i]
        const armColors: [string, string, string] = [
          card.isCarbonArm[0] ? ACCENT : MUTED,
          card.isCarbonArm[1] ? ACCENT : MUTED,
          card.isCarbonArm[2] ? ACCENT : MUTED,
        ]
        return (
          <g key={card.amineClass}>
            <rect
              x={cx - 88}
              y={54}
              width={176}
              height={346}
              rx={14}
              fill={SURFACE}
              stroke={i === 0 ? ACCENT : i === 1 ? OX : SUCCESS}
              strokeWidth={1.8}
            />
            <text
              x={cx}
              y={84}
              textAnchor="middle"
              fontSize={17}
              fontWeight={700}
              fontFamily={FONT}
              fill={i === 0 ? ACCENT : i === 1 ? OX : SUCCESS}
            >
              {card.title}
            </text>
            <text x={cx} y={108} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily={FONT} fill={FG}>
              {card.formula}
            </text>

            <NitrogenPyramid
              nx={cx}
              ny={206}
              scale={0.68}
              arms={card.arms}
              armColors={armColors}
            />

            <Pill
              x={cx - 72}
              y={308}
              w={144}
              h={32}
              text={`${card.cNBonds} C-N bond${card.cNBonds > 1 ? 's' : ''}`}
              fill={ACCENT_SOFT}
              stroke={ACCENT}
              color={ACCENT}
            />
            <Pill
              x={cx - 72}
              y={352}
              w={144}
              h={32}
              text={`${card.nHBonds} N-H bond${card.nHBonds === 1 ? '' : 's'}`}
            />
          </g>
        )
      })}
    </g>
  )
}

/** Step 3: Simple vs Mixed + Branched-carbon trap (propan-2-amine is 1°). */
function Step3() {
  return (
    <g>
      <text x={300} y={28} textAnchor="middle" fontSize={19} fontWeight={700} fontFamily={FONT} fill={FG}>
        Simple vs Mixed, and the Branched-Carbon Trap
      </text>

      {/* Top left: Simple 3° */}
      <rect x={22} y={48} width={268} height={170} rx={12} fill={SURFACE} stroke={BORDER} strokeWidth={1.4} />
      <text x={156} y={74} textAnchor="middle" fontSize={17} fontWeight={700} fontFamily={FONT} fill={ACCENT}>
        Simple 3°: {STEP_3_SIMPLE_MIXED_AND_TRAP.simple.formula}
      </text>
      <line x1={96} y1={132} x2={140} y2={132} stroke={ACCENT} strokeWidth={2.6} />
      <line x1={172} y1={132} x2={216} y2={132} stroke={ACCENT} strokeWidth={2.6} />
      <line x1={156} y1={148} x2={156} y2={176} stroke={ACCENT} strokeWidth={2.6} />
      <circle cx={156} cy={132} r={14} fill={SURFACE} stroke={ATOM_N} strokeWidth={2} />
      <text x={156} y={132} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill={ATOM_N}>
        N
      </text>
      <text x={90} y={132} textAnchor="end" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill={ACCENT}>
        CH₃
      </text>
      <text x={222} y={132} textAnchor="start" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill={ACCENT}>
        CH₃
      </text>
      <text x={156} y={194} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill={ACCENT}>
        CH₃ (all match)
      </text>

      {/* Top right: Mixed 2° */}
      <rect x={310} y={48} width={268} height={170} rx={12} fill={SURFACE} stroke={BORDER} strokeWidth={1.4} />
      <text x={444} y={74} textAnchor="middle" fontSize={17} fontWeight={700} fontFamily={FONT} fill={OX}>
        Mixed 2°: CH₃-NH-C₂H₅
      </text>
      <line x1={382} y1={132} x2={428} y2={132} stroke={ACCENT} strokeWidth={2.6} />
      <line x1={460} y1={132} x2={502} y2={132} stroke={OX} strokeWidth={2.6} />
      <line x1={444} y1={148} x2={444} y2={174} stroke={MUTED} strokeWidth={2.2} />
      <circle cx={444} cy={132} r={14} fill={SURFACE} stroke={ATOM_N} strokeWidth={2} />
      <text x={444} y={132} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill={ATOM_N}>
        N
      </text>
      <text x={376} y={132} textAnchor="end" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill={ACCENT}>
        CH₃
      </text>
      <text x={508} y={132} textAnchor="start" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill={OX}>
        C₂H₅
      </text>
      <text x={444} y={194} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={600} fontFamily={FONT} fill={MUTED}>
        H (groups differ)
      </text>

      {/* Bottom spotlight: Propan-2-amine (1° trap) */}
      <rect x={22} y={236} width={556} height={184} rx={14} fill={SURFACE} stroke={SUCCESS} strokeWidth={2} />
      <text x={300} y={264} textAnchor="middle" fontSize={17} fontWeight={700} fontFamily={FONT} fill={SUCCESS}>
        Branched-Carbon Trap: {STEP_3_SIMPLE_MIXED_AND_TRAP.trap.iupac} ({STEP_3_SIMPLE_MIXED_AND_TRAP.trap.common})
      </text>

      {/* CH3-CH(NH2)-CH3 diagram */}
      <text x={118} y={322} textAnchor="end" dominantBaseline="central" fontSize={17} fontWeight={600} fontFamily={FONT} fill={FG}>
        CH₃
      </text>
      <line x1={124} y1={322} x2={166} y2={322} stroke={FG} strokeWidth={2.4} />
      <text x={188} y={322} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill={FG}>
        CH
      </text>
      <line x1={210} y1={322} x2={252} y2={322} stroke={FG} strokeWidth={2.4} />
      <text x={258} y={322} textAnchor="start" dominantBaseline="central" fontSize={17} fontWeight={600} fontFamily={FONT} fill={FG}>
        CH₃
      </text>

      {/* Highlighted single C-N bond */}
      <line x1={188} y1={338} x2={188} y2={372} stroke={SUCCESS} strokeWidth={4} strokeLinecap="round" />
      <text x={188} y={392} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill={ATOM_N}>
        NH₂
      </text>

      {/* Callout annotation on right */}
      <rect x={320} y={286} width={238} height={114} rx={10} fill={SUCCESS_SOFT} stroke={SUCCESS} strokeWidth={1.4} />
      <text x={439} y={314} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill={SUCCESS}>
        Only 1 C-N bond
      </text>
      <text x={439} y={342} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily={FONT} fill={FG}>
        2 N-H bonds remain
      </text>
      <text x={439} y={372} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill={SUCCESS}>
        Result: Primary (1°) amine
      </text>
    </g>
  )
}

/** Step 4: Alkylamine vs Arylamine + Biological/Medicinal amines. */
function Step4() {
  return (
    <g>
      <text x={300} y={28} textAnchor="middle" fontSize={19} fontWeight={700} fontFamily={FONT} fill={FG}>
        Aliphatic, Aromatic and Biological Amines
      </text>

      {/* Top left: Alkylamine */}
      <rect x={22} y={50} width={268} height={180} rx={12} fill={SURFACE} stroke={BORDER} strokeWidth={1.5} />
      <text x={156} y={76} textAnchor="middle" fontSize={17} fontWeight={700} fontFamily={FONT} fill={ACCENT}>
        {STEP_4_ARYL_AND_BIO.alkylLabel}
      </text>
      <text x={122} y={148} textAnchor="end" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily={FONT} fill={ACCENT}>
        CH₃
      </text>
      <line x1={130} y1={148} x2={176} y2={148} stroke={ACCENT} strokeWidth={2.8} />
      <text x={184} y={148} textAnchor="start" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily={FONT} fill={ATOM_N}>
        NH₂
      </text>
      <text x={156} y={204} textAnchor="middle" fontSize={16} fontFamily={FONT} fill={MUTED}>
        N bonded to alkyl carbon
      </text>

      {/* Top right: Arylamine (Aniline) */}
      <rect x={310} y={50} width={268} height={180} rx={12} fill={SURFACE} stroke={ACCENT} strokeWidth={1.8} />
      <text x={444} y={76} textAnchor="middle" fontSize={17} fontWeight={700} fontFamily={FONT} fill={ACCENT}>
        {STEP_4_ARYL_AND_BIO.arylLabel}: {STEP_4_ARYL_AND_BIO.arylName}
      </text>
      <MiniBenzene cx={396} cy={146} r={34} />
      <line x1={430} y1={146} x2={472} y2={146} stroke={ATOM_N} strokeWidth={2.8} />
      <text x={478} y={146} textAnchor="start" dominantBaseline="central" fontSize={19} fontWeight={700} fontFamily={FONT} fill={ATOM_N}>
        NH₂
      </text>
      <text x={444} y={204} textAnchor="middle" fontSize={16} fontFamily={FONT} fill={MUTED}>
        N bonded directly to benzene
      </text>

      {/* Bottom biological/medicinal amine cards */}
      {STEP_4_ARYL_AND_BIO.bioCards.map((card, idx) => {
        const x0 = idx === 0 ? 22 : 310
        const accentColor = idx === 0 ? OX : SUCCESS
        return (
          <g key={card.name}>
            <rect x={x0} y={252} width={268} height={164} rx={14} fill={SURFACE} stroke={accentColor} strokeWidth={1.8} />
            <text x={x0 + 134} y={282} textAnchor="middle" fontSize={17} fontWeight={700} fontFamily={FONT} fill={FG}>
              {card.name}
            </text>
            <Pill
              x={x0 + 13}
              y={300}
              w={242}
              h={34}
              text={`${card.feature} (${card.motif})`}
              fill={SURFACE_RAISED}
              stroke={accentColor}
              color={accentColor}
            />
            <text x={x0 + 134} y={372} textAnchor="middle" fontSize={16} fontFamily={FONT} fill={MUTED}>
              {card.role}
            </text>
          </g>
        )
      })}
    </g>
  )
}

const VIEWS = [Step0, Step1, Step2, Step3, Step4] as const

export function AminePyramidalClassification({ step }: { step: number }) {
  const index = Math.min(PYRAMIDAL_STEP_COUNT - 1, Math.max(0, Math.round(step)))
  const View = VIEWS[index]
  return (
    <svg
      className={stageStyles.svg}
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`${PYRAMIDAL_STEP_ALTS[index]}, Step ${index + 1} of ${PYRAMIDAL_STEP_COUNT}`}
      data-step={index}
    >
      <View />
    </svg>
  )
}
