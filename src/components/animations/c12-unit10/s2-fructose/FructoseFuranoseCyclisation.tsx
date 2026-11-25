'use client'

import React from 'react'
import {
  CARB_COLORS,
  CARB_FONT,
  FructoseFischerChain,
  HaworthFuranose,
  ParentHeterocycle,
  PolarimeterDial,
  SvgPill,
} from '../s2-shared/CarbohydrateArt'
import { FRUCTOSE_STEP_ALTS, FRUCTOSE_STEP_COUNT, FRUCTOSE_STEP_DATA } from './fructose-steps'

const W = 600
const H = 480

function Step0({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <g>
      <text x={300} y={28} textAnchor="middle" dominantBaseline="central" fontSize={18.5} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
        Open-Chain D-(−)-Fructose: A Ketohexose
      </text>

      {/* Left card: Fischer projection */}
      <rect x={18} y={52} width={322} height={356} rx={12} fill={CARB_COLORS.surface} stroke={CARB_COLORS.border} strokeWidth={1.5} />
      <text x={179} y={76} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.accent}>
        Open-Chain Fischer
      </text>

      <FructoseFischerChain cx={154} topY={114} mode="open" showCarbonNumbers />

      <text x={282} y={162} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.accent}>
        Ketone
      </text>
      <text x={282} y={306} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.success}>
        D-marker
      </text>

      {/* Right card: Polarimeter & notation */}
      <rect x={356} y={52} width={226} height={356} rx={12} fill={CARB_COLORS.surface} stroke={CARB_COLORS.border} strokeWidth={1.5} />
      <text x={469} y={76} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.rev}>
        Optical Rotation
      </text>

      <PolarimeterDial
        cx={469}
        cy={192}
        r={54}
        needleDeg={-36}
        readout={`${FRUCTOSE_STEP_DATA.specificRotationDeg}°`}
        subLabel="Laevorotatory (−)"
        reducedMotion={reducedMotion}
      />

      <rect x={372} y={266} width={194} height={124} rx={10} fill={CARB_COLORS.raised} stroke={CARB_COLORS.border} strokeWidth={1.2} />
      <text x={469} y={292} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.success}>
        D: C-5 −OH on right
      </text>
      <text x={469} y={324} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={600} fontFamily={CARB_FONT} fill={CARB_COLORS.rev}>
        (−): rotates light left
      </text>
      <text x={469} y={360} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
        Formula: {FRUCTOSE_STEP_DATA.formula}
      </text>

      {/* Bottom strip */}
      <SvgPill x={18} y={424} w={172} text="Class: Ketohexose" fill={CARB_COLORS.accentSoft} stroke={CARB_COLORS.accent} color={CARB_COLORS.accent} />
      <SvgPill x={204} y={424} w={196} text="Carbonyl at C-2" />
      <SvgPill x={414} y={424} w={168} text="D-(−)-Fructose" fill={CARB_COLORS.successSoft} stroke={CARB_COLORS.success} color={CARB_COLORS.success} />
    </g>
  )
}

function Step1() {
  return (
    <g>
      <text x={300} y={28} textAnchor="middle" dominantBaseline="central" fontSize={18.5} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
        Hemiketal Cyclisation: C-5 −OH onto C-2 Carbonyl
      </text>

      {/* Left panel: C5 OH -> C2 attack */}
      <rect x={18} y={52} width={352} height={356} rx={12} fill={CARB_COLORS.surface} stroke={CARB_COLORS.accent} strokeWidth={1.6} />
      <text x={194} y={76} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.eArrow}>
        Intramolecular Addition
      </text>

      <FructoseFischerChain cx={158} topY={110} mode="open" showAttackArrow showCarbonNumbers />

      <text x={194} y={390} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={600} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
        Ring locks C-2, C-3, C-4, C-5 and O
      </text>

      {/* Right panel: Furan vs Pyran */}
      <rect x={384} y={52} width={198} height={356} rx={12} fill={CARB_COLORS.surface} stroke={CARB_COLORS.border} strokeWidth={1.5} />
      <text x={483} y={76} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
        Parent Rings
      </text>

      <ParentHeterocycle kind="furan" cx={483} cy={142} r={30} active />
      <line x1={408} y1={232} x2={558} y2={232} stroke={CARB_COLORS.border} strokeWidth={1.4} strokeDasharray="4 4" />
      <ParentHeterocycle kind="pyran" cx={483} cy={292} r={30} active={false} />

      <SvgPill x={18} y={424} w={274} text="Fructose: 5-ring Furanose" fill={CARB_COLORS.accentSoft} stroke={CARB_COLORS.accent} color={CARB_COLORS.accent} />
      <SvgPill x={308} y={424} w={274} text="Glucose: 6-ring Pyranose" />
    </g>
  )
}

function Step2() {
  return (
    <g>
      <text x={300} y={28} textAnchor="middle" dominantBaseline="central" fontSize={18.5} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
        {FRUCTOSE_STEP_DATA.alpha.name}
      </text>

      {/* Left panel: Cyclic Fischer */}
      <rect x={18} y={52} width={264} height={356} rx={12} fill={CARB_COLORS.surface} stroke={CARB_COLORS.border} strokeWidth={1.5} />
      <text x={150} y={76} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.accent}>
        Cyclic Fischer
      </text>

      <FructoseFischerChain cx={144} topY={108} mode="alpha-cyclic" showCarbonNumbers />

      <text x={150} y={388} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.accent}>
        C-2 −OH on RIGHT
      </text>

      {/* Right panel: Haworth Furanose */}
      <rect x={296} y={52} width={286} height={356} rx={12} fill={CARB_COLORS.surface} stroke={CARB_COLORS.accent} strokeWidth={1.7} />
      <text x={439} y={76} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.accent}>
        Haworth Furanose
      </text>

      <HaworthFuranose cx={435} cy={230} scale={1.2} variant="alpha-fructose" highlightC2 />

      <text x={439} y={356} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
        C-1 CH₂OH points UP
      </text>
      <text x={439} y={384} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.accent}>
        C-2 −OH points DOWN
      </text>

      <SvgPill x={18} y={424} w={274} text="Anomer: α (C-2 OH down)" fill={CARB_COLORS.accentSoft} stroke={CARB_COLORS.accent} color={CARB_COLORS.accent} />
      <SvgPill x={308} y={424} w={274} text="Anomeric centre: C-2" />
    </g>
  )
}

function Step3() {
  return (
    <g>
      <text x={300} y={28} textAnchor="middle" dominantBaseline="central" fontSize={18.5} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
        {FRUCTOSE_STEP_DATA.beta.name}
      </text>

      {/* Left panel: Cyclic Fischer */}
      <rect x={18} y={52} width={264} height={356} rx={12} fill={CARB_COLORS.surface} stroke={CARB_COLORS.border} strokeWidth={1.5} />
      <text x={150} y={76} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.success}>
        Cyclic Fischer (C-2 Flip)
      </text>

      <FructoseFischerChain cx={144} topY={108} mode="beta-cyclic" showCarbonNumbers />

      <text x={150} y={388} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.success}>
        C-2 −OH on LEFT
      </text>

      {/* Right panel: Haworth Furanose */}
      <rect x={296} y={52} width={286} height={356} rx={12} fill={CARB_COLORS.surface} stroke={CARB_COLORS.success} strokeWidth={1.7} />
      <text x={439} y={76} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.success}>
        Haworth Furanose
      </text>

      <HaworthFuranose cx={435} cy={224} scale={1.2} variant="beta-fructose" highlightC2 />

      <text x={439} y={352} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.success}>
        C-2 −OH UP · C-1 CH₂OH DOWN
      </text>
      <text x={439} y={382} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={600} fontFamily={CARB_FONT} fill={CARB_COLORS.muted}>
        Links to α-glucose C-1 in sucrose
      </text>

      <SvgPill x={18} y={424} w={274} text="Anomer: β (C-2 OH up)" fill={CARB_COLORS.successSoft} stroke={CARB_COLORS.success} color={CARB_COLORS.success} />
      <SvgPill x={308} y={424} w={274} text="Free C-2: Reducing sugar" />
    </g>
  )
}

export function FructoseFuranoseCyclisation({
  step,
  reducedMotion,
}: {
  step: number
  reducedMotion: boolean
}) {
  const index = Math.min(FRUCTOSE_STEP_COUNT - 1, Math.max(0, Math.round(step)))

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`${FRUCTOSE_STEP_ALTS[index]}, Step ${index + 1} of ${FRUCTOSE_STEP_COUNT}`}
      data-step={index}
      style={{ display: 'block', width: '100%', height: 'auto', maxHeight: '100%' }}
    >
      {index === 0 && <Step0 reducedMotion={reducedMotion} />}
      {index === 1 && <Step1 />}
      {index === 2 && <Step2 />}
      {index === 3 && <Step3 />}
    </svg>
  )
}
