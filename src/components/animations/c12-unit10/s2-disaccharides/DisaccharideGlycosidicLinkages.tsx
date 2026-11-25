'use client'

import React from 'react'
import {
  CARB_COLORS,
  CARB_FONT,
  HaworthFuranose,
  HaworthPyranose,
  PolarimeterDial,
  SvgPill,
  getFuranoseAnchors,
  getPyranoseAnchors,
} from '../s2-shared/CarbohydrateArt'
import {
  DISACCHARIDE_STEP_ALTS,
  DISACCHARIDE_STEP_COUNT,
  DISACCHARIDE_STEP_DATA,
} from './disaccharides-steps'

const W = 600
const H = 480

/** Step 0: Condensation rule (-H2O) and reducing vs non-reducing gatekeeper rule. */
function Step0() {
  return (
    <g>
      <text x={300} y={28} textAnchor="middle" dominantBaseline="central" fontSize={18.5} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
        Glycosidic Linkage: Condensation (−H₂O)
      </text>

      {/* Top condensation schematic */}
      <rect x={18} y={50} width={564} height={212} rx={12} fill={CARB_COLORS.surface} stroke={CARB_COLORS.border} strokeWidth={1.5} />
      <text x={152} y={74} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.muted}>
        Two Monosaccharides
      </text>
      <text x={458} y={74} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.accent}>
        Joined via Oxide Bridge
      </text>

      {/* Left approaching mini rings */}
      <polygon
        points="42,134 86,134 102,162 86,190 42,190 28,162"
        fill={CARB_COLORS.raised}
        stroke={CARB_COLORS.fg}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      <text x={65} y={162} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
        Ring 1
      </text>
      <line x1={102} y1={162} x2={122} y2={162} stroke={CARB_COLORS.fg} strokeWidth={2.2} />

      <polygon
        points="196,134 240,134 256,162 240,190 196,190 182,162"
        fill={CARB_COLORS.raised}
        stroke={CARB_COLORS.fg}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      <text x={219} y={162} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
        Ring 2
      </text>
      <line x1={164} y1={162} x2={182} y2={162} stroke={CARB_COLORS.fg} strokeWidth={2.2} />

      {/* Highlighted leaving -H2O */}
      <rect x={115} y={138} width={56} height={46} rx={10} fill={CARB_COLORS.highlight} stroke={CARB_COLORS.ox} strokeWidth={1.6} strokeDasharray="4 3" />
      <text x={143} y={161} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.ox}>
        OH HO
      </text>
      <text x={143} y={214} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.ox}>
        loses H₂O
      </text>

      {/* Condensation arrow */}
      <line x1={270} y1={162} x2={318} y2={162} stroke={CARB_COLORS.accent} strokeWidth={2.8} strokeLinecap="round" />
      <polygon points="328,162 315,155 315,169" fill={CARB_COLORS.accent} />
      <text x={296} y={138} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.accent}>
        −H₂O
      </text>

      {/* Joined disaccharide schematic */}
      <polygon
        points="350,134 394,134 410,162 394,190 350,190 336,162"
        fill={CARB_COLORS.raised}
        stroke={CARB_COLORS.fg}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      <text x={373} y={162} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
        Ring 1
      </text>
      <line x1={410} y1={162} x2={440} y2={162} stroke={CARB_COLORS.atomO} strokeWidth={2.8} />
      <circle cx={456} cy={162} r={16} fill={CARB_COLORS.accentSoft} stroke={CARB_COLORS.atomO} strokeWidth={2} />
      <text x={456} y={162} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.atomO}>
        O
      </text>
      <line x1={472} y1={162} x2={502} y2={162} stroke={CARB_COLORS.atomO} strokeWidth={2.8} />
      <polygon
        points="516,134 560,134 574,162 560,190 516,190 502,162"
        fill={CARB_COLORS.raised}
        stroke={CARB_COLORS.fg}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      <text x={538} y={162} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
        Ring 2
      </text>
      <text x={456} y={214} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.atomO}>
        Glycosidic linkage (−O−)
      </text>

      {/* Bottom reducing vs non-reducing gatekeeper cards */}
      <rect x={18} y={278} width={274} height={132} rx={12} fill={CARB_COLORS.surface} stroke={CARB_COLORS.ox} strokeWidth={1.7} />
      <text x={155} y={306} textAnchor="middle" dominantBaseline="central" fontSize={16.5} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.ox}>
        Non-Reducing Sugar
      </text>
      <text x={155} y={338} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={600} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
        0 free anomeric carbons
      </text>
      <text x={155} y={368} textAnchor="middle" dominantBaseline="central" fontSize={15} fontFamily={CARB_FONT} fill={CARB_COLORS.muted}>
        Both rings locked (e.g. Sucrose)
      </text>

      <rect x={308} y={278} width={274} height={132} rx={12} fill={CARB_COLORS.surface} stroke={CARB_COLORS.success} strokeWidth={1.7} />
      <text x={445} y={306} textAnchor="middle" dominantBaseline="central" fontSize={16.5} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.success}>
        Reducing Sugar
      </text>
      <text x={445} y={338} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={600} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
        ≥ 1 free anomeric carbon
      </text>
      <text x={445} y={368} textAnchor="middle" dominantBaseline="central" fontSize={15} fontFamily={CARB_FONT} fill={CARB_COLORS.muted}>
        Opens to −CHO (Maltose, Lactose)
      </text>

      <SvgPill x={18} y={426} w={274} text="C₁₂H₂₂O₁₁ + H₂O → 2 C₆H₁₂O₆" />
      <SvgPill x={308} y={426} w={274} text="Tollens' & Fehling's test rule" fill={CARB_COLORS.accentSoft} stroke={CARB_COLORS.accent} color={CARB_COLORS.accent} />
    </g>
  )
}

/** Step 1: Sucrose (non-reducing) + invert sugar hydrolysis sign flip. */
function Step1({ reducedMotion }: { reducedMotion: boolean }) {
  const glc = getPyranoseAnchors(162, 146, 0.84)
  const fru = getFuranoseAnchors(416, 146, 0.84)
  const bridgeY = 194
  const midX = (glc.c1.x + fru.left.x) / 2

  return (
    <g>
      <text x={300} y={26} textAnchor="middle" dominantBaseline="central" fontSize={18.5} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
        Sucrose: C-1(α-Glucose) to C-2(β-Fructose)
      </text>

      {/* Main molecular container */}
      <rect x={18} y={48} width={564} height={224} rx={12} fill={CARB_COLORS.surface} stroke={CARB_COLORS.border} strokeWidth={1.5} />

      <HaworthPyranose cx={162} cy={146} scale={0.84} variant="alpha-glucose" detail="disaccharide" c1Connected />
      <HaworthFuranose cx={416} cy={146} scale={0.84} variant="sucrose-inverted" c2Connected />

      {/* C1-O-C2 glycosidic bridge */}
      <rect x={midX - 50} y={176} width={100} height={36} rx={10} fill={CARB_COLORS.accentSoft} stroke={CARB_COLORS.accent} strokeWidth={1.4} strokeDasharray="4 3" />
      <path
        d={`M ${glc.c1.x} ${glc.c1.y} L ${glc.c1.x} ${bridgeY} L ${midX - 16} ${bridgeY}`}
        fill="none"
        stroke={CARB_COLORS.atomO}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <path
        d={`M ${midX + 16} ${bridgeY} L ${fru.left.x} ${bridgeY} L ${fru.left.x} ${fru.left.y}`}
        fill="none"
        stroke={CARB_COLORS.atomO}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <circle cx={midX} cy={bridgeY} r={13} fill={CARB_COLORS.surface} stroke={CARB_COLORS.atomO} strokeWidth={1.8} />
      <text x={midX} y={bridgeY} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.atomO}>
        O
      </text>

      <text x={midX} y={148} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.ox}>
        Both locked
      </text>
      <text x={162} y={248} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
        α-D-Glucose (C-1)
      </text>
      <text x={416} y={248} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
        β-D-Fructose (inverted, C-2)
      </text>

      {/* Bottom invert-sugar explanation + polarimeter */}
      <rect x={18} y={284} width={332} height={126} rx={12} fill={CARB_COLORS.surface} stroke={CARB_COLORS.border} strokeWidth={1.5} />
      <text x={184} y={308} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.rev}>
        Hydrolysis → Invert Sugar
      </text>
      <text x={184} y={336} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={600} fontFamily={CARB_FONT} fill={CARB_COLORS.accent}>
        D-(+)-Glucose: +{DISACCHARIDE_STEP_DATA.sucrose.glucoseSpecificRotationDeg}°
      </text>
      <text x={184} y={362} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={600} fontFamily={CARB_FONT} fill={CARB_COLORS.rev}>
        D-(−)-Fructose: {DISACCHARIDE_STEP_DATA.sucrose.fructoseSpecificRotationDeg}°
      </text>
      <text x={184} y={390} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
        |−92.4°| &gt; |+52.5°| ⇒ (+) flips to (−)
      </text>

      <rect x={364} y={284} width={218} height={126} rx={12} fill={CARB_COLORS.surface} stroke={CARB_COLORS.rev} strokeWidth={1.6} />
      <PolarimeterDial
        cx={473}
        cy={358}
        r={42}
        needleDeg={-20}
        readout="Mixture: (−)"
        subLabel="Invert sugar"
        reducedMotion={reducedMotion}
        fontSize={15}
      />

      <SvgPill x={18} y={426} w={274} text="Free anomeric carbons: 0" fill={CARB_COLORS.cautionSoft} stroke={CARB_COLORS.ox} color={CARB_COLORS.ox} />
      <SvgPill x={308} y={426} w={274} text="Non-reducing sugar" fill={CARB_COLORS.cautionSoft} stroke={CARB_COLORS.ox} color={CARB_COLORS.ox} />
    </g>
  )
}

/** Step 2: Maltose (alpha-1,4 reducing disaccharide). */
function Step2() {
  const r1 = getPyranoseAnchors(158, 174, 0.84)
  const r2 = getPyranoseAnchors(402, 174, 0.84)
  const bridgeY = 216
  const midX = (r1.c1.x + r2.c4.x) / 2

  return (
    <g>
      <text x={300} y={26} textAnchor="middle" dominantBaseline="central" fontSize={18.5} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
        Maltose: C-1(α-Glucose I) to C-4(α-Glucose II)
      </text>

      <rect x={18} y={50} width={564} height={292} rx={12} fill={CARB_COLORS.surface} stroke={CARB_COLORS.border} strokeWidth={1.5} />

      <HaworthPyranose cx={158} cy={174} scale={0.84} variant="alpha-glucose" detail="disaccharide" c1Connected />
      <HaworthPyranose cx={402} cy={174} scale={0.84} variant="alpha-glucose" detail="disaccharide" c4Connected c1FreeHighlight />

      {/* alpha-1,4 oxide bridge */}
      <path
        d={`M ${r1.c1.x} ${r1.c1.y} L ${r1.c1.x} ${bridgeY} L ${midX - 16} ${bridgeY}`}
        fill="none"
        stroke={CARB_COLORS.atomO}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <path
        d={`M ${midX + 16} ${bridgeY} L ${r2.c4.x} ${bridgeY} L ${r2.c4.x} ${r2.c4.y}`}
        fill="none"
        stroke={CARB_COLORS.atomO}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <circle cx={midX} cy={bridgeY} r={13} fill={CARB_COLORS.surface} stroke={CARB_COLORS.atomO} strokeWidth={1.8} />
      <text x={midX} y={bridgeY} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.atomO}>
        O
      </text>
      <text x={midX} y={248} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.accent}>
        α-1,4 link
      </text>

      {/* Free C-1 callout on Ring II */}
      <text x={520} y={142} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.success}>
        Free C-1
      </text>
      <text x={520} y={168} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily={CARB_FONT} fill={CARB_COLORS.success}>
        opens to
      </text>
      <text x={520} y={194} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.success}>
        −CHO
      </text>

      <text x={158} y={304} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
        α-D-Glucose (I)
      </text>
      <text x={402} y={304} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
        α-D-Glucose (II)
      </text>

      <rect x={18} y={356} width={564} height={52} rx={10} fill={CARB_COLORS.raised} stroke={CARB_COLORS.border} strokeWidth={1.2} />
      <text x={300} y={382} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={600} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
        Hydrolysis: Maltose + H₂O → 2 molecules of α-D-glucose
      </text>

      <SvgPill x={18} y={424} w={274} text="Free anomeric C: 1 (Ring II)" fill={CARB_COLORS.successSoft} stroke={CARB_COLORS.success} color={CARB_COLORS.success} />
      <SvgPill x={308} y={424} w={274} text="Reducing sugar" fill={CARB_COLORS.successSoft} stroke={CARB_COLORS.success} color={CARB_COLORS.success} />
    </g>
  )
}

/** Step 3: Lactose (milk sugar, beta-1,4 reducing disaccharide). */
function Step3() {
  const gal = getPyranoseAnchors(158, 178, 0.82)
  const glc = getPyranoseAnchors(402, 178, 0.82)
  const midX = (gal.c1.x + glc.c4.x) / 2
  const midY = 178

  return (
    <g>
      <text x={300} y={26} textAnchor="middle" dominantBaseline="central" fontSize={18.5} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
        Lactose (Milk Sugar): C-1(β-Galactose) to C-4(β-Glucose)
      </text>

      <rect x={18} y={50} width={564} height={292} rx={12} fill={CARB_COLORS.surface} stroke={CARB_COLORS.border} strokeWidth={1.5} />

      <HaworthPyranose cx={158} cy={178} scale={0.82} variant="beta-galactose" detail="disaccharide" c1Connected c4EpimerHighlight />
      <HaworthPyranose cx={402} cy={178} scale={0.82} variant="beta-glucose" detail="disaccharide" c4Connected c1FreeHighlight />

      {/* Epimer spotlight label */}
      <text x={78} y={84} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.ox}>
        C-4 HO up
      </text>

      {/* Stepped beta-1,4 oxygen bridge matching NCERT p-08.png */}
      <path
        d={`M ${gal.c1.x} ${gal.c1.y} L ${gal.c1.x} ${gal.c1.y - 28} L ${midX - 15} ${midY - 8}`}
        fill="none"
        stroke={CARB_COLORS.atomO}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <path
        d={`M ${midX + 15} ${midY + 8} L ${glc.c4.x} ${glc.c4.y + 28} L ${glc.c4.x} ${glc.c4.y}`}
        fill="none"
        stroke={CARB_COLORS.atomO}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <circle cx={midX} cy={midY} r={13} fill={CARB_COLORS.surface} stroke={CARB_COLORS.atomO} strokeWidth={1.8} />
      <text x={midX} y={midY} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.atomO}>
        O
      </text>
      <text x={midX} y={248} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.accent}>
        β-1,4 link
      </text>

      {/* Free C-1 callout on beta-D-glucose */}
      <text x={520} y={142} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.success}>
        Free C-1
      </text>
      <text x={520} y={168} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily={CARB_FONT} fill={CARB_COLORS.success}>
        opens to
      </text>
      <text x={520} y={194} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.success}>
        −CHO
      </text>

      <text x={158} y={306} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
        β-D-Galactose
      </text>
      <text x={402} y={306} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
        β-D-Glucose
      </text>

      <rect x={18} y={356} width={564} height={52} rx={10} fill={CARB_COLORS.raised} stroke={CARB_COLORS.border} strokeWidth={1.2} />
      <text x={300} y={382} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={600} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
        Hydrolysis: Lactose + H₂O → β-D-galactose + β-D-glucose
      </text>

      <SvgPill x={18} y={424} w={274} text="Free anomeric C: 1 (Glucose)" fill={CARB_COLORS.successSoft} stroke={CARB_COLORS.success} color={CARB_COLORS.success} />
      <SvgPill x={308} y={424} w={274} text="Reducing sugar" fill={CARB_COLORS.successSoft} stroke={CARB_COLORS.success} color={CARB_COLORS.success} />
    </g>
  )
}

export function DisaccharideGlycosidicLinkages({
  step,
  reducedMotion,
}: {
  step: number
  reducedMotion: boolean
}) {
  const index = Math.min(DISACCHARIDE_STEP_COUNT - 1, Math.max(0, Math.round(step)))

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`${DISACCHARIDE_STEP_ALTS[index]}, Step ${index + 1} of ${DISACCHARIDE_STEP_COUNT}`}
      data-step={index}
      style={{ display: 'block', width: '100%', height: 'auto', maxHeight: '100%' }}
    >
      {index === 0 && <Step0 />}
      {index === 1 && <Step1 reducedMotion={reducedMotion} />}
      {index === 2 && <Step2 />}
      {index === 3 && <Step3 />}
    </svg>
  )
}
