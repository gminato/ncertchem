import {
  NCERT_9_4_HALIDE_REACTIVITY_ORDER,
  NCERT_9_6_HINSBERG_MODERN_REAGENT,
  type AmineClass,
} from './ncert-c12-unit9-data'

export type WorkbenchSubstrateId =
  | 'ethanamine'
  | 'aniline'
  | 'diethylamine'
  | 'triethylamine'
  | 'methanamine'

export type WorkbenchReagentId =
  | 'alkylation'
  | 'acylation'
  | 'benzoylation'
  | 'carbylamine'
  | 'nitrous'
  | 'hinsberg'

export type NitrousTempMode = 'cold' | 'warm'

export interface WorkbenchSubstrate {
  readonly id: WorkbenchSubstrateId
  readonly name: string
  readonly shortLabel: string
  readonly formula: string
  readonly amineClass: AmineClass
  readonly aromatic: boolean
  readonly nHydrogens: 2 | 1 | 0
  readonly groupFormula: string
}

export interface WorkbenchReagent {
  readonly id: WorkbenchReagentId
  readonly name: string
  readonly shortLabel: string
  readonly reagentFormula: string
  readonly section: string
}

export interface WorkbenchConditions {
  readonly pyridineScavenger: boolean
  readonly nitrousTemp: NitrousTempMode
  readonly addAlkali: boolean
}

export type VesselVisual =
  | 'alkylation-ladder'
  | 'amide-clean'
  | 'amide-trapped'
  | 'odour-waves'
  | 'n2-bubbles'
  | 'ice-bath-diazonium'
  | 'hinsberg-precipitate'
  | 'hinsberg-dissolved'
  | 'different-pathway'
  | 'no-reaction'

export type ReactionStatusKind = 'positive' | 'partial' | 'caution' | 'none'

export interface WorkbenchOutcome {
  readonly statusLabel: string
  readonly statusKind: ReactionStatusKind
  readonly reacts: boolean
  readonly productName: string
  readonly productFormula: string
  readonly byProducts: string
  readonly equation: string
  readonly labSignal: string
  readonly mechanismReason: string
  readonly vesselVisual: VesselVisual
  readonly isAromaticProduct: boolean
  readonly highlightHalideOrder?: string
}

export const WORKBENCH_SUBSTRATES: readonly WorkbenchSubstrate[] = [
  {
    id: 'ethanamine',
    name: 'Ethanamine',
    shortLabel: 'C₂H₅NH₂ (1°)',
    formula: 'C₂H₅NH₂',
    amineClass: '1°',
    aromatic: false,
    nHydrogens: 2,
    groupFormula: 'C₂H₅',
  },
  {
    id: 'aniline',
    name: 'Benzenamine (Aniline)',
    shortLabel: 'C₆H₅NH₂ (1° Ar)',
    formula: 'C₆H₅NH₂',
    amineClass: '1°',
    aromatic: true,
    nHydrogens: 2,
    groupFormula: 'C₆H₅',
  },
  {
    id: 'diethylamine',
    name: 'N-Ethylethanamine',
    shortLabel: '(C₂H₅)₂NH (2°)',
    formula: '(C₂H₅)₂NH',
    amineClass: '2°',
    aromatic: false,
    nHydrogens: 1,
    groupFormula: 'C₂H₅',
  },
  {
    id: 'triethylamine',
    name: 'N,N-Diethylethanamine',
    shortLabel: '(C₂H₅)₃N (3°)',
    formula: '(C₂H₅)₃N',
    amineClass: '3°',
    aromatic: false,
    nHydrogens: 0,
    groupFormula: 'C₂H₅',
  },
  {
    id: 'methanamine',
    name: 'Methanamine',
    shortLabel: 'CH₃NH₂ (1°)',
    formula: 'CH₃NH₂',
    amineClass: '1°',
    aromatic: false,
    nHydrogens: 2,
    groupFormula: 'CH₃',
  },
] as const

export const WORKBENCH_REAGENTS: readonly WorkbenchReagent[] = [
  {
    id: 'alkylation',
    name: 'Alkylation',
    shortLabel: 'Excess R–X',
    reagentFormula: 'Excess R–X',
    section: '9.6.2',
  },
  {
    id: 'acylation',
    name: 'Acylation',
    shortLabel: 'CH₃COCl / (CH₃CO)₂O',
    reagentFormula: 'CH₃COCl',
    section: '9.6.3',
  },
  {
    id: 'benzoylation',
    name: 'Benzoylation',
    shortLabel: 'C₆H₅COCl',
    reagentFormula: 'C₆H₅COCl',
    section: '9.6.3',
  },
  {
    id: 'carbylamine',
    name: 'Carbylamine Test',
    shortLabel: 'CHCl₃ + 3 KOH',
    reagentFormula: 'CHCl₃ + 3 KOH',
    section: '9.6.4',
  },
  {
    id: 'nitrous',
    name: 'Nitrous Acid',
    shortLabel: 'NaNO₂ + HCl',
    reagentFormula: 'NaNO₂ + HCl',
    section: '9.6.5',
  },
  {
    id: 'hinsberg',
    name: 'Hinsberg Test',
    shortLabel: 'C₆H₅SO₂Cl',
    reagentFormula: 'C₆H₅SO₂Cl',
    section: '9.6.6',
  },
] as const

export function getSubstrate(id: WorkbenchSubstrateId): WorkbenchSubstrate {
  return WORKBENCH_SUBSTRATES.find((s) => s.id === id) ?? WORKBENCH_SUBSTRATES[0]
}

export function getReagent(id: WorkbenchReagentId): WorkbenchReagent {
  return WORKBENCH_REAGENTS.find((r) => r.id === id) ?? WORKBENCH_REAGENTS[0]
}

export function evaluateWorkbench(
  substrateId: WorkbenchSubstrateId,
  reagentId: WorkbenchReagentId,
  conditions: WorkbenchConditions
): WorkbenchOutcome {
  const sub = getSubstrate(substrateId)

  if (reagentId === 'alkylation') {
    const quatBySubstrate: Record<WorkbenchSubstrateId, string> = {
      ethanamine: 'C₂H₅NR₃⁺X⁻',
      aniline: 'C₆H₅NR₃⁺X⁻',
      diethylamine: '(C₂H₅)₂NR₂⁺X⁻',
      triethylamine: '(C₂H₅)₃NR⁺X⁻',
      methanamine: 'CH₃NR₃⁺X⁻',
    }
    const quatFormula = quatBySubstrate[sub.id]
    return {
      statusLabel: 'Reacts to Quaternary Salt',
      statusKind: 'positive',
      reacts: true,
      productName: 'Quaternary ammonium salt',
      productFormula: quatFormula,
      byProducts: 'HX (neutralised by base)',
      equation: `${sub.formula} + excess R–X → ${quatFormula}`,
      labSignal: `Successive N-alkylation mixture ending at ${quatFormula}; halide order ${NCERT_9_4_HALIDE_REACTIVITY_ORDER}.`,
      mechanismReason:
        'Nitrogen uses its unshared electron pair to attack the electrophilic carbon of R–X until all four bonds form on N⁺.',
      vesselVisual: 'alkylation-ladder',
      isAromaticProduct: sub.aromatic,
      highlightHalideOrder: NCERT_9_4_HALIDE_REACTIVITY_ORDER,
    }
  }

  if (reagentId === 'acylation') {
    if (sub.nHydrogens === 0) {
      return {
        statusLabel: 'No Acylation',
        statusKind: 'none',
        reacts: false,
        productName: 'No amide formed',
        productFormula: sub.formula,
        byProducts: 'None',
        equation: `${sub.formula} + CH₃COCl → No acylation`,
        labSignal: 'Tertiary amine remains unacylated.',
        mechanismReason:
          'Acylation replaces an N–H hydrogen with –COCH₃. Tertiary amines have 0 N–H bonds and cannot form a neutral amide.',
        vesselVisual: 'no-reaction',
        isAromaticProduct: false,
      }
    }

    const map: Record<Exclude<WorkbenchSubstrateId, 'triethylamine'>, { name: string; formula: string; reagent: string; by: string }> = {
      ethanamine: {
        name: 'N-Ethylethanamide',
        formula: 'C₂H₅NHCOCH₃',
        reagent: 'CH₃COCl',
        by: 'HCl',
      },
      aniline: {
        name: 'Acetanilide (N-Phenylethanamide)',
        formula: 'C₆H₅NHCOCH₃',
        reagent: '(CH₃CO)₂O',
        by: 'CH₃COOH',
      },
      diethylamine: {
        name: 'N,N-Diethylethanamide',
        formula: '(C₂H₅)₂NCOCH₃',
        reagent: 'CH₃COCl',
        by: 'HCl',
      },
      methanamine: {
        name: 'N-Methylethanamide',
        formula: 'CH₃NHCOCH₃',
        reagent: 'CH₃COCl',
        by: 'HCl',
      },
    }
    const entry = map[sub.id as Exclude<WorkbenchSubstrateId, 'triethylamine'>]
    const needsScavenger = entry.by === 'HCl'

    if (needsScavenger && !conditions.pyridineScavenger) {
      return {
        statusLabel: 'Incomplete (HCl traps amine)',
        statusKind: 'partial',
        reacts: true,
        productName: `${entry.name} + Ammonium salt`,
        productFormula: entry.formula,
        byProducts: `Unreacted amine protonated to salt by HCl`,
        equation: `2 ${sub.formula} + CH₃COCl ⇌ ${entry.formula} + Amine·HCl`,
        labSignal: 'White ammonium chloride salt forms; HCl protonates half the amine and limits amide yield.',
        mechanismReason:
          'Without pyridine to scavenge HCl, liberated acid protonates unreacted amine into an unreactive ammonium salt.',
        vesselVisual: 'amide-trapped',
        isAromaticProduct: sub.aromatic,
      }
    }

    return {
      statusLabel: 'Clean Amide Formed',
      statusKind: 'positive',
      reacts: true,
      productName: entry.name,
      productFormula: entry.formula,
      byProducts: needsScavenger ? 'HCl (scavenged by pyridine)' : entry.by,
      equation: `${sub.formula} + ${entry.reagent} → ${entry.formula} + ${entry.by}`,
      labSignal: needsScavenger
        ? `Pyridine removes HCl cleanly, shifting equilibrium right to give ${entry.name}.`
        : `Ethanoic anhydride converts aniline cleanly into ${entry.name} and ethanoic acid.`,
      mechanismReason:
        'Nitrogen lone pair attacks carbonyl carbon to form a tetrahedral intermediate, then expels the leaving group and loses one N–H proton.',
      vesselVisual: 'amide-clean',
      isAromaticProduct: sub.aromatic,
    }
  }

  if (reagentId === 'benzoylation') {
    if (sub.nHydrogens === 0) {
      return {
        statusLabel: 'No Benzoylation',
        statusKind: 'none',
        reacts: false,
        productName: 'No benzamide formed',
        productFormula: sub.formula,
        byProducts: 'None',
        equation: `${sub.formula} + C₆H₅COCl → No reaction`,
        labSignal: 'No benzamide derivative forms.',
        mechanismReason:
          'Benzoylation requires replacing an N–H hydrogen with –COC₆H₅; tertiary amines carry zero N–H hydrogens.',
        vesselVisual: 'no-reaction',
        isAromaticProduct: false,
      }
    }

    const map: Record<Exclude<WorkbenchSubstrateId, 'triethylamine'>, { name: string; formula: string }> = {
      methanamine: { name: 'N-Methylbenzamide', formula: 'CH₃NHCOC₆H₅' },
      ethanamine: { name: 'N-Ethylbenzamide', formula: 'C₂H₅NHCOC₆H₅' },
      aniline: { name: 'N-Phenylbenzamide', formula: 'C₆H₅NHCOC₆H₅' },
      diethylamine: { name: 'N,N-Diethylbenzamide', formula: '(C₂H₅)₂NCOC₆H₅' },
    }
    const entry = map[sub.id as Exclude<WorkbenchSubstrateId, 'triethylamine'>]

    if (!conditions.pyridineScavenger) {
      return {
        statusLabel: 'Incomplete (HCl traps amine)',
        statusKind: 'partial',
        reacts: true,
        productName: `${entry.name} + Amine·HCl`,
        productFormula: entry.formula,
        byProducts: 'HCl protonates unreacted amine',
        equation: `2 ${sub.formula} + C₆H₅COCl ⇌ ${entry.formula} + Amine·HCl`,
        labSignal: 'HCl builds up and converts unreacted amine to its hydrochloride salt.',
        mechanismReason:
          'A base stronger than the amine (such as pyridine) is needed to neutralise HCl and drive benzoylation forward.',
        vesselVisual: 'amide-trapped',
        isAromaticProduct: true,
      }
    }

    return {
      statusLabel: 'Benzamide Formed',
      statusKind: 'positive',
      reacts: true,
      productName: entry.name,
      productFormula: entry.formula,
      byProducts: 'HCl (scavenged by pyridine)',
      equation: `${sub.formula} + C₆H₅COCl → ${entry.formula} + HCl`,
      labSignal: `Benzoyl group (C₆H₅CO–) replaces N–H to yield ${entry.name}.`,
      mechanismReason:
        'Nucleophilic attack of nitrogen lone pair on benzoyl chloride followed by loss of Cl⁻ and H⁺ installs the benzoyl group.',
      vesselVisual: 'amide-clean',
      isAromaticProduct: true,
    }
  }

  if (reagentId === 'carbylamine') {
    if (sub.amineClass !== '1°') {
      return {
        statusLabel: 'Negative Test (No Reaction)',
        statusKind: 'none',
        reacts: false,
        productName: 'No isocyanide formed',
        productFormula: sub.formula,
        byProducts: 'None',
        equation: `${sub.formula} + CHCl₃ + 3 KOH (Heat) → No reaction`,
        labSignal: 'No foul odour detected; solution stays unchanged.',
        mechanismReason:
          'Only primary (1°) amines carry two N–H hydrogens required to form the linear isocyanide (–NC) group.',
        vesselVisual: 'no-reaction',
        isAromaticProduct: false,
      }
    }

    const prodMap: Record<'ethanamine' | 'aniline' | 'methanamine', { name: string; formula: string }> = {
      ethanamine: { name: 'Ethyl isocyanide', formula: 'C₂H₅–NC' },
      aniline: { name: 'Phenyl isocyanide', formula: 'C₆H₅–NC' },
      methanamine: { name: 'Methyl isocyanide', formula: 'CH₃–NC' },
    }
    const entry = prodMap[sub.id as 'ethanamine' | 'aniline' | 'methanamine']

    return {
      statusLabel: 'Positive 1° Amine Test',
      statusKind: 'positive',
      reacts: true,
      productName: entry.name,
      productFormula: entry.formula,
      byProducts: '3 KCl + 3 H₂O',
      equation: `${sub.formula} + CHCl₃ + 3 KOH (Heat) → ${entry.formula} + 3 KCl + 3 H₂O`,
      labSignal: `Intense, unmistakable foul odour of ${entry.name} (${entry.formula}).`,
      mechanismReason:
        'Both aliphatic and aromatic 1° amines react with chloroform and 3 equivalents of ethanolic KOH on heating to form foul-smelling carbylamines.',
      vesselVisual: 'odour-waves',
      isAromaticProduct: sub.aromatic,
    }
  }

  if (reagentId === 'nitrous') {
    if (sub.amineClass !== '1°') {
      return {
        statusLabel: 'Different Pathway (No Diazonium)',
        statusKind: 'caution',
        reacts: true,
        productName: 'Non-diazonium product',
        productFormula: 'No ArN₂⁺ / RN₂⁺',
        byProducts: 'No quantitative N₂ gas',
        equation: `${sub.formula} + HNO₂ → Different pathway (no diazonium salt)`,
        labSignal: 'No quantitative N₂ gas evolution and no diazonium salt.',
        mechanismReason:
          'Secondary and tertiary amines lack the –NH₂ group needed for diazotisation and react with nitrous acid along different pathways.',
        vesselVisual: 'different-pathway',
        isAromaticProduct: false,
      }
    }

    if (sub.aromatic) {
      if (conditions.nitrousTemp === 'cold') {
        return {
          statusLabel: 'Stable Diazonium Salt',
          statusKind: 'positive',
          reacts: true,
          productName: 'Benzenediazonium chloride',
          productFormula: 'C₆H₅N₂⁺Cl⁻',
          byProducts: 'NaCl + 2 H₂O',
          equation: 'C₆H₅NH₂ + NaNO₂ + 2 HCl (273–278 K) → C₆H₅N₂⁺Cl⁻ + NaCl + 2 H₂O',
          labSignal: 'Clear ice-cold solution holding intact benzenediazonium chloride; no N₂ gas loss.',
          mechanismReason:
            'Resonance with the benzene ring and low temperature (273–278 K) stabilise the arenediazonium ion in solution.',
          vesselVisual: 'ice-bath-diazonium',
          isAromaticProduct: true,
        }
      }
      return {
        statusLabel: 'Decomposes on Warming',
        statusKind: 'caution',
        reacts: true,
        productName: 'Phenol + N₂ gas',
        productFormula: 'C₆H₅OH + N₂↑',
        byProducts: 'HCl',
        equation: 'C₆H₅N₂⁺Cl⁻ + H₂O (300 K) → C₆H₅OH + N₂↑ + HCl',
        labSignal: 'Warming above 278 K breaks down benzenediazonium chloride, bubbling off N₂ gas.',
        mechanismReason:
          'Arenediazonium salts are only stable at 273–278 K; warming supplies energy to expel N₂ gas and form phenol with water.',
        vesselVisual: 'n2-bubbles',
        isAromaticProduct: true,
      }
    }

    const alcoholName = sub.id === 'methanamine' ? 'Methanol' : 'Ethanol'
    const alcoholFormula = sub.id === 'methanamine' ? 'CH₃OH' : 'C₂H₅OH'

    return {
      statusLabel: 'Quantitative N₂ Gas Evolution',
      statusKind: 'positive',
      reacts: true,
      productName: `${alcoholName} + N₂ gas`,
      productFormula: `${alcoholFormula} + N₂↑`,
      byProducts: 'HCl',
      equation: `${sub.formula} + HNO₂ → [${sub.groupFormula}–N₂⁺Cl⁻] → ${alcoholFormula} + N₂↑ + HCl`,
      labSignal: `Immediate vigorous N₂ bubbling (1 mol N₂ per mol amine) leaving ${alcoholName} in solution.`,
      mechanismReason:
        'Aliphatic diazonium salts [R–N₂⁺Cl⁻] are extremely unstable even at 273–278 K and immediately hydrolyse to alcohol and quantitative N₂ gas.',
      vesselVisual: 'n2-bubbles',
      isAromaticProduct: false,
    }
  }

  // Hinsberg Test (reagentId === 'hinsberg')
  if (sub.amineClass === '3°') {
    return {
      statusLabel: 'No Reaction with Reagent',
      statusKind: 'none',
      reacts: false,
      productName: 'Unreacted 3° amine',
      productFormula: sub.formula,
      byProducts: 'None',
      equation: `${sub.formula} + C₆H₅SO₂Cl → No reaction`,
      labSignal: conditions.addAlkali
        ? 'No sulphonamide formed; tertiary amine remains unreacted.'
        : 'No reaction with benzenesulphonyl chloride (or modern p-toluenesulphonyl chloride).',
      mechanismReason: `Tertiary amines carry 0 N–H hydrogens and cannot react with C₆H₅SO₂Cl (modern labs often use ${NCERT_9_6_HINSBERG_MODERN_REAGENT}).`,
      vesselVisual: 'no-reaction',
      isAromaticProduct: false,
    }
  }

  if (sub.amineClass === '2°') {
    return {
      statusLabel: conditions.addAlkali ? 'Insoluble in Aqueous Alkali' : 'Disubstituted Sulphonamide',
      statusKind: 'caution',
      reacts: true,
      productName: 'N,N-Diethylbenzenesulphonamide',
      productFormula: 'C₆H₅SO₂N(C₂H₅)₂',
      byProducts: 'HCl',
      equation: 'C₆H₅SO₂Cl + (C₂H₅)₂NH → C₆H₅SO₂N(C₂H₅)₂ + HCl',
      labSignal: conditions.addAlkali
        ? 'Solid sulphonamide stays insoluble in aqueous KOH.'
        : 'Solid N,N-diethylbenzenesulphonamide precipitates. Toggle aqueous KOH to test solubility.',
      mechanismReason:
        'No hydrogen atom remains on nitrogen in C₆H₅SO₂N(C₂H₅)₂, so the sulphonamide is non-acidic and cannot dissolve in alkali.',
      vesselVisual: 'hinsberg-precipitate',
      isAromaticProduct: true,
    }
  }

  const sulphMap: Record<'ethanamine' | 'aniline' | 'methanamine', { name: string; formula: string; saltFormula: string }> = {
    ethanamine: {
      name: 'N-Ethylbenzenesulphonamide',
      formula: 'C₆H₅SO₂NHC₂H₅',
      saltFormula: 'C₆H₅SO₂N⁻(C₂H₅) K⁺',
    },
    aniline: {
      name: 'N-Phenylbenzenesulphonamide',
      formula: 'C₆H₅SO₂NHC₆H₅',
      saltFormula: 'C₆H₅SO₂N⁻(C₆H₅) K⁺',
    },
    methanamine: {
      name: 'N-Methylbenzenesulphonamide',
      formula: 'C₆H₅SO₂NHCH₃',
      saltFormula: 'C₆H₅SO₂N⁻(CH₃) K⁺',
    },
  }
  const sEntry = sulphMap[sub.id as 'ethanamine' | 'aniline' | 'methanamine']

  if (conditions.addAlkali) {
    return {
      statusLabel: 'Soluble in Aqueous Alkali',
      statusKind: 'positive',
      reacts: true,
      productName: 'Soluble potassium sulphonamide salt',
      productFormula: sEntry.saltFormula,
      byProducts: 'H₂O',
      equation: `${sEntry.formula} + KOH(aq) → ${sEntry.saltFormula} + H₂O`,
      labSignal: 'Solid dissolves completely to form a clear homogeneous alkaline solution.',
      mechanismReason:
        'The strongly electron-withdrawing –SO₂– group makes the remaining N–H hydrogen acidic, so aqueous KOH deprotonates it to a soluble salt.',
      vesselVisual: 'hinsberg-dissolved',
      isAromaticProduct: true,
    }
  }

  return {
    statusLabel: 'Sulphonamide Formed (Acidic N–H)',
    statusKind: 'positive',
    reacts: true,
    productName: sEntry.name,
    productFormula: sEntry.formula,
    byProducts: 'HCl',
    equation: `C₆H₅SO₂Cl + ${sub.formula} → ${sEntry.formula} + HCl`,
    labSignal: `Solid ${sEntry.name} forms. Add aqueous KOH to test alkali solubility.`,
    mechanismReason:
      'One N–H hydrogen is replaced by –SO₂C₆H₅, leaving one strongly acidic N–H proton attached to nitrogen.',
    vesselVisual: 'hinsberg-precipitate',
    isAromaticProduct: true,
  }
}
