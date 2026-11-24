export interface ZwitterionEquilibriumStepSpec {
  readonly index: number
  readonly badge: string
  readonly title: string
  readonly footer: string
  readonly alt: string
  readonly netCharge: number
}

export const ZWITTERION_EQUILIBRIUM_STEP_COUNT = 5

export const ZWITTERION_EQUILIBRIUM_STEPS: readonly ZwitterionEquilibriumStepSpec[] = [
  {
    index: 0,
    badge: 'Step 1 of 5',
    title: 'Acidic & basic poles in one molecule',
    footer: 'Before proton transfer, :NH₂ (base) and −COOH (acid) sit on one Cα',
    alt: 'Neutral alpha-amino acid molecule showing the proton-donating carboxyl (-COOH) group and the proton-accepting amino (:NH2) lone pair attached to the same alpha-carbon.',
    netCharge: 0,
  },
  {
    index: 1,
    badge: 'Step 2 of 5',
    title: 'Internal H⁺ transfer forms zwitterion',
    footer: 'Dipolar zwitter ion: +1 on −NH₃⁺ and −1 on −COO⁻ give net charge 0',
    alt: 'Internal acid-base proton transfer from -COOH to the :NH2 lone pair via curved arrows, forming the dipolar zwitter ion R-CH(NH3+)-COO- with net charge zero.',
    netCharge: 0,
  },
  {
    index: 2,
    badge: 'Step 3 of 5',
    title: 'Crystal lattice & aqueous hydration',
    footer: 'Strong dipole attractions explain high melting points & water solubility',
    alt: 'Side-by-side diagrams showing antiparallel + to - electrostatic packing in a high-melting zwitterion crystal lattice and oriented H2O dipoles hydrating the charged poles in solution.',
    netCharge: 0,
  },
  {
    index: 3,
    badge: 'Step 4 of 5',
    title: 'In acid (H⁺): carboxylate accepts H⁺',
    footer: 'R−CH(NH₃⁺)−COO⁻ + H⁺ ⇌ R−CH(NH₃⁺)−COOH  (net charge +1)',
    alt: 'Amphoteric reaction of a zwitterion with added acid H+: the -COO- group captures H+ via a curved arrow to form the positively charged cation R-CH(NH3+)-COOH (+1).',
    netCharge: 1,
  },
  {
    index: 4,
    badge: 'Step 5 of 5',
    title: 'In base (OH⁻): ammonium donates H⁺',
    footer: 'R−CH(NH₃⁺)−COO⁻ + OH⁻ ⇌ R−CH(:NH₂)−COO⁻ + H₂O  (net −1)',
    alt: 'Amphoteric reaction of a zwitterion with added base OH-: hydroxide abstracts a proton from -NH3+ to form H2O and the negatively charged anion R-CH(NH2)-COO- (-1).',
    netCharge: -1,
  },
] as const

export function getZwitterionEquilibriumStep(step: number): ZwitterionEquilibriumStepSpec {
  const idx = Math.min(Math.max(Math.round(step), 0), ZWITTERION_EQUILIBRIUM_STEP_COUNT - 1)
  return ZWITTERION_EQUILIBRIUM_STEPS[idx]
}
