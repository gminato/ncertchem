import { NCERT_10_3_ENZYMES } from '@/lib/chem/ncert-c12-unit10-data'

export interface MechanismEaStepSpec {
  readonly index: number
  readonly badge: string
  readonly title: string
  readonly showCatalysedCurve: boolean
  readonly highlightES: boolean
  readonly showDropBracket: boolean
  readonly showThermoInvariance: boolean
  readonly footer: string
}

export const MECHANISM_EA_STEP_COUNT = 4

export const SUCROSE_EA_ACID = NCERT_10_3_ENZYMES.sucroseHydrolysisActivationEnergy.acidCatalysedEa
export const SUCROSE_EA_ENZYME = NCERT_10_3_ENZYMES.sucroseHydrolysisActivationEnergy.enzymeSucraseEa
export const SUCROSE_EA_DROP = Number((SUCROSE_EA_ACID - SUCROSE_EA_ENZYME).toFixed(2))

export const MECHANISM_EA_STEPS: readonly MechanismEaStepSpec[] = [
  {
    index: 0,
    badge: 'Step 1 of 4',
    title: 'Acid hydrolysis climbs Ea = 6.22 kJ mol⁻¹',
    showCatalysedCurve: false,
    highlightES: false,
    showDropBracket: false,
    showThermoInvariance: false,
    footer: 'Uncatalysed by enzyme: H⁺ hydrolysis faces a 6.22 kJ mol⁻¹ barrier',
  },
  {
    index: 1,
    badge: 'Step 2 of 4',
    title: 'Step 1 (E + S ⇌ ES): Active-site binding',
    showCatalysedCurve: true,
    highlightES: true,
    showDropBracket: false,
    showThermoInvariance: false,
    footer: 'Sucrase binds sucrose to form the activated ES complex intermediate',
  },
  {
    index: 2,
    badge: 'Step 3 of 4',
    title: 'Step 2 (ES -> E + P): Barrier drops to 2.15',
    showCatalysedCurve: true,
    highlightES: false,
    showDropBracket: true,
    showThermoInvariance: false,
    footer: 'Sucrase cuts Ea by 4.07 kJ mol⁻¹ (6.22 -> 2.15) and returns unchanged',
  },
  {
    index: 3,
    badge: 'Step 4 of 4',
    title: 'Same ΔrG and K, rapid catalytic turnover',
    showCatalysedCurve: true,
    highlightES: false,
    showDropBracket: true,
    showThermoInvariance: true,
    footer: 'Trace enzyme E regenerates continuously without shifting ΔrG or K',
  },
] as const

export function getMechanismEaStep(step: number): MechanismEaStepSpec {
  const idx = Math.min(Math.max(Math.trunc(step), 0), MECHANISM_EA_STEP_COUNT - 1)
  return MECHANISM_EA_STEPS[idx]
}
