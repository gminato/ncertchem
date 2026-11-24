'use client'

import { useAmbientTime } from '@/components/animations/c12-unit1/ChemSvg'
import { SMath } from '@/lib/stable-math'
import {
  EnzymeGlobule,
  MaltoseGlyph,
  SucroseGlyph,
} from '@/components/animations/c12-unit10/s5-shared/EnzymeSvgParts'
import {
  SPECIFICITY_NAMING_STEP_COUNT,
  getSpecificityNamingStep,
} from './specificity-naming-steps'

export interface EnzymeSpecificityAndNamingProps {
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
const SUCCESS = 'var(--success)'
const SUCCESS_SOFT = 'var(--success-soft)'
const CAUTION = 'var(--caution)'
const CAUTION_SOFT = 'var(--caution-soft)'
const PROTON = 'var(--proton)'
const LIQUID = 'var(--liquid)'
const LIQUID_EDGE = 'var(--liquid-edge)'
const GLASS_WALL = 'var(--glass-wall)'
const GLASS_FILL = 'var(--glass-fill)'
const OX = 'var(--ox)'
const RED = 'var(--red)'
const E_ARROW = 'var(--e-arrow)'

function Step0MildVsAcid({ t }: { t: number }) {
  const pulse = SMath.sin(t * 2.4) * 3
  return (
    <g>
      {/* Left panel: Harsh laboratory acid flask */}
      <rect x={24} y={56} width={264} height={364} rx={10} fill={SURFACE} stroke={BORDER} strokeWidth={1.3} />
      <text x={156} y={78} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={FG}>
        Laboratory Acid Flask
      </text>
      <rect x={44} y={96} width={224} height={28} rx={14} fill={CAUTION_SOFT} stroke={CAUTION} strokeWidth={1.2} />
      <text x={156} y={110} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={CAUTION}>
        Harsh: dil. HCl + Heat
      </text>

      {/* Conical flask outline */}
      <path
        d="M 140 140 L 172 140 L 172 174 L 222 308 Q 226 320 212 320 L 100 320 Q 86 320 90 308 L 140 174 Z"
        fill={GLASS_FILL}
        stroke={GLASS_WALL}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      <ellipse cx={156} cy={140} rx={18} ry={4} fill={SURFACE} stroke={GLASS_WALL} strokeWidth={1.6} />

      {/* Acid solution inside flask */}
      <path
        d="M 112 246 L 200 246 L 220 306 Q 223 317 210 317 L 102 317 Q 89 317 92 306 Z"
        fill={LIQUID}
        stroke={LIQUID_EDGE}
        strokeWidth={1.5}
      />

      {/* H+ proton ions inside flask */}
      <circle cx={124} cy={274 + pulse * 0.6} r={14} fill={CAUTION_SOFT} stroke={PROTON} strokeWidth={1.6} />
      <text x={124} y={274 + pulse * 0.6} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={PROTON}>
        H⁺
      </text>
      <circle cx={188} cy={284 - pulse * 0.6} r={14} fill={CAUTION_SOFT} stroke={PROTON} strokeWidth={1.6} />
      <text x={188} y={284 - pulse * 0.6} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={PROTON}>
        H⁺
      </text>

      {/* Heat flame below flask */}
      <path
        d="M 142 350 Q 156 324 170 350 Q 156 360 142 350 Z"
        fill="var(--flame)"
        opacity={0.85}
      />
      <rect x={126} y={352} width={60} height={8} rx={4} fill={MUTED} opacity={0.5} />

      <text x={156} y={388} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fill={MUTED}>
        Non-specific H⁺; needs heat
      </text>

      {/* Right panel: Living cell mild globular enzyme */}
      <rect x={300} y={56} width={276} height={364} rx={10} fill={SURFACE} stroke={BORDER} strokeWidth={1.3} />
      <text x={438} y={78} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={FG}>
        Living Cell Biocatalyst
      </text>
      <rect x={330} y={96} width={216} height={28} rx={14} fill={SUCCESS_SOFT} stroke={SUCCESS} strokeWidth={1.2} />
      <text x={438} y={110} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={SUCCESS}>
        Mild: 310 K, pH ~7.0
      </text>

      <EnzymeGlobule
        cx={406}
        cy={236}
        scale={1.04}
        pocket="sucrase"
        foldFraction={1}
        label="Globular E"
      />

      {/* Active-site functional group callouts cleanly to right of pocket */}
      <text x={516} y={200} textAnchor="start" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--atom-n)">
        −NH₂
      </text>
      <text x={516} y={236} textAnchor="start" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--atom-o)">
        −OH
      </text>
      <text x={516} y={272} textAnchor="start" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--atom-s)">
        −SH
      </text>

      <text x={438} y={348} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={ACCENT}>
        Folded active-site pocket
      </text>
      <text x={438} y={388} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fill={MUTED}>
        Rapid catalysis at 37 °C
      </text>
    </g>
  )
}

function Step1SubstrateNaming({ t }: { t: number }) {
  const dockShift = SMath.sin(t * 2.0) * 3
  return (
    <g>
      <rect x={112} y={56} width={376} height={30} rx={15} fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth={1.2} />
      <text x={300} y={71} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={FG}>
        maltose + -ase  -&gt;  Maltase
      </text>

      {/* Upper row: Matched substrate (Maltose fits Maltase) */}
      <rect x={24} y={96} width={552} height={172} rx={10} fill={SURFACE} stroke={SUCCESS} strokeWidth={1.5} />
      <text x={40} y={118} dominantBaseline="central" fontSize={15} fontWeight={700} fill={SUCCESS}>
        Complementary fit: Maltose docks &amp; cleaves
      </text>

      <EnzymeGlobule cx={106} cy={184} scale={0.78} pocket="maltase" label="Maltase" />
      <MaltoseGlyph cx={208 + dockShift * 0.4} cy={184} />

      <line x1={276} y1={184} x2={340} y2={184} stroke={SUCCESS} strokeWidth={2.4} />
      <polygon points="334,178 344,184 334,190" fill={SUCCESS} />
      <text x={308} y={164} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={ACCENT}>
        + H₂O
      </text>

      <MaltoseGlyph cx={444} cy={184} split splitGap={22} />
      <text x={444} y={238} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={FG}>
        2 C₆H₁₂O₆ (Glucose)
      </text>

      {/* Lower row: Mismatched substrate (Sucrose rejected) */}
      <rect x={24} y={280} width={552} height={140} rx={10} fill={SURFACE} stroke={BORDER} strokeWidth={1.3} />
      <text x={40} y={302} dominantBaseline="central" fontSize={15} fontWeight={700} fill={PROTON}>
        Shape mismatch: Sucrose cannot enter Maltase
      </text>

      <EnzymeGlobule cx={106} cy={362} scale={0.76} pocket="maltase" label="Maltase" />

      {/* Rejection barrier */}
      <line x1={188} y1={326} x2={188} y2={398} stroke={PROTON} strokeWidth={2.4} strokeDasharray="4 4" />
      <circle cx={188} cy={362} r={14} fill={SURFACE} stroke={PROTON} strokeWidth={2} />
      <text x={188} y={362} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={PROTON}>
        ×
      </text>

      <SucroseGlyph cx={268 - dockShift * 0.6} cy={362} />

      <text x={450} y={348} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={FG}>
        Sucrose (Glc + Fru)
      </text>
      <text x={450} y={376} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fill={MUTED}>
        Needs its own enzyme (Sucrase)
      </text>
    </g>
  )
}

function Step2ReactionNaming({ t }: { t: number }) {
  const shift = SMath.sin(t * 2.2) * 2.5
  return (
    <g>
      <rect x={68} y={56} width={464} height={30} rx={15} fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth={1.2} />
      <text x={300} y={71} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={FG}>
        oxidation + reduction + -ase  -&gt;  Oxidoreductase
      </text>

      <rect x={24} y={96} width={552} height={324} rx={10} fill={SURFACE} stroke={BORDER} strokeWidth={1.3} />
      <text x={300} y={124} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={FG}>
        Dual-Substrate Active Site Couples Electron Transfer
      </text>

      {/* Left: Oxidoreductase holding S1 and S2 simultaneously */}
      <EnzymeGlobule cx={136} cy={246} scale={1.1} pocket="oxidoreductase" label="Enzyme" />

      {/* Upper bound substrate S1(red) */}
      <rect x={228} y={178} width={86} height={38} rx={12} fill={SURFACE} stroke={OX} strokeWidth={2.2} />
      <text x={271} y={197} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={OX}>
        S₁(red)
      </text>

      {/* Lower bound substrate S2(ox) */}
      <rect x={228} y={276} width={86} height={38} rx={12} fill={SURFACE} stroke={RED} strokeWidth={2.2} />
      <text x={271} y={295} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={RED}>
        S₂(ox)
      </text>

      {/* Curved electron / H transfer arrow from S1 to S2 */}
      <path
        d={`M 318 197 Q ${360 + shift} 246 318 295`}
        fill="none"
        stroke={E_ARROW}
        strokeWidth={2.6}
        strokeDasharray="5 3"
      />
      <polygon points="315,289 325,294 316,300" fill={E_ARROW} />
      <text x={358} y={246} textAnchor="start" dominantBaseline="central" fontSize={15} fontWeight={700} fill={E_ARROW}>
        e⁻ / [H]
      </text>

      {/* Reaction forward arrow */}
      <line x1={420} y1={246} x2={456} y2={246} stroke={FG} strokeWidth={2.4} />
      <polygon points="450,240 460,246 450,252" fill={FG} />

      {/* Right: Transformed product pair */}
      <rect x={470} y={178} width={86} height={38} rx={12} fill={SURFACE} stroke={RED} strokeWidth={2.2} />
      <text x={513} y={197} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={RED}>
        S₁(ox)
      </text>

      <rect x={470} y={276} width={86} height={38} rx={12} fill={SURFACE} stroke={OX} strokeWidth={2.2} />
      <text x={513} y={295} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={OX}>
        S₂(red)
      </text>

      {/* Bottom explanation strip */}
      <rect x={44} y={352} width={512} height={48} rx={8} fill={RAISED} stroke={BORDER} strokeWidth={1} />
      <text x={300} y={376} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fill={FG}>
        S₁ is oxidised at the exact instant S₂ is reduced inside one pocket
      </text>
    </g>
  )
}

function Step3Denaturation({ t }: { t: number }) {
  const wiggle = SMath.sin(t * 2.5) * 0.04
  return (
    <g>
      <rect x={64} y={56} width={472} height={30} rx={15} fill={CAUTION_SOFT} stroke={CAUTION} strokeWidth={1.2} />
      <text x={300} y={71} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={CAUTION}>
        High heat (&gt; 330 K) or sharp pH shift unfolds the globule
      </text>

      {/* Left card: Native */}
      <rect x={24} y={96} width={258} height={324} rx={10} fill={SURFACE} stroke={SUCCESS} strokeWidth={1.5} />
      <text x={153} y={120} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={SUCCESS}>
        Native (310 K, pH 7.0)
      </text>

      <EnzymeGlobule cx={126} cy={224} scale={0.84} pocket="sucrase" foldFraction={1} />
      <SucroseGlyph cx={222} cy={224} />

      <text x={153} y={336} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={SUCCESS}>
        H-bonds hold 2° &amp; 3° folds
      </text>
      <text x={153} y={372} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fill={MUTED}>
        Active site binds substrate
      </text>

      {/* Center transition arrow */}
      <line x1={286} y1={224} x2={312} y2={224} stroke={CAUTION} strokeWidth={2.6} />
      <polygon points="306,218 316,224 306,230" fill={CAUTION} />

      {/* Right card: Denatured */}
      <rect x={318} y={96} width={258} height={324} rx={10} fill={SURFACE} stroke={PROTON} strokeWidth={1.5} />
      <text x={447} y={120} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={PROTON}>
        Denatured (Unfolded)
      </text>

      <EnzymeGlobule cx={447} cy={220} scale={0.82} pocket="sucrase" foldFraction={Math.max(0, 0.04 + wiggle)} />

      <text x={447} y={302} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={PROTON}>
        Pocket collapsed: no fit
      </text>
      <text x={447} y={338} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={CAUTION}>
        2° &amp; 3° structures lost
      </text>
      <text x={447} y={372} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fill={FG}>
        1° peptide chain stays intact
      </text>
    </g>
  )
}

export function EnzymeSpecificityAndNaming({ step, reducedMotion }: EnzymeSpecificityAndNamingProps) {
  const spec = getSpecificityNamingStep(step)
  const time = useAmbientTime(reducedMotion)

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`Enzyme specificity and naming, ${spec.badge}: ${spec.title}`}
      data-step={spec.index}
      style={{
        width: '100%',
        height: '100%',
        maxHeight: '100%',
        display: 'block',
        fontFamily: 'var(--font-sans)',
      }}
    >
      <rect x={14} y={10} width={104} height={28} rx={14} fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth={1.2} />
      <text x={66} y={24} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={FG}>
        {spec.badge}
      </text>
      <text x={130} y={24} dominantBaseline="central" fontSize={18} fontWeight={700} fill={FG}>
        {spec.title}
      </text>

      <rect x={14} y={46} width={572} height={384} rx={12} fill={RAISED} stroke={BORDER} strokeWidth={1.3} />

      {spec.index === 0 && <Step0MildVsAcid t={time} />}
      {spec.index === 1 && <Step1SubstrateNaming t={time} />}
      {spec.index === 2 && <Step2ReactionNaming t={time} />}
      {spec.index === 3 && <Step3Denaturation t={time} />}

      <text x={W / 2} y={453} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fill={MUTED}>
        {spec.footer}
      </text>
    </svg>
  )
}

export { SPECIFICITY_NAMING_STEP_COUNT }
