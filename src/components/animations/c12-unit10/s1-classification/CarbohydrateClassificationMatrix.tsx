'use client'

import { SMath } from '@/lib/stable-math'
import {
  BIO_COLORS,
  BIO_FONT,
  BioHeader,
  BioPill,
  LabTestTube,
} from '../s1-shared/CarbohydratePrimitives'
import {
  CLASSIFICATION_STEP_ALTS,
  CLASSIFICATION_STEP_COUNT,
  STEP_0_HYDRATE_RULE,
  STEP_2_REDUCING_RULE,
  STEP_3_TABLE_10_1,
  clampClassificationStep,
} from './classification-steps'
import stageStyles from '@/components/animations/c12-stage.module.css'

const W = 600
const H = 450

function MiniHex({
  cx,
  cy,
  r = 16,
  fill = BIO_COLORS.accentSoft,
  stroke = BIO_COLORS.accent,
  label,
  labelColor = BIO_COLORS.fg,
}: {
  cx: number
  cy: number
  r?: number
  fill?: string
  stroke?: string
  label?: string
  labelColor?: string
}) {
  const pts = Array.from({ length: 6 }, (_, i) => {
    const a = ((i * 60 - 30) * Math.PI) / 180
    return `${(cx + r * SMath.cos(a)).toFixed(1)},${(cy + r * SMath.sin(a)).toFixed(1)}`
  }).join(' ')
  return (
    <g>
      <polygon points={pts} fill={fill} stroke={stroke} strokeWidth={1.8} strokeLinejoin="round" />
      {label && (
        <text
          x={cx}
          y={cy}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={15}
          fontWeight={700}
          fontFamily={BIO_FONT}
          fill={labelColor}
        >
          {label}
        </text>
      )}
    </g>
  )
}

function Step0HydrateRule() {
  return (
    <g>
      <BioHeader title="Beyond the Hydrate Formula" badge="Sec. 10.1" width={W} />

      <text x={300} y={70} textAnchor="middle" fontSize={15.5} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
        {`Early rule tested ${STEP_0_HYDRATE_RULE.generalFormula}, but two classic exceptions broke it`}
      </text>

      {/* Card 1: Glucose */}
      <rect x={18} y={90} width={178} height={246} rx={12} fill={BIO_COLORS.surface} stroke={BIO_COLORS.success} strokeWidth={1.8} />
      <text x={107} y={118} textAnchor="middle" fontSize={16.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.success}>
        Glucose
      </text>
      <text x={107} y={144} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        {STEP_0_HYDRATE_RULE.glucose.formula}
      </text>
      <text x={107} y={168} textAnchor="middle" fontSize={15} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
        = C₆(H₂O)₆
      </text>
      {/* Visual 6-carbon chain icon */}
      <line x1={47} y1={206} x2={167} y2={206} stroke={BIO_COLORS.success} strokeWidth={2.4} />
      {[47, 71, 95, 119, 143, 167].map((x, idx) => (
        <circle
          key={x}
          cx={x}
          cy={206}
          r={idx === 0 ? 7.5 : 6}
          fill={idx === 0 ? BIO_COLORS.accent : BIO_COLORS.success}
          stroke={BIO_COLORS.surface}
          strokeWidth={1.5}
        />
      ))}
      <text x={107} y={236} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        -CHO + 5 (-OH)
      </text>
      <BioPill
        x={28}
        y={278}
        w={158}
        h={38}
        text="Fits + Sugar"
        fill={BIO_COLORS.successSoft}
        stroke={BIO_COLORS.success}
        color={BIO_COLORS.success}
      />

      {/* Card 2: Acetic Acid (Trap) */}
      <rect x={211} y={90} width={178} height={246} rx={12} fill={BIO_COLORS.surface} stroke={BIO_COLORS.caution} strokeWidth={1.8} />
      <text x={300} y={118} textAnchor="middle" fontSize={16.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.caution}>
        Acetic Acid
      </text>
      <text x={300} y={144} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        {STEP_0_HYDRATE_RULE.aceticAcid.formula}
      </text>
      <text x={300} y={168} textAnchor="middle" fontSize={15} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
        {`= ${STEP_0_HYDRATE_RULE.aceticAcid.hydrateForm}`}
      </text>
      {/* Visual carboxylic acid motif */}
      <text x={300} y={208} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        CH₃-COOH
      </text>
      <text x={300} y={236} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.caution}>
        Carboxylic acid
      </text>
      <BioPill
        x={221}
        y={278}
        w={158}
        h={38}
        text="Fits, NOT Sugar"
        fill={BIO_COLORS.cautionSoft}
        stroke={BIO_COLORS.caution}
        color={BIO_COLORS.caution}
      />

      {/* Card 3: Rhamnose */}
      <rect x={404} y={90} width={178} height={246} rx={12} fill={BIO_COLORS.surface} stroke={BIO_COLORS.accent} strokeWidth={1.8} />
      <text x={493} y={118} textAnchor="middle" fontSize={16.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
        Rhamnose
      </text>
      <text x={493} y={144} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        {STEP_0_HYDRATE_RULE.rhamnose.formula}
      </text>
      <text x={493} y={168} textAnchor="middle" fontSize={15} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
        H : O is not 2 : 1
      </text>
      {/* Visual 6-carbon deoxy sugar icon */}
      <line x1={433} y1={206} x2={553} y2={206} stroke={BIO_COLORS.accent} strokeWidth={2.4} />
      {[433, 457, 481, 505, 529, 553].map((x, idx) => (
        <circle
          key={x}
          cx={x}
          cy={206}
          r={idx === 5 ? 6 : 6.5}
          fill={idx === 5 ? BIO_COLORS.surface : BIO_COLORS.accent}
          stroke={BIO_COLORS.accent}
          strokeWidth={1.8}
        />
      ))}
      <text x={493} y={236} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        6-deoxy sugar
      </text>
      <BioPill
        x={414}
        y={278}
        w={158}
        h={38}
        text="Breaks, IS Sugar"
        fill={BIO_COLORS.accentSoft}
        stroke={BIO_COLORS.accent}
        color={BIO_COLORS.accent}
      />

      {/* Bottom modern definition banner */}
      <rect x={18} y={352} width={564} height={80} rx={12} fill={BIO_COLORS.raised} stroke={BIO_COLORS.accent} strokeWidth={1.4} />
      <text x={300} y={381} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
        Modern Chemical Definition
      </text>
      <text x={300} y={409} textAnchor="middle" fontSize={15.5} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        Optically active polyhydroxy aldehydes or ketones
      </text>
    </g>
  )
}

function Step1HydrolysisTiers() {
  return (
    <g>
      <BioHeader title="Classification by Hydrolysis Behaviour" badge="Sec. 10.1.1" width={W} />

      {/* Tier 1: Monosaccharides */}
      <rect x={18} y={64} width={564} height={100} rx={12} fill={BIO_COLORS.surface} stroke={BIO_COLORS.success} strokeWidth={1.6} />
      <text x={34} y={90} fontSize={16.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.success}>
        1. Monosaccharides (Sugars · ~20 natural)
      </text>
      <MiniHex cx={68} cy={128} r={20} fill={BIO_COLORS.successSoft} stroke={BIO_COLORS.success} label="G" labelColor={BIO_COLORS.success} />
      <line x1={96} y1={128} x2={156} y2={128} stroke={BIO_COLORS.muted} strokeWidth={2} />
      <polygon points="164,128 154,123 154,133" fill={BIO_COLORS.muted} />
      <text x={126} y={114} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
        + H₂O
      </text>
      <text x={174} y={128} dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        No cleavage (Glucose, Fructose, Ribose)
      </text>

      {/* Tier 2: Oligosaccharides */}
      <rect x={18} y={176} width={564} height={142} rx={12} fill={BIO_COLORS.surface} stroke={BIO_COLORS.accent} strokeWidth={1.6} />
      <text x={34} y={202} fontSize={16.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
        2. Oligosaccharides (Sugars · 2 to 10 units)
      </text>

      {/* Maltose row */}
      <MiniHex cx={56} cy={236} r={16} fill={BIO_COLORS.accentSoft} stroke={BIO_COLORS.accent} label="G" />
      <line x1={72} y1={236} x2={92} y2={236} stroke={BIO_COLORS.accent} strokeWidth={2.2} />
      <MiniHex cx={108} cy={236} r={16} fill={BIO_COLORS.accentSoft} stroke={BIO_COLORS.accent} label="G" />
      <text x={154} y={236} dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        Maltose → 2 Glucose (identical)
      </text>

      {/* Sucrose row */}
      <MiniHex cx={56} cy={284} r={16} fill={BIO_COLORS.accentSoft} stroke={BIO_COLORS.accent} label="G" />
      <line x1={72} y1={284} x2={92} y2={284} stroke={BIO_COLORS.caution} strokeWidth={2.2} />
      <MiniHex cx={108} cy={284} r={16} fill={BIO_COLORS.cautionSoft} stroke={BIO_COLORS.caution} label="F" labelColor={BIO_COLORS.caution} />
      <text x={154} y={284} dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        Sucrose → Glucose + Fructose (different)
      </text>

      {/* Tier 3: Polysaccharides */}
      <rect x={18} y={330} width={564} height={104} rx={12} fill={BIO_COLORS.raised} stroke={BIO_COLORS.border} strokeWidth={1.6} />
      <text x={34} y={356} fontSize={16.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        3. Polysaccharides (Non-sugars · Not sweet)
      </text>
      {[56, 98, 140, 182].map((cx, i) => (
        <g key={cx}>
          {i < 3 && <line x1={cx + 15} y1={396} x2={cx + 27} y2={396} stroke={BIO_COLORS.muted} strokeWidth={2} />}
          <MiniHex cx={cx} cy={396} r={15} fill={BIO_COLORS.surface} stroke={BIO_COLORS.muted} label="G" labelColor={BIO_COLORS.muted} />
        </g>
      ))}
      <text x={218} y={396} dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
        → n units (Starch, Cellulose, Glycogen)
      </text>
    </g>
  )
}

function Step2ReducingSugars() {
  return (
    <g>
      <BioHeader title="Reducing vs Non-Reducing Sugars" badge="Sec. 10.1.1" width={W} />

      {/* Left cards: Aldose & Ketose monosaccharides */}
      <rect x={18} y={66} width={224} height={122} rx={12} fill={BIO_COLORS.surface} stroke={BIO_COLORS.accent} strokeWidth={1.6} />
      <text x={130} y={94} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
        Aldose Monosaccharide
      </text>
      <text x={130} y={124} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        -CHO (aldehyde)
      </text>
      <text x={130} y={154} textAnchor="middle" fontSize={15} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
        e.g. Glucose, Ribose
      </text>

      <rect x={18} y={200} width={224} height={122} rx={12} fill={BIO_COLORS.surface} stroke={BIO_COLORS.success} strokeWidth={1.6} />
      <text x={130} y={228} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.success}>
        Ketose Monosaccharide
      </text>
      <text x={130} y={258} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        &gt;C=O (ketone)
      </text>
      <text x={130} y={288} textAnchor="middle" fontSize={15} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
        e.g. Fructose
      </text>

      {/* Converging arrows */}
      <path d="M 248 126 Q 274 126 274 188 Q 274 196 290 196" fill="none" stroke={BIO_COLORS.accent} strokeWidth={2.2} />
      <path d="M 248 262 Q 274 262 274 202 Q 274 196 290 196" fill="none" stroke={BIO_COLORS.success} strokeWidth={2.2} />
      <polygon points="298,196 286,190 286,202" fill={BIO_COLORS.fg} />

      {/* Right panel: Fehling's and Tollens' positive tubes */}
      <rect x={304} y={66} width={278} height={256} rx={12} fill={BIO_COLORS.surface} stroke={BIO_COLORS.border} strokeWidth={1.5} />
      <text x={443} y={94} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        Positive Reducing Tests
      </text>

      {/* Fehling's tube */}
      <LabTestTube
        cx={374}
        topY={114}
        height={132}
        width={54}
        liquidFill={BIO_COLORS.solCu}
        liquidEdge={BIO_COLORS.accent}
        liquidHeight={76}
        variant="brick-red-ppt"
      />
      <text x={374} y={272} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.heat}>
        Fehling&apos;s
      </text>
      <text x={374} y={298} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        Red Cu₂O↓
      </text>

      {/* Tollens' tube */}
      <LabTestTube
        cx={512}
        topY={114}
        height={132}
        width={54}
        liquidFill={BIO_COLORS.glassFill}
        liquidEdge={BIO_COLORS.muted}
        liquidHeight={76}
        variant="silver-mirror"
      />
      <text x={512} y={272} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        Tollens&apos;
      </text>
      <text x={512} y={298} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        Ag mirror
      </text>

      {/* Bottom takeaway */}
      <rect x={18} y={338} width={564} height={94} rx={12} fill={BIO_COLORS.successSoft} stroke={BIO_COLORS.success} strokeWidth={1.6} />
      <text x={300} y={370} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.success}>
        All monosaccharides (aldoses and ketoses) are reducing sugars
      </text>
      <text x={300} y={404} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
        {`Non-reducing exception: ${STEP_2_REDUCING_RULE.nonReducingExample}`}
      </text>
    </g>
  )
}

function Step3Table101() {
  const rowY = (idx: number) => 122 + idx * 50
  return (
    <g>
      <BioHeader title="NCERT Table 10.1: Types of Monosaccharides" badge="Table 10.1" width={W} />

      {/* Table header */}
      <rect x={18} y={64} width={564} height={44} rx={8} fill={BIO_COLORS.accent} />
      <text x={72} y={86} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.accentFg}>
        Carbons
      </text>
      <text x={188} y={86} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.accentFg}>
        General Term
      </text>
      <text x={338} y={86} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.accentFg}>
        Aldose (-CHO)
      </text>
      <text x={502} y={86} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.accentFg}>
        Ketose (&gt;C=O)
      </text>

      {STEP_3_TABLE_10_1.map((row, idx) => {
        const y = rowY(idx)
        const isHexose = row.carbonAtoms === 6
        return (
          <g key={row.carbonAtoms}>
            <rect
              x={18}
              y={y}
              width={564}
              height={44}
              rx={8}
              fill={isHexose ? BIO_COLORS.accentSoft : idx % 2 === 0 ? BIO_COLORS.surface : BIO_COLORS.raised}
              stroke={isHexose ? BIO_COLORS.accent : BIO_COLORS.border}
              strokeWidth={isHexose ? 2 : 1}
            />
            {/* Carbon count + miniature chain dots */}
            <text
              x={38}
              y={y + 22}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={16}
              fontWeight={700}
              fontFamily={BIO_FONT}
              fill={isHexose ? BIO_COLORS.accent : BIO_COLORS.fg}
            >
              {String(row.carbonAtoms)}
            </text>
            {Array.from({ length: row.carbonAtoms }, (_, c) => (
              <circle
                key={c}
                cx={58 + c * 9.5}
                cy={y + 22}
                r={3}
                fill={isHexose ? BIO_COLORS.accent : BIO_COLORS.muted}
              />
            ))}
            <text
              x={188}
              y={y + 22}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={15.5}
              fontWeight={isHexose ? 700 : 600}
              fontFamily={BIO_FONT}
              fill={BIO_COLORS.fg}
            >
              {row.generalTerm}
            </text>
            <text
              x={338}
              y={y + 22}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={15.5}
              fontWeight={isHexose ? 700 : 500}
              fontFamily={BIO_FONT}
              fill={isHexose ? BIO_COLORS.accent : BIO_COLORS.fg}
            >
              {row.aldehyde}
            </text>
            <text
              x={502}
              y={y + 22}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={15.5}
              fontWeight={isHexose ? 700 : 500}
              fontFamily={BIO_FONT}
              fill={isHexose ? BIO_COLORS.success : BIO_COLORS.fg}
            >
              {row.ketone}
            </text>
          </g>
        )
      })}

      {/* Bottom spotlight pills */}
      <BioPill
        x={18}
        y={386}
        w={274}
        h={44}
        text="Aldohexose → D-(+)-Glucose"
        fill={BIO_COLORS.accentSoft}
        stroke={BIO_COLORS.accent}
        color={BIO_COLORS.accent}
      />
      <BioPill
        x={308}
        y={386}
        w={274}
        h={44}
        text="Ketohexose → D-(−)-Fructose"
        fill={BIO_COLORS.successSoft}
        stroke={BIO_COLORS.success}
        color={BIO_COLORS.success}
      />
    </g>
  )
}

const VIEWS = [
  Step0HydrateRule,
  Step1HydrolysisTiers,
  Step2ReducingSugars,
  Step3Table101,
] as const

export function CarbohydrateClassificationMatrix({
  step,
}: {
  step: number
  reducedMotion?: boolean
}) {
  const index = clampClassificationStep(step)
  const View = VIEWS[index]
  return (
    <svg
      className={stageStyles.svg}
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`${CLASSIFICATION_STEP_ALTS[index]}, Step ${index + 1} of ${CLASSIFICATION_STEP_COUNT}`}
      data-step={index}
      style={{ fontFamily: BIO_FONT }}
    >
      <rect x={0} y={0} width={W} height={H} rx={14} fill={BIO_COLORS.surface} />
      <View />
    </svg>
  )
}
