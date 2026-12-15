export type TeaCategoryId =
  | 'green'
  | 'white'
  | 'yellow'
  | 'oolong'
  | 'black'
  | 'dark'

export type TeaDepth = 'monograph' | 'skeleton'

export type BrewingMethodId = 'gongfu' | 'thermal' | 'decoction'

export interface BrandSignature {
  name: string
  englishName: string
  slogan: string
  editorialNote: string
}

export interface TeaCategory {
  id: TeaCategoryId
  name: string
  englishName: string
  fermentationLevel: string
  fermentationPercent: number
  nature: string
  suitableFor: string
  summary: string
  signatureColor: string
  coverImage: string
  featuredTeaSlugs: string[]
}

export interface QuickSpecs {
  origin: string
  altitudeOrClimate: string
  dryLeaf: string
  aroma: string
  liquorColor: string
  taste: string
  cultivarOrMaterial: string
  storage: string
  caffeine: string
}

export interface OriginHistorySection {
  title: string
  eraSummary: string
  paragraphs: string[]
  milestones: Array<{
    period: string
    event: string
  }>
}

export interface CraftStep {
  step: string
  detail: string
}

export interface SubtypeComparison {
  name: string
  subtitle: string
  craft: string
  liquor: string
  flavor: string
  agingNote: string
}

export interface VesselOption {
  id: string
  name: string
  volumeMl: number
  materialNote: string
}

export interface InfusionSchedule {
  methodId: BrewingMethodId
  methodName: string
  shortTip: string
  waterTempC: number
  ratioGramsPer100Ml: number
  defaultVesselId: string
  vessels: VesselOption[]
  rinseSeconds: number
  rinseNote: string
  infusionsSeconds: number[]
  notes: string[]
}

export interface TeaEntry {
  slug: string
  name: string
  englishName: string
  categoryId: TeaCategoryId
  depth: TeaDepth
  tagline: string
  heroImage: string
  galleryImages: Array<{
    src: string
    caption: string
  }>
  flavorTags: string[]
  originTags: string[]
  suitableFor?: string
  curatorComment: string
  quickSpecs: QuickSpecs
  overviewParagraphs: string[]
  terroir?: {
    region: string
    summary: string
    highlights: string[]
  }
  craftSteps?: CraftStep[]
  subtypeComparison?: SubtypeComparison[]
  originHistory?: OriginHistorySection
  brewingSchedules: InfusionSchedule[]
}
