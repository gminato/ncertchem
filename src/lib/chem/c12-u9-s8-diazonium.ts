/**
 * Class 12 Unit 9, Section 9.9-9.10: Reactions of Diazonium Salts and Synthetic Importance.
 *
 * Pure chemistry data, reaction evaluation logic (covering substrate, reagent, catalyst, and
 * temperature effects), Scrolly step metadata, and original 3-step aromatic synthesis challenges.
 * Grounded directly in NCERT Class 12 Part II Unit 9 Sections 9.8-9.10 (pp. 275-277) and
 * `src/lib/chem/ncert-c12-unit9-data.ts`.
 */

import {
  NCERT_9_7_TO_9_8_DIAZONIUM,
  NCERT_9_9_DIAZONIUM_REACTIONS,
  NCERT_9_10_DIAZONIUM_SYNTHESIS_IMPORTANCE,
  type DiazoniumReactionRecord,
} from './ncert-c12-unit9-data'

export type DiazoniumSubstrateId = 'chloride' | 'fluoroborate' | 'tolyl'

export type TemperatureId = 'cold' | 'warm' | 'heat'

export type DiazoniumReagentId =
  | 'sandmeyer-cl'
  | 'sandmeyer-br'
  | 'sandmeyer-cn'
  | 'gattermann-cl'
  | 'gattermann-br'
  | 'replacement-iodide'
  | 'replacement-fluoride'
  | 'replacement-h-hypophosphorous'
  | 'replacement-h-ethanol'
  | 'replacement-oh-hydrolysis'
  | 'replacement-no2'
  | 'azo-coupling-phenol'
  | 'azo-coupling-aniline'

export type ReagentGroupId = 'cu-halide-cn' | 'direct-redox-hydrolysis' | 'azo-coupling'

export type DyeAppearance = 'colourless' | 'orange' | 'yellow'

export interface SubstrateSpec {
  id: DiazoniumSubstrateId
  label: string
  shortFormula: string
  paraGroup: string | null
  counterion: 'Cl⁻' | 'BF₄⁻'
  aqueousSoluble: boolean
  roomTempStable: boolean
  ringPrefix: string
  summary: string
}

export interface TemperatureSpec {
  id: TemperatureId
  label: string
  badge: string
  kelvinText: string
}

export interface ReagentSpec {
  id: DiazoniumReagentId
  group: ReagentGroupId
  buttonLabel: string
  arrowAbove: string
  arrowBelow: string
  defaultTemp: TemperatureId
  ncertRecordId: DiazoniumReactionRecord['id']
}

export interface EvaluatedReactionOutcome {
  substrate: SubstrateSpec
  reagent: ReagentSpec
  temperature: TemperatureSpec
  record: DiazoniumReactionRecord
  stateKind: 'product' | 'intermediate-precipitate' | 'no-reaction-cold' | 'no-reaction-insoluble'
  categoryLabel: string
  namedReactionTag: string
  productLabel: string
  productFormula: string
  productSubstituent: string
  isAzoDimer: boolean
  azoPartnerGroup: 'OH' | 'NH₂' | null
  byProducts: string
  n2Evolved: boolean
  precipitatePresent: boolean
  dyeAppearance: DyeAppearance
  equation: string
  yieldAndMechanismNote: string
  syntheticImportanceNote: string
  thermalWarning: string | null
}

export const DISPLACEMENT_STEP_COUNT = 5
export const COUPLING_SYNTHESIS_STEP_COUNT = 4

export function clampStep(step: number, total: number): number {
  if (total <= 1) return 0
  return Math.min(total - 1, Math.max(0, Math.round(step)))
}

interface WrapPiece {
  text: string
  spaceBefore: boolean
}

function tokenizeForWrap(text: string, maxChars: number): WrapPiece[] {
  const words = text.split(/\s+/).filter(Boolean)
  const pieces: WrapPiece[] = []
  for (let wi = 0; wi < words.length; wi++) {
    const w = words[wi]
    // Split long hyphenated chemical names at internal hyphens so they wrap cleanly inside SVG slots.
    if (w.length > maxChars && /[^-]-[^-]/.test(w)) {
      const subParts = w.split(/(?<=[^-]-)/)
      for (let si = 0; si < subParts.length; si++) {
        pieces.push({ text: subParts[si], spaceBefore: wi > 0 && si === 0 })
      }
    } else {
      pieces.push({ text: w, spaceBefore: wi > 0 })
    }
  }
  return pieces
}

export function wrapSvgLines(text: string, maxChars: number, maxLines = 2): string[] {
  const pieces = tokenizeForWrap(text, maxChars)
  const lines: string[] = []
  let current = ''
  let truncated = false
  for (const piece of pieces) {
    const sep = current && piece.spaceBefore ? ' ' : ''
    const candidate = current ? `${current}${sep}${piece.text}` : piece.text
    if (candidate.length <= maxChars) {
      current = candidate
    } else {
      if (current) lines.push(current)
      if (lines.length >= maxLines) {
        current = ''
        truncated = true
        break
      }
      current = piece.text
    }
  }
  if (current && lines.length < maxLines) lines.push(current)
  if (truncated && lines.length > 0) {
    const last = lines[lines.length - 1]
    lines[lines.length - 1] = last.length > maxChars - 3 ? `${last.slice(0, maxChars - 3)}...` : `${last}...`
  }
  return lines
}

export const DISPLACEMENT_STEP_TITLES = [
  'Cold chloride in solution vs room-temp fluoroborate solid',
  'Sandmeyer Cu(I) salts vs Gattermann Cu powder routes',
  'Direct iodide (KI) and fluoroborate route to aryl fluoride',
  'Hydrolysis to phenol at 283 K and nitration via ArN₂⁺BF₄⁻',
  'Deamination to Ar-H via H₃PO₂ or ethanol oxidation',
] as const

export const COUPLING_SYNTHESIS_STEP_TITLES = [
  'Electrophilic attack at para carbon retains both nitrogens',
  'Phenol coupling in basic OH⁻ yields orange p-hydroxyazobenzene',
  'Aniline coupling in acidic H⁺ yields yellow p-aminoazobenzene',
  'Section 9.10 synthetic map and temporary -NH₂ directing',
] as const

export const SUBSTRATES: readonly SubstrateSpec[] = [
  {
    id: 'chloride',
    label: 'C₆H₅N₂⁺Cl⁻ (cold aq.)',
    shortFormula: 'C₆H₅N₂⁺Cl⁻',
    paraGroup: null,
    counterion: 'Cl⁻',
    aqueousSoluble: true,
    roomTempStable: false,
    ringPrefix: 'Phenyl / Benzene',
    summary: NCERT_9_7_TO_9_8_DIAZONIUM.physicalProperties[0].stability,
  },
  {
    id: 'fluoroborate',
    label: 'C₆H₅N₂⁺BF₄⁻ (ppt.)',
    shortFormula: 'C₆H₅N₂⁺BF₄⁻',
    paraGroup: null,
    counterion: 'BF₄⁻',
    aqueousSoluble: false,
    roomTempStable: true,
    ringPrefix: 'Phenyl / Benzene',
    summary: NCERT_9_7_TO_9_8_DIAZONIUM.physicalProperties[1].stability,
  },
  {
    id: 'tolyl',
    label: 'p-CH₃C₆H₄N₂⁺Cl⁻ (aq.)',
    shortFormula: 'p-CH₃C₆H₄N₂⁺Cl⁻',
    paraGroup: 'CH₃',
    counterion: 'Cl⁻',
    aqueousSoluble: true,
    roomTempStable: false,
    ringPrefix: '4-Methylphenyl',
    summary: 'Para-methyl substituent stays intact on the ring while -N₂⁺ undergoes selective replacement or coupling.',
  },
] as const

export const TEMPERATURES: readonly TemperatureSpec[] = [
  {
    id: 'cold',
    label: '273-278 K (ice-cold)',
    badge: '273-278 K',
    kelvinText: '273-278 K',
  },
  {
    id: 'warm',
    label: '283 K (warm aq.)',
    badge: '283 K',
    kelvinText: '283 K',
  },
  {
    id: 'heat',
    label: 'Δ (strong heat)',
    badge: 'Δ (heat)',
    kelvinText: 'Heated (Δ)',
  },
] as const

export const REAGENT_GROUPS: Record<ReagentGroupId, string> = {
  'cu-halide-cn': 'Sandmeyer & Gattermann (Cu)',
  'direct-redox-hydrolysis': 'Halide, H, OH & NO₂ Swaps',
  'azo-coupling': 'Azo Coupling (Dye Formation)',
}

export const REAGENTS: readonly ReagentSpec[] = [
  {
    id: 'sandmeyer-cl',
    group: 'cu-halide-cn',
    buttonLabel: 'Cu₂Cl₂ / HCl',
    arrowAbove: 'Cu₂Cl₂ / HCl',
    arrowBelow: 'Sandmeyer',
    defaultTemp: 'cold',
    ncertRecordId: 'sandmeyer-cl',
  },
  {
    id: 'sandmeyer-br',
    group: 'cu-halide-cn',
    buttonLabel: 'Cu₂Br₂ / HBr',
    arrowAbove: 'Cu₂Br₂ / HBr',
    arrowBelow: 'Sandmeyer',
    defaultTemp: 'cold',
    ncertRecordId: 'sandmeyer-br',
  },
  {
    id: 'sandmeyer-cn',
    group: 'cu-halide-cn',
    buttonLabel: 'CuCN / KCN',
    arrowAbove: 'CuCN / KCN',
    arrowBelow: 'Sandmeyer',
    defaultTemp: 'cold',
    ncertRecordId: 'sandmeyer-cn',
  },
  {
    id: 'gattermann-cl',
    group: 'cu-halide-cn',
    buttonLabel: 'Cu / HCl',
    arrowAbove: 'Cu / HCl',
    arrowBelow: 'Gattermann',
    defaultTemp: 'cold',
    ncertRecordId: 'gattermann-cl',
  },
  {
    id: 'gattermann-br',
    group: 'cu-halide-cn',
    buttonLabel: 'Cu / HBr',
    arrowAbove: 'Cu / HBr',
    arrowBelow: 'Gattermann',
    defaultTemp: 'cold',
    ncertRecordId: 'gattermann-br',
  },
  {
    id: 'replacement-iodide',
    group: 'direct-redox-hydrolysis',
    buttonLabel: 'KI (aq.)',
    arrowAbove: 'KI',
    arrowBelow: 'No Cu needed',
    defaultTemp: 'cold',
    ncertRecordId: 'replacement-iodide',
  },
  {
    id: 'replacement-fluoride',
    group: 'direct-redox-hydrolysis',
    buttonLabel: 'HBF₄ + Δ',
    arrowAbove: '(i) HBF₄',
    arrowBelow: '(ii) Δ',
    defaultTemp: 'heat',
    ncertRecordId: 'replacement-fluoride',
  },
  {
    id: 'replacement-h-hypophosphorous',
    group: 'direct-redox-hydrolysis',
    buttonLabel: 'H₃PO₂ / H₂O',
    arrowAbove: 'H₃PO₂ + H₂O',
    arrowBelow: 'Reduction',
    defaultTemp: 'cold',
    ncertRecordId: 'replacement-h-hypophosphorous',
  },
  {
    id: 'replacement-h-ethanol',
    group: 'direct-redox-hydrolysis',
    buttonLabel: 'CH₃CH₂OH',
    arrowAbove: 'CH₃CH₂OH',
    arrowBelow: 'Reduction',
    defaultTemp: 'cold',
    ncertRecordId: 'replacement-h-ethanol',
  },
  {
    id: 'replacement-oh-hydrolysis',
    group: 'direct-redox-hydrolysis',
    buttonLabel: 'H₂O (warm)',
    arrowAbove: 'H₂O',
    arrowBelow: '283 K',
    defaultTemp: 'warm',
    ncertRecordId: 'replacement-oh-hydrolysis',
  },
  {
    id: 'replacement-no2',
    group: 'direct-redox-hydrolysis',
    buttonLabel: 'NaNO₂ + Cu + Δ',
    arrowAbove: '(i) HBF₄',
    arrowBelow: '(ii) NaNO₂, Cu, Δ',
    defaultTemp: 'heat',
    ncertRecordId: 'replacement-no2',
  },
  {
    id: 'azo-coupling-phenol',
    group: 'azo-coupling',
    buttonLabel: 'Phenol (OH⁻)',
    arrowAbove: 'C₆H₅OH',
    arrowBelow: 'OH⁻ (basic)',
    defaultTemp: 'cold',
    ncertRecordId: 'azo-coupling-phenol',
  },
  {
    id: 'azo-coupling-aniline',
    group: 'azo-coupling',
    buttonLabel: 'Aniline (H⁺)',
    arrowAbove: 'C₆H₅NH₂',
    arrowBelow: 'H⁺ (acidic)',
    defaultTemp: 'cold',
    ncertRecordId: 'azo-coupling-aniline',
  },
] as const

export function findNcertDiazoniumReaction(id: DiazoniumReagentId): DiazoniumReactionRecord {
  const found = NCERT_9_9_DIAZONIUM_REACTIONS.find((r) => r.id === id)
  if (!found) throw new Error(`Missing NCERT Section 9.9 reaction record: ${id}`)
  return found
}

export function getSubstrate(id: DiazoniumSubstrateId): SubstrateSpec {
  const found = SUBSTRATES.find((s) => s.id === id)
  if (!found) throw new Error(`Unknown substrate: ${id}`)
  return found
}

export function getTemperature(id: TemperatureId): TemperatureSpec {
  const found = TEMPERATURES.find((t) => t.id === id)
  if (!found) throw new Error(`Unknown temperature: ${id}`)
  return found
}

export function getReagent(id: DiazoniumReagentId): ReagentSpec {
  const found = REAGENTS.find((r) => r.id === id)
  if (!found) throw new Error(`Unknown reagent: ${id}`)
  return found
}

interface ProductTemplate {
  substituent: string
  phenylName: string
  phenylFormula: string
  tolylName: string
  tolylFormula: string
  syntheticImportance: string
}

const PRODUCT_BY_REAGENT: Record<DiazoniumReagentId, ProductTemplate> = {
  'sandmeyer-cl': {
    substituent: 'Cl',
    phenylName: 'Chlorobenzene',
    phenylFormula: 'C₆H₅Cl',
    tolylName: '4-Chlorotoluene',
    tolylFormula: 'p-CH₃C₆H₄Cl',
    syntheticImportance: 'Sandmeyer Cu(I) introduces -Cl smoothly at the diazonium position in higher yield than Gattermann.',
  },
  'sandmeyer-br': {
    substituent: 'Br',
    phenylName: 'Bromobenzene',
    phenylFormula: 'C₆H₅Br',
    tolylName: '4-Bromotoluene',
    tolylFormula: 'p-CH₃C₆H₄Br',
    syntheticImportance: 'Sandmeyer Cu(I) introduces -Br selectively where direct ring bromination of substituted rings may give mixtures.',
  },
  'sandmeyer-cn': {
    substituent: 'CN',
    phenylName: 'Benzonitrile (Cyanobenzene)',
    phenylFormula: 'C₆H₅CN',
    tolylName: '4-Methylbenzonitrile',
    tolylFormula: 'p-CH₃C₆H₄CN',
    syntheticImportance: 'Chlorobenzene resists nucleophilic CN⁻ substitution, whereas Sandmeyer cyanation yields benzonitrile cleanly.',
  },
  'gattermann-cl': {
    substituent: 'Cl',
    phenylName: 'Chlorobenzene',
    phenylFormula: 'C₆H₅Cl',
    tolylName: '4-Chlorotoluene',
    tolylFormula: 'p-CH₃C₆H₄Cl',
    syntheticImportance: 'Gattermann uses copper powder + HCl to install -Cl, though Sandmeyer gives a better yield.',
  },
  'gattermann-br': {
    substituent: 'Br',
    phenylName: 'Bromobenzene',
    phenylFormula: 'C₆H₅Br',
    tolylName: '4-Bromotoluene',
    tolylFormula: 'p-CH₃C₆H₄Br',
    syntheticImportance: 'Gattermann uses copper powder + HBr to install -Br, though Sandmeyer gives a better yield.',
  },
  'replacement-iodide': {
    substituent: 'I',
    phenylName: 'Iodobenzene',
    phenylFormula: 'C₆H₅I',
    tolylName: '4-Iodotoluene',
    tolylFormula: 'p-CH₃C₆H₄I',
    syntheticImportance: NCERT_9_10_DIAZONIUM_SYNTHESIS_IMPORTANCE.keyAdvantages[0],
  },
  'replacement-fluoride': {
    substituent: 'F',
    phenylName: 'Fluorobenzene',
    phenylFormula: 'C₆H₅F',
    tolylName: '4-Fluorotoluene',
    tolylFormula: 'p-CH₃C₆H₄F',
    syntheticImportance: NCERT_9_10_DIAZONIUM_SYNTHESIS_IMPORTANCE.keyAdvantages[0],
  },
  'replacement-h-hypophosphorous': {
    substituent: 'H',
    phenylName: 'Benzene',
    phenylFormula: 'C₆H₆',
    tolylName: 'Toluene',
    tolylFormula: 'C₆H₅CH₃',
    syntheticImportance: 'Deamination with H₃PO₂ removes a temporary ortho/para-directing -NH₂ group cleanly after ring substitution.',
  },
  'replacement-h-ethanol': {
    substituent: 'H',
    phenylName: 'Benzene',
    phenylFormula: 'C₆H₆',
    tolylName: 'Toluene',
    tolylFormula: 'C₆H₅CH₃',
    syntheticImportance: 'Ethanol reduces -N₂⁺ to C-H while oxidising to ethanal (CH₃CHO), enabling indirect meta substitution routes.',
  },
  'replacement-oh-hydrolysis': {
    substituent: 'OH',
    phenylName: 'Phenol',
    phenylFormula: 'C₆H₅OH',
    tolylName: 'p-Cresol (4-Methylphenol)',
    tolylFormula: 'p-CH₃C₆H₄OH',
    syntheticImportance: 'Hydrolysis installs -OH onto the aromatic ring without high-temperature alkali fusion of haloarenes.',
  },
  'replacement-no2': {
    substituent: 'NO₂',
    phenylName: 'Nitrobenzene',
    phenylFormula: 'C₆H₅NO₂',
    tolylName: '4-Nitrotoluene',
    tolylFormula: 'p-CH₃C₆H₄NO₂',
    syntheticImportance: 'Fluoroborate precipitation followed by NaNO₂/Cu/Δ installs -NO₂ at any position formerly occupied by -NH₂.',
  },
  'azo-coupling-phenol': {
    substituent: 'N=N-C₆H₄-OH',
    phenylName: 'p-Hydroxyazobenzene',
    phenylFormula: 'C₆H₅-N=N-C₆H₄-OH',
    tolylName: '4-Hydroxy-4′-methylazobenzene',
    tolylFormula: 'p-CH₃C₆H₄-N=N-C₆H₄-OH',
    syntheticImportance: 'Retains both nitrogens in an extended conjugated -N=N- system to produce an orange azo dye.',
  },
  'azo-coupling-aniline': {
    substituent: 'N=N-C₆H₄-NH₂',
    phenylName: 'p-Aminoazobenzene',
    phenylFormula: 'C₆H₅-N=N-C₆H₄-NH₂',
    tolylName: '4-Amino-4′-methylazobenzene',
    tolylFormula: 'p-CH₃C₆H₄-N=N-C₆H₄-NH₂',
    syntheticImportance: 'Retains both nitrogens in an extended conjugated -N=N- system to produce a yellow azo dye.',
  },
}

/**
 * Evaluates a substrate + reagent + temperature combination strictly according to
 * NCERT Class 12 Unit 9 Sections 9.8-9.10.
 */
export function evaluateDiazoniumReaction(
  substrateId: DiazoniumSubstrateId,
  reagentId: DiazoniumReagentId,
  temperatureId: TemperatureId,
): EvaluatedReactionOutcome {
  const substrate = getSubstrate(substrateId)
  const reagent = getReagent(reagentId)
  const temperature = getTemperature(temperatureId)
  const record = findNcertDiazoniumReaction(reagentId)
  const template = PRODUCT_BY_REAGENT[reagentId]
  const isTolyl = substrate.id === 'tolyl'
  const reactantFormula = substrate.shortFormula
  const productFormula = isTolyl ? template.tolylFormula : template.phenylFormula
  const productLabel = isTolyl ? template.tolylName : template.phenylName

  // Case 1: Water hydrolysis depends critically on temperature & salt identity
  if (reagentId === 'replacement-oh-hydrolysis') {
    if (substrate.id === 'fluoroborate' && temperatureId !== 'heat') {
      return {
        substrate,
        reagent,
        temperature,
        record,
        stateKind: 'no-reaction-insoluble',
        categoryLabel: 'Salt Stability (Section 9.8)',
        namedReactionTag: 'No hydrolysis in cold/warm water',
        productLabel: 'Benzenediazonium fluoroborate (intact ppt.)',
        productFormula: 'C₆H₅N₂⁺BF₄⁻(s)',
        productSubstituent: 'N₂⁺BF₄⁻',
        isAzoDimer: false,
        azoPartnerGroup: null,
        byProducts: 'None (insoluble in water)',
        n2Evolved: false,
        precipitatePresent: true,
        dyeAppearance: 'colourless',
        equation: `C₆H₅N₂⁺BF₄⁻ + H₂O (${temperature.badge}) → No reaction (insoluble, room-temp stable)`,
        yieldAndMechanismNote: 'Unlike C₆H₅N₂⁺Cl⁻, benzenediazonium fluoroborate is water-insoluble and stable at room temperature.',
        syntheticImportanceNote: 'Its water insolubility and stability allow isolation before thermal conversion to ArF or ArNO₂.',
        thermalWarning: null,
      }
    }

    if (substrate.id !== 'fluoroborate' && temperatureId === 'cold') {
      return {
        substrate,
        reagent,
        temperature,
        record,
        stateKind: 'no-reaction-cold',
        categoryLabel: 'Salt Stability (Section 9.8)',
        namedReactionTag: 'Stable in cold solution (273-278 K)',
        productLabel: `${substrate.shortFormula} (intact in solution)`,
        productFormula: substrate.shortFormula,
        productSubstituent: 'N₂⁺Cl⁻',
        isAzoDimer: false,
        azoPartnerGroup: null,
        byProducts: 'None while kept at 273-278 K',
        n2Evolved: false,
        precipitatePresent: false,
        dyeAppearance: 'colourless',
        equation: `${reactantFormula} + H₂O (273-278 K) → Remains stable in cold aqueous solution`,
        yieldAndMechanismNote: 'Ice-cold conditions (273-278 K) suppress hydrolysis; warm up to 283 K to trigger phenol formation.',
        syntheticImportanceNote: 'Keeping the solution at 273-278 K preserves the diazonium intermediate for subsequent reactions.',
        thermalWarning: 'Raise temperature to 283 K to observe hydrolysis to phenol.',
      }
    }

    const acidByProduct = substrate.counterion === 'BF₄⁻' ? 'HBF₄' : 'HCl'

    return {
      substrate,
      reagent,
      temperature,
      record,
      stateKind: 'product',
      categoryLabel: 'Category A: Displacement of N₂',
      namedReactionTag:
        substrate.id === 'fluoroborate'
          ? 'Thermal hydrolysis (Δ)'
          : temperatureId === 'warm'
            ? 'Aqueous hydrolysis (283 K)'
            : 'Aqueous hydrolysis (Δ)',
      productLabel,
      productFormula,
      productSubstituent: 'OH',
      isAzoDimer: false,
      azoPartnerGroup: null,
      byProducts: `N₂↑ + ${acidByProduct}`,
      n2Evolved: true,
      precipitatePresent: false,
      dyeAppearance: 'colourless',
      equation: `${reactantFormula} + H₂O (${temperatureId === 'warm' ? '283 K' : 'Δ'}) → ${productFormula} + N₂↑ + ${acidByProduct}`,
      yieldAndMechanismNote:
        substrate.id === 'fluoroborate'
          ? 'Insoluble C₆H₅N₂⁺BF₄⁻ resists cold and 283 K water, requiring strong heating (Δ) to hydrolyse into phenol, N₂, and HBF₄.'
          : 'Allowing aqueous arenediazonium chloride to warm up to 283 K hydrolyses the C-N bond cleanly with H₂O, releasing N₂ gas.',
      syntheticImportanceNote: template.syntheticImportance,
      thermalWarning: null,
    }
  }

  // Case 2: Fluorination via HBF4 shows precipitate at cold/warm, ArF + BF3 + N2 on heating (Δ)
  if (reagentId === 'replacement-fluoride' && temperatureId !== 'heat') {
    const pptFormula = isTolyl ? 'p-CH₃C₆H₄N₂⁺BF₄⁻(s)' : 'C₆H₅N₂⁺BF₄⁻(s)'
    return {
      substrate,
      reagent,
      temperature,
      record,
      stateKind: 'intermediate-precipitate',
      categoryLabel: 'Intermediate Salt (Step i of 2)',
      namedReactionTag: 'Fluoroborate precipitation',
      productLabel: isTolyl ? 'p-Toluenediazonium fluoroborate (ppt.)' : 'Benzenediazonium fluoroborate (ppt.)',
      productFormula: pptFormula,
      productSubstituent: 'N₂⁺BF₄⁻',
      isAzoDimer: false,
      azoPartnerGroup: null,
      byProducts: substrate.counterion === 'Cl⁻' ? 'HCl (aq)' : 'None (already fluoroborate)',
      n2Evolved: false,
      precipitatePresent: true,
      dyeAppearance: 'colourless',
      equation:
        substrate.id === 'fluoroborate'
          ? `${pptFormula} (${temperature.badge}) → Stable precipitate; apply Δ to decompose`
          : `${reactantFormula} + HBF₄ (${temperature.badge}) → ${pptFormula}↓ + HCl`,
      yieldAndMechanismNote: 'HBF₄ precipitates the water-insoluble fluoroborate salt, which stays stable until strongly heated (Δ).',
      syntheticImportanceNote: 'Select Δ (strong heat) to decompose the fluoroborate salt into Ar-F + BF₃ + N₂.',
      thermalWarning: 'Switch temperature to Δ (strong heat) to decompose the fluoroborate precipitate to Ar-F.',
    }
  }

  // Case 3: Nitrobenzene replacement requires fluoroborate + heating (Δ) with NaNO2 and Cu
  if (reagentId === 'replacement-no2' && temperatureId !== 'heat') {
    const pptFormula = isTolyl ? 'p-CH₃C₆H₄N₂⁺BF₄⁻(s)' : 'C₆H₅N₂⁺BF₄⁻(s)'
    return {
      substrate,
      reagent,
      temperature,
      record,
      stateKind: 'intermediate-precipitate',
      categoryLabel: 'Intermediate Salt (Step i of 2)',
      namedReactionTag: 'Awaiting heating with NaNO₂ / Cu',
      productLabel: isTolyl ? 'p-Toluenediazonium fluoroborate (ppt.)' : 'Benzenediazonium fluoroborate (ppt.)',
      productFormula: pptFormula,
      productSubstituent: 'N₂⁺BF₄⁻',
      isAzoDimer: false,
      azoPartnerGroup: null,
      byProducts: 'Requires Δ with aqueous NaNO₂ + Cu',
      n2Evolved: false,
      precipitatePresent: true,
      dyeAppearance: 'colourless',
      equation:
        substrate.id === 'fluoroborate'
          ? `${pptFormula} (${temperature.badge}) → Stable precipitate; needs NaNO₂, Cu, Δ for Ar-NO₂`
          : `${reactantFormula} + HBF₄ → ${pptFormula}↓ (needs NaNO₂, Cu, Δ for Ar-NO₂)`,
      yieldAndMechanismNote: 'The precipitated fluoroborate must be heated (Δ) with aqueous NaNO₂ in the presence of Cu to form Ar-NO₂.',
      syntheticImportanceNote: 'Switch temperature to Δ (strong heat) to complete the copper-mediated nitro substitution.',
      thermalWarning: 'Apply Δ (strong heat) with aqueous NaNO₂ and Cu to replace -N₂⁺ with -NO₂.',
    }
  }

  // Case 4: Category B Azo Coupling (retention of -N=N-, no N2 gas)
  if (record.category === 'B-retention-coupling') {
    const isPhenol = reagentId === 'azo-coupling-phenol'
    const dyeAppearance: DyeAppearance = isPhenol ? 'orange' : 'yellow'
    const partner = isPhenol ? 'H-C₆H₄-OH' : 'H-C₆H₄-NH₂'
    const medium = isPhenol ? 'OH⁻' : 'H⁺'
    const thermalWarning =
      substrate.id !== 'fluoroborate' && temperatureId !== 'cold'
        ? 'Caution: warming aqueous ArN₂⁺Cl⁻ above 278 K causes competing hydrolysis to phenol; run coupling cold.'
        : null

    return {
      substrate,
      reagent,
      temperature,
      record,
      stateKind: 'product',
      categoryLabel: 'Category B: Retention of diazo group',
      namedReactionTag: `Coupling reaction (${isPhenol ? 'Orange dye' : 'Yellow dye'})`,
      productLabel,
      productFormula,
      productSubstituent: template.substituent,
      isAzoDimer: true,
      azoPartnerGroup: isPhenol ? 'OH' : 'NH₂',
      byProducts: `${substrate.counterion === 'BF₄⁻' ? 'BF₄⁻' : 'Cl⁻'} + H₂O`,
      n2Evolved: false,
      precipitatePresent: false,
      dyeAppearance,
      equation: `${reactantFormula} + ${partner} (${medium}) → ${productFormula} + ${substrate.counterion === 'BF₄⁻' ? 'BF₄⁻' : 'Cl⁻'} + H₂O`,
      yieldAndMechanismNote: isPhenol
        ? 'Electrophilic attack at the para position of phenoxide/phenol in mild base (OH⁻) retains both nitrogens in an extended conjugated -N=N- system.'
        : 'Electrophilic attack at the para position of aniline in acidic medium (H⁺) retains both nitrogens in an extended conjugated -N=N- system.',
      syntheticImportanceNote: template.syntheticImportance,
      thermalWarning,
    }
  }

  // Case 5: Category A Displacement reactions (all evolve N2 gas)
  const acidByProduct = substrate.counterion === 'BF₄⁻' ? 'HBF₄' : 'HCl'
  let byProducts = record.byProducts
  if (reagentId === 'replacement-iodide') byProducts = `${substrate.counterion === 'BF₄⁻' ? 'KBF₄' : 'KCl'} + N₂↑`
  if (reagentId === 'replacement-fluoride') byProducts = 'BF₃ + N₂↑'
  if (reagentId === 'replacement-no2') byProducts = 'NaBF₄ + N₂↑'
  if (reagentId === 'replacement-h-hypophosphorous') byProducts = `N₂ + H₃PO₃ (phosphorous acid) + ${acidByProduct}`
  if (reagentId === 'replacement-h-ethanol') byProducts = `N₂ + CH₃CHO (ethanal) + ${acidByProduct}`

  const equation = (() => {
    switch (reagentId) {
      case 'sandmeyer-cl':
        return `${reactantFormula} → [Cu₂Cl₂ / HCl] ${productFormula} + N₂↑`
      case 'sandmeyer-br':
        return `${reactantFormula} → [Cu₂Br₂ / HBr] ${productFormula} + N₂↑`
      case 'sandmeyer-cn':
        return `${reactantFormula} → [CuCN / KCN] ${productFormula} + N₂↑`
      case 'gattermann-cl':
        return `${reactantFormula} → [Cu / HCl] ${productFormula} + N₂↑ + CuX`
      case 'gattermann-br':
        return `${reactantFormula} → [Cu / HBr] ${productFormula} + N₂↑ + CuX`
      case 'replacement-iodide':
        return `${reactantFormula} + KI → ${productFormula} + ${substrate.counterion === 'BF₄⁻' ? 'KBF₄' : 'KCl'} + N₂↑`
      case 'replacement-fluoride':
        return substrate.id === 'fluoroborate'
          ? `${reactantFormula} → [Δ] ${productFormula} + BF₃ + N₂↑`
          : `${reactantFormula} + HBF₄ → ArN₂⁺BF₄⁻ → [Δ] ${productFormula} + BF₃ + N₂↑`
      case 'replacement-h-hypophosphorous':
        return `${reactantFormula} + H₃PO₂ + H₂O → ${productFormula} + N₂↑ + H₃PO₃ + ${acidByProduct}`
      case 'replacement-h-ethanol':
        return `${reactantFormula} + CH₃CH₂OH → ${productFormula} + N₂↑ + CH₃CHO + ${acidByProduct}`
      case 'replacement-no2':
        return substrate.id === 'fluoroborate'
          ? `${reactantFormula} → [NaNO₂(aq), Cu, Δ] ${productFormula} + N₂↑ + NaBF₄`
          : `${reactantFormula} + HBF₄ → ArN₂⁺BF₄⁻ → [NaNO₂, Cu, Δ] ${productFormula} + N₂↑ + NaBF₄`
      default:
        return `${reactantFormula} → ${productFormula} + N₂↑`
    }
  })()

  const yieldAndMechanismNote = (() => {
    if (reagentId === 'sandmeyer-cl' || reagentId === 'sandmeyer-br') {
      return 'Sandmeyer Cu(I) catalysis gives a higher yield than the corresponding copper-powder Gattermann reaction.'
    }
    if (reagentId === 'sandmeyer-cn') {
      return 'Sandmeyer CuCN / KCN installs -CN cleanly, overcoming chlorobenzene inertness to nucleophilic CN⁻ substitution.'
    }
    if (reagentId === 'gattermann-cl' || reagentId === 'gattermann-br') {
      return 'Gattermann reaction uses metallic Cu powder + halogen acid; its yield is lower than the Sandmeyer Cu(I) route.'
    }
    if (reagentId === 'replacement-iodide') {
      return 'Aqueous KI displaces -N₂⁺ directly with iodide without needing any copper catalyst.'
    }
    if (reagentId === 'replacement-fluoride') {
      return 'Insoluble ArN₂⁺BF₄⁻ is isolated first and decomposed gently by heat (Δ) to release BF₃ and N₂.'
    }
    if (reagentId === 'replacement-h-hypophosphorous') {
      return 'Hypophosphorous acid (H₃PO₂) acts as a mild reducing agent and is oxidised to phosphorous acid (H₃PO₃).'
    }
    if (reagentId === 'replacement-h-ethanol') {
      return 'Ethanol (CH₃CH₂OH) reduces the diazonium group to C-H and is itself oxidised to ethanal (CH₃CHO).'
    }
    if (reagentId === 'replacement-no2') {
      return 'Heating the fluoroborate salt with aqueous NaNO₂ and copper powder replaces -N₂⁺ with -NO₂.'
    }
    return record.note ?? record.conditions
  })()

  const thermalWarning =
    substrate.id !== 'fluoroborate' &&
    temperatureId !== 'cold' &&
    reagentId !== 'replacement-fluoride' &&
    reagentId !== 'replacement-no2'
      ? 'Thermal caution: warming aqueous ArN₂⁺Cl⁻ above 278 K causes competing hydrolysis to phenol (ArOH), lowering yield.'
      : null

  return {
    substrate,
    reagent,
    temperature,
    record,
    stateKind: 'product',
    categoryLabel: 'Category A: Displacement of N₂',
    namedReactionTag: record.namedReaction ?? 'Diazonium displacement',
    productLabel,
    productFormula,
    productSubstituent: template.substituent,
    isAzoDimer: false,
    azoPartnerGroup: null,
    byProducts,
    n2Evolved: true,
    precipitatePresent: false,
    dyeAppearance: 'colourless',
    equation,
    yieldAndMechanismNote,
    syntheticImportanceNote: template.syntheticImportance,
    thermalWarning,
  }
}

// ---------------------------------------------------------------------------------------------
// Mode 2: Interactive 3-Step Aromatic Synthesis Planner (original conversions, Section 9.10)
// ---------------------------------------------------------------------------------------------

export type SynthesisChallengeId =
  | 'toluidine-dibromotoluene'
  | 'nitrobenzene-benzonitrile'
  | 'aniline-fluorobenzene'
  | 'nitrobenzene-orange-dye'

export interface SynthesisNodeSpec {
  name: string
  formula: string
  /** Position-to-label map on a pointy-top hexagon (1 = top, 2 = top-right, 3 = bottom-right, 4 = bottom, 5 = bottom-left, 6 = top-left). */
  substituents: readonly { position: 1 | 2 | 3 | 4 | 5 | 6; label: string }[]
  azoPartnerGroup?: 'OH'
}

export interface SynthesisOptionSpec {
  id: string
  label: string
  isCorrect: boolean
  feedback: string
  detourName?: string
}

export interface SynthesisStepSpec {
  stepNumber: 1 | 2 | 3
  prompt: string
  correctReagent: string
  productNode: SynthesisNodeSpec
  options: readonly SynthesisOptionSpec[]
}

export interface SynthesisChallenge {
  id: SynthesisChallengeId
  buttonLabel: string
  title: string
  goalReason: string
  shortGoalReason: string
  startNode: SynthesisNodeSpec
  targetNode: SynthesisNodeSpec
  steps: readonly [SynthesisStepSpec, SynthesisStepSpec, SynthesisStepSpec]
}

/**
 * Four original 3-step aromatic conversions highlighting Section 9.10 synthetic power.
 * None duplicate NCERT Example 9.5 (4-nitrotoluene -> 2-bromobenzoic acid) or
 * Intext 9.9 (3-methylaniline -> 3-nitrotoluene; aniline -> 1,3,5-tribromobenzene).
 */
export const SYNTHESIS_CHALLENGES: readonly SynthesisChallenge[] = [
  {
    id: 'toluidine-dibromotoluene',
    buttonLabel: 'p-Toluidine → 3,5-Dibromotoluene',
    title: 'Temporary -NH₂ directing to build 3,5-dibromotoluene',
    goalReason: 'Direct bromination of toluene targets ortho/para positions (2 and 4), never 3,5-dibromotoluene cleanly.',
    shortGoalReason: 'Direct Br₂ targets o/p on toluene, never 3,5- cleanly.',
    startNode: {
      name: 'p-Toluidine',
      formula: 'p-CH₃C₆H₄NH₂',
      substituents: [
        { position: 1, label: 'CH₃' },
        { position: 4, label: 'NH₂' },
      ],
    },
    targetNode: {
      name: '3,5-Dibromotoluene',
      formula: '3,5-Br₂C₆H₃CH₃',
      substituents: [
        { position: 1, label: 'CH₃' },
        { position: 3, label: 'Br' },
        { position: 5, label: 'Br' },
      ],
    },
    steps: [
      {
        stepNumber: 1,
        prompt: 'Step 1: Install two Br atoms ortho to -NH₂',
        correctReagent: 'Br₂ / H₂O',
        productNode: {
          name: '2,6-Dibromo-4-methylaniline',
          formula: '2,6-Br₂-4-CH₃C₆H₂NH₂',
          substituents: [
            { position: 1, label: 'CH₃' },
            { position: 3, label: 'Br' },
            { position: 4, label: 'NH₂' },
            { position: 5, label: 'Br' },
          ],
        },
        options: [
          {
            id: 's1-br2-h2o',
            label: 'Br₂ / H₂O',
            isCorrect: true,
            feedback: 'Strongly activating -NH₂ directs both incoming bromines cleanly ortho to itself (positions 3 and 5 relative to CH₃).',
          },
          {
            id: 's1-nano2-early',
            label: 'NaNO₂ / HCl (273-278 K)',
            isCorrect: false,
            detourName: 'Premature diazonium salt',
            feedback: 'Diazotising first replaces -NH₂ with meta-deactivating -N₂⁺ before the two Br atoms are installed.',
          },
          {
            id: 's1-h3po2-early',
            label: 'H₃PO₂ + H₂O',
            isCorrect: false,
            detourName: 'No reaction with -NH₂',
            feedback: 'H₃PO₂ reduces arenediazonium salts (-N₂⁺), not free primary arylamines (-NH₂).',
          },
        ],
      },
      {
        stepNumber: 2,
        prompt: 'Step 2: Convert -NH₂ into a leaving group',
        correctReagent: 'NaNO₂ + HCl (273-278 K)',
        productNode: {
          name: '2,6-Dibromo-4-methylbenzenediazonium Cl⁻',
          formula: 'ArN₂⁺Cl⁻',
          substituents: [
            { position: 1, label: 'CH₃' },
            { position: 3, label: 'Br' },
            { position: 4, label: 'N₂⁺Cl⁻' },
            { position: 5, label: 'Br' },
          ],
        },
        options: [
          {
            id: 's2-diazotise',
            label: 'NaNO₂ + HCl (273-278 K)',
            isCorrect: true,
            feedback: 'Cold diazotisation converts -NH₂ into the cold-stable -N₂⁺Cl⁻ leaving group.',
          },
          {
            id: 's2-warm-water',
            label: 'NaNO₂ + HCl (283 K)',
            isCorrect: false,
            detourName: '2,6-Dibromo-4-methylphenol',
            feedback: 'Allowing temperature to rise to 283 K hydrolyses the diazonium salt into a phenol instead of keeping -N₂⁺ intact.',
          },
          {
            id: 's2-h3po2-direct',
            label: 'H₃PO₂ + H₂O',
            isCorrect: false,
            detourName: 'Unchanged 2,6-dibromo-4-methylaniline',
            feedback: 'The -NH₂ group must be diazotised first before H₃PO₂ can erase it.',
          },
        ],
      },
      {
        stepNumber: 3,
        prompt: 'Step 3: Erase -N₂⁺ without adding another group',
        correctReagent: 'H₃PO₂ + H₂O',
        productNode: {
          name: '3,5-Dibromotoluene',
          formula: '3,5-Br₂C₆H₃CH₃',
          substituents: [
            { position: 1, label: 'CH₃' },
            { position: 3, label: 'Br' },
            { position: 5, label: 'Br' },
          ],
        },
        options: [
          {
            id: 's3-h3po2',
            label: 'H₃PO₂ + H₂O',
            isCorrect: true,
            feedback: 'Hypophosphorous acid replaces -N₂⁺ with -H (oxidising to H₃PO₃), leaving 3,5-dibromotoluene cleanly.',
          },
          {
            id: 's3-cucl',
            label: 'Cu₂Cl₂ / HCl',
            isCorrect: false,
            detourName: '3,5-Dibromo-4-chlorotoluene',
            feedback: 'Sandmeyer Cu₂Cl₂ installs -Cl at position 4 instead of removing the nitrogen group as -H.',
          },
          {
            id: 's3-h2o-warm',
            label: 'H₂O (283 K)',
            isCorrect: false,
            detourName: '2,6-Dibromo-4-methylphenol',
            feedback: 'Warm water hydrolyses -N₂⁺ into -OH rather than reducing it to -H.',
          },
        ],
      },
    ],
  },
  {
    id: 'nitrobenzene-benzonitrile',
    buttonLabel: 'Nitrobenzene → Benzonitrile',
    title: 'Overcoming aryl chloride inertness to make benzonitrile',
    goalReason: 'Chlorobenzene resists nucleophilic substitution by CN⁻; Sandmeyer cyanation solves this cleanly.',
    shortGoalReason: 'Chlorobenzene resists CN⁻; Sandmeyer cyanation works.',
    startNode: {
      name: 'Nitrobenzene',
      formula: 'C₆H₅NO₂',
      substituents: [{ position: 1, label: 'NO₂' }],
    },
    targetNode: {
      name: 'Benzonitrile',
      formula: 'C₆H₅CN',
      substituents: [{ position: 1, label: 'CN' }],
    },
    steps: [
      {
        stepNumber: 1,
        prompt: 'Step 1: Reduce -NO₂ to a primary arylamine',
        correctReagent: 'Fe / HCl (or Sn / HCl)',
        productNode: {
          name: 'Aniline',
          formula: 'C₆H₅NH₂',
          substituents: [{ position: 1, label: 'NH₂' }],
        },
        options: [
          {
            id: 'n1-fe-hcl',
            label: 'Fe / HCl (or Sn / HCl)',
            isCorrect: true,
            feedback: 'Metal + HCl reduces nitrobenzene cleanly to aniline (Section 9.4(1)).',
          },
          {
            id: 'n1-kcn',
            label: 'KCN (direct displacement)',
            isCorrect: false,
            detourName: 'No nitrile substitution',
            feedback: 'Direct CN⁻ does not cleanly displace -NO₂ on nitrobenzene.',
          },
          {
            id: 'n1-hbf4',
            label: 'HBF₄',
            isCorrect: false,
            detourName: 'No diazonium salt yet',
            feedback: 'Nitrobenzene must be reduced to aniline and diazotised before fluoroborate or Sandmeyer chemistry.',
          },
        ],
      },
      {
        stepNumber: 2,
        prompt: 'Step 2: Diazotise aniline in ice-cold acid',
        correctReagent: 'NaNO₂ + 2 HCl (273-278 K)',
        productNode: {
          name: 'Benzenediazonium chloride',
          formula: 'C₆H₅N₂⁺Cl⁻',
          substituents: [{ position: 1, label: 'N₂⁺Cl⁻' }],
        },
        options: [
          {
            id: 'n2-diazotise',
            label: 'NaNO₂ + 2 HCl (273-278 K)',
            isCorrect: true,
            feedback: 'Ice-cold nitrous acid converts aniline into soluble benzenediazonium chloride.',
          },
          {
            id: 'n2-cucl',
            label: 'Cu₂Cl₂ / HCl directly',
            isCorrect: false,
            detourName: 'Anilinium chloride salt',
            feedback: 'Cu₂Cl₂ / HCl cannot convert -NH₂ directly; aniline must first be diazotised with NaNO₂ / HCl.',
          },
          {
            id: 'n2-h2o-283',
            label: 'NaNO₂ + HCl (283 K)',
            isCorrect: false,
            detourName: 'Phenol (hydrolysed)',
            feedback: 'Warming aqueous benzenediazonium chloride to 283 K hydrolyses it to phenol.',
          },
        ],
      },
      {
        stepNumber: 3,
        prompt: 'Step 3: Install -CN via Sandmeyer cyanation',
        correctReagent: 'CuCN / KCN',
        productNode: {
          name: 'Benzonitrile',
          formula: 'C₆H₅CN',
          substituents: [{ position: 1, label: 'CN' }],
        },
        options: [
          {
            id: 'n3-cucn',
            label: 'CuCN / KCN',
            isCorrect: true,
            feedback: 'Sandmeyer cyanation swaps -N₂⁺ for -CN while releasing N₂ gas, yielding benzonitrile.',
          },
          {
            id: 'n3-cucl',
            label: 'Cu₂Cl₂ / HCl',
            isCorrect: false,
            detourName: 'Chlorobenzene (dead end)',
            feedback: 'Making chlorobenzene reaches a dead end because chlorobenzene resists nucleophilic substitution by CN⁻.',
          },
          {
            id: 'n3-ki',
            label: 'KI (aq.)',
            isCorrect: false,
            detourName: 'Iodobenzene',
            feedback: 'Aqueous KI installs -I to give iodobenzene instead of -CN.',
          },
        ],
      },
    ],
  },
  {
    id: 'aniline-fluorobenzene',
    buttonLabel: 'Aniline → Fluorobenzene',
    title: 'Installing -F via room-temp-stable fluoroborate salt',
    goalReason: 'Direct fluorination of benzene fails; precipitating and heating ArN₂⁺BF₄⁻ installs -F cleanly.',
    shortGoalReason: 'Direct fluorination of benzene fails; ArN₂⁺BF₄⁻/Δ works.',
    startNode: {
      name: 'Aniline',
      formula: 'C₆H₅NH₂',
      substituents: [{ position: 1, label: 'NH₂' }],
    },
    targetNode: {
      name: 'Fluorobenzene',
      formula: 'C₆H₅F',
      substituents: [{ position: 1, label: 'F' }],
    },
    steps: [
      {
        stepNumber: 1,
        prompt: 'Step 1: Generate cold benzenediazonium chloride',
        correctReagent: 'NaNO₂ + 2 HCl (273-278 K)',
        productNode: {
          name: 'Benzenediazonium chloride',
          formula: 'C₆H₅N₂⁺Cl⁻',
          substituents: [{ position: 1, label: 'N₂⁺Cl⁻' }],
        },
        options: [
          {
            id: 'f1-diazotise',
            label: 'NaNO₂ + 2 HCl (273-278 K)',
            isCorrect: true,
            feedback: 'Diazotisation at 273-278 K prepares cold aqueous C₆H₅N₂⁺Cl⁻.',
          },
          {
            id: 'f1-f2',
            label: 'F₂ / FeCl₃',
            isCorrect: false,
            detourName: 'Uncontrolled / failed fluorination',
            feedback: 'NCERT Section 9.10 notes aryl fluorides cannot be prepared cleanly by direct halogenation.',
          },
          {
            id: 'f1-h2o-283',
            label: 'H₂O (283 K)',
            isCorrect: false,
            detourName: 'Unchanged aniline',
            feedback: 'Aniline does not react with warm water at 283 K.',
          },
        ],
      },
      {
        stepNumber: 2,
        prompt: 'Step 2: Precipitate the water-insoluble fluoroborate salt',
        correctReagent: 'HBF₄ (fluoroboric acid)',
        productNode: {
          name: 'Benzenediazonium fluoroborate',
          formula: 'C₆H₅N₂⁺BF₄⁻',
          substituents: [{ position: 1, label: 'N₂⁺BF₄⁻' }],
        },
        options: [
          {
            id: 'f2-hbf4',
            label: 'HBF₄ (fluoroboric acid)',
            isCorrect: true,
            feedback: 'HBF₄ precipitates water-insoluble C₆H₅N₂⁺BF₄⁻, which is stable at room temperature.',
          },
          {
            id: 'f2-ki',
            label: 'KI (aq.)',
            isCorrect: false,
            detourName: 'Iodobenzene',
            feedback: 'Aqueous KI immediately displaces N₂ to give iodobenzene instead of fluoroborate.',
          },
          {
            id: 'f2-cucn',
            label: 'CuCN / KCN',
            isCorrect: false,
            detourName: 'Benzonitrile',
            feedback: 'Sandmeyer CuCN / KCN yields benzonitrile rather than the fluoride precursor.',
          },
        ],
      },
      {
        stepNumber: 3,
        prompt: 'Step 3: Thermally decompose the fluoroborate precipitate',
        correctReagent: 'Heat (Δ)',
        productNode: {
          name: 'Fluorobenzene',
          formula: 'C₆H₅F',
          substituents: [{ position: 1, label: 'F' }],
        },
        options: [
          {
            id: 'f3-heat',
            label: 'Heat (Δ)',
            isCorrect: true,
            feedback: 'Gentle heating decomposes C₆H₅N₂⁺BF₄⁻ cleanly into fluorobenzene + BF₃ + N₂.',
          },
          {
            id: 'f3-nano2-cu',
            label: 'NaNO₂(aq), Cu, Δ',
            isCorrect: false,
            detourName: 'Nitrobenzene',
            feedback: 'Heating ArN₂⁺BF₄⁻ with aqueous NaNO₂ and Cu produces nitrobenzene instead of fluorobenzene.',
          },
          {
            id: 'f3-ethanol',
            label: 'CH₃CH₂OH',
            isCorrect: false,
            detourName: 'Benzene',
            feedback: 'Ethanol reduces diazonium salts to benzene (ArH) while oxidising to ethanal.',
          },
        ],
      },
    ],
  },
  {
    id: 'nitrobenzene-orange-dye',
    buttonLabel: 'Nitrobenzene → p-Hydroxyazobenzene',
    title: 'Building an extended conjugated orange azo dye',
    goalReason: 'Coupling retains both nitrogens in a -N=N- bridge linking two aromatic rings into a visible dye.',
    shortGoalReason: 'Coupling retains -N=N- to link both rings as a dye.',
    startNode: {
      name: 'Nitrobenzene',
      formula: 'C₆H₅NO₂',
      substituents: [{ position: 1, label: 'NO₂' }],
    },
    targetNode: {
      name: 'p-Hydroxyazobenzene',
      formula: 'C₆H₅-N=N-C₆H₄-OH',
      substituents: [{ position: 1, label: 'N=N' }],
      azoPartnerGroup: 'OH',
    },
    steps: [
      {
        stepNumber: 1,
        prompt: 'Step 1: Reduce nitrobenzene to aniline',
        correctReagent: 'Sn / HCl (or Fe / HCl)',
        productNode: {
          name: 'Aniline',
          formula: 'C₆H₅NH₂',
          substituents: [{ position: 1, label: 'NH₂' }],
        },
        options: [
          {
            id: 'd1-sn-hcl',
            label: 'Sn / HCl (or Fe / HCl)',
            isCorrect: true,
            feedback: 'Acidic metal reduction converts nitrobenzene to primary aromatic amine aniline.',
          },
          {
            id: 'd1-phenol',
            label: 'Phenol, OH⁻ directly',
            isCorrect: false,
            detourName: 'No azo coupling',
            feedback: 'Nitrobenzene is not a diazonium electrophile; -NO₂ must be reduced and diazotised first.',
          },
          {
            id: 'd1-cucl',
            label: 'Cu₂Cl₂ / HCl',
            isCorrect: false,
            detourName: 'No Sandmeyer reaction',
            feedback: 'Sandmeyer reagents act on diazonium salts, not nitrobenzene.',
          },
        ],
      },
      {
        stepNumber: 2,
        prompt: 'Step 2: Diazotise aniline at 273-278 K',
        correctReagent: 'NaNO₂ + 2 HCl (273-278 K)',
        productNode: {
          name: 'Benzenediazonium chloride',
          formula: 'C₆H₅N₂⁺Cl⁻',
          substituents: [{ position: 1, label: 'N₂⁺Cl⁻' }],
        },
        options: [
          {
            id: 'd2-diazotise',
            label: 'NaNO₂ + 2 HCl (273-278 K)',
            isCorrect: true,
            feedback: 'Cold diazotisation preserves the electrophilic -N₂⁺ group in aqueous solution.',
          },
          {
            id: 'd2-warm',
            label: 'NaNO₂ + HCl (283 K)',
            isCorrect: false,
            detourName: 'Phenol + N₂↑',
            feedback: 'At 283 K the diazonium chloride hydrolyses to phenol and loses N₂ before coupling can occur.',
          },
          {
            id: 'd2-h3po2',
            label: 'H₃PO₂ + H₂O',
            isCorrect: false,
            detourName: 'No deamination of aniline',
            feedback: 'H₃PO₂ cannot convert aniline directly into a diazonium salt.',
          },
        ],
      },
      {
        stepNumber: 3,
        prompt: 'Step 3: Couple with phenol under mild base (OH⁻)',
        correctReagent: 'Phenol + OH⁻',
        productNode: {
          name: 'p-Hydroxyazobenzene',
          formula: 'C₆H₅-N=N-C₆H₄-OH',
          substituents: [{ position: 1, label: 'N=N' }],
          azoPartnerGroup: 'OH',
        },
        options: [
          {
            id: 'd3-phenol-oh',
            label: 'Phenol + OH⁻',
            isCorrect: true,
            feedback: 'Basic medium (OH⁻) couples phenol at its para position, forming orange p-hydroxyazobenzene.',
          },
          {
            id: 'd3-aniline-h',
            label: 'Aniline + H⁺',
            isCorrect: false,
            detourName: 'p-Aminoazobenzene (yellow dye)',
            feedback: 'Aniline in acid (H⁺) gives yellow p-aminoazobenzene rather than orange p-hydroxyazobenzene.',
          },
          {
            id: 'd3-h2o-warm',
            label: 'H₂O (283 K)',
            isCorrect: false,
            detourName: 'Phenol + N₂↑ (colourless)',
            feedback: 'Warming in water alone expels N₂ gas to yield phenol rather than retaining the -N=N- bridge.',
          },
        ],
      },
    ],
  },
] as const

export function getSynthesisChallenge(id: SynthesisChallengeId): SynthesisChallenge {
  const found = SYNTHESIS_CHALLENGES.find((c) => c.id === id)
  if (!found) throw new Error(`Unknown synthesis challenge: ${id}`)
  return found
}
