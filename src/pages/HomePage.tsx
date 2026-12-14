import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, Clock, Flame, Layers, Sparkles } from 'lucide-react'
import {
  brandSignature,
  getMonographTeas,
  getSkeletonTeas,
  getTeaBySlug,
  teaCategories,
} from '../domain/teaRepository'

export function HomePage() {
  const monographs = getMonographTeas()
  const skeletons = getSkeletonTeas()

  // Sort categories by fermentationPercent ascending for the visual fermentation spectrum
  const spectrumCategories = [...teaCategories].sort(
    (a, b) => a.fermentationPercent - b.fermentationPercent,
  )

  return (
    <div>
      {/* Editorial Masthead Hero */}
      <section className="border-b border-[#E4DBCD] bg-[#F1EBE1]/65">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 lg:py-16">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 text-xs tracking-[0.16em] text-[#A63D2F] font-medium">
                <span className="w-5 h-[1.5px] bg-[#A63D2F]" />
                <span>中国茶文化科普图鉴 · 冲泡手记</span>
              </div>

              <h1 className="font-editorial text-3xl sm:text-4xl lg:text-[44px] font-semibold leading-[1.22] text-[#231F1C] tracking-tight">
                {brandSignature.name}
                <span className="block text-xl sm:text-2xl font-normal text-[#5C5349] mt-2">
                  {brandSignature.slogan}
                </span>
              </h1>

              <p className="text-sm sm:text-base text-[#5C5349] leading-relaxed max-w-2xl">
                系统梳理中国六大传统茶类的发酵脉络与风土审评。首期深度聚焦黑茶双璧——
                <strong className="font-medium text-[#231F1C]">梧州六堡茶</strong>与
                <strong className="font-medium text-[#231F1C]">云南普洱茶</strong>
                ，并配备支持功夫泡、闷泡法与煮茶法的移动端交互冲泡计时器。
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/brew"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#A63D2F] text-[#FAF7F2] text-sm font-medium hover:bg-[#883024] transition-colors shadow-xs"
                >
                  <Clock className="w-4 h-4" />
                  <span>开启交互式冲泡计时</span>
                </Link>
                <Link
                  to="/tea/liubao"
                  className="inline-flex items-center gap-1.5 px-4 py-3 rounded-lg border border-[#D4C7B4] bg-[#FFFDF9] text-[#231F1C] text-sm font-medium hover:border-[#A63D2F] hover:text-[#A63D2F] transition-colors"
                >
                  <span>精读梧州六堡茶</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to="/tea/puerh"
                  className="inline-flex items-center gap-1.5 px-4 py-3 rounded-lg border border-[#D4C7B4] bg-[#FFFDF9] text-[#231F1C] text-sm font-medium hover:border-[#A63D2F] hover:text-[#A63D2F] transition-colors"
                >
                  <span>精读云南普洱茶</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <figure className="relative rounded-xl overflow-hidden border border-[#E4DBCD] bg-[#FFFDF9] shadow-sm">
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src="./images/teas/hero-tea.jpg"
                    alt="茶席器皿与热汤冲泡氛围"
                    className="w-full h-full object-cover"
                  />
                </div>
                <figcaption className="px-4 py-3 bg-[#FFFDF9] border-t border-[#E4DBCD] flex items-center justify-between text-xs text-[#82776B]">
                  <span>六大茶类 · 2 篇深度茶品志 · 5 篇茶类骨架</span>
                  <span className="font-editorial text-[#A63D2F]">纯粹科普</span>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Deep-Dive Tea Monographs */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#A63D2F] font-medium mb-1.5">
              Featured Tea Monographs
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#231F1C]">
              本期深度茶品志
            </h2>
          </div>
          <p className="text-sm text-[#5C5349] max-w-md">
            含完整风土审评、制茶工艺、起源历史（茶船古道 / 茶马古道）及三法冲泡节奏表。
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
          {monographs.map((tea) => (
            <article
              key={tea.slug}
              className="group rounded-xl overflow-hidden border border-[#E4DBCD] bg-[#FFFDF9] flex flex-col hover:border-[#C8B9A4] transition-colors"
            >
              <Link to={`/tea/${tea.slug}`} className="block relative aspect-[16/10] overflow-hidden bg-[#EAE2D6]">
                <img
                  src={tea.heroImage}
                  alt={tea.name}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                />
                <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-sm bg-[#A63D2F] text-[#FAF7F2] text-xs font-medium tracking-wide">
                    深度茶品志
                  </span>
                  <span className="px-2.5 py-1 rounded-sm bg-[#231F1C]/75 backdrop-blur-xs text-[#FAF7F2] text-xs">
                    黑茶 · 后发酵
                  </span>
                </div>
              </Link>

              <div className="p-5 sm:p-6 flex-1 flex flex-col">
                <div className="flex items-baseline justify-between gap-2">
                  <Link to={`/tea/${tea.slug}`} className="group-hover:text-[#A63D2F] transition-colors">
                    <h3 className="font-editorial text-2xl font-semibold text-[#231F1C] group-hover:text-[#A63D2F] transition-colors">
                      {tea.name}
                    </h3>
                  </Link>
                  <span className="text-xs text-[#82776B] tracking-wide shrink-0">
                    {tea.englishName}
                  </span>
                </div>

                <p className="mt-2 text-sm text-[#5C5349] leading-relaxed">
                  {tea.tagline}
                </p>

                {/* Origin & Flavor Tags */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {tea.originTags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-0.5 rounded-full text-xs bg-[#F1EBE1] text-[#5C5349] border border-[#E4DBCD]"
                    >
                      {tag}
                    </span>
                  ))}
                  {tea.flavorTags.slice(0, 2).map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-0.5 rounded-full text-xs bg-[#FAF7F2] text-[#A63D2F] border border-[#A63D2F]/25"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Curator Excerpt */}
                <blockquote className="mt-4 pl-3.5 border-l-2 border-[#A63D2F]/50 text-xs text-[#5C5349] leading-relaxed line-clamp-3">
                  “{tea.curatorComment}”
                </blockquote>

                {/* History Highlight */}
                {tea.originHistory && (
                  <div className="mt-4 pt-3.5 border-t border-[#EFE8DC] flex items-center gap-2 text-xs text-[#82776B]">
                    <BookOpen className="w-3.5 h-3.5 text-[#A63D2F] shrink-0" />
                    <span className="truncate">
                      起源与历史：{tea.originHistory.title}
                    </span>
                  </div>
                )}

                <div className="mt-5 pt-4 border-t border-[#E4DBCD] flex items-center justify-between gap-3">
                  <Link
                    to={`/tea/${tea.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#231F1C] hover:text-[#A63D2F] transition-colors"
                  >
                    <span>阅读完整茶品志</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to={`/brew/${tea.slug}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#F1EBE1] text-xs font-medium text-[#A63D2F] hover:bg-[#A63D2F] hover:text-[#FAF7F2] transition-colors"
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>直接冲泡计时</span>
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Six Tea Categories & Fermentation Spectrum */}
      <section className="border-y border-[#E4DBCD] bg-[#F1EBE1]/55 py-12 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[#A63D2F] font-medium mb-1.5">
                Six Tea Categories
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#231F1C]">
                中国六大茶类 · 发酵光谱
              </h2>
            </div>
            <p className="text-sm text-[#5C5349] max-w-md">
              按工艺氧化与微生物发酵程度由浅入深，纵览绿、白、黄、青、红、黑六大茶脉。
            </p>
          </div>

          {/* Fermentation Spectrum Visual Bar */}
          <div className="mb-8 rounded-xl border border-[#E4DBCD] bg-[#FFFDF9] p-4 sm:p-5">
            <div className="flex items-center justify-between text-xs text-[#82776B] mb-3">
              <span className="font-medium text-[#231F1C]">发酵度光谱（0% → 后发酵）</span>
              <span>点击代表茶目直达图鉴</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {spectrumCategories.map((cat) => {
                const primarySlug = cat.featuredTeaSlugs[0]
                return (
                  <Link
                    key={cat.id}
                    to={`/tea/${primarySlug}`}
                    className="group rounded-lg border border-[#E4DBCD] bg-[#FAF7F2] p-3 hover:border-[#A63D2F]/60 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: cat.signatureColor }}
                      />
                      <span className="text-[11px] tabular-nums text-[#82776B]">
                        {cat.id === 'dark' ? '后发酵' : `${cat.fermentationPercent}%`}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#EAE2D6] overflow-hidden mb-2">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${Math.max(cat.fermentationPercent, 8)}%`,
                          backgroundColor: cat.signatureColor,
                        }}
                      />
                    </div>
                    <div className="font-editorial text-sm font-semibold text-[#231F1C] group-hover:text-[#A63D2F] transition-colors">
                      {cat.name}
                    </div>
                    <div className="text-[11px] text-[#82776B] mt-0.5 truncate">
                      {cat.fermentationLevel}
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>

          {/* 6 Tea Category Visual Cards */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {teaCategories.map((cat) => {
              const featuredTeas = cat.featuredTeaSlugs
                .map((slug) => getTeaBySlug(slug))
                .filter((t): t is NonNullable<typeof t> => Boolean(t))

              return (
                <article
                  key={cat.id}
                  className="rounded-xl overflow-hidden border border-[#E4DBCD] bg-[#FFFDF9] flex flex-col"
                >
                  <div className="relative aspect-[16/9] overflow-hidden bg-[#EAE2D6]">
                    <img
                      src={cat.coverImage}
                      alt={cat.name}
                      className="w-full h-full object-cover"
                    />
                    <span
                      className="absolute top-3 left-3 px-2.5 py-0.5 rounded-sm text-xs font-medium text-[#FAF7F2]"
                      style={{ backgroundColor: cat.signatureColor }}
                    >
                      {cat.fermentationLevel}
                    </span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-editorial text-xl font-semibold text-[#231F1C]">
                        {cat.name}
                      </h3>
                      <span className="text-[11px] uppercase tracking-wider text-[#82776B]">
                        {cat.englishName}
                      </span>
                    </div>

                    <p className="mt-1.5 text-xs font-medium text-[#A63D2F]">
                      茶性特征：{cat.nature}
                    </p>

                    <p className="mt-2.5 text-xs sm:text-sm text-[#5C5349] leading-relaxed flex-1">
                      {cat.summary}
                    </p>

                    <div className="mt-4 pt-3.5 border-t border-[#EFE8DC] flex flex-wrap gap-2">
                      {featuredTeas.map((tea) => (
                        <Link
                          key={tea.slug}
                          to={`/tea/${tea.slug}`}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                            tea.depth === 'monograph'
                              ? 'bg-[#A63D2F] text-[#FAF7F2] hover:bg-[#883024]'
                              : 'bg-[#F1EBE1] text-[#231F1C] hover:bg-[#E4DBCD]'
                          }`}
                        >
                          <span>{tea.name}</span>
                          <span className="opacity-75 text-[10px]">
                            {tea.depth === 'monograph' ? '深度志' : '骨架'}
                          </span>
                          <ArrowRight className="w-3 h-3" />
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

      {/* Browsable Category Skeletons Directory */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#82776B] font-medium mb-1">
              Category Skeletons
            </p>
            <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[#231F1C]">
              其余五大茶类骨架条目
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#5C5349]">
            每条均已内置风味速览、审评参数表与可直接计时的基准冲泡方案。
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {skeletons.map((tea) => (
            <Link
              key={tea.slug}
              to={`/tea/${tea.slug}`}
              className="group rounded-lg border border-[#E4DBCD] bg-[#FFFDF9] p-3.5 hover:border-[#A63D2F]/60 transition-colors flex flex-col"
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[11px] px-2 py-0.5 rounded-sm bg-[#F1EBE1] text-[#5C5349]">
                  茶类骨架
                </span>
                <Layers className="w-3.5 h-3.5 text-[#82776B] group-hover:text-[#A63D2F]" />
              </div>
              <h3 className="font-editorial text-base font-semibold text-[#231F1C] group-hover:text-[#A63D2F] transition-colors">
                {tea.name}
              </h3>
              <p className="text-[11px] text-[#82776B] mt-1 line-clamp-2 flex-1">
                {tea.flavorTags.join(' · ')}
              </p>
              <div className="mt-3 pt-2.5 border-t border-[#EFE8DC] flex items-center justify-between text-xs text-[#5C5349]">
                <span>{tea.brewingSchedules[0].waterTempC}℃</span>
                <span className="text-[#A63D2F] inline-flex items-center gap-0.5">
                  查看
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Interactive Brewing Guide Callout */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-14 sm:pb-16">
        <div className="rounded-xl border border-[#E4DBCD] bg-[#231F1C] text-[#FAF7F2] p-6 sm:p-8 lg:p-10">
          <div className="grid lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-3">
              <div className="inline-flex items-center gap-2 text-xs text-[#E3B29E] tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>交互式冲泡指南 · 移动端单手友好</span>
              </div>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold">
                三法合一：功夫泡 · 闷泡法 · 煮茶法
              </h2>
              <p className="text-sm text-[#D6CEC3] leading-relaxed max-w-2xl">
                告别死记硬背水温和秒数。选择茶品、冲泡方式与手边茶器，自动换算精准投茶量，并按逐泡递增节奏完成温润泡与出汤倒计时。
              </p>
              <div className="flex flex-wrap gap-2 pt-1 text-xs text-[#E4DBCD]">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/8">
                  <Clock className="w-3.5 h-3.5 text-[#E3B29E]" />
                  逐泡递增计时
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/8">
                  <Flame className="w-3.5 h-3.5 text-[#E3B29E]" />
                  茶器容量自动算茶量
                </span>
              </div>
            </div>
            <div className="lg:col-span-4 flex lg:justify-end">
              <Link
                to="/brew"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#A63D2F] text-[#FAF7F2] text-sm font-medium hover:bg-[#BE4A3A] transition-colors"
              >
                <Clock className="w-4 h-4" />
                <span>进入冲泡计时器</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
