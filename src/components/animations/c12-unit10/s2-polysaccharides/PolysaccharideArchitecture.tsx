'use client'

import React from 'react'
import { CARB_COLORS, CARB_FONT, SvgPill } from '../s2-shared/CarbohydrateArt'
import {
  PolysaccharideHaworthView,
  PolysaccharideMacroVisual,
  type PolysaccharideVisualKind,
} from '../s2-shared/PolysaccharideArt'
import {
  POLYSACCHARIDE_STEP_ALTS,
  POLYSACCHARIDE_STEP_COUNT,
  POLYSACCHARIDE_STEP_DATA,
} from './polysaccharides-steps'

const W = 600
const H = 480

interface StepMeta {
  kind: PolysaccharideVisualKind
  title: string
  zoomTitle: string
  macroTitle: string
  factLines: readonly [string, string, string]
  pillLeft: string
  pillRight: string
  accent: string
  accentSoft: string
}

const STEP_META: readonly StepMeta[] = [
  {
    kind: 'amylose',
    title: 'Amylose: Unbranched Soluble Starch (15–20%)',
    zoomTitle: 'Haworth Repeat: α-D-(+)-Glucose (C1–C4)',
    macroTitle: 'Macro Architecture',
    factLines: [
      `${POLYSACCHARIDE_STEP_DATA.amylose.starchPercentRange[0]}–${POLYSACCHARIDE_STEP_DATA.amylose.starchPercentRange[1]}% of starch`,
      'Water-soluble coil',
      '200–1000 glucose units',
    ],
    pillLeft: 'Linkage: C1–C4 α-glycosidic',
    pillRight: 'Role: Plant starch (soluble)',
    accent: CARB_COLORS.accent,
    accentSoft: CARB_COLORS.accentSoft,
  },
  {
    kind: 'amylopectin',
    title: 'Amylopectin: Branched Starch (80–85%)',
    zoomTitle: 'Haworth Repeat: α-1,4 Chains + α-1,6 Branch',
    macroTitle: 'Macro Architecture',
    factLines: [
      `${POLYSACCHARIDE_STEP_DATA.amylopectin.starchPercentRange[0]}–${POLYSACCHARIDE_STEP_DATA.amylopectin.starchPercentRange[1]}% of starch`,
      'Water-insoluble polymer',
      'Branches at C-6 (CH₂)',
    ],
    pillLeft: 'C1–C4 chains + C1–C6 branches',
    pillRight: 'Role: Plant starch (insoluble)',
    accent: CARB_COLORS.ox,
    accentSoft: CARB_COLORS.cautionSoft,
  },
  {
    kind: 'glycogen',
    title: 'Glycogen ("Animal Starch"): Dense Branching',
    zoomTitle: 'Frequent α-1,4 + α-1,6 Branch Network',
    macroTitle: 'Rapid Energy Reserve',
    factLines: [
      'Liver, muscles, brain',
      'Also in yeast & fungi',
      'Many enzyme release tips',
    ],
    pillLeft: 'More branched than amylopectin',
    pillRight: 'Enzymes cleave ends rapidly',
    accent: CARB_COLORS.rev,
    accentSoft: CARB_COLORS.accentSoft,
  },
  {
    kind: 'cellulose',
    title: 'Cellulose: Straight β-1,4 Structural Fibres',
    zoomTitle: 'Haworth Repeat: Stepped β-D-Glucose (C1–C4)',
    macroTitle: 'Cell-Wall Fibre Bundle',
    factLines: [
      'Exclusively in plants',
      'Most abundant plant organic',
      'Wood & cotton fibre walls',
    ],
    pillLeft: 'Linkage: C1–C4 β-glycosidic',
    pillRight: 'Unbranched rigid ribbons',
    accent: CARB_COLORS.polymer,
    accentSoft: CARB_COLORS.successSoft,
  },
] as const

export function PolysaccharideArchitecture({ step }: { step: number; reducedMotion: boolean }) {
  const index = Math.min(POLYSACCHARIDE_STEP_COUNT - 1, Math.max(0, Math.round(step)))
  const meta = STEP_META[index]

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`${POLYSACCHARIDE_STEP_ALTS[index]}, Step ${index + 1} of ${POLYSACCHARIDE_STEP_COUNT}`}
      data-step={index}
      style={{ display: 'block', width: '100%', height: 'auto', maxHeight: '100%' }}
    >
      <text x={300} y={22} textAnchor="middle" dominantBaseline="central" fontSize={18.5} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
        {meta.title}
      </text>

      {/* Top Haworth zoom card */}
      <rect x={18} y={40} width={564} height={238} rx={12} fill={CARB_COLORS.surface} stroke={meta.accent} strokeWidth={1.6} />
      <text x={300} y={56} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={CARB_FONT} fill={meta.accent}>
        {meta.zoomTitle}
      </text>
      <PolysaccharideHaworthView kind={meta.kind} offsetY={14} />

      {/* Bottom split: Macro diagram (left) + NCERT fact card (right) */}
      <rect x={18} y={288} width={314} height={128} rx={12} fill={CARB_COLORS.surface} stroke={CARB_COLORS.border} strokeWidth={1.5} />
      <text x={175} y={306} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.muted}>
        {meta.macroTitle}
      </text>
      <PolysaccharideMacroVisual kind={meta.kind} x={22} y={312} w={306} h={98} />

      <rect x={346} y={288} width={236} height={128} rx={12} fill={CARB_COLORS.surface} stroke={meta.accent} strokeWidth={1.5} />
      <text x={464} y={316} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fontFamily={CARB_FONT} fill={meta.accent}>
        {meta.factLines[0]}
      </text>
      <text x={464} y={350} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={600} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
        {meta.factLines[1]}
      </text>
      <text x={464} y={384} textAnchor="middle" dominantBaseline="central" fontSize={15} fontFamily={CARB_FONT} fill={CARB_COLORS.muted}>
        {meta.factLines[2]}
      </text>

      {/* Bottom strip */}
      <SvgPill x={18} y={428} w={274} text={meta.pillLeft} fill={meta.accentSoft} stroke={meta.accent} color={meta.accent} />
      <SvgPill x={308} y={428} w={274} text={meta.pillRight} />
    </svg>
  )
}
