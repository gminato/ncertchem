'use client'

import { CurvedArrow } from '@/components/organic'
import {
  CarbonBadge,
  ChemArrow,
  LonePairDots,
  PointyBenzene,
  StatusPill,
  SvgCard,
  SvgHeader,
  clampStep,
  type Tone,
} from '../s2-shared/AminePrepSvgPrimitives'
import {
  NITRO_AMMONOLYSIS_DATA,
  NITRO_AMMONOLYSIS_STEPS,
  NITRO_AMMONOLYSIS_VIEW_HEIGHT,
  NITRO_AMMONOLYSIS_VIEW_WIDTH,
} from './nitro-ammonolysis-steps'
import stageStyles from '@/components/animations/c12-stage.module.css'

export interface AmineNitroAndAmmonolysisProps {
  step: number
  reducedMotion: boolean
}

const W = NITRO_AMMONOLYSIS_VIEW_WIDTH
const H = NITRO_AMMONOLYSIS_VIEW_HEIGHT

function toneBarFill(tone: Tone): string {
  if (tone === 'success') return 'var(--success)'
  if (tone === 'accent') return 'var(--accent)'
  if (tone === 'caution') return 'var(--caution)'
  return 'var(--fg-subtle)'
}

function StepNitroReduction({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <g>
      {/* Row 1: Nitrobenzene -> Aniline */}
      <SvgCard x={16} y={72} width={548} height={92} tone="neutral" />
      <PointyBenzene cx={60} cy={105} r={22} mode="circle" />
      <line x1={79} y1={105} x2={98} y2={105} stroke="var(--fg)" strokeWidth={2.2} strokeLinecap="round" />
      <text
        x={102}
        y={105}
        textAnchor="start"
        dominantBaseline="central"
        fontSize={16}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--atom-o)"
      >
        NO₂
      </text>
      <CarbonBadge cx={60} cy={149} label="6 C" tone="neutral" width={48} />

      <ChemArrow
        x1={154}
        x2={336}
        y={105}
        topLabel="H₂ / Pd (EtOH) or Fe + HCl"
        bottomLabel="6 [H] · 0 C change"
      />

      <PointyBenzene cx={378} cy={105} r={22} mode="circle" />
      <line x1={397} y1={105} x2={416} y2={105} stroke="var(--fg)" strokeWidth={2.2} strokeLinecap="round" />
      <text
        x={420}
        y={105}
        textAnchor="start"
        dominantBaseline="central"
        fontSize={16}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--atom-n)"
      >
        NH₂
      </text>
      <LonePairDots cx={428} cy={105} angleDeg={-90} radius={16} spreadPx={4} dotR={2.3} />
      <text
        x={470}
        y={105}
        textAnchor="start"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={500}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        + 2 H₂O
      </text>
      <CarbonBadge cx={378} cy={149} label="6 C" tone="success" width={48} />

      {/* Row 2: 1-Nitropropane -> Propan-1-amine */}
      <SvgCard x={16} y={174} width={548} height={82} tone="neutral" />
      {/* 3-carbon zigzag for 1-nitropropane */}
      <polyline
        points="32,216 58,200 84,216 106,204"
        fill="none"
        stroke="var(--fg)"
        strokeWidth={2.3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text
        x={110}
        y={204}
        textAnchor="start"
        dominantBaseline="central"
        fontSize={16}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--atom-o)"
      >
        NO₂
      </text>
      <CarbonBadge cx={62} cy={238} label="3 C" tone="neutral" width={48} />

      <ChemArrow
        x1={164}
        x2={336}
        y={212}
        topLabel="Fe + HCl or Sn + HCl"
        bottomLabel="Nitroalkane → 1° amine"
      />

      {/* 3-carbon zigzag for propan-1-amine */}
      <polyline
        points="356,216 382,200 408,216 430,204"
        fill="none"
        stroke="var(--fg)"
        strokeWidth={2.3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text
        x={434}
        y={204}
        textAnchor="start"
        dominantBaseline="central"
        fontSize={16}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--atom-n)"
      >
        NH₂
      </text>
      <text
        x={480}
        y={204}
        textAnchor="start"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={500}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        + 2 H₂O
      </text>
      <CarbonBadge cx={386} cy={238} label="3 C" tone="success" width={48} />

      {/* Bottom catalytic loop: FeCl2 hydrolysis regenerates HCl */}
      <SvgCard x={16} y={268} width={548} height={128} tone="success" />
      <text
        x={290}
        y={288}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={16}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--success)"
      >
        Why Fe scrap + HCl is preferred: HCl regeneration loop
      </text>

      {/* Left box: Fe + 2 HCl */}
      <rect
        x={34}
        y={308}
        width={158}
        height={38}
        rx={9}
        fill="var(--surface)"
        stroke="var(--success)"
        strokeWidth={1.6}
      />
      <text
        x={113}
        y={327}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--fg)"
      >
        Fe + 2 HCl
      </text>

      {/* Forward arrow to FeCl2 + 2[H] */}
      <line x1={194} y1={327} x2={342} y2={327} stroke="var(--success)" strokeWidth={2.2} strokeLinecap="round" />
      <polygon points="348,327 338,322 338,332" fill="var(--success)" />
      <text
        x={270}
        y={313}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={14}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        reduces –NO₂
      </text>

      {/* Right box: FeCl2 + 2 [H] */}
      <rect
        x={350}
        y={308}
        width={196}
        height={38}
        rx={9}
        fill="var(--surface)"
        stroke="var(--success)"
        strokeWidth={1.6}
      />
      <text
        x={448}
        y={327}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--fg)"
      >
        FeCl₂ + 2 [H]
      </text>

      {/* Curved return path regenerating HCl */}
      <path
        d="M 448 348 C 448 380, 113 380, 113 351"
        fill="none"
        stroke="var(--success)"
        strokeWidth={2.2}
        strokeDasharray={reducedMotion ? undefined : '7 5'}
        strokeLinecap="round"
      >
        {!reducedMotion ? (
          <animate attributeName="stroke-dashoffset" from="24" to="0" dur="1.4s" repeatCount="indefinite" />
        ) : null}
      </path>
      <polygon points="113,347 108,357 118,357" fill="var(--success)" />
      <rect x={166} y={360} width={250} height={26} rx={13} fill="var(--surface)" stroke="var(--success)" strokeWidth={1.2} />
      <text
        x={291}
        y={373}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={14}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--success)"
      >
        FeCl₂ + 2 H₂O → Fe(OH)₂ + 2 HCl
      </text>
    </g>
  )
}

function StepAmmonolysisMechanism() {
  return (
    <g>
      {/* Stage (i): Nucleophilic substitution at 373 K */}
      <SvgCard x={16} y={74} width={548} height={152} tone="neutral" />
      <text
        x={32}
        y={94}
        textAnchor="start"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--accent)"
      >
        Step (i): Nucleophilic C–X cleavage (sealed tube, 373 K)
      </text>

      {/* NH3 with lone pair */}
      <text
        x={58}
        y={156}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={18}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--atom-n)"
      >
        H₃N
      </text>
      <LonePairDots cx={78} cy={156} angleDeg={0} radius={16} spreadPx={4.5} dotR={2.6} withLobe />

      {/* R-CH2-X */}
      <text
        x={140}
        y={156}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={18}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--fg)"
      >
        R
      </text>
      <line x1={152} y1={156} x2={172} y2={156} stroke="var(--fg)" strokeWidth={2.3} />
      <text
        x={192}
        y={156}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={18}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--fg)"
      >
        CH₂
      </text>
      <line x1={214} y1={156} x2={244} y2={156} stroke="var(--fg)" strokeWidth={2.3} />
      <text
        x={258}
        y={156}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={18}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--el-Br)"
      >
        X
      </text>

      {/* Partial charges */}
      <text
        x={192}
        y={184}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--delta-plus)"
      >
        δ+
      </text>
      <text
        x={258}
        y={184}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--delta-minus)"
      >
        δ−
      </text>

      {/* Curved arrows: lone pair -> C, C-X bond -> X */}
      <CurvedArrow from={{ x: 96, y: 142 }} to={{ x: 186, y: 138 }} bend={-0.38} headSize={10} />
      <CurvedArrow from={{ x: 229, y: 146 }} to={{ x: 258, y: 140 }} bend={-0.48} headSize={9} />

      <ChemArrow x1={282} x2={376} y={156} topLabel="373 K" bottomLabel="EtOH" />

      {/* Product: Substituted ammonium salt */}
      <rect
        x={388}
        y={128}
        width={162}
        height={56}
        rx={10}
        fill="var(--surface)"
        stroke="var(--accent)"
        strokeWidth={1.6}
      />
      <text
        x={469}
        y={149}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={17}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--fg)"
      >
        [R–CH₂–NH₃]⁺ X⁻
      </text>
      <text
        x={469}
        y={171}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={14}
        fontWeight={500}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        Ammonium salt
      </text>

      {/* Stage (ii): Base liberation with NaOH */}
      <SvgCard x={16} y={240} width={548} height={154} tone="success" />
      <text
        x={32}
        y={260}
        textAnchor="start"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--success)"
      >
        Step (ii): Strong base (NaOH) liberates the free 1° amine
      </text>

      <text
        x={108}
        y={322}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={17}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--fg)"
      >
        R–NH₃⁺ X⁻
      </text>
      <text
        x={198}
        y={322}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={17}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--accent)"
      >
        + NaOH
      </text>
      <CurvedArrow from={{ x: 204, y: 306 }} to={{ x: 132, y: 306 }} bend={0.38} headSize={9} />

      <ChemArrow x1={244} x2={346} y={322} topLabel="−H⁺" bottomLabel="Workup" tone="var(--success)" />

      {/* Free 1° amine */}
      <rect
        x={356}
        y={294}
        width={100}
        height={56}
        rx={10}
        fill="var(--surface)"
        stroke="var(--success)"
        strokeWidth={1.8}
      />
      <text
        x={406}
        y={316}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={17}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--success)"
      >
        R–NH₂
      </text>
      <text
        x={406}
        y={337}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={14}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        Free 1°
      </text>

      <text
        x={506}
        y={322}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--fg-muted)"
      >
        + H₂O + NaX
      </text>
    </g>
  )
}

function StepPolyalkylation() {
  const stoich = NITRO_AMMONOLYSIS_DATA.distributions.stoichiometric
  const excess = NITRO_AMMONOLYSIS_DATA.distributions.excess
  const maxBarW = 136

  return (
    <g>
      {/* Top cascade strip */}
      <SvgCard x={16} y={70} width={548} height={68} tone="neutral" />
      {[
        { x: 64, label: 'R–NH₂', sub: '1°', hasLp: true },
        { x: 204, label: 'R₂NH', sub: '2°', hasLp: true },
        { x: 344, label: 'R₃N', sub: '3°', hasLp: true },
        { x: 492, label: 'R₄N⁺X⁻', sub: '4° salt', hasLp: false },
      ].map((node, idx) => (
        <g key={node.label}>
          <text
            x={node.x}
            y={98}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={16}
            fontWeight={700}
            fontFamily="var(--font-sans)"
            fill={idx === 0 ? 'var(--accent)' : 'var(--fg)'}
          >
            {node.label}
          </text>
          {node.hasLp ? (
            <LonePairDots cx={node.x} cy={98} angleDeg={-90} radius={16} spreadPx={3.8} dotR={2.1} />
          ) : null}
          <text
            x={node.x}
            y={121}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={14}
            fontWeight={500}
            fontFamily="var(--font-sans)"
            fill="var(--fg-muted)"
          >
            {node.sub}
          </text>
          {idx < 3 ? (
            <ChemArrow
              x1={node.x + 36}
              x2={node.x + 104}
              y={98}
              topLabel="+ R–X"
              tone="var(--fg-muted)"
            />
          ) : null}
        </g>
      ))}

      {/* Left card: 1:1 NH3 mixture */}
      <SvgCard x={16} y={150} width={266} height={246} tone="caution" />
      <text
        x={149}
        y={174}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={16}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--caution)"
      >
        1:1 NH₃ : R–X (Mixture)
      </text>
      {stoich.map((item, i) => {
        const y = 214 + i * 44
        const barW = Math.max(12, Math.round((item.sharePct / 100) * maxBarW))
        return (
          <g key={item.key}>
            <text
              x={28}
              y={y}
              textAnchor="start"
              dominantBaseline="central"
              fontSize={15}
              fontWeight={600}
              fontFamily="var(--font-sans)"
              fill="var(--fg)"
            >
              {item.formula}
            </text>
            <rect x={102} y={y - 10} width={maxBarW} height={20} rx={6} fill="var(--surface)" stroke="var(--border)" strokeWidth={1} />
            <rect x={102} y={y - 10} width={barW} height={20} rx={6} fill={toneBarFill(item.tone)} />
            <text
              x={244}
              y={y}
              textAnchor="start"
              dominantBaseline="central"
              fontSize={14}
              fontWeight={700}
              fontFamily="var(--font-sans)"
              fill="var(--fg-muted)"
            >
              {item.key.replace('deg', '°')}
            </text>
          </g>
        )
      })}
      <text
        x={149}
        y={378}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={14}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--caution)"
      >
        Hard-to-separate 4-way mixture
      </text>

      {/* Right card: Large excess NH3 */}
      <SvgCard x={298} y={150} width={266} height={246} tone="success" />
      <text
        x={431}
        y={174}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={16}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        fill="var(--success)"
      >
        Large excess NH₃ (1° major)
      </text>
      {excess.map((item, i) => {
        const y = 214 + i * 44
        const barW = Math.max(8, Math.round((item.sharePct / 100) * maxBarW))
        return (
          <g key={item.key}>
            <text
              x={310}
              y={y}
              textAnchor="start"
              dominantBaseline="central"
              fontSize={15}
              fontWeight={600}
              fontFamily="var(--font-sans)"
              fill="var(--fg)"
            >
              {item.formula}
            </text>
            <rect x={384} y={y - 10} width={maxBarW} height={20} rx={6} fill="var(--surface)" stroke="var(--border)" strokeWidth={1} />
            <rect x={384} y={y - 10} width={barW} height={20} rx={6} fill={toneBarFill(item.tone)} />
            <text
              x={526}
              y={y}
              textAnchor="start"
              dominantBaseline="central"
              fontSize={14}
              fontWeight={700}
              fontFamily="var(--font-sans)"
              fill={i === 0 ? 'var(--success)' : 'var(--fg-muted)'}
            >
              {item.key.replace('deg', '°')}
            </text>
          </g>
        )
      })}
      <text
        x={431}
        y={378}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={14}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="var(--success)"
      >
        Collisions favour NH₃ over R–NH₂
      </text>
    </g>
  )
}

function StepHalideLadder() {
  const halides = NITRO_AMMONOLYSIS_DATA.halides
  const barX = 250
  const maxBarW = 204

  return (
    <g>
      {halides.map((h, i) => {
        const cardY = 76 + i * 92
        const cy = cardY + 40
        const barW = Math.round((h.relativeRatePct / 100) * maxBarW)
        const rX = 48
        const xSphereX = rX + 26 + h.bondLengthPx
        return (
          <g key={h.id}>
            <SvgCard x={16} y={cardY} width={548} height={80} tone={i === 0 ? 'accent' : 'neutral'} />
            {/* R — X proportional bond & sphere */}
            <text
              x={rX}
              y={cy}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={17}
              fontWeight={700}
              fontFamily="var(--font-sans)"
              fill="var(--fg)"
            >
              R
            </text>
            <line
              x1={rX + 12}
              y1={cy}
              x2={xSphereX - h.sphereRadius - 2}
              y2={cy}
              stroke="var(--fg)"
              strokeWidth={h.bondWidthPx}
              strokeLinecap="round"
            />
            <circle
              cx={xSphereX}
              cy={cy}
              r={h.sphereRadius}
              fill={h.colourToken}
              fillOpacity={0.22}
              stroke={h.colourToken}
              strokeWidth={2}
            />
            <text
              x={xSphereX}
              y={cy}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={15}
              fontWeight={700}
              fontFamily="var(--font-sans)"
              fill={h.colourToken}
            >
              {h.halogenSymbol}
            </text>

            {/* Bond label */}
            <text
              x={208}
              y={cy}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={16}
              fontWeight={700}
              fontFamily="var(--font-sans)"
              fill="var(--fg)"
            >
              {h.bondLabel}
            </text>

            {/* Relative cleavage speed bar */}
            <rect
              x={barX}
              y={cy - 12}
              width={maxBarW}
              height={24}
              rx={8}
              fill="var(--surface)"
              stroke="var(--border)"
              strokeWidth={1.2}
            />
            <rect x={barX} y={cy - 12} width={barW} height={24} rx={8} fill={h.colourToken} fillOpacity={0.85} />
            <text
              x={552}
              y={cy}
              textAnchor="end"
              dominantBaseline="central"
              fontSize={15}
              fontWeight={700}
              fontFamily="var(--font-sans)"
              fill={i === 0 ? 'var(--accent)' : 'var(--fg-muted)'}
            >
              {h.rankLabel.split(' ')[0]}
            </text>
          </g>
        )
      })}

      <StatusPill cx={W / 2} cy={378} width={340} height={36} tone="accent">
        {`Reactivity with amines: ${NITRO_AMMONOLYSIS_DATA.halideOrder}`}
      </StatusPill>
    </g>
  )
}

export function AmineNitroAndAmmonolysis({ step, reducedMotion }: AmineNitroAndAmmonolysisProps) {
  const index = clampStep(step, NITRO_AMMONOLYSIS_STEPS.length)
  const meta = NITRO_AMMONOLYSIS_STEPS[index]

  return (
    <svg
      className={stageStyles.svg}
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={meta.ariaLabel}
    >
      <title>{meta.title}</title>
      <SvgHeader width={W} title={meta.title} subtitle={meta.subtitle} />
      {index === 0 ? <StepNitroReduction reducedMotion={reducedMotion} /> : null}
      {index === 1 ? <StepAmmonolysisMechanism /> : null}
      {index === 2 ? <StepPolyalkylation /> : null}
      {index === 3 ? <StepHalideLadder /> : null}
    </svg>
  )
}
