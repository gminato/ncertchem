'use client'

import {
  BIO_COLORS,
  BIO_FONT,
  BioHeader,
  BioPill,
} from '../s1-shared/CarbohydratePrimitives'
import {
  GLUCOSE_EVIDENCE_DATA,
  GLUCOSE_STRUCTURE_STEP_ALTS,
  GLUCOSE_STRUCTURE_STEP_COUNT,
  clampGlucoseStructureStep,
} from './glucose-structure-steps'
import stageStyles from '@/components/animations/c12-stage.module.css'

const W = 600
const H = 450

function Step0StraightChain() {
  const hexNodes = [
    { x: 356, y: 204, label: 'CH₃', n: '1' },
    { x: 396, y: 168, label: 'CH₂', n: '2' },
    { x: 436, y: 204, label: 'CH₂', n: '3' },
    { x: 476, y: 168, label: 'CH₂', n: '4' },
    { x: 516, y: 204, label: 'CH₂', n: '5' },
    { x: 556, y: 168, label: 'CH₃', n: '6' },
  ]
  const pts = hexNodes.map((p) => `${p.x},${p.y}`).join(' ')

  return (
    <g>
      <BioHeader title="Evidence 1–2: Unbranched 6-Carbon Chain" badge="HI, Δ" width={W} />

      {/* Left: Open-chain Glucose */}
      <rect x={18} y={66} width={200} height={268} rx={12} fill={BIO_COLORS.surface} stroke={BIO_COLORS.border} strokeWidth={1.5} />
      <text x={118} y={94} textAnchor="middle" fontSize={16.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
        D-Glucose ({GLUCOSE_EVIDENCE_DATA.formula})
      </text>

      <text x={118} y={136} textAnchor="middle" fontSize={16.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.atomO}>
        CHO
      </text>
      <line x1={118} y1={148} x2={118} y2={182} stroke={BIO_COLORS.fg} strokeWidth={2.2} />
      <text x={118} y={206} textAnchor="middle" fontSize={16.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        (CHOH)₄
      </text>
      <line x1={118} y1={220} x2={118} y2={254} stroke={BIO_COLORS.fg} strokeWidth={2.2} />
      <text x={118} y={276} textAnchor="middle" fontSize={16.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.atomO}>
        CH₂OH
      </text>
      <text x={118} y={314} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
        6 carbons + 6 oxygens
      </text>

      {/* Center reagent arrow with flame */}
      <line x1={228} y1={196} x2={316} y2={196} stroke={BIO_COLORS.heat} strokeWidth={2.8} />
      <polygon points="326,196 314,189 314,203" fill={BIO_COLORS.heat} />
      <text x={274} y={176} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.heat}>
        HI, Δ
      </text>
      <text x={274} y={222} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
        prolonged
      </text>
      <path d="M 274 236 Q 264 252 274 260 Q 284 252 274 236 Z" fill={BIO_COLORS.heat} />

      {/* Right: n-Hexane unbranched chain */}
      <rect x={334} y={66} width={248} height={268} rx={12} fill={BIO_COLORS.successSoft} stroke={BIO_COLORS.success} strokeWidth={1.6} />
      <text x={458} y={94} textAnchor="middle" fontSize={16.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.success}>
        {GLUCOSE_EVIDENCE_DATA.hiReaction.productName}
      </text>

      <polyline points={pts} fill="none" stroke={BIO_COLORS.success} strokeWidth={3.2} strokeLinejoin="round" strokeLinecap="round" />
      {hexNodes.map((node, i) => {
        const up = i % 2 === 1
        return (
          <g key={node.n}>
            <circle cx={node.x} cy={node.y} r={10} fill={BIO_COLORS.surface} stroke={BIO_COLORS.success} strokeWidth={2} />
            <text
              x={node.x}
              y={node.y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={15}
              fontWeight={700}
              fontFamily={BIO_FONT}
              fill={BIO_COLORS.success}
            >
              {node.n}
            </text>
            <text
              x={node.x}
              y={up ? node.y - 24 : node.y + 24}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={15}
              fontWeight={700}
              fontFamily={BIO_FONT}
              fill={BIO_COLORS.fg}
            >
              {node.label}
            </text>
          </g>
        )
      })}

      <text x={458} y={280} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        CH₃-(CH₂)₄-CH₃
      </text>
      <text x={458} y={314} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.success}>
        All oxygens stripped off
      </text>

      {/* Bottom deduction */}
      <rect x={18} y={352} width={564} height={80} rx={12} fill={BIO_COLORS.raised} stroke={BIO_COLORS.border} strokeWidth={1.4} />
      <text x={300} y={381} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        Structural Deduction
      </text>
      <text x={300} y={409} textAnchor="middle" fontSize={15.5} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
        {GLUCOSE_EVIDENCE_DATA.hiReaction.structuralInference}
      </text>
    </g>
  )
}

function Step1CarbonylTests() {
  return (
    <g>
      <BioHeader title="Evidence 3: Confirming the Carbonyl Group" badge="NH₂OH & HCN" width={W} />

      {/* Left: Glucose with highlighted C1=O */}
      <rect x={18} y={68} width={186} height={264} rx={12} fill={BIO_COLORS.surface} stroke={BIO_COLORS.border} strokeWidth={1.5} />
      <text x={111} y={96} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        D-Glucose
      </text>
      <rect x={63} y={118} width={96} height={38} rx={10} fill={BIO_COLORS.highlight} stroke={BIO_COLORS.accent} strokeWidth={1.8} />
      <text x={111} y={137} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
        CHO
      </text>
      <line x1={111} y1={156} x2={111} y2={192} stroke={BIO_COLORS.fg} strokeWidth={2.2} />
      <text x={111} y={214} textAnchor="middle" fontSize={16.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        (CHOH)₄
      </text>
      <line x1={111} y1={228} x2={111} y2={264} stroke={BIO_COLORS.fg} strokeWidth={2.2} />
      <text x={111} y={286} textAnchor="middle" fontSize={16.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
        CH₂OH
      </text>

      {/* Top branch: NH2OH -> Oxime */}
      <path d="M 208 156 L 280 124" fill="none" stroke={BIO_COLORS.accent} strokeWidth={2.4} />
      <polygon points="288,120 276,120 281,130" fill={BIO_COLORS.accent} />
      <text x={242} y={114} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
        NH₂OH
      </text>

      <rect x={294} y={66} width={288} height={124} rx={12} fill={BIO_COLORS.accentSoft} stroke={BIO_COLORS.accent} strokeWidth={1.6} />
      <text x={438} y={92} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
        Glucose Oxime
      </text>
      <text x={438} y={128} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        CH=N-OH-(CHOH)₄-CH₂OH
      </text>
      <text x={438} y={164} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
        Condensation at C-1 (-H₂O)
      </text>

      {/* Bottom branch: HCN -> Cyanohydrin */}
      <path d="M 208 232 L 280 264" fill="none" stroke={BIO_COLORS.success} strokeWidth={2.4} />
      <polygon points="288,268 281,258 276,268" fill={BIO_COLORS.success} />
      <text x={242} y={272} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.success}>
        HCN
      </text>

      <rect x={294} y={208} width={288} height={124} rx={12} fill={BIO_COLORS.successSoft} stroke={BIO_COLORS.success} strokeWidth={1.6} />
      <text x={438} y={234} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.success}>
        Glucose Cyanohydrin
      </text>
      <text x={438} y={270} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        CH(OH)(CN)-(CHOH)₄-CH₂OH
      </text>
      <text x={438} y={306} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
        Addition across C-1 &gt;C=O
      </text>

      {/* Bottom deduction */}
      <rect x={18} y={352} width={564} height={80} rx={12} fill={BIO_COLORS.raised} stroke={BIO_COLORS.border} strokeWidth={1.4} />
      <text x={300} y={382} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        Both reactions target the same C-1 carbonyl
      </text>
      <text x={300} y={410} textAnchor="middle" fontSize={15.5} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
        Confirms one carbonyl (&gt;C=O) group in open-chain glucose
      </text>
    </g>
  )
}

function Step2AldehydeAndFiveOh() {
  return (
    <g>
      <BioHeader title="Evidence 4–5: Aldehyde vs Five –OH Groups" badge="Br₂ & Ac₂O" width={W} />

      {/* Top reaction: Mild Br2 water oxidation */}
      <rect x={18} y={64} width={564} height={170} rx={12} fill={BIO_COLORS.surface} stroke={BIO_COLORS.accent} strokeWidth={1.6} />
      <text x={34} y={90} fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
        Evidence 4: Mild oxidation isolates the aldehyde (-CHO)
      </text>

      <rect x={34} y={108} width={174} height={68} rx={10} fill={BIO_COLORS.raised} stroke={BIO_COLORS.border} />
      <text x={121} y={132} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
        CHO
      </text>
      <text x={121} y={158} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        (CHOH)₄ — CH₂OH
      </text>

      <line x1={216} y1={142} x2={326} y2={142} stroke={BIO_COLORS.bromine} strokeWidth={2.6} />
      <polygon points="336,142 324,136 324,148" fill={BIO_COLORS.bromine} />
      <text x={274} y={124} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.bromine}>
        Br₂ water
      </text>
      <text x={274} y={166} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
        mild oxidant
      </text>

      <rect x={344} y={108} width={220} height={68} rx={10} fill={BIO_COLORS.accentSoft} stroke={BIO_COLORS.accent} />
      <text x={454} y={132} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
        COOH (Gluconic acid)
      </text>
      <text x={454} y={158} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        (CHOH)₄ — CH₂OH
      </text>

      <text x={300} y={210} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        C-1 oxidises cleanly to -COOH → carbonyl is aldehydic (-CHO)
      </text>

      {/* Bottom reaction: Acetic anhydride acetylation */}
      <rect x={18} y={248} width={564} height={184} rx={12} fill={BIO_COLORS.surface} stroke={BIO_COLORS.success} strokeWidth={1.6} />
      <text x={34} y={274} fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.success}>
        Evidence 5: Acetylation proves 5 –OH on 5 distinct carbons
      </text>

      <rect x={34} y={292} width={166} height={68} rx={10} fill={BIO_COLORS.raised} stroke={BIO_COLORS.border} />
      <text x={117} y={316} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        CHO — (CHOH)₄
      </text>
      <text x={117} y={342} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.success}>
        — CH₂OH (5 × OH)
      </text>

      <line x1={208} y1={326} x2={316} y2={326} stroke={BIO_COLORS.success} strokeWidth={2.6} />
      <polygon points="326,326 314,320 314,332" fill={BIO_COLORS.success} />
      <text x={266} y={308} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.success}>
        (CH₃CO)₂O
      </text>
      <text x={266} y={350} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
        acetylation
      </text>

      <rect x={334} y={292} width={232} height={68} rx={10} fill={BIO_COLORS.successSoft} stroke={BIO_COLORS.success} />
      <text x={450} y={316} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.success}>
        Glucose pentaacetate
      </text>
      <text x={450} y={342} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        CHO-(CH-OAc)₄-CH₂OAc
      </text>

      <text x={300} y={400} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        Stable compound → 5 –OH sit on C-2, C-3, C-4, C-5, and C-6
      </text>
    </g>
  )
}

function MiniFischerColumn({
  cx,
  title,
  roman,
  topGroup,
  bottomGroup,
  topHighlight,
  bottomHighlight,
}: {
  cx: number
  title: string
  roman: string
  topGroup: string
  bottomGroup: string
  topHighlight?: boolean
  bottomHighlight?: boolean
}) {
  const rows = [
    { left: 'H', right: 'OH', highlightLeft: false },
    { left: 'HO', right: 'H', highlightLeft: true },
    { left: 'H', right: 'OH', highlightLeft: false },
    { left: 'H', right: 'OH', highlightLeft: false },
  ]
  const yStart = 200
  const dy = 31

  return (
    <g>
      <rect x={cx - 88} y={132} width={176} height={246} rx={12} fill={BIO_COLORS.surface} stroke={BIO_COLORS.border} strokeWidth={1.4} />
      <text x={cx} y={152} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        {title}
      </text>

      {/* Top group */}
      <text
        x={cx}
        y={176}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15.5}
        fontWeight={700}
        fontFamily={BIO_FONT}
        fill={topHighlight ? BIO_COLORS.accent : BIO_COLORS.fg}
      >
        {topGroup}
      </text>

      {/* Vertical Fischer spine */}
      <line x1={cx} y1={188} x2={cx} y2={yStart + 3 * dy + 16} stroke={BIO_COLORS.fg} strokeWidth={2} />

      {rows.map((r, idx) => {
        const y = yStart + idx * dy
        return (
          <g key={idx}>
            <line x1={cx - 20} y1={y} x2={cx + 20} y2={y} stroke={BIO_COLORS.fg} strokeWidth={1.8} />
            <text
              x={cx - 25}
              y={y}
              textAnchor="end"
              dominantBaseline="central"
              fontSize={15}
              fontWeight={r.highlightLeft ? 700 : 600}
              fontFamily={BIO_FONT}
              fill={r.highlightLeft ? BIO_COLORS.caution : BIO_COLORS.muted}
            >
              {r.left}
            </text>
            <text
              x={cx + 25}
              y={y}
              textAnchor="start"
              dominantBaseline="central"
              fontSize={15}
              fontWeight={!r.highlightLeft ? 700 : 600}
              fontFamily={BIO_FONT}
              fill={!r.highlightLeft ? BIO_COLORS.fg : BIO_COLORS.muted}
            >
              {r.right}
            </text>
          </g>
        )
      })}

      {/* Bottom group */}
      <text
        x={cx}
        y={yStart + 3 * dy + 30}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={15.5}
        fontWeight={700}
        fontFamily={BIO_FONT}
        fill={bottomHighlight ? BIO_COLORS.success : BIO_COLORS.fg}
      >
        {bottomGroup}
      </text>

      <BioPill
        x={cx - 26}
        y={346}
        w={52}
        h={24}
        text={roman}
        fill={BIO_COLORS.accentSoft}
        stroke={BIO_COLORS.accent}
        color={BIO_COLORS.accent}
        fontSize={15}
      />
    </g>
  )
}

function Step3SaccharicAndFischer() {
  return (
    <g>
      <BioHeader title="Evidence 6: Saccharic Acid & Structures I, II, III" badge="HNO₃" width={W} />

      {/* Top convergent oxidation banner */}
      <rect x={18} y={60} width={564} height={60} rx={10} fill={BIO_COLORS.raised} stroke={BIO_COLORS.border} />
      <text x={88} y={90} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        Glucose (I)
      </text>
      <line x1={142} y1={90} x2={206} y2={90} stroke={BIO_COLORS.success} strokeWidth={2.2} />
      <polygon points="214,90 204,85 204,95" fill={BIO_COLORS.success} />
      <text x={176} y={74} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.success}>
        HNO₃
      </text>

      <rect x={220} y={70} width={160} height={40} rx={8} fill={BIO_COLORS.successSoft} stroke={BIO_COLORS.success} strokeWidth={1.5} />
      <text x={300} y={90} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.success}>
        Saccharic acid (III)
      </text>

      <line x1={458} y1={90} x2={394} y2={90} stroke={BIO_COLORS.success} strokeWidth={2.2} />
      <polygon points="386,90 396,85 396,95" fill={BIO_COLORS.success} />
      <text x={424} y={74} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.success}>
        HNO₃
      </text>
      <text x={522} y={90} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        Gluconic (II)
      </text>

      {/* Fischer I, II, III */}
      <MiniFischerColumn cx={106} title="Glucose" roman="I" topGroup="CHO" bottomGroup="CH₂OH" />
      <MiniFischerColumn cx={300} title="Gluconic acid" roman="II" topGroup="COOH" bottomGroup="CH₂OH" topHighlight />
      <MiniFischerColumn cx={494} title="Saccharic acid" roman="III" topGroup="COOH" bottomGroup="COOH" topHighlight bottomHighlight />

      {/* Bottom stereochemical note */}
      <rect x={18} y={390} width={564} height={46} rx={10} fill={BIO_COLORS.accentSoft} stroke={BIO_COLORS.accent} strokeWidth={1.3} />
      <text x={300} y={413} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
        C-6 -CH₂OH → -COOH · C2-C5: Right, Left, Right, Right
      </text>
    </g>
  )
}

function Step4DLCorrelation() {
  const gRows = [
    { c: '2', left: 'H', right: 'OH' },
    { c: '3', left: 'HO', right: 'H' },
    { c: '4', left: 'H', right: 'OH' },
    { c: '5', left: 'H', right: 'OH' },
  ]
  const gyStart = 138
  const gdy = 38

  return (
    <g>
      <BioHeader title="D vs L Configuration & (+) Optical Rotation" badge="C-5 Rule" width={W} />

      {/* Top left: D-(+)-Glyceraldehyde */}
      <rect x={18} y={62} width={236} height={154} rx={12} fill={BIO_COLORS.surface} stroke={BIO_COLORS.success} strokeWidth={1.8} />
      <text x={136} y={86} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.success}>
        D-(+)-Glyceraldehyde
      </text>
      <text x={136} y={114} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        CHO
      </text>
      <line x1={136} y1={124} x2={136} y2={174} stroke={BIO_COLORS.fg} strokeWidth={2} />
      <line x1={114} y1={148} x2={158} y2={148} stroke={BIO_COLORS.fg} strokeWidth={1.8} />
      {/* Dashed box matching NCERT p. 285 */}
      <rect x={76} y={132} width={120} height={74} rx={6} fill="none" stroke={BIO_COLORS.success} strokeWidth={1.8} strokeDasharray="5 4" />
      <text x={108} y={148} textAnchor="end" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
        H
      </text>
      <text x={164} y={148} textAnchor="start" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.success}>
        OH
      </text>
      <text x={136} y={190} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        CH₂OH
      </text>

      {/* Bottom left: L-(-)-Glyceraldehyde */}
      <rect x={18} y={228} width={236} height={134} rx={12} fill={BIO_COLORS.surface} stroke={BIO_COLORS.border} strokeWidth={1.5} />
      <text x={136} y={252} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.caution}>
        L-(−)-Glyceraldehyde
      </text>
      <text x={136} y={278} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        CHO
      </text>
      <line x1={136} y1={288} x2={136} y2={332} stroke={BIO_COLORS.fg} strokeWidth={2} />
      <line x1={114} y1={310} x2={158} y2={310} stroke={BIO_COLORS.fg} strokeWidth={1.8} />
      <text x={108} y={310} textAnchor="end" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.caution}>
        HO
      </text>
      <text x={164} y={310} textAnchor="start" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
        H
      </text>
      <text x={136} y={348} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        CH₂OH
      </text>

      {/* Correlation dashed arrow */}
      <path d="M 260 174 Q 308 174 308 252 Q 308 268 344 268" fill="none" stroke={BIO_COLORS.success} strokeWidth={2.2} strokeDasharray="5 4" />
      <polygon points="352,268 342,262 342,274" fill={BIO_COLORS.success} />
      <text x={307} y={136} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.success}>
        C-5 match
      </text>

      {/* Right: Full D-(+)-Glucose Fischer */}
      <rect x={360} y={62} width={222} height={300} rx={12} fill={BIO_COLORS.surface} stroke={BIO_COLORS.accent} strokeWidth={1.8} />
      <text x={471} y={86} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.accent}>
        D-(+)-Glucose
      </text>
      <text x={471} y={112} textAnchor="middle" fontSize={15.5} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        CHO
      </text>
      <line x1={471} y1={122} x2={471} y2={gyStart + 3 * gdy + 24} stroke={BIO_COLORS.fg} strokeWidth={2.2} />

      {/* Dashed box around C-5 + CH2OH */}
      <rect x={398} y={gyStart + 3 * gdy - 18} width={146} height={74} rx={8} fill={BIO_COLORS.successSoft} stroke={BIO_COLORS.success} strokeWidth={1.8} strokeDasharray="5 4" />

      {gRows.map((r, i) => {
        const y = gyStart + i * gdy
        const isC5 = r.c === '5'
        return (
          <g key={r.c}>
            <line x1={448} y1={y} x2={494} y2={y} stroke={BIO_COLORS.fg} strokeWidth={1.9} />
            <text x={440} y={y} textAnchor="end" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily={BIO_FONT} fill={BIO_COLORS.muted}>
              {r.left}
            </text>
            <text
              x={502}
              y={y}
              textAnchor="start"
              dominantBaseline="central"
              fontSize={15.5}
              fontWeight={700}
              fontFamily={BIO_FONT}
              fill={isC5 ? BIO_COLORS.success : BIO_COLORS.fg}
            >
              {r.right}
            </text>
            <text x={380} y={y} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={isC5 ? BIO_COLORS.success : BIO_COLORS.locant}>
              {`C${r.c}`}
            </text>
          </g>
        )
      })}
      <text x={471} y={gyStart + 3 * gdy + 38} textAnchor="middle" fontSize={15} fontWeight={700} fontFamily={BIO_FONT} fill={BIO_COLORS.fg}>
        CH₂OH
      </text>

      {/* Bottom separation pills */}
      <BioPill
        x={18}
        y={380}
        w={274}
        h={50}
        text="D / L = C-5 relative configuration"
        fill={BIO_COLORS.successSoft}
        stroke={BIO_COLORS.success}
        color={BIO_COLORS.success}
        fontSize={15}
      />
      <BioPill
        x={308}
        y={380}
        w={274}
        h={50}
        text="(+) / (−) = Optical rotation sign"
        fill={BIO_COLORS.accentSoft}
        stroke={BIO_COLORS.accent}
        color={BIO_COLORS.accent}
        fontSize={15}
      />
    </g>
  )
}

const VIEWS = [
  Step0StraightChain,
  Step1CarbonylTests,
  Step2AldehydeAndFiveOh,
  Step3SaccharicAndFischer,
  Step4DLCorrelation,
] as const

export function GlucoseStructureAndDl({
  step,
}: {
  step: number
  reducedMotion?: boolean
}) {
  const index = clampGlucoseStructureStep(step)
  const View = VIEWS[index]
  return (
    <svg
      className={stageStyles.svg}
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`${GLUCOSE_STRUCTURE_STEP_ALTS[index]}, Step ${index + 1} of ${GLUCOSE_STRUCTURE_STEP_COUNT}`}
      data-step={index}
      style={{ fontFamily: BIO_FONT }}
    >
      <rect x={0} y={0} width={W} height={H} rx={14} fill={BIO_COLORS.surface} />
      <View />
    </svg>
  )
}
