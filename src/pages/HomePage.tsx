import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Flame, Compass, Sparkles, Clock } from 'lucide-react'
import {
  brandSignature,
  getMonographTeas,
  getSkeletonTeas,
  getTeaBySlug,
  teaCategories,
} from '../domain/teaRepository'
import type { TeaCategoryId } from '../domain/types'

export function HomePage() {
  const monographs = getMonographTeas()
  const skeletons = getSkeletonTeas()
  const [highlightedCategory, setHighlightedCategory] = useState<TeaCategoryId | 'all'>('all')

  const orderedSpectrum = [...teaCategories].sort(
    (a, b) => a.fermentationPercent - b.fermentationPercent,
  )

  return (
    <div>
      {/* Atmospheric Walnut-Ink Hero */}
      <section className="relative overflow-hidden bg-[#161210] text-[#F5EFE6] border-b border-[#342A23]">
        <div className="absolute inset-0 pointer-events-none">
          <img
            src="./images/teas/hero-tea.jpg"
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover opacity-25 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#161210]/85 via-[#161210]/80 to-[#161210]" />
        </div>

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 pt-12 pb-14 sm:pt-16 sm:pb-18">
          <div className="max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#27201B]/90 border border-[#4F4238] text-xs text-[#E2AB5E]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{brandSignature.name} · {brandSignature.slogan}</span>
            </div>
            <h1 className="font-editorial text-3xl sm:text-5xl font-semibold tracking-tight leading-tight text-[#FCF8F0]">
              夜读陈茶，一席温润
            </h1>
            <p className="text-sm sm:text-base leading-relaxed text-[#CFC4B7]">
              以纯粹茶学视角梳理中国六大茶类发酵谱系；本期深耕岭南「梧州六堡茶」与西南「云南普洱茶」两篇专题茶品志，并内置低眩光夜席冲泡计时器，伴你于沸水壶旁从容出汤。
            </p>
          </div>

          {/* Dual Dark-Tea Monograph Spotlights */}
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-5">
            {monographs.map((tea) => (
              <article
                key={tea.slug}
                className="group rounded-2xl bg-[#1F1915]/95 border border-[#3A2F27] hover:border-[#C88A3B]/70 overflow-hidden transition-colors flex flex-col"
              >
                <Link to={`/tea/${tea.slug}`} className="relative block h-48 sm:h-52 overflow-hidden">
                  <img
                    src={tea.heroImage}
                    alt={tea.name}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1F1915] via-[#1F1915]/25 to-transparent" />
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#6B2D1F]/90 text-[#F8E7CE] border border-[#A84A36]/60">
                      深度茶品志
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] bg-[#161210]/75 text-[#E2AB5E] border border-[#4F4238]">
                      后发酵黑茶
                    </span>
                  </div>
                  <div className="absolute bottom-3 left-4 right-4">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#D7C4AC]">
                      {tea.englishName}
                    </p>
                    <h2 className="font-editorial text-2xl font-semibold text-[#FCF8F0]">
                      {tea.name}
                    </h2>
                  </div>
                </Link>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <p className="text-sm text-[#D6CBBF] leading-relaxed">{tea.tagline}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {tea.flavorTags.slice(0, 4).map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 rounded bg-[#2A221C] text-[#D8B47E] text-xs border border-[#3E3229]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#312821] flex items-center justify-between gap-3">
                    <Link
                      to={`/tea/${tea.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#E2AB5E] hover:text-[#F5D293] transition-colors"
                    >
                      <span>阅读茶品志与起源史</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      to={`/brew/${tea.slug}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#2B221B] hover:bg-[#3A2E24] border border-[#5B452A] text-xs font-medium text-[#F5EFE6] transition-colors"
                    >
                      <Flame className="w-3.5 h-3.5 text-[#E2AB5E]" />
                      <span>立即冲泡</span>
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Tea-Table Brewing Cockpit Launchpad */}
          <div className="mt-6 rounded-2xl bg-[#221B17] border border-[#45362B] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#2F251E] border border-[#664A27] flex items-center justify-center shrink-0 text-[#E2AB5E]">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-editorial text-base sm:text-lg font-semibold text-[#FCF8F0]">
                  茶席交互冲泡计时器
                </h2>
                <p className="text-xs sm:text-sm text-[#BFB3A6] mt-0.5">
                  专为煮水茶桌设计的低眩光单手界面 · 支持功夫泡（含润茶与多泡递增）、闷泡法与煮茶法，按茶器容量自动换算投茶量。
                </p>
              </div>
            </div>
            <Link
              to="/brew"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#C88A3B] hover:bg-[#D89A4B] text-[#161210] text-sm font-semibold transition-colors shrink-0"
            >
              <Flame className="w-4 h-4" />
              <span>进入茶席计时</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Warm Linen Reading Surface: Six Tea Categories Atlas */}
      <section className="bg-[#F6F0E6] text-[#1F1916] py-14 sm:py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-medium tracking-wider uppercase text-[#8C3B2B]">
                <Compass className="w-3.5 h-3.5" />
                <span>Six Traditional Tea Categories</span>
              </div>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1F1916] mt-1">
                中国六大茶类发酵图谱
              </h2>
            </div>
            <p className="text-sm text-[#5E5248] max-w-md">
              由不发酵的清鲜绿茶至微生物转化的醇厚黑茶，点击下方发酵光谱可聚焦对应茶类。
            </p>
          </div>

          {/* Interactive Fermentation Spectrum Bar */}
          <div className="mb-8 rounded-2xl bg-[#FCF9F4] border border-[#E2D6C3] p-4 sm:p-5">
            <div className="flex items-center justify-between text-xs text-[#6B5D51] mb-3">
              <span>0% 不发酵 · 清凉鲜爽</span>
              <span className="font-medium text-[#8C3B2B]">发酵与氧化光谱</span>
              <span>90% 后发酵 · 温润陈醇</span>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-7 gap-2">
              <button
                type="button"
                onClick={() => setHighlightedCategory('all')}
                className={`px-3 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                  highlightedCategory === 'all'
                    ? 'bg-[#1F1916] text-[#F5EFE6] border-[#1F1916]'
                    : 'bg-[#F6F0E6] text-[#544840] border-[#DFD2BE] hover:border-[#B7A389]'
                }`}
              >
                全部六类
              </button>
              {orderedSpectrum.map((cat) => {
                const active = highlightedCategory === cat.id
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setHighlightedCategory(active ? 'all' : cat.id)}
                    className={`px-2.5 py-2 rounded-xl text-left border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1F1916] text-[#FCF9F4] border-[#1F1916]'
                        : 'bg-[#F6F0E6] text-[#2A221D] border-[#DFD2BE] hover:border-[#B7A389]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: cat.signatureColor }}
                      />
                      <span className="text-xs font-semibold truncate">{cat.name.replace('（乌龙茶）', '')}</span>
                    </div>
                    <div
                      className={`text-[11px] tabular-nums mt-0.5 ${
                        active ? 'text-[#E2AB5E]' : 'text-[#6E6054]'
                      }`}
                    >
                      约 {cat.fermentationPercent}%
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Six Tea Categories Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {teaCategories.map((category) => {
              const isDimmed =
                highlightedCategory !== 'all' && highlightedCategory !== category.id
              const featuredTeas = category.featuredTeaSlugs
                .map((slug) => getTeaBySlug(slug))
                .filter((t): t is NonNullable<typeof t> => Boolean(t))

              return (
                <article
                  key={category.id}
                  className={`rounded-2xl bg-[#FCF9F4] border border-[#E2D6C3] overflow-hidden flex flex-col transition-opacity ${
                    isDimmed ? 'opacity-45' : 'opacity-100'
                  }`}
                >
                  <div className="relative h-36 overflow-hidden bg-[#EAE0D0]">
                    <img
                      src={category.coverImage}
                      alt={category.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1D1714]/80 via-[#1D1714]/20 to-transparent" />
                    <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2 text-[#FCF9F4]">
                      <div>
                        <p className="text-[11px] uppercase tracking-wider text-[#E5D7C6]">
                          {category.englishName}
                        </p>
                        <h3 className="font-editorial text-xl font-semibold">{category.name}</h3>
                      </div>
                      <span
                        className="px-2 py-0.5 rounded text-[11px] font-medium tabular-nums bg-[#161210]/75 text-[#E2AB5E] border border-[#5B452A]"
                      >
                        {category.fermentationPercent}%
                      </span>
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#8C3B2B]">
                          {category.fermentationLevel}
                        </span>
                        <span className="text-[#6E6054]">{category.nature}</span>
                      </div>
                      {/* Fermentation progress bar */}
                      <div className="h-1.5 rounded-full bg-[#EAE0D0] overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.max(category.fermentationPercent, 6)}%`,
                            backgroundColor: category.signatureColor,
                          }}
                        />
                      </div>
                      <p className="text-xs leading-relaxed text-[#4E433B] pt-1">
                        {category.summary}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#ECE2D3] flex flex-wrap gap-2">
                      {featuredTeas.map((tea) => (
                        <Link
                          key={tea.slug}
                          to={`/tea/${tea.slug}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F1EAE0] hover:bg-[#E7DCCB] text-xs font-medium text-[#2A221D] transition-colors"
                        >
                          <span>{tea.name}</span>
                          <span className="text-[10px] text-[#8C3B2B]">
                            {tea.depth === 'monograph' ? '深度志' : '骨架'}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {/* Five Category Skeletons Shelf */}
      <section className="bg-[#EFE7DA] text-[#1F1916] py-12 sm:py-14 border-t border-[#DFD2BE]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
            <div>
              <span className="text-xs font-medium tracking-wider uppercase text-[#756455]">
                Category Skeletons · 基础架构条目
              </span>
              <h2 className="font-editorial text-2xl font-semibold text-[#1F1916] mt-1">
                其余五大茶类代表骨架
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#5E5248]">
              均已内置标准审评参数与冲泡节奏，可随时查阅或直接带入茶席计时器。
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {skeletons.map((tea) => {
              const primarySchedule = tea.brewingSchedules[0]
              return (
                <div
                  key={tea.slug}
                  className="rounded-xl bg-[#FCF9F4] border border-[#E0D3BF] p-4 flex flex-col justify-between gap-3 hover:border-[#B69B74] transition-colors"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-1">
                      <span className="px-2 py-0.5 rounded bg-[#EFE7DA] text-[#6E5E4F] text-[11px] font-medium">
                        茶类骨架
                      </span>
                      <span className="text-[11px] tabular-nums text-[#8C3B2B] font-medium">
                        {primarySchedule.waterTempC}℃
                      </span>
                    </div>
                    <h3 className="font-editorial text-base font-semibold text-[#1F1916]">
                      <Link to={`/tea/${tea.slug}`} className="hover:text-[#8C3B2B] transition-colors">
                        {tea.name}
                      </Link>
                    </h3>
                    <p className="text-xs text-[#6B5D51] line-clamp-2 leading-relaxed">
                      {tea.quickSpecs.origin}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-[#EFE7DA] flex items-center justify-between text-xs">
                    <Link
                      to={`/tea/${tea.slug}`}
                      className="font-medium text-[#2A221D] hover:text-[#8C3B2B] transition-colors"
                    >
                      查看条目
                    </Link>
                    <Link
                      to={`/brew/${tea.slug}`}
                      className="inline-flex items-center gap-1 text-[#8C3B2B] hover:text-[#6B2D1F] font-medium transition-colors"
                    >
                      <Flame className="w-3 h-3" />
                      <span>冲泡</span>
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>
    </div>
  )
}
