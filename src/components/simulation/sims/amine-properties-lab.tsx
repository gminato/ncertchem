'use client'

import { useState } from 'react'
import { Button, Segmented, Slider } from '@/components/controls'
import { SimulationControls } from '@/components/simulation/Simulation'
import type { SimulationProps } from '@/components/simulation/registry'
import {
  BP_PRESET_TEMPS_K,
  BP_TEMP_MAX_K,
  BP_TEMP_MIN_K,
  EN_NITROGEN,
  EN_OXYGEN,
  ROOM_TEMP_K,
  SOLUBILITY_COMPOUNDS,
  boilingSummary,
  getFilteredTable92Compounds,
  getSolubilityEntry,
  getTable92Compound,
  phaseAtTemperature,
  solubilitySummary,
  type AmineSimMode,
  type AnilineStorageState,
  type BoilingFilterId,
  type SolubilityCompound,
  type SolubilityCompoundId,
  type Table92Compound,
  type Table92CompoundId,
} from '@/lib/chem/c12-u9-s3-physical'
import styles from './amine-properties-lab.module.css'

const MODE_OPTIONS = [
  { value: 'boiling', label: 'Boiling Point & Pure Liquid' },
  { value: 'solubility', label: 'Water Solubility & Polarity' },
] as const satisfies readonly { value: AmineSimMode; label: string }[]

const FILTER_OPTIONS = [
  { value: 'all', label: 'All 5 (72-74 u)' },
  { value: 'isomeric-amines', label: 'Isomeric Amines Only (73 u)' },
] as const satisfies readonly { value: BoilingFilterId; label: string }[]

const ANILINE_STORAGE_OPTIONS = [
  { value: 'fresh', label: 'Freshly distilled' },
  { value: 'air-stored', label: 'Stored in air (atmospheric oxidation)' },
] as const satisfies readonly { value: AnilineStorageState; label: string }[]

function chartBarLabel(id: Table92CompoundId): string {
  switch (id) {
    case 'butan-1-amine':
      return '1° n-C₄H₉NH₂'
    case 'n-ethylethanamine':
      return '2° (C₂H₅)₂NH'
    case 'n-n-dimethylethanamine':
      return '3° C₂H₅N(CH₃)₂'
    case '2-methylbutane':
      return 'Alkane (72 u)'
    case 'butan-1-ol':
      return 'Alcohol (74 u)'
  }
}

function chamberTokenLabel(compound: Table92Compound): string {
  switch (compound.id) {
    case 'butan-1-amine':
      return 'R-NH₂'
    case 'n-ethylethanamine':
      return 'R₂NH'
    case 'n-n-dimethylethanamine':
      return 'R₃N'
    case '2-methylbutane':
      return 'C₅H₁₂'
    case 'butan-1-ol':
      return 'R-OH'
  }
}

function BoilingChamberSvg({
  compound,
  temperatureK,
  reducedMotion,
}: {
  compound: Table92Compound
  temperatureK: number
  reducedMotion: boolean
}) {
  const phase = phaseAtTemperature(compound, temperatureK)
  const isVapour = phase.isVapour
  const token = chamberTokenLabel(compound)
  const isOH = compound.forceKind === 'h-bond-oh'
  const isNH = compound.forceKind === 'h-bond-nh'
  const isDipole = compound.forceKind === 'dipole'

  // Deterministic subtle thermal shift when liquid
  const jitter = reducedMotion || isVapour ? 0 : Math.round((temperatureK - BP_TEMP_MIN_K) / 35)

  // 4 molecule center positions: clustered inside liquid below meniscus, or dispersed upwards in vapour
  const positions: [number, number][] = isVapour
    ? [
        [136, 120],
        [364, 108],
        [198, 212],
        [388, 224],
      ]
    : [
        [152 - jitter, 198],
        [348 + jitter, 198],
        [152 + jitter, 294],
        [348 - jitter, 294],
      ]

  const strokeColor = isOH
    ? 'var(--atom-o)'
    : isNH
      ? 'var(--atom-n)'
      : isDipole
        ? 'var(--dipole)'
        : 'var(--fg-muted)'

  const fillColor = isOH
    ? 'var(--caution-soft)'
    : isNH
      ? 'var(--accent-soft)'
      : 'var(--surface-raised)'

  return (
    <svg
      viewBox="0 0 520 380"
      role="img"
      aria-label={`Pure liquid interaction chamber for ${compound.name} at ${temperatureK} K (${phase.state})`}
      className={styles.svgScene}
    >
      {/* Header */}
      <text x={20} y={28} fontSize={16} fontWeight={700} fill="var(--fg)">
        {compound.name} ({compound.formulaUnicode})
      </text>
      <rect
        x={380}
        y={10}
        width={122}
        height={28}
        rx={14}
        fill={isVapour ? 'var(--caution-soft)' : 'var(--accent-soft)'}
        stroke={isVapour ? 'var(--caution)' : 'var(--accent)'}
        strokeWidth={1.3}
      />
      <text
        x={441}
        y={29}
        textAnchor="middle"
        fontSize={15}
        fontWeight={700}
        fill={isVapour ? 'var(--caution)' : 'var(--accent)'}
      >
        {isVapour ? 'VAPOUR' : 'LIQUID'}
      </text>

      {/* Glass vessel */}
      <rect
        x={22}
        y={48}
        width={476}
        height={294}
        rx={14}
        fill="var(--surface-raised)"
        stroke="var(--glass-wall)"
        strokeWidth={2}
      />

      {/* Liquid region */}
      <rect
        x={24}
        y={isVapour ? 298 : 132}
        width={472}
        height={isVapour ? 42 : 208}
        rx={12}
        fill="var(--liquid)"
        fillOpacity={isVapour ? 0.25 : 0.48}
      />
      <line
        x1={24}
        y1={isVapour ? 298 : 132}
        x2={496}
        y2={isVapour ? 298 : 132}
        stroke="var(--liquid-edge)"
        strokeWidth={2}
        strokeDasharray={isVapour ? '5 4' : undefined}
      />
      <text x={40} y={isVapour ? 324 : 118} fontSize={15} fill="var(--fg-muted)">
        {isVapour ? 'Liquid boiled away' : `Liquid phase (T = ${temperatureK} K < ${compound.printedBp} K)`}
      </text>

      {/* Intermolecular H-bonds when liquid */}
      {!isVapour && (isOH || isNH) ? (
        <g
          stroke={isOH ? 'var(--atom-o)' : 'var(--accent)'}
          strokeWidth={isOH ? 3.2 : 2.8}
          strokeDasharray="6 4"
          strokeLinecap="round"
        >
          {/* Horizontal bridges */}
          <line x1={212} y1={198} x2={288} y2={198} />
          <line x1={212} y1={294} x2={288} y2={294} />
          {/* Vertical cross-links: present for 1° amine (2 donors) and alcohol, absent for 2° amine (1 donor) */}
          {compound.donorsPerMolecule === 2 || isOH ? (
            <>
              <line x1={152} y1={226} x2={152} y2={266} />
              <line x1={348} y1={226} x2={348} y2={266} />
            </>
          ) : null}
        </g>
      ) : null}

      {/* Weak dipole lines for 3° amine in liquid */}
      {!isVapour && isDipole ? (
        <g stroke="var(--dipole)" strokeWidth={2} strokeDasharray="3 5">
          <line x1={212} y1={198} x2={288} y2={198} />
          <line x1={212} y1={294} x2={288} y2={294} />
        </g>
      ) : null}

      {/* Vapour upward arrows */}
      {isVapour ? (
        <g stroke="var(--caution)" strokeWidth={2} strokeLinecap="round">
          <line x1={136} y1={90} x2={136} y2={66} />
          <polyline points="129,74 136,66 143,74" fill="none" />
          <line x1={364} y1={78} x2={364} y2={58} />
          <polyline points="357,66 364,58 371,66" fill="none" />
          <line x1={288} y1={174} x2={288} y2={148} />
          <polyline points="281,156 288,148 295,156" fill="none" />
        </g>
      ) : null}

      {/* 4 Molecule nodes */}
      {positions.map(([cx, cy], idx) => (
        <g key={`mol-${idx}`}>
          {isDipole && !isVapour ? (
            <ellipse
              cx={cx}
              cy={cy}
              rx={64}
              ry={34}
              fill="none"
              stroke="var(--dipole)"
              strokeWidth={1.3}
              strokeDasharray="4 4"
            />
          ) : null}
          <rect
            x={cx - 56}
            y={cy - 24}
            width={112}
            height={48}
            rx={14}
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth={2.2}
          />
          <text x={cx} y={cy + 6} textAnchor="middle" fontSize={16} fontWeight={700} fill="var(--fg)">
            {token}
          </text>
          {/* Partial charges for polar molecules */}
          {isOH || isNH ? (
            <>
              <text x={cx - 42} y={cy - 30} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--delta-minus)">
                δ⁻
              </text>
              <text x={cx + 42} y={cy - 30} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--delta-plus)">
                δ⁺
              </text>
            </>
          ) : null}
          {/* Lone pair dots on N or O */}
          {compound.acceptorsPerMolecule > 0 ? (
            <g>
              <circle cx={cx - 5} cy={cy - 16} r={2.3} fill="var(--lone-pair-edge)" />
              <circle cx={cx + 5} cy={cy - 16} r={2.3} fill="var(--lone-pair-edge)" />
            </g>
          ) : null}
        </g>
      ))}

      {/* Footer note */}
      <text x={260} y={368} textAnchor="middle" fontSize={15} fill="var(--fg-muted)">
        {isVapour
          ? `Thermal energy overcomes intermolecular attractions (T ≥ ${compound.printedBp} K).`
          : isOH
            ? 'Strongest O-H···O bridges (EN O = 3.5) hold the liquid tightly.'
            : compound.donorsPerMolecule === 2
              ? '2 N-H donors + 1 lone pair weave a dense 2D N-H···N network.'
              : compound.donorsPerMolecule === 1
                ? '1 N-H donor forms sparser chains than a primary amine.'
                : isDipole
                  ? '0 N-H donors: zero self H-bonds, only weak C-N dipole attractions.'
                  : 'Nonpolar alkane: weak van der Waals dispersion forces only.'}
      </text>
    </svg>
  )
}

function BoilingChartSvg({
  compounds,
  selectedId,
  temperatureK,
}: {
  compounds: readonly Table92Compound[]
  selectedId: Table92CompoundId
  temperatureK: number
}) {
  const rows = [...compounds].reverse()
  const left = 152
  const right = 374
  const span = right - left
  const topY = 58
  const rowPitch = rows.length === 3 ? 76 : 52
  const barH = 30
  const axisY = topY + rows.length * rowPitch + 6

  const xOf = (t: number) => left + ((t - BP_TEMP_MIN_K) / (BP_TEMP_MAX_K - BP_TEMP_MIN_K)) * span
  const markerX = xOf(temperatureK)
  const ticks = [280, 310, 340, 370, 400]

  return (
    <svg
      viewBox="0 0 440 380"
      role="img"
      aria-label={`Table 9.2 boiling point comparison chart at ${temperatureK} K`}
      className={styles.svgScene}
    >
      <text x={16} y={26} fontSize={16} fontWeight={700} fill="var(--fg)">
        Table 9.2 Boiling Points (K)
      </text>
      <text x={424} y={26} textAnchor="end" fontSize={15} fontWeight={700} fill="var(--heat)">
        T = {temperatureK} K
      </text>

      <rect x={12} y={40} width={416} height={304} rx={12} fill="var(--surface-raised)" stroke="var(--border)" />

      {/* Grid ticks */}
      {ticks.map((tk) => {
        const tx = xOf(tk)
        return (
          <g key={`ct-${tk}`}>
            <line x1={tx} y1={topY - 8} x2={tx} y2={axisY} stroke="var(--border)" strokeDasharray="3 3" />
            <text x={tx} y={axisY + 20} textAnchor="middle" fontSize={15} fill="var(--fg-muted)">
              {tk}
            </text>
          </g>
        )
      })}
      <line x1={left} y1={axisY} x2={right + 16} y2={axisY} stroke="var(--fg-muted)" strokeWidth={1.5} />

      {/* Bars */}
      {rows.map((c, idx) => {
        const y = topY + idx * rowPitch
        const barW = Math.max(12, xOf(c.bpK) - left)
        const isSelected = c.id === selectedId
        const isBoiled = temperatureK >= c.bpK
        const stroke =
          c.forceKind === 'h-bond-oh'
            ? 'var(--atom-o)'
            : c.forceKind === 'h-bond-nh'
              ? 'var(--atom-n)'
              : c.forceKind === 'dipole'
                ? 'var(--dipole)'
                : 'var(--fg-muted)'

        return (
          <g key={c.id}>
            <text
              x={left - 10}
              y={y + 21}
              textAnchor="end"
              fontSize={15}
              fontWeight={isSelected ? 700 : 500}
              fill={isSelected ? 'var(--accent)' : 'var(--fg)'}
            >
              {chartBarLabel(c.id)}
            </text>
            <rect
              x={left}
              y={y}
              width={barW}
              height={barH}
              rx={6}
              fill={isSelected ? 'var(--accent-soft)' : 'var(--surface)'}
              fillOpacity={isBoiled ? 0.55 : 1}
              stroke={isSelected ? 'var(--accent)' : stroke}
              strokeWidth={isSelected ? 2.8 : 1.6}
            />
            <text x={left + barW + 6} y={y + 21} fontSize={15} fontWeight={700} fill="var(--fg)">
              {c.printedBp}
            </text>
          </g>
        )
      })}

      {/* Live movable temperature marker line */}
      <line
        x1={markerX}
        y1={topY - 12}
        x2={markerX}
        y2={axisY}
        stroke="var(--heat)"
        strokeWidth={2.5}
      />
      <polygon points={`${markerX - 6},${topY - 12} ${markerX + 6},${topY - 12} ${markerX},${topY - 2}`} fill="var(--heat)" />

      <text x={220} y={368} textAnchor="middle" fontSize={15} fill="var(--fg-muted)">
        Bars left of T are vapour; bars right of T remain liquid.
      </text>
    </svg>
  )
}

function SolubilityChamberSvg({
  compound,
  anilineStorage,
}: {
  compound: SolubilityCompound
  anilineStorage: AnilineStorageState
}) {
  const isAniline = compound.id === 'aniline'
  const isAlcohol = compound.heteroatom === 'O'
  const isTertiary = compound.id === 'n-n-dimethylethanamine'

  // Hydrophobic zone dimensions scale with hydrophobicLevel (1..4)
  const shellW = isAniline
    ? 128
    : compound.hydrophobicLevel === 1
      ? 82
      : compound.hydrophobicLevel === 3
        ? 168
        : 226
  const shellH = isAniline
    ? 112
    : compound.hydrophobicLevel === 1
      ? 58
      : compound.hydrophobicLevel === 3
        ? 98
        : 132
  const headX = isAniline ? 314 : compound.hydrophobicLevel === 4 ? 326 : 292
  const headY = 204
  const shellX = isAniline ? headX - 160 : headX - 36 - shellW

  return (
    <svg
      viewBox="0 0 520 380"
      role="img"
      aria-label={`Water hydration view for ${compound.name}`}
      className={styles.svgScene}
    >
      <text x={20} y={28} fontSize={16} fontWeight={700} fill="var(--fg)">
        {compound.name} ({compound.formulaUnicode}) in H₂O
      </text>

      <rect x={16} y={42} width={488} height={298} rx={12} fill="var(--surface-raised)" stroke="var(--border)" />

      {/* Aqueous background tint */}
      <rect x={18} y={44} width={484} height={294} rx={10} fill="var(--liquid)" fillOpacity={0.22} />

      {/* Hydrophobic exclusion shell */}
      <rect
        x={Math.max(28, shellX)}
        y={headY - shellH / 2}
        width={shellW}
        height={shellH}
        rx={shellH / 2}
        fill="var(--highlight)"
        stroke="var(--ox)"
        strokeWidth={1.8}
        strokeDasharray="6 4"
      />
      <text
        x={Math.max(28, shellX) + shellW / 2}
        y={headY + shellH / 2 + 22}
        textAnchor="middle"
        fontSize={15}
        fontWeight={600}
        fill="var(--caution)"
      >
        {compound.hydrophobicLevel === 1
          ? 'Small alkyl tail'
          : isAniline
            ? 'Hydrophobic phenyl ring'
            : `Hydrophobic ${compound.carbonCount}-C tail`}
      </text>

      {/* Hydrocarbon skeleton inside shell */}
      {isAniline ? (
        <g>
          {/* Benzene ring centered at (headX - 96, headY) */}
          <polygon
            points={`${headX - 132},${headY - 20} ${headX - 96},${headY - 40} ${headX - 60},${headY - 20} ${headX - 60},${headY + 20} ${headX - 96},${headY + 40} ${headX - 132},${headY + 20}`}
            fill="var(--surface)"
            stroke="var(--fg)"
            strokeWidth={2.5}
          />
          <circle cx={headX - 96} cy={headY} r={22} fill="none" stroke="var(--fg)" strokeWidth={1.8} strokeDasharray="5 3" />
          <line x1={headX - 60} y1={headY} x2={headX - 22} y2={headY} stroke="var(--fg)" strokeWidth={2.6} />
        </g>
      ) : (
        <g>
          <text
            x={Math.max(28, shellX) + shellW / 2}
            y={headY + 6}
            textAnchor="middle"
            fontSize={16}
            fontWeight={700}
            fill="var(--fg)"
          >
            {compound.id === 'methanamine'
              ? 'CH₃'
              : compound.id === 'ethanamine'
                ? 'C₂H₅'
                : compound.id === 'butan-1-amine' || compound.id === 'butan-1-ol'
                  ? 'CH₃(CH₂)₃'
                  : compound.id === 'n-n-dimethylethanamine'
                    ? 'C₂H₅, (CH₃)₂'
                    : 'CH₃(CH₂)₅'}
          </text>
          <line
            x1={Math.max(28, shellX) + shellW - 6}
            y1={headY}
            x2={headX - 22}
            y2={headY}
            stroke="var(--fg)"
            strokeWidth={2.6}
          />
        </g>
      )}

      {/* Polar head atom (N or O) */}
      <circle
        cx={headX}
        cy={headY}
        r={22}
        fill="var(--surface)"
        stroke={isAlcohol ? 'var(--atom-o)' : 'var(--atom-n)'}
        strokeWidth={2.5}
      />
      <text
        x={headX}
        y={headY + 6}
        textAnchor="middle"
        fontSize={18}
        fontWeight={700}
        fill={isAlcohol ? 'var(--atom-o)' : 'var(--atom-n)'}
      >
        {compound.heteroatom}
      </text>
      {/* Lone pair dots */}
      <circle cx={headX - 5} cy={headY - 26} r={2.5} fill="var(--lone-pair-edge)" />
      <circle cx={headX + 5} cy={headY - 26} r={2.5} fill="var(--lone-pair-edge)" />

      {/* Top H2O donating O-H···N (or O-H···O) to lone pair */}
      <line
        x1={headX}
        y1={headY - 34}
        x2={headX}
        y2={headY - 82}
        stroke={isAlcohol ? 'var(--atom-o)' : 'var(--accent)'}
        strokeWidth={isAlcohol ? 3.2 : 2.8}
        strokeDasharray="5 4"
      />
      <rect x={headX - 34} y={headY - 116} width={68} height={32} rx={16} fill="var(--surface)" stroke="var(--atom-o)" strokeWidth={1.8} />
      <text x={headX} y={headY - 94} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--fg)">
        H₂O
      </text>
      <text x={headX + 44} y={headY - 56} fontSize={15} fontWeight={600} fill={isAlcohol ? 'var(--atom-o)' : 'var(--accent)'}>
        {isAlcohol ? 'O-H···O' : 'O-H···N'}
      </text>

      {/* Right H donor (for 1° amines and alcohol) */}
      {compound.donorsToWater >= 1 ? (
        <g>
          <line x1={headX + 22} y1={headY} x2={headX + 50} y2={headY} stroke="var(--fg)" strokeWidth={2.4} />
          <text x={headX + 62} y={headY + 6} textAnchor="middle" fontSize={16} fontWeight={700} fill="var(--fg)">
            H
          </text>
          <line
            x1={headX + 74}
            y1={headY}
            x2={headX + 112}
            y2={headY}
            stroke={isAlcohol ? 'var(--atom-o)' : 'var(--accent)'}
            strokeWidth={isAlcohol ? 3.2 : 2.8}
            strokeDasharray="5 4"
          />
          <rect x={headX + 114} y={headY - 16} width={66} height={32} rx={16} fill="var(--surface)" stroke="var(--atom-o)" strokeWidth={1.8} />
          <text x={headX + 147} y={headY + 6} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--fg)">
            H₂O
          </text>
        </g>
      ) : null}

      {/* Bottom H donor (for 1° amines with 2 N-H donors) */}
      {compound.donorsToWater >= 2 ? (
        <g>
          <line x1={headX} y1={headY + 22} x2={headX} y2={headY + 48} stroke="var(--fg)" strokeWidth={2.4} />
          <text x={headX} y={headY + 66} textAnchor="middle" fontSize={16} fontWeight={700} fill="var(--fg)">
            H
          </text>
          <line
            x1={headX}
            y1={headY + 72}
            x2={headX}
            y2={headY + 98}
            stroke="var(--accent)"
            strokeWidth={2.8}
            strokeDasharray="5 4"
          />
          <rect x={headX - 34} y={headY + 100} width={68} height={30} rx={15} fill="var(--surface)" stroke="var(--atom-o)" strokeWidth={1.8} />
          <text x={headX} y={headY + 120} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--fg)">
            H₂O
          </text>
        </g>
      ) : null}

      {/* Note for 3° amine steric crowding */}
      {isTertiary ? (
        <text x={headX + 104} y={headY + 6} textAnchor="middle" fontSize={15} fill="var(--fg-muted)">
          0 N-H donors
        </text>
      ) : null}

      {/* Aniline sample vial inset showing atmospheric oxidation colour */}
      {isAniline ? (
        <g>
          <rect x={28} y={54} width={174} height={74} rx={10} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.4} />
          {/* Sample vial silhouette */}
          <rect x={42} y={66} width={28} height={48} rx={6} fill="var(--glass-fill)" stroke="var(--glass-wall)" strokeWidth={1.6} />
          <rect
            x={44}
            y={82}
            width={24}
            height={30}
            rx={4}
            fill={anilineStorage === 'fresh' ? 'var(--sol-clear)' : 'var(--glass-amber)'}
            fillOpacity={anilineStorage === 'fresh' ? 0.5 : 0.88}
          />
          <text x={82} y={84} fontSize={15} fontWeight={700} fill="var(--fg)">
            Aniline vial
          </text>
          <text
            x={82}
            y={106}
            fontSize={15}
            fontWeight={600}
            fill={anilineStorage === 'fresh' ? 'var(--fg-muted)' : 'var(--ox)'}
          >
            {anilineStorage === 'fresh' ? 'Colourless' : 'Amber-brown'}
          </text>
        </g>
      ) : null}

      <text x={260} y={366} textAnchor="middle" fontSize={15} fill="var(--fg-muted)">
        {compound.solubilityTierLabel}
      </text>
    </svg>
  )
}

function SolubilityAnalyticsSvg({ compound }: { compound: SolubilityCompound }) {
  const isO = compound.heteroatom === 'O'
  const gaugeW = Math.round((compound.waterSolubilityPct / 100) * 356)

  return (
    <svg
      viewBox="0 0 440 380"
      role="img"
      aria-label={`Electronegativity and water solubility gauge for ${compound.name}`}
      className={styles.svgScene}
    >
      <text x={16} y={26} fontSize={16} fontWeight={700} fill="var(--fg)">
        Polarity &amp; Solubility Metrics
      </text>

      {/* Section 1: Electronegativity comparison (N 3.0 vs O 3.5) */}
      <rect x={12} y={40} width={416} height={114} rx={12} fill="var(--surface-raised)" stroke="var(--border)" />
      <text x={26} y={66} fontSize={15} fontWeight={700} fill="var(--fg)">
        Heteroatom electronegativity (Pauling)
      </text>

      <text x={26} y={102} fontSize={15} fontWeight={!isO ? 700 : 500} fill={!isO ? 'var(--atom-n)' : 'var(--fg-muted)'}>
        N ({EN_NITROGEN.toFixed(1)})
      </text>
      <rect
        x={96}
        y={84}
        width={216}
        height={24}
        rx={6}
        fill={!isO ? 'var(--accent-soft)' : 'var(--surface)'}
        stroke="var(--atom-n)"
        strokeWidth={!isO ? 2.4 : 1.3}
      />
      <text x={324} y={102} fontSize={15} fontWeight={!isO ? 700 : 500} fill={!isO ? 'var(--atom-n)' : 'var(--fg-muted)'}>
        Amine
      </text>

      <text x={26} y={138} fontSize={15} fontWeight={isO ? 700 : 500} fill={isO ? 'var(--atom-o)' : 'var(--fg-muted)'}>
        O ({EN_OXYGEN.toFixed(1)})
      </text>
      <rect
        x={96}
        y={120}
        width={254}
        height={24}
        rx={6}
        fill={isO ? 'var(--caution-soft)' : 'var(--surface)'}
        stroke="var(--atom-o)"
        strokeWidth={isO ? 2.4 : 1.3}
      />
      <text x={360} y={138} fontSize={15} fontWeight={isO ? 700 : 500} fill={isO ? 'var(--atom-o)' : 'var(--fg-muted)'}>
        Alcohol
      </text>

      {/* Section 2: H-bond accounting with H2O */}
      <rect x={12} y={168} width={202} height={74} rx={12} fill="var(--surface-raised)" stroke="var(--border)" />
      <text x={113} y={194} textAnchor="middle" fontSize={15} fill="var(--fg-muted)">
        Donors to H₂O
      </text>
      <text x={113} y={226} textAnchor="middle" fontSize={20} fontWeight={700} fill="var(--fg)">
        {compound.donorsToWater}
      </text>

      <rect x={226} y={168} width={202} height={74} rx={12} fill="var(--surface-raised)" stroke="var(--border)" />
      <text x={327} y={194} textAnchor="middle" fontSize={15} fill="var(--fg-muted)">
        Acceptors from H₂O
      </text>
      <text x={327} y={226} textAnchor="middle" fontSize={20} fontWeight={700} fill="var(--fg)">
        {compound.acceptorsFromWater}
      </text>

      {/* Section 3: Qualitative Water Solubility gauge */}
      <rect x={12} y={256} width={416} height={110} rx={12} fill="var(--surface-raised)" stroke="var(--border)" />
      <text x={26} y={282} fontSize={15} fontWeight={700} fill="var(--fg)">
        Qualitative water solubility
      </text>
      <rect x={26} y={294} width={388} height={24} rx={12} fill="var(--surface)" stroke="var(--border)" />
      <rect
        x={28}
        y={296}
        width={Math.max(24, gaugeW)}
        height={20}
        rx={10}
        fill={isO ? 'var(--atom-o)' : compound.waterSolubilityPct >= 50 ? 'var(--accent)' : 'var(--caution)'}
        fillOpacity={0.78}
      />
      <text x={26} y={348} fontSize={15} fontWeight={600} fill="var(--success)">
        Organic solvents (alcohol, ether, benzene): Soluble
      </text>
    </svg>
  )
}

export function AminePropertiesLab({ reducedMotion }: SimulationProps) {
  const [mode, setMode] = useState<AmineSimMode>('boiling')
  const [filter, setFilter] = useState<BoilingFilterId>('all')
  const [bpCompoundId, setBpCompoundId] = useState<Table92CompoundId>('butan-1-amine')
  const [temperatureK, setTemperatureK] = useState<number>(ROOM_TEMP_K)

  const [solCompoundId, setSolCompoundId] = useState<SolubilityCompoundId>('methanamine')
  const [anilineStorage, setAnilineStorage] = useState<AnilineStorageState>('fresh')

  const filteredCompounds = getFilteredTable92Compounds(filter)
  const activeBpCompound = filteredCompounds.some((c) => c.id === bpCompoundId)
    ? getTable92Compound(bpCompoundId)
    : getTable92Compound('butan-1-amine')

  const activeSolCompound = getSolubilityEntry(solCompoundId)
  const phase = phaseAtTemperature(activeBpCompound, temperatureK)

  const handleFilterChange = (nextFilter: BoilingFilterId) => {
    setFilter(nextFilter)
    if (nextFilter === 'isomeric-amines' && !getTable92Compound(bpCompoundId).isIsomericAmine) {
      setBpCompoundId('butan-1-amine')
    }
  }

  const liveSummary =
    mode === 'boiling'
      ? boilingSummary(activeBpCompound, temperatureK, filter)
      : solubilitySummary(activeSolCompound, anilineStorage)

  return (
    <div className={styles.sim}>
      <SimulationControls>
        <div className={styles.controlsRow}>
          <Segmented label="Lab mode" options={MODE_OPTIONS} value={mode} onChange={setMode} />
          {mode === 'boiling' ? (
            <Segmented
              label="Compound filter"
              options={FILTER_OPTIONS}
              value={filter}
              onChange={handleFilterChange}
            />
          ) : null}
          {mode === 'solubility' && activeSolCompound.id === 'aniline' ? (
            <Segmented
              label="Aniline storage condition"
              options={ANILINE_STORAGE_OPTIONS}
              value={anilineStorage}
              onChange={setAnilineStorage}
            />
          ) : null}
        </div>

        {mode === 'boiling' ? (
          <>
            <div className={styles.compoundPicker}>
              <span className={styles.pickerLabel}>Table 9.2 compound</span>
              <div role="radiogroup" aria-label="Table 9.2 compound" className={styles.chipGroup}>
                {filteredCompounds.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    role="radio"
                    aria-checked={activeBpCompound.id === c.id}
                    className={styles.chip}
                    onClick={() => setBpCompoundId(c.id)}
                  >
                    {c.name} ({c.formulaUnicode})
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.sliderGroup}>
              <div className={styles.sliderWrap}>
                <Slider
                  label="Temperature"
                  min={BP_TEMP_MIN_K}
                  max={BP_TEMP_MAX_K}
                  step={0.5}
                  value={temperatureK}
                  onChange={setTemperatureK}
                  format={(v) => `${v} K`}
                />
              </div>
              <div className={styles.presetRow}>
                {BP_PRESET_TEMPS_K.map((preset) => (
                  <Button
                    key={preset}
                    variant={temperatureK === preset ? 'primary' : 'secondary'}
                    onClick={() => setTemperatureK(preset)}
                  >
                    {preset === ROOM_TEMP_K ? '298 K (Room Temp)' : `${preset} K`}
                  </Button>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className={styles.compoundPicker}>
            <span className={styles.pickerLabel}>Compound for water solubility</span>
            <div role="radiogroup" aria-label="Compound for water solubility" className={styles.chipGroup}>
              {SOLUBILITY_COMPOUNDS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  role="radio"
                  aria-checked={activeSolCompound.id === c.id}
                  className={styles.chip}
                  onClick={() => setSolCompoundId(c.id)}
                >
                  {c.name} ({c.shortLabel})
                </button>
              ))}
            </div>
          </div>
        )}
      </SimulationControls>

      <div className={styles.stageGrid}>
        <div className={styles.panelCard}>
          {mode === 'boiling' ? (
            <BoilingChamberSvg
              compound={activeBpCompound}
              temperatureK={temperatureK}
              reducedMotion={reducedMotion}
            />
          ) : (
            <SolubilityChamberSvg compound={activeSolCompound} anilineStorage={anilineStorage} />
          )}
        </div>
        <div className={styles.panelCard}>
          {mode === 'boiling' ? (
            <BoilingChartSvg
              compounds={filteredCompounds}
              selectedId={activeBpCompound.id}
              temperatureK={temperatureK}
            />
          ) : (
            <SolubilityAnalyticsSvg compound={activeSolCompound} />
          )}
        </div>
      </div>

      {mode === 'boiling' ? (
        <div className={styles.readout}>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Compound &amp; class</span>
            <span className={styles.statValue}>
              {activeBpCompound.name} ({activeBpCompound.formulaUnicode}), {activeBpCompound.compoundClass},{' '}
              {activeBpCompound.molarMass} u
            </span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Table 9.2 b.p. &amp; phase at {temperatureK} K</span>
            <span className={styles.statValue}>
              {activeBpCompound.printedBp} K: {phase.isVapour ? 'Gas / Vapour' : 'Liquid'}
            </span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Pure-liquid H-bond accounting</span>
            <span className={styles.statValue}>
              {activeBpCompound.donorsPerMolecule} {activeBpCompound.donorsPerMolecule === 1 ? 'donor' : 'donors'},{' '}
              {activeBpCompound.acceptorsPerMolecule}{' '}
              {activeBpCompound.acceptorsPerMolecule === 1 ? 'acceptor' : 'acceptors'}
            </span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Dominant intermolecular force</span>
            <span className={styles.statValue}>{activeBpCompound.dominantForce}</span>
          </div>
        </div>
      ) : (
        <div className={styles.readout}>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Compound &amp; class</span>
            <span className={styles.statValue}>
              {activeSolCompound.name} ({activeSolCompound.formulaUnicode}), {activeSolCompound.compoundClass}
            </span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Water solubility &amp; EN</span>
            <span className={styles.statValue}>
              {activeSolCompound.solubilityTierLabel} (EN {activeSolCompound.heteroatom} ={' '}
              {activeSolCompound.electronegativity.toFixed(1)})
            </span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>State, odour &amp; storage</span>
            <span className={styles.statValue}>
              {activeSolCompound.id === 'aniline'
                ? anilineStorage === 'fresh'
                  ? 'Freshly distilled: colourless liquid'
                  : 'Stored in air: darkens (amber-brown) due to atmospheric oxidation'
                : activeSolCompound.stateAndOdourNote}
            </span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Dominant hydration factor</span>
            <span className={styles.statValue}>{activeSolCompound.dominantForce}</span>
          </div>
        </div>
      )}

      <p aria-live="polite" className={styles.srOnly}>
        {liveSummary}
      </p>
    </div>
  )
}
