'use client'

import { useMemo, useRef, useState } from 'react'
import { Button, Toggle } from '@/components/controls'
import { SimulationControls } from '@/components/simulation/Simulation'
import type { SimulationProps } from '@/components/simulation/registry'
import { useIsActive } from '@/components/simulation/useIsActive'
import { useAmbientCycle, useTween } from '@/components/animations/c12-unit6/motion'
import { SkeletalFormula } from '@/components/organic'
import { iupacNameFromSmiles } from '@/lib/chem/iupac-organic'
import { molecularFormula, parseSmiles } from '@/lib/chem/molecule-parse'
import type { MolGraph } from '@/lib/chem/molecule-graph'
import { NCERT_HALOARENE_HYDROLYSIS } from '@/lib/chem/ncert-c12-unit6-data'
import {
  CHARGE_SITES,
  carbanionContributors,
  nitroOxygenContributorSmiles,
  withResonantNitroChargesOnly,
  nitroSubstrateSmiles,
  nitroVerdict,
  printedHydrolysisCase,
  type ChargeSite,
} from '@/lib/chem/nitro-activation'
import styles from './nitro-activation.module.css'

type Pattern = readonly number[]

const PRESETS: readonly { id: string; label: string; positions: Pattern }[] = [
  { id: 'none', label: 'Chlorobenzene', positions: [] },
  { id: 'p', label: '4-nitro', positions: [4] },
  { id: 'm', label: '3-nitro', positions: [3] },
  { id: 'o-p', label: '2,4-dinitro', positions: [2, 4] },
  { id: 'trio', label: '2,4,6-trinitro', positions: [2, 4, 6] },
]

const SAME = (a: Pattern, b: Pattern) => a.length === b.length && a.every((p, i) => p === b[i])

/** Subscript digits in a formula, e.g. C6H4ClNO2. */
const SUB: Record<string, string> = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' }
const subscript = (f: string) => f.replace(/[0-9]/g, (d) => SUB[d])

/** One drawing scale for every structure in this view, so the contributors match the substrate. */
const DRAW_SCALE = 28
const SUBSTRATE_SCALE = 24
const MAX_TEMP_K = NCERT_HALOARENE_HYDROLYSIS[0].temperatureK ?? 623

/** Index of the atom that carries the negative charge (the ring carbon that holds it). */
function chargedAtom(g: MolGraph): number {
  return g.atoms.findIndex((a) => (a.charge ?? 0) < 0)
}

function verdictSentence(positions: Pattern): string {
  const v = nitroVerdict(positions)
  if (positions.length === 0) return 'No nitro group: nothing stabilises the carbanion, so the reaction needs the harsh conditions.'
  if (v.activated) {
    const sites = v.reachingSites.map((c) => `C${c}`).join(' and ')
    return `Activated: the negative charge reaches ${sites}, and a nitro group sits on it, so resonance spreads the charge onto NO₂.`
  }
  const meta = v.metaPositions.map((p) => `C${p}`).join(' and ')
  return `Not activated: the charge reaches only C2, C4 and C6, and no nitro group is there. The nitro group at ${meta} never takes the charge.`
}

function conditionSentence(positions: Pattern): string {
  const entry = printedHydrolysisCase(positions)
  if (!entry) return 'NCERT prints no conditions for this arrangement.'
  return `NCERT conditions for this case: ${entry.conditions.replace(/ {2}/g, ' ')}.`
}

function nitroFormHeading(positions: Pattern): string {
  if (nitroVerdict(positions).activated) return 'Resonance onto NO₂: the nitro O takes the charge'
  if (positions.length === 0) return 'No NO₂ group, so no nitro-O form'
  return 'No nitro-O form: the charge never reaches NO₂'
}

interface ChargeHop {
  kind: 'ring' | 'nitro'
  site: ChargeSite
  col: number
  label: string
}

function buildHops(positions: Pattern): ChargeHop[] {
  const contributors = carbanionContributors(positions)
  const hops: ChargeHop[] = []
  contributors.forEach((c, col) => {
    hops.push({
      kind: 'ring',
      site: c.chargeAt,
      col,
      label: c.reachesNitro
        ? `Charge on C${c.chargeAt} (bears NO₂ — ready to spill)`
        : `Charge on C${c.chargeAt}`,
    })
    if (c.reachesNitro) {
      hops.push({
        kind: 'nitro',
        site: c.chargeAt,
        col,
        label: `Spills from C${c.chargeAt} onto NO₂ oxygens`,
      })
    }
  })
  return hops
}

function conditionSeverity(positions: Pattern): { pct: number; readout: string } {
  const entry = printedHydrolysisCase(positions)
  if (!entry) {
    return { pct: 0, readout: 'Not tabulated in NCERT' }
  }
  if (entry.temperatureK === null) {
    return { pct: 16, readout: entry.conditions }
  }
  const baseTemp = 310
  const pct = Math.round(((entry.temperatureK - baseTemp) / (MAX_TEMP_K - baseTemp)) * 84 + 16)
  const pressure = entry.pressureAtm === null ? '' : `, ${entry.pressureAtm} atm`
  return { pct: Math.max(16, Math.min(100, pct)), readout: `${entry.reagent}, ${entry.temperatureK} K${pressure}` }
}

export function NitroActivation({ reducedMotion }: SimulationProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const active = useIsActive(rootRef)

  const [positions, setPositions] = useState<Pattern>([4])
  const [autoFlow, setAutoFlow] = useState(true)
  const [manualHop, setManualHop] = useState(0)

  const substrateSmiles = useMemo(() => nitroSubstrateSmiles(positions), [positions])
  const substrate = useMemo(() => parseSmiles(substrateSmiles), [substrateSmiles])
  const substrateName = iupacNameFromSmiles(substrateSmiles)
  const formula = molecularFormula(substrate)
  const contributors = useMemo(() => carbanionContributors(positions), [positions])
  const graphs = useMemo(() => contributors.map((c) => withResonantNitroChargesOnly(parseSmiles(c.smiles))), [contributors])
  const verdict = nitroVerdict(positions)
  const nitroForms = useMemo(
    () =>
      CHARGE_SITES.map((site) =>
        verdict.reachingSites.includes(site)
          ? withResonantNitroChargesOnly(parseSmiles(nitroOxygenContributorSmiles(positions, site)))
          : null,
      ),
    [positions, verdict.reachingSites],
  )
  const sentence = verdictSentence(positions)
  const conditions = conditionSentence(positions)
  const verdictLine = verdict.activated ? 'Activated' : 'Not activated'
  const summary = `${substrateName}. ${sentence} ${conditions}`
  const cellX = [95, 280, 465]

  const hops = useMemo(() => buildHops(positions), [positions])
  const cycle = useAmbientCycle(active && autoFlow, reducedMotion, Math.max(3.2, hops.length * 1.1), 0.35)
  const defaultSettledHop = Math.max(
    0,
    hops.findIndex((h) => h.kind === 'nitro'),
  )
  const activeHopIdx = reducedMotion
    ? autoFlow
      ? defaultSettledHop
      : manualHop % hops.length
    : autoFlow
      ? Math.floor(cycle * hops.length) % hops.length
      : manualHop % hops.length
  const activeHop = hops[activeHopIdx] ?? hops[0]

  const thermo = conditionSeverity(positions)
  const thermoAnim = useTween({ pct: thermo.pct }, reducedMotion, 0.7)

  return (
    <div ref={rootRef} className={styles.root} data-testid="nitro-activation">
      <div className={styles.layout}>
        <figure className={styles.stage}>
          <svg viewBox="0 0 560 870" role="img" aria-label={`${substrateName}. ${sentence}`} className={styles.drawing} data-testid="nitro-drawing">
            <SkeletalFormula graph={substrate} scale={SUBSTRATE_SCALE} x={110} y={118} highlightAtoms={[1]} />
            <text x={200} y={92} fontSize={18} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
              {substrateName}
            </text>
            <text x={200} y={122} fontSize={16} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
              Attack at C1 (shaded): OH⁻
            </text>
            <text x={200} y={150} fontSize={16} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
              takes the place of Cl⁻
            </text>
            {contributors.map((c, i) => {
              const g = graphs[i]
              const isRingFocused = activeHop.col === i && activeHop.kind === 'ring'
              const isSpillPair = activeHop.col === i && activeHop.kind === 'nitro'
              const isFocused = isRingFocused || isSpillPair
              const hopIdx = hops.findIndex((h) => h.kind === 'ring' && h.col === i)
              return (
                <g
                  key={c.chargeAt}
                  className={styles.clickable}
                  role="button"
                  tabIndex={0}
                  aria-label={`Spotlight negative charge on C${c.chargeAt}`}
                  onClick={() => {
                    setAutoFlow(false)
                    setManualHop(hopIdx >= 0 ? hopIdx : 0)
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      setAutoFlow(false)
                      setManualHop(hopIdx >= 0 ? hopIdx : 0)
                    }
                  }}
                >
                  <rect
                    x={cellX[i] - 80}
                    y={266}
                    width={160}
                    height={268}
                    rx={12}
                    fill={isFocused ? 'var(--accent-soft)' : 'transparent'}
                    fillOpacity={isFocused ? 0.3 : 0}
                    stroke={isFocused ? 'var(--accent)' : 'var(--border)'}
                    strokeWidth={isFocused ? 2.4 : 1}
                    strokeDasharray={isFocused ? undefined : '4 4'}
                  />
                  <SkeletalFormula graph={g} scale={DRAW_SCALE} x={cellX[i]} y={372} highlightAtoms={[chargedAtom(g)]} />
                  <text x={cellX[i]} y={502} textAnchor="middle" fontSize={17} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
                    {`Charge on C${c.chargeAt}`}
                  </text>
                  <text x={cellX[i]} y={524} textAnchor="middle" fontSize={16} fontFamily="var(--font-sans)" fill={c.reachesNitro ? 'var(--fg)' : 'var(--fg-muted)'}>
                    {c.reachesNitro ? 'carbon bears NO₂' : 'no NO₂ here'}
                  </text>
                </g>
              )
            })}
            {CHARGE_SITES.map((site, i) => {
              const g = nitroForms[i]
              if (!g) {
                return verdict.activated ? (
                  <text key={`none-${site}`} x={cellX[i]} y={716} textAnchor="middle" fontSize={16} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
                    {`No NO₂ at C${site}`}
                  </text>
                ) : null
              }
              const isNitroFocused = activeHop.kind === 'nitro' && activeHop.site === site
              const nitroHopIdx = hops.findIndex((h) => h.kind === 'nitro' && h.site === site)
              return (
                <g
                  key={`nitro-${site}`}
                  className={styles.clickable}
                  role="button"
                  tabIndex={0}
                  aria-label={`Spotlight nitro-O form from C${site}`}
                  onClick={() => {
                    setAutoFlow(false)
                    setManualHop(nitroHopIdx >= 0 ? nitroHopIdx : 0)
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      setAutoFlow(false)
                      setManualHop(nitroHopIdx >= 0 ? nitroHopIdx : 0)
                    }
                  }}
                >
                  <rect
                    x={cellX[i] - 80}
                    y={620}
                    width={160}
                    height={244}
                    rx={12}
                    fill={isNitroFocused ? 'var(--accent-soft)' : 'transparent'}
                    fillOpacity={isNitroFocused ? 0.34 : 0}
                    stroke={isNitroFocused ? 'var(--accent)' : 'var(--border)'}
                    strokeWidth={isNitroFocused ? 2.4 : 1}
                  />
                  <SkeletalFormula
                    graph={g}
                    scale={DRAW_SCALE}
                    x={cellX[i]}
                    y={716}
                    highlightAtoms={g.atoms.flatMap((a, k) => ((a.charge ?? 0) < 0 ? [k] : []))}
                  />
                  <text x={cellX[i]} y={836} textAnchor="middle" fontSize={17} fontWeight={600} fontFamily="var(--font-sans)" fill="var(--fg)">
                    {`Nitro form from C${site}`}
                  </text>
                  <text x={cellX[i]} y={858} textAnchor="middle" fontSize={16} fontFamily="var(--font-sans)" fill="var(--fg)">
                    NO₂ takes the charge
                  </text>
                </g>
              )
            })}
            <text x={280} y={604} textAnchor="middle" fontSize={16} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
              {nitroFormHeading(positions)}
            </text>
            <text
              x={188}
              y={372}
              textAnchor="middle"
              fontSize={28}
              fill={activeHop.col === 0 || activeHop.col === 1 ? 'var(--accent)' : 'var(--fg-muted)'}
            >
              ↔
            </text>
            <text
              x={372}
              y={372}
              textAnchor="middle"
              fontSize={28}
              fill={activeHop.col === 1 || activeHop.col === 2 ? 'var(--accent)' : 'var(--fg-muted)'}
            >
              ↔
            </text>
            <text x={280} y={246} textAnchor="middle" fontSize={16} fontFamily="var(--font-sans)" fill="var(--fg-muted)">
              Carbanion contributors (the negative charge moves)
            </text>
            <text x={280} y={554} textAnchor="middle" fontSize={20} fontWeight={700} fontFamily="var(--font-sans)" fill="var(--fg)">
              {verdictLine}
            </text>
          </svg>
          <figcaption className={styles.caption}>
            {substrateName}, {subscript(formula)}.
          </figcaption>
        </figure>

        <div className={styles.panel}>
          <p className={styles.heading} data-testid="nitro-heading">
            {substrateName}
          </p>
          <p className={styles.verdict} data-testid="nitro-verdict">{verdictLine}</p>
          <p className={styles.summary}>{sentence}</p>
          <p className={styles.condition}>{conditions}</p>

          <div className={styles.thermoBox}>
            <div className={styles.thermoHeader}>
              <span className={styles.thermoLabel}>Hydrolysis severity</span>
              <span className={styles.thermoValue}>{thermo.readout}</span>
            </div>
            <div className={styles.thermoTrack} aria-hidden="true">
              <div className={styles.thermoFill} style={{ width: `${thermoAnim.pct}%` }} />
            </div>
          </div>

          <div className={styles.spotlightBar}>
            <p className={styles.spotlightReadout}>{activeHop.label}</p>
            <div className={styles.group}>
              <Button
                variant="secondary"
                aria-pressed={autoFlow}
                className={autoFlow ? styles.pressed : undefined}
                onClick={() => setAutoFlow((v) => !v)}
              >
                Animate charge flow
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setAutoFlow(false)
                  setManualHop((h) => (h + 1) % hops.length)
                }}
              >
                Step charge
              </Button>
            </div>
          </div>

          <p className={styles.srOnly} aria-live="polite" data-testid="nitro-live">
            {summary}
          </p>
        </div>
      </div>

      <SimulationControls>
        <div className={styles.controls}>
          <div className={styles.group} role="group" aria-label="Preset arrangements">
            {PRESETS.map((p) => (
              <Button
                key={p.id}
                variant="secondary"
                aria-pressed={SAME(p.positions, positions)}
                className={SAME(p.positions, positions) ? styles.pressed : undefined}
                onClick={() => setPositions(p.positions)}
              >
                {p.label}
              </Button>
            ))}
          </div>
          <div className={styles.group} role="group" aria-label="Nitro groups">
            {[2, 3, 4, 5, 6].map((pos) => (
                <Toggle
                  key={pos}
                  label={`NO₂ at C${pos}`}
                  checked={positions.includes(pos)}
                  onChange={(on) => setPositions((cur) => (on ? [...cur, pos] : cur.filter((p) => p !== pos)).sort((a, b) => a - b))}
                />
              ))}
          </div>
        </div>
      </SimulationControls>
    </div>
  )
}
