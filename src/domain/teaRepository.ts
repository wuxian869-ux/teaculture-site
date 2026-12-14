import brandRaw from '../../content/brand.json'
import categoriesRaw from '../../content/categories.json'
import liubaoRaw from '../../content/teas/liubao.json'
import puerhRaw from '../../content/teas/puerh.json'
import skeletonsRaw from '../../content/teas/skeletons.json'
import type { BrandSignature, TeaCategory, TeaCategoryId, TeaEntry } from './types'

export const brandSignature: BrandSignature = brandRaw as BrandSignature
export const teaCategories: TeaCategory[] = categoriesRaw as TeaCategory[]
export const allTeas: TeaEntry[] = [
  liubaoRaw as TeaEntry,
  puerhRaw as TeaEntry,
  ...(skeletonsRaw as TeaEntry[]),
]

export function getTeaBySlug(slug: string): TeaEntry | undefined {
  return allTeas.find((t) => t.slug === slug)
}

export function getCategoryById(id: TeaCategoryId): TeaCategory | undefined {
  return teaCategories.find((c) => c.id === id)
}

export function getTeasByCategory(id: TeaCategoryId): TeaEntry[] {
  return allTeas.filter((t) => t.categoryId === id)
}

export function getMonographTeas(): TeaEntry[] {
  return allTeas.filter((t) => t.depth === 'monograph')
}

export function getSkeletonTeas(): TeaEntry[] {
  return allTeas.filter((t) => t.depth === 'skeleton')
}
