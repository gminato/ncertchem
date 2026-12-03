'use client'

import React, { useRef, useState } from 'react'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  lerp,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
} from '@/components/animations/c12-unit6/scrolly-motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'
import type { NomenclatureEntry, StructureSpec } from '@/lib/chem/c12-u7-s2-nomenclature'
import { SMath } from '@/lib/stable-math'
import { MoleculeDiagram } from '../nomenclature/MoleculeDiagram'
import { getAlcoholPhenolSteps, type AlcoholPhenolStepSpec } from './steps'

export interface AlcoholPhenolNamingProps {
  step: number
  reducedMotion: boolean
}

const W = 560
const H = 440
const STEPS = getAlcoholPhenolSteps()

interface DiagramLayout {
  scale: number
  points: Map<string, { x: number; y: number }>
  locants: { id: string; locant: number; bx: number; by: number; px: number; py: number }[]
}

function computeDiagramLayout(
  structure: StructureSpec,
  cx: number,
  cy: number,
  maxWidth: number,
  maxHeight: number,
  maxScale: number,
  showNumbering: boolean
): DiagramLayout {
  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity

  for (const a of structure.atoms) {
    const padX = a.label ? 0.82 : showNumbering && a.locant !== undefined ? 0.78 : 0.35
    const padY = a.label ? 0.68 : showNumbering && a.locant !== undefined ? 0.78 : 0.35
    minX = Math.min(minX, a.x - padX)
    maxX = Math.max(maxX, a.x + padX)
    minY = Math.min(minY, a.y - padY)
    maxY = Math.max(maxY, a.y + padY)
  }

  const spanX = Math.max(1.4, maxX - minX)
  const spanY = Math.max(1.1, maxY - minY)
  const scale = Math.max(16, Math.min(maxScale, maxWidth / spanX, maxHeight / spanY))
  const midX = (minX + maxX) / 2
  const midY = (minY + maxY) / 2

  const points = new Map<string, { x: number; y: number }>()
  const locants: DiagramLayout['locants'] = []

  for (const a of structure.atoms) {
    const px = cx + (a.x - midX) * scale
    const py = cy + (a.y - midY) * scale
    points.set(a.id, { x: px, y: py })
    if (showNumbering && a.locant !== undefined) {
      const angleRad = ((a.locantAngle ?? -90) * Math.PI) / 180
      const offset = a.label ? Math.max(24, scale * 0.52) : Math.max(20, scale * 0.42)
      locants.push({
        id: a.id,
        locant: a.locant,
        bx: px + offset * SMath.cos(angleRad),
        by: py + offset * SMath.sin(angleRad),
        px,
        py,
      })
    }
  }

  locants.sort((a, b) => a.locant - b.locant)
  return { scale, points, locants }
}

function AnimatedMolecule({
  structure,
  cx,
  cy,
  maxWidth,
  maxHeight,
  maxScale,
  showNumbering,
  progress,
  pulseWave,
  reducedMotion,
  spotlight,
  cardBg = 'var(--surface-raised)',
}: {
  structure: StructureSpec
  cx: number
  cy: number
  maxWidth: number
  maxHeight: number
  maxScale: number
  showNumbering: boolean
  progress: number
  pulseWave: number
  reducedMotion: boolean
  spotlight: boolean
  cardBg?: string
}) {
  const layout = computeDiagramLayout(structure, cx, cy, maxWidth, maxHeight, maxScale, showNumbering)
  const n = layout.locants.length
  const stagger = n > 1 ? 0.38 / (n - 1) : 0

  return (
    <g>
      {spotlight &&
        structure.atoms.map((a) => {
          const pt = layout.points.get(a.id)
          if (!pt) return null
          if (a.role === 'functional') {
            return (
              <circle
                key={`sp-fn-${a.id}`}
                cx={pt.x}
                cy={pt.y}
                r={15 + (reducedMotion ? 0 : 2.2 * pulseWave)}
                fill="var(--atom-o)"
                fillOpacity={0.14}
                stroke="var(--atom-o)"
                strokeWidth={2}
              />
            )
          }
          if (a.locant === 1) {
            return (
              <circle
                key={`sp-c1-${a.id}`}
                cx={pt.x}
                cy={pt.y}
                r={14 + (reducedMotion ? 0 : 2 * pulseWave)}
                fill="var(--accent)"
                fillOpacity={0.14}
                stroke="var(--accent)"
                strokeWidth={2}
              />
            )
          }
          return null
        })}

      <MoleculeDiagram
        structure={structure}
        cx={cx}
        cy={cy}
        maxWidth={maxWidth}
        maxHeight={maxHeight}
        maxScale={maxScale}
        showNumbering={showNumbering}
      />

      {showNumbering &&
        !reducedMotion &&
        layout.locants.map((loc, i) => {
          const revealP = smooth01(segmentProgress(progress, 0.12 + i * stagger, 0.34 + i * stagger))
          const pulseRing = spotlight && loc.locant === 1
          return (
            <g key={`anim-loc-${loc.id}`}>
              {revealP < 0.999 && (
                <circle
                  cx={loc.bx}
                  cy={loc.by}
                  r={13.5}
                  fill={cardBg}
                  opacity={1 - revealP}
                />
              )}
              {revealP > 0.02 && revealP < 0.98 && (
                <circle
                  cx={loc.bx}
                  cy={loc.by}
                  r={lerp(18, 11.5, revealP)}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth={2.2}
                  opacity={SMath.sin(revealP * Math.PI)}
                />
              )}
              {pulseRing && progress >= 0.95 && (
                <circle
                  cx={loc.bx}
                  cy={loc.by}
                  r={13 + 2.2 * pulseWave}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth={1.8}
                  opacity={0.7 - 0.25 * pulseWave}
                />
              )}
            </g>
          )
        })}
    </g>
  )
}

function HorizontalCard({
  y,
  h,
  entry,
  note,
  progress,
  pulseWave,
  reducedMotion,
  isSelected,
  dimmed,
  spotlight,
  onSelect,
}: {
  y: number
  h: number
  entry: NomenclatureEntry
  note: string
  progress: number
  pulseWave: number
  reducedMotion: boolean
  isSelected: boolean
  dimmed: boolean
  spotlight: boolean
  onSelect: () => void
}) {
  const enterP = smooth01(segmentProgress(progress, 0.04, 0.55))
  const badgeP = smooth01(segmentProgress(progress, 0.48, 0.92))
  const dy = reducedMotion ? 0 : lerp(6, 0, enterP)

  return (
    <g
      className={motionStyles.clickable}
      opacity={enterP * (dimmed ? 0.48 : 1)}
      transform={`translate(0, ${dy})`}
      role="button"
      tabIndex={0}
      aria-pressed={isSelected}
      aria-label={`Inspect ${entry.iupacName}`}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect()
        }
      }}
    >
      <rect
        x={20}
        y={y}
        width={520}
        height={h}
        rx={12}
        fill="var(--surface-raised)"
        stroke={isSelected ? 'var(--accent)' : 'var(--border)'}
        strokeWidth={isSelected ? 2 : 1.2}
      />
      <AnimatedMolecule
        structure={entry.structure}
        cx={145}
        cy={y + h / 2}
        maxWidth={210}
        maxHeight={h - 24}
        maxScale={54}
        showNumbering
        progress={progress}
        pulseWave={pulseWave}
        reducedMotion={reducedMotion}
        spotlight={spotlight || isSelected}
      />
      <line x1={270} y1={y + 18} x2={270} y2={y + h - 18} stroke="var(--border)" strokeWidth={1} />
      <text x={288} y={y + 34} fontSize={15} fill="var(--fg-muted)" fontFamily="var(--font-sans)">
        {entry.condensedFormula}
      </text>
      <text x={288} y={y + 64} fontSize={16} fill="var(--fg)" fontFamily="var(--font-sans)">
        Common: <tspan fontWeight={600}>{entry.commonName ?? 'Not listed'}</tspan>
      </text>
      <text
        x={288}
        y={y + 96}
        fontSize={18}
        fontWeight={700}
        fill="var(--accent)"
        fontFamily="var(--font-sans)"
        opacity={badgeP}
      >
        {entry.iupacName}
      </text>
      <text
        x={288}
        y={y + 126}
        fontSize={15}
        fill="var(--fg-muted)"
        fontFamily="var(--font-sans)"
        opacity={badgeP}
      >
        {note}
      </text>
      {!reducedMotion && (
        <line
          x1={250}
          y1={y + 90}
          x2={282}
          y2={y + 90}
          stroke="var(--accent)"
          strokeWidth={1.8}
          strokeDasharray="4 4"
          className={motionStyles.flowDash}
          opacity={badgeP * 0.75}
        />
      )}
    </g>
  )
}

function StepSimple({
  spec,
  progress,
  pulseWave,
  reducedMotion,
  activeCard,
  spotlight,
  onSelect,
}: {
  spec: AlcoholPhenolStepSpec
  progress: number
  pulseWave: number
  reducedMotion: boolean
  activeCard: number | null
  spotlight: boolean
  onSelect: (idx: number) => void
}) {
  return (
    <>
      <HorizontalCard
        y={54}
        h={154}
        entry={spec.entries[0]}
        note="methane - e + ol"
        progress={progress}
        pulseWave={pulseWave}
        reducedMotion={reducedMotion}
        isSelected={activeCard === 0}
        dimmed={activeCard !== null && activeCard !== 0}
        spotlight={spotlight}
        onSelect={() => onSelect(0)}
      />
      <HorizontalCard
        y={222}
        h={158}
        entry={spec.entries[1]}
        note="-OH on C-2 -> propan-2-ol"
        progress={reducedMotion ? 1 : segmentProgress(progress, 0.14, 1)}
        pulseWave={pulseWave}
        reducedMotion={reducedMotion}
        isSelected={activeCard === 1}
        dimmed={activeCard !== null && activeCard !== 1}
        spotlight={spotlight}
        onSelect={() => onSelect(1)}
      />
    </>
  )
}

function StepBranched({
  spec,
  progress,
  pulseWave,
  reducedMotion,
  spotlight,
}: {
  spec: AlcoholPhenolStepSpec
  progress: number
  pulseWave: number
  reducedMotion: boolean
  spotlight: boolean
}) {
  const entry = spec.entries[0]
  const cardP = smooth01(segmentProgress(progress, 0, 0.45))
  const textP = smooth01(segmentProgress(progress, 0.45, 0.92))

  return (
    <>
      <rect
        x={24}
        y={54}
        width={512}
        height={210}
        rx={12}
        fill="var(--surface-raised)"
        stroke={spotlight ? 'var(--accent)' : 'var(--border)'}
        strokeWidth={spotlight ? 1.8 : 1.2}
        opacity={cardP}
      />
      <AnimatedMolecule
        structure={entry.structure}
        cx={280}
        cy={158}
        maxWidth={360}
        maxHeight={166}
        maxScale={62}
        showNumbering
        progress={progress}
        pulseWave={pulseWave}
        reducedMotion={reducedMotion}
        spotlight={spotlight}
      />
      <rect
        x={24}
        y={278}
        width={512}
        height={112}
        rx={12}
        fill="var(--surface-raised)"
        stroke="var(--border)"
        strokeWidth={1.2}
        opacity={cardP}
      />
      <text x={44} y={308} fontSize={16} fill="var(--fg-muted)" fontFamily="var(--font-sans)" opacity={textP}>
        Formula: <tspan fill="var(--fg)" fontWeight={600}>{entry.condensedFormula}</tspan>
      </text>
      <text x={290} y={308} fontSize={16} fill="var(--fg-muted)" fontFamily="var(--font-sans)" opacity={textP}>
        Common: <tspan fill="var(--fg)" fontWeight={600}>{entry.commonName}</tspan>
      </text>
      <text x={44} y={346} fontSize={21} fontWeight={700} fill="var(--accent)" fontFamily="var(--font-sans)" opacity={textP}>
        IUPAC: {entry.iupacName}
      </text>
      <text x={44} y={374} fontSize={15} fill="var(--fwd)" fontWeight={600} fontFamily="var(--font-sans)" opacity={textP}>
        3 C parent carrying -OH; methyl branch sits at C-2
      </text>
    </>
  )
}

function StepPolyhydric({
  spec,
  progress,
  pulseWave,
  reducedMotion,
  activeCard,
  spotlight,
  onSelect,
}: {
  spec: AlcoholPhenolStepSpec
  progress: number
  pulseWave: number
  reducedMotion: boolean
  activeCard: number | null
  spotlight: boolean
  onSelect: (idx: number) => void
}) {
  return (
    <>
      <HorizontalCard
        y={54}
        h={154}
        entry={spec.entries[0]}
        note="Keep -e before -diol"
        progress={progress}
        pulseWave={pulseWave}
        reducedMotion={reducedMotion}
        isSelected={activeCard === 0}
        dimmed={activeCard !== null && activeCard !== 0}
        spotlight={spotlight}
        onSelect={() => onSelect(0)}
      />
      <HorizontalCard
        y={222}
        h={158}
        entry={spec.entries[1]}
        note="Keep -e before -triol"
        progress={reducedMotion ? 1 : segmentProgress(progress, 0.14, 1)}
        pulseWave={pulseWave}
        reducedMotion={reducedMotion}
        isSelected={activeCard === 1}
        dimmed={activeCard !== null && activeCard !== 1}
        spotlight={spotlight}
        onSelect={() => onSelect(1)}
      />
    </>
  )
}

function StepCyclic({
  spec,
  progress,
  pulseWave,
  reducedMotion,
  activeCard,
  spotlight,
  onSelect,
}: {
  spec: AlcoholPhenolStepSpec
  progress: number
  pulseWave: number
  reducedMotion: boolean
  activeCard: number | null
  spotlight: boolean
  onSelect: (idx: number) => void
}) {
  const [cycHex, methCycPent] = spec.entries
  const cards = [
    { x: 20, entry: cycHex, subtitle: '6 C ring, -OH at C-1' },
    { x: 290, entry: methCycPent, subtitle: 'C-1 at -OH -> 2 < 5' },
  ]
  return (
    <>
      {cards.map(({ x, entry, subtitle }, idx) => {
        const cardP = smooth01(segmentProgress(progress, idx * 0.12, 0.62 + idx * 0.12))
        const labelP = smooth01(segmentProgress(progress, 0.45 + idx * 0.1, 0.94))
        const isSelected = activeCard === idx
        const dimmed = activeCard !== null && !isSelected
        const dy = reducedMotion ? 0 : lerp(6, 0, cardP)

        return (
          <g
            key={entry.id}
            className={motionStyles.clickable}
            opacity={cardP * (dimmed ? 0.48 : 1)}
            transform={`translate(0, ${dy})`}
            role="button"
            tabIndex={0}
            aria-pressed={isSelected}
            aria-label={`Inspect ${entry.iupacName}`}
            onClick={() => onSelect(idx)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onSelect(idx)
              }
            }}
          >
            <rect
              x={x}
              y={56}
              width={250}
              height={324}
              rx={12}
              fill="var(--surface-raised)"
              stroke={isSelected ? 'var(--accent)' : 'var(--border)'}
              strokeWidth={isSelected ? 2 : 1.2}
            />
            <AnimatedMolecule
              structure={entry.structure}
              cx={x + 125}
              cy={182}
              maxWidth={210}
              maxHeight={184}
              maxScale={52}
              showNumbering
              progress={reducedMotion ? 1 : segmentProgress(progress, idx * 0.1, 0.95)}
              pulseWave={pulseWave}
              reducedMotion={reducedMotion}
              spotlight={spotlight || isSelected}
            />
            <text
              x={x + 125}
              y={308}
              textAnchor="middle"
              fontSize={18}
              fontWeight={700}
              fill="var(--accent)"
              fontFamily="var(--font-sans)"
              opacity={labelP}
            >
              {entry.iupacName}
            </text>
            <text
              x={x + 125}
              y={336}
              textAnchor="middle"
              fontSize={15}
              fill="var(--fg-muted)"
              fontFamily="var(--font-sans)"
              opacity={labelP}
            >
              {subtitle}
            </text>
            <text
              x={x + 125}
              y={362}
              textAnchor="middle"
              fontSize={15}
              fill="var(--fg-muted)"
              fontFamily="var(--font-sans)"
              opacity={labelP}
            >
              Formula: {entry.condensedFormula}
            </text>
          </g>
        )
      })}
    </>
  )
}

function StepCresols({
  spec,
  progress,
  pulseWave,
  reducedMotion,
  activeCard,
  spotlight,
  onSelect,
}: {
  spec: AlcoholPhenolStepSpec
  progress: number
  pulseWave: number
  reducedMotion: boolean
  activeCard: number | null
  spotlight: boolean
  onSelect: (idx: number) => void
}) {
  const [phenol, ortho, meta, para] = spec.entries
  const isomers = [
    { x: 20, entry: ortho, rel: 'ortho (1,2)' },
    { x: 196, entry: meta, rel: 'meta (1,3)' },
    { x: 372, entry: para, rel: 'para (1,4)' },
  ]
  const topP = smooth01(segmentProgress(progress, 0, 0.42))

  return (
    <>
      <g opacity={topP}>
        <rect
          x={20}
          y={52}
          width={520}
          height={102}
          rx={12}
          fill="var(--surface-raised)"
          stroke="var(--border)"
          strokeWidth={1.2}
        />
        <MoleculeDiagram
          structure={phenol.structure}
          cx={84}
          cy={103}
          maxWidth={96}
          maxHeight={82}
          maxScale={28}
          showNumbering={false}
        />
        <text x={156} y={84} fontSize={17} fontWeight={700} fill="var(--fg)" fontFamily="var(--font-sans)">
          Phenol ({phenol.condensedFormula})
        </text>
        <text x={156} y={110} fontSize={15} fill="var(--accent)" fontWeight={600} fontFamily="var(--font-sans)">
          Accepted in both Common and IUPAC systems
        </text>
        <text x={156} y={134} fontSize={15} fill="var(--fg-muted)" fontFamily="var(--font-sans)">
          C-1 is -OH; o, m, p map to locants 2, 3, 4
        </text>
      </g>

      {isomers.map(({ x, entry, rel }, idx) => {
        const cardP = smooth01(segmentProgress(progress, 0.2 + idx * 0.14, 0.72 + idx * 0.14))
        const isSelected = activeCard === idx
        const dimmed = activeCard !== null && !isSelected
        const dy = reducedMotion ? 0 : lerp(6, 0, cardP)

        return (
          <g
            key={entry.id}
            className={motionStyles.clickable}
            opacity={cardP * (dimmed ? 0.48 : 1)}
            transform={`translate(0, ${dy})`}
            role="button"
            tabIndex={0}
            aria-pressed={isSelected}
            aria-label={`Inspect ${entry.iupacName}, ${rel}`}
            onClick={() => onSelect(idx)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onSelect(idx)
              }
            }}
          >
            <rect
              x={x}
              y={168}
              width={168}
              height={222}
              rx={12}
              fill="var(--surface-raised)"
              stroke={isSelected ? 'var(--accent)' : 'var(--border)'}
              strokeWidth={isSelected ? 2 : 1.2}
            />
            <text
              x={x + 84}
              y={192}
              textAnchor="middle"
              fontSize={15}
              fontWeight={600}
              fill={isSelected ? 'var(--accent)' : 'var(--fg-muted)'}
              fontFamily="var(--font-sans)"
            >
              {rel}
            </text>
            <AnimatedMolecule
              structure={entry.structure}
              cx={x + 84}
              cy={264}
              maxWidth={146}
              maxHeight={112}
              maxScale={34}
              showNumbering={false}
              progress={progress}
              pulseWave={pulseWave}
              reducedMotion={reducedMotion}
              spotlight={spotlight || isSelected}
            />
            <text
              x={x + 84}
              y={346}
              textAnchor="middle"
              fontSize={16}
              fontWeight={600}
              fill="var(--fg)"
              fontFamily="var(--font-sans)"
            >
              {entry.commonName}
            </text>
            <text
              x={x + 84}
              y={374}
              textAnchor="middle"
              fontSize={16}
              fontWeight={700}
              fill="var(--accent)"
              fontFamily="var(--font-sans)"
            >
              {entry.iupacName}
            </text>
          </g>
        )
      })}
    </>
  )
}

function StepBenzenediols({
  spec,
  progress,
  pulseWave,
  reducedMotion,
  activeCard,
  spotlight,
  onSelect,
}: {
  spec: AlcoholPhenolStepSpec
  progress: number
  pulseWave: number
  reducedMotion: boolean
  activeCard: number | null
  spotlight: boolean
  onSelect: (idx: number) => void
}) {
  const cols = [
    { x: 20, entry: spec.entries[0], loc: '1,2-disubstituted' },
    { x: 196, entry: spec.entries[1], loc: '1,3-disubstituted' },
    { x: 372, entry: spec.entries[2], loc: '1,4-disubstituted' },
  ]
  return (
    <>
      {cols.map(({ x, entry, loc }, idx) => {
        const cardP = smooth01(segmentProgress(progress, idx * 0.13, 0.65 + idx * 0.13))
        const isSelected = activeCard === idx
        const dimmed = activeCard !== null && !isSelected
        const dy = reducedMotion ? 0 : lerp(6, 0, cardP)

        return (
          <g
            key={entry.id}
            className={motionStyles.clickable}
            opacity={cardP * (dimmed ? 0.48 : 1)}
            transform={`translate(0, ${dy})`}
            role="button"
            tabIndex={0}
            aria-pressed={isSelected}
            aria-label={`Inspect ${entry.iupacName}`}
            onClick={() => onSelect(idx)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onSelect(idx)
              }
            }}
          >
            <rect
              x={x}
              y={56}
              width={168}
              height={330}
              rx={12}
              fill="var(--surface-raised)"
              stroke={isSelected ? 'var(--accent)' : 'var(--border)'}
              strokeWidth={isSelected ? 2 : 1.2}
            />
            <text
              x={x + 84}
              y={82}
              textAnchor="middle"
              fontSize={15}
              fill={isSelected ? 'var(--accent)' : 'var(--fg-muted)'}
              fontFamily="var(--font-sans)"
            >
              {loc}
            </text>
            <AnimatedMolecule
              structure={entry.structure}
              cx={x + 84}
              cy={186}
              maxWidth={148}
              maxHeight={164}
              maxScale={40}
              showNumbering
              progress={reducedMotion ? 1 : segmentProgress(progress, idx * 0.1, 0.95)}
              pulseWave={pulseWave}
              reducedMotion={reducedMotion}
              spotlight={spotlight || isSelected}
            />
            <text
              x={x + 84}
              y={298}
              textAnchor="middle"
              fontSize={16}
              fontWeight={600}
              fill="var(--fg)"
              fontFamily="var(--font-sans)"
            >
              {entry.commonName}
            </text>
            {entry.commonAlt ? (
              <text
                x={x + 84}
                y={322}
                textAnchor="middle"
                fontSize={15}
                fill="var(--fg-muted)"
                fontFamily="var(--font-sans)"
              >
                (or {entry.commonAlt})
              </text>
            ) : null}
            <text
              x={x + 84}
              y={358}
              textAnchor="middle"
              fontSize={16}
              fontWeight={700}
              fill="var(--accent)"
              fontFamily="var(--font-sans)"
            >
              {entry.iupacName}
            </text>
          </g>
        )
      })}
    </>
  )
}

export function AlcoholPhenolNaming({ step, reducedMotion }: AlcoholPhenolNamingProps) {
  const index = Math.min(STEPS.length - 1, Math.max(0, Math.round(step)))
  const current = STEPS[index]
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const [replayTick, setReplayTick] = useState(0)
  const [ui, setUi] = useState<{ step: number; card: number | null; spotlight: boolean }>({
    step: index,
    card: null,
    spotlight: false,
  })

  const activeCard = ui.step === index ? ui.card : null
  const spotlight = ui.step === index ? ui.spotlight : false

  const progress = useProgressPlay(`${index}-${replayTick}`, reducedMotion, 1.25)
  const pulsePhase = useAmbientCycle(isActive, reducedMotion, 2.6, 0.25)
  const pulseWave = reducedMotion ? 0 : SMath.sin(pulsePhase * Math.PI * 2)

  const toggleCard = (idx: number) => {
    setUi((prev) => ({
      step: index,
      card: prev.step === index && prev.card === idx ? null : idx,
      spotlight: prev.step === index ? prev.spotlight : false,
    }))
  }

  const toggleSpotlight = () => {
    setUi((prev) => ({
      step: index,
      card: prev.step === index ? prev.card : null,
      spotlight: prev.step === index ? !prev.spotlight : true,
    }))
  }

  const selectedEntry =
    activeCard !== null
      ? current.entries[index === 4 ? activeCard + 1 : activeCard] ?? current.entries[0]
      : current.entries[0]

  const hintText =
    activeCard !== null || spotlight
      ? `${selectedEntry.iupacName}: ${selectedEntry.parentRuleBadge}`
      : index === 1
        ? 'Number from the –OH end so –OH gets C-1.'
        : 'Click any structure card to spotlight C-1 & –OH.'

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        role="img"
        aria-label={current.ariaLabel}
        data-step={index}
        data-reduced-motion={reducedMotion ? 'true' : 'false'}
        className={motionStyles.scrollySvg}
      >
        <text
          x={W / 2}
          y={32}
          textAnchor="middle"
          fontSize={20}
          fontWeight={700}
          fill="var(--fg)"
          fontFamily="var(--font-sans)"
        >
          {current.title}
        </text>

        {index === 0 && (
          <StepSimple
            spec={current}
            progress={progress}
            pulseWave={pulseWave}
            reducedMotion={reducedMotion}
            activeCard={activeCard}
            spotlight={spotlight}
            onSelect={toggleCard}
          />
        )}
        {index === 1 && (
          <StepBranched
            spec={current}
            progress={progress}
            pulseWave={pulseWave}
            reducedMotion={reducedMotion}
            spotlight={spotlight}
          />
        )}
        {index === 2 && (
          <StepPolyhydric
            spec={current}
            progress={progress}
            pulseWave={pulseWave}
            reducedMotion={reducedMotion}
            activeCard={activeCard}
            spotlight={spotlight}
            onSelect={toggleCard}
          />
        )}
        {index === 3 && (
          <StepCyclic
            spec={current}
            progress={progress}
            pulseWave={pulseWave}
            reducedMotion={reducedMotion}
            activeCard={activeCard}
            spotlight={spotlight}
            onSelect={toggleCard}
          />
        )}
        {index === 4 && (
          <StepCresols
            spec={current}
            progress={progress}
            pulseWave={pulseWave}
            reducedMotion={reducedMotion}
            activeCard={activeCard}
            spotlight={spotlight}
            onSelect={toggleCard}
          />
        )}
        {index === 5 && (
          <StepBenzenediols
            spec={current}
            progress={progress}
            pulseWave={pulseWave}
            reducedMotion={reducedMotion}
            activeCard={activeCard}
            spotlight={spotlight}
            onSelect={toggleCard}
          />
        )}

        <text
          x={W / 2}
          y={420}
          textAnchor="middle"
          fontSize={15}
          fill="var(--fg-muted)"
          fontFamily="var(--font-sans)"
          opacity={smooth01(segmentProgress(progress, 0.55, 0.95))}
        >
          {current.footer}
        </text>
      </svg>

      <div className={motionStyles.scrollyToolbar}>
        <p className={motionStyles.scrollyHint}>{hintText}</p>
        <div className={motionStyles.scrollyBtnGroup}>
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            aria-pressed={spotlight}
            onClick={toggleSpotlight}
          >
            Spotlight C-1 &amp; –OH
          </button>
          <button
            type="button"
            className={motionStyles.scrollyBtn}
            onClick={() => setReplayTick((t) => t + 1)}
          >
            Replay step
          </button>
        </div>
      </div>
    </div>
  )
}
