import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Flame, Droplets, Timer } from 'lucide-react'
import {
  brandSignature,
  getCategoryById,
  getMonographTeas,
  getSkeletonTeas,
  getTeaBySlug,
  teaCategories,
} from '../domain/teaRepository'

type FermentationFilter = 'all' | 'light' | 'semi' | 'deep'

const FERMENTATION_FILTERS: Array<{
  id: FermentationFilter
  label: string
  rangeNote: string
}> = [
  { id: 'all', label: '全部六大茶类', rangeNote: '0% – 90%' },
  { id: 'light', label: '不发酵 · 轻发酵', rangeNote: '绿 / 白 / 黄' },
  { id: 'semi', label: '半发酵', rangeNote: '青茶（乌龙）' },
  { id: 'deep', label: '全发酵 · 后发酵', rangeNote: '红茶 / 黑茶' },
]

export function HomePage() {
  const [filter, setFilter] = useState<FermentationFilter>('all')

  const monographs = useMemo(() => getMonographTeas(), [])
  const skeletons = useMemo(() => getSkeletonTeas(), [])

  const filteredCategories = useMemo(() => {
    return teaCategories.filter((cat) => {
      if (filter === 'all') return true
      if (filter === 'light') return cat.fermentationPercent <= 20
      if (filter === 'semi')
        return cat.fermentationPercent > 20 && cat.fermentationPercent <= 70
      return cat.fermentationPercent > 70
    })
  }, [filter])

  return (
    <div>
      {/* Compact Editorial Masthead */}
      <section className="bg-white border-b border-[#E6E5E0]">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 py-8 sm:py-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="flex items-center gap-3">
                <div className="w-8 h-[1.5px] bg-[#4A5D4E]" />
                <p className="text-[11px] tracking-[0.22em] uppercase text-[#4A5D4E]">
                  {brandSignature.englishName} · 纯科普茶文化志
                </p>
              </div>
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <h1 className="font-serif-editorial text-3xl sm:text-4xl font-normal tracking-[0.14em] text-[#1A1A18]">
                  {brandSignature.name}
                </h1>
                <p className="font-serif-editorial text-base sm:text-lg text-[#4A5D4E] tracking-[0.1em]">
                  {brandSignature.slogan}
                </p>
              </div>
              <p className="text-sm leading-[1.8] text-[#575751]">
                梳理中国六大茶类的风土、工艺与古道流转。本期深度呈现岭南
                <span className="text-[#1A1A18]">梧州六堡茶</span>与西南
                <span className="text-[#1A1A18]">云南普洱茶</span>
                专题茶品志，并附交互式冲泡计时器。
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/brew"
                className="inline-flex items-center gap-2 bg-[#1A1A18] text-white px-5 py-2.5 text-xs sm:text-[13px] tracking-[0.12em] hover:bg-[#4A5D4E] transition-colors"
              >
                <Timer className="w-4 h-4 stroke-[1.6]" />
                <span>进入冲泡计时器</span>
              </Link>
              <button
                type="button"
                onClick={() =>
                  document
                    .getElementById('categories')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }
                className="inline-flex items-center gap-1.5 border border-[#D8D7D0] px-4 py-2.5 text-xs sm:text-[13px] tracking-[0.12em] text-[#1A1A18] hover:border-[#1A1A18] transition-colors cursor-pointer"
              >
                <span>六大茶类</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[1.6]" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Monographs Spotlight */}
      <section
        id="monographs"
        className="max-w-5xl mx-auto px-5 sm:px-8 pt-10 pb-16 sm:pt-12 sm:pb-20"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E6E5E0]">
          <div className="space-y-1.5">
            <p className="text-[11px] tracking-[0.24em] uppercase text-[#4A5D4E]">
              Featured Monographs · 本期深度专题
            </p>
            <h2 className="font-serif-editorial text-2xl sm:text-3xl font-normal tracking-[0.12em]">
              深度茶品志
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#575751] max-w-sm leading-relaxed">
            聚焦黑茶脉络中的两座高峰，完整收录产区风土、核心工艺、古道历史与三类冲泡曲线。
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-10 pt-8">
          {monographs.map((tea, idx) => (
            <article
              key={tea.slug}
              className="group flex flex-col justify-between bg-white border border-[#E6E5E0] transition-colors hover:border-[#4A5D4E]/60"
            >
              <div>
                <Link
                  to={`/tea/${tea.slug}`}
                  className="block aspect-[16/10] overflow-hidden bg-[#F4F3EE]"
                >
                  <img
                    src={tea.heroImage}
                    alt={tea.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </Link>

                <div className="p-6 sm:p-8 space-y-4">
                  <div className="flex items-center justify-between gap-2 text-[11px] tracking-[0.16em]">
                    <span className="text-[#4A5D4E] bg-[#EEF2EE] px-2.5 py-0.5">
                      深度茶品志 · NO.0{idx + 1}
                    </span>
                    <span className="uppercase text-[#8A8A82]">
                      {tea.englishName}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <Link to={`/tea/${tea.slug}`} className="block">
                      <h3 className="font-serif-editorial text-2xl tracking-[0.1em] text-[#1A1A18] group-hover:text-[#4A5D4E] transition-colors">
                        {tea.name}
                      </h3>
                    </Link>
                    <p className="text-sm leading-relaxed text-[#575751]">
                      {tea.tagline}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {tea.originTags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="text-[11px] tracking-[0.06em] text-[#575751] border border-[#E6E5E0] px-2 py-0.5"
                      >
                        {tag}
                      </span>
                    ))}
                    {tea.flavorTags.slice(0, 2).map((tag) => (
                      <span
                        key={tag}
                        className="text-[11px] tracking-[0.06em] text-[#4A5D4E] bg-[#FAFAF8] border border-[#E6E5E0] px-2 py-0.5"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <blockquote className="text-xs leading-[1.85] text-[#575751] border-l border-[#4A5D4E]/50 pl-3.5 pt-0.5">
                    {tea.curatorComment}
                  </blockquote>
                </div>
              </div>

              <div className="px-6 sm:px-8 py-4 border-t border-[#E6E5E0] flex items-center justify-between gap-4 bg-[#FAFAF8]/60">
                <Link
                  to={`/tea/${tea.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs tracking-[0.14em] text-[#1A1A18] hover:text-[#4A5D4E] transition-colors font-medium"
                >
                  <span>阅读完整茶品志</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to={`/brew/${tea.slug}`}
                  className="inline-flex items-center gap-1 text-xs tracking-[0.12em] text-[#4A5D4E] hover:underline"
                >
                  <Timer className="w-3.5 h-3.5" />
                  <span>一键冲泡</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Six Traditional Tea Categories — Fermentation Spectrum Index */}
      <section id="categories" className="bg-white border-y border-[#E6E5E0]">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E6E5E0]">
            <div className="space-y-2">
              <p className="text-[11px] tracking-[0.24em] uppercase text-[#4A5D4E]">
                Six Tea Categories · 发酵度谱系
              </p>
              <h2 className="font-serif-editorial text-2xl sm:text-3xl font-normal tracking-[0.12em]">
                中国六大茶类总览
              </h2>
            </div>

            {/* Fermentation Filter Bar */}
            <div
              role="group"
              aria-label="按发酵程度筛选茶类"
              className="flex flex-wrap gap-2"
            >
              {FERMENTATION_FILTERS.map((item) => {
                const active = filter === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFilter(item.id)}
                    className={[
                      'px-3 py-1.5 text-xs tracking-[0.08em] border transition-colors cursor-pointer',
                      active
                        ? 'border-[#4A5D4E] bg-[#4A5D4E] text-white'
                        : 'border-[#E6E5E0] text-[#575751] hover:border-[#1A1A18] hover:text-[#1A1A18]',
                    ].join(' ')}
                  >
                    {item.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="divide-y divide-[#E6E5E0]">
            {filteredCategories.map((cat) => {
              const linkedTeas = cat.featuredTeaSlugs
                .map((slug) => getTeaBySlug(slug))
                .filter((t): t is NonNullable<typeof t> => Boolean(t))

              return (
                <div
                  key={cat.id}
                  className="py-8 sm:py-10 grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-start"
                >
                  {/* Thumbnail + Category Title */}
                  <div className="md:col-span-4 flex items-start gap-4">
                    <div className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 overflow-hidden bg-[#F4F3EE]">
                      <img
                        src={cat.coverImage}
                        alt={cat.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: cat.signatureColor }}
                          aria-hidden="true"
                        />
                        <h3 className="font-serif-editorial text-xl tracking-[0.08em] text-[#1A1A18]">
                          {cat.name}
                        </h3>
                      </div>
                      <p className="text-[11px] tracking-[0.16em] uppercase text-[#8A8A82]">
                        {cat.englishName}
                      </p>
                      <p className="text-xs text-[#4A5D4E] pt-0.5">
                        {cat.fermentationLevel}
                      </p>
                    </div>
                  </div>

                  {/* Summary + Fermentation Spectrum Bar */}
                  <div className="md:col-span-5 space-y-3">
                    <p className="text-sm leading-[1.85] text-[#575751]">
                      {cat.summary}
                    </p>
                    <div className="flex items-center gap-3 pt-1">
                      <span className="text-[11px] text-[#8A8A82] shrink-0">
                        茶性：{cat.nature}
                      </span>
                    </div>
                    <p className="text-xs leading-[1.75] text-[#4A5D4E] bg-[#FAFAF8] border-l-2 border-[#4A5D4E]/45 pl-3 py-1.5">
                      <span className="font-medium text-[#1A1A18]">适饮提示：</span>
                      {cat.suitableFor}
                    </p>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[10px] tracking-[0.1em] text-[#8A8A82]">
                        <span>发酵度参考</span>
                        <span className="tabular-nums">
                          {cat.fermentationPercent}%
                        </span>
                      </div>
                      <div className="h-[2px] w-full bg-[#ECEBE6] overflow-hidden">
                        <div
                          className="h-full transition-all duration-500"
                          style={{
                            width: `${Math.max(4, cat.fermentationPercent)}%`,
                            backgroundColor: cat.signatureColor,
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Linked Entries */}
                  <div className="md:col-span-3 flex flex-col items-start md:items-end gap-2">
                    <span className="text-[10px] tracking-[0.18em] uppercase text-[#8A8A82]">
                      收录条目
                    </span>
                    <div className="flex flex-wrap md:flex-col md:items-end gap-2">
                      {linkedTeas.map((tea) => (
                        <Link
                          key={tea.slug}
                          to={`/tea/${tea.slug}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs tracking-[0.08em] border border-[#E6E5E0] hover:border-[#4A5D4E] hover:text-[#4A5D4E] transition-colors bg-[#FAFAF8]"
                        >
                          <span>{tea.name}</span>
                          {tea.depth === 'monograph' && (
                            <span className="text-[10px] text-[#4A5D4E]">专题</span>
                          )}
                          <ArrowUpRight className="w-3 h-3 text-[#8A8A82]" />
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Representative Teas Quick Gallery */}
      <section className="max-w-5xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#E6E5E0]">
          <div className="space-y-2">
            <p className="text-[11px] tracking-[0.24em] uppercase text-[#8A8A82]">
              Representative Teas · 茶类代表名茶
            </p>
            <h2 className="font-serif-editorial text-xl sm:text-2xl font-normal tracking-[0.12em]">
              其余五大茶类代表
            </h2>
          </div>
          <p className="text-xs text-[#575751]">
            均已内置审评参数与基准冲泡节奏，点击可阅览并直接启用计时器。
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5 pt-8">
          {skeletons.map((tea) => {
            const cat = getCategoryById(tea.categoryId)
            return (
              <Link
                key={tea.slug}
                to={`/tea/${tea.slug}`}
                className="group bg-white border border-[#E6E5E0] hover:border-[#4A5D4E] transition-colors flex flex-col"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#F4F3EE]">
                  <img
                    src={tea.heroImage}
                    alt={tea.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                  <div>
                    <p className="text-[10px] tracking-[0.14em] text-[#4A5D4E] mb-1">
                      {cat?.name ?? '中国名茶'}
                    </p>
                    <h3 className="font-serif-editorial text-base tracking-[0.08em] text-[#1A1A18] group-hover:text-[#4A5D4E] transition-colors">
                      {tea.name}
                    </h3>
                  </div>
                  <p className="text-[11px] text-[#575751] line-clamp-2 leading-relaxed">
                    {tea.flavorTags.slice(0, 3).join(' · ')}
                  </p>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Brewing Guide Studio Invitation */}
      <section className="max-w-5xl mx-auto px-5 sm:px-8 pb-4">
        <div className="bg-[#F4F3EE] border border-[#E6E5E0] p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <p className="text-[11px] tracking-[0.24em] uppercase text-[#4A5D4E]">
              Interactive Brewing Timer · 交互式冲泡指南
            </p>
            <h2 className="font-serif-editorial text-2xl sm:text-3xl font-normal tracking-[0.1em]">
              静候出汤：手机端单手冲泡计时器
            </h2>
            <p className="text-sm leading-[1.85] text-[#575751]">
              根据所选茶叶、冲泡方式与茶器容量自动换算建议投茶克重，内置润茶提醒与逐泡递增计时。
            </p>
            <div className="flex flex-wrap gap-6 pt-2 text-xs text-[#575751]">
              <span className="inline-flex items-center gap-1.5">
                <Droplets className="w-3.5 h-3.5 text-[#4A5D4E]" />
                功夫泡（盖碗 / 紫砂）
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Timer className="w-3.5 h-3.5 text-[#4A5D4E]" />
                闷泡法（保温杯 / 焖茶壶）
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-[#4A5D4E]" />
                煮茶法（陶壶 / 玻璃壶）
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end">
            <Link
              to="/brew/liubao"
              className="w-full sm:w-auto lg:w-64 inline-flex items-center justify-between bg-[#1A1A18] text-white px-5 py-3.5 text-xs tracking-[0.14em] hover:bg-[#4A5D4E] transition-colors"
            >
              <span>冲泡 · 梧州六堡茶</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/brew/puerh"
              className="w-full sm:w-auto lg:w-64 inline-flex items-center justify-between bg-white border border-[#D8D7D0] text-[#1A1A18] px-5 py-3.5 text-xs tracking-[0.14em] hover:border-[#4A5D4E] hover:text-[#4A5D4E] transition-colors"
            >
              <span>冲泡 · 云南普洱茶</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
