'use client'

import {
  AQUEOUS_CHART_ROWS,
  getAqueousBasicityStep,
  strengthBarWidth,
} from './aqueous-basicity-steps'
import stageStyles from '@/components/animations/c12-stage.module.css'

export interface AmineAqueousBasicityBalanceProps {
  step: number
  reducedMotion: boolean
}

const W = 600
const H = 500
const FONT = 'var(--font-sans)'
const MONO = 'var(--font-mono)'

function StepFrame({
  badge,
  title,
  footer,
}: {
  badge: string
  title: string
  footer: string
}) {
  return (
    <g>
      <rect
        x={16}
        y={14}
        width={106}
        height={28}
        rx={14}
        fill="var(--accent-soft)"
        stroke="var(--accent)"
        strokeWidth={1.2}
      />
      <text
        x={69}
        y={33}
        textAnchor="middle"
        fontSize={15}
        fontWeight={600}
        fontFamily={FONT}
        fill="var(--accent)"
      >
        {badge}
      </text>
      <text
        x={136}
        y={34}
        fontSize={18}
        fontWeight={700}
        fontFamily={FONT}
        fill="var(--fg)"
      >
        {title}
      </text>
      <line x1={16} y1={52} x2={W - 16} y2={52} stroke="var(--border)" strokeWidth={1.5} />
      <rect
        x={16}
        y={452}
        width={W - 32}
        height={34}
        rx={8}
        fill="var(--surface-raised)"
        stroke="var(--border)"
        strokeWidth={1}
      />
      <text
        x={W / 2}
        y={474}
        textAnchor="middle"
        fontSize={15}
        fontWeight={500}
        fontFamily={FONT}
        fill="var(--fg)"
      >
        {footer}
      </text>
    </g>
  )
}

function StepProtonationEquilibrium() {
  return (
    <g>
      {/* Left reactant: R-NH2 with lone pair orbital */}
      <g>
        {/* sp3 lone-pair lobe on N */}
        <path
          d="M 106 164 C 88 126, 124 126, 106 164 Z"
          fill="var(--lone-pair)"
          fillOpacity={0.28}
          stroke="var(--lone-pair-edge)"
          strokeWidth={1.6}
        />
        <circle cx={101} cy={145} r={3} fill="var(--lone-pair-edge)" />
        <circle cx={111} cy={145} r={3} fill="var(--lone-pair-edge)" />

        {/* Bonds on N */}
        <line x1={88} y1={178} x2={56} y2={198} stroke="var(--bond)" strokeWidth={2.6} strokeLinecap="round" />
        <line x1={106} y1={192} x2={106} y2={224} stroke="var(--bond)" strokeWidth={2.6} strokeLinecap="round" />
        <line x1={122} y1={182} x2={146} y2={198} stroke="var(--bond)" strokeWidth={2.6} strokeLinecap="round" />

        <text x={106} y={180} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
          N
        </text>
        <text x={44} y={204} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          R
        </text>
        <text x={106} y={238} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
          H
        </text>
        <text x={156} y={204} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
          H
        </text>
        <text x={106} y={114} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--lone-pair-edge)">
          sp³ lone pair
        </text>
      </g>

      {/* Plus sign */}
      <text x={182} y={180} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily={FONT} fill="var(--fg-muted)">
        +
      </text>

      {/* Water reactant: H-O-H */}
      <g>
        <line x1={222} y1={180} x2={252} y2={180} stroke="var(--bond)" strokeWidth={2.6} strokeLinecap="round" />
        <line x1={276} y1={186} x2={296} y2={204} stroke="var(--bond)" strokeWidth={2.6} strokeLinecap="round" />
        <text x={210} y={180} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--delta-plus)">
          H
        </text>
        <text x={264} y={180} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
          O
        </text>
        <text x={306} y={214} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
          H
        </text>
        <text x={210} y={208} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--delta-plus)">
          δ+
        </text>
        <text x={264} y={154} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--delta-minus)">
          δ−
        </text>
      </g>

      {/* Curved electron-pushing arrow 1: N lone pair -> H */}
      <path
        d="M 116 138 Q 168 94 205 162"
        fill="none"
        stroke="var(--e-arrow)"
        strokeWidth={2.4}
        strokeLinecap="round"
        markerEnd="url(#aq-arrow-e)"
      />
      {/* Curved arrow 2: H-O bond -> O */}
      <path
        d="M 237 174 Q 250 154 260 164"
        fill="none"
        stroke="var(--e-arrow)"
        strokeWidth={2.2}
        strokeLinecap="round"
        markerEnd="url(#aq-arrow-e)"
      />

      {/* Equilibrium arrows */}
      <g stroke="var(--fg)" strokeWidth={2.2} strokeLinecap="round" fill="none">
        <path d="M 326 174 L 368 174 L 360 168" />
        <path d="M 368 184 L 326 184 L 334 190" />
      </g>

      {/* Product: R-NH3+ */}
      <g>
        <line x1={436} y1={164} x2={436} y2={134} stroke="var(--bond)" strokeWidth={2.6} strokeLinecap="round" />
        <line x1={418} y1={178} x2={394} y2={196} stroke="var(--bond)" strokeWidth={2.6} strokeLinecap="round" />
        <line x1={436} y1={194} x2={436} y2={224} stroke="var(--bond)" strokeWidth={2.6} strokeLinecap="round" />
        <line x1={454} y1={182} x2={474} y2={196} stroke="var(--bond)" strokeWidth={2.6} strokeLinecap="round" />

        <text x={436} y={180} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
          N
        </text>
        <circle cx={454} cy={162} r={10} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth={1.4} />
        <text x={454} y={162} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
          +
        </text>
        <text x={436} y={120} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
          H
        </text>
        <text x={384} y={204} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          R
        </text>
        <text x={436} y={238} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
          H
        </text>
        <text x={484} y={204} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
          H
        </text>
      </g>

      {/* Plus OH- */}
      <text x={510} y={180} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily={FONT} fill="var(--fg-muted)">
        +
      </text>
      <text x={556} y={180} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
        OH⁻
      </text>

      {/* Kb and pKb formula card */}
      <rect
        x={24}
        y={266}
        width={552}
        height={64}
        rx={10}
        fill="var(--surface)"
        stroke="var(--border)"
        strokeWidth={1.4}
      />
      <text x={44} y={295} fontSize={16} fontWeight={700} fontFamily={MONO} fill="var(--fg)">
        Kb = [R-NH₃⁺][OH⁻] / [R-NH₂]
      </text>
      <text x={44} y={319} fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--accent)">
        pKb = −log Kb
      </text>
      <text x={182} y={319} fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
        larger Kb = smaller pKb = stronger base
      </text>

      {/* pKb scale bar */}
      <text x={32} y={362} fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fwd)">
        Stronger base (low pKb)
      </text>
      <text x={568} y={362} textAnchor="end" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--rev)">
        Weaker base (high pKb)
      </text>

      <rect x={32} y={374} width={536} height={18} rx={9} fill="url(#aq-pkb-grad)" />

      {/* Marker pins on scale: 3 -> x=56, 10 -> x=544 => x(p) = 56 + ((p-3)/7)*488 */}
      {/* Aliphatic ~3.3 */}
      <circle cx={78} cy={383} r={7} fill="var(--fwd)" stroke="var(--surface)" strokeWidth={2} />
      <text x={32} y={418} fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--fg)">
        Aliphatic (3.00–4.22)
      </text>

      {/* NH3 4.75 -> x = 56 + (1.75/7)*488 = 178 */}
      <circle cx={220} cy={383} r={7} fill="var(--accent)" stroke="var(--surface)" strokeWidth={2} />
      <text x={246} y={418} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--accent)">
        NH₃ (4.75)
      </text>

      {/* Aniline 9.38 -> x = 500 */}
      <circle cx={500} cy={383} r={7} fill="var(--rev)" stroke="var(--surface)" strokeWidth={2} />
      <text x={568} y={418} textAnchor="end" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--rev)">
        Aniline (9.38)
      </text>
    </g>
  )
}

function StepGasPhaseInductive() {
  const stairs = [
    {
      label: 'NH₃',
      sub: '0 alkyl (+I)',
      x: 34,
      y: 298,
      w: 122,
      h: 124,
      arrows: 0,
      chargeR: 15,
      highlight: false,
    },
    {
      label: 'R−NH₂ (1°)',
      sub: '1 alkyl (+I)',
      x: 170,
      y: 248,
      w: 124,
      h: 174,
      arrows: 1,
      chargeR: 13,
      highlight: false,
    },
    {
      label: 'R₂NH (2°)',
      sub: '2 alkyl (+I)',
      x: 308,
      y: 198,
      w: 124,
      h: 224,
      arrows: 2,
      chargeR: 10,
      highlight: false,
    },
    {
      label: 'R₃N (3°)',
      sub: '3 alkyl (+I)',
      x: 446,
      y: 148,
      w: 124,
      h: 274,
      arrows: 3,
      chargeR: 8,
      highlight: true,
    },
  ]

  return (
    <g>
      <text x={300} y={84} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
        No solvent: each alkyl group pushes e⁻ density (+I) onto N
      </text>

      {/* Diagonal rising arrow */}
      <line
        x1={84}
        y1={270}
        x2={486}
        y2={120}
        stroke="var(--fwd)"
        strokeWidth={2.6}
        strokeDasharray="6 4"
        markerEnd="url(#aq-arrow-fwd)"
      />
      <text
        x={148}
        y={130}
        fontSize={16}
        fontWeight={700}
        fontFamily={FONT}
        fill="var(--fwd)"
      >
        Stronger gas-phase base
      </text>

      {stairs.map((st) => {
        const cx = st.x + st.w / 2
        const ny = st.arrows === 0 ? st.y + 42 : st.y + 52
        return (
          <g key={st.label}>
            <rect
              x={st.x}
              y={st.y}
              width={st.w}
              height={st.h}
              rx={10}
              fill={st.highlight ? 'var(--success-soft)' : 'var(--surface)'}
              stroke={st.highlight ? 'var(--fwd)' : 'var(--border)'}
              strokeWidth={st.highlight ? 2 : 1.4}
            />
            {/* Positive charge dispersal halo */}
            <circle
              cx={cx}
              cy={ny}
              r={st.chargeR + 8}
              fill="var(--accent)"
              fillOpacity={0.14}
            />
            <text
              x={cx}
              y={ny}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={19}
              fontWeight={700}
              fontFamily={FONT}
              fill="var(--atom-n)"
            >
              N⁺
            </text>

            {/* +I arrows from R groups pointing toward N+ */}
            {st.arrows >= 1 && (
              <g>
                <line x1={cx - 38} y1={ny} x2={cx - 18} y2={ny} stroke="var(--fwd)" strokeWidth={2.4} markerEnd="url(#aq-arrow-fwd)" />
                <text x={cx - 43} y={ny} textAnchor="end" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
                  R
                </text>
              </g>
            )}
            {st.arrows >= 2 && (
              <g>
                <line x1={cx + 38} y1={ny} x2={cx + 18} y2={ny} stroke="var(--fwd)" strokeWidth={2.4} markerEnd="url(#aq-arrow-fwd)" />
                <text x={cx + 43} y={ny} textAnchor="start" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
                  R
                </text>
              </g>
            )}
            {st.arrows >= 3 && (
              <g>
                <line x1={cx} y1={ny + 42} x2={cx} y2={ny + 18} stroke="var(--fwd)" strokeWidth={2.4} markerEnd="url(#aq-arrow-fwd)" />
                <text x={cx} y={ny + 54} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
                  R
                </text>
              </g>
            )}

            <text
              x={cx}
              y={st.y + st.h - 34}
              textAnchor="middle"
              fontSize={16}
              fontWeight={700}
              fontFamily={FONT}
              fill="var(--fg)"
            >
              {st.label}
            </text>
            <text
              x={cx}
              y={st.y + st.h - 14}
              textAnchor="middle"
              fontSize={15}
              fontFamily={FONT}
              fill="var(--fg-muted)"
            >
              {st.sub}
            </text>
          </g>
        )
      })}
    </g>
  )
}

function WaterNode({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={16} fill="var(--liquid)" stroke="var(--liquid-edge)" strokeWidth={1.4} />
      <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
        OH₂
      </text>
    </g>
  )
}

function StepAqueousHydration() {
  return (
    <g>
      <text x={300} y={82} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
        More N−H protons = more N−H···OH₂ bonds = stronger hydration
      </text>

      {/* Card 1: 1° RNH3+ (3 H-bonds) */}
      <g>
        <rect x={22} y={102} width={176} height={248} rx={12} fill="var(--surface)" stroke="var(--accent)" strokeWidth={1.8} />
        <text x={110} y={128} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
          1° RNH₃⁺
        </text>

        {/* Central N+ */}
        <circle cx={110} cy={220} r={44} fill="var(--liquid)" fillOpacity={0.35} />
        <text x={110} y={220} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
          N⁺
        </text>
        {/* R below */}
        <line x1={110} y1={234} x2={110} y2={260} stroke="var(--bond)" strokeWidth={2.4} />
        <text x={110} y={276} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          R
        </text>

        {/* 3 H-bonds: top, left, right */}
        <line x1={110} y1={204} x2={110} y2={176} stroke="var(--accent)" strokeWidth={2.2} strokeDasharray="4 3" />
        <WaterNode x={110} y={158} />

        <line x1={94} y1={216} x2={68} y2={216} stroke="var(--accent)" strokeWidth={2.2} strokeDasharray="4 3" />
        <WaterNode x={50} y={216} />

        <line x1={126} y1={216} x2={152} y2={216} stroke="var(--accent)" strokeWidth={2.2} strokeDasharray="4 3" />
        <WaterNode x={170} y={216} />

        <rect x={44} y={306} width={132} height={28} rx={14} fill="var(--accent-soft)" />
        <text x={110} y={325} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
          3 H-bonds
        </text>
      </g>

      {/* Card 2: 2° R2NH2+ (2 H-bonds) */}
      <g>
        <rect x={212} y={102} width={176} height={248} rx={12} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.5} />
        <text x={300} y={128} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          2° R₂NH₂⁺
        </text>

        <circle cx={300} cy={220} r={34} fill="var(--liquid)" fillOpacity={0.28} />
        <text x={300} y={220} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
          N⁺
        </text>
        {/* 2 R groups down-left and down-right */}
        <line x1={290} y1={232} x2={268} y2={258} stroke="var(--bond)" strokeWidth={2.4} />
        <text x={256} y={272} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          R
        </text>
        <line x1={310} y1={232} x2={332} y2={258} stroke="var(--bond)" strokeWidth={2.4} />
        <text x={344} y={272} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          R
        </text>

        {/* 2 H-bonds: up-left and up-right */}
        <line x1={290} y1={206} x2={268} y2={182} stroke="var(--accent)" strokeWidth={2.2} strokeDasharray="4 3" />
        <WaterNode x={254} y={168} />

        <line x1={310} y1={206} x2={332} y2={182} stroke="var(--accent)" strokeWidth={2.2} strokeDasharray="4 3" />
        <WaterNode x={346} y={168} />

        <rect x={234} y={306} width={132} height={28} rx={14} fill="var(--surface-raised)" />
        <text x={300} y={325} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          2 H-bonds
        </text>
      </g>

      {/* Card 3: 3° R3NH+ (1 H-bond) */}
      <g>
        <rect x={402} y={102} width={176} height={248} rx={12} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.5} />
        <text x={490} y={128} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg-muted)">
          3° R₃NH⁺
        </text>

        <circle cx={490} cy={220} r={24} fill="var(--liquid)" fillOpacity={0.22} />
        <text x={490} y={220} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
          N⁺
        </text>
        {/* 3 R groups */}
        <line x1={474} y1={226} x2={446} y2={244} stroke="var(--bond)" strokeWidth={2.4} />
        <text x={434} y={252} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          R
        </text>
        <line x1={490} y1={234} x2={490} y2={264} stroke="var(--bond)" strokeWidth={2.4} />
        <text x={490} y={280} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          R
        </text>
        <line x1={506} y1={226} x2={534} y2={244} stroke="var(--bond)" strokeWidth={2.4} />
        <text x={546} y={252} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
          R
        </text>

        {/* 1 H-bond: top */}
        <line x1={490} y1={204} x2={490} y2={178} stroke="var(--accent)" strokeWidth={2.2} strokeDasharray="4 3" />
        <WaterNode x={490} y={160} />

        <rect x={424} y={306} width={132} height={28} rx={14} fill="var(--surface-raised)" />
        <text x={490} y={325} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fg-muted)">
          1 H-bond
        </text>
      </g>

      {/* Opposing trends banner */}
      <rect x={22} y={368} width={556} height={68} rx={10} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.4} />
      <text x={42} y={394} fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
        Hydration stability:  1° &gt; 2° &gt; 3°
      </text>
      <text x={42} y={422} fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fwd)">
        Inductive (+I) push:  3° &gt; 2° &gt; 1°
      </text>
      <text x={560} y={408} textAnchor="end" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
        Opposing effects!
      </text>
    </g>
  )
}

function StepStericComparison() {
  return (
    <g>
      {/* Left panel: Methyl series */}
      <rect x={20} y={70} width={270} height={366} rx={12} fill="var(--surface)" stroke="var(--accent)" strokeWidth={1.6} />
      <text x={155} y={98} textAnchor="middle" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
        Compact −CH₃ group
      </text>
      <text x={155} y={120} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
        Minimal steric hindrance to H₂O
      </text>

      {/* CH3NH3+ diagram */}
      <circle cx={155} cy={222} r={20} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth={1.4} />
      <text x={155} y={222} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
        N⁺
      </text>
      {/* Compact methyl circle */}
      <line x1={155} y1={242} x2={155} y2={266} stroke="var(--bond)" strokeWidth={2.4} />
      <circle cx={155} cy={286} r={20} fill="var(--surface-raised)" stroke="var(--bond)" strokeWidth={1.6} />
      <text x={155} y={286} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        CH₃
      </text>
      {/* 3 unobstructed waters */}
      <line x1={155} y1={202} x2={155} y2={176} stroke="var(--accent)" strokeWidth={2.2} strokeDasharray="4 3" />
      <WaterNode x={155} y={158} />
      <line x1={135} y1={222} x2={106} y2={222} stroke="var(--accent)" strokeWidth={2.2} strokeDasharray="4 3" />
      <WaterNode x={86} y={222} />
      <line x1={175} y1={222} x2={204} y2={222} stroke="var(--accent)" strokeWidth={2.2} strokeDasharray="4 3" />
      <WaterNode x={224} y={222} />

      <rect x={34} y={326} width={242} height={94} rx={8} fill="var(--surface-raised)" />
      <text x={155} y={352} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Hydration wins for 1°
      </text>
      <text x={155} y={378} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--accent)">
        CH₃NH₂ (3.38) &gt; (CH₃)₃N (4.22)
      </text>
      <text x={155} y={404} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Order: 2° &gt; 1° &gt; 3° &gt; NH₃
      </text>

      {/* Right panel: Ethyl series */}
      <rect x={310} y={70} width={270} height={366} rx={12} fill="var(--surface)" stroke="var(--caution)" strokeWidth={1.6} />
      <text x={445} y={98} textAnchor="middle" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--caution)">
        Bulkier −C₂H₅ group
      </text>
      <text x={445} y={120} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
        Crowds H₂O + stronger +I push
      </text>

      {/* Bulky steric shell */}
      <ellipse
        cx={445}
        cy={262}
        rx={76}
        ry={44}
        fill="var(--caution-soft)"
        stroke="var(--caution)"
        strokeWidth={1.6}
        strokeDasharray="5 4"
      />
      <circle cx={445} cy={208} r={20} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth={1.4} />
      <text x={445} y={208} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
        N⁺
      </text>
      <line x1={445} y1={228} x2={445} y2={252} stroke="var(--bond)" strokeWidth={2.4} />
      <text x={445} y={272} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--caution)">
        −C₂H₅ bulk
      </text>

      {/* Crowded water approach */}
      <line x1={445} y1={188} x2={445} y2={166} stroke="var(--accent)" strokeWidth={2.2} strokeDasharray="4 3" />
      <WaterNode x={445} y={148} />
      <text x={356} y={208} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--caution)">
        crowded
      </text>
      <text x={534} y={208} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fwd)">
        +I ↑
      </text>

      <rect x={324} y={326} width={242} height={94} rx={8} fill="var(--surface-raised)" />
      <text x={445} y={352} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Stronger +I lifts 3°
      </text>
      <text x={445} y={378} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--caution)">
        (C₂H₅)₃N (3.25) &gt; C₂H₅NH₂ (3.29)
      </text>
      <text x={445} y={404} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Order: 2° &gt; 3° &gt; 1° &gt; NH₃
      </text>
    </g>
  )
}

function StepTable93Chart() {
  const barX = 186
  const maxBarW = 248
  const startY = 98
  const rowStep = 46

  return (
    <g>
      <text x={24} y={80} fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fg-muted)">
        Amine (class)
      </text>
      <text x={barX} y={80} fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fg-muted)">
        Aqueous basic strength (longer = lower pKb)
      </text>

      {AQUEOUS_CHART_ROWS.map((row, i) => {
        const y = startY + i * rowStep
        const barW = strengthBarWidth(row.pKb, maxBarW)
        const fill = row.isWinner
          ? 'var(--fwd)'
          : row.series === 'Reference'
            ? 'var(--fg-subtle)'
            : row.series === 'Ethyl series'
              ? 'var(--accent)'
              : 'var(--base)'
        return (
          <g key={`${row.series}-${row.formula}`}>
            <text
              x={24}
              y={y + 18}
              fontSize={16}
              fontWeight={row.isWinner ? 700 : 600}
              fontFamily={FONT}
              fill={row.isWinner ? 'var(--fwd)' : 'var(--fg)'}
            >
              {`${row.formula} (${row.classTag})`}
            </text>

            {/* Track */}
            <rect x={barX} y={y} width={maxBarW} height={26} rx={6} fill="var(--surface-raised)" />
            {/* Value bar */}
            <rect x={barX} y={y} width={barW} height={26} rx={6} fill={fill} fillOpacity={row.isWinner ? 0.92 : 0.78} />

            {/* pKb decimal readout */}
            <text
              x={barX + maxBarW + 14}
              y={y + 18}
              fontSize={16}
              fontWeight={700}
              fontFamily={MONO}
              fill={row.isWinner ? 'var(--fwd)' : 'var(--fg)'}
            >
              {row.printed}
            </text>

            {row.isWinner && (
              <text
                x={W - 20}
                y={y + 18}
                textAnchor="end"
                fontSize={15}
                fontWeight={700}
                fontFamily={FONT}
                fill="var(--fwd)"
              >
                2° peak
              </text>
            )}
          </g>
        )
      })}
    </g>
  )
}

export function AmineAqueousBasicityBalance({ step }: AmineAqueousBasicityBalanceProps) {
  const active = getAqueousBasicityStep(step)

  return (
    <svg
      className={stageStyles.svg}
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={active.alt}
    >
      <defs>
        <marker
          id="aq-arrow-e"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--e-arrow)" />
        </marker>
        <marker
          id="aq-arrow-fwd"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--fwd)" />
        </marker>
        <linearGradient id="aq-pkb-grad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="var(--fwd)" stopOpacity="0.85" />
          <stop offset="45%" stopColor="var(--accent)" stopOpacity="0.7" />
          <stop offset="100%" stopColor="var(--rev)" stopOpacity="0.85" />
        </linearGradient>
      </defs>

      <StepFrame badge={active.badge} title={active.title} footer={active.footer} />

      {active.index === 0 && <StepProtonationEquilibrium />}
      {active.index === 1 && <StepGasPhaseInductive />}
      {active.index === 2 && <StepAqueousHydration />}
      {active.index === 3 && <StepStericComparison />}
      {active.index === 4 && <StepTable93Chart />}
    </svg>
  )
}
