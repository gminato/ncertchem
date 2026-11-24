import { cellPotential, electrodePotential, hydrogenElectrodePotential, nernstLog10Slope, reactionQuotient } from '@/lib/chem/nernst'
import { standardCellPotential } from '@/lib/chem/electrochemical-cell'
import { NCERT_STANDARD_POTENTIALS } from '@/lib/chem/ncert-c12-unit2-tables'
import { SMath } from '@/lib/stable-math'

/**
 * Deterministic target state for each Scrolly step of Section 2.3 (Nernst equation).
 * The component tweens every numeric target from its current value, so the concentration
 * slides and the potential moves with it. All potentials come from the electrochemistry libs.
 */

export type NernstStepId = 'one-electrode' | 'log-scale' | 'daniell-ratio' | 'general-cell' | 'hydrogen-ph'

/** log10 of the concentration of each species (mol L⁻¹), and the pH of the hydrogen electrode. */
export interface NernstTargets {
  readonly logCu: number
  readonly logZn: number
  readonly logNi: number
  readonly logAg: number
  readonly pH: number
}

export interface NernstStepState extends NernstTargets {
  readonly index: number
  readonly id: NernstStepId
  readonly title: string
  readonly ariaLabel: string
}

function standardPotential(id: string): number {
  const row = NCERT_STANDARD_POTENTIALS.find((r) => r.id === id)
  if (!row) throw new Error(`No standard potential row for ${id}`)
  return row.e0
}

export const E0_CU = standardPotential('Cu2+/Cu')
export const E0_ZN = standardPotential('Zn2+/Zn')
export const E0_AG = standardPotential('Ag+/Ag')
export const E0_NI = standardPotential('Ni2+/Ni')

/** E°cell of the Daniell cell, from Table 2.1 (cathode Cu²⁺/Cu, anode Zn²⁺/Zn). */
export const E0_DANIELL = standardCellPotential(E0_CU, E0_ZN)
/** E°cell of Ni | Ni²⁺ || Ag⁺ | Ag (cathode Ag⁺/Ag, anode Ni²⁺/Ni). */
export const E0_NI_AG = standardCellPotential(E0_AG, E0_NI)

/** E(Cu²⁺/Cu) at the given log10 concentration; n = 2. */
export function cuElectrodePotential(logCu: number): number {
  return electrodePotential(E0_CU, 2, SMath.pow(10, logCu))
}

/** Daniell cell EMF for [Zn²⁺]/[Cu²⁺] given in log10 form; n = 2. */
export function daniellPotential(logZn: number, logCu: number): number {
  return cellPotential(E0_DANIELL, 2, SMath.pow(10, (logZn - logCu)))
}

/** Q = [Ni²⁺]/[Ag⁺]² for the Ni | Ag cell, from log10 concentrations. */
export function niAgReactionQuotient(logNi: number, logAg: number): number {
  return reactionQuotient([{ value: SMath.pow(10, logNi), power: 1 }], [{ value: SMath.pow(10, logAg), power: 2 }])
}

/** Ni | Ag cell EMF; n = 2. */
export function niAgPotential(logNi: number, logAg: number): number {
  return cellPotential(E0_NI_AG, 2, niAgReactionQuotient(logNi, logAg))
}

/** Hydrogen electrode EMF at the given pH (1 bar H₂). */
export function hydrogenPotential(pH: number): number {
  return hydrogenElectrodePotential(pH)
}

/** Fixed-point text with a real minus sign (U+2212), as used in the UI. */
export function fmtNum(x: number, digits: number): string {
  return x.toFixed(digits).replace('-', '−')
}

/**
 * Every number shown in the Scrolly captions and formula bands, computed from the libs.
 * Strings are already formatted; the test checks each one against the lib value.
 */
export const NERNST_CAPTION_VALUES = {
  cuStandard: fmtNum(cuElectrodePotential(0), 3), // 0.340
  cuDilute: fmtNum(cuElectrodePotential(-4), 3), // 0.222
  decadeShift: fmtNum(nernstLog10Slope(2), 4), // 0.0295
  daniellStandard: fmtNum(E0_DANIELL, 2), // 1.10
  daniellQ: fmtNum(SMath.pow(10, (-2)), 3), // 0.010
  daniellPotentialAtQ: fmtNum(daniellPotential(-2, 0), 2), // 1.16
  niAgStandard: fmtNum(E0_NI_AG, 2), // 1.05
  niAgQ: fmtNum(niAgReactionQuotient(-1, -2), 0), // 1000
  niAgShift: fmtNum(nernstLog10Slope(2) * 3, 4), // 0.0885
  niAgPotential: fmtNum(niAgPotential(-1, -2), 2), // 0.96
  hydrogenPh: fmtNum(5.6, 1), // 5.6 (acid rain)
  hydrogenAcidRain: fmtNum(hydrogenPotential(5.6), 3), // −0.330
  hydrogenSwing: fmtNum(hydrogenPotential(0) - hydrogenPotential(14), 2), // 0.83
} as const

const V = NERNST_CAPTION_VALUES
const BASE: NernstTargets = { logCu: 0, logZn: 0, logNi: 0, logAg: 0, pH: 0 }

export const NERNST_STEPS: readonly NernstStepState[] = [
  {
    index: 0,
    id: 'one-electrode',
    title: 'One electrode, one concentration',
    ...BASE,
    ariaLabel: `A copper electrode dips into copper(II) sulphate solution at 1 mol per litre. A log scale of Cu²⁺ concentration shows the marker at 1, and the electrode potential reads ${V.cuStandard} volts, equal to E° because the concentration is unity.`,
  },
  {
    index: 1,
    id: 'log-scale',
    title: 'Concentration slides down the log scale',
    ...BASE,
    logCu: -4,
    ariaLabel: `The Cu²⁺ concentration slides from 1 to 10 to the minus 4 mol per litre on a logarithmic scale. Each tenfold drop lowers the copper electrode potential by ${V.decadeShift} volts, so the reading falls from ${V.cuStandard} V to ${V.cuDilute} V.`,
  },
  {
    index: 2,
    id: 'daniell-ratio',
    title: 'Daniell cell: the ratio [Zn²⁺]/[Cu²⁺]',
    ...BASE,
    logZn: -2,
    ariaLabel: `A Daniell cell with zinc sulphate at ${V.daniellQ} mol per litre and copper sulphate at 1 mol per litre. The concentration ratio is ${V.daniellQ}, so the cell potential rises from ${V.daniellStandard} volts to about ${V.daniellPotentialAtQ} volts.`,
  },
  {
    index: 3,
    id: 'general-cell',
    title: 'General cell and the reaction quotient Q',
    ...BASE,
    logNi: -1,
    logAg: -2,
    ariaLabel: `A nickel and silver cell. Nickel ions at 0.10 mol per litre and silver ions at 0.010 mol per litre give a reaction quotient Q of ${V.niAgQ}, so the cell potential is about ${V.niAgPotential} volts, below the standard value of ${V.niAgStandard} volts.`,
  },
  {
    index: 4,
    id: 'hydrogen-ph',
    title: 'Hydrogen electrode and pH',
    ...BASE,
    pH: 5.6,
    ariaLabel: `A hydrogen electrode in acid rain at pH ${V.hydrogenPh}, with hydrogen at 1 bar. Its potential is minus 0.059 volts multiplied by the pH, which gives ${V.hydrogenAcidRain} volts.`,
  },
]

export const NERNST_STEP_COUNT = NERNST_STEPS.length

export function clampNernstStep(step: number): number {
  if (!Number.isFinite(step)) return 0
  return Math.min(NERNST_STEP_COUNT - 1, Math.max(0, Math.round(step)))
}

export function getNernstStepState(step: number): NernstStepState {
  return NERNST_STEPS[clampNernstStep(step)]
}

export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

/** Pill size used for ion labels (14 px text with a 12 px pad, as in the vocab Ion). */
export const ION_PILL = { width: 46, height: 26 } as const

/** Keep-clear gap around the rod and around every other pill. */
const ION_GAP = 4

function boxesTouch(a: Rect, b: Rect, gap: number): boolean {
  return a.x < b.x + b.width + gap && a.x + a.width + gap > b.x && a.y < b.y + b.height + gap && a.y + a.height + gap > b.y
}

/**
 * Deterministic ion placement. Candidate centres come from a low-discrepancy
 * sequence inside `region`; a candidate is kept only if its pill clears the rod
 * and every pill already kept. Taking the first `count` kept centres means that
 * a smaller count never moves the ions that remain.
 */
export function placeIons(region: Rect, count: number, rod: Rect): Array<readonly [number, number]> {
  const { width: pw, height: ph } = ION_PILL
  const x0 = region.x + pw / 2
  const x1 = region.x + region.width - pw / 2
  const y0 = region.y + ph / 2
  const y1 = region.y + region.height - ph / 2
  const placed: Array<readonly [number, number]> = []
  const boxes: Rect[] = [rod]
  for (let i = 1; i <= 4000 && placed.length < count; i++) {
    const cx = x0 + ((i * 0.6180339887498949) % 1) * (x1 - x0)
    const cy = y0 + ((i * 0.7548776662466927) % 1) * (y1 - y0)
    const box = { x: cx - pw / 2, y: cy - ph / 2, width: pw, height: ph }
    if (boxes.every((b) => !boxesTouch(box, b, ION_GAP))) {
      placed.push([cx, cy] as const)
      boxes.push(box)
    }
  }
  return placed
}
