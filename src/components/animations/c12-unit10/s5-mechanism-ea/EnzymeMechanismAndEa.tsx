'use client'

import { Sub, useAmbientTime } from '@/components/animations/c12-unit1/ChemSvg'
import { smoothThrough } from '@/components/vocab/kinetics/geometry'
import { SMath } from '@/lib/stable-math'
import {
  EnzymeGlobule,
  SucroseGlyph,
  VerticalEnergyArrow,
} from '@/components/animations/c12-unit10/s5-shared/EnzymeSvgParts'
import {
  MECHANISM_EA_STEP_COUNT,
  SUCROSE_EA_ACID,
  SUCROSE_EA_DROP,
  SUCROSE_EA_ENZYME,
  getMechanismEaStep,
} from './mechanism-ea-steps'

export interface EnzymeMechanismAndEaProps {
  /** 0-based Step index from Scrolly. */
  step: number
  reducedMotion: boolean
}

const W = 600
const H = 475

const FG = 'var(--fg)'
const MUTED = 'var(--fg-muted)'
const SURFACE = 'var(--surface)'
const RAISED = 'var(--surface-raised)'
const BORDER = 'var(--border)'
const ACCENT = 'var(--accent)'
const ACCENT_SOFT = 'var(--accent-soft)'
const CATALYST = 'var(--kin-catalyst)'
const SUCCESS = 'var(--success)'
const SUCCESS_SOFT = 'var(--success-soft)'
const CAUTION = 'var(--caution)'
const CAUTION_SOFT = 'var(--caution-soft)'
const PROTON = 'var(--proton)'
const AXIS = 'var(--kin-axis)'

const Y_REACTANT = 194
const Y_PRODUCT = 226
const Y_ACID_PEAK = 84
const Y_CAT_PEAK = 157 // 194 - 110 * (2.15 / 6.22) = 156.0, exact proportional drop
const Y_BIND_PEAK = 172
const Y_ES_WELL = 186

const UNCAT_POINTS = [
  { x: 80, y: Y_REACTANT },
  { x: 150, y: Y_REACTANT },
  { x: 276, y: Y_ACID_PEAK },
  { x: 410, y: Y_PRODUCT },
  { x: 554, y: Y_PRODUCT },
]

const CAT_POINTS = [
  { x: 80, y: Y_REACTANT },
  { x: 150, y: Y_REACTANT },
  { x: 202, y: Y_BIND_PEAK },
  { x: 258, y: Y_ES_WELL },
  { x: 332, y: Y_CAT_PEAK },
  { x: 410, y: Y_PRODUCT },
  { x: 554, y: Y_PRODUCT },
]

const HALO = {
  paintOrder: 'stroke',
  stroke: 'var(--surface)',
  strokeWidth: 4,
  strokeLinejoin: 'round',
} as const

export function EnzymeMechanismAndEa({ step, reducedMotion }: EnzymeMechanismAndEaProps) {
  const spec = getMechanismEaStep(step)
  const time = useAmbientTime(reducedMotion)
  const drift = SMath.sin(time * 2.2) * 3

  const uncatPath = smoothThrough(UNCAT_POINTS)
  const catPath = smoothThrough(CAT_POINTS)

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`Enzyme mechanism and activation energy, ${spec.badge}: ${spec.title}`}
      data-step={spec.index}
      style={{
        width: '100%',
        height: '100%',
        maxHeight: '100%',
        display: 'block',
        fontFamily: 'var(--font-sans)',
      }}
    >
      {/* Header badge and title */}
      <rect x={14} y={10} width={104} height={28} rx={14} fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth={1.2} />
      <text x={66} y={24} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={FG}>
        {spec.badge}
      </text>
      <text x={130} y={24} dominantBaseline="central" fontSize={18} fontWeight={700} fill={FG}>
        {spec.title}
      </text>

      {/* Upper plot card: Potential energy diagram */}
      <rect x={14} y={46} width={572} height={238} rx={12} fill={SURFACE} stroke={BORDER} strokeWidth={1.3} />

      {/* Axes */}
      <line x1={74} y1={58} x2={74} y2={256} stroke={AXIS} strokeWidth={1.6} />
      <polygon points="70,64 74,56 78,64" fill={AXIS} />
      <line x1={74} y1={256} x2={564} y2={256} stroke={AXIS} strokeWidth={1.6} />
      <polygon points="558,252 566,256 558,260" fill={AXIS} />

      <text
        transform="translate(32 155) rotate(-90)"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={600}
        fill={FG}
      >
        Potential energy
      </text>
      <text x={318} y={272} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fill={FG}>
        Reaction coordinate
      </text>

      {/* Horizontal baseline guides */}
      <line x1={74} y1={Y_REACTANT} x2={558} y2={Y_REACTANT} stroke={AXIS} strokeWidth={1} strokeDasharray="3 4" opacity={0.65} />
      <line x1={74} y1={Y_PRODUCT} x2={558} y2={Y_PRODUCT} stroke={AXIS} strokeWidth={1} strokeDasharray="3 4" opacity={0.65} />

      <text x={82} y={Y_REACTANT - 12} dominantBaseline="central" fontSize={15} fontWeight={700} fill={FG} {...HALO}>
        {spec.showCatalysedCurve ? 'E + S' : 'S'}
      </text>
      <text x={556} y={Y_PRODUCT + 14} textAnchor="end" dominantBaseline="central" fontSize={15} fontWeight={700} fill={FG} {...HALO}>
        {spec.showCatalysedCurve ? 'E + P' : 'P'}
      </text>

      {/* Acid-catalysed pathway */}
      <path
        d={uncatPath}
        fill="none"
        stroke={ACCENT}
        strokeWidth={spec.showCatalysedCurve ? 2.4 : 3.2}
        strokeDasharray={spec.showCatalysedCurve ? '6 5' : undefined}
        opacity={spec.showCatalysedCurve ? 0.5 : 1}
        strokeLinecap="round"
      />

      {/* Acid Ea arrow and label */}
      {!spec.showCatalysedCurve && (
        <VerticalEnergyArrow x={276} y1={Y_REACTANT} y2={Y_ACID_PEAK} tone={ACCENT} />
      )}
      <text x={276} y={66} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={ACCENT} {...HALO}>
        H⁺ route: E<Sub>a</Sub> = {SUCROSE_EA_ACID} kJ mol⁻¹
      </text>

      {/* Enzyme-catalysed pathway */}
      {spec.showCatalysedCurve && (
        <g>
          <path d={catPath} fill="none" stroke={CATALYST} strokeWidth={3.2} strokeLinecap="round" />

          {/* ES complex intermediate marker */}
          <circle
            cx={258}
            cy={Y_ES_WELL}
            r={spec.highlightES ? 7 : 5}
            fill={spec.highlightES ? SUCCESS : CATALYST}
            stroke={SURFACE}
            strokeWidth={2}
          />
          <line x1={258} y1={152} x2={258} y2={176} stroke={CATALYST} strokeWidth={1.6} strokeDasharray="3 2" />
          <text x={258} y={140} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={CATALYST} {...HALO}>
            ES
          </text>
        </g>
      )}

      {/* Drop bracket and 2.15 kJ mol-1 annotation */}
      {spec.showDropBracket && (
        <g>
          <VerticalEnergyArrow x={332} y1={Y_REACTANT} y2={Y_CAT_PEAK} tone={CATALYST} />
          <line x1={276} y1={Y_ACID_PEAK} x2={446} y2={Y_ACID_PEAK} stroke={ACCENT} strokeWidth={1.2} strokeDasharray="3 3" opacity={0.75} />
          <line x1={332} y1={Y_CAT_PEAK} x2={446} y2={Y_CAT_PEAK} stroke={CATALYST} strokeWidth={1.2} strokeDasharray="3 3" opacity={0.85} />
          <VerticalEnergyArrow x={442} y1={Y_ACID_PEAK} y2={Y_CAT_PEAK} tone={SUCCESS} />
          <text x={452} y={120} dominantBaseline="central" fontSize={15} fontWeight={700} fill={SUCCESS}>
            −{SUCROSE_EA_DROP} kJ mol⁻¹
          </text>
          <text x={452} y={157} dominantBaseline="central" fontSize={15} fontWeight={700} fill={CATALYST}>
            Sucrase: {SUCROSE_EA_ENZYME}
          </text>
        </g>
      )}

      {/* Step 3: Delta_rG and K invariance callout */}
      {spec.showThermoInvariance && (
        <g>
          <VerticalEnergyArrow x={534} y1={Y_REACTANT} y2={Y_PRODUCT} tone={FG} />
          <rect x={414} y={197} width={110} height={26} rx={6} fill={SUCCESS_SOFT} stroke={SUCCESS} strokeWidth={1.2} />
          <text x={469} y={210} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={SUCCESS}>
            Δ<Sub>r</Sub>G fixed
          </text>
        </g>
      )}

      {/* Lower molecular mechanism stage */}
      <rect x={14} y={292} width={572} height={138} rx={12} fill={RAISED} stroke={BORDER} strokeWidth={1.3} />

      {spec.index === 0 && (
        <g>
          <circle cx={94} cy={360 + drift * 0.6} r={16} fill={CAUTION_SOFT} stroke={PROTON} strokeWidth={2} />
          <text x={94} y={360 + drift * 0.6} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={PROTON}>
            H⁺
          </text>
          <text x={130} y={360} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={MUTED}>
            +
          </text>
          <SucroseGlyph cx={196} cy={360} />
          <line x1={262} y1={360} x2={304} y2={360} stroke={ACCENT} strokeWidth={2.2} strokeDasharray="5 3" />
          <polygon points="298,354 308,360 298,366" fill={ACCENT} />
          <text x={442} y={346} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={FG}>
            Slow random collisions at 310 K
          </text>
          <text x={442} y={378} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fill={MUTED}>
            Needs 6.22 kJ mol⁻¹ to react
          </text>
        </g>
      )}

      {spec.index === 1 && (
        <g>
          <EnzymeGlobule cx={120} cy={361} scale={0.72} pocket="sucrase" label="Sucrase" />
          <SucroseGlyph cx={208 + drift * 0.4} cy={361} />
          <line x1={276} y1={361} x2={312} y2={361} stroke={SUCCESS} strokeWidth={2.4} />
          <polygon points="306,355 316,361 306,367" fill={SUCCESS} />
          <rect x={324} y={322} width={246} height={78} rx={10} fill={SURFACE} stroke={SUCCESS} strokeWidth={1.4} />
          <text x={447} y={346} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={SUCCESS}>
            Step 1: E + S ⇌ ES
          </text>
          <text x={447} y={376} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fill={FG}>
            Complementary fit lowers E<Sub>a</Sub>
          </text>
        </g>
      )}

      {spec.index === 2 && (
        <g>
          <EnzymeGlobule cx={106} cy={361} scale={0.7} pocket="sucrase" label="E" />
          <SucroseGlyph cx={244} cy={361} split splitGap={20} />
          <rect x={324} y={322} width={246} height={78} rx={10} fill={SURFACE} stroke={CATALYST} strokeWidth={1.4} />
          <text x={447} y={346} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={CATALYST}>
            Step 2: ES -&gt; E + P
          </text>
          <text x={447} y={376} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fill={FG}>
            Glc + Fru leave; E unchanged
          </text>
        </g>
      )}

      {spec.index === 3 && (
        <g>
          {/* Turnover cycle loop around unchanged enzyme */}
          <circle cx={124} cy={361} r={58} fill="none" stroke={SUCCESS} strokeWidth={2} strokeDasharray="6 4" />
          <polygon points="178,342 186,356 172,354" fill={SUCCESS} />
          <EnzymeGlobule cx={124} cy={361} scale={0.68} pocket="sucrase" label="E" />

          <line x1={202} y1={361} x2={244} y2={361} stroke={SUCCESS} strokeWidth={2.4} />
          <polygon points="238,355 248,361 238,367" fill={SUCCESS} />

          <rect x={262} y={322} width={306} height={78} rx={10} fill={SURFACE} stroke={SUCCESS} strokeWidth={1.4} />
          <text x={415} y={346} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={SUCCESS}>
            Trace enzyme processes many S
          </text>
          <text x={415} y={376} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fill={FG}>
            Δ<Sub>r</Sub>G and K remain unchanged
          </text>
        </g>
      )}

      <text x={W / 2} y={453} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fill={MUTED}>
        {spec.footer}
      </text>
    </svg>
  )
}

export { MECHANISM_EA_STEP_COUNT }
