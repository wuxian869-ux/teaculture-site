import { brandSignature, teaCategories, getMonographTeas } from './domain/teaRepository'

export default function App() {
  const monographs = getMonographTeas()
  return (
    <main className="min-h-screen bg-stone-50 text-stone-900 p-6 max-w-3xl mx-auto">
      <header className="border-b border-stone-200 pb-6 mb-8">
        <h1 className="text-3xl font-semibold">{brandSignature.name}</h1>
        <p className="text-stone-600 mt-1">{brandSignature.slogan}</p>
      </header>
      <section className="space-y-4">
        <p className="text-sm text-stone-500">
          main 共享数据基座已就绪：收录 {teaCategories.length} 大茶类、{monographs.length} 篇深度茶品志（{monographs.map((t) => t.name).join('、')}）。请切换至 variant-1 / variant-2 / variant-3 分支体验完整视觉设计。
        </p>
      </section>
    </main>
  )
}
