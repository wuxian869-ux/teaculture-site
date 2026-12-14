import { useEffect, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Timer } from 'lucide-react'
import { brandSignature } from '../domain/teaRepository'

interface LayoutProps {
  children: ReactNode
}

export function Layout({ children }: LayoutProps) {
  const { pathname } = useLocation()

  useEffect(() => {
    try {
      window.scrollTo({ top: 0, behavior: 'auto' })
    } catch {
      // jsdom does not implement window.scrollTo
    }
  }, [pathname])

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    [
      'relative py-1 text-xs sm:text-[13px] tracking-[0.12em] transition-colors whitespace-nowrap',
      isActive
        ? 'text-[#1A1A18] font-medium after:absolute after:left-0 after:right-0 after:-bottom-[1px] after:h-[1.5px] after:bg-[#4A5D4E]'
        : 'text-[#575751] hover:text-[#1A1A18]',
    ].join(' ')

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#1A1A18]">
      <header className="sticky top-0 z-30 bg-[#FAFAF8]/92 backdrop-blur-md border-b border-[#E6E5E0]">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
          <Link
            to="/"
            className="flex items-baseline gap-3 group shrink-0"
            aria-label={`${brandSignature.name} 首页`}
          >
            <span className="font-serif-editorial text-base sm:text-xl tracking-[0.14em] sm:tracking-[0.18em] text-[#1A1A18] group-hover:text-[#4A5D4E] transition-colors">
              {brandSignature.name}
            </span>
            <span className="hidden md:inline-block h-3 w-[1px] bg-[#D8D7D0]" />
            <span className="hidden md:inline-block text-[10px] tracking-[0.22em] uppercase text-[#8A8A82]">
              {brandSignature.englishName}
            </span>
          </Link>

          <nav
            aria-label="主导航"
            className="flex items-center gap-3 sm:gap-7 shrink-0"
          >
            <NavLink to="/" end className={({ isActive }) => `hidden sm:inline-block ${navLinkClass({ isActive })}`}>
              馆藏导览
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
                [
                  'inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs sm:text-[13px] tracking-[0.08em] sm:tracking-[0.1em] border transition-colors whitespace-nowrap shrink-0',
                  isActive
                    ? 'border-[#4A5D4E] bg-[#4A5D4E] text-white'
                    : 'border-[#D8D7D0] text-[#1A1A18] hover:border-[#4A5D4E] hover:text-[#4A5D4E]',
                ].join(' ')
              }
            >
              <Timer className="w-3.5 h-3.5 stroke-[1.6]" />
              <span>冲泡计时</span>
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-[#E6E5E0] bg-white mt-20">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-8">
            <div className="space-y-2.5 max-w-md">
              <div className="flex items-baseline gap-3">
                <p className="font-serif-editorial text-lg tracking-[0.2em] text-[#1A1A18]">
                  {brandSignature.name}
                </p>
                <span className="text-[10px] tracking-[0.2em] uppercase text-[#8A8A82]">
                  {brandSignature.englishName}
                </span>
              </div>
              <p className="text-sm text-[#4A5D4E] tracking-[0.14em]">
                {brandSignature.slogan}
              </p>
              <p className="text-xs leading-relaxed text-[#8A8A82] pt-1">
                {brandSignature.editorialNote}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs tracking-[0.12em] text-[#575751]">
              <Link to="/" className="hover:text-[#1A1A18] transition-colors">
                六大茶类
              </Link>
              <Link
                to="/tea/liubao"
                className="hover:text-[#1A1A18] transition-colors"
              >
                梧州六堡茶
              </Link>
              <Link
                to="/tea/puerh"
                className="hover:text-[#1A1A18] transition-colors"
              >
                云南普洱茶
              </Link>
              <Link to="/brew" className="hover:text-[#1A1A18] transition-colors">
                冲泡计时器
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
