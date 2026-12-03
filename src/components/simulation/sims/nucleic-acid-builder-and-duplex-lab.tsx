'use client'

import { useMemo, useState } from 'react'
import { Button, Segmented, Slider, Toggle } from '@/components/controls'
import { SimulationControls } from '@/components/simulation/Simulation'
import type { SimulationProps } from '@/components/simulation/registry'
import {
  BASE_SOFT_TONE,
  BASE_TONE,
  HaworthPentose,
  KekuleBaseStructure,
} from '@/components/animations/c12-unit10/s7-shared/NucleicAcidArt'
import {
  BUILDER_STAGES,
  CELL_SOURCE_OPTIONS,
  DNA_STRAND_PRESETS,
  FINGERPRINT_CASES,
  RNA_CLASS_INFOS,
  RNA_HAIRPIN_STRAND,
  RNA_STEM_PAIRS,
  allowedBasesFor,
  cycleDnaBase,
  evaluateBuilderState,
  evaluateDnaDuplex,
  getBaseDetail,
  getFingerprintCase,
  normalizeBaseForKind,
  type BaseSymbol,
  type BuilderStage,
  type CellSourceId,
  type DnaBaseSymbol,
  type EvaluatedBuilderState,
  type EvaluatedDnaDuplex,
  type FingerprintCaseId,
  type NucleicAcidKind,
  type RnaClassId,
} from '@/lib/chem/c12-u10-s7-nucleic-acids'
import styles from './nucleic-acid-builder-and-duplex-lab.module.css'

type LabMode = 'builder' | 'duplex' | 'rna-fingerprint'
type Mode3SubMode = 'rna' | 'fingerprint'

const SVG_W = 600
const SVG_H = 420

const LAB_MODES = [
  { value: 'builder', label: 'Nucleotide & Backbone Builder' },
  { value: 'duplex', label: 'DNA Duplex & Self-Duplication' },
  { value: 'rna-fingerprint', label: 'RNA Folding & DNA Fingerprinting' },
] as const satisfies readonly { value: LabMode; label: string }[]

const KIND_OPTIONS = [
  { value: 'DNA', label: 'DNA (β-D-2-deoxyribose)' },
  { value: 'RNA', label: 'RNA (β-D-ribose)' },
] as const satisfies readonly { value: NucleicAcidKind; label: string }[]

const MODE3_SUBMODES = [
  { value: 'rna', label: 'RNA Fold & Types' },
  { value: 'fingerprint', label: 'DNA Fingerprinting' },
] as const satisfies readonly { value: Mode3SubMode; label: string }[]

const RNA_CLASS_OPTIONS = [
  { value: 'm-RNA', label: 'm-RNA' },
  { value: 'r-RNA', label: 'r-RNA' },
  { value: 't-RNA', label: 't-RNA' },
] as const satisfies readonly { value: RnaClassId; label: string }[]

function BuilderStageSvg({ state }: { state: EvaluatedBuilderState }) {
  const isDna = state.kind === 'DNA'
  const showPhosphate = state.stage === 'nucleotide' || state.stage === 'dinucleotide'

  return (
    <svg
      viewBox={`0 0 ${SVG_W} ${SVG_H}`}
      role="img"
      aria-label={`Nucleotide builder stage: ${state.title}`}
      className={styles.svg}
      data-testid="builder-stage-svg"
    >
      {/* Top badges */}
      <rect x={14} y={10} width={274} height={28} rx={14} fill={isDna ? 'var(--accent-soft)' : 'var(--caution-soft)'} />
      <text x={151} y={24} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill={isDna ? 'var(--accent)' : 'var(--atom-o)'}>
        {`${state.kind}: ${state.sugar.name}`}
      </text>

      <rect x={410} y={10} width={176} height={28} rx={14} fill="var(--surface-raised)" stroke="var(--border)" />
      <text x={498} y={24} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--fg)">
        {state.stageSpec.figureRef}
      </text>

      {/* Main canvas */}
      <rect x={14} y={46} width={572} height={334} rx={12} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.2} />

      {state.stage === 'sugar' && (
        <>
          <rect x={24} y={58} width={356} height={310} rx={10} fill="var(--surface)" stroke="var(--border)" />
          <HaworthPentose
            cx={202}
            cy={218}
            kind={state.kind}
            scale={1.24}
            c1Attachment="OH"
            c5Mode="free-ch2oh"
            c3Mode="OH"
            highlightC2
          />
          <rect x={390} y={58} width={186} height={310} rx={10} fill="var(--surface)" stroke="var(--border)" />
          <text x={483} y={92} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill="var(--fg)">
            {state.sugar.unicode}
          </text>
          <rect x={402} y={118} width={162} height={66} rx={10} fill={isDna ? 'var(--accent-soft)' : 'var(--caution-soft)'} stroke={isDna ? 'var(--accent)' : 'var(--atom-o)'} />
          <text x={483} y={140} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill={isDna ? 'var(--accent)' : 'var(--atom-o)'}>
            {isDna ? "C-2' has -H" : "C-2' has -OH"}
          </text>
          <text x={483} y={166} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fill="var(--fg)">
            {isDna ? '4 oxygen atoms' : '5 oxygen atoms'}
          </text>
          <text x={483} y={224} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--fg)">
            5-ring furanose
          </text>
          <text x={483} y={258} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fill="var(--fg-muted)">
            {`beta anomer at C-1'`}
          </text>
          <text x={483} y={292} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fill="var(--fg-muted)">
            {`Free 5'-CH₂OH`}
          </text>
        </>
      )}

      {(state.stage === 'nucleoside' || state.stage === 'nucleotide') && (
        <>
          <rect x={24} y={58} width={346} height={310} rx={10} fill="var(--surface)" stroke="var(--border)" />
          {showPhosphate && (
            <g>
              <rect x={34} y={84} width={118} height={26} rx={13} fill="var(--caution-soft)" stroke="var(--atom-p)" strokeWidth={1.2} />
              <text x={93} y={97} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--atom-p)">
                5&apos; PO₄ ester
              </text>
              <rect x={34} y={118} width={118} height={128} rx={10} fill="var(--caution-soft)" stroke="var(--atom-p)" strokeWidth={1.3} />
              <text x={92} y={136} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--atom-o)">
                O
              </text>
              <line x1={89} y1={146} x2={89} y2={166} stroke="var(--fg)" strokeWidth={1.9} />
              <line x1={95} y1={146} x2={95} y2={166} stroke="var(--fg)" strokeWidth={1.9} />
              <text x={50} y={180} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--atom-o)">
                ⁻O
              </text>
              <line x1={63} y1={180} x2={78} y2={180} stroke="var(--fg)" strokeWidth={2} />
              <circle cx={92} cy={180} r={13} fill="var(--surface)" stroke="var(--atom-p)" strokeWidth={1.5} />
              <text x={92} y={180} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--atom-p)">
                P
              </text>
              <line x1={92} y1={194} x2={92} y2={209} stroke="var(--fg)" strokeWidth={2} />
              <text x={92} y={222} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--atom-o)">
                O⁻
              </text>
              <line x1={105} y1={180} x2={125} y2={180} stroke="var(--fg)" strokeWidth={2} />
              <text x={138} y={180} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--atom-o)">
                O
              </text>
              <line x1={150} y1={180} x2={169} y2={186} stroke="var(--fg)" strokeWidth={2.2} />
            </g>
          )}
          <HaworthPentose
            cx={showPhosphate ? 248 : 196}
            cy={232}
            kind={state.kind}
            scale={showPhosphate ? 1.04 : 1.14}
            c1Attachment={state.base1.symbol}
            c5Mode={showPhosphate ? 'ch2-open' : 'free-ch2oh'}
            c3Mode="OH"
            highlightC1={!showPhosphate}
            highlightC5={showPhosphate}
            highlightC2
          />

          <rect x={380} y={58} width={196} height={310} rx={10} fill="var(--surface)" stroke="var(--border)" />
          <text x={478} y={84} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill={BASE_TONE[state.base1.symbol]}>
            {`${state.base1.name} (${state.base1.symbol})`}
          </text>
          <text x={478} y={110} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fill="var(--fg-muted)">
            {state.base1.formulaUnicode}
          </text>
          <KekuleBaseStructure
            symbol={state.base1.symbol}
            cx={484}
            cy={208}
            scale={0.95}
            highlightMethylDiff={state.base1.symbol === 'T' || state.base1.symbol === 'U'}
          />
          <rect x={396} y={316} width={164} height={32} rx={16} fill={BASE_SOFT_TONE[state.base1.symbol]} stroke={BASE_TONE[state.base1.symbol]} />
          <text x={478} y={332} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill={BASE_TONE[state.base1.symbol]}>
            {state.base1.ringClass === 'purine' ? 'Purine (2 rings)' : 'Pyrimidine (1 ring)'}
          </text>
        </>
      )}

      {state.stage === 'dinucleotide' && (
        <>
          <rect x={24} y={54} width={356} height={322} rx={10} fill="var(--surface)" stroke="var(--border)" />
          {/* 5' end tag */}
          <rect x={34} y={60} width={116} height={24} rx={12} fill="var(--accent-soft)" stroke="var(--accent)" />
          <text x={92} y={72} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--accent)">
            5&apos; end
          </text>

          {/* Top 5' phosphate */}
          <rect x={34} y={87} width={132} height={30} rx={8} fill="var(--caution-soft)" stroke="var(--atom-p)" />
          <text x={100} y={102} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--atom-p)">
            ⁻O-PO₂⁻-O
          </text>
          <line x1={166} y1={101} x2={174} y2={101} stroke="var(--fg)" strokeWidth={2} />

          {/* Upper pentose: cx=226, scale=0.65 -> C3' at 226 - 30*0.65 = 206.5 */}
          <HaworthPentose
            cx={226}
            cy={126}
            kind={state.kind}
            scale={0.65}
            showPrimes
            c1Attachment={state.base1.symbol}
            c5Mode="ch2-open"
            c3Mode="bridge-down"
          />

          {/* Phosphodiester capsule along x = 206.5 */}
          <rect x={128} y={182} width={142} height={64} rx={10} fill="var(--caution-soft)" stroke="var(--atom-p)" strokeWidth={1.4} />
          <line x1={206.5} y1={161} x2={206.5} y2={186} stroke="var(--fg)" strokeWidth={2.1} />
          <text x={206.5} y={194} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--atom-o)">
            O
          </text>
          <circle cx={206.5} cy={214} r={10} fill="var(--surface)" stroke="var(--atom-p)" strokeWidth={1.4} />
          <text x={206.5} y={214} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--atom-p)">
            P
          </text>
          <line x1={178} y1={214} x2={196.5} y2={214} stroke="var(--fg)" strokeWidth={1.9} />
          <text x={164} y={214} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--atom-o)">
            O⁻
          </text>
          <line x1={216.5} y1={211.5} x2={239} y2={211.5} stroke="var(--fg)" strokeWidth={1.7} />
          <line x1={216.5} y1={216.5} x2={239} y2={216.5} stroke="var(--fg)" strokeWidth={1.7} />
          <text x={250} y={214} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--atom-o)">
            O
          </text>
          <text x={206.5} y={234} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--atom-o)">
            O
          </text>
          <line x1={206.5} y1={241} x2={206.5} y2={253} stroke="var(--fg)" strokeWidth={2.1} />

          <text x={78} y={203} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--atom-p)">
            5&apos;-3&apos;
          </text>
          <text x={78} y={225} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={600} fill="var(--fg)">
            link
          </text>

          {/* Lower pentose: cx=239, scale=0.65 -> C4' at 239 - 50*0.65 = 206.5 */}
          <HaworthPentose
            cx={239}
            cy={289}
            kind={state.kind}
            scale={0.65}
            showPrimes
            c1Attachment={state.base2.symbol}
            c5Mode="ch2-open"
            c3Mode="OH"
          />

          <rect x={144} y={346} width={150} height={24} rx={12} fill="var(--success-soft)" stroke="var(--success)" />
          <text x={219} y={358} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--success)">
            3&apos; end (-OH)
          </text>

          {/* Right base previews */}
          <rect x={390} y={54} width={186} height={322} rx={10} fill="var(--surface)" stroke="var(--border)" />
          <text x={483} y={79} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill={BASE_TONE[state.base1.symbol]}>
            {`5' Base: ${state.base1.name}`}
          </text>
          <KekuleBaseStructure symbol={state.base1.symbol} cx={483} cy={138} scale={0.66} />
          <line x1={404} y1={198} x2={562} y2={198} stroke="var(--border)" strokeWidth={1.2} />
          <text x={483} y={220} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill={BASE_TONE[state.base2.symbol]}>
            {`3' Base: ${state.base2.name}`}
          </text>
          <KekuleBaseStructure symbol={state.base2.symbol} cx={483} cy={278} scale={0.66} />
          <text x={483} y={350} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--fg)">
            {`5'-${state.base1.symbol}-${state.base2.symbol}-3'`}
          </text>
        </>
      )}

      {/* Bottom status line */}
      <text x={SVG_W / 2} y={400} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={600} fill="var(--fg-muted)">
        {state.chainEndsNote}
      </text>
    </svg>
  )
}

function DuplexStageSvg({
  duplex,
  showDetails,
}: {
  duplex: EvaluatedDnaDuplex
  showDetails: boolean
}) {
  const rowYs = [96, 142, 188, 234, 280, 326]
  const anyUnzipped = duplex.unzippedCount > 0
  const allUnzipped = duplex.unzippedCount === duplex.rungs.length
  const firstUnzippedIdx = duplex.rungs.length - duplex.unzippedCount

  // Y coordinate where parental fork splits into two daughters
  const splitY =
    firstUnzippedIdx <= 0
      ? 68
      : firstUnzippedIdx >= duplex.rungs.length
        ? 352
        : (rowYs[firstUnzippedIdx - 1] + rowYs[firstUnzippedIdx]) / 2

  return (
    <svg
      viewBox={`0 0 ${SVG_W} ${SVG_H}`}
      role="img"
      aria-label={`DNA duplex lab: ${duplex.templateStrand5to3} paired with ${duplex.complementStrand3to5}, ${duplex.totalHydrogenBonds} hydrogen bonds`}
      className={styles.svg}
      data-testid="duplex-stage-svg"
    >
      {/* Top pills */}
      <rect x={14} y={10} width={332} height={28} rx={14} fill={allUnzipped ? 'var(--success-soft)' : 'var(--accent-soft)'} />
      <text x={180} y={24} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill={allUnzipped ? 'var(--success)' : 'var(--accent)'}>
        {allUnzipped
          ? '2 Identical Daughter Helices'
          : anyUnzipped
            ? `Unzipping fork (${duplex.unzipPercent}%)`
            : 'Antiparallel DNA Duplex'}
      </text>

      <rect x={364} y={10} width={222} height={28} rx={14} fill="var(--surface-raised)" stroke="var(--border)" />
      <text x={475} y={24} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--fg)">
        {`Total H-bonds: ${duplex.totalHydrogenBonds}`}
      </text>

      {/* Main duplex field */}
      <rect x={14} y={46} width={572} height={334} rx={12} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.2} />
      <rect x={24} y={56} width={552} height={314} rx={10} fill="var(--surface)" stroke="var(--border)" />

      {/* Parental rail end badges */}
      <text x={allUnzipped ? 66 : 128} y={74} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--accent)">
        5&apos;
      </text>
      <text x={allUnzipped ? 534 : 472} y={74} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--fwd)">
        3&apos;
      </text>
      <text x={anyUnzipped ? 66 : 128} y={356} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--accent)">
        3&apos;
      </text>
      <text x={anyUnzipped ? 534 : 472} y={356} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--fwd)">
        5&apos;
      </text>

      {/* Daughter rail ends (antiparallel to parent templates) */}
      {allUnzipped && (
        <>
          <text x={252} y={74} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--success)">
            New 3&apos;
          </text>
          <text x={348} y={74} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--success)">
            New 5&apos;
          </text>
        </>
      )}
      {anyUnzipped && (
        <>
          <text x={252} y={356} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--success)">
            New 5&apos;
          </text>
          <text x={348} y={356} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--success)">
            New 3&apos;
          </text>
        </>
      )}

      {/* Parental continuous rails (bending out at splitY if partly unzipped) */}
      {!anyUnzipped ? (
        <>
          <line x1={128} y1={88} x2={128} y2={340} stroke="var(--accent)" strokeWidth={5} strokeLinecap="round" />
          <line x1={472} y1={88} x2={472} y2={340} stroke="var(--fwd)" strokeWidth={5} strokeLinecap="round" />
        </>
      ) : allUnzipped ? (
        <>
          <line x1={66} y1={88} x2={66} y2={340} stroke="var(--accent)" strokeWidth={5} strokeLinecap="round" />
          <line x1={252} y1={88} x2={252} y2={340} stroke="var(--success)" strokeWidth={4.5} strokeDasharray="6 3" strokeLinecap="round" />
          <line x1={348} y1={88} x2={348} y2={340} stroke="var(--success)" strokeWidth={4.5} strokeDasharray="6 3" strokeLinecap="round" />
          <line x1={534} y1={88} x2={534} y2={340} stroke="var(--fwd)" strokeWidth={5} strokeLinecap="round" />
        </>
      ) : (
        <>
          <path
            d={`M 128 88 L 128 ${splitY - 12} C 128 ${splitY + 4} 66 ${splitY - 4} 66 ${splitY + 14} L 66 340`}
            fill="none"
            stroke="var(--accent)"
            strokeWidth={5}
            strokeLinecap="round"
          />
          <path
            d={`M 472 88 L 472 ${splitY - 12} C 472 ${splitY + 4} 534 ${splitY - 4} 534 ${splitY + 14} L 534 340`}
            fill="none"
            stroke="var(--fwd)"
            strokeWidth={5}
            strokeLinecap="round"
          />
          <line x1={252} y1={splitY + 12} x2={252} y2={340} stroke="var(--success)" strokeWidth={4.5} strokeDasharray="6 3" strokeLinecap="round" />
          <line x1={348} y1={splitY + 12} x2={348} y2={340} stroke="var(--success)" strokeWidth={4.5} strokeDasharray="6 3" strokeLinecap="round" />
        </>
      )}

      {/* 6 Base-pair rungs */}
      {duplex.rungs.map((r, idx) => {
        const y = rowYs[idx]
        if (!r.unzipped) {
          const leftPurine = r.templateClass === 'purine'
          const lWidth = showDetails ? (leftPurine ? 124 : 74) : 96
          const rWidth = showDetails ? (leftPurine ? 74 : 124) : 96
          const lxStart = 132
          const lxEnd = lxStart + lWidth
          const rxEnd = 468
          const rxStart = rxEnd - rWidth
          const midX = (lxEnd + rxStart) / 2

          return (
            <g key={`r-${idx}`}>
              <rect
                x={lxStart}
                y={y - 14}
                width={lWidth}
                height={28}
                rx={7}
                fill={BASE_SOFT_TONE[r.templateBase]}
                stroke={BASE_TONE[r.templateBase]}
                strokeWidth={1.6}
              />
              <text x={(lxStart + lxEnd) / 2} y={y} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill={BASE_TONE[r.templateBase]}>
                {showDetails ? `${r.templateBase} (${leftPurine ? '2R' : '1R'})` : r.templateBase}
              </text>

              {showDetails ? (
                <>
                  {r.hBonds === 2 ? (
                    <>
                      <line x1={lxEnd + 4} y1={y - 5} x2={rxStart - 4} y2={y - 5} stroke="var(--fg-muted)" strokeWidth={1.8} strokeDasharray="4 3" />
                      <line x1={lxEnd + 4} y1={y + 5} x2={rxStart - 4} y2={y + 5} stroke="var(--fg-muted)" strokeWidth={1.8} strokeDasharray="4 3" />
                    </>
                  ) : (
                    <>
                      <line x1={lxEnd + 4} y1={y - 8} x2={rxStart - 4} y2={y - 8} stroke="var(--fg-muted)" strokeWidth={1.6} strokeDasharray="4 3" />
                      <line x1={lxEnd + 4} y1={y} x2={rxStart - 4} y2={y} stroke="var(--fg-muted)" strokeWidth={1.6} strokeDasharray="4 3" />
                      <line x1={lxEnd + 4} y1={y + 8} x2={rxStart - 4} y2={y + 8} stroke="var(--fg-muted)" strokeWidth={1.6} strokeDasharray="4 3" />
                    </>
                  )}
                  <rect x={midX - 24} y={y - 11} width={48} height={22} rx={11} fill="var(--surface)" stroke="var(--border)" />
                  <text x={midX} y={y} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--fg)">
                    {r.notation}
                  </text>
                </>
              ) : (
                <line x1={lxEnd + 4} y1={y} x2={rxStart - 4} y2={y} stroke="var(--fg-muted)" strokeWidth={2.2} />
              )}

              <rect
                x={rxStart}
                y={y - 14}
                width={rWidth}
                height={28}
                rx={7}
                fill={BASE_SOFT_TONE[r.complementBase]}
                stroke={BASE_TONE[r.complementBase]}
                strokeWidth={1.6}
              />
              <text x={(rxStart + rxEnd) / 2} y={y} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill={BASE_TONE[r.complementBase]}>
                {showDetails ? `${r.complementBase} (${leftPurine ? '1R' : '2R'})` : r.complementBase}
              </text>
            </g>
          )
        }

        // Unzipped & templated daughter duplexes (left 66..252, right 348..534)
        return (
          <g key={`r-${idx}`}>
            {/* Daughter 1 */}
            <rect x={74} y={y - 13} width={44} height={26} rx={7} fill={BASE_SOFT_TONE[r.templateBase]} stroke={BASE_TONE[r.templateBase]} strokeWidth={1.5} />
            <text x={96} y={y} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill={BASE_TONE[r.templateBase]}>
              {r.templateBase}
            </text>
            <line x1={122} y1={y} x2={196} y2={y} stroke="var(--fg-muted)" strokeWidth={1.6} strokeDasharray="3 2" />
            <rect x={134} y={y - 11} width={50} height={22} rx={11} fill="var(--surface)" stroke="var(--border)" />
            <text x={159} y={y} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--fg)">
              {r.notation}
            </text>
            <rect x={200} y={y - 13} width={44} height={26} rx={7} fill={BASE_SOFT_TONE[r.complementBase]} stroke={BASE_TONE[r.complementBase]} strokeWidth={1.5} />
            <text x={222} y={y} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill={BASE_TONE[r.complementBase]}>
              {r.complementBase}
            </text>

            {/* Daughter 2 */}
            <rect x={356} y={y - 13} width={44} height={26} rx={7} fill={BASE_SOFT_TONE[r.templateBase]} stroke={BASE_TONE[r.templateBase]} strokeWidth={1.5} />
            <text x={378} y={y} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill={BASE_TONE[r.templateBase]}>
              {r.templateBase}
            </text>
            <line x1={404} y1={y} x2={478} y2={y} stroke="var(--fg-muted)" strokeWidth={1.6} strokeDasharray="3 2" />
            <rect x={416} y={y - 11} width={50} height={22} rx={11} fill="var(--surface)" stroke="var(--border)" />
            <text x={441} y={y} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--fg)">
              {r.notation}
            </text>
            <rect x={482} y={y - 13} width={44} height={26} rx={7} fill={BASE_SOFT_TONE[r.complementBase]} stroke={BASE_TONE[r.complementBase]} strokeWidth={1.5} />
            <text x={504} y={y} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill={BASE_TONE[r.complementBase]}>
              {r.complementBase}
            </text>
          </g>
        )
      })}

      {/* Bottom caption */}
      <text x={SVG_W / 2} y={400} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={600} fill="var(--fg-muted)">
        {allUnzipped
          ? 'Both daughter duplexes match the original parent sequence'
          : '2R = Purine (2 rings), 1R = Pyrimidine (1 ring): uniform rung width'}
      </text>
    </svg>
  )
}

function Mode3RnaSvg({
  rnaClass,
  hairpinFold,
}: {
  rnaClass: RnaClassId
  hairpinFold: boolean
}) {
  const info = RNA_CLASS_INFOS.find((r) => r.id === rnaClass) ?? RNA_CLASS_INFOS[0]

  return (
    <svg
      viewBox={`0 0 ${SVG_W} ${SVG_H}`}
      role="img"
      aria-label={`RNA folding and classes: ${info.name}, ${hairpinFold ? 'folded hairpin' : 'single-stranded'}`}
      className={styles.svg}
      data-testid="rna-stage-svg"
    >
      <rect x={14} y={10} width={316} height={28} rx={14} fill="var(--accent-soft)" />
      <text x={172} y={24} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--field-b)">
        RNA: Single-stranded (A, G, C, U)
      </text>

      <rect x={368} y={10} width={218} height={28} rx={14} fill="var(--success-soft)" />
      <text x={477} y={24} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--success)">
        {`${info.name}: ${hairpinFold ? 'Hairpin folded' : 'Unfolded strand'}`}
      </text>

      <rect x={14} y={46} width={572} height={334} rx={12} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.2} />

      {/* Left: Single strand vs hairpin fold */}
      <rect x={24} y={58} width={310} height={310} rx={10} fill="var(--surface)" stroke="var(--border)" />
      <text x={179} y={80} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill="var(--fg)">
        {hairpinFold ? 'Folded Hairpin (A=U, G≡C)' : 'Single-Stranded RNA Chain'}
      </text>

      {hairpinFold ? (
        <g>
          <path
            d="M 110 318 L 110 162 A 69 52 0 0 1 248 162 L 248 318"
            fill="none"
            stroke="var(--field-b)"
            strokeWidth={6}
            strokeLinecap="round"
          />
          <text x={90} y={326} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--accent)">
            5&apos;
          </text>
          <text x={268} y={326} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--success)">
            3&apos;
          </text>
          <text x={179} y={142} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--fg-muted)">
            Loop (U-C-G-A)
          </text>

          {RNA_STEM_PAIRS.map((p, idx) => {
            const y = 294 - idx * 36
            return (
              <g key={`hp-${idx}`}>
                <rect x={92} y={y - 13} width={34} height={26} rx={7} fill="var(--surface)" stroke={BASE_TONE[p.left]} strokeWidth={1.8} />
                <text x={109} y={y} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill={BASE_TONE[p.left]}>
                  {p.left}
                </text>
                <line x1={132} y1={y} x2={226} y2={y} stroke="var(--fg-muted)" strokeWidth={1.7} strokeDasharray="4 3" />
                <rect x={154} y={y - 11} width={50} height={22} rx={11} fill="var(--surface)" stroke="var(--border)" />
                <text x={179} y={y} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--fg)">
                  {p.notation}
                </text>
                <rect x={232} y={y - 13} width={34} height={26} rx={7} fill="var(--surface)" stroke={BASE_TONE[p.right]} strokeWidth={1.8} />
                <text x={249} y={y} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill={BASE_TONE[p.right]}>
                  {p.right}
                </text>
              </g>
            )
          })}
        </g>
      ) : (
        <g>
          {/* Open sinusoidal ribbon with 12 bases */}
          <path
            d="M 52 162 Q 116 120 179 162 T 306 162"
            fill="none"
            stroke="var(--field-b)"
            strokeWidth={5}
            strokeLinecap="round"
          />
          <text x={42} y={136} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--accent)">
            5&apos;
          </text>
          <text x={316} y={136} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--success)">
            3&apos;
          </text>

          {/* Two clean rows of 6 base tiles so every tile has >= 15.5px font */}
          {RNA_HAIRPIN_STRAND.slice(0, 6).map((b, i) => {
            const bx = 46 + i * 44
            return (
              <g key={`u1-${i}`}>
                <rect x={bx} y={206} width={36} height={30} rx={7} fill={b === 'U' ? 'var(--accent-soft)' : 'var(--surface-raised)'} stroke={BASE_TONE[b]} strokeWidth={b === 'U' ? 2.2 : 1.5} />
                <text x={bx + 18} y={221} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill={BASE_TONE[b]}>
                  {b}
                </text>
              </g>
            )
          })}
          {RNA_HAIRPIN_STRAND.slice(6).map((b, i) => {
            const bx = 46 + i * 44
            return (
              <g key={`u2-${i}`}>
                <rect x={bx} y={252} width={36} height={30} rx={7} fill={b === 'U' ? 'var(--accent-soft)' : 'var(--surface-raised)'} stroke={BASE_TONE[b]} strokeWidth={b === 'U' ? 2.2 : 1.5} />
                <text x={bx + 18} y={267} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill={BASE_TONE[b]}>
                  {b}
                </text>
              </g>
            )
          })}
          <text x={179} y={322} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--field-b)">
            Uracil (U) highlighted (replaces T)
          </text>
        </g>
      )}

      {/* Right panel: Active RNA class spotlight */}
      <rect x={346} y={58} width={230} height={310} rx={10} fill="var(--surface)" stroke="var(--border)" />
      <text x={461} y={84} textAnchor="middle" dominantBaseline="central" fontSize={16.5} fontWeight={700} fill="var(--accent)">
        {info.name}
      </text>
      <text x={461} y={110} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={600} fill="var(--fg-muted)">
        {info.fullName}
      </text>

      {rnaClass === 'm-RNA' && (
        <g>
          <rect x={364} y={142} width={194} height={64} rx={10} fill="var(--accent-soft)" stroke="var(--accent)" />
          <text x={461} y={164} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--fg)">
            5&apos;- A U G  G C U -3&apos;
          </text>
          <text x={461} y={190} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fill="var(--accent)">
            Coded message tape
          </text>
          <text x={461} y={248} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fill="var(--fg)">
            DNA code to ribosome
          </text>
        </g>
      )}

      {rnaClass === 'r-RNA' && (
        <g>
          <ellipse cx={461} cy={165} rx={80} ry={26} fill="var(--success-soft)" stroke="var(--fwd)" strokeWidth={1.8} />
          <text x={461} y={165} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--fwd)">
            Ribosome Core
          </text>
          <ellipse cx={461} cy={212} rx={76} ry={19} fill="var(--surface-raised)" stroke="var(--fwd)" strokeWidth={1.5} />
          <text x={461} y={212} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={600} fill="var(--fg)">
            r-RNA + Protein
          </text>
          <text x={461} y={258} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fill="var(--fg)">
            Forges peptide bonds
          </text>
        </g>
      )}

      {rnaClass === 't-RNA' && (
        <g>
          <rect x={403} y={136} width={116} height={30} rx={8} fill="var(--caution-soft)" stroke="var(--ox)" strokeWidth={1.6} />
          <text x={461} y={151} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--ox)">
            Amino Acid
          </text>
          <path d="M 461 168 L 461 232 M 426 202 L 496 202" stroke="var(--field-b)" strokeWidth={4} strokeLinecap="round" />
          <text x={461} y={260} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fill="var(--fg)">
            Adaptor matching m-RNA
          </text>
        </g>
      )}

      <rect x={362} y={292} width={198} height={60} rx={10} fill="var(--surface-raised)" stroke="var(--border)" />
      <text x={461} y={314} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--fg)">
        Protein Synthesis
      </text>
      <text x={461} y={338} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fill="var(--fg-muted)">
        Blueprint stored in DNA
      </text>

      <text x={SVG_W / 2} y={400} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={600} fill="var(--fg-muted)">
        Toggle Hairpin Self-Folding to pair intra-strand A=U and G≡C
      </text>
    </svg>
  )
}

function Mode3FingerprintSvg({
  caseId,
  cellSource,
}: {
  caseId: FingerprintCaseId
  cellSource: CellSourceId
}) {
  const fpCase = getFingerprintCase(caseId)
  const cell = CELL_SOURCE_OPTIONS.find((c) => c.id === cellSource) ?? CELL_SOURCE_OPTIONS[0]
  const laneXs = [36, 174, 312, 450]
  const laneW = 114
  const primarySet = new Set(fpCase.lanes[0].bands)

  return (
    <svg
      viewBox={`0 0 ${SVG_W} ${SVG_H}`}
      role="img"
      aria-label={`DNA fingerprinting gel for ${fpCase.label} from ${cell.label}: ${fpCase.verdict}`}
      className={styles.svg}
      data-testid="fingerprint-stage-svg"
    >
      <rect x={14} y={10} width={332} height={28} rx={14} fill="var(--success-soft)" />
      <text x={180} y={24} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--success)">
        {`DNA Profile: ${fpCase.label}`}
      </text>

      <rect x={364} y={10} width={222} height={28} rx={14} fill="var(--accent-soft)" />
      <text x={475} y={24} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--accent)">
        {`Source: ${cell.label}`}
      </text>

      <rect x={14} y={46} width={572} height={334} rx={12} fill="var(--surface-raised)" stroke="var(--border)" strokeWidth={1.2} />

      {/* Horizontal alignment guides for reference bands */}
      {fpCase.lanes[0].bands.map((b) => {
        const y = 108 + b * 2.15
        return (
          <line
            key={`guide-${b}`}
            x1={36}
            y1={y}
            x2={564}
            y2={y}
            stroke="var(--border)"
            strokeWidth={1}
            strokeDasharray="4 4"
          />
        )
      })}

      {/* 4 Gel Lanes */}
      {fpCase.lanes.map((lane, idx) => {
        const lx = laneXs[idx]
        const cx = lx + laneW / 2
        return (
          <g key={lane.id}>
            <text
              x={cx}
              y={74}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={15.5}
              fontWeight={700}
              fill={lane.isMatch ? 'var(--success)' : 'var(--fg)'}
            >
              {lane.label}
            </text>
            <rect
              x={lx}
              y={94}
              width={laneW}
              height={240}
              rx={8}
              fill="var(--surface)"
              stroke={lane.isMatch ? 'var(--success)' : 'var(--border)'}
              strokeWidth={lane.isMatch ? 1.8 : 1.2}
            />
            {lane.bands.map((b) => {
              const by = 108 + b * 2.15
              const matchesPrimary = primarySet.has(b) && lane.isMatch
              return (
                <rect
                  key={`${lane.id}-${b}`}
                  x={lx + 14}
                  y={by - 4}
                  width={laneW - 28}
                  height={8}
                  rx={4}
                  fill={matchesPrimary ? 'var(--success)' : 'var(--accent)'}
                />
              )
            })}
            <text
              x={cx}
              y={354}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={15.5}
              fontWeight={700}
              fill={lane.isMatch ? 'var(--success)' : 'var(--fg-muted)'}
            >
              {idx === 0 ? cell.label : lane.isMatch ? 'Match' : 'No match'}
            </text>
          </g>
        )
      })}

      <text x={SVG_W / 2} y={400} textAnchor="middle" dominantBaseline="central" fontSize={15.5} fontWeight={700} fill="var(--success)">
        {fpCase.verdict}
      </text>
    </svg>
  )
}

/**
 * Flagship interactive Simulation for Class 12 Unit 10 Section 10.5 (Nucleic Acids).
 */
export function NucleicAcidBuilderAndDuplexLab({ reducedMotion: _reducedMotion }: SimulationProps) {
  const [mode, setMode] = useState<LabMode>('builder')

  // Mode 1 state
  const [kind, setKind] = useState<NucleicAcidKind>('DNA')
  const [stage, setStage] = useState<BuilderStage>('nucleotide')
  const [base1, setBase1] = useState<BaseSymbol>('A')
  const [base2, setBase2] = useState<BaseSymbol>('G')

  // Mode 2 state
  const [templateBases, setTemplateBases] = useState<DnaBaseSymbol[]>(['A', 'G', 'T', 'C', 'G', 'A'])
  const [showRungDetails, setShowRungDetails] = useState(true)
  const [unzipPercent, setUnzipPercent] = useState(0)

  // Mode 3 state
  const [subMode, setSubMode] = useState<Mode3SubMode>('rna')
  const [rnaClass, setRnaClass] = useState<RnaClassId>('m-RNA')
  const [hairpinFold, setHairpinFold] = useState(true)
  const [fpCaseId, setFpCaseId] = useState<FingerprintCaseId>('forensic')
  const [cellSource, setCellSource] = useState<CellSourceId>('blood')

  const allowedBases = useMemo(() => allowedBasesFor(kind), [kind])
  const builderState = useMemo(
    () => evaluateBuilderState(kind, stage, base1, base2),
    [kind, stage, base1, base2],
  )
  const duplex = useMemo(
    () => evaluateDnaDuplex(templateBases, unzipPercent),
    [templateBases, unzipPercent],
  )
  const activeRnaInfo = useMemo(
    () => RNA_CLASS_INFOS.find((r) => r.id === rnaClass) ?? RNA_CLASS_INFOS[0],
    [rnaClass],
  )
  const activeFpCase = useMemo(() => getFingerprintCase(fpCaseId), [fpCaseId])
  const activeCellSource = useMemo(
    () => CELL_SOURCE_OPTIONS.find((c) => c.id === cellSource) ?? CELL_SOURCE_OPTIONS[0],
    [cellSource],
  )

  const handleKindChange = (nextKind: NucleicAcidKind) => {
    setKind(nextKind)
    setBase1((prev) => normalizeBaseForKind(prev, nextKind))
    setBase2((prev) => normalizeBaseForKind(prev, nextKind))
  }

  const handleCycleTemplateBase = (posIndex: number) => {
    setTemplateBases((prev) => prev.map((b, i) => (i === posIndex ? cycleDnaBase(b) : b)))
  }

  const liveSummary =
    mode === 'builder'
      ? `${builderState.title}. ${builderState.c2DiffNote}. ${builderState.linkageSummary}`
      : mode === 'duplex'
        ? `${duplex.templateStrand5to3} paired with ${duplex.complementStrand3to5}. ${duplex.atPairCount} A=T pairs, ${duplex.gcPairCount} G≡C pairs, ${duplex.totalHydrogenBonds} hydrogen bonds. ${duplex.replicationStatus}.`
        : subMode === 'rna'
          ? `${activeRnaInfo.name} (${activeRnaInfo.fullName}): ${activeRnaInfo.cellularRole} ${hairpinFold ? 'Hairpin folded.' : 'Unfolded single strand.'}`
          : `${activeFpCase.title}. Cell source: ${activeCellSource.tissue}. ${activeFpCase.verdict}.`

  return (
    <div className={styles.root} data-testid="nucleic-acid-builder-and-duplex-lab">
      <div className={styles.twoZone}>
        <div className={styles.visualCol}>
          <div className={styles.stageCard}>
            <div className={styles.stageHeader}>
              <span className={styles.stageLabel}>
                {mode === 'builder'
                  ? 'Nucleotide & Backbone Stage'
                  : mode === 'duplex'
                    ? 'DNA Duplex & Self-Duplication Stage'
                    : subMode === 'rna'
                      ? 'RNA Single-Strand Folding Stage'
                      : 'DNA Fingerprinting Gel Stage'}
              </span>
              <span
                className={`${styles.stageBadge} ${
                  mode === 'duplex' && unzipPercent === 100
                    ? styles.stageBadgeSuccess
                    : mode === 'builder' && kind === 'RNA'
                      ? styles.stageBadgeCaution
                      : ''
                }`}
                data-testid="lab-status-badge"
              >
                {mode === 'builder'
                  ? `${kind} | ${builderState.stageSpec.shortLabel}`
                  : mode === 'duplex'
                    ? `${duplex.totalHydrogenBonds} H-bonds`
                    : subMode === 'rna'
                      ? `${rnaClass} | ${hairpinFold ? 'Hairpin' : 'Linear'}`
                      : activeCellSource.label}
              </span>
            </div>

            {mode === 'builder' && <BuilderStageSvg state={builderState} />}
            {mode === 'duplex' && <DuplexStageSvg duplex={duplex} showDetails={showRungDetails} />}
            {mode === 'rna-fingerprint' && subMode === 'rna' && (
              <Mode3RnaSvg rnaClass={rnaClass} hairpinFold={hairpinFold} />
            )}
            {mode === 'rna-fingerprint' && subMode === 'fingerprint' && (
              <Mode3FingerprintSvg caseId={fpCaseId} cellSource={cellSource} />
            )}
          </div>
        </div>

        <div className={styles.readoutCol}>
          {mode === 'builder' && (
            <>
              <h4 className={styles.panelTitle} data-testid="lab-panel-title">
                {builderState.title}
              </h4>
              <p className={styles.sequenceBanner} data-testid="lab-sugar-readout">
                {`${builderState.sugar.name} (${builderState.sugar.unicode})`}
              </p>
              <div className={styles.readoutGrid}>
                <div className={styles.readoutCard}>
                  <span className={styles.readoutKey}>C-2&apos; Structural Difference</span>
                  <p className={styles.readoutValue} data-testid="lab-c2-diff">
                    {builderState.c2DiffNote}
                  </p>
                </div>
                <div className={styles.readoutCard}>
                  <span className={styles.readoutKey}>Base Ring Class</span>
                  <p className={styles.readoutValue} data-testid="lab-base-class">
                    {builderState.stage === 'sugar'
                      ? `Allowed bases in ${kind}: ${allowedBases.join(', ')}`
                      : builderState.stage === 'dinucleotide'
                        ? `5' ${builderState.base1.symbol} (${builderState.base1.ringClass}) & 3' ${builderState.base2.symbol} (${builderState.base2.ringClass})`
                        : `${builderState.base1.name} (${builderState.base1.symbol}): ${builderState.base1.ringDescription}`}
                  </p>
                </div>
                <div className={styles.readoutCard}>
                  <span className={styles.readoutKey}>Linkage &amp; Chain Polarity</span>
                  <p className={styles.readoutValue} data-testid="lab-linkage-summary">
                    {builderState.linkageSummary}
                  </p>
                </div>
              </div>
            </>
          )}

          {mode === 'duplex' && (
            <>
              <h4 className={styles.panelTitle} data-testid="lab-panel-title">
                Antiparallel Complementary DNA Duplex
              </h4>
              <p className={styles.sequenceBanner} data-testid="lab-duplex-sequences">
                {`Template:   ${duplex.templateStrand5to3}\nComplement: ${duplex.complementStrand3to5}`}
              </p>
              <div className={styles.readoutGrid}>
                <div className={styles.readoutCard}>
                  <span className={styles.readoutKey}>Base-Pair &amp; H-Bond Count</span>
                  <p className={styles.readoutValue} data-testid="lab-hbond-counts">
                    {`A=T pairs: ${duplex.atPairCount} (×2) | G≡C pairs: ${duplex.gcPairCount} (×3) | Total: ${duplex.totalHydrogenBonds} H-bonds`}
                  </p>
                </div>
                <div className={styles.readoutCard}>
                  <span className={styles.readoutKey}>Replication Status</span>
                  <p className={styles.readoutValue} data-testid="lab-replication-status">
                    {duplex.replicationStatus}
                  </p>
                </div>
                <div className={styles.readoutCard}>
                  <span className={styles.readoutKey}>Uniform Helix Width</span>
                  <p className={styles.readoutValue}>{duplex.widthUniformityNote}</p>
                </div>
              </div>
            </>
          )}

          {mode === 'rna-fingerprint' && subMode === 'rna' && (
            <>
              <h4 className={styles.panelTitle} data-testid="lab-panel-title">
                {`${activeRnaInfo.name} (${activeRnaInfo.fullName})`}
              </h4>
              <p className={styles.sequenceBanner} data-testid="lab-rna-alphabet">
                {`RNA bases: A, G, C, U (Uracil replaces Thymine)`}
              </p>
              <div className={styles.readoutGrid}>
                <div className={styles.readoutCard}>
                  <span className={styles.readoutKey}>Cellular Function</span>
                  <p className={styles.readoutValue} data-testid="lab-rna-role">
                    {activeRnaInfo.cellularRole}
                  </p>
                </div>
                <div className={styles.readoutCard}>
                  <span className={styles.readoutKey}>Secondary Structure</span>
                  <p className={styles.readoutValue}>
                    {hairpinFold
                      ? 'Single-stranded helix folded back onto itself via intra-strand A=U and G≡C pairs.'
                      : activeRnaInfo.structureNote}
                  </p>
                </div>
              </div>
            </>
          )}

          {mode === 'rna-fingerprint' && subMode === 'fingerprint' && (
            <>
              <h4 className={styles.panelTitle} data-testid="lab-panel-title">
                {activeFpCase.title}
              </h4>
              <p className={styles.highlightBanner} data-testid="lab-fp-verdict">
                {activeFpCase.verdict}
              </p>
              <div className={styles.readoutGrid}>
                <div className={styles.readoutCard}>
                  <span className={styles.readoutKey}>Cell-Source Invariance</span>
                  <p className={styles.readoutValue} data-testid="lab-fp-cell-invariance">
                    {`Sampled from ${activeCellSource.tissue}: identical DNA base sequence across every nucleated cell; cannot be altered by any known treatment.`}
                  </p>
                </div>
                <div className={styles.readoutCard}>
                  <span className={styles.readoutKey}>Pattern Analysis</span>
                  <p className={styles.readoutValue}>{activeFpCase.explanation}</p>
                </div>
              </div>
            </>
          )}

          <p className={styles.srOnly} aria-live="polite" data-testid="lab-live-summary">
            {liveSummary}
          </p>
        </div>
      </div>

      <SimulationControls>
        <div className={styles.controlsRoot}>
          <div className={styles.controlRow}>
            <div className={styles.controlGroup}>
              <span className={styles.groupLabel}>Lab Mode</span>
              <Segmented<LabMode> label="Lab Mode" options={LAB_MODES} value={mode} onChange={setMode} />
            </div>

            {mode === 'builder' && (
              <div className={styles.controlGroup}>
                <span className={styles.groupLabel}>Nucleic Acid Type</span>
                <Segmented<NucleicAcidKind>
                  label="Nucleic Acid Type"
                  options={KIND_OPTIONS}
                  value={kind}
                  onChange={handleKindChange}
                />
              </div>
            )}

            {mode === 'rna-fingerprint' && (
              <div className={styles.controlGroup}>
                <span className={styles.groupLabel}>Module View</span>
                <Segmented<Mode3SubMode>
                  label="Module View"
                  options={MODE3_SUBMODES}
                  value={subMode}
                  onChange={setSubMode}
                />
              </div>
            )}
          </div>

          {mode === 'builder' && (
            <>
              <div className={styles.controlRow}>
                <div className={styles.controlGroup} role="group" aria-label="Assembly stage">
                  <span className={styles.groupLabel}>Assembly Stage</span>
                  <div className={styles.buttonWrap}>
                    {BUILDER_STAGES.map((s) => {
                      const active = s.id === stage
                      return (
                        <Button
                          key={s.id}
                          variant="secondary"
                          aria-pressed={active}
                          className={`${styles.optionButton} ${active ? styles.pressed : ''}`}
                          onClick={() => setStage(s.id)}
                        >
                          {s.label}
                        </Button>
                      )
                    })}
                  </div>
                </div>
              </div>

              <div className={styles.controlRow}>
                <div className={styles.controlGroup} role="group" aria-label="Base 1 selection">
                  <span className={styles.groupLabel}>
                    {stage === 'dinucleotide' ? "Base 1 (5' Nucleotide)" : 'Nitrogenous Base'}
                  </span>
                  <div className={styles.buttonWrap}>
                    {allowedBases.map((sym) => {
                      const detail = getBaseDetail(sym)
                      const active = detail.symbol === builderState.base1.symbol
                      return (
                        <Button
                          key={`b1-${sym}`}
                          variant="secondary"
                          disabled={stage === 'sugar'}
                          aria-pressed={active}
                          className={`${styles.optionButton} ${active && stage !== 'sugar' ? styles.pressed : ''}`}
                          onClick={() => setBase1(sym)}
                        >
                          {`${detail.symbol} (${detail.name})`}
                        </Button>
                      )
                    })}
                  </div>
                </div>

                {stage === 'dinucleotide' && (
                  <div className={styles.controlGroup} role="group" aria-label="Base 2 selection">
                    <span className={styles.groupLabel}>Base 2 (3&apos; Nucleotide)</span>
                    <div className={styles.buttonWrap}>
                      {allowedBases.map((sym) => {
                        const detail = getBaseDetail(sym)
                        const active = detail.symbol === builderState.base2.symbol
                        return (
                          <Button
                            key={`b2-${sym}`}
                            variant="secondary"
                            aria-pressed={active}
                            className={`${styles.optionButton} ${active ? styles.pressed : ''}`}
                            onClick={() => setBase2(sym)}
                          >
                            {`${detail.symbol} (${detail.name})`}
                          </Button>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {mode === 'duplex' && (
            <>
              <div className={styles.controlRow}>
                <div className={styles.controlGroup} role="group" aria-label="Strand presets">
                  <span className={styles.groupLabel}>Template Presets</span>
                  <div className={styles.buttonWrap}>
                    {DNA_STRAND_PRESETS.map((p) => (
                      <Button
                        key={p.id}
                        variant="secondary"
                        className={styles.optionButton}
                        onClick={() => setTemplateBases([...p.bases])}
                      >
                        {p.label}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className={styles.controlGroup} role="group" aria-label="Edit 5 to 3 template bases">
                  <span className={styles.groupLabel}>Click Any Position to Cycle Base (5&apos; → 3&apos;)</span>
                  <div className={styles.buttonWrap}>
                    {templateBases.map((b, idx) => (
                      <Button
                        key={`pos-${idx}`}
                        variant="secondary"
                        aria-label={`Position ${idx + 1} base ${b}, click to cycle`}
                        className={styles.baseCyclerButton}
                        onClick={() => handleCycleTemplateBase(idx)}
                      >
                        {`${idx + 1}:${b}`}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>

              <div className={styles.controlRow}>
                <Toggle
                  label="Show H-bonds & Purine/Pyrimidine Rungs"
                  checked={showRungDetails}
                  onChange={setShowRungDetails}
                />
                <div className={styles.sliderWrap}>
                  <Slider
                    label="Self-Duplication Unzipping"
                    min={0}
                    max={100}
                    step={5}
                    unit="%"
                    value={unzipPercent}
                    onChange={setUnzipPercent}
                  />
                </div>
              </div>
            </>
          )}

          {mode === 'rna-fingerprint' && subMode === 'rna' && (
            <div className={styles.controlRow}>
              <div className={styles.controlGroup}>
                <span className={styles.groupLabel}>RNA Functional Class</span>
                <Segmented<RnaClassId>
                  label="RNA Functional Class"
                  options={RNA_CLASS_OPTIONS}
                  value={rnaClass}
                  onChange={setRnaClass}
                />
              </div>
              <Toggle
                label="Hairpin Self-Folding (A=U, G≡C)"
                checked={hairpinFold}
                onChange={setHairpinFold}
              />
            </div>
          )}

          {mode === 'rna-fingerprint' && subMode === 'fingerprint' && (
            <div className={styles.controlRow}>
              <div className={styles.controlGroup}>
                <span className={styles.groupLabel}>DNA Fingerprinting Case</span>
                <Segmented<FingerprintCaseId>
                  label="DNA Fingerprinting Case"
                  options={FINGERPRINT_CASES.map((c) => ({ value: c.id, label: c.label }))}
                  value={fpCaseId}
                  onChange={setFpCaseId}
                />
              </div>

              <div className={styles.controlGroup}>
                <span className={styles.groupLabel}>Cell Tissue Source</span>
                <Segmented<CellSourceId>
                  label="Cell Tissue Source"
                  options={CELL_SOURCE_OPTIONS.map((c) => ({ value: c.id, label: c.label }))}
                  value={cellSource}
                  onChange={setCellSource}
                />
              </div>
            </div>
          )}
        </div>
      </SimulationControls>
    </div>
  )
}
