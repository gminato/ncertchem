import { BohrEmission } from './BohrEmission'
import { VseprRepulsion } from './unit4/vsepr/VseprRepulsion'
import { VseprLonePairs } from './unit4/vsepr/VseprLonePairs'
import { MassWeight } from './unit1/MassWeight'
import { ThermometerTrio } from './unit1/ThermometerTrio'
import { PrecisionAccuracy } from './unit1/PrecisionAccuracy'
import { UnitFactors } from './unit1/UnitFactors'
import { ConcentrationVessels } from './unit1/ConcentrationVessels'
import { ReactionReading } from './unit1/ReactionReading'
import { EverydayChemistry } from './unit1/EverydayChemistry'
import { MatterClassification } from './unit1/MatterClassification'
import { EmpiricalPipeline } from './unit1/EmpiricalPipeline'
import { MoleScale } from './unit1/MoleScale'
import { MassBalance } from './unit1/MassBalance'
import { GasLaws } from './unit1/GasLaws'
import { DaltonPostulates } from './unit1/DaltonPostulates'
import { IsotopeSeesaw } from './unit1/IsotopeSeesaw'
import { MolecularMass } from './unit1/MolecularMass'
import { AufbauDiagonal } from './unit2/filling/AufbauDiagonal'
import { BuildUpAtoms } from './unit2/filling/BuildUpAtoms'
import { ExchangeEnergy } from './unit2/filling/ExchangeEnergy'
import { WaveNature } from './unit2/light/WaveNature'
import { BlackBody } from './unit2/light/BlackBody'
import { LineSpectra } from './unit2/light/LineSpectra'
import { CathodeRayTube } from './unit2/subatomic/CathodeRayTube'
import { OilDropApparatus } from './unit2/subatomic/OilDropApparatus'
import { ParticleTable } from './unit2/subatomic/ParticleTable'
import { RutherfordScattering } from './unit2/atomic/RutherfordScattering'
import { IsotopeNuclei } from './unit2/atomic/IsotopeNuclei'
import { OrbitCollapse } from './unit2/atomic/OrbitCollapse'
import { OrbitalQuantumNumbers } from './unit2/orbitals/OrbitalQuantumNumbers'
import { DeBroglieScale } from './unit2/bohr/DeBroglieScale'
import { DeBroglieOrbit } from './unit2/bohr/DeBroglieOrbit'
import { HeisenbergMicroscope } from './unit2/bohr/HeisenbergMicroscope'
import { DefinitionRadii } from './unit3/radii/DefinitionRadii'
import { PeriodTwoRadii, GroupOneRadii } from './unit3/radii/PeriodRadii'
import { PeriodicRadiiMap } from './unit3/radii/PeriodicRadiiMap'
import { IonicRadii } from './unit3/radii/IonicRadii'
import { MoseleyPlot } from './unit3/modern/MoseleyPlot'
import { PeriodicLongForm } from './unit3/modern/PeriodicLongForm'
import { PeriodicBlocks, PeriodicCategories } from './unit3/modern/PeriodicBlocks'
import { IonizationTrends } from './unit3/energetics/IonizationTrends'
import { EnergeticsTable } from './unit3/energetics/EnergeticsTable'
import { DobereinerTriads } from './unit3/history/DobereinerTriads'
import { NewlandsOctaves } from './unit3/history/NewlandsOctaves'
import { MeyerVolume } from './unit3/history/MeyerVolume'
import { MendeleevGaps } from './unit3/history/MendeleevGaps'
import { ChemicalProperties } from './unit3/chemical/ChemicalProperties'
import { KosselTransfer } from './unit4/lewis/KosselTransfer'
import { OctetExceptions } from './unit4/lewis/OctetExceptions'
import { BornHaberStaircase } from './unit4/lewis/BornHaberStaircase'
import { BondLengthRadii } from './unit4/parameters/BondLengthRadii'
import { BondOrderScale } from './unit4/parameters/BondOrderScale'
import { OzoneResonance } from './unit4/parameters/OzoneResonance'
import { MOWaveCombination } from './unit4/mo/MOWaveCombination'
import { MOEnergyOrders } from './unit4/mo/MOEnergyOrders'
import { MOO2Filling } from './unit4/mo/MOO2Filling'
import { HBondContacts } from './unit4/hbond/HBondContacts'
import { HBondBoiling } from './unit4/hbond/HBondBoiling'
import { H2PotentialCurve } from './unit4/vbt/H2PotentialCurve'
import { OverlapSteps } from './unit4/vbt/OverlapSteps'
import { EthynePi } from './unit4/vbt/EthynePi'
import { HybridGeometry } from './unit4/vbt/HybridGeometry'
import { PistonWork } from './unit5/work/PistonWork'
import { PathsOnPV } from './unit5/work/PathsOnPV'
import { EnthalpyBars } from './unit5/work/EnthalpyBars'
import { NaClBornHaber } from './unit5/NaClBornHaber'
import { NaClDissolution } from './unit5/NaClDissolution'
import { EntropyPhases } from './unit5/gibbs/EntropyPhases'
import { SignCases } from './unit5/gibbs/SignCases'
import { KLadder } from './unit5/gibbs/KLadder'
import { SystemTypes } from './unit5/terms/SystemTypes'
import { JouleAdiabatic } from './unit5/terms/JouleAdiabatic'
import { StateFunction } from './unit5/terms/StateFunction'
import { ThermoBomb } from './unit5/enthalpy/ThermoBomb'
import { HessRoutes } from './unit5/enthalpy/HessRoutes'
import { RedoxOnRules } from './unit7/onrules/RedoxOnRules'
import { RedoxTitration } from './unit7/titration/RedoxTitration'
import { RedoxDaniell } from './unit7/daniell/RedoxDaniell'
import { RedoxTypes } from './unit7/types/RedoxTypes'
import { RedoxClassical } from './unit7/classical/RedoxClassical'
import { RedoxElectronTransfer } from './unit7/transfer/RedoxElectronTransfer'
import { RedoxBalanceON } from './unit7/balance/RedoxBalanceON'
import { RedoxBalanceHalf } from './unit7/balance/RedoxBalanceHalf'
import { KpKc } from './unit6/kpkc/KpKc'
import { Heterogeneous } from './unit6/heterogeneous/Heterogeneous'
import { QAndK } from './unit6/qk/QAndK'
import { IceMethod } from './unit6/qk/IceMethod'
import { GibbsCurve } from './unit6/qk/GibbsCurve'
import { AcidBaseConcepts } from './unit6/acidbase/AcidBaseConcepts'
import { IonicElectrolytes } from './unit6/acidbase/IonicElectrolytes'
import { PhysicalEquilibria } from './unit6/physical/PhysicalEquilibria'
import { DynamicEquilibrium } from './unit6/dynamic/DynamicEquilibrium'
import { MassAction } from './unit6/massaction/MassAction'
import { BufferAction } from './unit6/buffer/BufferAction'
import { LeChatelierStress } from './unit6/lechatelier/LeChatelierStress'
import { SolubilityProduct } from './unit6/solubility/SolubilityProduct'
import { PhLadder } from './unit6/ph/PhLadder'
import { WeakAcid } from './unit6/weakacid/WeakAcid'
import { CarbonShapes } from './unit8/shapes/CarbonShapes'
import { VitalForce } from './unit8/intro/VitalForce'
import { Chromatography } from './unit8/chromatography/Chromatography'
import { IsomerFamily } from './unit8/isomers/IsomerFamily'
import { ClassificationTree } from './unit8/classification/ClassificationTree'
import { PurificationMethods } from './unit8/purification/PurificationMethods'
import { LassaigneBench } from './unit8/lassaigne/LassaigneBench'
import { FunctionalNaming } from './unit8/fgnaming/FunctionalNaming'
import { CombustionAnalysis } from './unit8/quantitative/CombustionAnalysis'
import { ElectronEffects } from './unit8/effects/ElectronEffects'
import { AlkaneNaming } from './unit8/naming/AlkaneNaming'
import { RepresentationsMorph } from './unit8/representations/RepresentationsMorph'
import { BondFission } from './unit8/fission/BondFission'
import { Markovnikov } from './unit9/addition/Markovnikov'
import { AlkyneReactions } from './unit9/alkyne-reactions/AlkyneReactions'
import { RadicalChain } from './unit9/halogenation/RadicalChain'
import { AlkeneCleavage } from './unit9/ozonolysis/AlkeneCleavage'
import { AlkaneRoutes } from './unit9/preparation/AlkaneRoutes'
import { ElimMechanism } from './unit9/elimination/ElimMechanism'
import { AlkeneStructure } from './unit9/alkene-structure/AlkeneStructure'
import { HydrocarbonFamily } from './unit9/family/HydrocarbonFamily'
import { AlkaneIsomers } from './unit9/family/AlkaneIsomers'
import { EthaneRotation } from './unit9/conformations/EthaneRotation'
import { TripleBond } from './unit9/alkyne-structure/TripleBond'
import { DirectingGroups } from './unit9/directing/DirectingGroups'
import { Carcinogens } from './unit9/carcinogens/Carcinogens'
import { BenzeneStructure } from './unit9/benzene/BenzeneStructure'
import { HuckelCount } from './unit9/benzene/HuckelCount'
import { EasScrolly } from './unit9/eas/EasScrolly'
import { HenryLawPiston } from './c12-unit1/solubility/HenryLawPiston'
import { RaoultSurface } from './c12-unit1/raoult/RaoultSurface'
import { SolutionsNineTypes } from './c12-unit1/types/SolutionsNineTypes'
import { OsmosisMembrane } from './c12-unit1/osmosis/OsmosisMembrane'
import { CellRunsDown } from './c12-unit2/rundown/CellRunsDown'
import { FuelRust } from './c12-unit2/fuelrust/FuelRust'
import { VantHoffParticles } from './c12-unit1/vanthoff/VantHoffParticles'
import { ConcentrationScales } from './c12-unit1/concentration/ConcentrationScales'
import { RaoultDeviations } from './c12-unit1/deviations/RaoultDeviations'
import { ColligativePhaseShift } from './c12-unit1/colligative/ColligativePhaseShift'
import { DBlockApplications } from './c12-unit4/applications/DBlockApplications'
import { DaniellOpposingVoltage } from './c12-unit2/daniell/DaniellOpposingVoltage'
import { SheMeasurement } from './c12-unit2/she/SheMeasurement'
import { NernstConcentration } from './c12-unit2/nernst/NernstConcentration'
import { CollisionOrientation } from './c12-unit3/collision/CollisionOrientation'
import { ActinoidComparison } from './c12-unit4/actinoids/ActinoidComparison'
import { HaloprepRoutes } from './c12-unit6/haloprep/HaloprepRoutes'
import { ConductivityMeasurement } from './c12-unit2/conductance/ConductivityMeasurement'
import { DilutionConductivity } from './c12-unit2/dilution/DilutionConductivity'
import { ElectrolysisProducts } from './c12-unit2/products/ElectrolysisProducts'
import { FaradayElectrolysis } from './c12-unit2/faraday/FaradayElectrolysis'
import { BatteryCutaways } from './c12-unit2/batteries/BatteryCutaways'
import { RateTangent } from './c12-unit3/rate/RateTangent'
import { RateLawInitialRates } from './c12-unit3/ratelaw/RateLawInitialRates'
import { OrderCurves } from './c12-unit3/order/OrderCurves'
import { MechanismSteps } from './c12-unit3/molecularity/MechanismSteps'
import { ZeroOrderSurface } from './c12-unit3/zeroorder/ZeroOrderSurface'
import { FirstOrderPlots } from './c12-unit3/firstorder/FirstOrderPlots'
import { CarbonHalogenBond } from './c12-unit6/cxbond/CarbonHalogenBond'
import { DblockConfigurations } from './c12-unit4/config/DblockConfigurations'
import { PhysicalTrends } from './c12-unit4/physical/PhysicalTrends'
import { HalfLifeLadder } from './c12-unit3/halflife/HalfLifeLadder'
import { PolyhaloGallery } from './c12-unit6/polyhalo/PolyhaloGallery'
import { CatalystPathway } from './c12-unit3/catalyst/CatalystPathway'
import { ArrheniusEnergy } from './c12-unit3/arrhenius/ArrheniusEnergy'
import { Sn2Sn1Scrolly } from './c12-unit6/mechanisms/Sn2Sn1Scrolly'
import { IonisationSteps } from './c12-unit4/ionisation/IonisationSteps'
import { OxidationStateGrid } from './c12-unit4/oxstates/OxidationStateGrid'
import { ElectrodePotentialCycle } from './c12-unit4/electrode/ElectrodePotentialCycle'
import { SpinOnlyMoment } from './c12-unit4/magnetic/SpinOnlyMoment'
import { DdColourScrolly } from './c12-unit4/colour/DdColourScrolly'
import { OxoanionChemistry } from './c12-unit4/oxoanions/OxoanionChemistry'
import { LanthanoidContraction } from './c12-unit4/lanthanoids/LanthanoidContraction'
import { WernerCobaltAmmine } from './c12-unit5/werner/WernerCobaltAmmine'
import { LigandDenticityGallery } from './c12-unit5/denticity/LigandDenticityGallery'
import { CoordinationPolyhedraGallery } from './c12-unit5/polyhedra/CoordinationPolyhedraGallery'
import { NamingAssembler } from './c12-unit5/nomenclature/NamingAssembler'
import { IsomerFamilyTree } from './c12-unit5/isomerism/IsomerFamilyTree'
import { GeometricalIsomerBuilder } from './c12-unit5/isomerism/GeometricalIsomerBuilder'
import { ChiralityMirror } from './c12-unit5/isomerism/ChiralityMirror'
import { StructuralIsomerSwaps } from './c12-unit5/isomerism/StructuralIsomerSwaps'
import { VbtHybridisation } from './c12-unit5/vbt/VbtHybridisation'
import { CftOctahedralSplitting } from './c12-unit5/cft/CftOctahedralSplitting'
import { CftHighLowSpin } from './c12-unit5/cft/CftHighLowSpin'
import { CftTetrahedralSplitting } from './c12-unit5/cft/CftTetrahedralSplitting'
import { CftDdColour } from './c12-unit5/colour/CftDdColour'
import { NiEnColourSeries } from './c12-unit5/ni-en/NiEnColourSeries'
import { CftLimitations } from './c12-unit5/limitations/CftLimitations'
import { CarbonylStructures } from './c12-unit5/carbonyls/CarbonylStructures'
import { CarbonylSynergicBonding } from './c12-unit5/carbonyls/CarbonylSynergicBonding'
import { CoordinationApplications } from './c12-unit5/applications/CoordinationApplications'
import { HalideClasses } from './c12-unit6/classes/HalideClasses'
import { HalideNaming } from './c12-unit6/naming/HalideNaming'
import { HaloareneRoutes } from './c12-unit6/arenprep/HaloareneRoutes'
import { HalidePhysical } from './c12-unit6/physical/HalidePhysical'
import { NucleophileSwap } from './c12-unit6/nusub/NucleophileSwap'
import { ChiralitySubstitution } from './c12-unit6/stereo/ChiralitySubstitution'
import { EliminationAndMetals } from './c12-unit6/elimination/EliminationAndMetals'
import { HaloareneReactivity } from './c12-unit6/arenes/HaloareneReactivity'
import { AlcoholClasses } from './c12-unit7/classes/AlcoholClasses'
import { PhenolEtherClasses } from './c12-unit7/classes/PhenolEtherClasses'
import { AlcoholPhenolNaming } from './c12-unit7/alcohol-phenol-naming/AlcoholPhenolNaming'
import { EtherNaming } from './c12-unit7/ether-naming/EtherNaming'
import { FunctionalGroupStructures } from './c12-unit7/structures/FunctionalGroupStructures'
import { AlkeneHydrationMechanisms } from './c12-unit7/alkene-hydration/AlkeneHydrationMechanisms'
import { CarbonylReductionAndGrignard } from './c12-unit7/carbonyl-grignard/CarbonylReductionAndGrignard'
import { PhenolPrepRoutes } from './c12-unit7/phenol-prep/PhenolPrepRoutes'
import { CumeneCleavage } from './c12-unit7/cumene-cleavage/CumeneCleavage'
import { AlcoholHBondBoiling } from './c12-unit7/physical/AlcoholHBondBoiling'
import { AlcoholWaterSolubility } from './c12-unit7/physical/AlcoholWaterSolubility'
import { AlcoholPhenolAcidity } from './c12-unit7/acidity/AlcoholPhenolAcidity'
import { EsterificationAcetylation } from './c12-unit7/esterification/EsterificationAcetylation'
import { EthanolDehydration } from './c12-unit7/dehydration/EthanolDehydration'
import { AlcoholOxidation } from './c12-unit7/oxidation/AlcoholOxidation'
import { PhenolEasControl } from './c12-unit7/phenols/PhenolEasControl'
import { PhenolNamedRedox } from './c12-unit7/phenols/PhenolNamedRedox'
import { MethanolSyngasRoute } from './c12-unit7/methanol/MethanolSyngasRoute'
import { EthanolFermentationPathway } from './c12-unit7/ethanol/EthanolFermentationPathway'
import { EtherDehydrationScrolly } from './c12-unit7/dehydration/EtherDehydrationScrolly'
import { WilliamsonScrolly } from './c12-unit7/williamson/WilliamsonScrolly'
import { EtherPropertiesScrolly } from './c12-unit7/properties/EtherPropertiesScrolly'
import { EtherCleavagePathways } from './c12-unit7/ether-cleavage/EtherCleavagePathways'
import { AnisoleResonanceEas } from './c12-unit7/anisole-eas/AnisoleResonanceEas'
import { CarbonylRedoxScrolly } from './c12-unit8/redox/CarbonylRedoxScrolly'
import { NucleophilicAdditionScrolly } from './c12-unit8/nucadd/NucleophilicAdditionScrolly'
import { AcidStrengthScrolly } from './c12-unit8/acidity/AcidStrengthScrolly'
import { CarbonylRoutesScrolly } from './c12-unit8/routes/CarbonylRoutesScrolly'
import { AcetalScrolly } from './c12-unit8/acetal/AcetalScrolly'
import { AromaticCarbonylScrolly } from './c12-unit8/aromprep/AromaticCarbonylScrolly'
import { AcidRoutesScrolly } from './c12-unit8/acidprep/AcidRoutesScrolly'
import { HvzAndRing } from './c12-unit8/hvz/HvzAndRing'
import { CarbonylScrolly } from './c12-unit8/carbonyl/CarbonylScrolly'
import { AldolScrolly } from './c12-unit8/aldol/AldolScrolly'
import { CarbonylPhysicalScrolly } from './c12-unit8/physical/CarbonylPhysicalScrolly'
import { AcidDerivativesScrolly } from './c12-unit8/cooh/AcidDerivativesScrolly'
import { CannizzaroScrolly } from './c12-unit8/cannizzaro/CannizzaroScrolly'
import { CarboxylGroupScrolly } from './c12-unit8/carboxyl/CarboxylGroupScrolly'
import { AminePyramidalClassification } from './c12-unit9/s1-structure-classification/AminePyramidalClassification'
import { AmineNomenclatureRules } from './c12-unit9/s1-nomenclature/AmineNomenclatureRules'
import { AmineNitroAndAmmonolysis } from './c12-unit9/s2-nitro-ammonolysis/AmineNitroAndAmmonolysis'
import { AmineCarbonChainRoutes } from './c12-unit9/s2-carbon-routes/AmineCarbonChainRoutes'
import { AmineHBondNetwork } from './c12-unit9/s3-hbond-network/AmineHBondNetwork'
import { AmineBpSolubilityTrends } from './c12-unit9/s3-bp-solubility/AmineBpSolubilityTrends'
import { AmineAqueousBasicityBalance } from './c12-unit9/s4-aqueous-basicity/AmineAqueousBasicityBalance'
import { AnilineResonanceBasicity } from './c12-unit9/s4-aniline-resonance/AnilineResonanceBasicity'
import { AmineAlkylationAcylation } from './c12-unit9/s5-alkylation-acylation/AmineAlkylationAcylation'
import { AmineDiagnosticTests } from './c12-unit9/s5-diagnostic-tests/AmineDiagnosticTests'
import { AnilineBrominationProtection } from './c12-unit9/s6-eas/AnilineBrominationProtection'
import { AnilineAcidLewisTraps } from './c12-unit9/s6-eas/AnilineAcidLewisTraps'
import { DiazoniumResonanceStability } from './c12-unit9/s7-resonance-stability/DiazoniumResonanceStability'
import { DiazotisationPathway } from './c12-unit9/s7-diazotisation-pathway/DiazotisationPathway'
import { DiazoniumN2Displacement } from './c12-unit9/s8-displacement/DiazoniumN2Displacement'
import { AzoCouplingAndSynthesis } from './c12-unit9/s8-coupling-synthesis/AzoCouplingAndSynthesis'
import { CarbohydrateClassificationMatrix } from './c12-unit10/s1-classification/CarbohydrateClassificationMatrix'
import { GlucoseStructureAndDl } from './c12-unit10/s1-glucose-structure/GlucoseStructureAndDl'
import { CyclicPyranoseAndFuranose } from './c12-unit10/s1-cyclic-rings/CyclicPyranoseAndFuranose'
import { FructoseFuranoseCyclisation } from './c12-unit10/s2-fructose/FructoseFuranoseCyclisation'
import { DisaccharideGlycosidicLinkages } from './c12-unit10/s2-disaccharides/DisaccharideGlycosidicLinkages'
import { PolysaccharideArchitecture } from './c12-unit10/s2-polysaccharides/PolysaccharideArchitecture'
import { AminoAcidArchitectureAndChirality } from './c12-unit10/s3-architecture-chirality/AminoAcidArchitectureAndChirality'
import { ZwitterionAmphotericEquilibrium } from './c12-unit10/s3-zwitterion-equilibrium/ZwitterionAmphotericEquilibrium'
import { PeptideBondAssembly } from './c12-unit10/s4-peptide-bond/PeptideBondAssembly'
import { ProteinHierarchyFolding } from './c12-unit10/s4-protein-hierarchy/ProteinHierarchyFolding'
import { ProteinDenaturationUnfolding } from './c12-unit10/s4-protein-denaturation/ProteinDenaturationUnfolding'
import { EnzymeSpecificityAndNaming } from './c12-unit10/s5-specificity-naming/EnzymeSpecificityAndNaming'
import { EnzymeMechanismAndEa } from './c12-unit10/s5-mechanism-ea/EnzymeMechanismAndEa'
import { VitaminSolubilityStorage } from './c12-unit10/s6-solubility-storage/VitaminSolubilityStorage'
import { VitaminDeficiencyBodyMap } from './c12-unit10/s6-deficiency-map/VitaminDeficiencyBodyMap'
import { NucleicAcidBuildingBlocks } from './c12-unit10/s7-building-blocks/NucleicAcidBuildingBlocks'
import { DnaHelixAndRnaTypes } from './c12-unit10/s7-helix-rna/DnaHelixAndRnaTypes'
import { HormoneClassesAndMessengers } from './c12-unit10/s8-hormone-classes/HormoneClassesAndMessengers'
import { EndocrineHomeostasisPathways } from './c12-unit10/s8-endocrine-pathways/EndocrineHomeostasisPathways'

/**
 * Animations available to a Scrolly Animation, keyed by the `animation` prop.
 * Every entry takes `{ step: number; reducedMotion: boolean }`.
 */
export const animations = {
  'bohr-emission': BohrEmission,
  'vsepr-repulsion': VseprRepulsion,
  'vsepr-lone-pairs': VseprLonePairs,
  'mass-weight': MassWeight,
  'thermometer-trio': ThermometerTrio,
  'precision-accuracy': PrecisionAccuracy,
  'unit-factors': UnitFactors,
  'reaction-reading': ReactionReading,
  'concentration-vessels': ConcentrationVessels,
  'everyday-chemistry': EverydayChemistry,
  'matter-classification': MatterClassification,
  'mole-scale': MoleScale,
  'empirical-pipeline': EmpiricalPipeline,
  'mass-balance': MassBalance,
  'gay-lussac-avogadro': GasLaws,
  'dalton-postulates': DaltonPostulates,
  'isotope-seesaw': IsotopeSeesaw,
  'molecular-mass': MolecularMass,
  'aufbau-diagonal': AufbauDiagonal,
  'build-up-atoms': BuildUpAtoms,
  'exchange-pairs': ExchangeEnergy,
  'wave-nature': WaveNature,
  'black-body': BlackBody,
  'line-spectra': LineSpectra,
  'subatomic-cathode-ray': CathodeRayTube,
  'subatomic-oil-drop': OilDropApparatus,
  'subatomic-particles': ParticleTable,
  'atomic-rutherford': RutherfordScattering,
  'atomic-isotopes': IsotopeNuclei,
  'atomic-collapse': OrbitCollapse,
  'orbital-quantum-numbers': OrbitalQuantumNumbers,
  'de-broglie-scale': DeBroglieScale,
  'de-broglie-orbit': DeBroglieOrbit,
  'heisenberg-microscope': HeisenbergMicroscope,
  'radii-definitions': DefinitionRadii,
  'radii-period-two': PeriodTwoRadii,
  'radii-group-one': GroupOneRadii,
  'radii-periodic-table': PeriodicRadiiMap,
  'radii-ionic': IonicRadii,
  'moseley-plot': MoseleyPlot,
  'periodic-long-form': PeriodicLongForm,
  'periodic-blocks': PeriodicBlocks,
  'periodic-categories': PeriodicCategories,
  'ionization-trends': IonizationTrends,
  'energetics-table': EnergeticsTable,
  'history-triads': DobereinerTriads,
  'history-octaves': NewlandsOctaves,
  'history-meyer': MeyerVolume,
  'history-mendeleev-gaps': MendeleevGaps,
  'chemical-properties': ChemicalProperties,
  'lewis-kossel-transfer': KosselTransfer,
  'lewis-octet-exceptions': OctetExceptions,
  'lewis-born-haber': BornHaberStaircase,
  'bond-length-radii': BondLengthRadii,
  'bond-order-scale': BondOrderScale,
  'resonance-ozone': OzoneResonance,
  'mo-wave-combination': MOWaveCombination,
  'mo-energy-orders': MOEnergyOrders,
  'mo-o2-filling': MOO2Filling,
  'hbond-contacts': HBondContacts,
  'hbond-boiling': HBondBoiling,
  'vbt-h2-curve': H2PotentialCurve,
  'vbt-overlap': OverlapSteps,
  'vbt-ethyne-pi': EthynePi,
  'vbt-hybrid-geometry': HybridGeometry,
  'work-piston': PistonWork,
  'work-paths': PathsOnPV,
  'work-enthalpy': EnthalpyBars,
  'unit5-nacl-born-haber': NaClBornHaber,
  'unit5-nacl-dissolution': NaClDissolution,
  'gibbs-entropy-phases': EntropyPhases,
  'gibbs-sign-cases': SignCases,
  'gibbs-k-ladder': KLadder,
  'thermo-system-types': SystemTypes,
  'thermo-joule': JouleAdiabatic,
  'thermo-state-function': StateFunction,
  'thermo-bomb': ThermoBomb,
  'thermo-hess': HessRoutes,
  'redox-on-rules': RedoxOnRules,
  'redox-titration': RedoxTitration,
  'redox-daniell': RedoxDaniell,
  'redox-types': RedoxTypes,
  'redox-classical': RedoxClassical,
  'redox-electron-transfer': RedoxElectronTransfer,
  'redox-balance-on': RedoxBalanceON,
  'redox-balance-half': RedoxBalanceHalf,
  'kp-kc': KpKc,
  heterogeneous: Heterogeneous,
  'q-and-k': QAndK,
  'ice-method': IceMethod,
  'qk-gibbs': GibbsCurve,
  'acid-base-concepts': AcidBaseConcepts,
  'ionic-electrolytes': IonicElectrolytes,
  'physical-equilibria': PhysicalEquilibria,
  'unit6-dynamic-equilibrium': DynamicEquilibrium,
  'unit6-mass-action': MassAction,
  'buffer-action': BufferAction,
  'le-chatelier': LeChatelierStress,
  'solubility-product': SolubilityProduct,
  'ph-scale': PhLadder,
  'weak-acid': WeakAcid,
  'vital-force': VitalForce,
  'carbon-shapes': CarbonShapes,
  chromatography: Chromatography,
  'isomer-family': IsomerFamily,
  'classification-tree': ClassificationTree,
  'purification-methods': PurificationMethods,
  'lassaigne': LassaigneBench,
  'functional-naming': FunctionalNaming,
  'combustion-analysis': CombustionAnalysis,
  'electron-effects': ElectronEffects,
  'alkane-naming': AlkaneNaming,
  elimination: ElimMechanism,
  'structure-morph': RepresentationsMorph,
  'bond-fission': BondFission,
  markovnikov: Markovnikov,
  'alkyne-reactions': AlkyneReactions,
  'radical-chain': RadicalChain,
  'alkene-cleavage': AlkeneCleavage,
  'alkane-routes': AlkaneRoutes,
  'double-bond': AlkeneStructure,
  'hydrocarbon-family': HydrocarbonFamily,
  'alkane-isomers': AlkaneIsomers,
  'ethane-rotation': EthaneRotation,
  'triple-bond': TripleBond,
  'directing-groups': DirectingGroups,
  carcinogens: Carcinogens,
  'benzene-structure': BenzeneStructure,
  'huckel-count': HuckelCount,
  'eas-mechanism': EasScrolly,
  'henry-law-piston': HenryLawPiston,
  'raoult-surface': RaoultSurface,
  'solutions-nine-types': SolutionsNineTypes,
  'osmosis-membrane': OsmosisMembrane,
  'cell-runs-down': CellRunsDown,
  'fuel-cell-and-rust': FuelRust,
  'vant-hoff-particles': VantHoffParticles,
  'concentration-scales': ConcentrationScales,
  'raoult-deviations': RaoultDeviations,
  'colligative-phase-shift': ColligativePhaseShift,
  'daniell-opposing-voltage': DaniellOpposingVoltage,
  'she-measurement': SheMeasurement,
  'nernst-concentration': NernstConcentration,
  'conductivity-measurement': ConductivityMeasurement,
  'dilution-conductivity': DilutionConductivity,
  'electrolysis-products': ElectrolysisProducts,
  'faraday-electrolysis': FaradayElectrolysis,
  'battery-cutaways': BatteryCutaways,
  'rate-tangent': RateTangent,
  'initial-rates': RateLawInitialRates,
  'order-curves': OrderCurves,
  'mechanism-steps': MechanismSteps,
  'zero-order-surface': ZeroOrderSurface,
  'first-order-plots': FirstOrderPlots,
  'carbon-halogen-bond': CarbonHalogenBond,
  'half-life-ladder': HalfLifeLadder,
  'catalyst-pathway': CatalystPathway,
  'arrhenius-energy': ArrheniusEnergy,
  'collision-orientation': CollisionOrientation,
  'dblock-configurations': DblockConfigurations,
  'dblock-melting-radii': PhysicalTrends,
  'ionisation-steps': IonisationSteps,
  'oxidation-state-grid': OxidationStateGrid,
  'electrode-potential-cycle': ElectrodePotentialCycle,
  'spin-only-moment': SpinOnlyMoment,
  'dd-colour': DdColourScrolly,
  'oxoanion-chemistry': OxoanionChemistry,
  'lanthanoid-contraction': LanthanoidContraction,
  'dblock-applications': DBlockApplications,
  'actinoid-comparison': ActinoidComparison,
  'werner-cobalt-ammine': WernerCobaltAmmine,
  'ligand-denticity-gallery': LigandDenticityGallery,
  'coordination-polyhedra-gallery': CoordinationPolyhedraGallery,
  'naming-assembler': NamingAssembler,
  'isomer-family-tree': IsomerFamilyTree,
  'geometrical-isomer-builder': GeometricalIsomerBuilder,
  'chirality-mirror': ChiralityMirror,
  'structural-isomer-swaps': StructuralIsomerSwaps,
  'vbt-hybridisation': VbtHybridisation,
  'cft-octahedral-splitting': CftOctahedralSplitting,
  'cft-high-low-spin': CftHighLowSpin,
  'cft-tetrahedral-splitting': CftTetrahedralSplitting,
  'cft-d-d-colour': CftDdColour,
  'ni-en-colour-series': NiEnColourSeries,
  'cft-limitations': CftLimitations,
  'carbonyl-structures': CarbonylStructures,
  'carbonyl-synergic-bonding': CarbonylSynergicBonding,
  'coordination-applications': CoordinationApplications,
  'halide-classes': HalideClasses,
  'halide-naming': HalideNaming,
  'haloalkane-routes': HaloprepRoutes,
  'haloarene-routes': HaloareneRoutes,
  'halide-physical': HalidePhysical,
  'nucleophile-swap': NucleophileSwap,
  'sn2-sn1': Sn2Sn1Scrolly,
  'chirality-and-substitution': ChiralitySubstitution,
  'elimination-and-metals': EliminationAndMetals,
  'haloarene-reactivity': HaloareneReactivity,
  'polyhalo-gallery': PolyhaloGallery,
  'alcohol-classes': AlcoholClasses,
  'phenol-ether-classes': PhenolEtherClasses,
  'alcohol-phenol-naming': AlcoholPhenolNaming,
  'ether-naming': EtherNaming,
  'functional-group-structures': FunctionalGroupStructures,
  'alkene-hydration-mechanisms': AlkeneHydrationMechanisms,
  'carbonyl-reduction-and-grignard': CarbonylReductionAndGrignard,
  'phenol-prep-routes': PhenolPrepRoutes,
  'cumene-hydroperoxide-cleavage': CumeneCleavage,
  'alcohol-hbond-boiling': AlcoholHBondBoiling,
  'alcohol-water-solubility': AlcoholWaterSolubility,
  'alcohol-phenol-acidity': AlcoholPhenolAcidity,
  'esterification-acetylation': EsterificationAcetylation,
  'ethanol-dehydration-mechanism': EthanolDehydration,
  'alcohol-oxidation-pathways': AlcoholOxidation,
  'phenol-eas-control': PhenolEasControl,
  'phenol-named-redox': PhenolNamedRedox,
  'methanol-syngas-route': MethanolSyngasRoute,
  'ethanol-fermentation-pathway': EthanolFermentationPathway,
  'ether-dehydration-vs-alkene': EtherDehydrationScrolly,
  'williamson-sn2-vs-e2': WilliamsonScrolly,
  'ether-hbond-boiling-miscibility': EtherPropertiesScrolly,
  'ether-cleavage-pathways': EtherCleavagePathways,
  'anisole-resonance-eas': AnisoleResonanceEas,
  'carbonyl-redox': CarbonylRedoxScrolly,
  'nucleophilic-addition': NucleophilicAdditionScrolly,
  'acid-strength': AcidStrengthScrolly,
  'carbonyl-routes': CarbonylRoutesScrolly,
  'acetal-and-imine': AcetalScrolly,
  'aromatic-carbonyl-routes': AromaticCarbonylScrolly,
  'acid-routes': AcidRoutesScrolly,
  'hvz-and-ring': HvzAndRing,
  'carbonyl-group': CarbonylScrolly,
  'aldol': AldolScrolly,
  'carbonyl-physical': CarbonylPhysicalScrolly,
  'acid-derivatives': AcidDerivativesScrolly,
  'cannizzaro-and-ring': CannizzaroScrolly,
  'carboxyl-group': CarboxylGroupScrolly,
  'amine-pyramidal-classification': AminePyramidalClassification,
  'amine-nomenclature-rules': AmineNomenclatureRules,
  'amine-nitro-and-ammonolysis': AmineNitroAndAmmonolysis,
  'amine-carbon-chain-routes': AmineCarbonChainRoutes,
  'amine-hbond-network': AmineHBondNetwork,
  'amine-bp-solubility-trends': AmineBpSolubilityTrends,
  'amine-aqueous-basicity-balance': AmineAqueousBasicityBalance,
  'aniline-resonance-basicity': AnilineResonanceBasicity,
  'amine-alkylation-acylation': AmineAlkylationAcylation,
  'amine-diagnostic-tests': AmineDiagnosticTests,
  'aniline-bromination-protection': AnilineBrominationProtection,
  'aniline-acid-lewis-traps': AnilineAcidLewisTraps,
  'diazonium-resonance-stability': DiazoniumResonanceStability,
  'diazotisation-pathway': DiazotisationPathway,
  'diazonium-n2-displacement': DiazoniumN2Displacement,
  'azo-coupling-and-synthesis': AzoCouplingAndSynthesis,
  'carbohydrate-classification-matrix': CarbohydrateClassificationMatrix,
  'glucose-structure-and-dl': GlucoseStructureAndDl,
  'cyclic-pyranose-and-furanose': CyclicPyranoseAndFuranose,
  'fructose-furanose-cyclisation': FructoseFuranoseCyclisation,
  'disaccharide-glycosidic-linkages': DisaccharideGlycosidicLinkages,
  'polysaccharide-architecture': PolysaccharideArchitecture,
  'amino-acid-architecture-and-chirality': AminoAcidArchitectureAndChirality,
  'zwitterion-amphoteric-equilibrium': ZwitterionAmphotericEquilibrium,
  'peptide-bond-assembly': PeptideBondAssembly,
  'protein-hierarchy-folding': ProteinHierarchyFolding,
  'protein-denaturation-unfolding': ProteinDenaturationUnfolding,
  'enzyme-specificity-and-naming': EnzymeSpecificityAndNaming,
  'enzyme-mechanism-and-ea': EnzymeMechanismAndEa,
  'vitamin-solubility-storage': VitaminSolubilityStorage,
  'vitamin-deficiency-body-map': VitaminDeficiencyBodyMap,
  'nucleic-acid-building-blocks': NucleicAcidBuildingBlocks,
  'dna-helix-and-rna-types': DnaHelixAndRnaTypes,
  'hormone-classes-and-messengers': HormoneClassesAndMessengers,
  'endocrine-homeostasis-pathways': EndocrineHomeostasisPathways,
} as const

export type AnimationName = keyof typeof animations
