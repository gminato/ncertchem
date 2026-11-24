import { describe, expect, it } from 'vitest'
import {
  evaluateWorkbench,
  WORKBENCH_REAGENTS,
  WORKBENCH_SUBSTRATES,
  type WorkbenchConditions,
} from './c12-u9-s5-workbench'

const DEFAULT_CONDITIONS: WorkbenchConditions = {
  pyridineScavenger: true,
  nitrousTemp: 'cold',
  addAlkali: false,
}

describe('c12-u9-s5-workbench', () => {
  it('exposes 5 NCERT substrates and 6 reagent systems', () => {
    expect(WORKBENCH_SUBSTRATES).toHaveLength(5)
    expect(WORKBENCH_REAGENTS).toHaveLength(6)
  })

  it('rejects acylation and benzoylation for tertiary amines (0 N-H)', () => {
    const acyl = evaluateWorkbench('triethylamine', 'acylation', DEFAULT_CONDITIONS)
    const benz = evaluateWorkbench('triethylamine', 'benzoylation', DEFAULT_CONDITIONS)
    expect(acyl.reacts).toBe(false)
    expect(benz.reacts).toBe(false)
  })

  it('shows HCl trapping when pyridine scavenger is turned off for ethanamine + CH3COCl', () => {
    const withPy = evaluateWorkbench('ethanamine', 'acylation', { ...DEFAULT_CONDITIONS, pyridineScavenger: true })
    const noPy = evaluateWorkbench('ethanamine', 'acylation', { ...DEFAULT_CONDITIONS, pyridineScavenger: false })
    expect(withPy.statusKind).toBe('positive')
    expect(withPy.productFormula).toBe('C₂H₅NHCOCH₃')
    expect(noPy.statusKind).toBe('partial')
    expect(noPy.vesselVisual).toBe('amide-trapped')
  })

  it('gives positive carbylamine test only for 1° amines', () => {
    expect(evaluateWorkbench('ethanamine', 'carbylamine', DEFAULT_CONDITIONS).reacts).toBe(true)
    expect(evaluateWorkbench('aniline', 'carbylamine', DEFAULT_CONDITIONS).reacts).toBe(true)
    expect(evaluateWorkbench('methanamine', 'carbylamine', DEFAULT_CONDITIONS).reacts).toBe(true)
    expect(evaluateWorkbench('diethylamine', 'carbylamine', DEFAULT_CONDITIONS).reacts).toBe(false)
    expect(evaluateWorkbench('triethylamine', 'carbylamine', DEFAULT_CONDITIONS).reacts).toBe(false)
  })

  it('differentiates aliphatic vs aromatic 1° amines with nitrous acid and temperature', () => {
    const ethCold = evaluateWorkbench('ethanamine', 'nitrous', { ...DEFAULT_CONDITIONS, nitrousTemp: 'cold' })
    const aniCold = evaluateWorkbench('aniline', 'nitrous', { ...DEFAULT_CONDITIONS, nitrousTemp: 'cold' })
    const aniWarm = evaluateWorkbench('aniline', 'nitrous', { ...DEFAULT_CONDITIONS, nitrousTemp: 'warm' })

    expect(ethCold.vesselVisual).toBe('n2-bubbles')
    expect(ethCold.productFormula).toContain('N₂')

    expect(aniCold.vesselVisual).toBe('ice-bath-diazonium')
    expect(aniCold.productFormula).toBe('C₆H₅N₂⁺Cl⁻')

    expect(aniWarm.vesselVisual).toBe('n2-bubbles')
    expect(aniWarm.statusKind).toBe('caution')
  })

  it('separates 1°, 2° and 3° amines in the Hinsberg test upon alkali addition', () => {
    const p1Before = evaluateWorkbench('ethanamine', 'hinsberg', { ...DEFAULT_CONDITIONS, addAlkali: false })
    const p1After = evaluateWorkbench('ethanamine', 'hinsberg', { ...DEFAULT_CONDITIONS, addAlkali: true })
    const p2After = evaluateWorkbench('diethylamine', 'hinsberg', { ...DEFAULT_CONDITIONS, addAlkali: true })
    const p3After = evaluateWorkbench('triethylamine', 'hinsberg', { ...DEFAULT_CONDITIONS, addAlkali: true })

    expect(p1Before.vesselVisual).toBe('hinsberg-precipitate')
    expect(p1After.vesselVisual).toBe('hinsberg-dissolved')
    expect(p1After.statusLabel).toContain('Soluble')

    expect(p2After.vesselVisual).toBe('hinsberg-precipitate')
    expect(p2After.statusLabel).toContain('Insoluble')

    expect(p3After.reacts).toBe(false)
    expect(p3After.vesselVisual).toBe('no-reaction')
  })

  it('gives stoichiometrically consistent quaternary salts on alkylation and HCl trapping on benzoylation', () => {
    expect(evaluateWorkbench('ethanamine', 'alkylation', DEFAULT_CONDITIONS).productFormula).toBe('C₂H₅NR₃⁺X⁻')
    expect(evaluateWorkbench('diethylamine', 'alkylation', DEFAULT_CONDITIONS).productFormula).toBe('(C₂H₅)₂NR₂⁺X⁻')
    expect(evaluateWorkbench('triethylamine', 'alkylation', DEFAULT_CONDITIONS).productFormula).toBe('(C₂H₅)₃NR⁺X⁻')

    const benzNoPy = evaluateWorkbench('methanamine', 'benzoylation', { ...DEFAULT_CONDITIONS, pyridineScavenger: false })
    expect(benzNoPy.statusKind).toBe('partial')
    expect(benzNoPy.equation).toContain('Amine·HCl')
  })
})
