'use client'

import { useRef, useState } from 'react'
import { drawingFrame } from '@/components/organic'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  lerp,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
} from '@/components/animations/c12-unit6/scrolly-motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'
import { SMath } from '@/lib/stable-math'
import { OxyDiagram, fitOxyScale } from './OxyDiagram'
import { clampAlcoholStep, describeAlcoholStep, type AlcoholPanelData } from './alcohol-classes-steps'

export interface AlcoholClassesProps {
  /** 0-based Step index from the Scrolly. */
  step: number
  /** Each Step cuts cleanly to its target state. */
  reducedMotion: boolean
}

const W = 560
const H = 420

const STEP_HEADERS = [
  'Count the hydroxyl (–OH) groups',
  'Count direct C neighbours of sp³ C–OH',
  'Allylic: sp³ C–OH adjacent to C=C',
  'Benzylic (ring next door) vs –CH₂– spacer',
  'Move –OH onto C=C: sp² vinylic alcohol',
] as const

function CarbonHalos({
  panel,
  cx,
  cy,
  maxW,
  maxH,
  minScale,
  maxScale,
  pulseWave,
  reducedMotion,
  emphasized,
}: {
  panel: AlcoholPanelData
  cx: number
  cy: number
  maxW: number
  maxH: number
  minScale: number
  maxScale: number
  pulseWave: number
  reducedMotion: boolean
  emphasized: boolean
}) {
  if (reducedMotion && !emphasized) return null

  const scale = fitOxyScale(panel.graph, maxW, maxH, minScale, maxScale)
  const frame = drawingFrame(panel.graph, scale)
  const c = panel.classification
  const isSp2 = c.carbonHybridisation === 'sp²'
  const cTone = isSp2 ? 'var(--ox)' : 'var(--orbital-neg)'
  const baseR = 0.34 * scale
  const ringR = baseR * (1.18 + (reducedMotion ? 0 : 0.14 * pulseWave))
  const ringOpacity = emphasized ? 0.85 : 0.52 - 0.16 * pulseWave

  return (
    <g transform={`translate(${cx}, ${cy})`}>
      {c.carbonIndices.map((idx) => {
        const pt = frame.points[idx]
        return (
          <g key={`halo-c-${idx}`}>
            {!reducedMotion && (
              <circle
                cx={pt.x}
                cy={pt.y}
                r={baseR * (1.36 + 0.16 * pulseWave)}
                fill={cTone}
                fillOpacity={emphasized ? 0.16 : 0.09}
              />
            )}
            <circle
              cx={pt.x}
              cy={pt.y}
              r={ringR}
              fill="none"
              stroke={cTone}
              strokeWidth={emphasized ? 2.4 : 1.6}
              strokeOpacity={ringOpacity}
            />
          </g>
        )
      })}
      {emphasized &&
        c.decidingAtoms.map((idx) => {
          const pt = frame.points[idx]
          return (
            <circle
              key={`halo-dec-${idx}`}
              cx={pt.x}
              cy={pt.y}
              r={baseR * (1.05 + (reducedMotion ? 0 : 0.08 * pulseWave))}
              fill="none"
              stroke="var(--ox)"
              strokeWidth={1.8}
              strokeDasharray="4 3"
            />
          )
        })}
      {emphasized &&
        c.spacerAtoms.map((idx) => {
          const pt = frame.points[idx]
          return (
            <circle
              key={`halo-sp-${idx}`}
              cx={pt.x}
              cy={pt.y}
              r={baseR * (1.28 + (reducedMotion ? 0 : 0.1 * pulseWave))}
              fill="none"
              stroke="var(--caution)"
              strokeWidth={2}
              strokeDasharray="4 3"
            />
          )
        })}
    </g>
  )
}

export function AlcoholClasses({ step, reducedMotion }: AlcoholClassesProps) {
  const s = clampAlcoholStep(step)
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const [replayTick, setReplayTick] = useState(0)
  const [selection, setSelection] = useState<{ step: number; card: number | null; spotlight: boolean }>({
    step: s,
    card: null,
    spotlight: false,
  })

  const activeCard = selection.step === s ? selection.card : null
  const spotlight = selection.step === s ? selection.spotlight : false

  const enterProgress = useProgressPlay(`${s}-${replayTick}`, reducedMotion, 0.95)
  const pulsePhase = useAmbientCycle(isActive, reducedMotion, 2.8, 0.25)
  const pulseWave = reducedMotion ? 0 : SMath.sin(pulsePhase * Math.PI * 2)

  const panels = describeAlcoholStep(s)
  const header = STEP_HEADERS[s]
  const aria = `${header}: ${panels.map((p) => `${p.name}, ${p.classLabel}`).join('; ')}`

  const toggleCard = (idx: number) => {
    setSelection((prev) => ({
      step: s,
      card: prev.step === s && prev.card === idx ? null : idx,
      spotlight: prev.step === s ? prev.spotlight : false,
    }))
  }

  const toggleSpotlight = () => {
    setSelection((prev) => ({
      step: s,
      card: prev.step === s ? prev.card : null,
      spotlight: prev.step === s ? !prev.spotlight : true,
    }))
  }

  const focusedPanel = activeCard !== null ? panels[activeCard] : panels[0]
  const focusedC = focusedPanel.classification
  const hintText =
    spotlight || activeCard !== null
      ? `${focusedPanel.name}: ${focusedPanel.classLabel} · C–OH is ${focusedC.carbonHybridisation} (${focusedPanel.badge}).`
      : 'Click any compound card to spotlight its C–OH carbon.'

  const renderToolbar = () => (
    <div className={motionStyles.scrollyToolbar}>
      <p className={motionStyles.scrollyHint}>{hintText}</p>
      <div className={motionStyles.scrollyBtnGroup}>
        <button
          type="button"
          className={motionStyles.scrollyBtn}
          aria-pressed={spotlight}
          onClick={toggleSpotlight}
        >
          Spotlight C–OH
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
  )

  // Step 3 uses a 2×2 card grid so three benzylic degrees contrast clearly with the spacer case.
  if (s === 3) {
    const gap = 8
    const padX = 10
    const topY = 38
    const cardW = (W - 2 * padX - gap) / 2
    const cardH = 186

    return (
      <div ref={rootRef} className={motionStyles.scrollyWrap}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          width="100%"
          role="img"
          aria-label={aria}
          className={motionStyles.scrollySvg}
        >
          <text
            x={W / 2}
            y={24}
            textAnchor="middle"
            fontSize={16}
            fontWeight={600}
            fontFamily="var(--font-sans)"
            fill="var(--fg)"
          >
            {header}
          </text>
          {panels.map((p, idx) => {
            const col = idx % 2
            const row = Math.floor(idx / 2)
            const x0 = padX + col * (cardW + gap)
            const y0 = topY + row * (cardH + gap)
            const cx = x0 + cardW / 2
            const panelEnter = smooth01(segmentProgress(enterProgress, idx * 0.1, 0.56 + idx * 0.1))
            const isSelected = activeCard === idx
            const dimFactor = activeCard !== null && !isSelected ? 0.44 : 1
            const dy = reducedMotion ? 0 : lerp(2, 0, panelEnter)
            const strokeColor = isSelected ? 'var(--accent)' : p.caution ? 'var(--caution)' : 'var(--border)'

            return (
              <g
                key={p.id}
                className={motionStyles.clickable}
                opacity={panelEnter * dimFactor}
                transform={`translate(0, ${dy})`}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                aria-label={`Inspect ${p.name}, ${p.classLabel}`}
                onClick={() => toggleCard(idx)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    toggleCard(idx)
                  }
                }}
              >
                <rect
                  x={x0}
                  y={y0}
                  width={cardW}
                  height={cardH}
                  rx={10}
                  fill="var(--surface-raised)"
                  stroke={strokeColor}
                  strokeWidth={isSelected ? 2 : p.caution ? 1.8 : 1}
                  strokeDasharray={p.caution && !isSelected ? '6 4' : undefined}
                />
                <CarbonHalos
                  panel={p}
                  cx={cx}
                  cy={y0 + 68}
                  maxW={cardW - 30}
                  maxH={78}
                  minScale={41}
                  maxScale={44}
                  pulseWave={pulseWave}
                  reducedMotion={reducedMotion}
                  emphasized={spotlight || isSelected}
                />
                <OxyDiagram
                  graph={p.graph}
                  classification={p.classification}
                  cx={cx}
                  cy={y0 + 68}
                  maxW={cardW - 30}
                  maxH={78}
                  minScale={41}
                  maxScale={44}
                  surfaceFill="var(--surface-raised)"
                />
                <text
                  x={cx}
                  y={y0 + 144}
                  textAnchor="middle"
                  fontSize={15}
                  fontWeight={700}
                  fontFamily="var(--font-sans)"
                  fill={p.caution ? 'var(--caution)' : 'var(--accent)'}
                >
                  {p.classLabel}
                </text>
                <text
                  x={cx}
                  y={y0 + 166}
                  textAnchor="middle"
                  fontSize={15}
                  fontFamily="var(--font-sans)"
                  fill="var(--fg-muted)"
                >
                  {p.name}
                </text>
              </g>
            )
          })}
        </svg>
        {renderToolbar()}
      </div>
    )
  }

  // Step 4 uses a 2-column spotlight comparing allylic (sp³) and vinylic (sp²).
  if (s === 4) {
    const gap = 14
    const padX = 14
    const cardW = (W - 2 * padX - gap) / 2
    const cardY = 52
    const cardH = 316

    return (
      <div ref={rootRef} className={motionStyles.scrollyWrap}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          width="100%"
          role="img"
          aria-label={aria}
          className={motionStyles.scrollySvg}
        >
          <text
            x={W / 2}
            y={28}
            textAnchor="middle"
            fontSize={16}
            fontWeight={600}
            fontFamily="var(--font-sans)"
            fill="var(--fg)"
          >
            {header}
          </text>
          {panels.map((p, i) => {
            const x0 = padX + i * (cardW + gap)
            const cx = x0 + cardW / 2
            const isVinylic = i === 1
            const panelEnter = smooth01(segmentProgress(enterProgress, i * 0.16, 0.64 + i * 0.16))
            const isSelected = activeCard === i
            const dimFactor = activeCard !== null && !isSelected ? 0.44 : 1
            const dy = reducedMotion ? 0 : lerp(8, 0, panelEnter)

            return (
              <g
                key={p.id}
                className={motionStyles.clickable}
                opacity={panelEnter * dimFactor}
                transform={`translate(0, ${dy})`}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                aria-label={`Inspect ${p.name}, ${p.classLabel}`}
                onClick={() => toggleCard(i)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    toggleCard(i)
                  }
                }}
              >
                <rect
                  x={x0}
                  y={cardY}
                  width={cardW}
                  height={cardH}
                  rx={12}
                  fill="var(--surface-raised)"
                  stroke={isSelected ? 'var(--accent)' : isVinylic ? 'var(--ox)' : 'var(--border)'}
                  strokeWidth={isSelected || isVinylic ? 2 : 1}
                />
                <CarbonHalos
                  panel={p}
                  cx={cx}
                  cy={cardY + 115}
                  maxW={cardW - 36}
                  maxH={155}
                  minScale={48}
                  maxScale={68}
                  pulseWave={pulseWave}
                  reducedMotion={reducedMotion}
                  emphasized={spotlight || isSelected}
                />
                <OxyDiagram
                  graph={p.graph}
                  classification={p.classification}
                  cx={cx}
                  cy={cardY + 115}
                  maxW={cardW - 36}
                  maxH={155}
                  minScale={48}
                  maxScale={68}
                  showPlanarAngle={isVinylic}
                  surfaceFill="var(--surface-raised)"
                />
                <text
                  x={cx}
                  y={cardY + 216}
                  textAnchor="middle"
                  fontSize={16}
                  fontWeight={700}
                  fontFamily="var(--font-sans)"
                  fill={isVinylic ? 'var(--ox)' : 'var(--orbital-neg)'}
                >
                  {p.classLabel}
                </text>
                <text
                  x={cx}
                  y={cardY + 244}
                  textAnchor="middle"
                  fontSize={16}
                  fontWeight={600}
                  fontFamily="var(--font-sans)"
                  fill="var(--fg)"
                >
                  {p.name}
                </text>
                <text
                  x={cx}
                  y={cardY + 270}
                  textAnchor="middle"
                  fontSize={15}
                  fontFamily="var(--font-sans)"
                  fill="var(--fg-muted)"
                >
                  {p.formula}
                </text>
                <text
                  x={cx}
                  y={cardY + 296}
                  textAnchor="middle"
                  fontSize={15}
                  fontFamily="var(--font-sans)"
                  fill={isVinylic ? 'var(--ox)' : 'var(--orbital-neg)'}
                >
                  {isVinylic ? 'sp² planar (120°)' : 'sp³ tetrahedral'}
                </text>
              </g>
            )
          })}
          <text
            x={W / 2}
            y={398}
            textAnchor="middle"
            fontSize={15}
            fontFamily="var(--font-sans)"
            fill="var(--fg-muted)"
            opacity={smooth01(segmentProgress(enterProgress, 0.55, 0.95))}
          >
            No –CH₂– spacer shifts C–OH from sp³ to sp².
          </text>
        </svg>
        {renderToolbar()}
      </div>
    )
  }

  // Steps 0, 1, 2: 3 columns side by side
  const count = panels.length
  const padX = 8
  const gap = 8
  const colW = (W - 2 * padX - gap * (count - 1)) / count
  const cardY = 48
  const cardH = 334

  return (
    <div ref={rootRef} className={motionStyles.scrollyWrap}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        role="img"
        aria-label={aria}
        className={motionStyles.scrollySvg}
      >
        <text
          x={W / 2}
          y={28}
          textAnchor="middle"
          fontSize={16}
          fontWeight={600}
          fontFamily="var(--font-sans)"
          fill="var(--fg)"
        >
          {header}
        </text>

        {panels.map((p, i) => {
          const x0 = padX + i * (colW + gap)
          const cx = x0 + colW / 2
          const splitName = p.name === '2-methylbut-3-en-2-ol'
          const wrappedFormula: readonly [string, string] | null =
            p.formula === 'CH₂(OH)CH(OH)CH₂OH'
              ? ['CH₂(OH)–', 'CH(OH)CH₂OH']
              : p.formula === 'CH₂=CH–C(OH)(CH₃)₂'
                ? ['CH₂=CH–', 'C(OH)(CH₃)₂']
                : null
          const formulaY1 = splitName ? cardY + 298 : cardY + 294

          const panelEnter = smooth01(segmentProgress(enterProgress, i * 0.12, 0.58 + i * 0.12))
          const isSelected = activeCard === i
          const dimFactor = activeCard !== null && !isSelected ? 0.44 : 1
          const dy = reducedMotion ? 0 : lerp(8, 0, panelEnter)

          return (
            <g
              key={p.id}
              className={motionStyles.clickable}
              opacity={panelEnter * dimFactor}
              transform={`translate(0, ${dy})`}
              role="button"
              tabIndex={0}
              aria-pressed={isSelected}
              aria-label={`Inspect ${p.name}, ${p.classLabel}`}
              onClick={() => toggleCard(i)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  toggleCard(i)
                }
              }}
            >
              <rect
                x={x0}
                y={cardY}
                width={colW}
                height={cardH}
                rx={10}
                fill="var(--surface-raised)"
                stroke={isSelected ? 'var(--accent)' : 'var(--border)'}
                strokeWidth={isSelected ? 2 : 1}
              />
              <CarbonHalos
                panel={p}
                cx={cx}
                cy={cardY + 92}
                maxW={colW - 26}
                maxH={132}
                minScale={42}
                maxScale={54}
                pulseWave={pulseWave}
                reducedMotion={reducedMotion}
                emphasized={spotlight || isSelected}
              />
              <OxyDiagram
                graph={p.graph}
                classification={p.classification}
                cx={cx}
                cy={cardY + 92}
                maxW={colW - 26}
                maxH={132}
                minScale={42}
                maxScale={54}
                highlightOh={s === 0}
                numberCarbons={s === 1}
                surfaceFill="var(--surface-raised)"
              />
              <text
                x={cx}
                y={cardY + 196}
                textAnchor="middle"
                fontSize={15}
                fontWeight={600}
                fontFamily="var(--font-sans)"
                fill={s === 0 ? 'var(--atom-o)' : s === 2 ? 'var(--orbital-neg)' : 'var(--fg-muted)'}
              >
                {s === 2 ? 'sp³ C–OH + C=C' : p.badge}
              </text>
              <text
                x={cx}
                y={cardY + 228}
                textAnchor="middle"
                fontSize={17}
                fontWeight={700}
                fontFamily="var(--font-sans)"
                fill="var(--accent)"
              >
                {p.classLabel}
              </text>
              {splitName ? (
                <>
                  <text
                    x={cx}
                    y={cardY + 258}
                    textAnchor="middle"
                    fontSize={15}
                    fontWeight={600}
                    fontFamily="var(--font-sans)"
                    fill="var(--fg)"
                  >
                    2-methyl-
                  </text>
                  <text
                    x={cx}
                    y={cardY + 278}
                    textAnchor="middle"
                    fontSize={15}
                    fontWeight={600}
                    fontFamily="var(--font-sans)"
                    fill="var(--fg)"
                  >
                    but-3-en-2-ol
                  </text>
                </>
              ) : (
                <text
                  x={cx}
                  y={cardY + 264}
                  textAnchor="middle"
                  fontSize={15}
                  fontWeight={600}
                  fontFamily="var(--font-sans)"
                  fill="var(--fg)"
                >
                  {p.name}
                </text>
              )}
              {wrappedFormula ? (
                <>
                  <text
                    x={cx}
                    y={formulaY1}
                    textAnchor="middle"
                    fontSize={15}
                    fontFamily="var(--font-sans)"
                    fill="var(--fg-muted)"
                  >
                    {wrappedFormula[0]}
                  </text>
                  <text
                    x={cx}
                    y={formulaY1 + 20}
                    textAnchor="middle"
                    fontSize={15}
                    fontFamily="var(--font-sans)"
                    fill="var(--fg-muted)"
                  >
                    {wrappedFormula[1]}
                  </text>
                </>
              ) : (
                <text
                  x={cx}
                  y={cardY + 306}
                  textAnchor="middle"
                  fontSize={15}
                  fontFamily="var(--font-sans)"
                  fill="var(--fg-muted)"
                >
                  {p.formula}
                </text>
              )}
            </g>
          )
        })}

        <text
          x={W / 2}
          y={404}
          textAnchor="middle"
          fontSize={15}
          fontFamily="var(--font-sans)"
          fill="var(--fg-muted)"
          opacity={smooth01(segmentProgress(enterProgress, 0.55, 0.95))}
        >
          {s === 0
            ? 'Teal marks C–OH carbon; crimson marks each –OH.'
            : s === 1
              ? 'Teal marks sp³ C–OH; numbers count C neighbours.'
              : 'Four single bonds keep C–OH sp³ next to C=C.'}
        </text>
      </svg>
      {renderToolbar()}
    </div>
  )
}
