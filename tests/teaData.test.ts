import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  allTeas,
  brandSignature,
  getMonographTeas,
  getTeaBySlug,
  teaCategories,
} from '../src/domain/teaRepository'

const publicDir = path.resolve(process.cwd(), 'public')

function resolvePublicImage(src: string): string {
  const clean = src.replace(/^\.\//, '')
  return path.join(publicDir, clean)
}

describe('Shared tea data & brand boundary invariants', () => {
  it('provides a valid non-commercial Brand Signature', () => {
    expect(brandSignature.name.length).toBeGreaterThan(0)
    expect(brandSignature.slogan.length).toBeGreaterThan(0)
    const combined = JSON.stringify(brandSignature)
    expect(combined).not.toMatch(/¥|￥|微信|加V|购买|下单|购物车|手机号/)
  })

  it('covers all six traditional Chinese Tea Categories with valid references and suitableFor notes', () => {
    const ids = teaCategories.map((c) => c.id)
    expect(ids).toEqual(
      expect.arrayContaining(['green', 'white', 'yellow', 'oolong', 'black', 'dark']),
    )
    expect(teaCategories).toHaveLength(6)
    for (const cat of teaCategories) {
      expect(fs.existsSync(resolvePublicImage(cat.coverImage))).toBe(true)
      expect(cat.suitableFor.trim().length).toBeGreaterThan(10)
      expect(cat.featuredTeaSlugs.length).toBeGreaterThanOrEqual(1)
      for (const slug of cat.featuredTeaSlugs) {
        expect(getTeaBySlug(slug)).toBeDefined()
      }
    }
  })

  it('includes complete deep-dive Tea Monographs with Origin History for Liubao and Pu-erh', () => {
    const monographs = getMonographTeas()
    expect(monographs.map((t) => t.slug)).toEqual(['liubao', 'puerh'])

    for (const slug of ['liubao', 'puerh']) {
      const tea = getTeaBySlug(slug)
      expect(tea).toBeDefined()
      expect(tea!.originHistory).toBeDefined()
      expect(tea!.originHistory!.paragraphs.length).toBeGreaterThanOrEqual(2)
      expect(tea!.originHistory!.milestones.length).toBeGreaterThanOrEqual(3)
      expect(tea!.terroir).toBeDefined()
      expect(tea!.craftSteps?.length).toBeGreaterThanOrEqual(3)

      const methodIds = tea!.brewingSchedules.map((s) => s.methodId)
      expect(methodIds).toEqual(
        expect.arrayContaining(['gongfu', 'thermal', 'decoction']),
      )
    }

    const puerh = getTeaBySlug('puerh')!
    expect(puerh.subtypeComparison).toHaveLength(2)
    expect(puerh.suitableFor).toBeDefined()
    expect(puerh.suitableFor).toContain('生普')
    expect(puerh.suitableFor).toContain('熟普')
  })

  it('ensures every tea entry has unique slug, existing local images, and valid schedules', () => {
    expect(allTeas.length).toBe(7)
    const slugs = new Set<string>()
    for (const tea of allTeas) {
      expect(slugs.has(tea.slug)).toBe(false)
      slugs.add(tea.slug)

      expect(fs.existsSync(resolvePublicImage(tea.heroImage))).toBe(true)
      for (const img of tea.galleryImages) {
        expect(fs.existsSync(resolvePublicImage(img.src))).toBe(true)
      }
      expect(tea.brewingSchedules.length).toBeGreaterThanOrEqual(1)
      for (const schedule of tea.brewingSchedules) {
        expect(schedule.waterTempC).toBeGreaterThanOrEqual(75)
        expect(schedule.waterTempC).toBeLessThanOrEqual(100)
        expect(schedule.ratioGramsPer100Ml).toBeGreaterThan(0)
        expect(schedule.rinseSeconds).toBeGreaterThanOrEqual(0)
        expect(schedule.vessels.length).toBeGreaterThanOrEqual(1)
        expect(schedule.vessels.some((v) => v.id === schedule.defaultVesselId)).toBe(
          true,
        )
        for (const v of schedule.vessels) {
          expect(v.volumeMl).toBeGreaterThan(0)
        }
        expect(schedule.infusionsSeconds.length).toBeGreaterThanOrEqual(1)
        for (const sec of schedule.infusionsSeconds) {
          expect(sec).toBeGreaterThan(0)
        }
      }
    }
  })
})
