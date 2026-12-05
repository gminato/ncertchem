'use client'

import { getDiagnosticTestsStep } from './diagnostic-tests-steps'
import stageStyles from '@/components/animations/c12-stage.module.css'

export interface AmineDiagnosticTestsProps {
  step: number
  reducedMotion: boolean
}

const W = 580
const H = 440

const INK = 'var(--fg)'
const MUTED = 'var(--fg-muted)'
const SURFACE = 'var(--surface)'
const RAISED = 'var(--surface-raised)'
const BORDER = 'var(--border)'
const ATOM_N = 'var(--atom-n)'
const ATOM_O = 'var(--atom-o)'
const ATOM_S = 'var(--atom-s)'
const ATOM_HAL = 'var(--atom-hal)'
const ACCENT = 'var(--accent)'
const ACCENT_SOFT = 'var(--accent-soft)'
const SUCCESS = 'var(--success)'
const SUCCESS_SOFT = 'var(--success-soft)'
const CAUTION = 'var(--caution)'
const CAUTION_SOFT = 'var(--caution-soft)'
const HEAT = 'var(--heat)'
const COOLANT = 'var(--coolant)'
const GLASS_WALL = 'var(--glass-wall)'
const GLASS_FILL = 'var(--glass-fill)'
const LIQUID = 'var(--liquid)'
const LIQUID_EDGE = 'var(--liquid-edge)'
const PRECIPITATE = 'var(--precipitate)'
const BOND = 'var(--bond)'

function StepHeader({ title, badge }: { title: string; badge: string }) {
  return (
    <g>
      <text x={24} y={34} fontSize={17} fontWeight={700} fill={INK}>
        {title}
      </text>
      <rect x={448} y={14} width={110} height={26} rx={13} fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth={1.2} />
      <text x={503} y={32} textAnchor="middle" fontSize={14} fontWeight={600} fill={ACCENT}>
        {badge}
      </text>
      <line x1={24} y1={48} x2={556} y2={48} stroke={BORDER} strokeWidth={1.2} />
    </g>
  )
}

function BenzeneHex({ cx, cy, r = 24 }: { cx: number; cy: number; r?: number }) {
  const pts = Array.from({ length: 6 }, (_, i) => {
    const a = ((i * 60) * Math.PI) / 180
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`
  }).join(' ')
  return (
    <g>
      <polygon points={pts} fill="none" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <circle cx={cx} cy={cy} r={r * 0.6} fill="none" stroke={INK} strokeWidth={1.5} strokeDasharray="4 3" />
    </g>
  )
}

function TestTube({
  cx,
  topY,
  height = 136,
  width = 56,
  liquidFill = LIQUID,
  liquidHeight = 68,
}: {
  cx: number
  topY: number
  height?: number
  width?: number
  liquidFill?: string
  liquidHeight?: number
}) {
  const x0 = cx - width / 2
  const r = width / 2
  const bodyBottom = topY + height - r
  const liqTop = topY + height - liquidHeight
  return (
    <g>
      {/* Liquid */}
      <path
        d={`M ${x0 + 3} ${liqTop} L ${x0 + 3} ${bodyBottom} A ${r - 3} ${r - 3} 0 0 0 ${x0 + width - 3} ${bodyBottom} L ${x0 + width - 3} ${liqTop} Z`}
        fill={liquidFill}
      />
      <line x1={x0 + 3} y1={liqTop} x2={x0 + width - 3} y2={liqTop} stroke={LIQUID_EDGE} strokeWidth={1.5} />
      {/* Glass body */}
      <path
        d={`M ${x0} ${topY} L ${x0} ${bodyBottom} A ${r} ${r} 0 0 0 ${x0 + width} ${bodyBottom} L ${x0 + width} ${topY}`}
        fill={GLASS_FILL}
        stroke={GLASS_WALL}
        strokeWidth={2.2}
      />
      {/* Rim */}
      <line x1={x0 - 5} y1={topY} x2={x0 + width + 5} y2={topY} stroke={GLASS_WALL} strokeWidth={3} strokeLinecap="round" />
    </g>
  )
}

function StepCarbylamine() {
  return (
    <g>
      <StepHeader title="Carbylamine Test (1° Amines Only)" badge="Section 9.6.4" />

      <text x={290} y={76} textAnchor="middle" fontSize={15} fontWeight={600} fill={MUTED}>
        Reagent: CHCl₃ + 3 KOH (ethanolic), Heat
      </text>

      {/* Tube 1: 1° Amine (Positive) */}
      <rect x={24} y={92} width={172} height={246} rx={12} fill={SUCCESS_SOFT} stroke={SUCCESS} strokeWidth={1.5} />
      <text x={110} y={116} textAnchor="middle" fontSize={15} fontWeight={700} fill={INK}>
        1° Amine (R–NH₂)
      </text>
      {/* Foul odour waves */}
      <path d="M 92 152 Q 86 140 94 128" fill="none" stroke={HEAT} strokeWidth={2.2} strokeLinecap="round" />
      <path d="M 110 150 Q 104 138 112 126" fill="none" stroke={HEAT} strokeWidth={2.2} strokeLinecap="round" />
      <path d="M 128 152 Q 122 140 130 128" fill="none" stroke={HEAT} strokeWidth={2.2} strokeLinecap="round" />
      <TestTube cx={110} topY={158} height={116} width={52} liquidHeight={58} />
      {/* Flame below */}
      <path d="M 110 278 Q 100 294 110 302 Q 120 294 110 278 Z" fill={HEAT} />
      <text x={110} y={326} textAnchor="middle" fontSize={14} fontWeight={700} fill={SUCCESS}>
        R–NC (foul odour)
      </text>

      {/* Tube 2: 2° Amine */}
      <rect x={208} y={92} width={164} height={246} rx={12} fill={RAISED} stroke={BORDER} strokeWidth={1.2} />
      <text x={290} y={116} textAnchor="middle" fontSize={15} fontWeight={700} fill={INK}>
        2° Amine (R₂NH)
      </text>
      <TestTube cx={290} topY={158} height={116} width={52} liquidHeight={58} />
      <text x={290} y={302} textAnchor="middle" fontSize={15} fontWeight={700} fill={MUTED}>
        No Reaction
      </text>
      <text x={290} y={326} textAnchor="middle" fontSize={14} fill={MUTED}>
        Only 1 N–H bond
      </text>

      {/* Tube 3: 3° Amine */}
      <rect x={384} y={92} width={172} height={246} rx={12} fill={RAISED} stroke={BORDER} strokeWidth={1.2} />
      <text x={470} y={116} textAnchor="middle" fontSize={15} fontWeight={700} fill={INK}>
        3° Amine (R₃N)
      </text>
      <TestTube cx={470} topY={158} height={116} width={52} liquidHeight={58} />
      <text x={470} y={302} textAnchor="middle" fontSize={15} fontWeight={700} fill={MUTED}>
        No Reaction
      </text>
      <text x={470} y={326} textAnchor="middle" fontSize={14} fill={MUTED}>
        0 N–H bonds
      </text>

      {/* Bottom balanced equation */}
      <rect x={24} y={356} width={532} height={62} rx={10} fill={SURFACE} stroke={BORDER} strokeWidth={1.2} />
      <text x={290} y={382} textAnchor="middle" fontSize={15} fontWeight={700} fill={INK}>
        R–NH₂ + CHCl₃ + 3 KOH (Heat) → R–NC + 3 KCl + 3 H₂O
      </text>
      <text x={290} y={406} textAnchor="middle" fontSize={14} fill={MUTED}>
        Positive for both aliphatic and aromatic primary amines
      </text>
    </g>
  )
}

function StepNitrousAliphatic() {
  return (
    <g>
      <StepHeader title="Nitrous Acid + 1° Aliphatic Amine" badge="Section 9.6.5" />

      {/* Left: Reactants */}
      <rect x={22} y={78} width={144} height={192} rx={12} fill={RAISED} stroke={BORDER} strokeWidth={1.2} />
      <text x={94} y={114} textAnchor="middle" fontSize={16} fontWeight={700} fill={ATOM_N}>
        R–NH₂
      </text>
      <text x={94} y={146} textAnchor="middle" fontSize={15} fontWeight={600} fill={INK}>
        + HNO₂
      </text>
      <text x={94} y={176} textAnchor="middle" fontSize={14} fill={MUTED}>
        (NaNO₂ + HCl)
      </text>
      <text x={94} y={244} textAnchor="middle" fontSize={14} fontWeight={600} fill={MUTED}>
        in situ HNO₂
      </text>

      {/* Arrow 1 */}
      <line x1={170} y1={174} x2={194} y2={174} stroke={MUTED} strokeWidth={2.2} />
      <polygon points="202,174 192,169 192,179" fill={MUTED} />

      {/* Center: Unstable diazonium */}
      <rect
        x={206}
        y={78}
        width={158}
        height={192}
        rx={12}
        fill={CAUTION_SOFT}
        stroke={CAUTION}
        strokeWidth={1.5}
        strokeDasharray="6 4"
      />
      <text x={285} y={112} textAnchor="middle" fontSize={14} fontWeight={700} fill={CAUTION}>
        Unstable Ion
      </text>
      <text x={285} y={168} textAnchor="middle" fontSize={18} fontWeight={700} fill={INK}>
        [R–N₂⁺Cl⁻]
      </text>
      <text x={285} y={208} textAnchor="middle" fontSize={14} fill={MUTED}>
        Breaks down at once
      </text>
      <text x={285} y={232} textAnchor="middle" fontSize={14} fontWeight={600} fill={CAUTION}>
        even in the cold
      </text>

      {/* Arrow 2 */}
      <line x1={368} y1={174} x2={394} y2={174} stroke={MUTED} strokeWidth={2.2} />
      <polygon points="402,174 392,169 392,179" fill={MUTED} />
      <text x={385} y={160} textAnchor="middle" fontSize={14} fontWeight={600} fill={MUTED}>
        H₂O
      </text>

      {/* Right: Bubbling test tube */}
      <rect x={406} y={78} width={152} height={248} rx={12} fill={SUCCESS_SOFT} stroke={SUCCESS} strokeWidth={1.5} />
      <text x={482} y={106} textAnchor="middle" fontSize={15} fontWeight={700} fill={SUCCESS}>
        N₂ Gas Evolves
      </text>
      <TestTube cx={482} topY={132} height={138} width={60} liquidHeight={76} />
      {/* Rising N2 bubbles */}
      <circle cx={472} cy={222} r={4.5} fill="var(--bubble-fill)" stroke={ACCENT} strokeWidth={1.2} />
      <circle cx={488} cy={200} r={5.5} fill="var(--bubble-fill)" stroke={ACCENT} strokeWidth={1.2} />
      <circle cx={476} cy={176} r={5} fill="var(--bubble-fill)" stroke={ACCENT} strokeWidth={1.2} />
      <circle cx={490} cy={148} r={4.5} fill="var(--bubble-fill)" stroke={ACCENT} strokeWidth={1.2} />
      <circle cx={480} cy={120} r={4} fill="var(--bubble-fill)" stroke={ACCENT} strokeWidth={1.2} />
      <text x={482} y={298} textAnchor="middle" fontSize={15} fontWeight={700} fill={INK}>
        R–OH + N₂↑ + HCl
      </text>

      {/* Bottom analytical callout */}
      <rect x={22} y={344} width={536} height={74} rx={10} fill={SURFACE} stroke={BORDER} strokeWidth={1.2} />
      <text x={290} y={373} textAnchor="middle" fontSize={15} fontWeight={700} fill={INK}>
        1 mol R–NH₂ → 1 mol N₂ gas (quantitative)
      </text>
      <text x={290} y={399} textAnchor="middle" fontSize={14} fill={MUTED}>
        Used analytically to estimate amino acids and proteins
      </text>
    </g>
  )
}

function StepNitrousAromatic() {
  return (
    <g>
      <StepHeader title="Diazotisation of Aniline (273–278 K)" badge="Section 9.6.5" />

      {/* Left: Aniline + reagents */}
      <rect x={24} y={76} width={186} height={242} rx={12} fill={RAISED} stroke={BORDER} strokeWidth={1.2} />
      <text x={117} y={104} textAnchor="middle" fontSize={15} fontWeight={700} fill={INK}>
        Aniline (1° Aromatic)
      </text>
      <BenzeneHex cx={84} cy={184} r={30} />
      <line x1={114} y1={184} x2={132} y2={184} stroke={BOND} strokeWidth={2.4} />
      <text x={158} y={190} textAnchor="middle" fontSize={17} fontWeight={700} fill={ATOM_N}>
        NH₂
      </text>
      <text x={117} y={258} textAnchor="middle" fontSize={15} fontWeight={600} fill={INK}>
        + NaNO₂ + 2 HCl
      </text>
      <text x={117} y={286} textAnchor="middle" fontSize={14} fill={MUTED}>
        Diazotisation mixture
      </text>

      {/* Reaction arrow */}
      <line x1={216} y1={188} x2={278} y2={188} stroke={COOLANT} strokeWidth={2.6} />
      <polygon points="286,188 275,182 275,194" fill={COOLANT} />
      <text x={251} y={170} textAnchor="middle" fontSize={14} fontWeight={700} fill={COOLANT}>
        Ice bath
      </text>
      <text x={251} y={214} textAnchor="middle" fontSize={14} fontWeight={700} fill={INK}>
        273–278 K
      </text>

      {/* Right: Ice bath with flask */}
      <rect x={294} y={76} width={262} height={242} rx={12} fill={ACCENT_SOFT} stroke={COOLANT} strokeWidth={1.6} />
      <text x={425} y={104} textAnchor="middle" fontSize={15} fontWeight={700} fill={INK}>
        Benzenediazonium Chloride
      </text>

      {/* Ice bath tub */}
      <rect x={320} y={214} width={210} height={58} rx={10} fill={COOLANT} fillOpacity={0.22} stroke={COOLANT} strokeWidth={1.8} />
      {/* Ice cubes */}
      <rect x={332} y={226} width={22} height={20} rx={3} fill={SURFACE} fillOpacity={0.85} stroke={COOLANT} strokeWidth={1.2} />
      <rect x={360} y={236} width={20} height={18} rx={3} fill={SURFACE} fillOpacity={0.85} stroke={COOLANT} strokeWidth={1.2} />
      <rect x={476} y={228} width={22} height={20} rx={3} fill={SURFACE} fillOpacity={0.85} stroke={COOLANT} strokeWidth={1.2} />
      <rect x={502} y={238} width={18} height={18} rx={3} fill={SURFACE} fillOpacity={0.85} stroke={COOLANT} strokeWidth={1.2} />

      {/* Molecule inside chilled zone */}
      <rect x={344} y={124} width={164} height={96} rx={10} fill={SURFACE} stroke={ACCENT} strokeWidth={1.4} />
      <BenzeneHex cx={386} cy={172} r={24} />
      <line x1={410} y1={172} x2={426} y2={172} stroke={BOND} strokeWidth={2.2} />
      <text x={464} y={178} textAnchor="middle" fontSize={16} fontWeight={700} fill={ATOM_N}>
        N₂⁺Cl⁻
      </text>

      <text x={425} y={300} textAnchor="middle" fontSize={14} fontWeight={600} fill={INK}>
        Stable in cold + NaCl + 2 H₂O
      </text>

      {/* Bottom footer */}
      <rect x={24} y={338} width={532} height={80} rx={10} fill={SURFACE} stroke={BORDER} strokeWidth={1.2} />
      <text x={290} y={368} textAnchor="middle" fontSize={15} fontWeight={700} fill={INK}>
        Key intermediate for aromatic synthesis (Section 9.7)
      </text>
      <text x={290} y={396} textAnchor="middle" fontSize={14} fill={MUTED}>
        2° and 3° amines react differently and do not form diazonium salts
      </text>
    </g>
  )
}

function StepHinsbergPrimary() {
  return (
    <g>
      <StepHeader title="Hinsberg Test: Why 1° Product Dissolves" badge="Section 9.6.6" />

      {/* Top reaction: C6H5SO2Cl + C2H5NH2 -> C6H5SO2NHC2H5 */}
      <rect x={22} y={64} width={536} height={154} rx={12} fill={RAISED} stroke={BORDER} strokeWidth={1.2} />
      <text x={40} y={88} fontSize={14} fontWeight={700} fill={ACCENT}>
        1. Sulphonamide Formation
      </text>

      {/* Benzenesulphonyl chloride */}
      <BenzeneHex cx={64} cy={150} r={22} />
      <line x1={86} y1={150} x2={100} y2={150} stroke={BOND} strokeWidth={2} />
      <text x={112} y={156} textAnchor="middle" fontSize={17} fontWeight={700} fill={ATOM_S}>
        S
      </text>
      <line x1={109} y1={138} x2={109} y2={122} stroke={BOND} strokeWidth={1.8} />
      <line x1={115} y1={138} x2={115} y2={122} stroke={BOND} strokeWidth={1.8} />
      <text x={112} y={116} textAnchor="middle" fontSize={14} fontWeight={700} fill={ATOM_O}>
        O
      </text>
      <line x1={109} y1={162} x2={109} y2={178} stroke={BOND} strokeWidth={1.8} />
      <line x1={115} y1={162} x2={115} y2={178} stroke={BOND} strokeWidth={1.8} />
      <text x={112} y={196} textAnchor="middle" fontSize={14} fontWeight={700} fill={ATOM_O}>
        O
      </text>
      <line x1={122} y1={150} x2={136} y2={150} stroke={BOND} strokeWidth={2} />
      <text x={148} y={156} textAnchor="middle" fontSize={15} fontWeight={700} fill={ATOM_HAL}>
        Cl
      </text>

      <text x={176} y={156} textAnchor="middle" fontSize={16} fill={MUTED}>
        +
      </text>
      <text x={228} y={156} textAnchor="middle" fontSize={15} fontWeight={700} fill={ATOM_N}>
        H₂N–C₂H₅
      </text>

      {/* Arrow */}
      <line x1={276} y1={150} x2={308} y2={150} stroke={MUTED} strokeWidth={2.2} />
      <polygon points="316,150 306,145 306,155" fill={MUTED} />
      <text x={294} y={136} textAnchor="middle" fontSize={14} fill={MUTED}>
        -HCl
      </text>

      {/* Product: N-Ethylbenzenesulphonamide with highlighted N-H */}
      <BenzeneHex cx={354} cy={150} r={22} />
      <line x1={376} y1={150} x2={390} y2={150} stroke={BOND} strokeWidth={2} />
      <text x={402} y={156} textAnchor="middle" fontSize={17} fontWeight={700} fill={ATOM_S}>
        S
      </text>
      <line x1={399} y1={138} x2={399} y2={122} stroke={BOND} strokeWidth={1.8} />
      <line x1={405} y1={138} x2={405} y2={122} stroke={BOND} strokeWidth={1.8} />
      <text x={402} y={116} textAnchor="middle" fontSize={14} fontWeight={700} fill={ATOM_O}>
        O
      </text>
      <line x1={399} y1={162} x2={399} y2={178} stroke={BOND} strokeWidth={1.8} />
      <line x1={405} y1={162} x2={405} y2={178} stroke={BOND} strokeWidth={1.8} />
      <text x={402} y={196} textAnchor="middle" fontSize={14} fontWeight={700} fill={ATOM_O}>
        O
      </text>

      <line x1={412} y1={150} x2={436} y2={150} stroke={BOND} strokeWidth={2.2} />
      <text x={448} y={156} textAnchor="middle" fontSize={17} fontWeight={700} fill={ATOM_N}>
        N
      </text>
      {/* Highlighted acidic H */}
      <rect x={432} y={168} width={32} height={32} rx={16} fill={CAUTION_SOFT} stroke={CAUTION} strokeWidth={1.6} />
      <line x1={448} y1={160} x2={448} y2={172} stroke={CAUTION} strokeWidth={2.2} />
      <text x={448} y={190} textAnchor="middle" fontSize={15} fontWeight={700} fill={CAUTION}>
        H
      </text>
      <line x1={458} y1={150} x2={474} y2={150} stroke={BOND} strokeWidth={2} />
      <text x={480} y={156} textAnchor="start" fontSize={15} fontWeight={600} fill={INK}>
        C₂H₅
      </text>

      {/* Bottom: Alkali dissolution */}
      <rect x={22} y={236} width={536} height={182} rx={12} fill={SUCCESS_SOFT} stroke={SUCCESS} strokeWidth={1.5} />
      <text x={40} y={264} fontSize={15} fontWeight={700} fill={SUCCESS}>
        2. Deprotonation in Aqueous Alkali (KOH)
      </text>

      <text x={40} y={298} fontSize={15} fontWeight={600} fill={INK}>
        –SO₂– withdraws electrons from N
      </text>
      <text x={40} y={324} fontSize={14} fill={MUTED}>
        Remaining N–H proton becomes strongly acidic
      </text>

      <rect x={40} y={346} width={346} height={54} rx={10} fill={SURFACE} stroke={SUCCESS} strokeWidth={1.4} />
      <text x={213} y={379} textAnchor="middle" fontSize={15} fontWeight={700} fill={INK}>
        C₆H₅SO₂N⁻(C₂H₅) K⁺  (Soluble salt)
      </text>

      {/* Clear solution mini-tube */}
      <TestTube cx={472} topY={276} height={104} width={48} liquidHeight={56} />
      <text x={472} y={404} textAnchor="middle" fontSize={14} fontWeight={700} fill={SUCCESS}>
        Clear solution
      </text>
    </g>
  )
}

function StepHinsbergComparison() {
  return (
    <g>
      <StepHeader title="Hinsberg Three-Flask Separation" badge="Section 9.6.6" />

      <text x={290} y={74} textAnchor="middle" fontSize={15} fontWeight={600} fill={MUTED}>
        After (1) Benzenesulphonyl chloride (C₆H₅SO₂Cl) + (2) Aqueous KOH
      </text>

      {/* 1° Amine */}
      <rect x={20} y={90} width={172} height={268} rx={12} fill={SUCCESS_SOFT} stroke={SUCCESS} strokeWidth={1.5} />
      <text x={106} y={116} textAnchor="middle" fontSize={15} fontWeight={700} fill={INK}>
        1° (C₂H₅NH₂)
      </text>
      <TestTube cx={106} topY={132} height={124} width={54} liquidHeight={68} />
      <text x={106} y={282} textAnchor="middle" fontSize={15} fontWeight={700} fill={SUCCESS}>
        Soluble in Alkali
      </text>
      <text x={106} y={308} textAnchor="middle" fontSize={14} fill={INK}>
        C₆H₅SO₂NHC₂H₅
      </text>
      <text x={106} y={334} textAnchor="middle" fontSize={14} fill={MUTED}>
        1 acidic N–H bond
      </text>

      {/* 2° Amine */}
      <rect x={204} y={90} width={172} height={268} rx={12} fill={CAUTION_SOFT} stroke={CAUTION} strokeWidth={1.5} />
      <text x={290} y={116} textAnchor="middle" fontSize={15} fontWeight={700} fill={INK}>
        2° ((C₂H₅)₂NH)
      </text>
      <TestTube cx={290} topY={132} height={124} width={54} liquidHeight={68} />
      {/* Settled insoluble precipitate at bottom of tube */}
      <path d="M 267 234 Q 290 254 313 234 L 308 244 Q 290 256 272 244 Z" fill={PRECIPITATE} stroke={CAUTION} strokeWidth={1.2} />
      <circle cx={280} cy={238} r={3} fill={PRECIPITATE} stroke={CAUTION} strokeWidth={0.9} />
      <circle cx={292} cy={241} r={3.5} fill={PRECIPITATE} stroke={CAUTION} strokeWidth={0.9} />
      <circle cx={302} cy={237} r={3} fill={PRECIPITATE} stroke={CAUTION} strokeWidth={0.9} />
      <text x={290} y={282} textAnchor="middle" fontSize={15} fontWeight={700} fill={CAUTION}>
        Insoluble Solid
      </text>
      <text x={290} y={308} textAnchor="middle" fontSize={14} fill={INK}>
        C₆H₅SO₂N(C₂H₅)₂
      </text>
      <text x={290} y={334} textAnchor="middle" fontSize={14} fill={MUTED}>
        0 N–H bonds
      </text>

      {/* 3° Amine */}
      <rect x={388} y={90} width={172} height={268} rx={12} fill={RAISED} stroke={BORDER} strokeWidth={1.3} />
      <text x={474} y={116} textAnchor="middle" fontSize={15} fontWeight={700} fill={INK}>
        3° ((C₂H₅)₃N)
      </text>
      <TestTube cx={474} topY={132} height={124} width={54} liquidHeight={68} />
      <text x={474} y={282} textAnchor="middle" fontSize={15} fontWeight={700} fill={MUTED}>
        No Reaction
      </text>
      <text x={474} y={308} textAnchor="middle" fontSize={14} fill={INK}>
        Unreacted amine
      </text>
      <text x={474} y={334} textAnchor="middle" fontSize={14} fill={MUTED}>
        0 N–H bonds
      </text>

      {/* Bottom caption */}
      <rect x={20} y={372} width={540} height={48} rx={10} fill={SURFACE} stroke={BORDER} strokeWidth={1.2} />
      <text x={290} y={402} textAnchor="middle" fontSize={14} fontWeight={600} fill={INK}>
        Distinguishes and separates 1°, 2° and 3° amine mixtures cleanly
      </text>
    </g>
  )
}

export function AmineDiagnosticTests({ step }: AmineDiagnosticTestsProps) {
  const current = getDiagnosticTestsStep(step)

  return (
    <svg
      className={stageStyles.svg}
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={current.ariaLabel}
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      <rect x={0} y={0} width={W} height={H} rx={14} fill={SURFACE} />
      {current.stepIndex === 0 && <StepCarbylamine />}
      {current.stepIndex === 1 && <StepNitrousAliphatic />}
      {current.stepIndex === 2 && <StepNitrousAromatic />}
      {current.stepIndex === 3 && <StepHinsbergPrimary />}
      {current.stepIndex === 4 && <StepHinsbergComparison />}
    </svg>
  )
}
