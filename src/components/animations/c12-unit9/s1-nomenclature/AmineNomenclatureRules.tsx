'use client'

import {
  NOMENCLATURE_STEP_ALTS,
  NOMENCLATURE_STEP_COUNT,
  STEP_0_ETHYLAMINE,
  STEP_1_LOCANTS,
  STEP_3_N_LOCANTS,
  STEP_4_ARYLAMINES,
} from './amine-nomenclature-steps'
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
const OX = 'var(--ox)'
const SUCCESS = 'var(--success)'
const SUCCESS_SOFT = 'var(--success-soft)'
const CAUTION = 'var(--caution)'
const CAUTION_SOFT = 'var(--caution-soft)'

const FONT = 'var(--font-sans)'

/** Circular locant badge (1, 2, 3, ..., or N). */
function LocantBadge({
  cx,
  cy,
  label,
  color = ACCENT,
  italic = false,
}: {
  cx: number
  cy: number
  label: string
  color?: string
  italic?: boolean
}) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={12} fill={SURFACE} stroke={color} strokeWidth={1.7} />
      <text
        x={cx}
        y={cy}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={16}
        fontWeight={700}
        fontStyle={italic ? 'italic' : 'normal'}
        fontFamily={FONT}
        fill={color}
      >
        {label}
      </text>
    </g>
  )
}

/** Colour-coded token box for assembled name breakdown. */
function TokenBox({
  x,
  y,
  w,
  h = 34,
  text,
  fill = SURFACE_RAISED,
  stroke = BORDER,
  color = FG,
  italic = false,
}: {
  x: number
  y: number
  w: number
  h?: number
  text: string
  fill?: string
  stroke?: string
  color?: string
  italic?: boolean
}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={8} fill={fill} stroke={stroke} strokeWidth={1.6} />
      <text
        x={x + w / 2}
        y={y + h / 2}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={16}
        fontWeight={700}
        fontStyle={italic ? 'italic' : 'normal'}
        fontFamily={FONT}
        fill={color}
      >
        {text}
      </text>
    </g>
  )
}

/** Step 0: CH3-CH2-NH2 split into Common (Ethylamine) vs IUPAC (Ethanamine). */
function Step0() {
  return (
    <g>
      <text x={300} y={30} textAnchor="middle" fontSize={19} fontWeight={700} fontFamily={FONT} fill={FG}>
        Common vs IUPAC Naming: {STEP_0_ETHYLAMINE.formula}
      </text>

      {/* Top structure card */}
      <rect x={44} y={50} width={512} height={130} rx={14} fill={SURFACE} stroke={BORDER} strokeWidth={1.5} />
      {/* Parent chain highlight pill behind CH3-CH2 */}
      <rect x={126} y={84} width={196} height={54} rx={12} fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth={1.5} />
      <text x={174} y={112} textAnchor="middle" dominantBaseline="central" fontSize={21} fontWeight={700} fontFamily={FONT} fill={ACCENT}>
        CH₃
      </text>
      <line x1={204} y1={112} x2={244} y2={112} stroke={ACCENT} strokeWidth={2.8} />
      <text x={274} y={112} textAnchor="middle" dominantBaseline="central" fontSize={21} fontWeight={700} fontFamily={FONT} fill={ACCENT}>
        CH₂
      </text>
      <line x1={308} y1={112} x2={364} y2={112} stroke={FG} strokeWidth={2.8} />
      <rect x={370} y={84} width={96} height={54} rx={12} fill={SURFACE_RAISED} stroke={ATOM_N} strokeWidth={1.8} />
      <text x={418} y={112} textAnchor="middle" dominantBaseline="central" fontSize={21} fontWeight={700} fontFamily={FONT} fill={ATOM_N}>
        NH₂
      </text>
      <LocantBadge cx={274} cy={68} label="1" />
      <LocantBadge cx={174} cy={68} label="2" />
      <text x={300} y={162} textAnchor="middle" fontSize={16} fontFamily={FONT} fill={MUTED}>
        2-carbon chain (ethyl / ethane) + primary amino group
      </text>

      {/* Left card: Common system */}
      <rect x={22} y={204} width={268} height={212} rx={14} fill={SURFACE} stroke={OX} strokeWidth={1.8} />
      <text x={156} y={236} textAnchor="middle" fontSize={17} fontWeight={700} fontFamily={FONT} fill={OX}>
        Common System
      </text>
      <text x={156} y={264} textAnchor="middle" fontSize={16} fontFamily={FONT} fill={MUTED}>
        Alkyl group + amine
      </text>
      <TokenBox x={46} y={288} w={92} text="Ethyl" fill={ACCENT_SOFT} stroke={ACCENT} color={ACCENT} />
      <text x={154} y={305} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill={MUTED}>
        +
      </text>
      <TokenBox x={170} y={288} w={96} text="amine" fill={SURFACE_RAISED} stroke={ATOM_N} color={ATOM_N} />
      <text x={156} y={376} textAnchor="middle" fontSize={20} fontWeight={700} fontFamily={FONT} fill={FG}>
        {STEP_0_ETHYLAMINE.common}
      </text>

      {/* Right card: IUPAC system */}
      <rect x={310} y={204} width={268} height={212} rx={14} fill={SURFACE} stroke={ACCENT} strokeWidth={1.8} />
      <text x={444} y={236} textAnchor="middle" fontSize={17} fontWeight={700} fontFamily={FONT} fill={ACCENT}>
        IUPAC System
      </text>
      <text x={444} y={264} textAnchor="middle" fontSize={16} fontFamily={FONT} fill={MUTED}>
        Alkane (-e) + amine
      </text>
      <TokenBox x={332} y={288} w={94} text="Ethan" fill={ACCENT_SOFT} stroke={ACCENT} color={ACCENT} />
      <text x={442} y={305} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill={MUTED}>
        +
      </text>
      <TokenBox x={458} y={288} w={96} text="amine" fill={SURFACE_RAISED} stroke={ATOM_N} color={ATOM_N} />
      <text x={444} y={376} textAnchor="middle" fontSize={20} fontWeight={700} fontFamily={FONT} fill={ACCENT}>
        {STEP_0_ETHYLAMINE.iupac}
      </text>
    </g>
  )
}

/** Step 1: Propan-1-amine vs Propan-2-amine + Prop-2-en-1-amine (Allylamine). */
function Step1() {
  return (
    <g>
      <text x={300} y={28} textAnchor="middle" fontSize={19} fontWeight={700} fontFamily={FONT} fill={FG}>
        Numbering Chains and Double Bonds
      </text>

      {/* Top left: Propan-1-amine */}
      <rect x={22} y={48} width={268} height={172} rx={12} fill={SURFACE} stroke={BORDER} strokeWidth={1.5} />
      <text x={156} y={74} textAnchor="middle" fontSize={17} fontWeight={700} fontFamily={FONT} fill={ACCENT}>
        {STEP_1_LOCANTS.propan1.iupac}
      </text>
      {/* Zig-zag C3-C2-C1-NH2 */}
      <polyline points="56,144 102,118 148,144" fill="none" stroke={ACCENT} strokeWidth={2.8} strokeLinejoin="round" />
      <line x1={148} y1={144} x2={198} y2={144} stroke={ATOM_N} strokeWidth={2.8} />
      <text x={206} y={144} textAnchor="start" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill={ATOM_N}>
        NH₂
      </text>
      <LocantBadge cx={148} cy={170} label="1" />
      <LocantBadge cx={102} cy={96} label="2" />
      <LocantBadge cx={56} cy={170} label="3" />
      <text x={156} y={204} textAnchor="middle" fontSize={16} fontFamily={FONT} fill={MUTED}>
        Common: {STEP_1_LOCANTS.propan1.common}
      </text>

      {/* Top right: Propan-2-amine */}
      <rect x={310} y={48} width={268} height={172} rx={12} fill={SURFACE} stroke={BORDER} strokeWidth={1.5} />
      <text x={444} y={74} textAnchor="middle" fontSize={17} fontWeight={700} fontFamily={FONT} fill={ACCENT}>
        {STEP_1_LOCANTS.propan2.iupac}
      </text>
      <polyline points="376,120 444,148 512,120" fill="none" stroke={ACCENT} strokeWidth={2.8} strokeLinejoin="round" />
      <line x1={444} y1={148} x2={444} y2={180} stroke={ATOM_N} strokeWidth={2.8} />
      <text x={444} y={198} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill={ATOM_N}>
        NH₂
      </text>
      <LocantBadge cx={376} cy={98} label="1" />
      <LocantBadge cx={444} cy={120} label="2" />
      <LocantBadge cx={512} cy={98} label="3" />

      {/* Bottom: Prop-2-en-1-amine (Allylamine) */}
      <rect x={22} y={238} width={556} height={182} rx={14} fill={SURFACE} stroke={ACCENT} strokeWidth={1.8} />
      <text x={300} y={266} textAnchor="middle" fontSize={17} fontWeight={700} fontFamily={FONT} fill={FG}>
        {STEP_1_LOCANTS.allyl.common} → Number from the -NH₂ carbon
      </text>

      {/* NH2-CH2-CH=CH2 */}
      <text x={126} y={322} textAnchor="end" dominantBaseline="central" fontSize={19} fontWeight={700} fontFamily={FONT} fill={ATOM_N}>
        NH₂
      </text>
      <line x1={134} y1={322} x2={186} y2={322} stroke={ATOM_N} strokeWidth={2.8} />
      <text x={218} y={322} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={700} fontFamily={FONT} fill={ACCENT}>
        CH₂
      </text>
      <line x1={250} y1={322} x2={302} y2={322} stroke={ACCENT} strokeWidth={2.8} />
      <text x={328} y={322} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={700} fontFamily={FONT} fill={ACCENT}>
        CH
      </text>
      {/* Double bond */}
      <line x1={354} y1={317} x2={410} y2={317} stroke={OX} strokeWidth={2.8} />
      <line x1={354} y1={327} x2={410} y2={327} stroke={OX} strokeWidth={2.8} />
      <text x={442} y={322} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={700} fontFamily={FONT} fill={ACCENT}>
        CH₂
      </text>

      <LocantBadge cx={218} cy={292} label="1" />
      <LocantBadge cx={328} cy={292} label="2" color={OX} />
      <LocantBadge cx={442} cy={292} label="3" />

      {/* Assembled IUPAC token bar */}
      <TokenBox x={118} y={366} w={74} text="Prop" fill={ACCENT_SOFT} stroke={ACCENT} color={ACCENT} />
      <TokenBox x={200} y={366} w={92} text="-2-en" fill={SURFACE_RAISED} stroke={OX} color={OX} />
      <TokenBox x={300} y={366} w={54} text="-1-" fill={ACCENT_SOFT} stroke={ACCENT} color={ACCENT} />
      <TokenBox x={362} y={366} w={106} text="amine" fill={SURFACE_RAISED} stroke={ATOM_N} color={ATOM_N} />
    </g>
  )
}

/** Step 2: Diamines retain the trailing "-e" before consonant "d". */
function Step2() {
  const hexPts = [
    [130, 276],
    [194, 250],
    [258, 276],
    [322, 250],
    [386, 276],
    [450, 250],
  ]
  return (
    <g>
      <text x={300} y={28} textAnchor="middle" fontSize={19} fontWeight={700} fontFamily={FONT} fill={FG}>
        Diamines Retain the Trailing &quot;-e&quot;
      </text>

      {/* Top card: Ethane-1,2-diamine */}
      <rect x={22} y={48} width={556} height={154} rx={14} fill={SURFACE} stroke={BORDER} strokeWidth={1.5} />
      <text x={156} y={92} textAnchor="end" dominantBaseline="central" fontSize={19} fontWeight={700} fontFamily={FONT} fill={ATOM_N}>
        H₂N
      </text>
      <line x1={164} y1={92} x2={212} y2={92} stroke={ATOM_N} strokeWidth={2.6} />
      <text x={244} y={92} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={700} fontFamily={FONT} fill={ACCENT}>
        CH₂
      </text>
      <line x1={276} y1={92} x2={324} y2={92} stroke={ACCENT} strokeWidth={2.6} />
      <text x={356} y={92} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={700} fontFamily={FONT} fill={ACCENT}>
        CH₂
      </text>
      <line x1={388} y1={92} x2={436} y2={92} stroke={ATOM_N} strokeWidth={2.6} />
      <text x={444} y={92} textAnchor="start" dominantBaseline="central" fontSize={19} fontWeight={700} fontFamily={FONT} fill={ATOM_N}>
        NH₂
      </text>
      <LocantBadge cx={244} cy={64} label="1" />
      <LocantBadge cx={356} cy={64} label="2" />

      {/* Assembled Ethane-1,2-diamine tokens */}
      <TokenBox x={110} y={142} w={92} text="Ethan" fill={ACCENT_SOFT} stroke={ACCENT} color={ACCENT} />
      <TokenBox x={208} y={142} w={36} text="e" fill={CAUTION_SOFT} stroke={CAUTION} color={CAUTION} />
      <TokenBox x={250} y={142} w={80} text="-1,2-" fill={SURFACE_RAISED} stroke={ACCENT} color={ACCENT} />
      <TokenBox x={336} y={142} w={144} text="diamine" fill={SURFACE_RAISED} stroke={ATOM_N} color={ATOM_N} />

      {/* Bottom card: Hexane-1,6-diamine */}
      <rect x={22} y={216} width={556} height={154} rx={14} fill={SURFACE} stroke={BORDER} strokeWidth={1.5} />
      <text x={96} y={276} textAnchor="end" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill={ATOM_N}>
        H₂N
      </text>
      <line x1={102} y1={276} x2={hexPts[0][0]} y2={hexPts[0][1]} stroke={ATOM_N} strokeWidth={2.6} />
      <polyline
        points={hexPts.map((p) => p.join(',')).join(' ')}
        fill="none"
        stroke={ACCENT}
        strokeWidth={2.8}
        strokeLinejoin="round"
      />
      <line x1={hexPts[5][0]} y1={hexPts[5][1]} x2={492} y2={250} stroke={ATOM_N} strokeWidth={2.6} />
      <text x={498} y={250} textAnchor="start" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill={ATOM_N}>
        NH₂
      </text>
      {hexPts.map((p, idx) => (
        <LocantBadge
          key={idx}
          cx={p[0]}
          cy={idx % 2 === 0 ? p[1] + 22 : p[1] - 22}
          label={String(idx + 1)}
        />
      ))}

      {/* Assembled Hexane-1,6-diamine tokens */}
      <TokenBox x={110} y={322} w={92} text="Hexan" fill={ACCENT_SOFT} stroke={ACCENT} color={ACCENT} />
      <TokenBox x={208} y={322} w={36} text="e" fill={CAUTION_SOFT} stroke={CAUTION} color={CAUTION} />
      <TokenBox x={250} y={322} w={80} text="-1,6-" fill={SURFACE_RAISED} stroke={ACCENT} color={ACCENT} />
      <TokenBox x={336} y={322} w={144} text="diamine" fill={SURFACE_RAISED} stroke={ATOM_N} color={ATOM_N} />

      {/* Rule banner */}
      <rect x={54} y={384} width={492} height={38} rx={19} fill={CAUTION_SOFT} stroke={CAUTION} strokeWidth={1.6} />
      <text x={300} y={403} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill={CAUTION}>
        Consonant &quot;d&quot; in -diamine → keep final &quot;-e&quot;
      </text>
    </g>
  )
}

/** Step 3: N-locants for 2° and 3° amines (longest chain = parent). */
function Step3() {
  const butPts = [
    [320, 304],
    [376, 278],
    [432, 304],
    [488, 278],
  ]
  return (
    <g>
      <text x={300} y={28} textAnchor="middle" fontSize={19} fontWeight={700} fontFamily={FONT} fill={FG}>
        Longest Chain = Parent; Other Groups Take Italic N-
      </text>

      {/* Top card: N-Methylethanamine */}
      <rect x={22} y={48} width={556} height={172} rx={14} fill={SURFACE} stroke={BORDER} strokeWidth={1.5} />
      <text x={156} y={102} textAnchor="end" dominantBaseline="central" fontSize={19} fontWeight={700} fontFamily={FONT} fill={OX}>
        CH₃
      </text>
      <line x1={164} y1={102} x2={220} y2={102} stroke={OX} strokeWidth={2.8} />
      <circle cx={246} cy={102} r={20} fill={SURFACE_RAISED} stroke={ATOM_N} strokeWidth={2} />
      <text x={246} y={102} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill={ATOM_N}>
        NH
      </text>
      <line x1={266} y1={102} x2={322} y2={102} stroke={ACCENT} strokeWidth={3} />
      <rect x={326} y={80} width={156} height={44} rx={10} fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth={1.6} />
      <text x={404} y={102} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={700} fontFamily={FONT} fill={ACCENT}>
        CH₂-CH₃
      </text>
      <LocantBadge cx={192} cy={74} label="N" color={OX} italic />
      <text x={404} y={142} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily={FONT} fill={ACCENT}>
        2C parent: ethanamine
      </text>

      <TokenBox x={118} y={164} w={132} text="N-Methyl" fill={SURFACE_RAISED} stroke={OX} color={OX} />
      <TokenBox x={258} y={164} w={218} text="ethanamine" fill={ACCENT_SOFT} stroke={ACCENT} color={ACCENT} />

      {/* Bottom card: N,N-Diethylbutan-1-amine */}
      <rect x={22} y={236} width={556} height={184} rx={14} fill={SURFACE} stroke={ACCENT} strokeWidth={1.8} />
      {/* Two ethyl arms on N */}
      <text x={150} y={272} textAnchor="end" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill={OX}>
        C₂H₅
      </text>
      <line x1={156} y1={276} x2={224} y2={298} stroke={OX} strokeWidth={2.6} />
      <text x={150} y={336} textAnchor="end" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill={OX}>
        C₂H₅
      </text>
      <line x1={156} y1={332} x2={224} y2={310} stroke={OX} strokeWidth={2.6} />
      <circle cx={244} cy={304} r={18} fill={SURFACE_RAISED} stroke={ATOM_N} strokeWidth={2} />
      <text x={244} y={304} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={700} fontFamily={FONT} fill={ATOM_N}>
        N
      </text>
      <LocantBadge cx={244} cy={268} label="N" color={OX} italic />

      {/* 4C parent butyl chain */}
      <line x1={262} y1={304} x2={butPts[0][0]} y2={butPts[0][1]} stroke={ACCENT} strokeWidth={3} />
      <polyline
        points={butPts.map((p) => p.join(',')).join(' ')}
        fill="none"
        stroke={ACCENT}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      {butPts.map((p, idx) => (
        <LocantBadge
          key={idx}
          cx={p[0]}
          cy={idx % 2 === 0 ? p[1] + 24 : p[1] - 22}
          label={String(idx + 1)}
        />
      ))}

      <TokenBox x={86} y={366} w={172} text="N,N-Diethyl" fill={SURFACE_RAISED} stroke={OX} color={OX} />
      <TokenBox x={266} y={366} w={248} text="butan-1-amine" fill={ACCENT_SOFT} stroke={ACCENT} color={ACCENT} />
      <text x={556} y={383} textAnchor="end" fontSize={16} fontFamily={FONT} fill={MUTED}>
        {STEP_3_N_LOCANTS.tertiary.common.startsWith('N') ? '3°' : ''}
      </text>
    </g>
  )
}

/** Benzene ring with C-1 pinned at the top vertex (0° = -90°). */
function ArylamineTile({
  x,
  y,
  common,
  iupac,
  nGroup,
  subLabel,
  subPos,
}: {
  x: number
  y: number
  common: string
  iupac: string
  nGroup: string
  subLabel: string
  subPos: number | null
}) {
  const cx = x + 134
  const cy = y + 72
  const r = 26
  const verts = Array.from({ length: 6 }, (_, i) => {
    const a = -Math.PI / 2 + (Math.PI / 3) * i
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) }
  })
  const pts = verts.map((v) => `${v.x.toFixed(1)},${v.y.toFixed(1)}`).join(' ')
  const v1 = verts[0]
  const v2 = verts[1]
  const v4 = verts[3]

  return (
    <g>
      <rect x={x} y={y} width={268} height={184} rx={12} fill={SURFACE} stroke={BORDER} strokeWidth={1.5} />
      <polygon points={pts} fill="none" stroke={ACCENT} strokeWidth={2.4} strokeLinejoin="round" />
      <circle cx={cx} cy={cy} r={r * 0.56} fill="none" stroke={ACCENT} strokeWidth={1.6} />

      {/* C-1 bond up to nitrogen */}
      <line x1={v1.x} y1={v1.y} x2={v1.x} y2={v1.y - 16} stroke={ATOM_N} strokeWidth={2.6} />
      <text
        x={v1.x}
        y={v1.y - 27}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={16}
        fontWeight={700}
        fontFamily={FONT}
        fill={nGroup.includes('CH₃') ? OX : ATOM_N}
      >
        {nGroup}
      </text>
      <LocantBadge cx={v1.x - 26} cy={v1.y - 2} label="1" />

      {/* Optional C-2 ortho substituent */}
      {subPos === 2 && (
        <g>
          <line x1={v2.x} y1={v2.y} x2={v2.x + 22} y2={v2.y - 12} stroke={OX} strokeWidth={2.4} />
          <text
            x={v2.x + 26}
            y={v2.y - 14}
            textAnchor="start"
            dominantBaseline="central"
            fontSize={16}
            fontWeight={700}
            fontFamily={FONT}
            fill={OX}
          >
            {subLabel}
          </text>
          <LocantBadge cx={v2.x + 20} cy={v2.y + 14} label="2" color={OX} />
        </g>
      )}

      {/* Optional C-4 para substituent projected collinearly along the C1-C4 axis */}
      {subPos === 4 && (
        <g>
          <line x1={v4.x} y1={v4.y} x2={v4.x} y2={v4.y + 16} stroke={SUCCESS} strokeWidth={2.4} />
          <text
            x={v4.x}
            y={v4.y + 27}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={16}
            fontWeight={700}
            fontFamily={FONT}
            fill={SUCCESS}
          >
            {subLabel}
          </text>
          <LocantBadge cx={v4.x + 26} cy={v4.y + 9} label="4" color={SUCCESS} />
        </g>
      )}

      {/* Names at bottom */}
      <text x={cx} y={y + 155} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill={ACCENT}>
        {iupac}
      </text>
      <text x={cx} y={y + 175} textAnchor="middle" fontSize={16} fontFamily={FONT} fill={MUTED}>
        {common}
      </text>
    </g>
  )
}

/** Step 4: Arylamine ring gallery with C-1 pinned at nitrogen. */
function Step4() {
  const coords = [
    { x: 22, y: 44 },
    { x: 310, y: 44 },
    { x: 22, y: 240 },
    { x: 310, y: 240 },
  ]
  return (
    <g>
      <text x={300} y={28} textAnchor="middle" fontSize={19} fontWeight={700} fontFamily={FONT} fill={FG}>
        Arylamines: Ring C-1 Is Always at Nitrogen
      </text>
      {STEP_4_ARYLAMINES.map((item, idx) => (
        <ArylamineTile
          key={item.iupac}
          x={coords[idx].x}
          y={coords[idx].y}
          common={item.common}
          iupac={item.iupac}
          nGroup={item.nGroup}
          subLabel={item.subLabel}
          subPos={item.subPos}
        />
      ))}
    </g>
  )
}

const VIEWS = [Step0, Step1, Step2, Step3, Step4] as const

export function AmineNomenclatureRules({ step }: { step: number }) {
  const index = Math.min(NOMENCLATURE_STEP_COUNT - 1, Math.max(0, Math.round(step)))
  const View = VIEWS[index]
  return (
    <svg
      className={stageStyles.svg}
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`${NOMENCLATURE_STEP_ALTS[index]}, Step ${index + 1} of ${NOMENCLATURE_STEP_COUNT}`}
      data-step={index}
    >
      <View />
    </svg>
  )
}
