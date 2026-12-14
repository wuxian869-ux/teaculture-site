import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Compass, Flame, Timer } from 'lucide-react'
import {
  calculateLeafGrams,
  formatDuration,
  getVesselOption,
} from '../domain/brewingEngine'
import {
  getCategoryById,
  getTeaBySlug,
  getMonographTeas,
} from '../domain/teaRepository'

const QUICK_SPEC_LABELS: Array<{
  key: keyof NonNullable<ReturnType<typeof getTeaBySlug>>['quickSpecs']
  label: string
}> = [
  { key: 'origin', label: '核心产区' },
  { key: 'altitudeOrClimate', label: '海拔与风土气候' },
  { key: 'cultivarOrMaterial', label: '茶树品种 / 原料' },
  { key: 'dryLeaf', label: '干茶形态' },
  { key: 'aroma', label: '香气特征' },
  { key: 'liquorColor', label: '汤色表现' },
  { key: 'taste', label: '滋味与口感' },
  { key: 'storage', label: '存储与陈化建议' },
  { key: 'caffeine', label: '咖啡因含量' },
]

export function TeaDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const tea = slug ? getTeaBySlug(slug) : undefined
  const [activeImageIdx, setActiveImageIdx] = useState(0)

  useEffect(() => {
    setActiveImageIdx(0)
  }, [slug])

  if (!tea) {
    return (
      <div className="max-w-3xl mx-auto px-5 sm:px-8 py-24 text-center space-y-6">
        <p className="text-xs tracking-[0.2em] uppercase text-[#8A8A82]">
          Entry Not Found
        </p>
        <h1 className="font-serif-editorial text-2xl tracking-[0.1em]">
          未找到对应的茶品志条目
        </h1>
        <Link
          to="/"
          className="inline-flex items-center gap-2 border border-[#1A1A18] px-5 py-2.5 text-xs tracking-[0.14em] hover:bg-[#1A1A18] hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>返回馆藏导览</span>
        </Link>
      </div>
    )
  }

  const category = getCategoryById(tea.categoryId)
  const gallery =
    tea.galleryImages.length > 0
      ? tea.galleryImages
      : [{ src: tea.heroImage, caption: tea.name }]
  const currentImage = gallery[activeImageIdx] ?? gallery[0]
  const isMonograph = tea.depth === 'monograph'

  const otherMonographs = getMonographTeas().filter((t) => t.slug !== tea.slug)

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId)
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <article>
      {/* Top Hero Band — Gallery White */}
      <section className="bg-white border-b border-[#E6E5E0]">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 pt-8 pb-14 sm:pt-12 sm:pb-20">
          {/* Breadcrumb */}
          <nav
            aria-label="面包屑导航"
            className="flex items-center gap-2 text-[11px] tracking-[0.12em] text-[#8A8A82] mb-8"
          >
            <Link to="/" className="hover:text-[#1A1A18] transition-colors">
              馆藏导览
            </Link>
            <span>/</span>
            {category && <span>{category.name}</span>}
            <span>/</span>
            <span className="text-[#1A1A18]">{tea.name}</span>
          </nav>

          <div className="space-y-10">
            {/* Top: Title, Tags, SuitableFor, Curator Comment, Jump to Timer (ABOVE images) */}
            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className={[
                    'text-[11px] tracking-[0.16em] px-2.5 py-1 border',
                    isMonograph
                      ? 'border-[#4A5D4E]/30 bg-[#EEF2EE] text-[#4A5D4E]'
                      : 'border-[#E6E5E0] bg-[#FAFAF8] text-[#575751]',
                  ].join(' ')}
                >
                  {isMonograph ? '深度茶品志' : `${category?.name ?? '茶品'}代表`}
                </span>
                {category && (
                  <span className="text-[11px] tracking-[0.12em] text-[#8A8A82]">
                    {category.name} · {category.fermentationLevel}
                  </span>
                )}
              </div>

              <div className="space-y-3">
                <h1 className="font-serif-editorial text-3xl sm:text-4xl font-normal tracking-[0.12em] text-[#1A1A18]">
                  {tea.name}
                </h1>
                <p className="text-xs tracking-[0.2em] uppercase text-[#8A8A82]">
                  {tea.englishName}
                </p>
                <div className="w-10 h-[1.5px] bg-[#4A5D4E] pt-0.5" />
              </div>

              <p className="text-sm sm:text-[15px] leading-[1.85] text-[#575751] max-w-3xl">
                {tea.tagline}
              </p>

              {/* Origin & Flavor Tags */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap gap-2">
                  {tea.originTags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[11px] tracking-[0.06em] px-2.5 py-1 border border-[#E6E5E0] text-[#575751]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  {tea.flavorTags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[11px] tracking-[0.06em] px-2.5 py-1 bg-[#EEF2EE]/70 text-[#4A5D4E]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                {/* Curator Comment Pull-Quote */}
                <blockquote className="lg:col-span-7 border-l-[2px] border-[#4A5D4E] pl-4 py-2 space-y-1.5 bg-[#FAFAF8] pr-4">
                  <p className="text-[10px] tracking-[0.2em] uppercase text-[#4A5D4E]">
                    Curator&apos;s Note · 编者审评短评
                  </p>
                  <p className="font-serif-editorial text-sm sm:text-[15px] leading-[1.9] text-[#1A1A18]">
                    “{tea.curatorComment}”
                  </p>
                </blockquote>

                {category?.suitableFor && (
                  <div className="lg:col-span-5 border border-[#E6E5E0] bg-[#FAFAF8] px-4 py-3 space-y-1.5 flex flex-col justify-center">
                    <p className="text-[10px] tracking-[0.2em] uppercase text-[#4A5D4E]">
                      适饮人群与场景
                    </p>
                    <p className="text-xs leading-[1.8] text-[#575751]">
                      {category.suitableFor}
                    </p>
                  </div>
                )}
              </div>

              {/* 1-Tap Jump to Brewing Timer */}
              <div className="pt-1 flex flex-wrap items-center gap-4">
                <Link
                  to={`/brew/${tea.slug}`}
                  className="inline-flex items-center gap-2.5 bg-[#1A1A18] text-white px-6 py-3 text-xs sm:text-[13px] tracking-[0.14em] hover:bg-[#4A5D4E] transition-colors"
                >
                  <Timer className="w-4 h-4 stroke-[1.6]" />
                  <span>冲泡此茶 · 启动计时器</span>
                </Link>
                <button
                  type="button"
                  onClick={() => scrollToSection('brewing-summary')}
                  className="text-xs tracking-[0.12em] text-[#575751] hover:text-[#1A1A18] underline underline-offset-4 cursor-pointer"
                >
                  查看冲泡参数速览
                </button>
              </div>
            </div>

            {/* Below: Leaf-to-Liquor Photography Gallery */}
            <div className="space-y-4">
              <figure className="space-y-3">
                <div className="aspect-[16/10] sm:aspect-[16/9] max-h-[480px] w-full overflow-hidden bg-[#F4F3EE]">
                  <img
                    src={currentImage.src}
                    alt={currentImage.caption}
                    className="w-full h-full object-cover transition-opacity duration-300"
                  />
                </div>
                <figcaption className="text-xs text-[#8A8A82] leading-relaxed flex items-center justify-between gap-4">
                  <span>{currentImage.caption}</span>
                  {gallery.length > 1 && (
                    <span className="tabular-nums shrink-0 text-[11px]">
                      {activeImageIdx + 1} / {gallery.length}
                    </span>
                  )}
                </figcaption>
              </figure>

              {gallery.length > 1 && (
                <div
                  role="tablist"
                  aria-label="切换茶叶实拍图片"
                  className="grid grid-cols-3 gap-3 max-w-xl"
                >
                  {gallery.map((img, idx) => {
                    const selected = idx === activeImageIdx
                    return (
                      <button
                        key={`${img.src}-${idx}`}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setActiveImageIdx(idx)}
                        className={[
                          'relative aspect-[4/3] overflow-hidden bg-[#F4F3EE] border transition-all cursor-pointer text-left',
                          selected
                            ? 'border-[#4A5D4E] ring-1 ring-[#4A5D4E]'
                            : 'border-[#E6E5E0] opacity-70 hover:opacity-100',
                        ].join(' ')}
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
          </div>

          {/* Chapter Jump Navigation for Monographs */}
          {isMonograph && (
            <div className="mt-10 pt-5 border-t border-[#E6E5E0] flex flex-wrap items-center gap-x-7 gap-y-2 text-xs tracking-[0.12em] text-[#575751]">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#8A8A82]">
                目录章节
              </span>
              <button
                type="button"
                onClick={() => scrollToSection('quick-specs')}
                className="hover:text-[#4A5D4E] cursor-pointer"
              >
                审评参数
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('overview')}
                className="hover:text-[#4A5D4E] cursor-pointer"
              >
                概览与风土
              </button>
              {tea.subtypeComparison && (
                <button
                  type="button"
                  onClick={() => scrollToSection('subtypes')}
                  className="hover:text-[#4A5D4E] cursor-pointer"
                >
                  生熟对比
                </button>
              )}
              {tea.craftSteps && (
                <button
                  type="button"
                  onClick={() => scrollToSection('craft')}
                  className="hover:text-[#4A5D4E] cursor-pointer"
                >
                  工艺脉络
                </button>
              )}
              {tea.originHistory && (
                <button
                  type="button"
                  onClick={() => scrollToSection('origin-history')}
                  className="hover:text-[#4A5D4E] cursor-pointer"
                >
                  起源与历史
                </button>
              )}
              <button
                type="button"
                onClick={() => scrollToSection('brewing-summary')}
                className="hover:text-[#4A5D4E] cursor-pointer"
              >
                冲泡指南
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Borderless Minimalist Quick Specs Table (Teasenz-inspired) */}
      <section
        id="quick-specs"
        className="scroll-mt-20 max-w-5xl mx-auto px-5 sm:px-8 py-14 sm:py-20"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          <div className="lg:col-span-4 space-y-2">
            <p className="text-[11px] tracking-[0.22em] uppercase text-[#4A5D4E]">
              Quick Specs · 档案参数
            </p>
            <h2 className="font-serif-editorial text-2xl font-normal tracking-[0.1em]">
              风土与审评简表
            </h2>
            <p className="text-xs leading-relaxed text-[#8A8A82] pt-1">
              以无边框键值排列干茶、汤色、香气与仓储要点，便于对照审评。
            </p>
          </div>

          <div className="lg:col-span-8">
            <dl className="divide-y divide-[#E6E5E0] border-t border-b border-[#E6E5E0]">
              {QUICK_SPEC_LABELS.map(({ key, label }) => (
                <div
                  key={key}
                  className="py-3.5 sm:py-4 grid grid-cols-1 sm:grid-cols-12 gap-1.5 sm:gap-4"
                >
                  <dt className="sm:col-span-4 text-xs tracking-[0.1em] text-[#8A8A82]">
                    {label}
                  </dt>
                  <dd className="sm:col-span-8 text-sm leading-relaxed text-[#1A1A18]">
                    {tea.quickSpecs[key]}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Editorial Body — Overview & Terroir */}
      <section
        id="overview"
        className="bg-white border-t border-[#E6E5E0] py-14 sm:py-20"
      >
        <div className="max-w-3xl mx-auto px-5 sm:px-8 space-y-14">
          {/* Overview */}
          <div className="space-y-5">
            <div className="space-y-2">
              <p className="text-[11px] tracking-[0.22em] uppercase text-[#4A5D4E]">
                Overview · 综述
              </p>
              <h2 className="font-serif-editorial text-2xl font-normal tracking-[0.1em]">
                茶品概览
              </h2>
            </div>
            <div className="space-y-4">
              {tea.overviewParagraphs.map((para, i) => (
                <p
                  key={i}
                  className="text-sm sm:text-[15px] leading-[1.95] text-[#3A3A36]"
                >
                  {para}
                </p>
              ))}
            </div>
          </div>

          {/* Terroir */}
          {tea.terroir && (
            <div className="pt-10 border-t border-[#E6E5E0] space-y-5">
              <div className="space-y-2">
                <p className="text-[11px] tracking-[0.22em] uppercase text-[#4A5D4E] inline-flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5" />
                  <span>Terroir · 产区风土</span>
                </p>
                <h2 className="font-serif-editorial text-2xl font-normal tracking-[0.1em]">
                  {tea.terroir.region}
                </h2>
              </div>
              <p className="text-sm sm:text-[15px] leading-[1.95] text-[#3A3A36]">
                {tea.terroir.summary}
              </p>
              <ul className="space-y-3 pt-2">
                {tea.terroir.highlights.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-sm leading-[1.85] text-[#575751]"
                  >
                    <span className="tabular-nums text-[11px] text-[#4A5D4E] pt-1 shrink-0">
                      0{idx + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Subtype Comparison (e.g. Raw vs Ripe Pu-erh) */}
          {tea.subtypeComparison && tea.subtypeComparison.length > 0 && (
            <div
              id="subtypes"
              className="pt-10 border-t border-[#E6E5E0] space-y-6"
            >
              <div className="space-y-2">
                <p className="text-[11px] tracking-[0.22em] uppercase text-[#4A5D4E]">
                  Subtype Comparison · 风味分野
                </p>
                <h2 className="font-serif-editorial text-2xl font-normal tracking-[0.1em]">
                  生熟脉络对照
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {tea.subtypeComparison.map((sub) => (
                  <div
                    key={sub.name}
                    className="border-t-2 border-[#4A5D4E] bg-[#FAFAF8] p-6 space-y-4"
                  >
                    <div>
                      <h3 className="font-serif-editorial text-lg tracking-[0.08em] text-[#1A1A18]">
                        {sub.name}
                      </h3>
                      <p className="text-xs text-[#4A5D4E] tracking-[0.1em] mt-1">
                        {sub.subtitle}
                      </p>
                    </div>
                    <dl className="space-y-3 text-xs leading-relaxed border-t border-[#E6E5E0] pt-4">
                      <div>
                        <dt className="text-[#8A8A82] mb-0.5">核心工艺</dt>
                        <dd className="text-[#1A1A18]">{sub.craft}</dd>
                      </div>
                      <div>
                        <dt className="text-[#8A8A82] mb-0.5">汤色表现</dt>
                        <dd className="text-[#1A1A18]">{sub.liquor}</dd>
                      </div>
                      <div>
                        <dt className="text-[#8A8A82] mb-0.5">风味特征</dt>
                        <dd className="text-[#1A1A18]">{sub.flavor}</dd>
                      </div>
                      <div>
                        <dt className="text-[#8A8A82] mb-0.5">陈化建议</dt>
                        <dd className="text-[#575751]">{sub.agingNote}</dd>
                      </div>
                    </dl>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Craft Steps */}
          {tea.craftSteps && tea.craftSteps.length > 0 && (
            <div
              id="craft"
              className="pt-10 border-t border-[#E6E5E0] space-y-6"
            >
              <div className="space-y-2">
                <p className="text-[11px] tracking-[0.22em] uppercase text-[#4A5D4E]">
                  Craftsmanship · 制茶工艺
                </p>
                <h2 className="font-serif-editorial text-2xl font-normal tracking-[0.1em]">
                  核心工序脉络
                </h2>
              </div>

              <ol className="divide-y divide-[#E6E5E0] border-y border-[#E6E5E0]">
                {tea.craftSteps.map((cs, idx) => (
                  <li
                    key={cs.step}
                    className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6"
                  >
                    <div className="sm:col-span-4 flex items-baseline gap-2.5">
                      <span className="tabular-nums text-[11px] text-[#4A5D4E]">
                        0{idx + 1}
                      </span>
                      <span className="font-medium text-sm text-[#1A1A18]">
                        {cs.step.replace(/^\d+\.\s*/, '')}
                      </span>
                    </div>
                    <p className="sm:col-span-8 text-sm leading-[1.85] text-[#575751]">
                      {cs.detail}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Embedded Origin History */}
          {tea.originHistory && (
            <div
              id="origin-history"
              className="pt-10 border-t border-[#E6E5E0] space-y-6"
            >
              <div className="space-y-2">
                <p className="text-[11px] tracking-[0.22em] uppercase text-[#4A5D4E]">
                  Origin History · 起源与历史
                </p>
                <h2 className="font-serif-editorial text-2xl font-normal tracking-[0.1em]">
                  {tea.originHistory.title}
                </h2>
                <p className="text-xs text-[#8A8A82] tracking-[0.06em]">
                  {tea.originHistory.eraSummary}
                </p>
              </div>

              <div className="space-y-4">
                {tea.originHistory.paragraphs.map((para, idx) => (
                  <p
                    key={idx}
                    className="text-sm sm:text-[15px] leading-[1.95] text-[#3A3A36]"
                  >
                    {para}
                  </p>
                ))}
              </div>

              {/* Chronological Milestones */}
              <div className="pt-4">
                <ol className="border-l border-[#D8D7D0] pl-6 space-y-6">
                  {tea.originHistory.milestones.map((m) => (
                    <li key={m.period} className="relative">
                      <span
                        className="absolute -left-[29px] top-1.5 w-2 h-2 rounded-full bg-[#4A5D4E]"
                        aria-hidden="true"
                      />
                      <p className="font-serif-editorial text-sm text-[#1A1A18] tracking-[0.06em]">
                        {m.period}
                      </p>
                      <p className="text-sm leading-[1.8] text-[#575751] mt-1">
                        {m.event}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Brewing Guide Summary + 1-Tap Jump to Timer */}
      <section
        id="brewing-summary"
        className="max-w-5xl mx-auto px-5 sm:px-8 py-14 sm:py-20"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#E6E5E0]">
          <div className="space-y-2">
            <p className="text-[11px] tracking-[0.22em] uppercase text-[#4A5D4E]">
              Brewing Guide · 冲泡参数速览
            </p>
            <h2 className="font-serif-editorial text-2xl font-normal tracking-[0.1em]">
              {tea.name} · 冲泡方式与节奏
            </h2>
          </div>
          <Link
            to={`/brew/${tea.slug}`}
            className="inline-flex items-center gap-2 bg-[#4A5D4E] text-white px-5 py-2.5 text-xs tracking-[0.14em] hover:bg-[#1A1A18] transition-colors self-start sm:self-auto"
          >
            <Timer className="w-3.5 h-3.5" />
            <span>带入计时器开始冲泡</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8">
          {tea.brewingSchedules.map((schedule) => {
            const defaultVessel = getVesselOption(schedule)
            const leafGrams = calculateLeafGrams(
              schedule.ratioGramsPer100Ml,
              defaultVessel.volumeMl,
            )

            return (
              <div
                key={schedule.methodId}
                className="bg-white border border-[#E6E5E0] p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-serif-editorial text-lg tracking-[0.08em] text-[#1A1A18]">
                      {schedule.methodName}
                    </h3>
                    <Flame className="w-4 h-4 text-[#4A5D4E] stroke-[1.5]" />
                  </div>

                  <p className="text-xs leading-relaxed text-[#575751]">
                    {schedule.shortTip}
                  </p>

                  <dl className="divide-y divide-[#E6E5E0] border-y border-[#E6E5E0] text-xs">
                    <div className="py-2.5 flex justify-between gap-2">
                      <dt className="text-[#8A8A82]">建议水温</dt>
                      <dd className="tabular-nums text-[#1A1A18] font-medium">
                        {schedule.waterTempC}℃
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-2">
                      <dt className="text-[#8A8A82]">默认茶器</dt>
                      <dd className="text-[#1A1A18]">
                        {defaultVessel.name} ({defaultVessel.volumeMl}ml)
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-2">
                      <dt className="text-[#8A8A82]">建议投茶</dt>
                      <dd className="tabular-nums text-[#4A5D4E] font-medium">
                        {leafGrams}g
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-2">
                      <dt className="text-[#8A8A82]">润茶步骤</dt>
                      <dd className="text-[#1A1A18]">
                        {schedule.rinseSeconds > 0
                          ? formatDuration(schedule.rinseSeconds)
                          : '无需洗茶'}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-2">
                      <dt className="text-[#8A8A82]">出汤节奏</dt>
                      <dd className="tabular-nums text-[#1A1A18] text-right">
                        {schedule.infusionsSeconds
                          .slice(0, 4)
                          .map((s) => formatDuration(s))
                          .join(' · ')}
                        {schedule.infusionsSeconds.length > 4 ? ' …' : ''}
                      </dd>
                    </div>
                  </dl>
                </div>

                <Link
                  to={`/brew/${tea.slug}?method=${schedule.methodId}`}
                  className="inline-flex items-center justify-between w-full border border-[#D8D7D0] px-4 py-2.5 text-xs tracking-[0.12em] text-[#1A1A18] hover:border-[#4A5D4E] hover:text-[#4A5D4E] transition-colors"
                >
                  <span>用{schedule.methodName}计时</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )
          })}
        </div>

        {/* Cross-link to other monograph */}
        {otherMonographs.length > 0 && (
          <div className="mt-14 pt-8 border-t border-[#E6E5E0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <span className="text-xs tracking-[0.14em] text-[#8A8A82]">
              延伸阅览 · 深度茶品志
            </span>
            <div className="flex flex-wrap gap-4">
              {otherMonographs.map((other) => (
                <Link
                  key={other.slug}
                  to={`/tea/${other.slug}`}
                  className="inline-flex items-center gap-2 text-sm font-serif-editorial tracking-[0.08em] text-[#1A1A18] hover:text-[#4A5D4E] transition-colors"
                >
                  <span>{other.name}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </article>
  )
}
