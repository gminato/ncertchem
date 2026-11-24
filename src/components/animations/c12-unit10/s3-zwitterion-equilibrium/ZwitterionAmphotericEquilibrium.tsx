'use client'

import { getZwitterionEquilibriumStep } from './zwitterion-equilibrium-steps'

export interface ZwitterionAmphotericEquilibriumProps {
  step: number
  reducedMotion: boolean
}

const W = 600
const H = 500
const FONT = 'var(--font-sans)'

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
        x={134}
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

function ChargeBadge({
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
  const stroke = tone === 'cation' ? 'var(--ion-cation)' : 'var(--ion-anion)'
  const fill = tone === 'cation' ? 'var(--accent-soft)' : 'var(--surface-raised)'
  return (
    <g>
      <circle cx={cx} cy={cy} r={11} fill={fill} stroke={stroke} strokeWidth={1.6} />
      <text
        x={cx}
        y={cy}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={700}
        fontFamily={FONT}
        fill={stroke}
      >
        {sign}
      </text>
    </g>
  )
}

function StepNeutralPoles() {
  return (
    <g>
      {/* Acidic carboxyl zone */}
      <rect
        x={292}
        y={104}
        width={268}
        height={162}
        rx={14}
        fill="var(--caution-soft)"
        fillOpacity={0.55}
        stroke="var(--acid)"
        strokeWidth={1.6}
        strokeDasharray="5 4"
      />
      <rect x={312} y={76} width={228} height={30} rx={15} fill="var(--surface)" stroke="var(--acid)" strokeWidth={1.4} />
      <text x={426} y={96} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--acid)">
        Acidic −COOH (H⁺ donor)
      </text>

      {/* Basic amino zone */}
      <rect
        x={108}
        y={266}
        width={194}
        height={118}
        rx={14}
        fill="var(--accent-soft)"
        stroke="var(--atom-n)"
        strokeWidth={1.6}
        strokeDasharray="5 4"
      />
      <rect x={68} y={396} width={264} height={32} rx={16} fill="var(--surface)" stroke="var(--atom-n)" strokeWidth={1.4} />
      <text x={200} y={417} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
        Basic :NH₂ (H⁺ acceptor)
      </text>

      {/* Backbone */}
      <text x={68} y={214} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        R
      </text>
      <line x1={86} y1={214} x2={156} y2={214} stroke="var(--bond)" strokeWidth={2.8} strokeLinecap="round" />

      <circle cx={190} cy={214} r={24} fill="var(--surface)" stroke="var(--accent)" strokeWidth={1.6} />
      <text x={190} y={214} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        CH
      </text>
      <text x={190} y={176} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
        Cα
      </text>

      {/* C-alpha to C(=O)OH */}
      <line x1={216} y1={214} x2={316} y2={214} stroke="var(--bond)" strokeWidth={2.8} strokeLinecap="round" />
      <text x={338} y={214} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        C
      </text>

      {/* C=O */}
      <line x1={333} y1={194} x2={333} y2={152} stroke="var(--bond)" strokeWidth={2.6} />
      <line x1={343} y1={194} x2={343} y2={152} stroke="var(--bond)" strokeWidth={2.6} />
      <text x={338} y={134} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
        O
      </text>

      {/* C-O-H */}
      <line x1={358} y1={214} x2={412} y2={214} stroke="var(--bond)" strokeWidth={2.8} strokeLinecap="round" />
      <text x={432} y={214} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
        O
      </text>
      <line x1={452} y1={214} x2={504} y2={214} stroke="var(--acid)" strokeWidth={2.8} strokeLinecap="round" />
      <text x={524} y={214} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily={FONT} fill="var(--acid)">
        H
      </text>
      <text x={432} y={244} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--delta-minus)">
        δ−
      </text>
      <text x={524} y={244} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--delta-plus)">
        δ+
      </text>

      {/* C-alpha down to :NH2 */}
      <line x1={190} y1={240} x2={190} y2={292} stroke="var(--bond)" strokeWidth={2.8} strokeLinecap="round" />
      <text x={190} y={316} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
        NH₂
      </text>

      {/* Lone pair orbital on N */}
      <ellipse cx={256} cy={316} rx={24} ry={16} fill="var(--lone-pair)" fillOpacity={0.28} stroke="var(--lone-pair-edge)" strokeWidth={1.6} />
      <circle cx={250} cy={316} r={3.5} fill="var(--lone-pair-edge)" />
      <circle cx={262} cy={316} r={3.5} fill="var(--lone-pair-edge)" />
      <text x={202} y={362} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--lone-pair-edge)">
        Nitrogen lone pair
      </text>

      {/* Net charge badge */}
      <rect x={366} y={330} width={196} height={74} rx={12} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.5} />
      <text x={464} y={358} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
        Neutral molecular form
      </text>
      <text x={464} y={386} textAnchor="middle" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Net charge = 0
      </text>
    </g>
  )
}

function StepInternalTransfer() {
  return (
    <g>
      {/* Left card: Neutral acid-base pair */}
      <rect x={18} y={70} width={248} height={254} rx={12} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.4} />
      <text x={142} y={96} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--fg-muted)">
        Molecular form
      </text>

      <text x={40} y={188} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        R
      </text>
      <line x1={52} y1={188} x2={78} y2={188} stroke="var(--bond)" strokeWidth={2.4} />
      <text x={98} y={188} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        CH
      </text>
      <line x1={118} y1={188} x2={148} y2={188} stroke="var(--bond)" strokeWidth={2.4} />
      <text x={162} y={188} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        C
      </text>
      <line x1={158} y1={172} x2={158} y2={140} stroke="var(--bond)" strokeWidth={2.2} />
      <line x1={166} y1={172} x2={166} y2={140} stroke="var(--bond)" strokeWidth={2.2} />
      <text x={162} y={124} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
        O
      </text>
      <line x1={176} y1={188} x2={200} y2={188} stroke="var(--bond)" strokeWidth={2.4} />
      <text x={212} y={188} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
        O
      </text>
      <line x1={224} y1={188} x2={240} y2={188} stroke="var(--acid)" strokeWidth={2.4} />
      <text x={250} y={188} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--acid)">
        H
      </text>

      {/* NH2 + lone pair */}
      <line x1={98} y1={204} x2={98} y2={248} stroke="var(--bond)" strokeWidth={2.4} />
      <text x={98} y={268} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
        NH₂
      </text>
      <circle cx={126} cy={262} r={3} fill="var(--lone-pair-edge)" />
      <circle cx={126} cy={274} r={3} fill="var(--lone-pair-edge)" />

      {/* Curved electron-pushing arrows */}
      <path
        d="M 136 266 Q 212 268 244 206"
        fill="none"
        stroke="var(--e-arrow)"
        strokeWidth={2.3}
        strokeLinecap="round"
        markerEnd="url(#zw-arrow-e)"
      />
      <path
        d="M 232 180 Q 222 158 214 170"
        fill="none"
        stroke="var(--e-arrow)"
        strokeWidth={2}
        strokeLinecap="round"
        markerEnd="url(#zw-arrow-e)"
      />
      <text x={142} y={308} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--e-arrow)">
        Intramolecular H⁺ shift
      </text>

      {/* Equilibrium arrows */}
      <g stroke="var(--fg)" strokeWidth={2.3} strokeLinecap="round" fill="none">
        <path d="M 278 182 L 316 182 L 308 175" />
        <path d="M 316 194 L 278 194 L 286 201" />
      </g>

      {/* Right card: Zwitterion */}
      <rect x={328} y={70} width={254} height={254} rx={12} fill="var(--surface)" stroke="var(--accent)" strokeWidth={2} />
      <text x={455} y={96} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
        Zwitter ion (dipolar)
      </text>

      <text x={352} y={188} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        R
      </text>
      <line x1={364} y1={188} x2={390} y2={188} stroke="var(--bond)" strokeWidth={2.4} />
      <text x={410} y={188} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        CH
      </text>
      <line x1={430} y1={188} x2={466} y2={188} stroke="var(--bond)" strokeWidth={2.4} />
      <text x={480} y={188} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        C
      </text>
      <line x1={476} y1={172} x2={476} y2={140} stroke="var(--bond)" strokeWidth={2.2} />
      <line x1={484} y1={172} x2={484} y2={140} stroke="var(--bond)" strokeWidth={2.2} />
      <text x={480} y={124} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
        O
      </text>
      <line x1={494} y1={188} x2={522} y2={188} stroke="var(--bond)" strokeWidth={2.4} />
      <text x={536} y={188} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
        O
      </text>
      <ChargeBadge cx={558} cy={166} sign="−" tone="anion" />

      {/* NH3+ */}
      <line x1={410} y1={204} x2={410} y2={248} stroke="var(--bond)" strokeWidth={2.4} />
      <text x={410} y={268} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
        NH₃
      </text>
      <ChargeBadge cx={450} cy={252} sign="+" tone="cation" />

      <text x={455} y={308} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
        Both poles charged internally
      </text>

      {/* Bottom charge balance */}
      <rect x={18} y={340} width={564} height={96} rx={12} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.5} />
      <text x={300} y={374} textAnchor="middle" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        +1 (on −NH₃⁺)   +   (−1) (on −COO⁻)   =   0 Net Charge
      </text>
      <text x={300} y={410} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
        Dipolar ion behaves like an internal ionic salt in crystal &amp; solution
      </text>
    </g>
  )
}

function DipoleCapsule({ x, y, leftSign }: { x: number; y: number; leftSign: '+' | '−' }) {
  const rightSign = leftSign === '+' ? '−' : '+'
  const leftTone = leftSign === '+' ? 'var(--ion-cation)' : 'var(--ion-anion)'
  const rightTone = rightSign === '+' ? 'var(--ion-cation)' : 'var(--ion-anion)'
  return (
    <g>
      <rect x={x - 48} y={y - 22} width={96} height={44} rx={22} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.6} />
      <circle cx={x - 24} cy={y} r={14} fill="var(--surface)" stroke={leftTone} strokeWidth={1.8} />
      <text x={x - 24} y={y} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill={leftTone}>
        {leftSign}
      </text>
      <circle cx={x + 24} cy={y} r={14} fill="var(--surface)" stroke={rightTone} strokeWidth={1.8} />
      <text x={x + 24} y={y} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill={rightTone}>
        {rightSign}
      </text>
    </g>
  )
}

function StepSaltLikePhysics() {
  return (
    <g>
      {/* Left: Crystal Lattice */}
      <rect x={20} y={68} width={272} height={368} rx={12} fill="var(--surface)" stroke="var(--accent)" strokeWidth={1.6} />
      <text x={156} y={96} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
        Ionic Crystal Lattice
      </text>
      <text x={156} y={120} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
        High-melting crystalline solids
      </text>

      {/* Electrostatic attraction lines */}
      {/* Horizontal row 1 (- to +) and row 2 (+ to -) */}
      <line x1={140} y1={188} x2={174} y2={188} stroke="var(--accent)" strokeWidth={2.2} strokeDasharray="4 3" />
      <line x1={140} y1={288} x2={174} y2={288} stroke="var(--accent)" strokeWidth={2.2} strokeDasharray="4 3" />
      {/* Vertical (+ to - and - to +) */}
      <line x1={68} y1={210} x2={68} y2={266} stroke="var(--accent)" strokeWidth={2.2} strokeDasharray="4 3" />
      <line x1={116} y1={210} x2={116} y2={266} stroke="var(--accent)" strokeWidth={2.2} strokeDasharray="4 3" />
      <line x1={198} y1={210} x2={198} y2={266} stroke="var(--accent)" strokeWidth={2.2} strokeDasharray="4 3" />
      <line x1={246} y1={210} x2={246} y2={266} stroke="var(--accent)" strokeWidth={2.2} strokeDasharray="4 3" />

      <DipoleCapsule x={92} y={188} leftSign="+" />
      <DipoleCapsule x={222} y={188} leftSign="+" />
      <DipoleCapsule x={92} y={288} leftSign="−" />
      <DipoleCapsule x={222} y={288} leftSign="−" />

      <rect x={34} y={352} width={244} height={68} rx={10} fill="var(--surface-raised)" />
      <text x={156} y={380} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Alternating + ··· − attractions
      </text>
      <text x={156} y={404} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
        Require high energy to melt
      </text>

      {/* Right: Aqueous Hydration */}
      <rect x={308} y={68} width={272} height={368} rx={12} fill="var(--surface)" stroke="var(--liquid-edge)" strokeWidth={1.6} />
      <text x={444} y={96} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--liquid-edge)">
        Water Hydration Shell
      </text>
      <text x={444} y={120} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
        Readily water-soluble
      </text>

      {/* Dashed ion-dipole lines */}
      <line x1={396} y1={222} x2={372} y2={182} stroke="var(--liquid-edge)" strokeWidth={2.2} strokeDasharray="4 3" />
      <line x1={396} y1={258} x2={372} y2={298} stroke="var(--liquid-edge)" strokeWidth={2.2} strokeDasharray="4 3" />
      <line x1={492} y1={222} x2={516} y2={182} stroke="var(--liquid-edge)" strokeWidth={2.2} strokeDasharray="4 3" />
      <line x1={492} y1={258} x2={516} y2={298} stroke="var(--liquid-edge)" strokeWidth={2.2} strokeDasharray="4 3" />

      {/* Central zwitterion capsule */}
      <rect x={372} y={214} width={144} height={52} rx={26} fill="var(--surface-raised)" stroke="var(--accent)" strokeWidth={1.8} />
      <text x={410} y={240} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--ion-cation)">
        NH₃⁺
      </text>
      <text x={478} y={240} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--ion-anion)">
        COO⁻
      </text>

      {/* Water dipoles */}
      {[
        { cx: 368, cy: 162, text: 'O(δ−) H₂' },
        { cx: 368, cy: 318, text: 'O(δ−) H₂' },
        { cx: 520, cy: 162, text: 'H₂(δ+) O' },
        { cx: 520, cy: 318, text: 'H₂(δ+) O' },
      ].map((w, idx) => (
        <g key={idx}>
          <rect x={w.cx - 44} y={w.cy - 18} width={88} height={36} rx={18} fill="var(--liquid)" stroke="var(--liquid-edge)" strokeWidth={1.4} />
          <text x={w.cx} y={w.cy} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
            {w.text}
          </text>
        </g>
      ))}

      <rect x={322} y={352} width={244} height={68} rx={10} fill="var(--surface-raised)" />
      <text x={444} y={380} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        Oriented H₂O dipoles
      </text>
      <text x={444} y={404} textAnchor="middle" fontSize={15} fontFamily={FONT} fill="var(--fg-muted)">
        Solvate both + and − ends
      </text>
    </g>
  )
}

function NetChargeScale({ active }: { active: -1 | 0 | 1 }) {
  const items: { val: -1 | 0 | 1; label: string; x: number }[] = [
    { val: -1, label: 'Anion (−1)', x: 36 },
    { val: 0, label: 'Zwitterion (0)', x: 214 },
    { val: 1, label: 'Cation (+1)', x: 392 },
  ]
  return (
    <g>
      <rect x={20} y={342} width={560} height={94} rx={12} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.5} />
      <text x={300} y={366} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
        Dominant species net charge
      </text>
      {items.map((it) => {
        const isOn = it.val === active
        const stroke =
          it.val === 1 ? 'var(--acid)' : it.val === -1 ? 'var(--base)' : 'var(--accent)'
        const fill =
          isOn
            ? it.val === 1
              ? 'var(--caution-soft)'
              : it.val === -1
                ? 'var(--accent-soft)'
                : 'var(--accent-soft)'
            : 'var(--surface-raised)'
        return (
          <g key={it.val}>
            <rect
              x={it.x}
              y={380}
              width={168}
              height={40}
              rx={20}
              fill={fill}
              stroke={isOn ? stroke : 'var(--border)'}
              strokeWidth={isOn ? 2 : 1.2}
            />
            <text
              x={it.x + 84}
              y={405}
              textAnchor="middle"
              fontSize={16}
              fontWeight={isOn ? 700 : 600}
              fontFamily={FONT}
              fill={isOn ? stroke : 'var(--fg-muted)'}
            >
              {it.label}
            </text>
          </g>
        )
      })}
    </g>
  )
}

function StepAcidicCation() {
  return (
    <g>
      <rect x={20} y={68} width={560} height={258} rx={12} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.4} />
      <text x={144} y={96} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
        Zwitterion + H⁺
      </text>

      {/* Left: Zwitterion */}
      <text x={40} y={178} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        R
      </text>
      <line x1={52} y1={178} x2={78} y2={178} stroke="var(--bond)" strokeWidth={2.4} />
      <text x={98} y={178} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        CH
      </text>
      <line x1={98} y1={194} x2={98} y2={238} stroke="var(--bond)" strokeWidth={2.4} />
      <text x={98} y={258} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
        NH₃
      </text>
      <ChargeBadge cx={136} cy={242} sign="+" tone="cation" />

      <line x1={118} y1={178} x2={148} y2={178} stroke="var(--bond)" strokeWidth={2.4} />
      <text x={162} y={178} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        C
      </text>
      <line x1={158} y1={162} x2={158} y2={132} stroke="var(--bond)" strokeWidth={2.2} />
      <line x1={166} y1={162} x2={166} y2={132} stroke="var(--bond)" strokeWidth={2.2} />
      <text x={162} y={116} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
        O
      </text>
      <line x1={176} y1={178} x2={202} y2={178} stroke="var(--bond)" strokeWidth={2.4} />
      <text x={216} y={178} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
        O
      </text>
      <ChargeBadge cx={238} cy={156} sign="−" tone="anion" />

      {/* Incoming H+ */}
      <circle cx={260} cy={238} r={18} fill="var(--caution-soft)" stroke="var(--acid)" strokeWidth={1.8} />
      <text x={260} y={238} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--acid)">
        H⁺
      </text>
      <path
        d="M 222 194 Q 246 202 252 216"
        fill="none"
        stroke="var(--e-arrow)"
        strokeWidth={2.3}
        strokeLinecap="round"
        markerEnd="url(#zw-arrow-e)"
      />

      {/* Equilibrium arrows */}
      <g stroke="var(--fg)" strokeWidth={2.3} strokeLinecap="round" fill="none">
        <path d="M 284 172 L 328 172 L 320 165" />
        <path d="M 328 184 L 284 184 L 292 191" />
      </g>
      <text x={306} y={152} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--acid)">
        + H⁺
      </text>

      {/* Right: Cation card */}
      <rect x={346} y={84} width={220} height={224} rx={12} fill="var(--surface-raised)" stroke="var(--acid)" strokeWidth={1.8} />
      <text x={456} y={104} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--acid)">
        Cation (net +1)
      </text>

      <text x={368} y={192} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        R
      </text>
      <line x1={380} y1={192} x2={402} y2={192} stroke="var(--bond)" strokeWidth={2.4} />
      <text x={420} y={192} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        CH
      </text>
      <line x1={420} y1={208} x2={420} y2={244} stroke="var(--bond)" strokeWidth={2.4} />
      <text x={420} y={262} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
        NH₃
      </text>
      <ChargeBadge cx={458} cy={246} sign="+" tone="cation" />

      <line x1={438} y1={192} x2={468} y2={192} stroke="var(--bond)" strokeWidth={2.4} />
      <text x={482} y={192} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        C
      </text>
      <line x1={478} y1={176} x2={478} y2={152} stroke="var(--bond)" strokeWidth={2.2} />
      <line x1={486} y1={176} x2={486} y2={152} stroke="var(--bond)" strokeWidth={2.2} />
      <text x={482} y={136} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
        O
      </text>
      <line x1={496} y1={192} x2={520} y2={192} stroke="var(--bond)" strokeWidth={2.4} />
      <text x={540} y={192} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--acid)">
        OH
      </text>

      <text x={456} y={296} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
        −COO⁻ → −COOH
      </text>

      <NetChargeScale active={1} />
    </g>
  )
}

function StepBasicAnion() {
  return (
    <g>
      <rect x={20} y={68} width={560} height={258} rx={12} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.4} />
      <text x={144} y={96} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--accent)">
        Zwitterion + OH⁻
      </text>

      {/* Left: Zwitterion */}
      <text x={40} y={168} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        R
      </text>
      <line x1={52} y1={168} x2={78} y2={168} stroke="var(--bond)" strokeWidth={2.4} />
      <text x={98} y={168} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        CH
      </text>
      <line x1={118} y1={168} x2={148} y2={168} stroke="var(--bond)" strokeWidth={2.4} />
      <text x={162} y={168} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        C
      </text>
      <line x1={158} y1={152} x2={158} y2={124} stroke="var(--bond)" strokeWidth={2.2} />
      <line x1={166} y1={152} x2={166} y2={124} stroke="var(--bond)" strokeWidth={2.2} />
      <text x={162} y={110} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
        O
      </text>
      <line x1={176} y1={168} x2={202} y2={168} stroke="var(--bond)" strokeWidth={2.4} />
      <text x={216} y={168} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
        O
      </text>
      <ChargeBadge cx={238} cy={148} sign="−" tone="anion" />

      {/* H2N+-H */}
      <line x1={98} y1={184} x2={98} y2={224} stroke="var(--bond)" strokeWidth={2.4} />
      <text x={98} y={244} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
        H₂N
      </text>
      <ChargeBadge cx={98} cy={278} sign="+" tone="cation" />
      <line x1={122} y1={244} x2={152} y2={244} stroke="var(--acid)" strokeWidth={2.4} />
      <text x={164} y={244} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--acid)">
        H
      </text>

      {/* Incoming OH- */}
      <rect x={212} y={226} width={58} height={36} rx={18} fill="var(--accent-soft)" stroke="var(--base)" strokeWidth={1.8} />
      <text x={241} y={244} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--base)">
        OH⁻
      </text>

      {/* Curved arrows: OH- attacks H, N-H returns to N */}
      <path
        d="M 218 262 Q 194 284 172 258"
        fill="none"
        stroke="var(--e-arrow)"
        strokeWidth={2.2}
        strokeLinecap="round"
        markerEnd="url(#zw-arrow-e)"
      />
      <path
        d="M 140 236 Q 126 218 112 228"
        fill="none"
        stroke="var(--e-arrow)"
        strokeWidth={2}
        strokeLinecap="round"
        markerEnd="url(#zw-arrow-e)"
      />

      {/* Equilibrium arrows */}
      <g stroke="var(--fg)" strokeWidth={2.3} strokeLinecap="round" fill="none">
        <path d="M 284 172 L 328 172 L 320 165" />
        <path d="M 328 184 L 284 184 L 292 191" />
      </g>
      <text x={306} y={152} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={FONT} fill="var(--base)">
        + OH⁻
      </text>

      {/* Right: Anion card */}
      <rect x={346} y={84} width={220} height={224} rx={12} fill="var(--surface-raised)" stroke="var(--base)" strokeWidth={1.8} />
      <text x={456} y={104} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--base)">
        Anion (net −1) + H₂O
      </text>

      <text x={368} y={194} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        R
      </text>
      <line x1={380} y1={194} x2={402} y2={194} stroke="var(--bond)" strokeWidth={2.4} />
      <text x={420} y={194} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        CH
      </text>
      <line x1={420} y1={210} x2={420} y2={244} stroke="var(--bond)" strokeWidth={2.4} />
      <text x={420} y={262} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--atom-n)">
        NH₂
      </text>
      <circle cx={448} cy={256} r={2.8} fill="var(--lone-pair-edge)" />
      <circle cx={448} cy={266} r={2.8} fill="var(--lone-pair-edge)" />

      <line x1={438} y1={194} x2={468} y2={194} stroke="var(--bond)" strokeWidth={2.4} />
      <text x={482} y={194} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--fg)">
        C
      </text>
      <line x1={478} y1={178} x2={478} y2={154} stroke="var(--bond)" strokeWidth={2.2} />
      <line x1={486} y1={178} x2={486} y2={154} stroke="var(--bond)" strokeWidth={2.2} />
      <text x={482} y={138} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
        O
      </text>
      <line x1={496} y1={194} x2={520} y2={194} stroke="var(--bond)" strokeWidth={2.4} />
      <text x={534} y={194} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={FONT} fill="var(--atom-o)">
        O
      </text>
      <ChargeBadge cx={552} cy={172} sign="−" tone="anion" />

      <text x={516} y={262} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={FONT} fill="var(--liquid-edge)">
        + H₂O
      </text>
      <text x={456} y={296} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={FONT} fill="var(--fg-muted)">
        −NH₃⁺ → :NH₂
      </text>

      <NetChargeScale active={-1} />
    </g>
  )
}

export function ZwitterionAmphotericEquilibrium({
  step,
}: ZwitterionAmphotericEquilibriumProps) {
  const active = getZwitterionEquilibriumStep(step)

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={active.alt}
      style={{ width: '100%', height: 'auto', maxHeight: '100%', display: 'block' }}
    >
      <defs>
        <marker
          id="zw-arrow-e"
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

      <StepFrame badge={active.badge} title={active.title} footer={active.footer} />

      {active.index === 0 && <StepNeutralPoles />}
      {active.index === 1 && <StepInternalTransfer />}
      {active.index === 2 && <StepSaltLikePhysics />}
      {active.index === 3 && <StepAcidicCation />}
      {active.index === 4 && <StepBasicAnion />}
    </svg>
  )
}
