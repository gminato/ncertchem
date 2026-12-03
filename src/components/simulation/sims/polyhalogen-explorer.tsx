'use client'

import { useRef, useState } from 'react'
import { Button, Segmented, Toggle } from '@/components/controls'
import { SimulationControls } from '@/components/simulation/Simulation'
import type { SimulationProps } from '@/components/simulation/registry'
import { useIsActive } from '@/components/simulation/useIsActive'
import {
  lerp,
  quadPoint,
  segmentProgress,
  useAmbientCycle,
  useProgressPlay,
  useTween,
} from '@/components/animations/c12-unit6/motion'
import motionStyles from '@/components/animations/c12-unit6/motion.module.css'
import { SkeletalFormula, drawingFrame } from '@/components/organic'
import { HALOGEN_TONE } from '@/components/vocab/organic6'
import { formulaUnicode } from '@/lib/chem/haloalkanes'
import { molecularFormula, parseSmiles } from '@/lib/chem/molecule-parse'
import { SMath } from '@/lib/stable-math'
import {
  FOOD_CHAIN_LEVELS,
  POLYHALOGEN_COMPOUNDS,
  atmosphereSummary,
  chloroformGuardNote,
  chloroformSummary,
  ddtSummary,
  findPolyhalogen,
  ozoneThinned,
  phosgeneForms,
  systematicName,
  type AtmosphereLayer,
  type FoodChainLevel,
  type PolyhalogenCompound,
  type PolyhalogenId,
} from '@/lib/chem/polyhalogen'
import styles from './polyhalogen-explorer.module.css'

const SVG_W = 600
const SVG_H = 500

const BOTTLE_FILL = [
  { value: 'brown', label: 'Brown glass' },
  { value: 'clear', label: 'Clear glass' },
] as const
const FILL_OPTIONS = [
  { value: 'full', label: 'Full to the top' },
  { value: 'half', label: 'Half empty' },
] as const
const LAYER_OPTIONS = [
  { value: 'ground', label: 'Ground' },
  { value: 'troposphere', label: 'Lower air' },
  { value: 'stratosphere', label: 'Stratosphere' },
] as const
const LEVEL_OPTIONS = [
  { value: '0', label: 'Water' },
  { value: '1', label: 'Small fish' },
  { value: '2', label: 'Fish-eating bird' },
] as const
const AIR_OPTIONS = [
  { value: 'low', label: 'Low level' },
  { value: 'high', label: 'Higher level' },
] as const

const LAYER_Y: Record<AtmosphereLayer, number> = { ground: 384, troposphere: 318, stratosphere: 216 }
const CHAIN_X = [110, 300, 490] as const
const CHAIN_DOTS = [2, 6, 12] as const

/** Deterministic dots for a molecule count that stands for "more" or "less", not a measured amount. */
function dotPositions(count: number, x0: number, y0: number, w: number, h: number) {
  return Array.from({ length: count }, (_, i) => ({ x: x0 + ((i * 137) % w), y: y0 + ((i * 71) % h) }))
}

interface SceneProps {
  compound: PolyhalogenCompound
  light: boolean
  bottle: 'brown' | 'clear'
  fill: 'full' | 'half'
  layer: AtmosphereLayer
  level: FoodChainLevel
  air: 'low' | 'high'
  released: boolean
  play: number
  cycle: number
  reducedMotion: boolean
  active: boolean
  onSelectLevel: (lvl: FoodChainLevel) => void
}

function ChloroformScene({
  light,
  bottle,
  fill,
  play,
  cycle,
  reducedMotion,
  active,
}: Pick<SceneProps, 'light' | 'bottle' | 'fill' | 'play' | 'cycle' | 'reducedMotion' | 'active'>) {
  const phosgene = phosgeneForms({ light, bottle, fill })
  const liquidTop = fill === 'full' ? 212 : 330
  const rayTargetX = bottle === 'brown' ? 222 : 284
  const rayReach = lerp(40, rayTargetX, segmentProgress(play, 0.05, 0.55))
  const gasRise = segmentProgress(play, 0.3, 0.92)

  return (
    <g>
      <rect x={270} y={166} width={60} height={14} rx={4} fill="var(--fg-subtle)" />
      <rect
        x={230}
        y={180}
        width={140}
        height={220}
        rx={18}
        fill={bottle === 'brown' ? 'var(--glass-amber)' : 'var(--glass-fill)'}
        stroke="var(--glass-wall)"
        strokeWidth={3}
      />
      <rect
        x={236}
        y={liquidTop}
        width={128}
        height={396 - liquidTop}
        rx={12}
        fill="var(--liquid)"
        stroke="var(--liquid-edge)"
        strokeWidth={2}
      />
      {fill === 'half' && (
        <text x={300} y={318} textAnchor="middle" fontSize={16} fill="var(--fg-muted)">
          air
        </text>
      )}
      {light && (
        <g stroke="var(--caution)" strokeWidth={4} strokeDasharray="12 9" strokeLinecap="round">
          <line x1={30} y1={250} x2={Math.min(200, rayReach)} y2={250} className={reducedMotion ? undefined : motionStyles.flowDash} />
          <line x1={30} y1={290} x2={Math.min(200, rayReach)} y2={290} className={reducedMotion ? undefined : motionStyles.flowDash} />
          <line x1={30} y1={330} x2={Math.min(200, rayReach)} y2={330} className={reducedMotion ? undefined : motionStyles.flowDash} />
        </g>
      )}
      {light && !reducedMotion && active && [250, 290, 330].map((ry, i) => (
        <circle
          key={ry}
          cx={lerp(34, bottle === 'brown' ? 216 : 272, (cycle + i * 0.28) % 1)}
          cy={ry}
          r={4}
          fill="var(--caution)"
          opacity={0.85}
        />
      ))}
      {light && (
        <text x={30} y={226} fontSize={16} fill="var(--fg-muted)">
          light
        </text>
      )}
      {phosgene && (
        <g opacity={lerp(0.25, 1, gasRise)}>
          {[
            [262, 260],
            [290, 244],
            [318, 266],
            [276, 286],
            [306, 288],
          ].map(([cx, cy], idx) => {
            const floatOffset = reducedMotion ? 0 : ((cycle * 30 + idx * 7) % 30)
            const curY = cy - floatOffset
            return (
              <circle
                key={`${cx}-${cy}`}
                cx={cx}
                cy={curY}
                r={14}
                fill="var(--ox)"
                opacity={reducedMotion ? 0.55 : 0.65 * (1 - floatOffset / 34)}
              />
            )
          })}
          <text x={392} y={250} fontSize={16} fill="var(--fg)">
            phosgene
          </text>
          <text x={392} y={272} fontSize={16} fill="var(--fg)">
            COCl₂ forms
          </text>
        </g>
      )}
      <text x={300} y={432} textAnchor="middle" fontSize={16} fill="var(--fg-muted)">
        {phosgene
          ? 'Air and light, clear glass, half empty: phosgene forms'
          : `Phosgene does not form: ${chloroformGuardNote({ light, bottle, fill })}`}
      </text>
    </g>
  )
}

function AtmosphereScene({
  compound,
  layer,
  cycle,
  reducedMotion,
  active,
}: {
  compound: PolyhalogenCompound
  layer: AtmosphereLayer
  cycle: number
  reducedMotion: boolean
  active: boolean
}) {
  const thinned = ozoneThinned(layer)
  const graph = parseSmiles(compound.smiles)
  const tweened = useTween({ molY: LAYER_Y[layer] }, reducedMotion, 0.75)
  const bob = reducedMotion || !active ? 0 : SMath.sin(cycle * Math.PI * 2) * 3.5
  const clOffset = reducedMotion || !active ? 0 : SMath.sin(cycle * Math.PI * 2) * 8

  return (
    <g>
      <rect x={20} y={170} width={560} height={92} fill="var(--accent-soft)" />
      <rect x={20} y={262} width={560} height={118} fill="var(--surface)" />
      <rect x={20} y={380} width={560} height={40} fill="var(--border)" />
      <text x={580} y={200} textAnchor="end" fontSize={16} fill="var(--fg-muted)">
        stratosphere
      </text>
      <text x={580} y={290} textAnchor="end" fontSize={16} fill="var(--fg-muted)">
        troposphere
      </text>
      <text x={580} y={406} textAnchor="end" fontSize={16} fill="var(--fg-muted)">
        ground
      </text>
      <text x={300} y={208} textAnchor="middle" fontSize={16} fill="var(--fg)">
        {thinned ? 'ozone layer, thinned' : 'ozone layer'}
      </text>
      {Array.from({ length: 9 }, (_, i) => i).map((i) => {
        const isGap = thinned && i % 3 === 1
        if (isGap) {
          if (reducedMotion || !active) return null
          return (
            <circle
              key={i}
              cx={236 + i * 40}
              cy={238}
              r={lerp(6, 13, cycle)}
              fill="none"
              stroke="var(--red)"
              strokeWidth={1.8}
              opacity={0.6 * (1 - cycle)}
            />
          )
        }
        return <circle key={i} cx={236 + i * 40} cy={238} r={7} fill="var(--accent)" />
      })}
      <line
        x1={44}
        y1={370}
        x2={44}
        y2={200}
        stroke="var(--fg-muted)"
        strokeWidth={3}
        strokeDasharray="8 7"
        className={reducedMotion ? undefined : motionStyles.flowDash}
      />
      <polygon points="44,188 37,204 51,204" fill="var(--fg-muted)" />
      <SkeletalFormula graph={graph} scale={34} x={100} y={tweened.molY + bob} />
      {layer === 'stratosphere' && (
        <g>
          <text x={176 + clOffset} y={LAYER_Y.stratosphere + 6} fontSize={18} fontWeight={600} fill="var(--red)">
            Cl•
          </text>
          {!reducedMotion && active && (
            <line
              x1={198 + clOffset}
              y1={LAYER_Y.stratosphere + 10}
              x2={272}
              y2={234}
              stroke="var(--red)"
              strokeWidth={1.6}
              strokeDasharray="5 4"
              opacity={0.65}
            />
          )}
        </g>
      )}
    </g>
  )
}

function ChainScene({
  level,
  play,
  cycle,
  reducedMotion,
  active,
  onSelectLevel,
}: {
  level: FoodChainLevel
  play: number
  cycle: number
  reducedMotion: boolean
  active: boolean
  onSelectLevel: (lvl: FoodChainLevel) => void
}) {
  const pulseR = reducedMotion || !active ? 5 : 4.5 + 1.2 * SMath.sin(cycle * Math.PI * 2)
  return (
    <g>
      {CHAIN_X.map((cx, k) => {
        const isCurrent = k === level
        const stageAppear = segmentProgress(play, k * 0.14, k * 0.14 + 0.45)
        return (
          <g
            key={FOOD_CHAIN_LEVELS[k]}
            className={styles.clickable}
            role="button"
            tabIndex={0}
            aria-label={`Select ${FOOD_CHAIN_LEVELS[k]}`}
            onClick={() => onSelectLevel(k as FoodChainLevel)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onSelectLevel(k as FoodChainLevel)
              }
            }}
          >
            <ellipse
              cx={cx}
              cy={300}
              rx={70}
              ry={44}
              fill="var(--surface-raised)"
              stroke={isCurrent ? 'var(--accent)' : 'var(--border)'}
              strokeWidth={isCurrent ? 5 : 2}
            />
            {dotPositions(CHAIN_DOTS[k], cx - 42, 288, 80, 36).map((p, i) => (
              <circle
                key={i}
                cx={p.x + 2}
                cy={p.y - 4}
                r={isCurrent ? pulseR : 5}
                fill="var(--ox)"
                opacity={lerp(0.25, 1, stageAppear)}
              />
            ))}
            <text x={cx} y={372} textAnchor="middle" fontSize={16} fill="var(--fg)">
              {FOOD_CHAIN_LEVELS[k]}
            </text>
          </g>
        )
      })}
      <line x1={186} y1={300} x2={214} y2={300} stroke="var(--fg-subtle)" strokeWidth={3} />
      <line x1={386} y1={300} x2={414} y2={300} stroke="var(--fg-subtle)" strokeWidth={3} />
      {!reducedMotion && active && (
        <>
          <circle cx={lerp(186, 214, cycle)} cy={300} r={4.5} fill="var(--ox)" />
          <circle cx={lerp(386, 414, (cycle + 0.4) % 1)} cy={300} r={4.5} fill="var(--ox)" />
        </>
      )}
      <text x={300} y={420} textAnchor="middle" fontSize={16} fill="var(--fg-muted)">
        Schematic, not to scale: DDT builds up in fatty tissue over time.
      </text>
    </g>
  )
}

function AirScene({
  air,
  cycle,
  reducedMotion,
  active,
}: {
  air: 'low' | 'high'
  cycle: number
  reducedMotion: boolean
  active: boolean
}) {
  const count = air === 'low' ? 3 : 12
  return (
    <g>
      <rect x={40} y={196} width={520} height={200} rx={14} fill="var(--surface)" stroke="var(--border)" strokeWidth={2} />
      {dotPositions(count, 90, 230, 420, 140).map((p, i) => {
        const dx = reducedMotion || !active ? 0 : SMath.sin((cycle + i * 0.17) * Math.PI * 2) * 10
        const dy = reducedMotion || !active ? 0 : SMath.cos((cycle + i * 0.23) * Math.PI * 2) * 8
        return (
          <circle
            key={i}
            cx={p.x + dx}
            cy={p.y + dy}
            r={9}
            fill="var(--accent-soft)"
            stroke="var(--accent)"
            strokeWidth={2}
          />
        )
      })}
      <text x={300} y={430} textAnchor="middle" fontSize={16} fill="var(--fg-muted)">
        {air === 'low' ? 'Air at a low level: hearing and vision slightly impaired' : 'Air at a higher level: dizziness, nausea and numbness'}
      </text>
    </g>
  )
}

function IodineScene({
  released,
  play,
  cycle,
  reducedMotion,
  active,
}: {
  released: boolean
  play: number
  cycle: number
  reducedMotion: boolean
  active: boolean
}) {
  const carrierIodines = [
    { x: 80, y: 262 },
    { x: 120, y: 282 },
    { x: 160, y: 262 },
  ]
  const woundIodines = [
    { x: 350, y: 270 },
    { x: 430, y: 310 },
    { x: 510, y: 270 },
  ]
  const progress = released ? segmentProgress(play, 0.05, 0.85) : 0
  const pulse = reducedMotion || !active ? 0 : SMath.sin(cycle * Math.PI * 2) * 3

  return (
    <g>
      <rect x={40} y={220} width={160} height={110} rx={14} fill="var(--surface)" stroke="var(--border)" strokeWidth={2} />
      <text x={120} y={366} textAnchor="middle" fontSize={16} fill="var(--fg)">
        {released ? 'empty CHI₃ stays behind' : 'CHI₃ carries three iodine atoms'}
      </text>
      <rect
        x={280}
        y={220}
        width={280}
        height={150}
        rx={60}
        fill="var(--surface)"
        stroke="var(--caution)"
        strokeWidth={3}
        strokeDasharray={released ? undefined : '8 8'}
      />
      <text x={420} y={206} textAnchor="middle" fontSize={16} fill="var(--fg-muted)">
        wound
      </text>
      {carrierIodines.map((start, i) => {
        const end = woundIodines[i]
        const ctrl = { x: (start.x + end.x) / 2, y: 225 - i * 10 }
        const pt = released ? quadPoint(start, ctrl, end, progress) : start
        const wobble = released ? pulse * (i === 1 ? -0.6 : 0.6) : 0
        return (
          <g key={i}>
            <circle cx={pt.x} cy={pt.y + wobble} r={15} fill={HALOGEN_TONE.I} />
            <text x={pt.x} y={pt.y + wobble + 5} textAnchor="middle" fontSize={16} fill="var(--surface)">
              I
            </text>
          </g>
        )
      })}
    </g>
  )
}

function Scene(props: SceneProps) {
  const { compound } = props
  switch (compound.id) {
    case 'chloroform':
      return (
        <ChloroformScene
          light={props.light}
          bottle={props.bottle}
          fill={props.fill}
          play={props.play}
          cycle={props.cycle}
          reducedMotion={props.reducedMotion}
          active={props.active}
        />
      )
    case 'carbon-tetrachloride':
    case 'freon-12':
      return (
        <AtmosphereScene
          compound={compound}
          layer={props.layer}
          cycle={props.cycle}
          reducedMotion={props.reducedMotion}
          active={props.active}
        />
      )
    case 'ddt':
      return (
        <ChainScene
          level={props.level}
          play={props.play}
          cycle={props.cycle}
          reducedMotion={props.reducedMotion}
          active={props.active}
          onSelectLevel={props.onSelectLevel}
        />
      )
    case 'dichloromethane':
      return (
        <AirScene
          air={props.air}
          cycle={props.cycle}
          reducedMotion={props.reducedMotion}
          active={props.active}
        />
      )
    case 'iodoform':
      return (
        <IodineScene
          released={props.released}
          play={props.play}
          cycle={props.cycle}
          reducedMotion={props.reducedMotion}
          active={props.active}
        />
      )
  }
}

function liveText(p: Pick<SceneProps, 'compound' | 'light' | 'bottle' | 'fill' | 'layer' | 'level' | 'air' | 'released'>): string {
  const c = p.compound
  switch (c.id) {
    case 'chloroform':
      return chloroformSummary({ light: p.light, bottle: p.bottle, fill: p.fill })
    case 'carbon-tetrachloride':
    case 'freon-12':
      return atmosphereSummary(c, p.layer)
    case 'ddt':
      return ddtSummary(p.level)
    case 'dichloromethane':
      return p.air === 'low' ? c.effects[0] : c.effects[1]
    case 'iodoform':
      return p.released
        ? 'Iodoform releases its free iodine, which is the part that kills microbes. The empty molecule stays behind.'
        : 'Iodoform keeps its iodine in the molecule until it is released.'
  }
}

export function PolyhalogenExplorer({ reducedMotion }: SimulationProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const active = useIsActive(rootRef)

  const [id, setId] = useState<PolyhalogenId>('chloroform')
  const [light, setLight] = useState(true)
  const [bottle, setBottle] = useState<'brown' | 'clear'>('brown')
  const [fill, setFill] = useState<'full' | 'half'>('full')
  const [layer, setLayer] = useState<AtmosphereLayer>('ground')
  const [level, setLevel] = useState<FoodChainLevel>(0)
  const [air, setAir] = useState<'low' | 'high'>('low')
  const [released, setReleased] = useState(false)
  const [replayCount, setReplayCount] = useState(0)

  const compound = findPolyhalogen(id)
  const graph = parseSmiles(compound.smiles)
  const frame = drawingFrame(graph, 1)
  const scale = Math.min(56, 500 / frame.bounds.width, 200 / frame.bounds.height)

  const play = useProgressPlay(
    `${id}-${light}-${bottle}-${fill}-${layer}-${level}-${air}-${released}-${replayCount}`,
    reducedMotion,
    1.1,
  )
  const cycle = useAmbientCycle(active, reducedMotion, 3.2, 0.35)

  const summary = liveText({ compound, light, bottle, fill, layer, level, air, released })

  return (
    <div ref={rootRef} className={styles.sim}>
      <SimulationControls>
        <label className={styles.select}>
          <span>Compound</span>
          <select value={id} onChange={(e) => setId(e.target.value as PolyhalogenId)}>
            {POLYHALOGEN_COMPOUNDS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.common}
              </option>
            ))}
          </select>
        </label>
        {compound.id === 'chloroform' && (
          <>
            <Toggle label="Light" checked={light} onChange={setLight} />
            <Segmented label="Bottle" options={BOTTLE_FILL} value={bottle} onChange={setBottle} />
            <Segmented label="Fill" options={FILL_OPTIONS} value={fill} onChange={setFill} />
          </>
        )}
        {(compound.id === 'carbon-tetrachloride' || compound.id === 'freon-12') && (
          <Segmented label="Where the molecule is" options={LAYER_OPTIONS} value={layer} onChange={setLayer} />
        )}
        {compound.id === 'ddt' && (
          <Segmented
            label="Food chain level"
            options={LEVEL_OPTIONS}
            value={String(level) as '0' | '1' | '2'}
            onChange={(v) => setLevel(Number(v) as FoodChainLevel)}
          />
        )}
        {compound.id === 'dichloromethane' && <Segmented label="Air level" options={AIR_OPTIONS} value={air} onChange={setAir} />}
        {compound.id === 'iodoform' && <Toggle label="Iodine released into the wound" checked={released} onChange={setReleased} />}
        <Button variant="secondary" onClick={() => setReplayCount((c) => c + 1)}>
          Replay scene
        </Button>
      </SimulationControls>

      <div className={styles.stage}>
        <svg className={styles.scene} viewBox={`0 0 ${SVG_W} ${SVG_H}`} role="img" aria-label={`${compound.common}: structure and scene`}>
          <SkeletalFormula graph={graph} scale={scale} x={SVG_W / 2} y={105} />
          <g transform="translate(0 60)">
            <Scene
              compound={compound}
              light={light}
              bottle={bottle}
              fill={fill}
              layer={layer}
              level={level}
              air={air}
              released={released}
              play={play}
              cycle={cycle}
              reducedMotion={reducedMotion}
              active={active}
              onSelectLevel={setLevel}
            />
          </g>
        </svg>
      </div>

      <div className={styles.info}>
        <h4 className={styles.name}>{compound.common}</h4>
        <p className={styles.formula}>
          {formulaUnicode(molecularFormula(graph))} · Name: {systematicName(compound)}
        </p>
        <div className={styles.columns}>
          <div>
            <h5 className={styles.heading}>Uses</h5>
            <ul className={styles.list}>
              {compound.uses.map((u) => (
                <li key={u}>{u}</li>
              ))}
            </ul>
          </div>
          <div>
            <h5 className={styles.heading}>Effects</h5>
            <ul className={styles.list}>
              {compound.effects.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <p className={styles.srOnly} aria-live="polite">
        {summary}
      </p>
    </div>
  )
}
