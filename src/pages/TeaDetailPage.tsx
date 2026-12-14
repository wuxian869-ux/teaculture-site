import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Flame,
  MapPin,
  Thermometer,
  Scale,
  Droplets,
  ScrollText,
  Compass,
  Clock,
} from 'lucide-react'
import {
  allTeas,
  getCategoryById,
  getTeaBySlug,
} from '../domain/teaRepository'
import {
  calculateLeafGrams,
  formatDuration,
  getVesselOption,
} from '../domain/brewingEngine'
import type { BrewingMethodId } from '../domain/types'

const SPEC_LABELS: Array<{ key: keyof import('../domain/types').QuickSpecs; label: string }> = [
  { key: 'origin', label: '核心产区' },
  { key: 'altitudeOrClimate', label: '海拔与风土' },
  { key: 'dryLeaf', label: '干茶形态' },
  { key: 'aroma', label: '香气特征' },
  { key: 'liquorColor', label: '汤色表现' },
  { key: 'taste', label: '茶汤滋味' },
  { key: 'cultivarOrMaterial', label: '茶树与原料' },
  { key: 'storage', label: '存储建议' },
  { key: 'caffeine', label: '咖啡因体感' },
]

export function TeaDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const tea = slug ? getTeaBySlug(slug) : undefined

  const [activeImageIdx, setActiveImageIdx] = useState(0)
  const [previewMethodId, setPreviewMethodId] = useState<BrewingMethodId>('gongfu')

  useEffect(() => {
    setActiveImageIdx(0)
    if (tea && tea.brewingSchedules.length > 0) {
      setPreviewMethodId(tea.brewingSchedules[0].methodId)
    }
  }, [slug, tea])

  if (!tea) {
    return (
      <div className="min-h-[60vh] bg-[#F6F0E6] text-[#1F1916] flex items-center justify-center px-4 py-16">
        <div className="max-w-md text-center space-y-4">
          <h1 className="font-editorial text-2xl font-semibold">未找到该茶品志条目</h1>
          <p className="text-sm text-[#6B5D51]">
            当前收录中国六大茶类共 7 篇茶目，请返回首页继续探索。
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1F1916] text-[#FCF9F4] text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>返回六大茶类图谱</span>
          </Link>
        </div>
      </div>
    )
  }

  const category = getCategoryById(tea.categoryId)
  const gallery =
    tea.galleryImages.length > 0
      ? tea.galleryImages
      : [{ src: tea.heroImage, caption: tea.name }]
  const currentImage = gallery[Math.min(activeImageIdx, gallery.length - 1)]

  const activeSchedule =
    tea.brewingSchedules.find((s) => s.methodId === previewMethodId) ??
    tea.brewingSchedules[0]
  const defaultVessel = getVesselOption(activeSchedule)
  const defaultGrams = calculateLeafGrams(
    activeSchedule.ratioGramsPer100Ml,
    defaultVessel.volumeMl,
  )

  const otherTeas = allTeas.filter((t) => t.slug !== tea.slug).slice(0, 4)

  return (
    <div>
      {/* Walnut-Ink Atmospheric Photography Header */}
      <section className="bg-[#161210] text-[#F5EFE6] border-b border-[#342A23]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6 text-xs text-[#B8ABA0]">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 hover:text-[#E2AB5E] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>返回六大茶类图谱</span>
            </Link>
            <div className="flex items-center gap-2">
              {category && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#27201B] border border-[#45362B] text-[#D7C4AC]">
                  {category.name} · {category.fermentationLevel}
                </span>
              )}
              <span
                className={`px-2.5 py-0.5 rounded-full font-medium border ${
                  tea.depth === 'monograph'
                    ? 'bg-[#6B2D1F]/90 text-[#F8E7CE] border-[#A84A36]/70'
                    : 'bg-[#2B241E] text-[#D2C5B6] border-[#4E4137]'
                }`}
              >
                {tea.depth === 'monograph' ? '深度茶品志' : '茶类骨架'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Gallery Column */}
            <div className="lg:col-span-6 space-y-3">
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-[#231C18] border border-[#3A2F27]">
                <img
                  src={currentImage.src}
                  alt={currentImage.caption}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#120E0C]/95 via-[#120E0C]/75 to-transparent px-4 pt-8 pb-3">
                  <p className="text-xs text-[#F5EFE6]">{currentImage.caption}</p>
                </div>
              </div>

              {gallery.length > 1 && (
                <div className="grid grid-cols-3 gap-2.5" role="group" aria-label="茶品图集切换">
                  {gallery.map((img, idx) => {
                    const selected = idx === activeImageIdx
                    return (
                      <button
                        key={img.src + idx}
                        type="button"
                        onClick={() => setActiveImageIdx(idx)}
                        className={`relative aspect-[16/10] rounded-xl overflow-hidden border transition-all cursor-pointer ${
                          selected
                            ? 'border-[#E2AB5E] ring-2 ring-[#C88A3B]/40'
                            : 'border-[#3A2F27] opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={img.src}
                          alt={img.caption}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Identity & Tags Column */}
            <div className="lg:col-span-6 space-y-5">
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-[#C88A3B]">
                  {tea.englishName}
                </p>
                <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#FCF8F0] mt-1">
                  {tea.name}
                </h1>
                <p className="text-sm sm:text-base text-[#D6CBBF] leading-relaxed mt-3">
                  {tea.tagline}
                </p>
              </div>

              {/* Origin Tags */}
              <div className="space-y-2">
                <div className="text-[11px] uppercase tracking-wider text-[#9E9082]">
                  产区与品类标签
                </div>
                <div className="flex flex-wrap gap-2">
                  {tea.originTags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#241D18] border border-[#3E3229] text-xs text-[#E5D7C6]"
                    >
                      <MapPin className="w-3 h-3 text-[#C88A3B]" />
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Flavor Tags */}
              <div className="space-y-2">
                <div className="text-[11px] uppercase tracking-wider text-[#9E9082]">
                  核心感官风味
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {tea.flavorTags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 rounded-full bg-[#2E241C] border border-[#5B452A] text-xs text-[#E2AB5E]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Direct Brewing Cockpit Action */}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Link
                  to={`/brew/${tea.slug}`}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#C88A3B] hover:bg-[#D89A4B] text-[#161210] text-sm font-semibold transition-colors"
                >
                  <Flame className="w-4 h-4" />
                  <span>带入参数 · 开启茶席计时</span>
                </Link>
                <a
                  href="#brewing-preview"
                  className="inline-flex items-center gap-1.5 px-4 py-3 rounded-full bg-[#27201B] hover:bg-[#332922] border border-[#45362B] text-xs sm:text-sm text-[#E5D7C6] transition-colors"
                >
                  <Clock className="w-4 h-4 text-[#E2AB5E]" />
                  <span>查看 {tea.brewingSchedules.length} 种冲泡法</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Warm Linen Editorial Body */}
      <div className="bg-[#F6F0E6] text-[#1F1916]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-12">
          {/* Curator Comment Pull-Quote */}
          <blockquote className="rounded-2xl bg-[#FCF9F4] border border-[#E2D6C3] border-l-4 border-l-[#8C3B2B] p-5 sm:p-6">
            <div className="text-xs font-medium tracking-wider uppercase text-[#8C3B2B] mb-2">
              编者审评手记 · Curator Note
            </div>
            <p className="font-editorial text-base sm:text-lg leading-relaxed text-[#2A221D]">
              “{tea.curatorComment}”
            </p>
          </blockquote>

          {/* Quick Specs Table / Grid */}
          <section aria-labelledby="quick-specs-heading" className="space-y-4">
            <div>
              <span className="text-xs uppercase tracking-wider text-[#8C3B2B] font-medium">
                Quick Specs
              </span>
              <h2
                id="quick-specs-heading"
                className="font-editorial text-2xl font-semibold text-[#1F1916] mt-0.5"
              >
                风土与审评参数表
              </h2>
            </div>
            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-[#DFD2BE] rounded-2xl overflow-hidden border border-[#DFD2BE]">
              {SPEC_LABELS.map(({ key, label }) => (
                <div key={key} className="bg-[#FCF9F4] p-4 space-y-1">
                  <dt className="text-xs font-medium text-[#7A6B5D]">{label}</dt>
                  <dd className="text-sm text-[#1F1916] leading-relaxed">
                    {tea.quickSpecs[key]}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          {/* Dedicated Brewing Preview Card (Tactile Walnut-Ink Island) */}
          <section
            id="brewing-preview"
            aria-labelledby="brewing-preview-heading"
            className="rounded-3xl bg-[#1D1714] text-[#F5EFE6] border border-[#3A2F27] p-5 sm:p-7 space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs uppercase tracking-wider text-[#E2AB5E]">
                  Brewing Preview · 冲泡参数预览
                </span>
                <h2
                  id="brewing-preview-heading"
                  className="font-editorial text-2xl font-semibold text-[#FCF8F0] mt-0.5"
                >
                  {tea.name}冲泡方案
                </h2>
              </div>

              <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="冲泡方式预览">
                {tea.brewingSchedules.map((sched) => {
                  const active = sched.methodId === activeSchedule.methodId
                  return (
                    <button
                      key={sched.methodId}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setPreviewMethodId(sched.methodId)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#C88A3B] text-[#161210] border-[#E2AB5E]'
                          : 'bg-[#27201B] text-[#D7C4AC] border-[#45362B] hover:border-[#C88A3B]'
                      }`}
                    >
                      {sched.methodName}
                    </button>
                  )
                })}
              </div>
            </div>

            <p className="text-sm text-[#D6CBBF] leading-relaxed">
              {activeSchedule.shortTip}
            </p>

            {/* Telemetry Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl bg-[#27201B] border border-[#3D3128] p-3.5">
                <div className="flex items-center gap-1.5 text-xs text-[#A89A8C]">
                  <Thermometer className="w-3.5 h-3.5 text-[#E2AB5E]" />
                  <span>建议水温</span>
                </div>
                <div className="mt-1.5 text-xl font-semibold tabular-nums text-[#FCF8F0]">
                  {activeSchedule.waterTempC}℃
                </div>
              </div>
              <div className="rounded-xl bg-[#27201B] border border-[#3D3128] p-3.5">
                <div className="flex items-center gap-1.5 text-xs text-[#A89A8C]">
                  <Scale className="w-3.5 h-3.5 text-[#E2AB5E]" />
                  <span>参考投茶量</span>
                </div>
                <div className="mt-1.5 text-xl font-semibold tabular-nums text-[#E2AB5E]">
                  {defaultGrams}g
                </div>
                <div className="text-[11px] text-[#9E9082] mt-0.5">
                  配 {defaultVessel.name} ({defaultVessel.volumeMl}ml)
                </div>
              </div>
              <div className="rounded-xl bg-[#27201B] border border-[#3D3128] p-3.5">
                <div className="flex items-center gap-1.5 text-xs text-[#A89A8C]">
                  <Droplets className="w-3.5 h-3.5 text-[#E2AB5E]" />
                  <span>温润洗茶</span>
                </div>
                <div className="mt-1.5 text-xl font-semibold tabular-nums text-[#FCF8F0]">
                  {activeSchedule.rinseSeconds > 0
                    ? `${activeSchedule.rinseSeconds}秒`
                    : '免洗茶'}
                </div>
              </div>
              <div className="rounded-xl bg-[#27201B] border border-[#3D3128] p-3.5">
                <div className="flex items-center gap-1.5 text-xs text-[#A89A8C]">
                  <Clock className="w-3.5 h-3.5 text-[#E2AB5E]" />
                  <span>预设泡数</span>
                </div>
                <div className="mt-1.5 text-xl font-semibold tabular-nums text-[#FCF8F0]">
                  {activeSchedule.infusionsSeconds.length} 泡
                </div>
              </div>
            </div>

            {/* Infusion Progression Chips */}
            <div className="space-y-2">
              <div className="text-xs text-[#A89A8C]">出汤节奏曲线</div>
              <div className="flex flex-wrap gap-2">
                {activeSchedule.rinseSeconds > 0 && (
                  <span className="px-2.5 py-1 rounded-lg bg-[#2D241E] border border-[#4F4238] text-xs text-[#D8B47E] tabular-nums">
                    润茶 {formatDuration(activeSchedule.rinseSeconds)}
                  </span>
                )}
                {activeSchedule.infusionsSeconds.map((sec, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-lg bg-[#241D18] border border-[#3A2F27] text-xs text-[#E5D7C6] tabular-nums"
                  >
                    第{idx + 1}泡 · {formatDuration(sec)}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-[#312821] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs text-[#BFB3A6] leading-relaxed">
                {activeSchedule.rinseNote}
              </p>
              <Link
                to={`/brew/${tea.slug}?method=${activeSchedule.methodId}`}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#C88A3B] hover:bg-[#D89A4B] text-[#161210] text-sm font-semibold transition-colors shrink-0"
              >
                <Flame className="w-4 h-4" />
                <span>在茶席计时器中冲泡</span>
              </Link>
            </div>
          </section>

          {/* Overview */}
          <section className="space-y-4">
            <h2 className="font-editorial text-2xl font-semibold text-[#1F1916]">
              茶品概览
            </h2>
            <div className="space-y-4 text-[15px] leading-8 text-[#362D27]">
              {tea.overviewParagraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </section>

          {/* Terroir */}
          {tea.terroir && (
            <section className="rounded-2xl bg-[#FCF9F4] border border-[#E2D6C3] p-5 sm:p-7 space-y-4">
              <div className="flex items-center gap-2 text-xs font-medium text-[#8C3B2B]">
                <Compass className="w-4 h-4" />
                <span>产区风土 · {tea.terroir.region}</span>
              </div>
              <h2 className="font-editorial text-2xl font-semibold text-[#1F1916]">
                山场与微气候
              </h2>
              <p className="text-[15px] leading-8 text-[#362D27]">{tea.terroir.summary}</p>
              <ul className="space-y-2.5 pt-2">
                {tea.terroir.highlights.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm text-[#4B3F36] leading-relaxed"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2 w-1.5 h-1.5 rounded-full bg-[#C88A3B] shrink-0"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Subtype Comparison (Raw vs Ripe Pu-erh) */}
          {tea.subtypeComparison && tea.subtypeComparison.length > 0 && (
            <section className="space-y-4">
              <div>
                <span className="text-xs uppercase tracking-wider text-[#8C3B2B] font-medium">
                  Subtype Comparison
                </span>
                <h2 className="font-editorial text-2xl font-semibold text-[#1F1916] mt-0.5">
                  生普与熟普核心对照
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {tea.subtypeComparison.map((sub) => (
                  <div
                    key={sub.name}
                    className="rounded-2xl bg-[#FCF9F4] border border-[#E2D6C3] p-5 space-y-3"
                  >
                    <div className="border-b border-[#ECE2D3] pb-3">
                      <h3 className="font-editorial text-xl font-semibold text-[#1F1916]">
                        {sub.name}
                      </h3>
                      <p className="text-xs text-[#8C3B2B] mt-0.5">{sub.subtitle}</p>
                    </div>
                    <dl className="space-y-2.5 text-sm">
                      <div>
                        <dt className="text-xs font-medium text-[#7A6B5D]">工艺脉络</dt>
                        <dd className="text-[#2E2621] mt-0.5 leading-relaxed">{sub.craft}</dd>
                      </div>
                      <div>
                        <dt className="text-xs font-medium text-[#7A6B5D]">汤色演变</dt>
                        <dd className="text-[#2E2621] mt-0.5 leading-relaxed">{sub.liquor}</dd>
                      </div>
                      <div>
                        <dt className="text-xs font-medium text-[#7A6B5D]">风味特征</dt>
                        <dd className="text-[#2E2621] mt-0.5 leading-relaxed">{sub.flavor}</dd>
                      </div>
                      <div>
                        <dt className="text-xs font-medium text-[#7A6B5D]">陈化参考</dt>
                        <dd className="text-[#2E2621] mt-0.5 leading-relaxed">{sub.agingNote}</dd>
                      </div>
                    </dl>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Craft Steps */}
          {tea.craftSteps && tea.craftSteps.length > 0 && (
            <section className="space-y-4">
              <div>
                <span className="text-xs uppercase tracking-wider text-[#8C3B2B] font-medium">
                  Craft Process
                </span>
                <h2 className="font-editorial text-2xl font-semibold text-[#1F1916] mt-0.5">
                  传统与现代制茶工序
                </h2>
              </div>
              <ol className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {tea.craftSteps.map((cs, idx) => (
                  <li
                    key={idx}
                    className="rounded-2xl bg-[#FCF9F4] border border-[#E2D6C3] p-5 space-y-2"
                  >
                    <h3 className="font-editorial text-base font-semibold text-[#8C3B2B]">
                      {cs.step}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#3E342D]">{cs.detail}</p>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* Embedded Origin History & Milestones */}
          {tea.originHistory && (
            <section
              aria-labelledby="origin-history-heading"
              className="rounded-3xl bg-[#EFE7DA] border border-[#DECFAF] p-6 sm:p-8 space-y-6"
            >
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8C3B2B]">
                  <ScrollText className="w-4 h-4" />
                  <span>起源与历史 · Origin History</span>
                </div>
                <h2
                  id="origin-history-heading"
                  className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1F1916]"
                >
                  {tea.originHistory.title}
                </h2>
                <p className="text-xs sm:text-sm text-[#6E5D4E]">
                  {tea.originHistory.eraSummary}
                </p>
              </div>

              <div className="space-y-4 text-[15px] leading-8 text-[#362D27]">
                {tea.originHistory.paragraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              <div className="pt-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#7A6B5D] mb-4">
                  历史脉络节点
                </h3>
                <ol className="relative border-l-2 border-[#C88A3B]/60 pl-6 space-y-5">
                  {tea.originHistory.milestones.map((m, idx) => (
                    <li key={idx} className="relative">
                      <span
                        aria-hidden="true"
                        className="absolute -left-[31px] top-1.5 w-3 h-3 rounded-full bg-[#8C3B2B] ring-4 ring-[#EFE7DA]"
                      />
                      <div className="font-editorial text-sm font-semibold text-[#8C3B2B]">
                        {m.period}
                      </div>
                      <p className="text-sm text-[#2F2722] leading-relaxed mt-1">{m.event}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </section>
          )}

          {/* Continue Exploring */}
          <section className="pt-4 border-t border-[#DFD2BE]">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#7A6B5D] mb-3">
              继续阅读其他茶品志
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {otherTeas.map((other) => (
                <Link
                  key={other.slug}
                  to={`/tea/${other.slug}`}
                  className="rounded-xl bg-[#FCF9F4] border border-[#E2D6C3] hover:border-[#C88A3B] p-3.5 transition-colors"
                >
                  <div className="text-[11px] text-[#8C3B2B]">
                    {other.depth === 'monograph' ? '深度茶品志' : '茶类骨架'}
                  </div>
                  <div className="font-editorial text-sm font-semibold text-[#1F1916] mt-0.5">
                    {other.name}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
