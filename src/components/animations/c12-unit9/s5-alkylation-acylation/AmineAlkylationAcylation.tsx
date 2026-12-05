'use client'

import { CurvedArrow } from '@/components/organic'
import { getAlkylationAcylationStep, HALIDE_ORDER } from './alkylation-acylation-steps'
import stageStyles from '@/components/animations/c12-stage.module.css'

export interface AmineAlkylationAcylationProps {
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
const ATOM_HAL = 'var(--atom-hal)'
const LONE_PAIR = 'var(--lone-pair)'
const LONE_EDGE = 'var(--lone-pair-edge)'
const ACCENT = 'var(--accent)'
const ACCENT_SOFT = 'var(--accent-soft)'
const SUCCESS = 'var(--success)'
const SUCCESS_SOFT = 'var(--success-soft)'
const CAUTION = 'var(--caution)'
const CAUTION_SOFT = 'var(--caution-soft)'
const DELTA_PLUS = 'var(--delta-plus)'
const DELTA_MINUS = 'var(--delta-minus)'
const BOND = 'var(--bond)'

function BenzeneHex({ cx, cy, r = 24 }: { cx: number; cy: number; r?: number }) {
  const pts = Array.from({ length: 6 }, (_, i) => {
    const a = ((i * 60) * Math.PI) / 180
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`
  }).join(' ')
  return (
    <g>
      <polygon points={pts} fill="none" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <circle cx={cx} cy={cy} r={r * 0.6} fill="none" stroke={INK} strokeWidth={1.6} strokeDasharray="4 3" />
    </g>
  )
}

function PyridineHex({ cx, cy, r = 22 }: { cx: number; cy: number; r?: number }) {
  const verts = Array.from({ length: 6 }, (_, i) => {
    const a = ((-90 + i * 60) * Math.PI) / 180
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) }
  })
  const pathD = `M ${verts[0].x.toFixed(1)} ${verts[0].y.toFixed(1)} L ${verts[1].x.toFixed(1)} ${verts[1].y.toFixed(1)} L ${verts[2].x.toFixed(1)} ${verts[2].y.toFixed(1)} L ${verts[3].x.toFixed(1)} ${verts[3].y.toFixed(1)} L ${verts[4].x.toFixed(1)} ${verts[4].y.toFixed(1)} L ${verts[5].x.toFixed(1)} ${verts[5].y.toFixed(1)} Z`
  return (
    <g>
      <path d={pathD} fill="none" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      <circle cx={cx} cy={cy} r={r * 0.54} fill="none" stroke={INK} strokeWidth={1.4} strokeDasharray="3 3" />
      <rect x={cx - 10} y={cy + r - 11} width={20} height={18} rx={4} fill={SURFACE} />
      <text x={cx} y={cy + r + 3} textAnchor="middle" fontSize={14} fontWeight={700} fill={ATOM_N}>
        N
      </text>
    </g>
  )
}

function LonePairDots({ cx, cy, vertical = false }: { cx: number; cy: number; vertical?: boolean }) {
  return (
    <g>
      <ellipse
        cx={cx}
        cy={cy}
        rx={vertical ? 7 : 12}
        ry={vertical ? 12 : 7}
        fill={LONE_PAIR}
        fillOpacity={0.22}
        stroke={LONE_EDGE}
        strokeWidth={1.2}
      />
      <circle cx={vertical ? cx : cx - 4} cy={vertical ? cy - 4 : cy} r={2.4} fill={LONE_EDGE} />
      <circle cx={vertical ? cx : cx + 4} cy={vertical ? cy + 4 : cy} r={2.4} fill={LONE_EDGE} />
    </g>
  )
}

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

function StepAlkylation() {
  const ladder = [
    { label: '1° Amine', formula: 'R–NH₂', lp: true, x: 74 },
    { label: '2° Amine', formula: 'R₂NH', lp: true, x: 216 },
    { label: '3° Amine', formula: 'R₃N', lp: true, x: 358 },
    { label: 'Quaternary', formula: 'R₄N⁺X⁻', lp: false, x: 500 },
  ]

  return (
    <g>
      <StepHeader title="Stepwise Nucleophilic Alkylation" badge="Section 9.6.2" />

      {/* Top mechanism panel */}
      <rect x={24} y={64} width={532} height={134} rx={12} fill={RAISED} stroke={BORDER} strokeWidth={1.2} />
      <text x={42} y={88} fontSize={14} fontWeight={600} fill={MUTED}>
        Nucleophilic attack via N lone pair
      </text>

      {/* R-NH2 */}
      <text x={116} y={150} textAnchor="end" fontSize={18} fontWeight={700} fill={INK}>
        R
      </text>
      <line x1={122} y1={144} x2={148} y2={144} stroke={BOND} strokeWidth={2.4} />
      <text x={162} y={150} textAnchor="middle" fontSize={20} fontWeight={700} fill={ATOM_N}>
        N
      </text>
      <text x={171} y={150} textAnchor="start" fontSize={18} fontWeight={600} fill={INK}>
        H₂
      </text>
      <LonePairDots cx={162} cy={118} />

      {/* R'-X */}
      <text x={312} y={150} textAnchor="middle" fontSize={18} fontWeight={700} fill={INK}>
        R&apos;
      </text>
      <text x={312} y={176} textAnchor="middle" fontSize={14} fontWeight={700} fill={DELTA_PLUS}>
        δ+
      </text>
      <line x1={328} y1={144} x2={366} y2={144} stroke={BOND} strokeWidth={2.4} />
      <text x={382} y={150} textAnchor="middle" fontSize={19} fontWeight={700} fill={ATOM_HAL}>
        X
      </text>
      <text x={382} y={176} textAnchor="middle" fontSize={14} fontWeight={700} fill={DELTA_MINUS}>
        δ-
      </text>

      {/* Curved arrows */}
      <CurvedArrow from={{ x: 174, y: 112 }} to={{ x: 304, y: 128 }} bend={-0.36} headSize={10} />
      <CurvedArrow from={{ x: 348, y: 138 }} to={{ x: 382, y: 126 }} bend={-0.48} headSize={9} />

      {/* Displaced X- */}
      <line x1={418} y1={144} x2={456} y2={144} stroke={MUTED} strokeWidth={2} />
      <polygon points="464,144 453,139 453,149" fill={MUTED} />
      <text x={508} y={142} textAnchor="middle" fontSize={16} fontWeight={700} fill={INK}>
        R–NHR&apos;
      </text>
      <text x={508} y={168} textAnchor="middle" fontSize={15} fontWeight={600} fill={ATOM_HAL}>
        + HX
      </text>

      {/* 4-stage cascade */}
      <text x={24} y={226} fontSize={15} fontWeight={600} fill={INK}>
        Successive substitution with excess R–X:
      </text>
      {ladder.map((item, idx) => (
        <g key={item.label}>
          <rect
            x={item.x - 50}
            y={242}
            width={100}
            height={88}
            rx={10}
            fill={idx === 3 ? ACCENT_SOFT : SURFACE}
            stroke={idx === 3 ? ACCENT : BORDER}
            strokeWidth={idx === 3 ? 1.8 : 1.2}
          />
          <text x={item.x} y={264} textAnchor="middle" fontSize={14} fontWeight={600} fill={idx === 3 ? ACCENT : MUTED}>
            {item.label}
          </text>
          <text x={item.x} y={295} textAnchor="middle" fontSize={17} fontWeight={700} fill={INK}>
            {item.formula}
          </text>
          {item.lp ? (
            <text x={item.x} y={319} textAnchor="middle" fontSize={14} fill={ATOM_N}>
              1 lone pair
            </text>
          ) : (
            <text x={item.x} y={319} textAnchor="middle" fontSize={14} fontWeight={600} fill={ACCENT}>
              0 lone pairs
            </text>
          )}
          {idx < 3 && (
            <g>
              <line x1={item.x + 54} y1={286} x2={item.x + 82} y2={286} stroke={MUTED} strokeWidth={2} />
              <polygon points={`${item.x + 88},286 ${item.x + 79},281 ${item.x + 79},291`} fill={MUTED} />
              <text x={item.x + 71} y={272} textAnchor="middle" fontSize={14} fontWeight={600} fill={MUTED}>
                R–X
              </text>
            </g>
          )}
        </g>
      ))}

      {/* Halide order footer */}
      <rect x={24} y={352} width={532} height={64} rx={10} fill={SUCCESS_SOFT} stroke={SUCCESS} strokeWidth={1.2} />
      <text x={290} y={379} textAnchor="middle" fontSize={16} fontWeight={700} fill={INK}>
        {`Halide reactivity order: ${HALIDE_ORDER}`}
      </text>
      <text x={290} y={403} textAnchor="middle" fontSize={14} fill={MUTED}>
        Weaker C–I bond cleaves fastest during nucleophilic substitution
      </text>
    </g>
  )
}

function StepAcylationMechanism() {
  return (
    <g>
      <StepHeader title="Nucleophilic Acyl Substitution" badge="Section 9.6.3" />

      {/* Stage 1: Attack */}
      <rect x={20} y={66} width={174} height={248} rx={12} fill={RAISED} stroke={BORDER} strokeWidth={1.2} />
      <text x={107} y={90} textAnchor="middle" fontSize={14} fontWeight={700} fill={ACCENT}>
        1. Lone-Pair Attack
      </text>

      {/* Ethanamine */}
      <text x={52} y={178} textAnchor="middle" fontSize={15} fontWeight={600} fill={INK}>
        C₂H₅
      </text>
      <line x1={74} y1={173} x2={88} y2={173} stroke={BOND} strokeWidth={2} />
      <text x={98} y={178} textAnchor="middle" fontSize={17} fontWeight={700} fill={ATOM_N}>
        N
      </text>
      <text x={98} y={204} textAnchor="middle" fontSize={14} fontWeight={600} fill={INK}>
        H₂
      </text>
      <LonePairDots cx={98} cy={148} />

      {/* Ethanoyl chloride */}
      <text x={144} y={144} textAnchor="middle" fontSize={14} fontWeight={600} fill={INK}>
        CH₃
      </text>
      <line x1={144} y1={149} x2={144} y2={162} stroke={BOND} strokeWidth={2} />
      <text x={144} y={178} textAnchor="middle" fontSize={17} fontWeight={700} fill={INK}>
        C
      </text>
      <line x1={141} y1={184} x2={141} y2={204} stroke={BOND} strokeWidth={2} />
      <line x1={147} y1={184} x2={147} y2={204} stroke={BOND} strokeWidth={2} />
      <text x={144} y={222} textAnchor="middle" fontSize={16} fontWeight={700} fill={ATOM_O}>
        O
      </text>
      <line x1={154} y1={173} x2={166} y2={173} stroke={BOND} strokeWidth={2} />
      <text x={178} y={178} textAnchor="middle" fontSize={15} fontWeight={700} fill={ATOM_HAL}>
        Cl
      </text>

      <CurvedArrow from={{ x: 108, y: 146 }} to={{ x: 136, y: 168 }} bend={-0.38} headSize={9} />
      <CurvedArrow from={{ x: 149, y: 190 }} to={{ x: 157, y: 211 }} bend={0.5} headSize={8} />

      <text x={107} y={272} textAnchor="middle" fontSize={14} fontWeight={600} fill={INK}>
        Ethanamine + CH₃COCl
      </text>
      <text x={107} y={296} textAnchor="middle" fontSize={14} fill={MUTED}>
        N attacks C=O carbon
      </text>

      {/* Arrow 1 -> 2 */}
      <line x1={198} y1={188} x2={214} y2={188} stroke={MUTED} strokeWidth={2} />
      <polygon points="220,188 211,183 211,193" fill={MUTED} />

      {/* Stage 2: Tetrahedral Intermediate */}
      <rect x={224} y={66} width={152} height={248} rx={12} fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth={1.5} />
      <text x={300} y={90} textAnchor="middle" fontSize={14} fontWeight={700} fill={ACCENT}>
        2. Intermediate
      </text>

      <text x={262} y={144} textAnchor="middle" fontSize={14} fontWeight={600} fill={INK}>
        H
      </text>
      <line x1={262} y1={149} x2={262} y2={162} stroke={BOND} strokeWidth={2} />
      <text x={262} y={178} textAnchor="middle" fontSize={17} fontWeight={700} fill={ATOM_N}>
        N⁺
      </text>
      <line x1={262} y1={184} x2={262} y2={198} stroke={BOND} strokeWidth={2} />
      <text x={262} y={214} textAnchor="middle" fontSize={14} fontWeight={600} fill={INK}>
        H
      </text>
      <line x1={250} y1={178} x2={239} y2={194} stroke={BOND} strokeWidth={1.8} />
      <text x={238} y={212} textAnchor="middle" fontSize={14} fontWeight={600} fill={MUTED}>
        Et
      </text>

      <line x1={276} y1={173} x2={302} y2={173} stroke={BOND} strokeWidth={2.2} />

      <text x={314} y={144} textAnchor="middle" fontSize={14} fontWeight={600} fill={INK}>
        CH₃
      </text>
      <line x1={314} y1={149} x2={314} y2={162} stroke={BOND} strokeWidth={2} />
      <text x={314} y={178} textAnchor="middle" fontSize={17} fontWeight={700} fill={INK}>
        C
      </text>
      <line x1={314} y1={184} x2={314} y2={204} stroke={BOND} strokeWidth={2} />
      <text x={314} y={222} textAnchor="middle" fontSize={16} fontWeight={700} fill={ATOM_O}>
        O⁻
      </text>
      <line x1={325} y1={173} x2={342} y2={173} stroke={BOND} strokeWidth={2} />
      <text x={356} y={178} textAnchor="middle" fontSize={15} fontWeight={700} fill={ATOM_HAL}>
        Cl
      </text>

      <CurvedArrow from={{ x: 324, y: 214 }} to={{ x: 322, y: 186 }} bend={0.45} headSize={8} />
      <CurvedArrow from={{ x: 334, y: 168 }} to={{ x: 356, y: 160 }} bend={-0.45} headSize={8} />

      <text x={300} y={272} textAnchor="middle" fontSize={14} fontWeight={600} fill={INK}>
        Tetrahedral
      </text>
      <text x={300} y={296} textAnchor="middle" fontSize={14} fill={MUTED}>
        Expels Cl⁻ &amp; H⁺
      </text>

      {/* Arrow 2 -> 3 */}
      <line x1={380} y1={188} x2={396} y2={188} stroke={MUTED} strokeWidth={2} />
      <polygon points="402,188 393,183 393,193" fill={MUTED} />

      {/* Stage 3: Amide Product */}
      <rect x={406} y={66} width={154} height={248} rx={12} fill={SUCCESS_SOFT} stroke={SUCCESS} strokeWidth={1.5} />
      <text x={483} y={90} textAnchor="middle" fontSize={14} fontWeight={700} fill={SUCCESS}>
        3. Amide Product
      </text>

      <text x={429} y={178} textAnchor="middle" fontSize={14} fontWeight={600} fill={INK}>
        C₂H₅
      </text>
      <line x1={448} y1={173} x2={460} y2={173} stroke={BOND} strokeWidth={2} />
      <text x={470} y={178} textAnchor="middle" fontSize={17} fontWeight={700} fill={ATOM_N}>
        N
      </text>
      <text x={470} y={204} textAnchor="middle" fontSize={14} fontWeight={600} fill={INK}>
        H
      </text>
      <line x1={480} y1={173} x2={494} y2={173} stroke={BOND} strokeWidth={2.2} />
      <text x={504} y={178} textAnchor="middle" fontSize={17} fontWeight={700} fill={INK}>
        C
      </text>
      <line x1={501} y1={184} x2={501} y2={204} stroke={BOND} strokeWidth={2} />
      <line x1={507} y1={184} x2={507} y2={204} stroke={BOND} strokeWidth={2} />
      <text x={504} y={222} textAnchor="middle" fontSize={16} fontWeight={700} fill={ATOM_O}>
        O
      </text>
      <line x1={514} y1={173} x2={524} y2={173} stroke={BOND} strokeWidth={2} />
      <text x={539} y={178} textAnchor="middle" fontSize={14} fontWeight={600} fill={INK}>
        CH₃
      </text>

      <text x={483} y={258} textAnchor="middle" fontSize={14} fontWeight={700} fill={INK}>
        N-Ethylethanamide
      </text>
      <text x={483} y={282} textAnchor="middle" fontSize={14} fontWeight={600} fill={ATOM_HAL}>
        + HCl
      </text>

      {/* Bottom takeaway */}
      <rect x={20} y={334} width={540} height={82} rx={10} fill={SURFACE} stroke={BORDER} strokeWidth={1.2} />
      <text x={290} y={364} textAnchor="middle" fontSize={15} fontWeight={700} fill={INK}>
        One N–H bond is replaced by the acyl group (–COCH₃)
      </text>
      <text x={290} y={392} textAnchor="middle" fontSize={14} fill={MUTED}>
        2° amines like (C₂H₅)₂NH react identically to form (C₂H₅)₂NCOCH₃
      </text>
    </g>
  )
}

function StepPyridineAndExamples() {
  return (
    <g>
      <StepHeader title="Pyridine Scavenger &amp; Key Examples" badge="Section 9.6.3" />

      {/* Top card: Pyridine scavenging HCl */}
      <rect x={24} y={64} width={532} height={134} rx={12} fill={RAISED} stroke={BORDER} strokeWidth={1.2} />
      <text x={42} y={88} fontSize={15} fontWeight={700} fill={ACCENT}>
        Why Pyridine is Added
      </text>

      <text x={118} y={134} textAnchor="middle" fontSize={15} fontWeight={600} fill={INK}>
        Amine + R&apos;COCl
      </text>
      <line x1={194} y1={129} x2={244} y2={129} stroke={SUCCESS} strokeWidth={2.4} />
      <polygon points="252,129 242,124 242,134" fill={SUCCESS} />
      <text x={324} y={134} textAnchor="middle" fontSize={15} fontWeight={700} fill={INK}>
        Amide + HCl
      </text>

      <PyridineHex cx={444} cy={126} r={20} />
      <text x={510} y={120} textAnchor="middle" fontSize={14} fontWeight={700} fill={SUCCESS}>
        Traps HCl
      </text>
      <text x={510} y={142} textAnchor="middle" fontSize={14} fill={MUTED}>
        PyH⁺Cl⁻
      </text>

      <text x={290} y={180} textAnchor="middle" fontSize={14} fill={MUTED}>
        Stronger base traps HCl, preventing R–NH₃⁺Cl⁻ salt &amp; shifting right
      </text>

      {/* Bottom-left: Aniline + Ethanoic anhydride -> Acetanilide */}
      <rect x={24} y={214} width={258} height={202} rx={12} fill={SURFACE} stroke={BORDER} strokeWidth={1.2} />
      <text x={153} y={238} textAnchor="middle" fontSize={15} fontWeight={700} fill={INK}>
        Aniline + (CH₃CO)₂O
      </text>
      <BenzeneHex cx={60} cy={292} r={20} />
      <line x1={80} y1={292} x2={93} y2={292} stroke={BOND} strokeWidth={2} />
      <text x={111} y={297} textAnchor="middle" fontSize={14} fontWeight={700} fill={ATOM_N}>
        NH₂
      </text>

      <line x1={132} y1={292} x2={152} y2={292} stroke={MUTED} strokeWidth={2} />
      <polygon points="158,292 150,287 150,297" fill={MUTED} />

      <BenzeneHex cx={188} cy={292} r={20} />
      <line x1={208} y1={292} x2={221} y2={292} stroke={BOND} strokeWidth={2} />
      <text x={225} y={297} textAnchor="start" fontSize={14} fontWeight={700} fill={ATOM_N}>
        NHAc
      </text>

      <text x={153} y={356} textAnchor="middle" fontSize={15} fontWeight={700} fill={SUCCESS}>
        Acetanilide
      </text>
      <text x={153} y={380} textAnchor="middle" fontSize={14} fill={MUTED}>
        C₆H₅NHCOCH₃ + CH₃COOH
      </text>

      {/* Bottom-right: Benzoylation */}
      <rect x={298} y={214} width={258} height={202} rx={12} fill={SURFACE} stroke={BORDER} strokeWidth={1.2} />
      <text x={427} y={238} textAnchor="middle" fontSize={15} fontWeight={700} fill={INK}>
        Benzoylation (C₆H₅COCl)
      </text>

      <text x={346} y={288} textAnchor="middle" fontSize={15} fontWeight={700} fill={ATOM_N}>
        CH₃NH₂
      </text>
      <text x={346} y={314} textAnchor="middle" fontSize={14} fill={MUTED}>
        + C₆H₅COCl
      </text>

      <line x1={390} y1={294} x2={408} y2={294} stroke={MUTED} strokeWidth={2} />
      <polygon points="414,294 406,289 406,299" fill={MUTED} />

      <BenzeneHex cx={439} cy={294} r={19} />
      <line x1={458} y1={294} x2={469} y2={294} stroke={BOND} strokeWidth={2} />
      <text x={473} y={299} textAnchor="start" fontSize={14} fontWeight={700} fill={INK}>
        CONHMe
      </text>

      <text x={427} y={356} textAnchor="middle" fontSize={15} fontWeight={700} fill={SUCCESS}>
        N-Methylbenzamide
      </text>
      <text x={427} y={380} textAnchor="middle" fontSize={14} fill={MUTED}>
        CH₃NHCOC₆H₅ + HCl
      </text>
    </g>
  )
}

function StepBoundaries() {
  return (
    <g>
      <StepHeader title="Two Structural Boundaries" badge="Section 9.6.3" />

      {/* Left boundary: 3° amine cannot acylate */}
      <rect x={24} y={68} width={258} height={344} rx={12} fill={CAUTION_SOFT} stroke={CAUTION} strokeWidth={1.5} />
      <text x={153} y={98} textAnchor="middle" fontSize={16} fontWeight={700} fill={CAUTION}>
        1. Tertiary Amines (3°)
      </text>

      {/* (C2H5)3N structure */}
      <text x={153} y={144} textAnchor="middle" fontSize={15} fontWeight={600} fill={INK}>
        C₂H₅
      </text>
      <line x1={153} y1={150} x2={153} y2={172} stroke={BOND} strokeWidth={2.2} />
      <text x={153} y={192} textAnchor="middle" fontSize={20} fontWeight={700} fill={ATOM_N}>
        N
      </text>
      <LonePairDots cx={153} cy={222} />
      <line x1={141} y1={190} x2={106} y2={212} stroke={BOND} strokeWidth={2.2} />
      <text x={82} y={222} textAnchor="middle" fontSize={15} fontWeight={600} fill={INK}>
        C₂H₅
      </text>
      <line x1={165} y1={190} x2={200} y2={212} stroke={BOND} strokeWidth={2.2} />
      <text x={224} y={222} textAnchor="middle" fontSize={15} fontWeight={600} fill={INK}>
        C₂H₅
      </text>

      {/* Crossed arrow */}
      <text x={153} y={266} textAnchor="middle" fontSize={15} fontWeight={600} fill={INK}>
        + CH₃COCl
      </text>
      <line x1={114} y1={288} x2={188} y2={288} stroke={CAUTION} strokeWidth={2.4} />
      <polygon points="195,288 185,283 185,293" fill={CAUTION} />
      <line x1={140} y1={276} x2={162} y2={300} stroke={CAUTION} strokeWidth={3} strokeLinecap="round" />
      <line x1={162} y1={276} x2={140} y2={300} stroke={CAUTION} strokeWidth={3} strokeLinecap="round" />

      <text x={153} y={334} textAnchor="middle" fontSize={16} fontWeight={700} fill={INK}>
        No Acylation
      </text>
      <text x={153} y={362} textAnchor="middle" fontSize={14} fill={MUTED}>
        Has a lone pair, but
      </text>
      <text x={153} y={384} textAnchor="middle" fontSize={14} fontWeight={600} fill={CAUTION}>
        0 replaceable N–H bonds
      </text>

      {/* Right boundary: Carboxylic acid at room temp */}
      <rect x={298} y={68} width={258} height={344} rx={12} fill={RAISED} stroke={BORDER} strokeWidth={1.5} />
      <text x={427} y={98} textAnchor="middle" fontSize={16} fontWeight={700} fill={ACCENT}>
        2. Carboxylic Acids (RT)
      </text>

      <text x={364} y={178} textAnchor="middle" fontSize={17} fontWeight={700} fill={ATOM_N}>
        R–NH₂
      </text>
      <LonePairDots cx={364} cy={148} />

      <text x={412} y={178} textAnchor="middle" fontSize={16} fill={MUTED}>
        +
      </text>

      <text x={476} y={178} textAnchor="middle" fontSize={17} fontWeight={700} fill={ATOM_O}>
        H–OOCR&apos;
      </text>

      <CurvedArrow from={{ x: 374, y: 146 }} to={{ x: 436, y: 162 }} bend={-0.38} headSize={9} />
      <text x={427} y={222} textAnchor="middle" fontSize={14} fontWeight={600} fill={ACCENT}>
        Fast proton (H⁺) transfer
      </text>

      {/* Down arrow */}
      <line x1={427} y1={238} x2={427} y2={272} stroke={MUTED} strokeWidth={2.2} />
      <polygon points="427,280 421,269 433,269" fill={MUTED} />

      {/* Salt box */}
      <rect x={324} y={292} width={206} height={54} rx={10} fill={SURFACE} stroke={ACCENT} strokeWidth={1.4} />
      <text x={427} y={325} textAnchor="middle" fontSize={16} fontWeight={700} fill={INK}>
        [R–NH₃⁺] [R&apos;COO⁻]
      </text>

      <text x={427} y={372} textAnchor="middle" fontSize={14} fontWeight={600} fill={INK}>
        Ammonium Carboxylate Salt
      </text>
      <text x={427} y={394} textAnchor="middle" fontSize={14} fill={MUTED}>
        Salt forms, not an amide
      </text>
    </g>
  )
}

export function AmineAlkylationAcylation({ step }: AmineAlkylationAcylationProps) {
  const current = getAlkylationAcylationStep(step)

  return (
    <svg
      className={stageStyles.svg}
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={current.ariaLabel}
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      <rect x={0} y={0} width={W} height={H} rx={14} fill={SURFACE} />
      {current.stepIndex === 0 && <StepAlkylation />}
      {current.stepIndex === 1 && <StepAcylationMechanism />}
      {current.stepIndex === 2 && <StepPyridineAndExamples />}
      {current.stepIndex === 3 && <StepBoundaries />}
    </svg>
  )
}
