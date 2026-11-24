import { describe, expect, it } from 'vitest'
import {
  PROTEIN_PRESETS,
  evaluateProteinLab,
  getSequenceChain,
} from './c12-u10-s4-proteins'

describe('c12-u10-s4 protein folding & denaturation model', () => {
  it('defines all 4 NCERT protein systems with accurate fibrous vs globular shapes', () => {
    expect(PROTEIN_PRESETS).toHaveLength(4)
    const shapes = Object.fromEntries(PROTEIN_PRESETS.map((p) => [p.id, p.shapeType]))
    expect(shapes['egg-albumin']).toBe('globular')
    expect(shapes['milk-casein']).toBe('globular')
    expect(shapes['haemoglobin']).toBe('globular')
    expect(shapes['keratin']).toBe('fibrous')
  })

  it('keeps native proteins at 310 K and pH 7.0 at 100% structural integrity and activity', () => {
    for (const preset of PROTEIN_PRESETS) {
      const state = evaluateProteinLab({
        presetId: preset.id,
        temperatureK: 310,
        ph: 7.0,
        mutated: false,
      })
      expect(state.primaryPct).toBe(100)
      expect(state.secondaryPct).toBe(100)
      expect(state.tertiaryPct).toBe(100)
      expect(state.biologicalActivityPct).toBe(100)
      expect(state.isDenatured).toBe(false)
      if (preset.id === 'haemoglobin') expect(state.quaternaryPct).toBe(100)
      else expect(state.quaternaryPct).toBeNull()
    }
  })

  it('denatures egg-white albumin on boiling (373 K) while keeping 1° primary sequence 100% intact', () => {
    const boiled = evaluateProteinLab({
      presetId: 'egg-albumin',
      temperatureK: 373,
      ph: 7.0,
      mutated: false,
    })
    expect(boiled.isDenatured).toBe(true)
    expect(boiled.secondaryPct).toBe(0)
    expect(boiled.tertiaryPct).toBe(0)
    expect(boiled.biologicalActivityPct).toBe(0)
    expect(boiled.primaryPct).toBe(100)
    expect(boiled.solubilityState).toContain('Coagulated')
    expect(boiled.stateSummary).toContain('boiled egg white')
  })

  it('curdles milk protein at pH <= 4.8 (lactic acid zone) while keeping 1° intact', () => {
    const curdled = evaluateProteinLab({
      presetId: 'milk-casein',
      temperatureK: 310,
      ph: 4.4,
      mutated: false,
    })
    expect(curdled.isDenatured).toBe(true)
    expect(curdled.secondaryPct).toBe(0)
    expect(curdled.tertiaryPct).toBe(0)
    expect(curdled.biologicalActivityPct).toBe(0)
    expect(curdled.primaryPct).toBe(100)
    expect(curdled.solubilityState).toContain('Curdled')
    expect(curdled.stateSummary).toContain('lactic acid')
  })

  it('dissociates haemoglobin 4° quaternary subunits before complete 2° unfolding', () => {
    const mildHeat = evaluateProteinLab({
      presetId: 'haemoglobin',
      temperatureK: 338,
      ph: 7.0,
      mutated: false,
    })
    expect(mildHeat.quaternaryPct).toBe(0)
    expect(mildHeat.biologicalActivityPct).toBe(0)
    expect(mildHeat.secondaryPct).toBeGreaterThan(0)
    expect(mildHeat.primaryPct).toBe(100)
  })

  it('keeps keratin water-insoluble in all states and resists mild heat via -S-S- cross-links', () => {
    const mild = evaluateProteinLab({
      presetId: 'keratin',
      temperatureK: 350,
      ph: 7.0,
      mutated: false,
    })
    expect(mild.solubilityState).toContain('Insoluble')
    expect(mild.secondaryPct).toBe(100)

    const extreme = evaluateProteinLab({
      presetId: 'keratin',
      temperatureK: 378,
      ph: 7.0,
      mutated: false,
    })
    expect(extreme.solubilityState).toContain('Insoluble')
    expect(extreme.secondaryPct).toBeLessThan(100)
    expect(extreme.activeForces.find((f) => f.name.includes('Disulphide'))?.status).toBe('Intact')
    expect(extreme.primaryPct).toBe(100)
  })

  it('flags primary sequence mutation (Glu -> Val) independently of temperature/pH denaturation', () => {
    const nativeChain = getSequenceChain(false)
    const mutatedChain = getSequenceChain(true)
    expect(nativeChain[3].threeLetter).toBe('Glu')
    expect(mutatedChain[3].threeLetter).toBe('Val')
    expect(mutatedChain[3].isMutatedSlot).toBe(true)

    const mutatedState = evaluateProteinLab({
      presetId: 'egg-albumin',
      temperatureK: 310,
      ph: 7.0,
      mutated: true,
    })
    expect(mutatedState.mutationBanner).toContain('Different protein formed')
    expect(mutatedState.primaryStatusLabel).toContain('Sequence altered')
    expect(mutatedState.secondaryPct).toBe(100)
    expect(mutatedState.biologicalActivityPct).toBe(0)
    expect(mutatedState.stateSummary).not.toContain('Native')
    expect(mutatedState.stateSummary).toContain('Primary sequence altered')

    const mutatedKeratin = evaluateProteinLab({
      presetId: 'keratin',
      temperatureK: 310,
      ph: 7.0,
      mutated: true,
    })
    expect(mutatedKeratin.biologicalActivityPct).toBe(0)
    expect(mutatedKeratin.stateSummary).not.toContain('Native')
    expect(mutatedKeratin.stateSummary).toContain('Primary sequence altered')
  })
})
