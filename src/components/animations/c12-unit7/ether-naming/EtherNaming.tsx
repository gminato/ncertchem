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
import type { StructureSpec } from '@/lib/chem/c12-u7-s2-nomenclature'
import { SMath } from '@/lib/stable-math'
import { MoleculeDiagram } from '../nomenclature/MoleculeDiagram'
import { getEtherSteps, type EtherStepSpec } from './steps'

export interface EtherNamingProps {
  step: number
  reducedMotion: boolean
}

const W = 560
const H = 440
const STEPS = getEtherSteps()

interface DiagramLayout {
  points: Map<string, { x: number; y: number }>
  locants: { id: string; locant: number; bx: number; by: number }[]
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
      })
    }
  }

  locants.sort((a, b) => a.locant - b.locant)
  return { points, locants }
}

function AnimatedEtherMolecule({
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
                key={`eth-fn-${a.id}`}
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
                key={`eth-c1-${a.id}`}
                cx={pt.x}
                cy={pt.y}
                r={13.5 + (reducedMotion ? 0 : 1.8 * pulseWave)}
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
          return (
            <g key={`eth-loc-${loc.id}`}>
              {revealP < 0.999 && (
                <circle
                  cx={loc.bx}
                  cy={loc.by}
                  r={13.5}
                  fill="var(--surface-raised)"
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
            </g>
          )
        })}
    </g>
  )
}

function StepCommon({
  spec,
  progress,
  pulseWave,
  reducedMotion,
  activeCard,
  spotlight,
  onSelect,
}: {
  spec: EtherStepSpec
  progress: number
  pulseWave: number
  reducedMotion: boolean
  activeCard: number | null
  spotlight: boolean
  onSelect: (idx: number) => void
}) {
  const notes = ['two methyls -> di-', 'two ethyls -> di-', 'm before n-propyl', 'methyl + isopropyl']
  const cells = [
    { x: 20, y: 54, entry: spec.entries[0], note: notes[0] },
    { x: 290, y: 54, entry: spec.entries[1], note: notes[1] },
    { x: 20, y: 228, entry: spec.entries[2], note: notes[2] },
    { x: 290, y: 228, entry: spec.entries[3], note: notes[3] },
  ]
  return (
    <>
      {cells.map(({ x, y, entry, note }, idx) => {
        const cardP = smooth01(segmentProgress(progress, idx * 0.1, 0.58 + idx * 0.1))
        const noteP = smooth01(segmentProgress(progress, 0.42 + idx * 0.08, 0.92))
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
            aria-label={`Inspect ${entry.commonName}`}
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
              y={y}
              width={250}
              height={160}
              rx={12}
              fill="var(--surface-raised)"
              stroke={isSelected ? 'var(--accent)' : 'var(--border)'}
              strokeWidth={isSelected ? 2 : 1.2}
            />
            <AnimatedEtherMolecule
              structure={entry.structure}
              cx={x + 125}
              cy={y + 58}
              maxWidth={210}
              maxHeight={82}
              maxScale={44}
              showNumbering={false}
              progress={progress}
              pulseWave={pulseWave}
              reducedMotion={reducedMotion}
              spotlight={spotlight || isSelected}
            />
            <text
              x={x + 125}
              y={y + 118}
              textAnchor="middle"
              fontSize={16}
              fontWeight={700}
              fill="var(--fg)"
              fontFamily="var(--font-sans)"
            >
              {entry.commonName}
            </text>
            <text
              x={x + 125}
              y={y + 142}
              textAnchor="middle"
              fontSize={15}
              fill={isSelected ? 'var(--accent)' : 'var(--fg-muted)'}
              fontFamily="var(--font-sans)"
              opacity={noteP}
            >
              {note}
            </text>
          </g>
        )
      })}
    </>
  )
}

function StepAlkoxyalkane({
  spec,
  progress,
  pulseWave,
  reducedMotion,
  activeCard,
  spotlight,
  onSelect,
}: {
  spec: EtherStepSpec
  progress: number
  pulseWave: number
  reducedMotion: boolean
  activeCard: number | null
  spotlight: boolean
  onSelect: (idx: number) => void
}) {
  const [oneMethoxy, twoMethoxy] = spec.entries
  const rows = [
    {
      y: 54,
      h: 154,
      entry: oneMethoxy,
      subLine: 'Methoxy (-OCH₃) at C-1',
    },
    {
      y: 222,
      h: 162,
      entry: twoMethoxy,
      subLine: 'Methoxy (-OCH₃) at C-2',
    },
  ]
  return (
    <>
      {rows.map(({ y, h, entry, subLine }, idx) => {
        const cardP = smooth01(segmentProgress(progress, idx * 0.14, 0.58 + idx * 0.14))
        const badgeP = smooth01(segmentProgress(progress, 0.45 + idx * 0.1, 0.94))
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
              x={20}
              y={y}
              width={520}
              height={h}
              rx={12}
              fill="var(--surface-raised)"
              stroke={isSelected ? 'var(--accent)' : 'var(--border)'}
              strokeWidth={isSelected ? 2 : 1.2}
            />
            <AnimatedEtherMolecule
              structure={entry.structure}
              cx={145}
              cy={y + h / 2}
              maxWidth={210}
              maxHeight={h - 24}
              maxScale={46}
              showNumbering
              progress={reducedMotion ? 1 : segmentProgress(progress, idx * 0.12, 0.96)}
              pulseWave={pulseWave}
              reducedMotion={reducedMotion}
              spotlight={spotlight || isSelected}
            />
            <line x1={266} y1={y + 18} x2={266} y2={y + h - 18} stroke="var(--border)" strokeWidth={1} />
            <text
              x={282}
              y={y + 36}
              fontSize={15}
              fontWeight={600}
              fill="var(--fwd)"
              fontFamily="var(--font-sans)"
              opacity={badgeP}
            >
              {entry.parentRuleBadge}
            </text>
            <text x={282} y={y + 68} fontSize={15} fill="var(--fg-muted)" fontFamily="var(--font-sans)">
              {subLine}
            </text>
            <text
              x={282}
              y={y + 102}
              fontSize={19}
              fontWeight={700}
              fill="var(--accent)"
              fontFamily="var(--font-sans)"
              opacity={badgeP}
            >
              {entry.iupacName}
            </text>
            <text x={282} y={y + 132} fontSize={15} fill="var(--fg-muted)" fontFamily="var(--font-sans)">
              Common: {entry.commonName}
            </text>
            {!reducedMotion && (
              <line
                x1={246}
                y1={y + 96}
                x2={278}
                y2={y + 96}
                stroke="var(--accent)"
                strokeWidth={1.8}
                strokeDasharray="4 4"
                className={motionStyles.flowDash}
                opacity={badgeP * 0.75}
              />
            )}
          </g>
        )
      })}
    </>
  )
}

function StepArylEthers({
  spec,
  progress,
  pulseWave,
  reducedMotion,
  activeCard,
  spotlight,
  onSelect,
}: {
  spec: EtherStepSpec
  progress: number
  pulseWave: number
  reducedMotion: boolean
  activeCard: number | null
  spotlight: boolean
  onSelect: (idx: number) => void
}) {
  const [anisole, phenetole] = spec.entries
  const cards = [
    { x: 20, entry: anisole, altLine: 'Accepted IUPAC/Common: Anisole' },
    { x: 290, entry: phenetole, altLine: 'Common alt: Phenetole' },
  ]
  return (
    <>
      {cards.map(({ x, entry, altLine }, idx) => {
        const cardP = smooth01(segmentProgress(progress, idx * 0.14, 0.62 + idx * 0.14))
        const badgeP = smooth01(segmentProgress(progress, 0.42 + idx * 0.1, 0.94))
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
              height={328}
              rx={12}
              fill="var(--surface-raised)"
              stroke={isSelected ? 'var(--accent)' : 'var(--border)'}
              strokeWidth={isSelected ? 2 : 1.2}
            />
            <AnimatedEtherMolecule
              structure={entry.structure}
              cx={x + 125}
              cy={168}
              maxWidth={210}
              maxHeight={164}
              maxScale={46}
              showNumbering={false}
              progress={progress}
              pulseWave={pulseWave}
              reducedMotion={reducedMotion}
              spotlight={spotlight || isSelected}
            />
            <text
              x={x + 125}
              y={274}
              textAnchor="middle"
              fontSize={15}
              fontWeight={600}
              fill="var(--fwd)"
              fontFamily="var(--font-sans)"
              opacity={badgeP}
            >
              {entry.parentRuleBadge}
            </text>
            <text
              x={x + 125}
              y={308}
              textAnchor="middle"
              fontSize={19}
              fontWeight={700}
              fill="var(--accent)"
              fontFamily="var(--font-sans)"
              opacity={badgeP}
            >
              {entry.iupacName}
            </text>
            <text
              x={x + 125}
              y={338}
              textAnchor="middle"
              fontSize={15}
              fill="var(--fg)"
              fontFamily="var(--font-sans)"
            >
              {entry.commonName}
            </text>
            <text
              x={x + 125}
              y={364}
              textAnchor="middle"
              fontSize={15}
              fill="var(--fg-muted)"
              fontFamily="var(--font-sans)"
            >
              {altLine}
            </text>
          </g>
        )
      })}
    </>
  )
}

function StepParentFlip({
  spec,
  progress,
  pulseWave,
  reducedMotion,
  activeCard,
  spotlight,
  onSelect,
}: {
  spec: EtherStepSpec
  progress: number
  pulseWave: number
  reducedMotion: boolean
  activeCard: number | null
  spotlight: boolean
  onSelect: (idx: number) => void
}) {
  const [isopentyl, heptyl] = spec.entries
  const rows = [
    {
      y: 54,
      h: 156,
      entry: isopentyl,
      ruleColor: 'var(--accent)',
      detail: 'Benzene parent; 5-C alkoxy group',
    },
    {
      y: 224,
      h: 162,
      entry: heptyl,
      ruleColor: 'var(--fwd)',
      detail: 'Heptane parent; 1-phenoxy group',
    },
  ]
  const flipP = smooth01(segmentProgress(progress, 0.35, 0.9))

  return (
    <>
      {rows.map(({ y, h, entry, ruleColor, detail }, idx) => {
        const cardP = smooth01(segmentProgress(progress, idx * 0.14, 0.62 + idx * 0.14))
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
              x={20}
              y={y}
              width={520}
              height={h}
              rx={12}
              fill="var(--surface-raised)"
              stroke={isSelected ? 'var(--accent)' : 'var(--border)'}
              strokeWidth={isSelected ? 2 : 1.2}
            />
            <AnimatedEtherMolecule
              structure={entry.structure}
              cx={148}
              cy={y + h / 2}
              maxWidth={228}
              maxHeight={h - 24}
              maxScale={42}
              showNumbering={entry.id.includes('heptyl')}
              progress={reducedMotion ? 1 : segmentProgress(progress, 0.15, 0.96)}
              pulseWave={pulseWave}
              reducedMotion={reducedMotion}
              spotlight={spotlight || isSelected}
            />
            <line x1={276} y1={y + 18} x2={276} y2={y + h - 18} stroke="var(--border)" strokeWidth={1} />
            <text
              x={290}
              y={y + 36}
              fontSize={15}
              fontWeight={700}
              fill={ruleColor}
              fontFamily="var(--font-sans)"
              opacity={flipP}
            >
              {entry.parentRuleBadge}
            </text>
            <text x={290} y={y + 66} fontSize={15} fill="var(--fg-muted)" fontFamily="var(--font-sans)">
              {detail}
            </text>
            <text
              x={290}
              y={y + 102}
              fontSize={17}
              fontWeight={700}
              fill="var(--accent)"
              fontFamily="var(--font-sans)"
              opacity={flipP}
            >
              {entry.iupacName}
            </text>
            <text x={290} y={y + 132} fontSize={15} fill="var(--fg-muted)" fontFamily="var(--font-sans)">
              Common: {entry.commonName}
            </text>
            {!reducedMotion && (
              <line
                x1={258}
                y1={y + 31}
                x2={286}
                y2={y + 31}
                stroke={ruleColor}
                strokeWidth={2}
                strokeDasharray="4 4"
                className={motionStyles.flowDash}
                opacity={flipP * 0.8}
              />
            )}
          </g>
        )
      })}
    </>
  )
}

function StepDietherAndCyclo({
  spec,
  progress,
  pulseWave,
  reducedMotion,
  activeCard,
  spotlight,
  onSelect,
}: {
  spec: EtherStepSpec
  progress: number
  pulseWave: number
  reducedMotion: boolean
  activeCard: number | null
  spotlight: boolean
  onSelect: (idx: number) => void
}) {
  const [dimethoxy, cycloEther] = spec.entries
  const topP = smooth01(segmentProgress(progress, 0, 0.56))
  const botP = smooth01(segmentProgress(progress, 0.14, 0.72))
  const badgeP = smooth01(segmentProgress(progress, 0.46, 0.94))

  return (
    <>
      <g
        className={motionStyles.clickable}
        opacity={topP * (activeCard === 1 ? 0.48 : 1)}
        transform={`translate(0, ${reducedMotion ? 0 : lerp(6, 0, topP)})`}
        role="button"
        tabIndex={0}
        aria-pressed={activeCard === 0}
        aria-label={`Inspect ${dimethoxy.iupacName}`}
        onClick={() => onSelect(0)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onSelect(0)
          }
        }}
      >
        <rect
          x={20}
          y={54}
          width={520}
          height={146}
          rx={12}
          fill="var(--surface-raised)"
          stroke={activeCard === 0 ? 'var(--accent)' : 'var(--border)'}
          strokeWidth={activeCard === 0 ? 2 : 1.2}
        />
        <AnimatedEtherMolecule
          structure={dimethoxy.structure}
          cx={136}
          cy={127}
          maxWidth={204}
          maxHeight={116}
          maxScale={44}
          showNumbering
          progress={progress}
          pulseWave={pulseWave}
          reducedMotion={reducedMotion}
          spotlight={spotlight || activeCard === 0}
        />
        <line x1={252} y1={72} x2={252} y2={182} stroke="var(--border)" strokeWidth={1} />
        <text x={268} y={88} fontSize={15} fontWeight={600} fill="var(--fwd)" fontFamily="var(--font-sans)" opacity={badgeP}>
          Ethane (2 C) + two -OCH₃
        </text>
        <text x={268} y={124} fontSize={19} fontWeight={700} fill="var(--accent)" fontFamily="var(--font-sans)" opacity={badgeP}>
          {dimethoxy.iupacName}
        </text>
        <text x={268} y={156} fontSize={15} fill="var(--fg-muted)" fontFamily="var(--font-sans)">
          Methoxy at C-1 and C-2 (di-)
        </text>
      </g>

      <g
        className={motionStyles.clickable}
        opacity={botP * (activeCard === 0 ? 0.48 : 1)}
        transform={`translate(0, ${reducedMotion ? 0 : lerp(6, 0, botP)})`}
        role="button"
        tabIndex={0}
        aria-pressed={activeCard === 1}
        aria-label={`Inspect ${cycloEther.iupacName}`}
        onClick={() => onSelect(1)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onSelect(1)
          }
        }}
      >
        <rect
          x={20}
          y={214}
          width={520}
          height={176}
          rx={12}
          fill="var(--surface-raised)"
          stroke={activeCard === 1 ? 'var(--accent)' : 'var(--border)'}
          strokeWidth={activeCard === 1 ? 2 : 1.2}
        />
        <AnimatedEtherMolecule
          structure={cycloEther.structure}
          cx={135}
          cy={302}
          maxWidth={198}
          maxHeight={150}
          maxScale={44}
          showNumbering
          progress={reducedMotion ? 1 : segmentProgress(progress, 0.12, 0.98)}
          pulseWave={pulseWave}
          reducedMotion={reducedMotion}
          spotlight={spotlight || activeCard === 1}
        />
        <line x1={250} y1={232} x2={250} y2={372} stroke="var(--border)" strokeWidth={1} />
        <text x={266} y={248} fontSize={15} fontWeight={700} fill="var(--fwd)" fontFamily="var(--font-sans)" opacity={badgeP}>
          Locant set &#123;1, 1, 2&#125; &lt; &#123;1, 2, 2&#125;
        </text>
        <text x={266} y={284} fontSize={18} fontWeight={700} fill="var(--accent)" fontFamily="var(--font-sans)" opacity={badgeP}>
          2-Ethoxy-1,1-
        </text>
        <text x={266} y={308} fontSize={18} fontWeight={700} fill="var(--accent)" fontFamily="var(--font-sans)" opacity={badgeP}>
          dimethylcyclohexane
        </text>
        <text x={266} y={342} fontSize={15} fill="var(--fg-muted)" fontFamily="var(--font-sans)">
          Start at C(CH₃)₂ (C-1); ethoxy at C-2
        </text>
        <text x={266} y={366} fontSize={15} fill="var(--fg-muted)" fontFamily="var(--font-sans)">
          Alphabetical: ethoxy before dimethyl
        </text>
      </g>
    </>
  )
}

export function EtherNaming({ step, reducedMotion }: EtherNamingProps) {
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
    activeCard !== null ? current.entries[activeCard] ?? current.entries[0] : current.entries[0]

  const hintText =
    activeCard !== null || spotlight
      ? `${selectedEntry.iupacName}: ${selectedEntry.parentRuleBadge}`
      : 'Click any ether card to spotlight C-1 & –O–.'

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
          <StepCommon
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
          <StepAlkoxyalkane
            spec={current}
            progress={progress}
            pulseWave={pulseWave}
            reducedMotion={reducedMotion}
            activeCard={activeCard}
            spotlight={spotlight}
            onSelect={toggleCard}
          />
        )}
        {index === 2 && (
          <StepArylEthers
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
          <StepParentFlip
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
          <StepDietherAndCyclo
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
            Spotlight parent / –O–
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
