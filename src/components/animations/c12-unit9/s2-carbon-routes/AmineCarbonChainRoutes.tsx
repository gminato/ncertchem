'use client'

import { CurvedArrow } from '@/components/organic'
import {
  CarbonBadge,
  ChemArrow,
  LonePairDots,
  PhthalimideRing,
  PointyBenzene,
  StatusPill,
  SvgCard,
  SvgHeader,
  clampStep,
} from '../s2-shared/AminePrepSvgPrimitives'
import {
  CARBON_ROUTES_STEPS,
  CARBON_ROUTES_VIEW_HEIGHT,
  CARBON_ROUTES_VIEW_WIDTH,
} from './carbon-routes-steps'
import stageStyles from '@/components/animations/c12-stage.module.css'

export interface AmineCarbonChainRoutesProps {
  step: number
  reducedMotion: boolean
}

const W = CARBON_ROUTES_VIEW_WIDTH
const H = CARBON_ROUTES_VIEW_HEIGHT

function StepNitrileAscent() {
  return (
    <g>
      {/* Top row: 1-Bromopropane -> Butanenitrile */}
      <SvgCard x={16} y={72} width={548} height={126} tone="neutral" />
      <text
        x={32}
        y={92}
        textAnchor="start"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--accent)"
      >
        Step 1: Cyanide substitution adds the 4th carbon
      </text>

      {/* 1-Bromopropane */}
      <polyline
        points="34,142 62,126 90,142 114,130"
        fill="none"
        stroke="var(--fg)"
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text
        x={120}
        y={130}
        textAnchor="start"
        dominantBaseline="central"
        fontSize={16}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--el-Br)"
      >
        Br
      </text>
      <text
        x={76}
        y={168}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={14}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        1-Bromopropane
      </text>
      <CarbonBadge cx={162} cy={168} label="3 C" tone="neutral" width={48} />

      <ChemArrow x1={182} x2={310} y={136} topLabel="NaCN, EtOH" bottomLabel="− NaBr" />

      {/* Butanenitrile with highlighted cyanide C */}
      <polyline
        points="330,142 358,126 386,142 414,132"
        fill="none"
        stroke="var(--fg)"
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={424} cy={132} r={14} fill="var(--highlight)" stroke="var(--accent)" strokeWidth={1.6} />
      <text
        x={424}
        y={132}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={16}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--accent)"
      >
        C
      </text>
      {/* Triple bond */}
      <line x1={440} y1={127} x2={466} y2={127} stroke="var(--fg)" strokeWidth={2} />
      <line x1={440} y1={132} x2={466} y2={132} stroke="var(--fg)" strokeWidth={2} />
      <line x1={440} y1={137} x2={466} y2={137} stroke="var(--fg)" strokeWidth={2} />
      <text
        x={472}
        y={132}
        textAnchor="start"
        dominantBaseline="central"
        fontSize={16}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--atom-n)"
      >
        N
      </text>
      <text
        x={404}
        y={168}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={14}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        Butanenitrile
      </text>
      <CarbonBadge cx={496} cy={168} label="4 C" tone="accent" width={48} />

      {/* Bottom row: Nitrile reduction -> Butan-1-amine */}
      <SvgCard x={16} y={210} width={548} height={134} tone="success" />
      <text
        x={32}
        y={230}
        textAnchor="start"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--success)"
      >
        Step 2: Complete reduction of –C≡N to –CH₂–NH₂
      </text>

      <text
        x={96}
        y={278}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={16}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--fg)"
      >
        C₃H₇–C≡N
      </text>

      <ChemArrow
        x1={154}
        x2={326}
        y={278}
        topLabel="H₂ / Ni or LiAlH₄"
        bottomLabel="or Na(Hg) / C₂H₅OH"
        tone="var(--success)"
      />

      {/* Butan-1-amine with new CH2 highlighted */}
      <text
        x={354}
        y={278}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={16}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--fg)"
      >
        C₃H₇–
      </text>
      <rect x={386} y={263} width={48} height={30} rx={8} fill="var(--highlight)" stroke="var(--accent)" strokeWidth={1.4} />
      <text
        x={410}
        y={278}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={16}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--accent)"
      >
        CH₂
      </text>
      <text
        x={462}
        y={278}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={16}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--atom-n)"
      >
        –NH₂
      </text>
      <text
        x={412}
        y={316}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={14}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        Butan-1-amine
      </text>
      <CarbonBadge cx={506} cy={316} label="4 C" tone="success" width={48} />

      <StatusPill cx={W / 2} cy={376} width={388} height={36} tone="accent">
        +1 C ascent of series · Pure 1° amine only
      </StatusPill>
    </g>
  )
}

function StepAmideReduction() {
  return (
    <g>
      {/* Main reduction card */}
      <SvgCard x={16} y={74} width={548} height={184} tone="neutral" />

      {/* Butanamide: C3H7 - C(=O) - NH2 */}
      <text
        x={60}
        y={162}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={17}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--fg)"
      >
        C₃H₇
      </text>
      <line x1={88} y1={162} x2={112} y2={162} stroke="var(--fg)" strokeWidth={2.4} />

      {/* Highlighted carbonyl C=O */}
      <rect x={112} y={98} width={38} height={82} rx={10} fill="var(--caution-soft)" stroke="var(--caution)" strokeWidth={1.5} />
      <text
        x={131}
        y={162}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={17}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--fg)"
      >
        C
      </text>
      <line x1={128} y1={148} x2={128} y2={124} stroke="var(--fg)" strokeWidth={2.1} />
      <line x1={134} y1={148} x2={134} y2={124} stroke="var(--fg)" strokeWidth={2.1} />
      <text
        x={131}
        y={112}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={17}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--atom-o)"
      >
        O
      </text>

      <line x1={150} y1={162} x2={172} y2={162} stroke="var(--fg)" strokeWidth={2.4} />
      <text
        x={196}
        y={162}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={17}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--atom-n)"
      >
        NH₂
      </text>

      <text
        x={110}
        y={214}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        Butanamide
      </text>
      <CarbonBadge cx={194} cy={214} label="4 C" tone="neutral" width={48} />

      <ChemArrow x1={232} x2={346} y={162} topLabel="(i) LiAlH₄" bottomLabel="(ii) H₂O" tone="var(--accent)" />

      {/* Product: Butan-1-amine C3H7 - CH2 - NH2 */}
      <text
        x={384}
        y={162}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={17}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--fg)"
      >
        C₃H₇
      </text>
      <line x1={412} y1={162} x2={426} y2={162} stroke="var(--fg)" strokeWidth={2.4} />
      <rect x={426} y={145} width={52} height={34} rx={9} fill="var(--success-soft)" stroke="var(--success)" strokeWidth={1.6} />
      <text
        x={452}
        y={162}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={17}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--success)"
      >
        CH₂
      </text>
      <line x1={478} y1={162} x2={492} y2={162} stroke="var(--fg)" strokeWidth={2.4} />
      <text
        x={518}
        y={162}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={17}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--atom-n)"
      >
        NH₂
      </text>
      <LonePairDots cx={512} cy={162} angleDeg={-90} radius={18} spreadPx={4} dotR={2.3} />

      <text
        x={436}
        y={214}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        Butan-1-amine
      </text>
      <CarbonBadge cx={522} cy={214} label="4 C" tone="success" width={48} />

      {/* Contrast strip: Amide vs Nitrile */}
      <SvgCard x={16} y={272} width={266} height={74} tone="success" />
      <text
        x={149}
        y={297}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--success)"
      >
        Amide reduction: 0 C change
      </text>
      <text
        x={149}
        y={324}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={14}
        fontWeight={500}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        n C amide → n C primary amine
      </text>

      <SvgCard x={298} y={272} width={266} height={74} tone="accent" />
      <text
        x={431}
        y={297}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--accent)"
      >
        Nitrile ascent: +1 C change
      </text>
      <text
        x={431}
        y={324}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={14}
        fontWeight={500}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        n C halide → (n + 1) C primary amine
      </text>

      <StatusPill cx={W / 2} cy={378} width={340} height={36} tone="success">
        C=O becomes –CH₂– · 0 C change
      </StatusPill>
    </g>
  )
}

function StepGabrielPhthalimide() {
  return (
    <g>
      {/* Top 3-step sequence: Phthalimide -> K+ salt -> N-Alkylphthalimide */}
      <SvgCard x={16} y={70} width={548} height={154} tone="neutral" />
      <PhthalimideRing cx={52} cy={142} r={19} variant="nh" />
      <text
        x={68}
        y={204}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={14}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        Phthalimide
      </text>

      <ChemArrow x1={134} x2={198} y={142} topLabel="KOH" bottomLabel="(EtOH)" />

      <PhthalimideRing cx={232} cy={142} r={19} variant="nk" />
      <text
        x={252}
        y={204}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={14}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        K⁺ salt
      </text>

      <ChemArrow x1={314} x2={402} y={142} topLabel="R–X, heat" bottomLabel="SN2" tone="var(--accent)" />

      <PhthalimideRing cx={434} cy={142} r={19} variant="nr" rLabel="R" />
      <text
        x={466}
        y={204}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={14}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        N-Alkylphthalimide
      </text>

      {/* Bottom-left: Alkaline hydrolysis -> pure 1° aliphatic amine */}
      <SvgCard x={16} y={236} width={286} height={160} tone="success" />
      <text
        x={159}
        y={256}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--success)"
      >
        Alkaline hydrolysis: NaOH(aq)
      </text>

      <rect x={28} y={288} width={76} height={36} rx={9} fill="var(--surface)" stroke="var(--success)" strokeWidth={1.7} />
      <text
        x={66}
        y={306}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={16}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--success)"
      >
        R–NH₂
      </text>
      <text
        x={116}
        y={306}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={16}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        +
      </text>
      <PhthalimideRing cx={154} cy={312} r={17} variant="phthalate" />
      <text
        x={159}
        y={378}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={14}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--success)"
      >
        Pure 1° aliphatic + disodium phthalate
      </text>

      {/* Bottom-right: Aryl halide blocked */}
      <SvgCard x={314} y={236} width={250} height={160} tone="caution" />
      <text
        x={439}
        y={256}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--caution)"
      >
        Aryl halides are blocked!
      </text>

      <PointyBenzene cx={352} cy={314} r={19} mode="circle" />
      <line x1={368} y1={314} x2={382} y2={314} stroke="var(--fg)" strokeWidth={2.2} />
      <text
        x={386}
        y={314}
        textAnchor="start"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--el-Br)"
      >
        Br
      </text>

      <ChemArrow x1={414} x2={474} y={314} blocked tone="var(--caution)" />

      <text
        x={518}
        y={314}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--caution)"
      >
        No Ar–NH₂
      </text>

      <text
        x={439}
        y={360}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={14}
        fontWeight={500}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        No SN2 with phthalimide anion
      </text>
      <text
        x={439}
        y={380}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={14}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--caution)"
      >
        Aniline cannot be made here
      </text>
    </g>
  )
}

function StepHoffmannDegradation() {
  return (
    <g>
      {/* Top mechanism card */}
      <SvgCard x={16} y={72} width={548} height={178} tone="neutral" />
      <text
        x={32}
        y={92}
        textAnchor="start"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--accent)"
      >
        1,2-Migration of R / Ar from carbonyl C onto N
      </text>

      {/* R/Ar - C(=O) - NH2 */}
      <rect x={28} y={154} width={54} height={32} rx={9} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth={1.6} />
      <text
        x={55}
        y={170}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={16}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--accent)"
      >
        R / Ar
      </text>
      <line x1={82} y1={170} x2={106} y2={170} stroke="var(--fg)" strokeWidth={2.4} />

      {/* Departing C=O dashed highlight */}
      <rect
        x={106}
        y={108}
        width={38}
        height={80}
        rx={9}
        fill="var(--caution-soft)"
        stroke="var(--caution)"
        strokeWidth={1.5}
        strokeDasharray="4 3"
      />
      <text
        x={125}
        y={170}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={17}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--fg)"
      >
        C
      </text>
      <line x1={122} y1={156} x2={122} y2={134} stroke="var(--fg)" strokeWidth={2} />
      <line x1={128} y1={156} x2={128} y2={134} stroke="var(--fg)" strokeWidth={2} />
      <text
        x={125}
        y={122}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={17}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--atom-o)"
      >
        O
      </text>

      <line x1={144} y1={170} x2={166} y2={170} stroke="var(--fg)" strokeWidth={2.4} />
      <text
        x={192}
        y={170}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={17}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--atom-n)"
      >
        NH₂
      </text>

      {/* Curved migration arrow from R/Ar-C bond underneath C=O to N */}
      <CurvedArrow from={{ x: 64, y: 190 }} to={{ x: 186, y: 190 }} bend={0.38} headSize={10} />
      <text
        x={125}
        y={230}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={14}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--e-arrow)"
      >
        1,2-migration
      </text>

      <ChemArrow x1={232} x2={358} y={170} topLabel="Br₂ + 4 NaOH" bottomLabel="aq. or EtOH" tone="var(--caution)" />

      {/* Product + Na2CO3 */}
      <rect x={370} y={144} width={108} height={44} rx={10} fill="var(--surface)" stroke="var(--success)" strokeWidth={1.8} />
      <text
        x={424}
        y={166}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={17}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--success)"
      >
        R/Ar–NH₂
      </text>
      <CarbonBadge cx={522} cy={166} label="−1 C" tone="caution" width={54} />

      <text
        x={462}
        y={216}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={14}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        + Na₂CO₃ + 2 NaBr + 2 H₂O
      </text>

      {/* Bottom dual examples: Aliphatic & Aromatic */}
      <SvgCard x={16} y={264} width={266} height={132} tone="accent" />
      <text
        x={149}
        y={288}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--accent)"
      >
        Aliphatic amide
      </text>
      <text
        x={149}
        y={322}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--fg)"
      >
        Pentanamide (5 C)
      </text>
      <text
        x={149}
        y={346}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={14}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        ↓ Br₂ + 4 NaOH
      </text>
      <text
        x={149}
        y={372}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--success)"
      >
        Butan-1-amine (4 C)
      </text>

      <SvgCard x={298} y={264} width={266} height={132} tone="success" />
      <text
        x={431}
        y={288}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--success)"
      >
        Aromatic amide
      </text>
      <text
        x={431}
        y={322}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--fg)"
      >
        4-Methylbenzamide (8 C)
      </text>
      <text
        x={431}
        y={346}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={14}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        ↓ Br₂ + 4 NaOH
      </text>
      <text
        x={431}
        y={372}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--success)"
      >
        4-Methylaniline (7 C)
      </text>
    </g>
  )
}

function StepCarbonCompass() {
  return (
    <g>
      {/* Column 1: +1 C Ascent */}
      <SvgCard x={16} y={76} width={166} height={316} tone="accent" />
      <CarbonBadge cx={99} cy={104} label="+1 C Ascent" tone="accent" width={120} />
      <text
        x={99}
        y={144}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--fg)"
      >
        3. Nitrile Reduction
      </text>
      <text
        x={99}
        y={174}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={14}
        fontWeight={500}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        R–X → R–C≡N
      </text>
      <text
        x={99}
        y={198}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={14}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--accent)"
      >
        → R–CH₂–NH₂
      </text>
      <StatusPill cx={99} cy={258} width={140} height={30} tone="success">
        Pure 1° amine
      </StatusPill>
      <text
        x={99}
        y={308}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={14}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--fg)"
      >
        Aliphatic &amp;
      </text>
      <text
        x={99}
        y={330}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={14}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--fg)"
      >
        aralkyl targets
      </text>

      {/* Column 2: 0 C Preserved */}
      <SvgCard x={194} y={76} width={192} height={316} tone="success" />
      <CarbonBadge cx={290} cy={104} label="0 C Preserved" tone="success" width={132} />

      {[
        { y: 146, title: '1. Nitro Reduction', note: 'Aliphatic + Aryl · Pure 1°', tone: 'var(--success)' },
        { y: 206, title: '2. Ammonolysis', note: 'Needs excess NH₃', tone: 'var(--caution)' },
        { y: 266, title: '4. Amide Reduction', note: 'C=O → CH₂ · Pure 1°', tone: 'var(--success)' },
        { y: 326, title: '5. Gabriel Synthesis', note: 'Aliphatic ONLY (no aryl)', tone: 'var(--caution)' },
      ].map((row) => (
        <g key={row.title}>
          <rect
            x={204}
            y={row.y - 20}
            width={172}
            height={50}
            rx={8}
            fill="var(--surface)"
            stroke="var(--border)"
            strokeWidth={1.2}
          />
          <text
            x={290}
            y={row.y - 4}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={14}
            fontWeight={700}
            fontFamily="var(--font-sans)"
            fill="var(--fg)"
          >
            {row.title}
          </text>
          <text
            x={290}
            y={row.y + 16}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={14}
            fontWeight={600}
            fontFamily="var(--font-sans)"
            fill={row.tone}
          >
            {row.note}
          </text>
        </g>
      ))}

      {/* Column 3: -1 C Descent */}
      <SvgCard x={398} y={76} width={166} height={316} tone="caution" />
      <CarbonBadge cx={481} cy={104} label="−1 C Descent" tone="caution" width={122} />
      <text
        x={481}
        y={144}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--fg)"
      >
        6. Hoffmann Route
      </text>
      <text
        x={481}
        y={174}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={14}
        fontWeight={500}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        R/Ar–CONH₂
      </text>
      <text
        x={481}
        y={198}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={14}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--caution)"
      >
        → R/Ar–NH₂
      </text>
      <StatusPill cx={481} cy={258} width={140} height={30} tone="success">
        Pure 1° amine
      </StatusPill>
      <text
        x={481}
        y={308}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={14}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--fg)"
      >
        Aliphatic &amp;
      </text>
      <text
        x={481}
        y={330}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={14}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--fg)"
      >
        aromatic targets
      </text>
    </g>
  )
}

export function AmineCarbonChainRoutes({ step }: AmineCarbonChainRoutesProps) {
  const index = clampStep(step, CARBON_ROUTES_STEPS.length)
  const meta = CARBON_ROUTES_STEPS[index]

  return (
    <svg
      className={stageStyles.svg}
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={meta.ariaLabel}
    >
      <title>{meta.title}</title>
      <SvgHeader width={W} title={meta.title} subtitle={meta.subtitle} />
      {index === 0 ? <StepNitrileAscent /> : null}
      {index === 1 ? <StepAmideReduction /> : null}
      {index === 2 ? <StepGabrielPhthalimide /> : null}
      {index === 3 ? <StepHoffmannDegradation /> : null}
      {index === 4 ? <StepCarbonCompass /> : null}
    </svg>
  )
}
