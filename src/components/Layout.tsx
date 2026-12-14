import { useEffect, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Flame, BookOpen } from 'lucide-react'
import { brandSignature } from '../domain/teaRepository'

interface LayoutProps {
  children: ReactNode
}

export function Layout({ children }: LayoutProps) {
  const { pathname } = useLocation()

  useEffect(() => {
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo(0, 0)
    }
  }, [pathname])

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `px-2 sm:px-2.5 py-1.5 rounded-md text-xs sm:text-sm whitespace-nowrap transition-colors ${
      isActive
        ? 'text-[#E2AB5E] bg-[#2D241E]'
        : 'text-[#C8BDB0] hover:text-[#F5EFE6] hover:bg-[#27201B]'
    }`

  return (
    <div className="min-h-screen flex flex-col bg-[#161210] text-[#F5EFE6]">
      <header className="sticky top-0 z-40 border-b border-[#342A23] bg-[#161210]/95 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <span
              aria-hidden="true"
              className="w-8 h-8 rounded-lg bg-[#27201B] border border-[#4F4238] flex items-center justify-center text-[#E2AB5E] font-editorial text-sm font-semibold group-hover:border-[#C88A3B] transition-colors"
            >
              茶
            </span>
            <div className="leading-tight">
              <div className="font-editorial text-base sm:text-lg font-semibold tracking-wide text-[#F5EFE6]">
                {brandSignature.name}
              </div>
              <div className="hidden sm:block text-[11px] tracking-[0.14em] uppercase text-[#9E9082]">
                {brandSignature.englishName}
              </div>
            </div>
          </Link>

          <nav aria-label="主导航" className="flex items-center gap-1 sm:gap-2 shrink-0">
            <NavLink to="/" end className={({ isActive }) => `hidden sm:inline-flex ${navLinkClass({ isActive })}`}>
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                茶志
              </span>
            </NavLink>
            <NavLink to="/tea/liubao" className={navLinkClass}>
              六堡茶
            </NavLink>
            <NavLink to="/tea/puerh" className={navLinkClass}>
              普洱茶
            </NavLink>
            <NavLink
              to="/brew"
              className={({ isActive }) =>
                `ml-0.5 sm:ml-1 inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium border whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'bg-[#C88A3B] text-[#161210] border-[#E2AB5E]'
                    : 'bg-[#27201B] text-[#E2AB5E] border-[#664A27] hover:bg-[#332922] hover:border-[#C88A3B]'
                }`
              }
            >
              <Flame className="w-3.5 h-3.5 shrink-0" />
              <span>茶席计时</span>
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-[#342A23] bg-[#161210] text-[#B8ABA0]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <div className="flex items-baseline gap-2.5">
                <span className="font-editorial text-lg font-semibold text-[#F5EFE6]">
                  {brandSignature.name}
                </span>
                <span className="text-xs text-[#C88A3B]">{brandSignature.slogan}</span>
              </div>
              <p className="text-xs leading-relaxed text-[#9C8E82]">
                {brandSignature.editorialNote}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#B8ABA0]">
              <Link to="/" className="hover:text-[#E2AB5E] transition-colors">
                六大茶类图谱
              </Link>
              <Link to="/tea/liubao" className="hover:text-[#E2AB5E] transition-colors">
                梧州六堡茶志
              </Link>
              <Link to="/tea/puerh" className="hover:text-[#E2AB5E] transition-colors">
                云南普洱茶志
              </Link>
              <Link to="/brew" className="hover:text-[#E2AB5E] transition-colors">
                茶席冲泡计时器
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
