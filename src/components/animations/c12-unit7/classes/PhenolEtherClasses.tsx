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
import { neighbours } from '@/lib/chem/molecule-parse'
import { SMath } from '@/lib/stable-math'
import { OxyDiagram, fitOxyScale } from './OxyDiagram'
import {
  clampPhenolEtherStep,
  describePhenolEtherStep,
  type PhenolEtherPanelData,
} from './phenol-ether-classes-steps'

export interface PhenolEtherClassesProps {
  /** 0-based Step index from the Scrolly. */
  step: number
  reducedMotion: boolean
}

const W = 560
const H = 420

const STEP_HEADERS = [
  'Monohydric phenols: one –OH on the benzene ring',
  'Dihydric and trihydric phenols: 2 or 3 ring –OH',
  'Simple (symmetrical) ether: identical groups on O',
  'Mixed (unsymmetrical) ethers: unequal groups on O',
] as const

function BondingHalos({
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
  panel: PhenolEtherPanelData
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
  const isEther = c.family === 'ether'
  const baseR = 0.34 * scale
  const ringR = baseR * (1.16 + (reducedMotion ? 0 : 0.14 * pulseWave))
  const ringOpacity = emphasized ? 0.85 : 0.5 - 0.15 * pulseWave

  if (isEther) {
    const oIdx = c.oxygenIndices[0]
    const oPt = oIdx !== undefined ? frame.points[oIdx] : null
    const linkedCarbons = oIdx !== undefined ? neighbours(panel.graph, oIdx).map((nb) => nb.atom) : []
    return (
      <g transform={`translate(${cx}, ${cy})`}>
        {oPt && (
          <circle
            cx={oPt.x}
            cy={oPt.y}
            r={ringR}
            fill="var(--atom-o)"
            fillOpacity={emphasized ? 0.15 : 0.08}
            stroke="var(--atom-o)"
            strokeWidth={emphasized ? 2.2 : 1.5}
            strokeOpacity={ringOpacity}
          />
        )}
        {emphasized &&
          linkedCarbons.map((cIdx) => {
            const pt = frame.points[cIdx]
            return (
              <circle
                key={`eth-c-${cIdx}`}
                cx={pt.x}
                cy={pt.y}
                r={baseR * (1.1 + (reducedMotion ? 0 : 0.08 * pulseWave))}
                fill="none"
                stroke="var(--accent)"
                strokeWidth={2}
                strokeDasharray="4 3"
              />
            )
          })}
        {!reducedMotion && panel.symmetrical && oPt && (
          <line
            x1={oPt.x}
            y1={Math.min(...frame.points.map((p) => p.y)) - 0.52 * scale}
            x2={oPt.x}
            y2={Math.max(...frame.points.map((p) => p.y)) + 0.52 * scale}
            stroke="var(--accent)"
            strokeWidth={2}
            strokeDasharray="5 4"
            className={motionStyles.flowDash}
            opacity={0.75}
          />
        )}
      </g>
    )
  }

  return (
    <g transform={`translate(${cx}, ${cy})`}>
      {c.carbonIndices.map((idx) => {
        const pt = frame.points[idx]
        return (
          <g key={`ph-c-${idx}`}>
            {!reducedMotion && (
              <circle
                cx={pt.x}
                cy={pt.y}
                r={baseR * (1.32 + 0.15 * pulseWave)}
                fill="var(--ox)"
                fillOpacity={emphasized ? 0.16 : 0.09}
              />
            )}
            <circle
              cx={pt.x}
              cy={pt.y}
              r={ringR}
              fill="none"
              stroke="var(--ox)"
              strokeWidth={emphasized ? 2.4 : 1.6}
              strokeOpacity={ringOpacity}
            />
          </g>
        )
      })}
      {emphasized &&
        c.oxygenIndices.map((idx) => {
          const pt = frame.points[idx]
          return (
            <circle
              key={`ph-o-${idx}`}
              cx={pt.x}
              cy={pt.y}
              r={baseR * (1.12 + (reducedMotion ? 0 : 0.08 * pulseWave))}
              fill="none"
              stroke="var(--atom-o)"
              strokeWidth={2}
            />
          )
        })}
    </g>
  )
}

export function PhenolEtherClasses({ step, reducedMotion }: PhenolEtherClassesProps) {
  const s = clampPhenolEtherStep(step)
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

  const panels = describePhenolEtherStep(s)
  const header = STEP_HEADERS[s]
  const aria = `${header}: ${panels.map((p) => `${p.name}, ${p.classLabel}`).join('; ')}`
  const count = panels.length

  const padX = count === 1 ? 48 : 14
  const gap = 14
  const cardW = (W - 2 * padX - gap * (count - 1)) / count
  const cardY = 52
  const cardH = 320

  const toggleCard = (i: number) => {
    setSelection((prev) => ({
      step: s,
      card: prev.step === s && prev.card === i ? null : i,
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
  const focusedIsEther = focusedPanel.classification.family === 'ether'
  const hintText =
    spotlight || activeCard !== null
      ? focusedIsEther
        ? `${focusedPanel.name}: C–O–C linkage (${focusedPanel.classification.carbonHybridisation}; ${focusedPanel.badge}).`
        : `${focusedPanel.name}: ${focusedPanel.classLabel} · sp² ring C–OH (${focusedPanel.badge}).`
      : 'Click any compound card to spotlight its C–O bonding.'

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
          y={30}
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
          const isEther = p.classification.family === 'ether'
          const panelEnter = smooth01(segmentProgress(enterProgress, i * 0.14, 0.62 + i * 0.14))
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
                stroke={isSelected ? 'var(--accent)' : 'var(--border)'}
                strokeWidth={isSelected ? 2 : 1}
              />
              <BondingHalos
                panel={p}
                cx={cx}
                cy={cardY + 106}
                maxW={cardW - 36}
                maxH={154}
                minScale={44}
                maxScale={count === 1 ? 74 : 56}
                pulseWave={pulseWave}
                reducedMotion={reducedMotion}
                emphasized={spotlight || isSelected}
              />
              <OxyDiagram
                graph={p.graph}
                classification={p.classification}
                cx={cx}
                cy={cardY + 106}
                maxW={cardW - 36}
                maxH={154}
                minScale={44}
                maxScale={count === 1 ? 74 : 56}
                highlightOh={!isEther}
                labelRingAlkyl={s === 0}
                showLonePairs={isEther}
                etherOverlay={isEther ? { symmetrical: Boolean(p.symmetrical) } : undefined}
                surfaceFill="var(--surface-raised)"
              />
              <text
                x={cx}
                y={cardY + 216}
                textAnchor="middle"
                fontSize={15}
                fontWeight={600}
                fontFamily="var(--font-sans)"
                fill={isEther ? (p.symmetrical ? 'var(--orbital-neg)' : 'var(--fg-muted)') : 'var(--atom-o)'}
              >
                {p.badge}
              </text>
              <text
                x={cx}
                y={cardY + 246}
                textAnchor="middle"
                fontSize={17}
                fontWeight={700}
                fontFamily="var(--font-sans)"
                fill="var(--accent)"
              >
                {p.classLabel}
              </text>
              <text
                x={cx}
                y={cardY + 276}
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
                y={cardY + 302}
                textAnchor="middle"
                fontSize={15}
                fontFamily="var(--font-sans)"
                fill="var(--fg-muted)"
              >
                {p.formula}
              </text>
            </g>
          )
        })}

        <text
          x={W / 2}
          y={402}
          textAnchor="middle"
          fontSize={15}
          fontFamily="var(--font-sans)"
          fill="var(--fg-muted)"
          opacity={smooth01(segmentProgress(enterProgress, 0.55, 0.95))}
        >
          {s === 0
            ? 'Amber marks sp² ring C–OH; –CH₃ is not a hydroxyl.'
            : s === 1
              ? 'Two ring –OH give dihydric; three give trihydric.'
              : s === 2
                ? 'Dashed plane shows equal arms (C₂H₅ = C₂H₅) on O.'
                : 'Unequal arms across –O– (R₁ ≠ R₂) give mixed ethers.'}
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
            Spotlight C–O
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
