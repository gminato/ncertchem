'use client'

import { benzeneVertices } from '@/components/organic'
import { DIAZOTISATION_STEP_COUNT, getDiazotisationStep } from './diazotisation-steps'

export interface DiazotisationPathwayProps {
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
const O_TONE = 'var(--atom-o)'
const HAL_TONE = 'var(--atom-hal)'
const GLASS_WALL = 'var(--glass-wall)'
const GLASS_FILL = 'var(--glass-fill)'
const LIQUID = 'var(--liquid)'
const LIQUID_EDGE = 'var(--liquid-edge)'
const COOLANT = 'var(--coolant)'
const SUCCESS = 'var(--success)'
const SUCCESS_SOFT = 'var(--success-soft)'
const CAUTION = 'var(--caution)'
const CAUTION_SOFT = 'var(--caution-soft)'
const D_PLUS = 'var(--delta-plus)'

function MiniBenzene({
  cx,
  cy,
  r,
  horizontal = false,
}: {
  cx: number
  cy: number
  r: number
  horizontal?: boolean
}) {
  const verts = horizontal
    ? Array.from({ length: 6 }, (_, k) => {
        const th = (k * 60 * Math.PI) / 180
        return { x: cx + r * Math.cos(th), y: cy + r * Math.sin(th) }
      })
    : benzeneVertices(r).map((p) => ({ x: cx + p.x, y: cy + p.y }))

  return (
    <g>
      <polygon
        points={verts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}
        fill="none"
        stroke={FG}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      <circle cx={cx} cy={cy} r={r * 0.56} fill="none" stroke={FG} strokeWidth={1.6} />
    </g>
  )
}

/** Shared Ice-Bath + Round-Bottom Flask apparatus on the left for Steps 0, 1, 2. */
function IceBathFlask({
  reagentPill,
  flaskLabel,
  flaskSubLabel,
  liquidFill,
}: {
  reagentPill: string
  flaskLabel: string
  flaskSubLabel: string
  liquidFill: string
}) {
  return (
    <g>
      <rect x={24} y={58} width={236} height={372} rx={10} fill={SURFACE} stroke={BORDER} strokeWidth={1.3} />

      {/* Live thermometer readout badge */}
      <rect x={36} y={68} width={212} height={32} rx={8} fill={SUCCESS_SOFT} stroke={SUCCESS} strokeWidth={1.3} />
      <text x={142} y={84} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={FG}>
        Bath: 275 K (273-278 K)
      </text>

      {/* Vertical thermometer on left */}
      <rect x={44} y={120} width={12} height={228} rx={6} fill={RAISED} stroke={GLASS_WALL} strokeWidth={1.5} />
      {/* 273-278 K window marker band */}
      <rect x={39} y={244} width={22} height={32} rx={4} fill={SUCCESS_SOFT} stroke={SUCCESS} strokeWidth={1.3} />
      {/* Column & bulb */}
      <rect x={47} y={260} width={6} height={92} rx={3} fill={COOLANT} />
      <circle cx={50} cy={358} r={12} fill={COOLANT} stroke={GLASS_WALL} strokeWidth={1.4} />
      <text x={50} y={388} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={SUCCESS}>
        0-5 °C
      </text>

      {/* Reagent input pill above flask neck */}
      <rect x={80} y={114} width={168} height={32} rx={8} fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth={1.2} />
      <text x={164} y={130} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={FG}>
        {reagentPill}
      </text>
      <line x1={164} y1={146} x2={164} y2={170} stroke={ACCENT} strokeWidth={2} />
      <polygon points="159,165 169,165 164,173" fill={ACCENT} />

      {/* Ice-water bath vessel */}
      <rect x={84} y={240} width={164} height={130} rx={10} fill={LIQUID} stroke={GLASS_WALL} strokeWidth={2} />
      <line x1={84} y1={252} x2={248} y2={252} stroke={LIQUID_EDGE} strokeWidth={1.8} />

      {/* Floating ice cubes */}
      <rect x={92} y={258} width={22} height={16} rx={3} fill={SURFACE} stroke={COOLANT} strokeWidth={1.5} />
      <rect x={216} y={260} width={22} height={16} rx={3} fill={SURFACE} stroke={COOLANT} strokeWidth={1.5} />
      <rect x={94} y={344} width={20} height={16} rx={3} fill={SURFACE} stroke={COOLANT} strokeWidth={1.5} />
      <rect x={218} y={344} width={20} height={16} rx={3} fill={SURFACE} stroke={COOLANT} strokeWidth={1.5} />

      {/* Round-bottom flask (bulb center ≈ (164, 302.2), r = 54) */}
      <path
        d="M 150 174 L 150 250 A 54 54 0 1 0 178 250 L 178 174 Z"
        fill={GLASS_FILL}
        stroke={GLASS_WALL}
        strokeWidth={2.2}
      />
      <ellipse cx={164} cy={174} rx={17} ry={4} fill={SURFACE} stroke={GLASS_WALL} strokeWidth={1.8} />

      {/* Liquid inside lower hemisphere of flask */}
      <path d="M 113 288 A 53 53 0 1 0 215 288 Z" fill={liquidFill} stroke={LIQUID_EDGE} strokeWidth={1.5} />
      <text x={164} y={306} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={FG}>
        {flaskLabel}
      </text>

      {/* Sub-label pill cleanly below the bath so no text touches the glass wall */}
      <rect x={82} y={376} width={168} height={28} rx={14} fill={RAISED} stroke={BORDER} strokeWidth={1.2} />
      <text x={166} y={390} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fill={FG}>
        {flaskSubLabel}
      </text>

      <text x={166} y={416} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fill={MUTED}>
        Ice-water cooling bath
      </text>
    </g>
  )
}

function Step0InSituHno2() {
  return (
    <g>
      <IceBathFlask
        reagentPill="+ NaNO₂ (aq)"
        flaskLabel="HNO₂ (aq)"
        flaskSubLabel="HNO₂ + NaCl in HCl"
        liquidFill={ACCENT_SOFT}
      />

      {/* Right molecular panel */}
      <rect x={270} y={58} width={306} height={372} rx={10} fill={SURFACE} stroke={BORDER} strokeWidth={1.3} />
      <text x={423} y={84} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fill={FG}>
        1. Generate HNO₂ in situ
      </text>

      <rect x={286} y={108} width={274} height={68} rx={10} fill={RAISED} stroke={BORDER} />
      <text x={423} y={129} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fill={FG}>
        NaNO₂ + HCl (1st equiv)
      </text>
      <text x={423} y={155} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={ACCENT}>
        -&gt; HNO₂ + NaCl
      </text>

      {/* Nitrous acid structure card */}
      <rect x={286} y={192} width={274} height={130} rx={10} fill={RAISED} stroke={BORDER} />
      <text x={423} y={214} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={MUTED}>
        Nitrous acid formed in flask
      </text>

      {/* H - O - N = O */}
      <text x={324} y={258} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fill={FG}>
        H
      </text>
      <line x1={336} y1={258} x2={364} y2={258} stroke={FG} strokeWidth={2.2} />
      <text x={378} y={258} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fill={O_TONE}>
        O
      </text>
      <line x1={392} y1={258} x2={420} y2={258} stroke={FG} strokeWidth={2.2} />
      <circle cx={435} cy={258} r={16} fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth={1.4} />
      <text x={435} y={258} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fill={N_TONE}>
        N
      </text>
      <line x1={454} y1={254} x2={482} y2={254} stroke={FG} strokeWidth={2.1} />
      <line x1={454} y1={262} x2={482} y2={262} stroke={FG} strokeWidth={2.1} />
      <text x={496} y={258} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fill={O_TONE}>
        O
      </text>

      <text x={435} y={298} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fill={ACCENT}>
        Nitrite nitrogen ready
      </text>

      {/* Why in situ note */}
      <rect x={286} y={338} width={274} height={76} rx={10} fill={CAUTION_SOFT} stroke={CAUTION} strokeWidth={1.2} />
      <text x={423} y={362} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={FG}>
        HNO₂ cannot be stored on a shelf
      </text>
      <text x={423} y={388} textAnchor="middle" dominantBaseline="central" fontSize={15} fill={MUTED}>
        Unstable acid is made fresh at 273-278 K
      </text>
    </g>
  )
}

function Step1AtomMapping() {
  return (
    <g>
      <IceBathFlask
        reagentPill="+ C₆H₅NH₂ + HCl"
        flaskLabel="Diazotising"
        flaskSubLabel="- 2 H₂O lost"
        liquidFill={ACCENT_SOFT}
      />

      {/* Right atom-mapping panel */}
      <rect x={270} y={58} width={306} height={372} rx={10} fill={SURFACE} stroke={BORDER} strokeWidth={1.3} />
      <text x={423} y={84} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fill={FG}>
        2. N-N pairing + 2nd HCl
      </text>

      {/* Atom-mapping donor boxes */}
      <rect x={286} y={106} width={274} height={134} rx={10} fill={RAISED} stroke={BORDER} />
      <text x={423} y={124} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={ACCENT}>
        Two nitrogens pair into -N⁺≡N:
      </text>

      {/* Aniline fragment */}
      <MiniBenzene cx={322} cy={196} r={26} />
      <line x1={322} y1={170} x2={322} y2={152} stroke={FG} strokeWidth={2.2} />
      <circle cx={322} cy={150} r={13} fill={ACCENT_SOFT} stroke={N_TONE} strokeWidth={1.4} />
      <text x={322} y={150} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={N_TONE}>
        N
      </text>
      <text x={346} y={150} textAnchor="start" dominantBaseline="central" fontSize={15} fontWeight={600} fill={FG}>
        H₂
      </text>

      <text x={386} y={176} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fill={MUTED}>
        +
      </text>

      {/* HNO2 + HCl fragment */}
      <text x={409} y={156} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fill={O_TONE}>
        HO-
      </text>
      <circle cx={444} cy={156} r={13} fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth={1.4} />
      <text x={444} y={156} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={N_TONE}>
        N
      </text>
      <text x={476} y={156} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fill={O_TONE}>
        =O
      </text>
      <text x={476} y={206} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={HAL_TONE}>
        + HCl (2nd equiv)
      </text>

      {/* Pairing arc between N_a and N_b */}
      <path
        d="M 334 142 Q 383 128 432 146"
        fill="none"
        stroke={ACCENT}
        strokeWidth={2}
        strokeDasharray="4 3"
      />

      {/* Arrow down with - 2 H2O */}
      <line x1={380} y1={242} x2={380} y2={274} stroke={FG} strokeWidth={2.2} />
      <polygon points="374,269 386,269 380,279" fill={FG} />
      <rect x={410} y={246} width={118} height={28} rx={14} fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth={1.1} />
      <text x={469} y={260} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={FG}>
        - 2 H₂O lost
      </text>

      {/* Product card */}
      <rect x={286} y={284} width={274} height={130} rx={10} fill={SUCCESS_SOFT} stroke={SUCCESS} strokeWidth={1.4} />
      <MiniBenzene cx={334} cy={336} r={26} horizontal />
      <line x1={360} y1={336} x2={384} y2={336} stroke={FG} strokeWidth={2.4} />
      <text x={402} y={336} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={N_TONE}>
        N⁺
      </text>
      <line x1={418} y1={331} x2={440} y2={331} stroke={FG} strokeWidth={1.8} />
      <line x1={418} y1={336} x2={440} y2={336} stroke={FG} strokeWidth={2} />
      <line x1={418} y1={341} x2={440} y2={341} stroke={FG} strokeWidth={1.8} />
      <text x={456} y={336} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={N_TONE}>
        N:
      </text>
      <text x={506} y={336} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={HAL_TONE}>
        Cl⁻
      </text>

      <text x={423} y={392} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={FG}>
        2nd HCl protonates HNO₂ &amp; adds Cl⁻
      </text>
    </g>
  )
}

function Step2ColdSolution() {
  return (
    <g>
      <IceBathFlask
        reagentPill="Reaction complete"
        flaskLabel="C₆H₅N₂⁺Cl⁻"
        flaskSubLabel="Clear cold solution"
        liquidFill={SUCCESS_SOFT}
      />

      <rect x={270} y={58} width={306} height={372} rx={10} fill={SURFACE} stroke={BORDER} strokeWidth={1.3} />
      <text x={423} y={84} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fill={FG}>
        3. Ready for immediate use
      </text>

      {/* Balanced overall equation */}
      <rect x={286} y={106} width={274} height={74} rx={10} fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth={1.3} />
      <text x={423} y={128} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={FG}>
        C₆H₅NH₂ + NaNO₂ + 2 HCl
      </text>
      <text x={423} y={156} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={SUCCESS}>
        -&gt; C₆H₅N₂⁺Cl⁻ + NaCl + 2 H₂O
      </text>

      {/* Solubility & dissolved ions */}
      <rect x={286} y={196} width={274} height={126} rx={10} fill={RAISED} stroke={BORDER} />
      <text x={423} y={218} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={FG}>
        Readily soluble in cold water
      </text>

      <rect x={302} y={240} width={126} height={38} rx={19} fill={SURFACE} stroke={ACCENT} strokeWidth={1.4} />
      <text x={365} y={259} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={N_TONE}>
        C₆H₅N₂⁺
      </text>

      <rect x={448} y={240} width={96} height={38} rx={19} fill={SURFACE} stroke={HAL_TONE} strokeWidth={1.4} />
      <text x={496} y={259} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={HAL_TONE}>
        Cl⁻ (aq)
      </text>

      <text x={423} y={300} textAnchor="middle" dominantBaseline="central" fontSize={15} fill={MUTED}>
        Small Cl⁻ ion is well hydrated
      </text>

      {/* Storage warning */}
      <rect x={286} y={338} width={274} height={76} rx={10} fill={CAUTION_SOFT} stroke={CAUTION} strokeWidth={1.3} />
      <text x={423} y={362} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={FG}>
        Rarely stored; use immediately
      </text>
      <text x={423} y={388} textAnchor="middle" dominantBaseline="central" fontSize={15} fill={MUTED}>
        Keep cold in 273-278 K bath
      </text>
    </g>
  )
}

function Step3ThreeFates() {
  return (
    <g>
      {/* Top source node */}
      <rect x={136} y={58} width={328} height={42} rx={10} fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth={1.4} />
      <text x={300} y={79} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={FG}>
        Cold C₆H₅N₂⁺Cl⁻ (aq, 273-278 K)
      </text>

      {/* Branch arrows */}
      <line x1={210} y1={100} x2={114} y2={132} stroke={CAUTION} strokeWidth={2.2} />
      <polygon points="110,126 122,130 112,136" fill={CAUTION} />

      <line x1={300} y1={100} x2={300} y2={132} stroke={D_PLUS} strokeWidth={2.2} />
      <polygon points="294,126 306,126 300,136" fill={D_PLUS} />

      <line x1={390} y1={100} x2={486} y2={132} stroke={SUCCESS} strokeWidth={2.2} />
      <polygon points="478,130 490,126 488,136" fill={SUCCESS} />

      {/* Branch 1: Warm (> 278 K) */}
      <rect x={24} y={138} width={174} height={290} rx={10} fill={SURFACE} stroke={CAUTION} strokeWidth={1.5} />
      <rect x={34} y={148} width={154} height={32} rx={8} fill={CAUTION_SOFT} />
      <text x={111} y={164} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={FG}>
        Warm (&gt; 278 K)
      </text>

      {/* Beaker with N2 bubbles */}
      <rect x={71} y={222} width={80} height={82} rx={8} fill={GLASS_FILL} stroke={GLASS_WALL} strokeWidth={2} />
      <rect x={73} y={248} width={76} height={54} rx={6} fill={CAUTION_SOFT} stroke={CAUTION} strokeWidth={1.2} />
      <circle cx={98} cy={276} r={5} fill={SURFACE} stroke={CAUTION} strokeWidth={1.5} />
      <circle cx={122} cy={262} r={6} fill={SURFACE} stroke={CAUTION} strokeWidth={1.5} />
      <circle cx={110} cy={234} r={6.5} fill={SURFACE} stroke={CAUTION} strokeWidth={1.5} />
      <text x={111} y={204} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={CAUTION}>
        N₂↑ gas loss
      </text>

      <text x={111} y={336} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={FG}>
        C₆H₅OH + N₂↑
      </text>
      <text x={111} y={368} textAnchor="middle" dominantBaseline="central" fontSize={15} fill={MUTED}>
        Reacts with H₂O
      </text>
      <text x={111} y={402} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={CAUTION}>
        Hydrolyses easily
      </text>

      {/* Branch 2: Dry solid */}
      <rect x={213} y={138} width={174} height={290} rx={10} fill={SURFACE} stroke={D_PLUS} strokeWidth={1.5} />
      <rect x={223} y={148} width={154} height={32} rx={8} fill={CAUTION_SOFT} />
      <text x={300} y={164} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={FG}>
        Dried Solid
      </text>

      {/* Dry crystal mound with decomposition warning rays */}
      <polygon points="258,296 342,296 322,258 278,258" fill={RAISED} stroke={D_PLUS} strokeWidth={1.8} />
      <line x1={274} y1={246} x2={260} y2={228} stroke={D_PLUS} strokeWidth={2} strokeDasharray="4 3" />
      <line x1={300} y1={242} x2={300} y2={220} stroke={D_PLUS} strokeWidth={2} strokeDasharray="4 3" />
      <line x1={326} y1={246} x2={340} y2={228} stroke={D_PLUS} strokeWidth={2} strokeDasharray="4 3" />
      <text x={300} y={204} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={D_PLUS}>
        Unstable lattice
      </text>

      <text x={300} y={336} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={FG}>
        C₆H₅N₂⁺Cl⁻ (s)
      </text>
      <text x={300} y={368} textAnchor="middle" dominantBaseline="central" fontSize={15} fill={MUTED}>
        Decomposes easily
      </text>
      <text x={300} y={402} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={D_PLUS}>
        Do not store dry
      </text>

      {/* Branch 3: HBF4 exchange */}
      <rect x={402} y={138} width={174} height={290} rx={10} fill={SURFACE} stroke={SUCCESS} strokeWidth={1.6} />
      <rect x={412} y={148} width={154} height={32} rx={8} fill={SUCCESS_SOFT} />
      <text x={489} y={164} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={FG}>
        Add HBF₄
      </text>

      {/* Beaker with settled precipitate */}
      <rect x={449} y={222} width={80} height={82} rx={8} fill={GLASS_FILL} stroke={GLASS_WALL} strokeWidth={2} />
      <rect x={451} y={248} width={76} height={34} fill={LIQUID} />
      <rect x={451} y={282} width={76} height={20} rx={4} fill={SUCCESS_SOFT} stroke={SUCCESS} strokeWidth={1.5} />
      <text x={489} y={204} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={SUCCESS}>
        Solid precipitates
      </text>

      <text x={489} y={336} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={FG}>
        C₆H₅N₂⁺BF₄⁻ ↓
      </text>
      <text x={489} y={368} textAnchor="middle" dominantBaseline="central" fontSize={15} fill={MUTED}>
        Water insoluble
      </text>
      <text x={489} y={402} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill={SUCCESS}>
        Stable at 298 K
      </text>
    </g>
  )
}

const VIEWS = [Step0InSituHno2, Step1AtomMapping, Step2ColdSolution, Step3ThreeFates] as const

export function DiazotisationPathway({ step, reducedMotion }: DiazotisationPathwayProps) {
  const spec = getDiazotisationStep(step)
  const View = VIEWS[spec.index]
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`Diazotisation pathway, ${spec.badge}: ${spec.title}`}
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

export { DIAZOTISATION_STEP_COUNT }
