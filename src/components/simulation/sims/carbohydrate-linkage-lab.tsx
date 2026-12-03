'use client'

import React, { useState } from 'react'
import { Segmented, Slider, Toggle } from '@/components/controls'
import { SimulationControls } from '@/components/simulation/Simulation'
import type { SimulationProps } from '@/components/simulation/registry'
import {
  CARB_COLORS,
  CARB_FONT,
  FructoseFischerChain,
  HaworthFuranose,
  HaworthPyranose,
  ParentHeterocycle,
  PolarimeterDial,
  SvgPill,
  getFuranoseAnchors,
  getPyranoseAnchors,
} from '@/components/animations/c12-unit10/s2-shared/CarbohydrateArt'
import {
  PolysaccharideHaworthView,
  PolysaccharideMacroVisual,
  type PolysaccharideVisualKind,
} from '@/components/animations/c12-unit10/s2-shared/PolysaccharideArt'
import {
  FRUCTOSE_SPECIFIC_ROTATION_DEG,
  GLUCOSE_SPECIFIC_ROTATION_DEG,
  POLYSACCHARIDE_PRESET_CONFIG,
  analyzeDisaccharide,
  analyzeFructose,
  analyzePolysaccharide,
  type AnomerKind,
  type BranchingFrequency,
  type DisaccharideAnalysis,
  type DisaccharideId,
  type FructoseAnalysis,
  type FructoseViewMode,
  type LabMode,
  type PolysaccharideAnalysis,
  type PolysaccharidePresetId,
} from '@/lib/chem/c12-u10-s2-carbs'
import styles from './carbohydrate-linkage-lab.module.css'

const W = 640
const H = 450

function FructoseStage({
  analysis,
  reducedMotion,
}: {
  analysis: FructoseAnalysis
  reducedMotion: boolean
}) {
  const isOpen = analysis.view === 'open-chain'
  const isCyclicFischer = analysis.view === 'cyclic-fischer'
  const isAlpha = analysis.anomer === 'alpha'

  return (
    <g>
      <text x={320} y={24} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
        {analysis.title} ({analysis.formula})
      </text>

      {/* Left primary structure card */}
      <rect x={16} y={44} width={322} height={344} rx={12} fill={CARB_COLORS.surface} stroke={CARB_COLORS.border} strokeWidth={1.5} />
      <text x={177} y={66} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.accent}>
        {isOpen ? 'Open-Chain Fischer' : isCyclicFischer ? 'Cyclic Fischer Hemiketal' : 'Haworth Furanose Ring'}
      </text>

      {isOpen && (
        <g>
          <FructoseFischerChain cx={152} topY={98} mode="open" showAttackArrow showCarbonNumbers fontSize={16} />
          <text x={280} y={146} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.accent}>
            C-2 C=O
          </text>
          <text x={280} y={290} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.success}>
            D-series
          </text>
        </g>
      )}

      {isCyclicFischer && (
        <g>
          <FructoseFischerChain
            cx={146}
            topY={96}
            mode={isAlpha ? 'alpha-cyclic' : 'beta-cyclic'}
            showCarbonNumbers
            fontSize={16}
          />
          <text x={177} y={366} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={isAlpha ? CARB_COLORS.accent : CARB_COLORS.success}>
            C-2 −OH on {isAlpha ? 'RIGHT' : 'LEFT'}
          </text>
        </g>
      )}

      {!isOpen && !isCyclicFischer && (
        <g>
          <HaworthFuranose
            cx={177}
            cy={214}
            scale={1.2}
            variant={isAlpha ? 'alpha-fructose' : 'beta-fructose'}
            highlightC2
            fontSize={16}
          />
          <text x={177} y={338} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={isAlpha ? CARB_COLORS.accent : CARB_COLORS.success}>
            C-2 −OH {isAlpha ? 'DOWN' : 'UP'} · C-1 CH₂OH {isAlpha ? 'UP' : 'DOWN'}
          </text>
          <text x={177} y={366} textAnchor="middle" dominantBaseline="central" fontSize={16} fontFamily={CARB_FONT} fill={CARB_COLORS.muted}>
            4 C + 1 O (5-membered furanose)
          </text>
        </g>
      )}

      {/* Right comparison / optical card */}
      <rect x={352} y={44} width={272} height={344} rx={12} fill={CARB_COLORS.surface} stroke={analysis.compareGlucopyranose ? CARB_COLORS.accent : CARB_COLORS.border} strokeWidth={1.5} />

      {analysis.compareGlucopyranose ? (
        <g>
          <text x={488} y={64} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.accent}>
            5-Ring vs 6-Ring Comparison
          </text>
          <ParentHeterocycle kind="furan" cx={420} cy={118} r={24} active fontSize={16} />
          <ParentHeterocycle kind="pyran" cx={556} cy={118} r={24} active={false} fontSize={16} />

          <line x1={368} y1={202} x2={608} y2={202} stroke={CARB_COLORS.border} strokeWidth={1.3} strokeDasharray="4 4" />
          <text x={488} y={222} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
            α-D-(+)-Glucopyranose
          </text>
          <HaworthPyranose cx={488} cy={296} scale={0.7} variant="alpha-glucose" detail="disaccharide" fontSize={16} />
          <text x={488} y={368} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={600} fontFamily={CARB_FONT} fill={CARB_COLORS.accent}>
            Glucose: +{GLUCOSE_SPECIFIC_ROTATION_DEG}° · Pyranose
          </text>
        </g>
      ) : (
        <g>
          <text x={488} y={66} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.rev}>
            Polarimeter & Parent Ring
          </text>
          <PolarimeterDial
            cx={488}
            cy={166}
            r={48}
            needleDeg={-36}
            readout={`${FRUCTOSE_SPECIFIC_ROTATION_DEG}°`}
            subLabel="Laevorotatory (−)"
            reducedMotion={reducedMotion}
            fontSize={16}
          />
          <line x1={372} y1={226} x2={604} y2={226} stroke={CARB_COLORS.border} strokeWidth={1.3} strokeDasharray="4 4" />
          <ParentHeterocycle kind="furan" cx={488} cy={290} r={30} active fontSize={16} />
        </g>
      )}

      <SvgPill x={16} y={402} w={196} text="Ketohexose (C-2 C=O)" fill={CARB_COLORS.accentSoft} stroke={CARB_COLORS.accent} color={CARB_COLORS.accent} fontSize={16} />
      <SvgPill x={224} y={402} w={200} text={`[α] = ${FRUCTOSE_SPECIFIC_ROTATION_DEG}°`} fill={CARB_COLORS.surface} stroke={CARB_COLORS.rev} color={CARB_COLORS.rev} fontSize={16} />
      <SvgPill x={436} y={402} w={188} text="Reducing sugar" fill={CARB_COLORS.successSoft} stroke={CARB_COLORS.success} color={CARB_COLORS.success} fontSize={16} />
    </g>
  )
}

function TestTubeDiagnostic({
  x,
  y,
  w,
  h,
  isReducing,
  active,
}: {
  x: number
  y: number
  w: number
  h: number
  isReducing: boolean
  active: boolean
}) {
  const cx1 = x + w * 0.28
  const cx2 = x + w * 0.72
  const tubeTop = y + 36
  const tubeH = 68

  return (
    <g>
      <text x={x + w / 2} y={y + 18} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
        {active ? "Tollens' & Fehling's Result" : 'Diagnostic Test (Standby)'}
      </text>

      {/* Tube 1: Tollens' */}
      <rect
        x={cx1 - 15}
        y={tubeTop}
        width={30}
        height={tubeH}
        rx={14}
        fill={active && isReducing ? 'var(--metal-ag)' : CARB_COLORS.glassFill}
        fillOpacity={active && isReducing ? 0.88 : 0.4}
        stroke={active && isReducing ? CARB_COLORS.success : CARB_COLORS.glass}
        strokeWidth={2.2}
      />
      <rect x={cx1 - 12} y={tubeTop + 26} width={24} height={38} rx={10} fill="var(--sol-clear)" />
      {active && isReducing && (
        <line x1={cx1 - 8} y1={tubeTop + 10} x2={cx1 - 8} y2={tubeTop + 54} stroke="var(--glass-sheen)" strokeWidth={3} strokeLinecap="round" />
      )}
      <text x={cx1} y={tubeTop + tubeH + 18} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={active && isReducing ? CARB_COLORS.success : CARB_COLORS.muted}>
        {active ? (isReducing ? 'Ag mirror' : 'No mirror') : "Tollens'"}
      </text>

      {/* Tube 2: Fehling's */}
      <rect
        x={cx2 - 15}
        y={tubeTop}
        width={30}
        height={tubeH}
        rx={14}
        fill={CARB_COLORS.glassFill}
        stroke={active && isReducing ? CARB_COLORS.ox : CARB_COLORS.glass}
        strokeWidth={2.2}
      />
      <rect
        x={cx2 - 12}
        y={tubeTop + 26}
        width={24}
        height={38}
        rx={10}
        fill="var(--sol-cu)"
        fillOpacity={active && isReducing ? 0.35 : 0.72}
      />
      {active && isReducing && (
        <rect x={cx2 - 11} y={tubeTop + 48} width={22} height={16} rx={7} fill="var(--bromine)" />
      )}
      <text x={cx2} y={tubeTop + tubeH + 18} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={active && isReducing ? CARB_COLORS.ox : CARB_COLORS.muted}>
        {active ? (isReducing ? 'Red Cu₂O' : 'Stays blue') : "Fehling's"}
      </text>
    </g>
  )
}

function DisaccharideStage({
  analysis,
  runDiagnostic,
  reducedMotion,
}: {
  analysis: DisaccharideAnalysis
  runDiagnostic: boolean
  reducedMotion: boolean
}) {
  const splitOffset = analysis.id === 'sucrose' ? (analysis.hydrolysisPct / 100) * 26 : analysis.isHydrolysed ? 26 : 0
  const leftCx = 186 - splitOffset
  const rightCx = 446 + splitOffset

  const statusTag =
    analysis.id === 'sucrose'
      ? analysis.hydrolysisPct === 0
        ? 'Condensed (0% hydrolysed)'
        : `Hydrolysis: ${analysis.hydrolysisPct}%`
      : analysis.isHydrolysed
        ? 'Hydrolysed monomers'
        : 'Condensed disaccharide'

  const renderBridge = () => {
    if (analysis.id === 'sucrose') {
      const glc = getPyranoseAnchors(leftCx, 148, 0.84)
      const fru = getFuranoseAnchors(rightCx, 148, 0.84)
      const bridgeY = 194
      const midX = (glc.c1.x + fru.left.x) / 2
      return (
        <g>
          <HaworthPyranose cx={leftCx} cy={148} scale={0.84} variant="alpha-glucose" detail="disaccharide" c1Connected={analysis.hydrolysisPct === 0} c1FreeHighlight={analysis.hydrolysisPct > 0} fontSize={16} />
          <HaworthFuranose cx={rightCx} cy={148} scale={0.84} variant="sucrose-inverted" c2Connected={analysis.hydrolysisPct === 0} fontSize={16} />

          {analysis.hydrolysisPct === 0 ? (
            <g>
              <path d={`M ${glc.c1.x} ${glc.c1.y} L ${glc.c1.x} ${bridgeY} L ${midX - 16} ${bridgeY}`} fill="none" stroke={CARB_COLORS.atomO} strokeWidth={2.5} strokeLinejoin="round" />
              <path d={`M ${midX + 16} ${bridgeY} L ${fru.left.x} ${bridgeY} L ${fru.left.x} ${fru.left.y}`} fill="none" stroke={CARB_COLORS.atomO} strokeWidth={2.5} strokeLinejoin="round" />
              <circle cx={midX} cy={bridgeY} r={13} fill={CARB_COLORS.surface} stroke={CARB_COLORS.atomO} strokeWidth={1.8} />
              <text x={midX} y={bridgeY} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.atomO}>
                O
              </text>
              <text x={midX} y={146} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.caution}>
                C1−O−C2 locked
              </text>
            </g>
          ) : (
            <text x={midX} y={156} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.rev}>
              + H₂O (cleaved)
            </text>
          )}
          <text x={leftCx} y={248} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
            α-D-(+)-Glucose
          </text>
          <text x={rightCx} y={248} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
            β-D-(−)-Fructose
          </text>
        </g>
      )
    }

    if (analysis.id === 'maltose') {
      const r1 = getPyranoseAnchors(leftCx, 150, 0.84)
      const r2 = getPyranoseAnchors(rightCx, 150, 0.84)
      const bridgeY = 194
      const midX = (r1.c1.x + r2.c4.x) / 2
      return (
        <g>
          <HaworthPyranose cx={leftCx} cy={150} scale={0.84} variant="alpha-glucose" detail="disaccharide" c1Connected={!analysis.isHydrolysed} c1FreeHighlight={analysis.isHydrolysed} fontSize={16} />
          <HaworthPyranose cx={rightCx} cy={150} scale={0.84} variant="alpha-glucose" detail="disaccharide" c4Connected={!analysis.isHydrolysed} c1FreeHighlight fontSize={16} />

          {!analysis.isHydrolysed ? (
            <g>
              <path d={`M ${r1.c1.x} ${r1.c1.y} L ${r1.c1.x} ${bridgeY} L ${midX - 16} ${bridgeY}`} fill="none" stroke={CARB_COLORS.atomO} strokeWidth={2.5} strokeLinejoin="round" />
              <path d={`M ${midX + 16} ${bridgeY} L ${r2.c4.x} ${bridgeY} L ${r2.c4.x} ${r2.c4.y}`} fill="none" stroke={CARB_COLORS.atomO} strokeWidth={2.5} strokeLinejoin="round" />
              <circle cx={midX} cy={bridgeY} r={13} fill={CARB_COLORS.surface} stroke={CARB_COLORS.atomO} strokeWidth={1.8} />
              <text x={midX} y={bridgeY} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.atomO}>
                O
              </text>
              <text x={midX} y={146} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.accent}>
                α-1,4 link
              </text>
            </g>
          ) : (
            <text x={midX} y={156} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.accent}>
              + H₂O (cleaved)
            </text>
          )}
          <text x={548} y={150} textAnchor="start" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.success}>
            Free C-1
          </text>
          <text x={leftCx} y={248} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
            α-D-Glucose (I)
          </text>
          <text x={rightCx} y={248} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
            α-D-Glucose (II)
          </text>
        </g>
      )
    }

    // Lactose
    const gal = getPyranoseAnchors(leftCx, 152, 0.82)
    const glc = getPyranoseAnchors(rightCx, 152, 0.82)
    const midX = (gal.c1.x + glc.c4.x) / 2
    const midY = 152
    return (
      <g>
        <HaworthPyranose cx={leftCx} cy={152} scale={0.82} variant="beta-galactose" detail="disaccharide" c1Connected={!analysis.isHydrolysed} c4EpimerHighlight fontSize={16} />
        <HaworthPyranose cx={rightCx} cy={152} scale={0.82} variant="beta-glucose" detail="disaccharide" c4Connected={!analysis.isHydrolysed} c1FreeHighlight fontSize={16} />

        {!analysis.isHydrolysed ? (
          <g>
            <path d={`M ${gal.c1.x} ${gal.c1.y} L ${gal.c1.x} ${gal.c1.y - 26} L ${midX - 15} ${midY - 7}`} fill="none" stroke={CARB_COLORS.atomO} strokeWidth={2.5} strokeLinejoin="round" />
            <path d={`M ${midX + 15} ${midY + 7} L ${glc.c4.x} ${glc.c4.y + 26} L ${glc.c4.x} ${glc.c4.y}`} fill="none" stroke={CARB_COLORS.atomO} strokeWidth={2.5} strokeLinejoin="round" />
            <circle cx={midX} cy={midY} r={13} fill={CARB_COLORS.surface} stroke={CARB_COLORS.atomO} strokeWidth={1.8} />
            <text x={midX} y={midY} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.atomO}>
              O
            </text>
            <text x={midX} y={196} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.accent}>
              β-1,4 link
            </text>
          </g>
        ) : (
          <text x={midX} y={156} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.accent}>
            + H₂O (cleaved)
          </text>
        )}
        <text x={548} y={152} textAnchor="start" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.success}>
          Free C-1
        </text>
        <text x={leftCx} y={248} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
          β-D-Galactose
        </text>
        <text x={rightCx} y={248} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
          β-D-Glucose
        </text>
      </g>
    )
  }

  return (
    <g>
      <text x={320} y={24} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
        {analysis.record.name} ({analysis.record.unicode}) · {statusTag}
      </text>

      {/* Main structure panel */}
      <rect x={16} y={44} width={608} height={224} rx={12} fill={CARB_COLORS.surface} stroke={CARB_COLORS.border} strokeWidth={1.5} />
      {renderBridge()}

      {/* Bottom-left: Polarimeter dial */}
      <rect x={16} y={280} width={296} height={154} rx={12} fill={CARB_COLORS.surface} stroke={analysis.invertSugarActive ? CARB_COLORS.rev : CARB_COLORS.border} strokeWidth={1.5} />
      <text x={164} y={297} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={analysis.invertSugarActive ? CARB_COLORS.rev : CARB_COLORS.accent}>
        Polarimeter ({analysis.opticalSign === '−' ? 'Laevo' : analysis.opticalSign === '0' ? 'Crossover' : 'Dextro'})
      </text>
      <PolarimeterDial
        cx={164}
        cy={374}
        r={38}
        needleDeg={analysis.polarimeterNeedleDeg}
        readout={
          analysis.id === 'sucrose'
            ? analysis.invertSugarActive
              ? 'Invert sugar (−)'
              : analysis.opticalSign === '0'
                ? 'Crossover (0°)'
                : 'Dextro (+)'
            : 'Dextro (+)'
        }
        subLabel={
          analysis.id === 'sucrose' && analysis.hydrolysisPct > 0
            ? `+${GLUCOSE_SPECIFIC_ROTATION_DEG}° vs ${FRUCTOSE_SPECIFIC_ROTATION_DEG}°`
            : `${analysis.freeAnomericCarbons} free anomeric C`
        }
        reducedMotion={reducedMotion}
        fontSize={16}
      />

      {/* Bottom-right: Tollens' & Fehling's Diagnostic */}
      <rect x={328} y={280} width={296} height={154} rx={12} fill={CARB_COLORS.surface} stroke={runDiagnostic && analysis.isReducing ? CARB_COLORS.success : CARB_COLORS.border} strokeWidth={1.5} />
      <TestTubeDiagnostic x={328} y={280} w={296} h={154} isReducing={analysis.isReducing} active={runDiagnostic} />
    </g>
  )
}

function PolysaccharideStage({ analysis }: { analysis: PolysaccharideAnalysis }) {
  const kind: PolysaccharideVisualKind =
    analysis.presetId === 'amylose'
      ? 'amylose'
      : analysis.presetId === 'amylopectin'
        ? 'amylopectin'
        : analysis.presetId === 'glycogen'
          ? 'glycogen'
          : analysis.presetId === 'cellulose'
            ? 'cellulose'
            : 'synthetic-beta-branched'

  const accent =
    kind === 'amylose'
      ? CARB_COLORS.accent
      : kind === 'amylopectin'
        ? CARB_COLORS.ox
        : kind === 'glycogen'
          ? CARB_COLORS.rev
          : kind === 'cellulose'
            ? CARB_COLORS.polymer
            : CARB_COLORS.caution

  return (
    <g>
      <text x={320} y={24} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
        {analysis.name}
        {analysis.alias ? ` (${analysis.alias})` : ''}
      </text>

      {/* Top Haworth zoom card (translate +20 horizontally to center 600-unit content inside 640px stage) */}
      <rect x={16} y={44} width={608} height={240} rx={12} fill={CARB_COLORS.surface} stroke={accent} strokeWidth={1.6} />
      <text x={320} y={59} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={accent}>
        {analysis.monomerLabel} · {analysis.chainLinkage}
      </text>
      <g transform="translate(20, 0)">
        <PolysaccharideHaworthView kind={kind} offsetY={16} fontSize={16} />
      </g>

      {/* Bottom split: Macro morphology & quantitative readout */}
      <rect x={16} y={296} width={324} height={136} rx={12} fill={CARB_COLORS.surface} stroke={CARB_COLORS.border} strokeWidth={1.5} />
      <text x={178} y={316} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={CARB_COLORS.muted}>
        Macromolecular Shape
      </text>
      <PolysaccharideMacroVisual kind={kind} x={22} y={326} w={312} h={102} fontSize={16} />

      <rect x={354} y={296} width={270} height={136} rx={12} fill={CARB_COLORS.surface} stroke={accent} strokeWidth={1.5} />
      <text x={489} y={326} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fontFamily={CARB_FONT} fill={accent}>
        {analysis.starchPercentLabel}
      </text>
      <text x={489} y={362} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={600} fontFamily={CARB_FONT} fill={CARB_COLORS.fg}>
        {analysis.solubilityLabel}
      </text>
      <text x={489} y={398} textAnchor="middle" dominantBaseline="central" fontSize={16} fontFamily={CARB_FONT} fill={CARB_COLORS.muted}>
        {analysis.unitRangeLabel}
      </text>
    </g>
  )
}

export function CarbohydrateLinkageLab({ reducedMotion }: SimulationProps) {
  const [mode, setMode] = useState<LabMode>('fructose')

  // Mode 1: Fructose Anomers
  const [fructoseView, setFructoseView] = useState<FructoseViewMode>('haworth')
  const [fructoseAnomer, setFructoseAnomer] = useState<AnomerKind>('beta')
  const [compareGlucopyranose, setCompareGlucopyranose] = useState(false)

  // Mode 2: Disaccharides & Invert Sugar
  const [disaccharideId, setDisaccharideId] = useState<DisaccharideId>('sucrose')
  const [sucroseHydrolysisPct, setSucroseHydrolysisPct] = useState(0)
  const [maltoseLactoseHydrolysed, setMaltoseLactoseHydrolysed] = useState(false)
  const [runDiagnostic, setRunDiagnostic] = useState(true)

  // Mode 3: Polysaccharide Builder
  const [polyAnomer, setPolyAnomer] = useState<AnomerKind>('alpha')
  const [polyBranching, setPolyBranching] = useState<BranchingFrequency>('unbranched')

  const fructoseAnalysis = analyzeFructose(fructoseView, fructoseAnomer, compareGlucopyranose)
  const disaccharideAnalysis = analyzeDisaccharide(
    disaccharideId,
    disaccharideId === 'sucrose' ? sucroseHydrolysisPct : maltoseLactoseHydrolysed ? 100 : 0
  )
  const polyAnalysis = analyzePolysaccharide(polyAnomer, polyBranching)

  const handleSelectFructoseAnomer = (next: AnomerKind) => {
    setFructoseAnomer(next)
    if (fructoseView === 'open-chain') {
      setFructoseView('haworth')
    }
  }

  const handleSelectPolyPreset = (id: PolysaccharidePresetId) => {
    const cfg = POLYSACCHARIDE_PRESET_CONFIG[id]
    setPolyAnomer(cfg.anomer)
    setPolyBranching(cfg.branching)
  }

  const summary =
    mode === 'fructose'
      ? `${fructoseAnalysis.title}. ${fructoseAnalysis.monosaccharideClass}, ${fructoseAnalysis.formula}. ${fructoseAnalysis.c2Orientation}. ${fructoseAnalysis.comparisonSummary}.`
      : mode === 'disaccharides'
        ? `${disaccharideAnalysis.record.name}. ${disaccharideAnalysis.reducingVerdict}. ${disaccharideAnalysis.freeAnomericCarbons} free anomeric ${disaccharideAnalysis.freeAnomericCarbons === 1 ? 'carbon' : 'carbons'}. ${disaccharideAnalysis.opticalLabel}. ${disaccharideAnalysis.linkageLabel}.`
        : `${polyAnalysis.name}. ${polyAnalysis.monomerLabel}. ${polyAnalysis.chainLinkage}. ${polyAnalysis.branchLinkage}. ${polyAnalysis.starchPercentLabel}. ${polyAnalysis.solubilityLabel}.`

  return (
    <div className={styles.root} data-testid="carbohydrate-linkage-lab">
      <div className={styles.layout}>
        <figure className={styles.stageCard}>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label={summary}
            className={styles.drawing}
          >
            {mode === 'fructose' && (
              <FructoseStage analysis={fructoseAnalysis} reducedMotion={reducedMotion} />
            )}
            {mode === 'disaccharides' && (
              <DisaccharideStage
                analysis={disaccharideAnalysis}
                runDiagnostic={runDiagnostic}
                reducedMotion={reducedMotion}
              />
            )}
            {mode === 'polysaccharides' && <PolysaccharideStage analysis={polyAnalysis} />}
          </svg>
        </figure>

        <div className={styles.readoutPanel}>
          {mode === 'fructose' && (
            <>
              <div className={styles.badgeRow}>
                <span className={`${styles.badge} ${styles.badgeAccent}`}>{fructoseAnalysis.monosaccharideClass}</span>
                <span className={styles.badge}>{fructoseAnalysis.formula}</span>
                <span className={`${styles.badge} ${styles.badgeSuccess}`}>Reducing</span>
              </div>
              <div className={styles.infoCard}>
                <span className={styles.cardEyebrow}>Active Monosaccharide</span>
                <div className={styles.cardTitle}>{fructoseAnalysis.title}</div>
                <p className={styles.cardBody}>{fructoseAnalysis.ringClosingRule}.</p>
              </div>
              <ul className={styles.metaList}>
                <li><strong>Ring & Parent:</strong> {fructoseAnalysis.ringType} ({fructoseAnalysis.parentHeterocycle})</li>
                <li><strong>Anomeric C-2:</strong> {fructoseAnalysis.c2Orientation}</li>
                <li><strong>C-1 Group:</strong> {fructoseAnalysis.c1Orientation}</li>
                <li><strong>Optical Activity:</strong> {fructoseAnalysis.opticalActivity} ({fructoseAnalysis.specificRotationDeg}°)</li>
                <li><strong>Comparison:</strong> {fructoseAnalysis.comparisonSummary}</li>
              </ul>
            </>
          )}

          {mode === 'disaccharides' && (
            <>
              <div className={styles.badgeRow}>
                <span className={`${styles.badge} ${disaccharideAnalysis.isReducing ? styles.badgeSuccess : styles.badgeCaution}`}>
                  {disaccharideAnalysis.reducingVerdict}
                </span>
                <span className={styles.badge}>Free anomeric C: {disaccharideAnalysis.freeAnomericCarbons}</span>
                <span className={styles.badge}>{disaccharideAnalysis.record.unicode}</span>
              </div>
              <div className={styles.infoCard}>
                <span className={styles.cardEyebrow}>
                  {disaccharideAnalysis.record.commonAlias
                    ? `${disaccharideAnalysis.record.name} (${disaccharideAnalysis.record.commonAlias})`
                    : disaccharideAnalysis.record.name}
                </span>
                <div className={styles.cardTitle}>{disaccharideAnalysis.linkageLabel}</div>
                <p className={styles.cardBody}>{disaccharideAnalysis.basisText}</p>
              </div>
              <ul className={styles.metaList}>
                <li><strong>Monomer Units:</strong> {disaccharideAnalysis.record.monomerUnits.join(' + ')}</li>
                <li><strong>Optical Behaviour:</strong> {disaccharideAnalysis.opticalLabel}</li>
                <li><strong>Hydrolysis Equation:</strong> {disaccharideAnalysis.hydrolysisEquation}</li>
                {runDiagnostic && (
                  <>
                    <li><strong>Tollens&apos; Reagent:</strong> {disaccharideAnalysis.tollensText}</li>
                    <li><strong>Fehling&apos;s Solution:</strong> {disaccharideAnalysis.fehlingsText}</li>
                  </>
                )}
              </ul>
            </>
          )}

          {mode === 'polysaccharides' && (
            <>
              <div className={styles.badgeRow}>
                <span className={`${styles.badge} ${polyAnalysis.isNcertNatural ? styles.badgeAccent : styles.badgeCaution}`}>
                  {polyAnalysis.anomer === 'alpha' ? 'α-D-Glucose' : 'β-D-Glucose'}
                </span>
                <span className={styles.badge}>{polyAnalysis.solubilityLabel}</span>
                {polyAnalysis.alias && <span className={styles.badge}>{polyAnalysis.alias}</span>}
              </div>
              <div className={styles.infoCard}>
                <span className={styles.cardEyebrow}>Polysaccharide Architecture</span>
                <div className={styles.cardTitle}>{polyAnalysis.name}</div>
                <p className={styles.cardBody}>{polyAnalysis.architectureLabel}.</p>
              </div>
              <ul className={styles.metaList}>
                <li><strong>Chain Linkage:</strong> {polyAnalysis.chainLinkage}</li>
                <li><strong>Branching Linkage:</strong> {polyAnalysis.branchLinkage}</li>
                <li><strong>Fraction / Scale:</strong> {polyAnalysis.starchPercentLabel} ({polyAnalysis.unitRangeLabel})</li>
                <li><strong>Occurrence:</strong> {polyAnalysis.occurrence}</li>
                <li><strong>Role:</strong> {polyAnalysis.role}</li>
              </ul>
            </>
          )}
        </div>
      </div>

      <SimulationControls>
        <div className={styles.controlsWrap}>
          <div className={styles.controlGroup}>
            <div className={styles.controlCol}>
              <p className={styles.controlLabel}>Workbench Mode</p>
              <Segmented
                label="Workbench Mode"
                value={mode}
                onChange={setMode}
                options={[
                  { value: 'fructose', label: '1. Fructose Anomers' },
                  { value: 'disaccharides', label: '2. Disaccharides & Invert Sugar' },
                  { value: 'polysaccharides', label: '3. Polysaccharide Builder' },
                ]}
              />
            </div>
          </div>

          {mode === 'fructose' && (
            <div className={styles.controlGroup}>
              <div className={styles.controlCol}>
                <p className={styles.controlLabel}>Projection View</p>
                <Segmented
                  label="Projection View"
                  value={fructoseView}
                  onChange={setFructoseView}
                  options={[
                    { value: 'open-chain', label: 'Open-chain Fischer' },
                    { value: 'cyclic-fischer', label: 'Cyclic Fischer' },
                    { value: 'haworth', label: 'Haworth Furanose' },
                  ]}
                />
              </div>
              <div className={styles.controlCol}>
                <p className={styles.controlLabel}>Fructofuranose Anomer</p>
                <Segmented
                  label="Fructofuranose Anomer"
                  value={fructoseAnomer}
                  onChange={handleSelectFructoseAnomer}
                  options={[
                    { value: 'alpha', label: 'α-D-(−)-Fructofuranose' },
                    { value: 'beta', label: 'β-D-(−)-Fructofuranose' },
                  ]}
                />
              </div>
              <Toggle
                label="Compare with Glucopyranose (6-ring)"
                checked={compareGlucopyranose}
                onChange={setCompareGlucopyranose}
              />
            </div>
          )}

          {mode === 'disaccharides' && (
            <div className={styles.controlGroup}>
              <div className={styles.controlCol}>
                <p className={styles.controlLabel}>Disaccharide</p>
                <Segmented
                  label="Disaccharide"
                  value={disaccharideId}
                  onChange={setDisaccharideId}
                  options={[
                    { value: 'sucrose', label: 'Sucrose' },
                    { value: 'maltose', label: 'Maltose' },
                    { value: 'lactose', label: 'Lactose' },
                  ]}
                />
              </div>

              {disaccharideId === 'sucrose' ? (
                <div className={styles.sliderWrap}>
                  <Slider
                    label="Acid / Enzyme Hydrolysis Progress"
                    value={sucroseHydrolysisPct}
                    min={0}
                    max={100}
                    step={5}
                    unit="%"
                    onChange={setSucroseHydrolysisPct}
                  />
                </div>
              ) : (
                <Toggle
                  label="Hydrolyse glycosidic bond (+ H₂O)"
                  checked={maltoseLactoseHydrolysed}
                  onChange={setMaltoseLactoseHydrolysed}
                />
              )}

              <Toggle
                label="Run Tollens' / Fehling's Test"
                checked={runDiagnostic}
                onChange={setRunDiagnostic}
              />
            </div>
          )}

          {mode === 'polysaccharides' && (
            <div className={styles.controlGroup}>
              <div className={styles.controlCol}>
                <p className={styles.controlLabel}>NCERT Polysaccharide Presets</p>
                <div className={styles.presetRow} role="group" aria-label="NCERT polysaccharide presets">
                  {(['amylose', 'amylopectin', 'glycogen', 'cellulose'] as const).map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      className={styles.presetBtn}
                      aria-pressed={polyAnalysis.presetId === preset}
                      onClick={() => handleSelectPolyPreset(preset)}
                    >
                      {POLYSACCHARIDE_PRESET_CONFIG[preset].label}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.controlCol}>
                <p className={styles.controlLabel}>Monomer Anomer</p>
                <Segmented
                  label="Monomer Anomer"
                  value={polyAnomer}
                  onChange={setPolyAnomer}
                  options={[
                    { value: 'alpha', label: 'α-D-Glucose' },
                    { value: 'beta', label: 'β-D-Glucose' },
                  ]}
                />
              </div>

              <div className={styles.controlCol}>
                <p className={styles.controlLabel}>C1-C6 Branching</p>
                <Segmented
                  label="C1-C6 Branching"
                  value={polyBranching}
                  onChange={setPolyBranching}
                  options={[
                    { value: 'unbranched', label: 'Unbranched' },
                    { value: 'moderate', label: 'Moderate C1-C6' },
                    { value: 'high', label: 'High C1-C6' },
                  ]}
                />
              </div>
            </div>
          )}
        </div>
      </SimulationControls>

      <p className={styles.srSummary} aria-live="polite">
        {summary}
      </p>
    </div>
  )
}
