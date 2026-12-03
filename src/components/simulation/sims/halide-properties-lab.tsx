'use client'

import { useRef, useState } from 'react'
import { Button, Segmented } from '@/components/controls'
import { HALOGEN_TONE, halogenLabel } from '@/components/vocab/organic6/tones'
import {
  lerp,
  segmentProgress,
  smooth01,
  useAmbientCycle,
  useProgressPlay,
  useTween,
} from '@/components/animations/c12-unit6/motion'
import {
  HALIDE_HALOGENS,
  TABLE_6_3_LIQUIDS,
  halideProperties,
  table63Liquid,
  type HalideProperties,
} from '@/lib/chem/halide-properties'
import {
  NCERT_TABLE_6_3,
  ROOM_TEMPERATURE_K,
  WATER_DENSITY_G_PER_ML,
  type AlkylGroup,
  type Halogen,
} from '@/lib/chem/ncert-c12-unit6-data'
import { SMath } from '@/lib/stable-math'
import type { SimulationProps } from '../registry'
import { useIsActive } from '../useIsActive'
import styles from './halide-properties-lab.module.css'

const SOURCE_OPTIONS = [
  { value: 'alkyl', label: 'Alkyl halide, R–X' },
  { value: 'liquid', label: 'Liquid from Table 6.3' },
] as const satisfies readonly { value: string; label: string }[]

const ALKYL_OPTIONS = [
  { value: 'methyl', label: 'methyl, CH₃–X' },
  { value: 'ethyl', label: 'ethyl, C₂H₅–X' },
  { value: 'n-propyl', label: 'n-propyl, C₃H₇–X' },
] as const satisfies readonly { value: AlkylGroup; label: string }[]

const HALOGEN_OPTIONS = HALIDE_HALOGENS.map((h) => ({ value: h, label: halogenLabel(h) }))

const LIQUID_OPTIONS = NCERT_TABLE_6_3.map((r) => ({ value: r.ce, label: r.unicode }))

type Source = (typeof SOURCE_OPTIONS)[number]['value']

/** Thermometer scale: 100 K at the bulb (y 340), 400 K at the top (y 40). One drawn unit per kelvin. */
const yOf = (kelvin: number) => 340 - (kelvin - 100)
const TUBE_TOP = 40
const WATER_TOP = 68
const WATER_BOTTOM = 312
const WATER_MID = (WATER_TOP + WATER_BOTTOM) / 2
const NO_BP = "not in this lab's data"

const VAPOUR_PARTICLES = [
  { off: 0.0, x: 156, r: 2.5 },
  { off: 0.25, x: 163, r: 3.0 },
  { off: 0.52, x: 158, r: 2.4 },
  { off: 0.78, x: 162, r: 2.8 },
] as const

const SHAKE_DROPLETS = [
  { x: 336, startY: 92, frac: 0.18 },
  { x: 362, startY: 138, frac: 0.32 },
  { x: 382, startY: 186, frac: 0.48 },
  { x: 342, startY: 232, frac: 0.62 },
  { x: 374, startY: 268, frac: 0.78 },
  { x: 354, startY: 292, frac: 0.88 },
] as const

function summary(p: HalideProperties): string {
  const boil =
    p.bpK === null || p.phase === null
      ? `${p.unicode} has no boiling point in this lab's data.`
      : `${p.unicode} boils at ${p.bpK} K (standard data), so it is ${p.phase === 'gas' ? 'a gas' : 'a liquid'} at ${ROOM_TEMPERATURE_K} K.`
  if (!p.density || !p.layer) return `${boil} Table 6.3 has no density for this compound.`
  return `${boil} Its density is ${p.density.printed} g mL⁻¹, so it ${p.layer} in water (water is ${WATER_DENSITY_G_PER_ML.toFixed(2)} g mL⁻¹).`
}

export function HalidePropertiesLab({ reducedMotion }: SimulationProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const isActive = useIsActive(rootRef)
  const [source, setSource] = useState<Source>('alkyl')
  const [alkyl, setAlkyl] = useState<AlkylGroup>('n-propyl')
  const [halogen, setHalogen] = useState<Halogen>('Br')
  const [liquid, setLiquid] = useState<string>(TABLE_6_3_LIQUIDS[0])
  const [settleCount, setSettleCount] = useState(0)

  const p = source === 'alkyl' ? halideProperties(alkyl, halogen) : table63Liquid(liquid)
  const tone = HALOGEN_TONE[p.halogen]
  const phaseClass = p.phase === 'gas' ? styles.gas : styles.liquid

  const targetLevelY = p.bpK !== null ? yOf(p.bpK) : 340
  const targetHalideTop = p.layer === 'sinks' ? WATER_MID : WATER_TOP
  const tweened = useTween(
    { levelY: targetLevelY, halideTop: targetHalideTop },
    reducedMotion,
    0.7,
    'power2.out',
  )
  const settleRaw = useProgressPlay(`${source}-${alkyl}-${halogen}-${liquid}-${settleCount}`, reducedMotion, 1.05)
  const settleP = smooth01(settleRaw)
  const cycle = useAmbientCycle(isActive, reducedMotion, 2.4, 0.35)

  const levelY = Math.max(TUBE_TOP, Math.min(340, tweened.levelY))
  const halideTop = Math.max(WATER_TOP, Math.min(WATER_MID, tweened.halideTop))
  const layerHeight = WATER_BOTTOM - WATER_MID
  const halideMid = halideTop + layerHeight / 2
  const waterMid = p.layer === 'sinks' ? (WATER_TOP + WATER_MID) / 2 : (WATER_MID + WATER_BOTTOM) / 2
  const dropletRadius = 4.8 * (1 - segmentProgress(settleP, 0.65, 1))

  return (
    <div ref={rootRef} className={styles.sim}>
      <div className={styles.controls}>
        <Segmented label="Compounds" options={SOURCE_OPTIONS} value={source} onChange={setSource} />
        {source === 'alkyl' ? (
          <>
            <Segmented label="Alkyl group" options={ALKYL_OPTIONS} value={alkyl} onChange={setAlkyl} />
            <Segmented label="Halogen" options={HALOGEN_OPTIONS} value={halogen} onChange={setHalogen} />
          </>
        ) : (
          <Segmented label="Liquid" options={LIQUID_OPTIONS} value={liquid} onChange={setLiquid} />
        )}
        <div className={styles.actionWrap}>
          <Button variant="secondary" onClick={() => setSettleCount((c) => c + 1)}>
            Shake &amp; settle
          </Button>
        </div>
      </div>

      <div className={styles.stage}>
        <svg
          className={styles.scene}
          viewBox="0 0 520 380"
          role="img"
          aria-label={`Thermometer and test tube for ${p.unicode}: boiling point ${p.bpK === null ? NO_BP : `${p.bpK} K`}, density ${p.density ? `${p.density.printed} g mL⁻¹` : 'not in Table 6.3'}`}
        >
          {/* Thermometer: boiling point against the room-temperature line */}
          <text x={160} y={28} textAnchor="middle" className={styles.title}>boiling point / K</text>
          <line x1={20} x2={146} y1={yOf(ROOM_TEMPERATURE_K)} y2={yOf(ROOM_TEMPERATURE_K)} className={styles.roomLine} />
          <text x={20} y={yOf(ROOM_TEMPERATURE_K) - 8} className={styles.muted}>room 298 K</text>
          <rect x={150} y={TUBE_TOP} width={20} height={300} rx={10} className={styles.glass} />
          {p.bpK !== null ? (
            <rect x={154} y={levelY} width={12} height={Math.max(0, 350 - levelY)} className={phaseClass} />
          ) : null}
          {p.bpK !== null && p.phase === 'gas' && levelY - TUBE_TOP > 24
            ? VAPOUR_PARTICLES.map((vp, i) => {
                const t = (cycle + vp.off) % 1
                const vy = lerp(levelY - 6, TUBE_TOP + 10, t)
                const alpha = SMath.sin(t * Math.PI) * 0.85
                return (
                  <circle
                    key={i}
                    cx={vp.x}
                    cy={vy}
                    r={vp.r}
                    fill="var(--vapour)"
                    stroke="var(--fg-muted)"
                    strokeWidth={0.9}
                    opacity={alpha}
                  />
                )
              })
            : null}
          <circle cx={160} cy={350} r={17} className={styles.glass} />
          {p.bpK !== null ? <circle cx={160} cy={350} r={13} className={phaseClass} /> : null}
          {p.parent ? (
            <>
              <line x1={140} x2={150} y1={yOf(p.parent.bpK)} y2={yOf(p.parent.bpK)} className={styles.parentTick} />
              <text x={134} y={yOf(p.parent.bpK) + 5} textAnchor="end" className={styles.label}>
                {p.parent.unicode} {p.parent.bpK} K
              </text>
            </>
          ) : null}
          {p.bpK !== null && p.phase !== null ? (
            <>
              <text x={172} y={levelY + 5} className={styles.value}>{p.bpK} K</text>
              <text x={172} y={levelY + 23} className={styles.phase}>{p.phase}</text>
            </>
          ) : (
            <>
              <text x={20} y={200} className={styles.muted}>boiling point</text>
              <text x={20} y={218} className={styles.muted}>not in this</text>
              <text x={20} y={236} className={styles.muted}>lab&apos;s data</text>
            </>
          )}

          {/* Test tube: where the liquid settles against water */}
          <text x={360} y={28} textAnchor="middle" className={styles.title}>density / g mL⁻¹</text>
          <rect x={320} y={64} width={80} height={252} rx={8} className={styles.glass} />
          {p.density && p.layer ? (
            <>
              <rect x={324} y={WATER_TOP} width={72} height={WATER_BOTTOM - WATER_TOP} className={styles.water} />
              <rect
                x={324}
                y={halideTop}
                width={72}
                height={layerHeight}
                style={{ fill: tone, fillOpacity: lerp(0.32, 0.85, settleP) }}
                className={styles.halideLayer}
              />
              {dropletRadius > 0.05
                ? SHAKE_DROPLETS.map((d, i) => {
                    const targetY = halideTop + 14 + d.frac * (layerHeight - 28)
                    return (
                      <circle
                        key={i}
                        cx={d.x}
                        cy={lerp(d.startY, targetY, settleP)}
                        r={dropletRadius}
                        fill={tone}
                        opacity={0.85}
                      />
                    )
                  })
                : null}
              <text x={412} y={waterMid - 4} className={styles.label}>water</text>
              <text x={412} y={waterMid + 14} className={styles.label}>1.00</text>
              <text x={412} y={halideMid - 4} className={styles.value}>{p.density.printed}</text>
              <text x={412} y={halideMid + 14} className={styles.label}>g mL⁻¹</text>
              <text x={412} y={halideMid + 34} className={styles.phase}>{p.layer}</text>
            </>
          ) : (
            <>
              <rect x={324} y={WATER_TOP} width={72} height={WATER_BOTTOM - WATER_TOP} className={styles.water} />
              <text x={412} y={WATER_MID - 4} className={styles.label}>water</text>
              <text x={412} y={WATER_MID + 14} className={styles.label}>1.00</text>
              <text x={360} y={345} textAnchor="middle" className={styles.muted}>density not in Table 6.3</text>
            </>
          )}
        </svg>
      </div>

      <div className={styles.readout}>
        <div className={styles.stat}>
          <span className={styles.statLabel}>{p.unicode}, boiling point{p.bpK === null ? '' : ' (standard data)'}</span>
          <span className={styles.statValue}>{p.bpK === null ? NO_BP : `${p.bpK} K`}</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statLabel}>At {ROOM_TEMPERATURE_K} K</span>
          <span className={styles.statValue}>{p.phase === null ? NO_BP : p.phase === 'gas' ? 'gas' : 'liquid'}</span>
        </div>
        {p.parent ? (
          <div className={styles.stat}>
            <span className={styles.statLabel}>Parent alkane</span>
            <span className={styles.statValue}>{p.parent.unicode}: {p.parent.bpK} K</span>
          </div>
        ) : null}
        <div className={styles.stat}>
          <span className={styles.statLabel}>Density (Table 6.3)</span>
          <span className={styles.statValue}>{p.density ? `${p.density.printed} g mL⁻¹` : 'not in Table 6.3'}</span>
        </div>
      </div>

      <p className={styles.srOnly} aria-live="polite">
        {summary(p)}
      </p>
    </div>
  )
}
