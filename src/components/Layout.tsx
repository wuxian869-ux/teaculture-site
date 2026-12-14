import type { ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { BookOpen, Compass, Flame, Timer } from 'lucide-react'
import { brandSignature } from '../domain/teaRepository'

interface LayoutProps {
  children: ReactNode
}

const navItems = [
  { to: '/', label: '茶志总览', icon: Compass, exact: true },
  { to: '/tea/liubao', label: '梧州六堡', icon: BookOpen, exact: false },
  { to: '/tea/puerh', label: '云南普洱', icon: Flame, exact: false },
  { to: '/brew', label: '冲泡计时', icon: Timer, exact: false },
]

export function Layout({ children }: LayoutProps) {
  const location = useLocation()

  const isNavActive = (to: string, exact: boolean) => {
    if (exact) return location.pathname === '/'
    if (to === '/brew') return location.pathname.startsWith('/brew')
    return location.pathname === to
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#231F1C]">
      {/* Top Editorial Masthead Navigation */}
      <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E4DBCD]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="flex items-center gap-3 group focus:outline-none"
            aria-label={brandSignature.name}
          >
            <span
              aria-hidden="true"
              className="w-8 h-8 rounded-[4px] border border-[#A63D2F] bg-[#A63D2F]/8 text-[#A63D2F] font-editorial text-xs font-semibold leading-none flex flex-col items-center justify-center tracking-tighter shrink-0 group-hover:bg-[#A63D2F] group-hover:text-[#FAF7F2] transition-colors"
            >
              <span>茶</span>
              <span>志</span>
            </span>
            <div className="flex flex-col">
              <span className="font-editorial text-lg sm:text-xl font-semibold tracking-wide text-[#231F1C] leading-tight">
                {brandSignature.name}
              </span>
              <span className="text-[11px] text-[#82776B] tracking-wider hidden sm:block">
                {brandSignature.slogan}
              </span>
            </div>
          </Link>

          <nav aria-label="主导航" className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const active = isNavActive(item.to, item.exact)
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={`px-3.5 py-2 rounded-md text-sm transition-colors ${
                    active
                      ? 'text-[#A63D2F] font-medium bg-[#F1EBE1]'
                      : 'text-[#5C5349] hover:text-[#231F1C] hover:bg-[#F1EBE1]/60'
                  }`}
                >
                  {item.label}
                </NavLink>
              )
            })}
          </nav>

          {/* Compact Mobile Quick Timer Button in Header */}
          <Link
            to="/brew"
            className="md:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border border-[#A63D2F]/40 bg-[#A63D2F]/8 text-[#A63D2F] active:bg-[#A63D2F] active:text-white transition-colors"
          >
            <Timer className="w-3.5 h-3.5" />
            <span>冲泡计时</span>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-20 md:pb-0">{children}</main>

      {/* Restrained Non-Commercial Editorial Footer */}
      <footer className="border-t border-[#E4DBCD] bg-[#F1EBE1]/75 text-[#5C5349] pb-20 md:pb-12 pt-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E4DBCD]">
            <div className="space-y-2 max-w-xl">
              <div className="flex items-center gap-2.5">
                <span className="font-editorial text-lg font-semibold text-[#231F1C]">
                  {brandSignature.name}
                </span>
                <span className="text-xs uppercase tracking-[0.18em] text-[#82776B]">
                  {brandSignature.englishName}
                </span>
              </div>
              <p className="text-sm text-[#5C5349] font-editorial">
                {brandSignature.slogan}
              </p>
              <p className="text-xs text-[#82776B] leading-relaxed">
                {brandSignature.editorialNote}
              </p>
            </div>

            <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#5C5349]">
              <Link to="/" className="hover:text-[#A63D2F] transition-colors">
                六大茶类总览
              </Link>
              <Link to="/tea/liubao" className="hover:text-[#A63D2F] transition-colors">
                梧州六堡茶品志
              </Link>
              <Link to="/tea/puerh" className="hover:text-[#A63D2F] transition-colors">
                云南普洱茶品志
              </Link>
              <Link to="/brew" className="hover:text-[#A63D2F] transition-colors">
                交互式冲泡指南
              </Link>
            </div>
          </div>

          <div className="pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-[#82776B]">
            <span>纯粹茶文化知识沉淀 · 无商业导流</span>
            <span>涵盖六大茶类 · 深度茶品志与冲泡计时工具</span>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Bar (One-Handed Ergonomics) */}
      <nav
        aria-label="移动端底部导航"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-t border-[#E4DBCD]"
      >
        <div className="grid grid-cols-4 h-15">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = isNavActive(item.to, item.exact)
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex flex-col items-center justify-center gap-0.5 text-[11px] transition-colors ${
                  active ? 'text-[#A63D2F] font-medium' : 'text-[#82776B]'
                }`}
              >
                <Icon className="w-4 h-4" strokeWidth={active ? 2.2 : 1.75} />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
