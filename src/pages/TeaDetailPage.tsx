import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Clock,
  Compass,
  Droplets,
  Flame,
  History,
  MapPin,
  Scale,
  Thermometer,
} from 'lucide-react'
import {
  calculateLeafGrams,
  formatDuration,
  getVesselOption,
} from '../domain/brewingEngine'
import {
  getCategoryById,
  getMonographTeas,
  getTeaBySlug,
} from '../domain/teaRepository'
import type { BrewingMethodId } from '../domain/types'

export function TeaDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const tea = slug ? getTeaBySlug(slug) : undefined

  const [activeImageIdx, setActiveImageIdx] = useState(0)
  const [selectedMethodId, setSelectedMethodId] = useState<BrewingMethodId>('gongfu')

  useEffect(() => {
    setActiveImageIdx(0)
    if (tea && tea.brewingSchedules.length > 0) {
      setSelectedMethodId(tea.brewingSchedules[0].methodId)
    }
  }, [slug, tea])

  if (!tea) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center space-y-5">
        <p className="text-xs uppercase tracking-[0.2em] text-[#A63D2F]">Not Found</p>
        <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#231F1C]">
          未找到对应的茶品条目
        </h1>
        <p className="text-sm text-[#5C5349]">
          该茶目可能尚未收录，请返回茶志总览浏览六大茶类或直接打开冲泡计时器。
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#A63D2F] text-[#FAF7F2] text-sm font-medium hover:bg-[#883024]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>返回茶志总览</span>
          </Link>
          <Link
            to="/brew"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#D4C7B4] bg-[#FFFDF9] text-sm text-[#231F1C]"
          >
            <Clock className="w-4 h-4" />
            <span>冲泡计时器</span>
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
  const activeImage = gallery[activeImageIdx] ?? gallery[0]

  const quickSpecRows: Array<{ label: string; value: string }> = [
    { label: '产区', value: tea.quickSpecs.origin },
    { label: '气候海拔', value: tea.quickSpecs.altitudeOrClimate },
    { label: '干茶', value: tea.quickSpecs.dryLeaf },
    { label: '香气', value: tea.quickSpecs.aroma },
    { label: '汤色', value: tea.quickSpecs.liquorColor },
    { label: '滋味', value: tea.quickSpecs.taste },
    { label: '原料品种', value: tea.quickSpecs.cultivarOrMaterial },
    { label: '仓储', value: tea.quickSpecs.storage },
    { label: '咖啡因', value: tea.quickSpecs.caffeine },
  ]

  const selectedSchedule =
    tea.brewingSchedules.find((s) => s.methodId === selectedMethodId) ??
    tea.brewingSchedules[0]

  const brewTargetUrl = `/brew/${tea.slug}?method=${selectedSchedule.methodId}`

  return (
    <div>
      {/* Zone 1: Warm Stone Upper Spec & Gallery Band (TeaVivre Dual-Zone Rhythm) */}
      <section className="border-b border-[#E4DBCD] bg-[#F1EBE1]/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
          {/* Breadcrumb & Depth Badge */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div className="flex items-center gap-2 text-xs text-[#82776B]">
              <Link
                to="/"
                className="inline-flex items-center gap-1 hover:text-[#A63D2F] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>茶志总览</span>
              </Link>
              <span>/</span>
              {category && <span>{category.name}</span>}
              <span>/</span>
              <span className="text-[#231F1C] font-medium">{tea.name}</span>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`px-2.5 py-1 rounded-sm text-xs font-medium ${
                  tea.depth === 'monograph'
                    ? 'bg-[#A63D2F] text-[#FAF7F2]'
                    : 'bg-[#FFFDF9] text-[#5C5349] border border-[#D4C7B4]'
                }`}
              >
                {tea.depth === 'monograph' ? '深度茶品志' : '茶类骨架'}
              </span>
              {category && (
                <span
                  className="px-2.5 py-1 rounded-sm text-xs text-[#FAF7F2]"
                  style={{ backgroundColor: category.signatureColor }}
                >
                  {category.fermentationLevel}
                </span>
              )}
            </div>
          </div>

          {/* Two-Column Editorial Overview */}
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left: Hero Image & Clickable Gallery Thumbnails */}
            <div className="lg:col-span-5 space-y-3">
              <figure className="rounded-xl overflow-hidden border border-[#E4DBCD] bg-[#FFFDF9]">
                <div className="aspect-[4/3] overflow-hidden bg-[#E7DFD2]">
                  <img
                    src={activeImage.src}
                    alt={activeImage.caption}
                    className="w-full h-full object-cover"
                  />
                </div>
                <figcaption className="px-4 py-2.5 text-xs text-[#5C5349] border-t border-[#EFE8DC] bg-[#FFFDF9]">
                  {activeImage.caption}
                </figcaption>
              </figure>

              {gallery.length > 1 && (
                <div
                  className="grid grid-cols-3 gap-2.5"
                  role="list"
                  aria-label="茶品实拍图集"
                >
                  {gallery.map((img, idx) => {
                    const isActive = idx === activeImageIdx
                    return (
                      <button
                        key={`${img.src}-${idx}`}
                        type="button"
                        onClick={() => setActiveImageIdx(idx)}
                        aria-pressed={isActive}
                        className={`group text-left rounded-lg overflow-hidden border transition-all bg-[#FFFDF9] focus:outline-none ${
                          isActive
                            ? 'border-[#A63D2F] ring-2 ring-[#A63D2F]/20'
                            : 'border-[#E4DBCD] opacity-80 hover:opacity-100 hover:border-[#C8B9A4]'
                        }`}
                      >
                        <div className="aspect-[4/3] overflow-hidden bg-[#EAE2D6]">
                          <img
                            src={img.src}
                            alt={img.caption}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <p className="px-2 py-1.5 text-[11px] text-[#5C5349] truncate">
                          {img.caption}
                        </p>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Right: Header, Tags, Quick Specs Table, Primary Brew CTA */}
            <div className="lg:col-span-7 space-y-5">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-[#82776B]">
                  {tea.englishName}
                </p>
                <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#231F1C] mt-1">
                  {tea.name}
                </h1>
                <p className="mt-2.5 text-sm sm:text-base text-[#5C5349] leading-relaxed">
                  {tea.tagline}
                </p>
              </div>

              {/* Origin & Flavor Tags */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-[#82776B] mr-1">风土标签</span>
                  {tea.originTags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-0.5 rounded-full text-xs bg-[#FFFDF9] text-[#5C5349] border border-[#DFD5C5]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-[#82776B] mr-1">感官风味</span>
                  {tea.flavorTags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-0.5 rounded-full text-xs bg-[#A63D2F]/8 text-[#A63D2F] border border-[#A63D2F]/20"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Quick Specs Structured Table */}
              <div className="rounded-xl border border-[#E4DBCD] bg-[#FFFDF9] overflow-hidden">
                <div className="px-4 py-3 border-b border-[#EFE8DC] bg-[#FAF7F2] flex items-center justify-between">
                  <h2 className="font-editorial text-sm font-semibold text-[#231F1C]">
                    快速风土与审评参数表
                  </h2>
                  <span className="text-[11px] text-[#82776B]">Quick Specs</span>
                </div>
                <dl className="divide-y divide-[#EFE8DC] text-xs sm:text-sm">
                  {quickSpecRows.map((row) => (
                    <div
                      key={row.label}
                      className="grid grid-cols-12 px-4 py-2.5 gap-2 items-baseline"
                    >
                      <dt className="col-span-3 sm:col-span-2 text-[#82776B] font-medium shrink-0">
                        {row.label}
                      </dt>
                      <dd className="col-span-9 sm:col-span-10 text-[#231F1C] leading-relaxed">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Primary 1-Tap Brew CTA */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
                <Link
                  to={brewTargetUrl}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#A63D2F] text-[#FAF7F2] text-sm font-medium hover:bg-[#883024] transition-colors shadow-xs"
                >
                  <Clock className="w-4 h-4" />
                  <span>用此茶开启冲泡计时</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <span className="text-xs text-[#82776B]">
                  已预选「{selectedSchedule.methodName}」· {selectedSchedule.waterTempC}℃
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Curator Comment Pull-Quote */}
      <section className="bg-[#FFFDF9] border-b border-[#EFE8DC]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-9 sm:py-11">
          <blockquote className="relative pl-5 sm:pl-7 border-l-[3px] border-[#A63D2F]">
            <p className="text-xs uppercase tracking-[0.18em] text-[#A63D2F] font-medium mb-2">
              编者手记 · Curator Note
            </p>
            <p className="font-editorial text-base sm:text-lg text-[#231F1C] leading-relaxed">
              “{tea.curatorComment}”
            </p>
          </blockquote>
        </div>
      </section>

      {/* Brewing Methods Comparison Section */}
      <section className="border-b border-[#E4DBCD] bg-[#FAF7F2] py-11 sm:py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[#A63D2F] font-medium mb-1">
                Brewing Methods Comparison
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#231F1C]">
                冲泡方式与参数对比
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#5C5349]">
              点击任一冲泡方式卡片选中，或直接一键载入交互式倒计时器。
            </p>
          </div>

          <div
            className={`grid gap-5 ${
              tea.brewingSchedules.length === 1
                ? 'max-w-2xl'
                : tea.brewingSchedules.length === 2
                  ? 'md:grid-cols-2'
                  : 'md:grid-cols-3'
            }`}
          >
            {tea.brewingSchedules.map((schedule) => {
              const isSelected = schedule.methodId === selectedSchedule.methodId
              const defaultVessel = getVesselOption(schedule)
              const leafGrams = calculateLeafGrams(
                schedule.ratioGramsPer100Ml,
                defaultVessel.volumeMl,
              )

              return (
                <article
                  key={schedule.methodId}
                  onClick={() => setSelectedMethodId(schedule.methodId)}
                  className={`cursor-pointer rounded-xl border p-5 flex flex-col transition-all bg-[#FFFDF9] ${
                    isSelected
                      ? 'border-[#A63D2F] ring-1 ring-[#A63D2F]/25 shadow-xs'
                      : 'border-[#E4DBCD] hover:border-[#C8B9A4]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h3 className="font-editorial text-lg font-semibold text-[#231F1C]">
                      {schedule.methodName}
                    </h3>
                    {isSelected && (
                      <span className="text-[11px] px-2 py-0.5 rounded-sm bg-[#A63D2F]/10 text-[#A63D2F] font-medium">
                        当前选中
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-[#5C5349] leading-relaxed mb-4">
                    {schedule.shortTip}
                  </p>

                  {/* Compact Metrics Grid */}
                  <div className="grid grid-cols-3 gap-2 p-3 rounded-lg bg-[#FAF7F2] border border-[#EFE8DC] text-center mb-4">
                    <div>
                      <div className="inline-flex items-center gap-0.5 text-[11px] text-[#82776B]">
                        <Thermometer className="w-3 h-3" />
                        <span>水温</span>
                      </div>
                      <div className="font-semibold text-sm text-[#231F1C] tabular-nums mt-0.5">
                        {schedule.waterTempC}℃
                      </div>
                    </div>
                    <div>
                      <div className="inline-flex items-center gap-0.5 text-[11px] text-[#82776B]">
                        <Scale className="w-3 h-3" />
                        <span>建议投茶</span>
                      </div>
                      <div className="font-semibold text-sm text-[#231F1C] tabular-nums mt-0.5">
                        {leafGrams}g
                      </div>
                    </div>
                    <div>
                      <div className="inline-flex items-center gap-0.5 text-[11px] text-[#82776B]">
                        <Droplets className="w-3 h-3" />
                        <span>参考茶器</span>
                      </div>
                      <div className="font-semibold text-sm text-[#231F1C] tabular-nums mt-0.5">
                        {defaultVessel.volumeMl}ml
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2.5 text-xs text-[#5C5349] flex-1">
                    <div>
                      <span className="font-medium text-[#231F1C]">润茶建议：</span>
                      <span>{schedule.rinseNote}</span>
                    </div>
                    <div>
                      <span className="font-medium text-[#231F1C] block mb-1.5">
                        出汤节奏：
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {schedule.rinseSeconds > 0 && (
                          <span className="px-2 py-0.5 rounded-sm bg-[#F1EBE1] text-[#82776B] tabular-nums">
                            润 {formatDuration(schedule.rinseSeconds)}
                          </span>
                        )}
                        {schedule.infusionsSeconds.map((sec, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded-sm bg-[#FAF7F2] border border-[#E4DBCD] text-[#231F1C] tabular-nums"
                          >
                            {idx + 1}泡 {formatDuration(sec)}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#EFE8DC]">
                    <Link
                      to={`/brew/${tea.slug}?method=${schedule.methodId}`}
                      onClick={(e) => e.stopPropagation()}
                      className={`w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                        isSelected
                          ? 'bg-[#A63D2F] text-[#FAF7F2] hover:bg-[#883024]'
                          : 'bg-[#F1EBE1] text-[#231F1C] hover:bg-[#E4DBCD]'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>以「{schedule.methodName}」开启计时</span>
                    </Link>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {/* Zone 2: Pure Reading Paper Long-Form Monograph Content */}
      <section className="bg-[#FFFDF9] py-12 sm:py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-12">
          {/* Overview */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#A63D2F] font-medium">
              <BookOpen className="w-3.5 h-3.5" />
              <span>茶品概览 · Overview</span>
            </div>
            <h2 className="font-editorial text-2xl font-semibold text-[#231F1C]">
              认识{tea.name}
            </h2>
            <div className="space-y-4 text-[15px] text-[#3B352F] leading-[1.9]">
              {tea.overviewParagraphs.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </div>

          {/* Terroir */}
          {tea.terroir && (
            <div className="pt-8 border-t border-[#EFE8DC] space-y-4">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#A63D2F] font-medium">
                <MapPin className="w-3.5 h-3.5" />
                <span>产区风土 · Terroir</span>
              </div>
              <h2 className="font-editorial text-2xl font-semibold text-[#231F1C]">
                {tea.terroir.region}
              </h2>
              <p className="text-[15px] text-[#3B352F] leading-[1.9]">
                {tea.terroir.summary}
              </p>
              <ul className="space-y-2.5 pt-1">
                {tea.terroir.highlights.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 p-3.5 rounded-lg bg-[#FAF7F2] border border-[#EFE8DC] text-sm text-[#3B352F] leading-relaxed"
                  >
                    <span className="w-5 h-5 rounded-full bg-[#A63D2F]/12 text-[#A63D2F] text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      {idx + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Subtype Comparison (e.g. Raw vs Ripe Pu-erh) */}
          {tea.subtypeComparison && tea.subtypeComparison.length > 0 && (
            <div className="pt-8 border-t border-[#EFE8DC] space-y-5">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#A63D2F] font-medium">
                <Compass className="w-3.5 h-3.5" />
                <span>品系分野 · Subtype Comparison</span>
              </div>
              <h2 className="font-editorial text-2xl font-semibold text-[#231F1C]">
                生茶与熟茶核心差异
              </h2>
              <div className="grid sm:grid-cols-2 gap-5">
                {tea.subtypeComparison.map((sub) => (
                  <div
                    key={sub.name}
                    className="rounded-xl border border-[#E4DBCD] bg-[#FAF7F2] p-5 space-y-3"
                  >
                    <div className="pb-3 border-b border-[#E4DBCD]">
                      <h3 className="font-editorial text-lg font-semibold text-[#231F1C]">
                        {sub.name}
                      </h3>
                      <p className="text-xs text-[#A63D2F] mt-0.5">{sub.subtitle}</p>
                    </div>
                    <dl className="space-y-2.5 text-xs sm:text-sm">
                      <div>
                        <dt className="text-[#82776B] font-medium">工艺路径</dt>
                        <dd className="text-[#231F1C] mt-0.5 leading-relaxed">{sub.craft}</dd>
                      </div>
                      <div>
                        <dt className="text-[#82776B] font-medium">汤色表现</dt>
                        <dd className="text-[#231F1C] mt-0.5 leading-relaxed">{sub.liquor}</dd>
                      </div>
                      <div>
                        <dt className="text-[#82776B] font-medium">风味口感</dt>
                        <dd className="text-[#231F1C] mt-0.5 leading-relaxed">{sub.flavor}</dd>
                      </div>
                      <div>
                        <dt className="text-[#82776B] font-medium">陈化节点</dt>
                        <dd className="text-[#231F1C] mt-0.5 leading-relaxed">{sub.agingNote}</dd>
                      </div>
                    </dl>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Craft Steps */}
          {tea.craftSteps && tea.craftSteps.length > 0 && (
            <div className="pt-8 border-t border-[#EFE8DC] space-y-5">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#A63D2F] font-medium">
                <Flame className="w-3.5 h-3.5" />
                <span>制茶工艺 · Craft Process</span>
              </div>
              <h2 className="font-editorial text-2xl font-semibold text-[#231F1C]">
                核心工序脉络
              </h2>
              <ol className="space-y-4">
                {tea.craftSteps.map((item, idx) => (
                  <li
                    key={idx}
                    className="rounded-lg border border-[#EFE8DC] bg-[#FAF7F2] p-4 sm:p-5"
                  >
                    <h3 className="font-editorial text-base font-semibold text-[#231F1C]">
                      {item.step}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#5C5349] leading-relaxed">
                      {item.detail}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Embedded Origin History (茶船古道 / 茶马古道) */}
          {tea.originHistory && (
            <div className="pt-8 border-t border-[#EFE8DC] space-y-5">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#A63D2F] font-medium">
                <History className="w-3.5 h-3.5" />
                <span>起源与历史 · Origin History</span>
              </div>
              <div>
                <h2 className="font-editorial text-2xl sm:text-[26px] font-semibold text-[#231F1C]">
                  {tea.originHistory.title}
                </h2>
                <p className="text-xs sm:text-sm text-[#82776B] mt-1.5">
                  {tea.originHistory.eraSummary}
                </p>
              </div>

              <div className="space-y-4 text-[15px] text-[#3B352F] leading-[1.9]">
                {tea.originHistory.paragraphs.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>

              {/* Historical Milestones Timeline */}
              <div className="pt-3">
                <h3 className="font-editorial text-base font-semibold text-[#231F1C] mb-4">
                  历史演进节点
                </h3>
                <ol className="relative border-l border-[#D8CBB8] ml-2 space-y-5">
                  {tea.originHistory.milestones.map((m, idx) => (
                    <li key={idx} className="pl-6 relative">
                      <span
                        aria-hidden="true"
                        className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#A63D2F] ring-4 ring-[#FFFDF9]"
                      />
                      <div className="font-editorial text-sm font-semibold text-[#A63D2F]">
                        {m.period}
                      </div>
                      <p className="mt-1 text-sm text-[#3B352F] leading-relaxed">
                        {m.event}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          )}

          {/* Category Skeleton Editorial Note */}
          {tea.depth === 'skeleton' && (
            <div className="rounded-xl border border-[#E4DBCD] bg-[#FAF7F2] p-5 sm:p-6 space-y-3">
              <div className="text-xs font-medium text-[#A63D2F]">
                茶类骨架说明 · Category Skeleton
              </div>
              <p className="text-sm text-[#5C5349] leading-relaxed">
                本条目为「{category?.name ?? '该茶类'}」建立基础审评与标准冲泡骨架，已可直接进入冲泡计时器使用。若想体验包含产区风土、制茶工序与历史脉络的完整专题，推荐阅读本期两篇深度茶品志：
              </p>
              <div className="flex flex-wrap gap-2.5 pt-1">
                {getMonographTeas().map((m) => (
                  <Link
                    key={m.slug}
                    to={`/tea/${m.slug}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#FFFDF9] border border-[#D4C7B4] text-xs font-medium text-[#231F1C] hover:border-[#A63D2F] hover:text-[#A63D2F] transition-colors"
                  >
                    <span>{m.name}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Bottom Brew CTA Strip */}
          <div className="pt-8 border-t border-[#EFE8DC] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-editorial text-lg font-semibold text-[#231F1C]">
                准备好冲泡一壶{tea.name}了吗？
              </h3>
              <p className="text-xs text-[#82776B] mt-0.5">
                一键带入水温、投茶比例与逐泡递增时间，支持手机单手操作。
              </p>
            </div>
            <Link
              to={brewTargetUrl}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#A63D2F] text-[#FAF7F2] text-sm font-medium hover:bg-[#883024] transition-colors shrink-0"
            >
              <Clock className="w-4 h-4" />
              <span>用此茶开启冲泡计时</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
