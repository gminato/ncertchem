'use client'

import { useRef, useState } from 'react'
import { BenzeneRing } from '@/components/organic'
import { Button, Segmented } from '@/components/controls'
import {
  lerp,
  segmentProgress,
  useAmbientCycle,
  useProgressPlay,
} from '@/components/animations/c12-unit6/motion'
import { haloareneOutcome, startSpecies, type HaloOutcome, type HaloProduct, type RouteId, type StartId } from '@/lib/chem/haloarene-maker'
import { SMath } from '@/lib/stable-math'
import type { SimulationProps } from '../registry'
import { useIsActive } from '../useIsActive'
import styles from './haloarene-maker.module.css'

const START_OPTIONS = [
  { value: 'benzene', label: 'Benzene' },
  { value: 'toluene', label: 'Toluene' },
  { value: 'aniline', label: 'Aniline' },
  { value: 'p-toluidine', label: 'p-Toluidine' },
] as const

const ROUTE_OPTIONS = [
  { value: 'cl2', label: 'Cl₂ + Fe' },
  { value: 'br2', label: 'Br₂ + Fe' },
  { value: 'i2', label: 'I₂ + HNO₃' },
  { value: 'f2', label: 'F₂' },
  { value: 'cu-cl', label: 'Cu₂Cl₂' },
  { value: 'cu-br', label: 'Cu₂Br₂' },
  { value: 'ki', label: 'KI' },
] as const

const ROLE_WORD: Record<HaloProduct['role'], string> = { single: '', ortho: 'ortho: ', para: 'para: ' }

/** Drawing layout, in the viewBox units of the SVG below. */
const VB = { width: 640, height: 560 }
const START_X = 120
const MID_Y = 280
const PRODUCT_X = 480
const FORK_Y = { top: 150, bottom: 410 }
const ARROW_FROM = 200
const ARROW_TO = 400
const TEXT_X = 300
const VERDICT_X = 320
const VERDICT_Y = 420

/** Breaks a sentence into lines of at most `width` characters, for the verdict text. */
function wrap(text: string, width: number): string[] {
  const lines: string[] = []
  let line = ''
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word
    if (next.length > width && line) {
      lines.push(line)
      line = word
    } else {
      line = next
    }
  }
  if (line) lines.push(line)
  return lines
}

function Arrow({
  x1,
  y1,
  x2,
  y2,
  dashed = false,
  progress = 1,
}: {
  x1: number
  y1: number
  x2: number
  y2: number
  dashed?: boolean
  progress?: number
}) {
  const angle = SMath.atan2(y2 - y1, x2 - x1)
  const head = 14
  const spread = 0.42
  const hx = (a: number) => x2 - head * SMath.cos(angle + a)
  const hy = (a: number) => y2 - head * SMath.sin(angle + a)
  const sx2 = lerp(x1, x2 - 8 * SMath.cos(angle), progress)
  const sy2 = lerp(y1, y2 - 8 * SMath.sin(angle), progress)
  const headOpacity = segmentProgress(progress, 0.72, 1)
  return (
    <g className={styles.arrow}>
      <line
        x1={x1}
        y1={y1}
        x2={sx2}
        y2={sy2}
        strokeWidth={3}
        strokeDasharray={dashed ? '7 6' : undefined}
      />
      <polygon
        points={`${x2},${y2} ${hx(-spread)},${hy(-spread)} ${hx(spread)},${hy(spread)}`}
        stroke="none"
        opacity={headOpacity}
      />
    </g>
  )
}

function Diazonium({ x, y, opacity = 1 }: { x: number; y: number; opacity?: number }) {
  return (
    <text x={x} y={y} textAnchor="middle" className={styles.note} opacity={opacity}>
      via diazonium salt
    </text>
  )
}

export function HaloareneMaker({ reducedMotion }: SimulationProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const [start, setStart] = useState<StartId>('toluene')
  const [route, setRoute] = useState<RouteId>('cl2')
  const [replayCount, setReplayCount] = useState(0)

  const outcome: HaloOutcome = haloareneOutcome(start, route)
  const startSp = startSpecies(start)
  const isSandmeyer = route === 'cu-cl' || route === 'cu-br' || route === 'ki'

  const progress = useProgressPlay(`${start}-${route}-${replayCount}`, reducedMotion, 1.05)
  const cycle = useAmbientCycle(isActive, reducedMotion, 2.8, 0.35)

  const liveSummary =
    outcome.kind === 'verdict'
      ? outcome.message
      : `${outcome.reagent}, ${outcome.condition}. Product${outcome.products.length > 1 ? 's' : ''}: ${outcome.products
          .map((p) => `${ROLE_WORD[p.role]}${p.name}, ${p.formula}`)
          .join('; ')}. ${outcome.note}`

  const dual = outcome.kind === 'products' && outcome.products.length === 2
  const products = outcome.kind === 'products' ? outcome.products : []

  const arrowP = segmentProgress(progress, 0.06, 0.54)
  const stemP = segmentProgress(progress, 0.05, 0.22)
  const splitP = segmentProgress(progress, 0.2, 0.44)
  const branchP = segmentProgress(progress, 0.4, 0.68)
  const productP = segmentProgress(progress, 0.52, 0.96)
  const labelP = segmentProgress(progress, 0.14, 0.6)
  const x1P = segmentProgress(progress, 0.44, 0.68)
  const x2P = segmentProgress(progress, 0.62, 0.86)
  const verdictP = segmentProgress(progress, 0.64, 0.96)

  const pulseSin = SMath.sin(cycle * Math.PI * 2)
  const sandmeyerBubbles = [
    { off: 0, dx: -12, r: 3.6 },
    { off: 0.34, dx: 2, r: 3.1 },
    { off: 0.68, dx: 14, r: 3.5 },
  ]

  return (
    <div ref={rootRef} className={styles.sim} data-route={route}>
      <div className={styles.controls}>
        <Segmented label="Starting material" options={START_OPTIONS} value={start} onChange={setStart} />
        <Segmented label="Route" options={ROUTE_OPTIONS} value={route} onChange={setRoute} />
        <div className={styles.actionWrap}>
          <Button variant="secondary" onClick={() => setReplayCount((c) => c + 1)}>
            Replay route
          </Button>
        </div>
      </div>

      <div className={styles.stage}>
        <svg
          className={styles.scene}
          viewBox={`0 0 ${VB.width} ${VB.height}`}
          role="img"
          aria-label={`${startSp.name} with the ${ROUTE_OPTIONS.find((r) => r.value === route)?.label} route`}
        >
          <BenzeneRing x={START_X} y={MID_Y} substituents={startSp.labels} />

          {outcome.kind === 'verdict' && (
            <g>
              <Arrow x1={ARROW_FROM} y1={MID_Y} x2={ARROW_TO} y2={MID_Y} dashed progress={arrowP} />
              {route === 'f2' && (
                <>
                  <circle
                    cx={TEXT_X}
                    cy={MID_Y}
                    r={34 + 6 * pulseSin}
                    fill="var(--caution-soft)"
                    stroke="var(--caution)"
                    strokeWidth={2}
                    opacity={(0.45 + 0.35 * (0.5 + 0.5 * pulseSin)) * segmentProgress(progress, 0.35, 0.8)}
                  />
                  <g className={styles.cross}>
                    {x1P > 0 ? (
                      <line
                        x1={TEXT_X - 26}
                        y1={MID_Y - 26}
                        x2={lerp(TEXT_X - 26, TEXT_X + 26, x1P)}
                        y2={lerp(MID_Y - 26, MID_Y + 26, x1P)}
                      />
                    ) : null}
                    {x2P > 0 ? (
                      <line
                        x1={TEXT_X + 26}
                        y1={MID_Y - 26}
                        x2={lerp(TEXT_X + 26, TEXT_X - 26, x2P)}
                        y2={lerp(MID_Y - 26, MID_Y + 26, x2P)}
                      />
                    ) : null}
                  </g>
                </>
              )}
              <text x={VERDICT_X} y={VERDICT_Y} textAnchor="middle" className={styles.verdict} opacity={verdictP}>
                {wrap(outcome.message, 34).map((line, i) => (
                  <tspan key={line} x={VERDICT_X} dy={i === 0 ? 0 : 26}>
                    {line}
                  </tspan>
                ))}
              </text>
            </g>
          )}

          {outcome.kind === 'products' && (
            <g>
              {dual ? (
                <g>
                  <line
                    x1={ARROW_FROM}
                    y1={MID_Y}
                    x2={lerp(ARROW_FROM, ARROW_FROM + 30, stemP)}
                    y2={MID_Y}
                    strokeWidth={3}
                  />
                  <line
                    x1={ARROW_FROM + 30}
                    y1={MID_Y}
                    x2={ARROW_FROM + 30}
                    y2={lerp(MID_Y, FORK_Y.top, splitP)}
                    strokeWidth={3}
                  />
                  <line
                    x1={ARROW_FROM + 30}
                    y1={MID_Y}
                    x2={ARROW_FROM + 30}
                    y2={lerp(MID_Y, FORK_Y.bottom, splitP)}
                    strokeWidth={3}
                  />
                  <Arrow x1={ARROW_FROM + 30} y1={FORK_Y.top} x2={ARROW_TO} y2={FORK_Y.top} progress={branchP} />
                  <Arrow x1={ARROW_FROM + 30} y1={FORK_Y.bottom} x2={ARROW_TO} y2={FORK_Y.bottom} progress={branchP} />
                </g>
              ) : (
                <Arrow x1={ARROW_FROM} y1={MID_Y} x2={ARROW_TO} y2={MID_Y} progress={arrowP} />
              )}
              <text x={TEXT_X} y={MID_Y - 22} textAnchor="middle" className={styles.reagent} opacity={labelP}>
                {outcome.reagent}
              </text>
              <text x={TEXT_X} y={MID_Y + 36} textAnchor="middle" className={styles.condition} opacity={labelP}>
                {outcome.condition}
              </text>
              {isSandmeyer && (
                <g opacity={labelP}>
                  <Diazonium x={TEXT_X} y={MID_Y + 70} />
                  {sandmeyerBubbles.map((b, i) => {
                    const t = (cycle + b.off) % 1
                    const by = lerp(MID_Y - 52, MID_Y - 98, t)
                    const alpha = SMath.sin(t * Math.PI) * 0.8
                    return (
                      <circle
                        key={i}
                        cx={TEXT_X + b.dx}
                        cy={by}
                        r={b.r}
                        fill="var(--accent-soft)"
                        stroke="var(--accent)"
                        strokeWidth={1.3}
                        opacity={alpha}
                      />
                    )
                  })}
                  <text
                    x={TEXT_X}
                    y={MID_Y - 108 + pulseSin * 2.5}
                    textAnchor="middle"
                    fontSize={16}
                    fontWeight={600}
                    style={{ fill: 'var(--accent)' }}
                  >
                    N₂ ↑
                  </text>
                </g>
              )}
              {products.map((p, i) => {
                const cy = dual ? (i === 0 ? FORK_Y.top : FORK_Y.bottom) : MID_Y
                const s = lerp(0.86, 1, productP)
                return (
                  <g
                    key={p.smiles}
                    opacity={productP}
                    transform={`translate(${PRODUCT_X}, ${cy}) scale(${s}) translate(${-PRODUCT_X}, ${-cy})`}
                  >
                    <BenzeneRing x={PRODUCT_X} y={cy} substituents={p.labels} />
                    {dual && (
                      <text x={(ARROW_FROM + 30 + ARROW_TO) / 2} y={cy - 14} textAnchor="middle" className={styles.caption}>
                        {p.role}
                      </text>
                    )}
                  </g>
                )
              })}
            </g>
          )}
        </svg>
      </div>

      <div className={styles.readout}>
        {outcome.kind === 'verdict' ? (
          <p className={styles.verdictText}>{outcome.message}</p>
        ) : (
          <>
            <ul className={styles.products}>
              {products.map((p) => (
                <li key={p.smiles}>
                  <span className={styles.role}>{p.role === 'single' ? 'Product' : p.role}</span>
                  <span className={styles.name}>{p.name}</span>
                  <span className={styles.formula}>{p.formula}</span>
                </li>
              ))}
            </ul>
            <p className={styles.note}>{outcome.note}</p>
          </>
        )}
      </div>

      <p className={styles.srOnly} aria-live="polite">
        {liveSummary}
      </p>
    </div>
  )
}
