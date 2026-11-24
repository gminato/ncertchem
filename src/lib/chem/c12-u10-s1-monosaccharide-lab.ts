import {
  NCERT_10_1_2_FRUCTOSE,
  NCERT_10_1_2_GLUCOSE_ANOMERS,
  NCERT_10_1_2_GLUCOSE_OVERVIEW,
  NCERT_10_1_2_GLUCOSE_REACTIONS,
  NCERT_10_1_2_OPEN_CHAIN_ANOMALIES,
  NCERT_10_1_CARBOHYDRATE_OVERVIEW,
} from './ncert-c12-unit10-data'

export type LabMode = 'cyclic' | 'reagents'
export type SugarId = 'glucose' | 'fructose' | 'glyceraldehyde'
export type CyclicFormId = 'open' | 'alpha' | 'beta' | 'equilibrium'
export type CrystalTempId = '303' | '371'
export type ReagentSubstrateId = 'glucose' | 'pentaacetate'
export type ReagentTestId =
  | 'hi'
  | 'nh2oh'
  | 'hcn'
  | 'br2'
  | 'ac2o'
  | 'hno3'
  | 'schiff-nahso3'
  | 'tollens-fehling'

export interface SugarOption {
  readonly id: SugarId
  readonly label: string
  readonly shortLabel: string
}

export interface FormOption {
  readonly id: CyclicFormId
  readonly label: string
}

export interface CrystalTempOption {
  readonly id: CrystalTempId
  readonly label: string
}

export interface ReagentSubstrateOption {
  readonly id: ReagentSubstrateId
  readonly label: string
}

export interface ReagentOption {
  readonly id: ReagentTestId
  readonly label: string
  readonly shortFormula: string
  readonly evidenceTag: string
}

export const LAB_SUGAR_OPTIONS: readonly SugarOption[] = [
  { id: 'glucose', label: 'D-(+)-Glucose (Aldohexose)', shortLabel: 'D-(+)-Glucose' },
  { id: 'fructose', label: 'D-(−)-Fructose (Ketohexose)', shortLabel: 'D-(−)-Fructose' },
  { id: 'glyceraldehyde', label: 'D/L-Glyceraldehyde Reference', shortLabel: 'D/L-Glyceraldehyde' },
] as const

export const LAB_FORM_OPTIONS: readonly FormOption[] = [
  { id: 'open', label: 'Open-Chain Fischer' },
  { id: 'alpha', label: 'α-Anomer (Cyclic)' },
  { id: 'beta', label: 'β-Anomer (Cyclic)' },
  { id: 'equilibrium', label: 'Equilibrium & Crystallisation' },
] as const

export const LAB_TEMP_OPTIONS: readonly CrystalTempOption[] = [
  { id: '303', label: '303 K (conc. solution)' },
  { id: '371', label: '371 K (hot sat. aq.)' },
] as const

export const REAGENT_SUBSTRATE_OPTIONS: readonly ReagentSubstrateOption[] = [
  { id: 'glucose', label: 'D-(+)-Glucose' },
  { id: 'pentaacetate', label: 'Glucose Pentaacetate' },
] as const

export const REAGENT_TEST_OPTIONS: readonly ReagentOption[] = [
  { id: 'hi', label: 'HI, Δ (prolonged heating)', shortFormula: 'HI, Δ', evidenceTag: 'Point 2' },
  { id: 'nh2oh', label: 'NH₂OH (hydroxylamine)', shortFormula: 'NH₂OH', evidenceTag: 'Point 3a' },
  { id: 'hcn', label: 'HCN (hydrogen cyanide)', shortFormula: 'HCN', evidenceTag: 'Point 3b' },
  { id: 'br2', label: 'Br₂ water (mild oxidation)', shortFormula: 'Br₂ / H₂O', evidenceTag: 'Point 4' },
  { id: 'ac2o', label: '(CH₃CO)₂O (acetic anhydride)', shortFormula: '(CH₃CO)₂O', evidenceTag: 'Point 5' },
  { id: 'hno3', label: 'HNO₃ (nitric acid)', shortFormula: 'HNO₃', evidenceTag: 'Point 6' },
  { id: 'schiff-nahso3', label: "Schiff's test / NaHSO₃", shortFormula: "Schiff's / NaHSO₃", evidenceTag: 'Anomaly 1' },
  { id: 'tollens-fehling', label: "Tollens' / Fehling's reagent", shortFormula: "Tollens' / Fehling's", evidenceTag: 'Reducing Test' },
] as const

export interface CyclicEvaluation {
  readonly fullName: string
  readonly monosaccharideClass: string
  readonly ringAndParent: string
  readonly anomerOrientation: string
  readonly meltingAndCrystal: string
  readonly reducingStatus: string
  readonly deduction: string
  readonly statusKind: 'positive' | 'info'
  readonly crystallisedAnomer: 'alpha' | 'beta' | null
}

export interface ReagentEvaluation {
  readonly fullName: string
  readonly monosaccharideClass: string
  readonly ringAndParent: string
  readonly anomerOrientation: string
  readonly meltingAndCrystal: string
  readonly reducingStatus: string
  readonly deduction: string
  readonly reacts: boolean
  readonly statusKind: 'positive' | 'negative' | 'caution'
  readonly statusLabel: string
  readonly productName: string
  readonly productFormula: string
  readonly equation: string
  readonly evidenceTag: string
  readonly vesselMode: 'flame' | 'oxime' | 'cyanohydrin' | 'bromine' | 'ester' | 'nitric' | 'blocked' | 'reducing'
}

export function evaluateCyclicState({
  sugar,
  form,
  crystalTemp,
  referenceTarget = 'glucose',
}: {
  sugar: SugarId
  form: CyclicFormId
  crystalTemp: CrystalTempId
  referenceTarget?: 'glucose' | 'fructose'
}): CyclicEvaluation {
  const alphaGlc = NCERT_10_1_2_GLUCOSE_ANOMERS[0]
  const betaGlc = NCERT_10_1_2_GLUCOSE_ANOMERS[1]

  if (sugar === 'glyceraldehyde') {
    const targetName = referenceTarget === 'glucose' ? 'D-(+)-Glucose (dextrorotatory)' : 'D-(−)-Fructose (laevorotatory)'
    return {
      fullName: `D-(+)- & L-(−)-Glyceraldehyde vs ${targetName}`,
      monosaccharideClass: 'Aldotriose reference (C₃H₆O₃) compared to Hexose C-5',
      ringAndParent: 'Open-chain Fischer reference (most oxidised carbon at top)',
      anomerOrientation: 'Lowest chiral carbon (C-5): –OH on Right matches D-(+)-glyceraldehyde',
      meltingAndCrystal: 'Applies to configuration family, independent of melting point',
      reducingStatus: 'All monosaccharides (including glyceraldehyde, glucose, fructose) are reducing',
      deduction: NCERT_10_1_2_GLUCOSE_OVERVIEW.configurationNotation.independenceRule,
      statusKind: 'info',
      crystallisedAnomer: null,
    }
  }

  if (sugar === 'glucose') {
    const selectedAnomer = crystalTemp === '303' ? alphaGlc : betaGlc

    if (form === 'open') {
      return {
        fullName: 'D-(+)-Glucose (Open-chain Structure I)',
        monosaccharideClass: `${NCERT_10_1_2_GLUCOSE_OVERVIEW.monosaccharideClass} (C₆H₁₂O₆ · dextrorotatory)`,
        ringAndParent: 'Acyclic trace (<1% in aqueous equilibrium; 0 ring atoms)',
        anomerOrientation: 'Planar C-1 aldehyde (–CHO) before ring closure; C-5 –OH on right (D)',
        meltingAndCrystal: `Crystallises as α (${alphaGlc.meltingPointK} K at ${alphaGlc.crystallisationTempK} K) or β (${betaGlc.meltingPointK} K at ${betaGlc.crystallisationTempK} K)`,
        reducingStatus: 'Reducing sugar (positive Tollens\' and Fehling\'s tests)',
        deduction: NCERT_10_1_2_OPEN_CHAIN_ANOMALIES.cyclicMechanism,
        statusKind: 'info',
        crystallisedAnomer: null,
      }
    }

    if (form === 'alpha' || form === 'beta') {
      const rec = form === 'alpha' ? alphaGlc : betaGlc
      return {
        fullName: `${rec.haworthName} (${rec.name})`,
        monosaccharideClass: 'Aldohexose (6-membered cyclic hemiacetal)',
        ringAndParent: `${rec.ringSize}-membered ${rec.ringType} ring (analogous to Pyran: 5 C + 1 O)`,
        anomerOrientation: `Anomeric C-1: –OH ${rec.c1FischerOhSide} (Fischer) → ${rec.c1HaworthOhPosition.toUpperCase()} (Haworth)`,
        meltingAndCrystal: `m.p. ${rec.meltingPointK} K · ${rec.crystallisationCondition}`,
        reducingStatus: 'Reducing sugar (equilibrates via trace open chain in alkaline Tollens\'/Fehling\'s)',
        deduction: `C-5 –OH adds to C-1 –CHO to lock a strain-free pyranose ring; differs from ${form === 'alpha' ? 'β' : 'α'}-anomer only at C-1.`,
        statusKind: 'positive',
        crystallisedAnomer: form,
      }
    }

    return {
      fullName: `Aqueous Equilibrium: α-D-(+)-Glucose ⇌ Open ⇌ β-D-(+)-Glucose`,
      monosaccharideClass: 'Aldohexose cyclic hemiacetal equilibrium',
      ringAndParent: '6-membered Pyranose rings (Pyran: 5 C + 1 O) in equilibrium with trace open chain',
      anomerOrientation: 'α: C-1 –OH DOWN · β: C-1 –OH UP (interconverting through open-chain trace)',
      meltingAndCrystal: `At ${selectedAnomer.crystallisationTempK} K → ${selectedAnomer.name} crystallises (m.p. ${selectedAnomer.meltingPointK} K)`,
      reducingStatus: 'Reducing sugar (strong reagents pull equilibrium open; Schiff\'s & NaHSO₃ fail)',
      deduction: `Temperature controls which crystal lattice precipitates: ${alphaGlc.crystallisationTempK} K yields α (${alphaGlc.meltingPointK} K); ${betaGlc.crystallisationTempK} K yields β (${betaGlc.meltingPointK} K).`,
      statusKind: 'positive',
      crystallisedAnomer: crystalTemp === '303' ? 'alpha' : 'beta',
    }
  }

  // Fructose
  const alphaFru = NCERT_10_1_2_FRUCTOSE.anomers[0]
  const betaFru = NCERT_10_1_2_FRUCTOSE.anomers[1]

  if (form === 'open') {
    return {
      fullName: 'D-(−)-Fructose (Open-chain Ketohexose)',
      monosaccharideClass: `${NCERT_10_1_2_FRUCTOSE.monosaccharideClass} (C₆H₁₂O₆ · ${NCERT_10_1_2_FRUCTOSE.opticalActivity})`,
      ringAndParent: 'Acyclic form before C-5 –OH attack on C-2 ketone (>C=O)',
      anomerOrientation: 'Planar C-2 ketone flanked by C-1 –CH₂OH; C-5 –OH on right assigns D-series',
      meltingAndCrystal: 'Equilibrates into five-membered furanose hemiketal anomers in solution',
      reducingStatus: 'Reducing sugar (all ketoses and aldoses reduce Fehling\'s and Tollens\' reagents)',
      deduction: 'C-5 matches D-(+)-glyceraldehyde (D-series) while rotating light left (−), proving D/L and (+)/(−) are independent.',
      statusKind: 'info',
      crystallisedAnomer: null,
    }
  }

  if (form === 'alpha' || form === 'beta') {
    const rec = form === 'alpha' ? alphaFru : betaFru
    return {
      fullName: rec.name,
      monosaccharideClass: 'Ketohexose (5-membered cyclic hemiketal)',
      ringAndParent: '5-membered furanose ring (analogous to Furan: 4 C + 1 O; C-1 & C-6 exocyclic)',
      anomerOrientation: `Anomeric C-2: –OH ${rec.c2HaworthOhPosition.toUpperCase()} · C-1 –CH₂OH ${rec.c2HaworthCh2ohPosition.toUpperCase()} (Haworth)`,
      meltingAndCrystal: 'Obtained in equimolar mixture with glucose on sucrose hydrolysis',
      reducingStatus: 'Reducing sugar (every free monosaccharide reduces Tollens\' and Fehling\'s)',
      deduction: 'C-5 –OH attacks the C-2 ketone carbonyl to generate a five-membered furanose ring with 4 ring carbons (C-2 to C-5).',
      statusKind: 'positive',
      crystallisedAnomer: form,
    }
  }

  return {
    fullName: 'Aqueous Equilibrium: α-D-(−)-Fructofuranose ⇌ Open ⇌ β-D-(−)-Fructofuranose',
    monosaccharideClass: 'Ketohexose cyclic hemiketal equilibrium',
    ringAndParent: '5-membered Furanose rings (Furan: 4 C + 1 O)',
    anomerOrientation: 'α: C-2 –OH DOWN (C-1 –CH₂OH UP) · β: C-2 –OH UP (C-1 –CH₂OH DOWN)',
    meltingAndCrystal: 'Both furanose anomers share identical C-3, C-4, C-5 configuration',
    reducingStatus: 'Reducing sugar (positive Tollens\' and Fehling\'s tests)',
    deduction: 'Fructose forms a 5-membered ring (C-5 to C-2) containing 4 ring carbons and 1 ring oxygen.',
    statusKind: 'positive',
    crystallisedAnomer: null,
  }
}

export function evaluateReagentTest(
  substrate: ReagentSubstrateId,
  reagent: ReagentTestId
): ReagentEvaluation {
  const [hi, oxime, hcn, br2, ac2o, hno3] = NCERT_10_1_2_GLUCOSE_REACTIONS

  if (substrate === 'glucose') {
    switch (reagent) {
      case 'hi':
        return {
          fullName: `D-(+)-Glucose + ${hi.reagentUnicode}`,
          monosaccharideClass: 'Aldohexose (C₆H₁₂O₆)',
          ringAndParent: 'Complete deoxygenation to open 6-carbon alkane',
          anomerOrientation: 'All C-1 to C-6 stereocentres reduced',
          meltingAndCrystal: 'Prolonged heating (Δ) required',
          reducingStatus: 'Reducing monosaccharide',
          deduction: hi.structuralInference,
          reacts: true,
          statusKind: 'positive',
          statusLabel: 'Positive: Unbranched Chain Proven',
          productName: hi.productName,
          productFormula: hi.productFormulaUnicode,
          equation: 'Glucose + HI (Δ) → CH₃–(CH₂)₄–CH₃ (n-Hexane)',
          evidenceTag: hi.ncertEvidenceStep,
          vesselMode: 'flame',
        }
      case 'nh2oh':
        return {
          fullName: `D-(+)-Glucose + ${oxime.reagentUnicode}`,
          monosaccharideClass: 'Aldohexose (pulling open trace equilibrium)',
          ringAndParent: 'Equilibrium trace opens to react at C-1',
          anomerOrientation: 'C-1 –CHO converts to C=N–OH',
          meltingAndCrystal: 'Standard room-temperature condensation',
          reducingStatus: 'Reducing monosaccharide',
          deduction: oxime.structuralInference,
          reacts: true,
          statusKind: 'positive',
          statusLabel: 'Positive: Oxime Formed',
          productName: oxime.productName,
          productFormula: oxime.productFormulaUnicode,
          equation: 'Glucose + NH₂OH → CH(=N–OH)–(CHOH)₄–CH₂OH',
          evidenceTag: oxime.ncertEvidenceStep,
          vesselMode: 'oxime',
        }
      case 'hcn':
        return {
          fullName: `D-(+)-Glucose + ${hcn.reagentUnicode}`,
          monosaccharideClass: 'Aldohexose (carbonyl addition)',
          ringAndParent: 'Equilibrium trace opens to react at C-1',
          anomerOrientation: 'Nucleophilic CN⁻ adds across C-1 >C=O',
          meltingAndCrystal: 'Forms cyanohydrin adduct',
          reducingStatus: 'Reducing monosaccharide',
          deduction: hcn.structuralInference,
          reacts: true,
          statusKind: 'positive',
          statusLabel: 'Positive: Cyanohydrin Formed',
          productName: hcn.productName,
          productFormula: hcn.productFormulaUnicode,
          equation: 'Glucose + HCN → CH(OH)(CN)–(CHOH)₄–CH₂OH',
          evidenceTag: hcn.ncertEvidenceStep,
          vesselMode: 'cyanohydrin',
        }
      case 'br2':
        return {
          fullName: `D-(+)-Glucose + ${br2.reagentUnicode}`,
          monosaccharideClass: 'Aldohexose (selective aldehyde oxidation)',
          ringAndParent: 'Open-chain C-1 oxidises cleanly without chain cleavage',
          anomerOrientation: 'C-2 to C-5 Fischer pattern preserved in Structure II',
          meltingAndCrystal: 'Mild aqueous oxidation',
          reducingStatus: 'Reducing monosaccharide',
          deduction: br2.structuralInference,
          reacts: true,
          statusKind: 'positive',
          statusLabel: 'Positive: Aldehyde Proven (Gluconic Acid)',
          productName: br2.productName,
          productFormula: br2.productFormulaUnicode,
          equation: 'Glucose + Br₂ water → COOH–(CHOH)₄–CH₂OH (Gluconic)',
          evidenceTag: br2.ncertEvidenceStep,
          vesselMode: 'bromine',
        }
      case 'ac2o':
        return {
          fullName: `D-(+)-Glucose + ${ac2o.reagentUnicode}`,
          monosaccharideClass: 'Aldohexose (five esterifiable –OH groups)',
          ringAndParent: 'Caps 5 –OH as –OCOCH₃ (cyclic pyranose ester in isolated product)',
          anomerOrientation: 'Point 5 maps 5 –OH on C-2 to C-6; in the cyclic product, C-1 –OH is esterified',
          meltingAndCrystal: 'Stable pentaacetate solid',
          reducingStatus: 'Isolated cyclic pentaacetate locks ring shut',
          deduction: ac2o.structuralInference,
          reacts: true,
          statusKind: 'positive',
          statusLabel: 'Positive: 5 –OH Proven (Pentaacetate)',
          productName: ac2o.productName,
          productFormula: ac2o.productFormulaUnicode,
          equation: 'Glucose + 5 (CH₃CO)₂O → Glucose pentaacetate + 5 CH₃COOH',
          evidenceTag: ac2o.ncertEvidenceStep,
          vesselMode: 'ester',
        }
      case 'hno3':
        return {
          fullName: `D-(+)-Glucose + ${hno3.reagentUnicode}`,
          monosaccharideClass: 'Aldohexose (strong dicarboxylic oxidation)',
          ringAndParent: 'Both C-1 –CHO and C-6 –CH₂OH oxidise to –COOH',
          anomerOrientation: 'C-2 to C-5 Fischer pattern preserved in Structure III',
          meltingAndCrystal: 'Gluconic acid (II) also yields Saccharic acid (III)',
          reducingStatus: 'Reducing monosaccharide',
          deduction: hno3.structuralInference,
          reacts: true,
          statusKind: 'positive',
          statusLabel: 'Positive: Primary –CH₂OH Proven',
          productName: hno3.productName,
          productFormula: hno3.productFormulaUnicode,
          equation: 'Glucose (I) / Gluconic (II) + HNO₃ → COOH–(CHOH)₄–COOH',
          evidenceTag: hno3.ncertEvidenceStep,
          vesselMode: 'nitric',
        }
      case 'schiff-nahso3':
        return {
          fullName: "D-(+)-Glucose + Schiff's reagent / NaHSO₃",
          monosaccharideClass: 'Aldohexose (cyclic hemiacetal dominance)',
          ringAndParent: '6-membered Pyranose ring masks free –CHO',
          anomerOrientation: 'Trace open chain (<1%) too low for gentle aldehyde tests',
          meltingAndCrystal: 'No crystalline bisulphite adduct forms',
          reducingStatus: 'Still reduces Tollens\' and Fehling\'s (stronger alkaline equilibrium shift)',
          deduction: NCERT_10_1_2_OPEN_CHAIN_ANOMALIES.unexplainedFacts[0],
          reacts: false,
          statusKind: 'caution',
          statusLabel: "Negative: Cyclic Ring Masks –CHO",
          productName: 'No Schiff colour / No NaHSO₃ adduct',
          productFormula: 'Cyclic hemiacetal remains intact',
          equation: "Cyclic Glucose + Schiff's / NaHSO₃ → No adduct",
          evidenceTag: 'Anomaly 1',
          vesselMode: 'blocked',
        }
      case 'tollens-fehling':
        return {
          fullName: "D-(+)-Glucose + Tollens' / Fehling's reagent",
          monosaccharideClass: 'Aldohexose (Reducing sugar)',
          ringAndParent: 'Alkaline reagent pulls hemiacetal equilibrium open at C-1',
          anomerOrientation: 'Free anomeric C-1 hemiacetal –OH enables mutarotation & oxidation',
          meltingAndCrystal: 'Silver mirror (Ag) or brick-red Cu₂O precipitate forms',
          reducingStatus: NCERT_10_1_CARBOHYDRATE_OVERVIEW.reducingSugarRule,
          deduction: 'A free hemiacetal –OH at C-1 equilibrates with open –CHO in alkaline solution, reducing Ag⁺ and Cu²⁺.',
          reacts: true,
          statusKind: 'positive',
          statusLabel: 'Positive: Reducing Sugar (Ag / Cu₂O)',
          productName: 'Gluconate + Ag mirror / Cu₂O↓',
          productFormula: 'Cu₂O (brick-red ppt) / Ag (silver mirror)',
          equation: "Glucose + Tollens' / Fehling's → Gluconate + Ag↓ / Cu₂O↓",
          evidenceTag: 'Sec. 10.1.1',
          vesselMode: 'reducing',
        }
    }
  }

  // Glucose Pentaacetate substrate
  switch (reagent) {
    case 'nh2oh':
      return {
        fullName: 'Glucose Pentaacetate + NH₂OH',
        monosaccharideClass: 'Locked cyclic pyranose pentaester',
        ringAndParent: '6-membered Pyranose ring with all 5 –OH capped as –OCOCH₃',
        anomerOrientation: 'C-1 hemiacetal –OH is esterified (–OCOCH₃); ring cannot open',
        meltingAndCrystal: 'Key NCERT proof against permanently free –CHO',
        reducingStatus: 'No free anomeric hemiacetal –OH',
        deduction: NCERT_10_1_2_OPEN_CHAIN_ANOMALIES.unexplainedFacts[1],
        reacts: false,
        statusKind: 'negative',
        statusLabel: 'Negative: No Reaction (No Free –CHO)',
        productName: 'No Oxime Formed',
        productFormula: 'Cyclic pentaacetate remains intact',
        equation: 'Glucose pentaacetate + NH₂OH → No reaction',
        evidenceTag: 'Anomaly 2',
        vesselMode: 'blocked',
      }
    case 'schiff-nahso3':
      return {
        fullName: "Glucose Pentaacetate + Schiff's / NaHSO₃",
        monosaccharideClass: 'Locked cyclic pyranose pentaester',
        ringAndParent: '6-membered Pyranose ring completely capped at C-1',
        anomerOrientation: 'No free C-1 hemiacetal –OH to open the ring',
        meltingAndCrystal: 'Negative aldehyde tests',
        reducingStatus: 'Non-reducing (C-1 locked as acetate)',
        deduction: 'Without a free –OH at C-1, glucose pentaacetate cannot open to any free aldehyde.',
        reacts: false,
        statusKind: 'negative',
        statusLabel: 'Negative: Ring Locked',
        productName: 'No Schiff colour / No adduct',
        productFormula: 'Cyclic pentaacetate intact',
        equation: "Glucose pentaacetate + Schiff's / NaHSO₃ → No reaction",
        evidenceTag: 'Anomaly 1 & 2',
        vesselMode: 'blocked',
      }
    case 'ac2o':
      return {
        fullName: 'Glucose Pentaacetate + (CH₃CO)₂O',
        monosaccharideClass: 'Fully acetylated glucose derivative',
        ringAndParent: 'All 5 hydroxyl positions (C-1, C-2, C-3, C-4, C-6) already acetylated',
        anomerOrientation: '5 × –OCOCH₃ ester groups saturated',
        meltingAndCrystal: 'No further acetylation sites remain',
        reducingStatus: 'Locked cyclic ester',
        deduction: 'All five –OH groups have already been esterified; no free –OH groups remain.',
        reacts: false,
        statusKind: 'caution',
        statusLabel: 'Already Fully Acetylated (5 –OAc)',
        productName: 'No further esterification',
        productFormula: '5 × –OCOCH₃ already present',
        equation: 'Glucose pentaacetate + (CH₃CO)₂O → No additional acetylation',
        evidenceTag: 'Point 5 check',
        vesselMode: 'ester',
      }
    case 'hi':
      return {
        fullName: 'Glucose Pentaacetate + HI, Δ',
        monosaccharideClass: 'Cyclic pentaester under harsh acid & heat',
        ringAndParent: 'Prolonged hot HI hydrolyses all 5 –OCOCH₃ esters and opens the ring',
        anomerOrientation: 'C-1 ester lock does not survive hot concentrated aqueous HI',
        meltingAndCrystal: 'Cleaves 5 CH₃COOH before reducing C1–C6 skeleton',
        reducingStatus: 'Only mild probes (NH₂OH, Schiff\'s) test C-1 locking without ester cleavage',
        deduction: 'Prolonged hot HI hydrolyses ester protecting groups and reduces the released glucose to n-hexane; NCERT uses mild NH₂OH (Anomaly 2) so the esters remain intact.',
        reacts: true,
        statusKind: 'caution',
        statusLabel: 'Harsh Acid: Ester Hydrolysis + Reduction',
        productName: 'n-Hexane (after ester hydrolysis)',
        productFormula: 'CH₃–(CH₂)₄–CH₃ + 5 CH₃COOH (hydrolysed)',
        equation: 'Pentaacetate + HI (Δ) → Ester hydrolysis + n-hexane',
        evidenceTag: 'Harsh Hydrolysis',
        vesselMode: 'flame',
      }
    case 'hno3':
      return {
        fullName: 'Glucose Pentaacetate + HNO₃',
        monosaccharideClass: 'Cyclic pentaester under strong acid & oxidant',
        ringAndParent: 'Strong aqueous HNO₃ hydrolyses –OCOCH₃ esters and opens the ring',
        anomerOrientation: 'C-1 ester lock is cleaved under vigorous acidic oxidation',
        meltingAndCrystal: 'Hydrolyses ester caps before oxidising C-1 and C-6',
        reducingStatus: 'Only mild probes (NH₂OH, Schiff\'s) test C-1 locking without ester cleavage',
        deduction: 'Strong HNO₃ hydrolyses ester groups and oxidises the carbohydrate chain; NCERT uses mild NH₂OH (Anomaly 2) to probe C-1 ring locking cleanly.',
        reacts: true,
        statusKind: 'caution',
        statusLabel: 'Harsh Acid: Ester Hydrolysis + Oxidation',
        productName: 'Saccharic acid (after ester hydrolysis)',
        productFormula: 'COOH–(CHOH)₄–COOH (after ester cleavage)',
        equation: 'Pentaacetate + HNO₃ → Ester hydrolysis + oxidation',
        evidenceTag: 'Harsh Oxidation',
        vesselMode: 'nitric',
      }
    default: {
      const shortFormula = REAGENT_TEST_OPTIONS.find((r) => r.id === reagent)?.shortFormula ?? reagent
      return {
        fullName: `Glucose Pentaacetate + ${shortFormula}`,
        monosaccharideClass: 'Locked cyclic pyranose pentaester (mild C-1 probe)',
        ringAndParent: 'C-1 hemiacetal –OH is blocked as –OCOCH₃ ester',
        anomerOrientation: 'Ring cannot open spontaneously into open-chain –CHO',
        meltingAndCrystal: 'Requires prior ester hydrolysis to regenerate free glucose',
        reducingStatus: 'C-1 aldehyde group masked under mild C-1 carbonyl probe',
        deduction: 'Capping the anomeric C-1 –OH prevents spontaneous ring opening under mild carbonyl probes (contrast with free D-(+)-glucose).',
        reacts: false,
        statusKind: 'caution',
        statusLabel: 'Mild Probe Blocked: C-1 Locked as Acetate',
        productName: 'Direct C-1 carbonyl reaction blocked',
        productFormula: 'Cyclic pentaacetate intact under mild probe (needs deacetylation first)',
        equation: `Glucose pentaacetate + ${shortFormula} → C-1 masked`,
        evidenceTag: 'Mild C-1 Probe',
        vesselMode: 'blocked',
      }
    }
  }
}
