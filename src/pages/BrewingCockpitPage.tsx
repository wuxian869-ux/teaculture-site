import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  Play,
  Pause,
  SkipForward,
  RotateCcw,
  Volume2,
  VolumeX,
  Thermometer,
  Scale,
  Droplets,
  BookOpen,
  Check,
  Sparkles,
} from 'lucide-react'
import { allTeas, getTeaBySlug } from '../domain/teaRepository'
import {
  calculateLeafGrams,
  createBrewingSession,
  formatClock,
  formatDuration,
  getScheduleForMethod,
  getVesselOption,
  nextInfusion,
  pauseSession,
  resetCurrentStep,
  resetSession,
  selectStep,
  startSession,
  tickSession,
  type BrewingSessionState,
} from '../domain/brewingEngine'
import type { BrewingMethodId } from '../domain/types'
import { playTeaChime } from '../utils/chime'

const METHOD_SET: BrewingMethodId[] = ['gongfu', 'thermal', 'decoction']

export function BrewingCockpitPage() {
  const { slug } = useParams<{ slug: string }>()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const initialTea = (slug ? getTeaBySlug(slug) : undefined) ?? allTeas[0]
  const queryMethod = searchParams.get('method') as BrewingMethodId | null
  const validQueryMethod =
    queryMethod && METHOD_SET.includes(queryMethod) ? queryMethod : undefined

  const [selectedSlug, setSelectedSlug] = useState<string>(initialTea.slug)
  const [session, setSession] = useState<BrewingSessionState>(() =>
    createBrewingSession(initialTea, validQueryMethod),
  )
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true)

  // Sync if route param changes externally (e.g., clicking link to /brew/puerh)
  useEffect(() => {
    const routeTea = (slug ? getTeaBySlug(slug) : undefined) ?? allTeas[0]
    if (routeTea.slug !== selectedSlug) {
      setSelectedSlug(routeTea.slug)
      setSession(createBrewingSession(routeTea, validQueryMethod))
    }
  }, [slug, validQueryMethod, selectedSlug])

  const tea = getTeaBySlug(selectedSlug) ?? allTeas[0]
  const schedule = getScheduleForMethod(tea, session.methodId)
  const vessel = getVesselOption(schedule, session.vesselId)
  const leafGrams = calculateLeafGrams(schedule.ratioGramsPer100Ml, vessel.volumeMl)
  const currentStep = session.steps[session.currentStepIndex] ?? session.steps[0]

  // 1-second real countdown driven by brewingEngine.tickSession
  useEffect(() => {
    if (session.status !== 'running') return
    const timer = window.setInterval(() => {
      setSession((prev) => tickSession(prev, 1))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [session.status])

  // Play gentle chime on infusion or session completion
  const prevStatusRef = useRef(session.status)
  useEffect(() => {
    const prev = prevStatusRef.current
    if (prev === 'running' && soundEnabled) {
      if (session.status === 'infusion_complete') {
        playTeaChime(false)
      } else if (session.status === 'session_complete') {
        playTeaChime(true)
      }
    }
    prevStatusRef.current = session.status
  }, [session.status, soundEnabled])

  const handleSelectTea = (nextSlug: string) => {
    const nextTea = getTeaBySlug(nextSlug)
    if (!nextTea) return
    setSelectedSlug(nextTea.slug)
    setSession(createBrewingSession(nextTea))
    navigate(`/brew/${nextTea.slug}`, { replace: true })
  }

  const handleSelectMethod = (methodId: BrewingMethodId) => {
    setSession(createBrewingSession(tea, methodId))
  }

  const handleSelectVessel = (vesselId: string) => {
    setSession(createBrewingSession(tea, session.methodId, vesselId))
  }

  const totalDuration = Math.max(1, currentStep?.durationSeconds ?? 1)
  const elapsedRatio = Math.min(
    1,
    Math.max(0, (totalDuration - session.remainingSeconds) / totalDuration),
  )
  const ringRadius = 104
  const ringCircumference = 2 * Math.PI * ringRadius
  const ringDashOffset = ringCircumference * (1 - elapsedRatio)

  const isCompleteAlert = session.status === 'infusion_complete'
  const isSessionFinished = session.status === 'session_complete'

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#161210] text-[#F5EFE6]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
        {/* Top Cockpit Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] uppercase tracking-[0.16em] text-[#C88A3B]">
              Tea-Table Brewing Cockpit · 茶席低眩光计时台
            </div>
            <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#FCF8F0] mt-0.5">
              {tea.name} · {schedule.methodName}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSoundEnabled((v) => !v)}
              aria-label={soundEnabled ? '关闭出汤提示音' : '开启出汤提示音'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#241D18] border border-[#3E3229] text-xs text-[#D7C4AC] hover:border-[#C88A3B] transition-colors cursor-pointer"
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-[#E2AB5E]" />
                  <span>提示音开</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-[#8E8073]" />
                  <span>静音</span>
                </>
              )}
            </button>
            <Link
              to={`/tea/${tea.slug}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#241D18] border border-[#3E3229] text-xs text-[#E5D7C6] hover:border-[#C88A3B] transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#E2AB5E]" />
              <span>查看茶品志</span>
            </Link>
          </div>
        </div>

        {/* Tea Selector Strip */}
        <section aria-label="选择冲泡茶品" className="space-y-2">
          <div className="text-xs text-[#9E9082]">切换茶品</div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {allTeas.map((item) => {
              const active = item.slug === tea.slug
              return (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => handleSelectTea(item.slug)}
                  aria-pressed={active}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap border transition-colors cursor-pointer shrink-0 ${
                    active
                      ? 'bg-[#C88A3B] text-[#161210] border-[#E2AB5E]'
                      : 'bg-[#211B17] text-[#D7C4AC] border-[#382E27] hover:border-[#664A27]'
                  }`}
                >
                  {item.name}
                  {item.depth === 'monograph' && (
                    <span
                      className={`ml-1.5 text-[10px] px-1.5 py-0.5 rounded ${
                        active ? 'bg-[#161210]/15 text-[#161210]' : 'bg-[#342A23] text-[#E2AB5E]'
                      }`}
                    >
                      专题
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </section>

        {/* Main Cockpit Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left/Primary Column: Ambient Countdown Stage */}
          <section
            aria-label="冲泡倒计时主控台"
            className={`lg:col-span-7 rounded-3xl border p-6 sm:p-8 flex flex-col items-center text-center transition-colors ${
              isCompleteAlert
                ? 'bg-[#2A1D15] border-[#C88A3B]'
                : isSessionFinished
                  ? 'bg-[#221D16] border-[#8A6D3B]'
                  : 'bg-[#1E1814] border-[#342A23]'
            }`}
          >
            {/* Step Progress Tag */}
            <div className="flex items-center gap-2 text-xs text-[#C8BDB0]">
              <span className="px-2.5 py-0.5 rounded-full bg-[#2B231D] border border-[#45362B] text-[#E2AB5E] font-medium">
                {currentStep?.label}
              </span>
              <span className="tabular-nums text-[#9E9082]">
                步骤 {session.currentStepIndex + 1} / {session.steps.length}
              </span>
            </div>

            {/* Circular Timer Dial */}
            <div className="relative my-6 w-60 h-60 flex items-center justify-center">
              <svg
                className="w-full h-full -rotate-90"
                viewBox="0 0 240 240"
                aria-hidden="true"
              >
                <circle
                  cx="120"
                  cy="120"
                  r={ringRadius}
                  fill="none"
                  stroke="#322821"
                  strokeWidth="8"
                />
                <circle
                  cx="120"
                  cy="120"
                  r={ringRadius}
                  fill="none"
                  stroke={isCompleteAlert ? '#F0B865' : '#C88A3B'}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringDashOffset}
                  className="transition-[stroke-dashoffset] duration-500 ease-out"
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center px-4">
                <div
                  data-testid="timer-display"
                  className={`font-editorial text-5xl sm:text-6xl font-semibold tabular-nums tracking-tight ${
                    isCompleteAlert ? 'text-[#F5C57A]' : 'text-[#FCF8F0]'
                  }`}
                >
                  {formatClock(session.remainingSeconds)}
                </div>
                <div className="mt-2 text-xs text-[#B8ABA0]">
                  本步建议 {formatDuration(currentStep?.durationSeconds ?? 0)}
                </div>
              </div>
            </div>

            {/* Live Status Banner */}
            <div
              role="status"
              aria-live="polite"
              className={`w-full rounded-2xl px-4 py-3 text-sm mb-6 border ${
                isCompleteAlert
                  ? 'bg-[#3D2718] border-[#C88A3B] text-[#F9DFB5] font-medium'
                  : isSessionFinished
                    ? 'bg-[#2D261C] border-[#785F36] text-[#F3D8A8]'
                    : 'bg-[#251E19] border-[#382E27] text-[#CFC4B7]'
              }`}
            >
              {session.status === 'idle' && (
                <span>
                  {currentStep?.isRinse
                    ? '温润洗茶就绪 · 注入沸水后轻按开始计时'
                    : '准备就绪 · 注水后轻按下方按钮开始计时'}
                </span>
              )}
              {session.status === 'running' && (
                <span>正在浸润萃取中 · 静候茶汤释放…</span>
              )}
              {session.status === 'paused' && <span>计时已暂停 · 可随时继续或重置本泡</span>}
              {session.status === 'infusion_complete' && (
                <span>出汤提示 · 请立即沥干茶汤，点击进入下一泡</span>
              )}
              {session.status === 'session_complete' && (
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#E2AB5E]" />
                  本轮冲泡已圆满完成 · 可重新开始或用叶底转煮茶法
                </span>
              )}
            </div>

            {/* Tactile One-Handed Controls */}
            <div className="w-full space-y-3">
              {session.status === 'running' ? (
                <button
                  type="button"
                  onClick={() => setSession((prev) => pauseSession(prev))}
                  className="w-full py-4 rounded-2xl bg-[#382D24] hover:bg-[#46382D] border border-[#664A27] text-[#FCF8F0] text-base font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Pause className="w-5 h-5 text-[#E2AB5E]" />
                  <span>暂停计时</span>
                </button>
              ) : isCompleteAlert ? (
                <button
                  type="button"
                  onClick={() => setSession((prev) => startSession(prev))}
                  className="w-full py-4 rounded-2xl bg-[#C88A3B] hover:bg-[#D89A4B] text-[#161210] text-base font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <SkipForward className="w-5 h-5" />
                  <span>进入下一泡并计时</span>
                </button>
              ) : isSessionFinished ? (
                <button
                  type="button"
                  onClick={() => setSession((prev) => resetSession(prev))}
                  className="w-full py-4 rounded-2xl bg-[#C88A3B] hover:bg-[#D89A4B] text-[#161210] text-base font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-5 h-5" />
                  <span>重新开始本轮冲泡</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setSession((prev) => startSession(prev))}
                  className="w-full py-4 rounded-2xl bg-[#C88A3B] hover:bg-[#D89A4B] text-[#161210] text-base font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>{session.status === 'paused' ? '继续计时' : '开始计时'}</span>
                </button>
              )}

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setSession((prev) => nextInfusion(prev))}
                  disabled={isSessionFinished}
                  className="py-2.5 px-2 rounded-xl bg-[#27201B] hover:bg-[#322922] disabled:opacity-40 border border-[#3E3229] text-xs sm:text-sm text-[#E5D7C6] inline-flex items-center justify-center gap-1 whitespace-nowrap transition-colors cursor-pointer"
                >
                  <SkipForward className="w-4 h-4 text-[#E2AB5E]" />
                  <span>下一泡</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSession((prev) => resetCurrentStep(prev))}
                  className="py-2.5 px-2 rounded-xl bg-[#27201B] hover:bg-[#322922] border border-[#3E3229] text-xs sm:text-sm text-[#E5D7C6] inline-flex items-center justify-center gap-1 whitespace-nowrap transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#C8BDB0] shrink-0" />
                  <span>重置本泡</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSession((prev) => resetSession(prev))}
                  className="py-2.5 px-2 rounded-xl bg-[#27201B] hover:bg-[#322922] border border-[#3E3229] text-xs sm:text-sm text-[#C8BDB0] inline-flex items-center justify-center gap-1 whitespace-nowrap transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                  <span>全部重置</span>
                </button>
              </div>
            </div>
          </section>

          {/* Right Column: Method, Vessel, Telemetry & Notes */}
          <div className="lg:col-span-5 space-y-5">
            {/* Brewing Method Switcher */}
            <section
              aria-label="冲泡方式选择"
              className="rounded-2xl bg-[#1E1814] border border-[#342A23] p-4 sm:p-5 space-y-3"
            >
              <div className="text-xs text-[#A89A8C]">冲泡方式（Brewing Method）</div>
              <div className="grid grid-cols-3 gap-2">
                {tea.brewingSchedules.map((sched) => {
                  const active = sched.methodId === schedule.methodId
                  return (
                    <button
                      key={sched.methodId}
                      type="button"
                      onClick={() => handleSelectMethod(sched.methodId)}
                      aria-pressed={active}
                      className={`py-2.5 px-2 rounded-xl text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#C88A3B] text-[#161210] border-[#E2AB5E]'
                          : 'bg-[#27201B] text-[#D7C4AC] border-[#3E3229] hover:border-[#664A27]'
                      }`}
                    >
                      {sched.methodName}
                    </button>
                  )
                })}
              </div>
              <p className="text-xs text-[#BFB3A6] leading-relaxed">{schedule.shortTip}</p>
            </section>

            {/* Vessel Selector + Dynamic Telemetry */}
            <section
              aria-label="茶器与投茶量参数"
              className="rounded-2xl bg-[#1E1814] border border-[#342A23] p-4 sm:p-5 space-y-4"
            >
              <div className="text-xs text-[#A89A8C]">选择茶器（自动换算投茶量）</div>
              <div className="space-y-2">
                {schedule.vessels.map((v) => {
                  const active = v.id === vessel.id
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => handleSelectVessel(v.id)}
                      aria-pressed={active}
                      className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#2C231C] border-[#C88A3B]'
                          : 'bg-[#241D18] border-[#382E27] hover:border-[#5B452A]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-[#FCF8F0]">{v.name}</span>
                        <span className="text-xs tabular-nums text-[#E2AB5E] font-medium">
                          {v.volumeMl}ml
                        </span>
                      </div>
                      <p className="text-[11px] text-[#A89A8C] mt-1">{v.materialNote}</p>
                    </button>
                  )
                })}
              </div>

              {/* Telemetry Numbers */}
              <div className="grid grid-cols-3 gap-2.5 pt-1">
                <div className="rounded-xl bg-[#261F1A] border border-[#3A2F27] p-3">
                  <div className="flex items-center gap-1 text-[11px] text-[#A89A8C]">
                    <Thermometer className="w-3.5 h-3.5 text-[#E2AB5E]" />
                    <span>水温</span>
                  </div>
                  <div
                    data-testid="water-temp"
                    className="mt-1 text-lg font-semibold tabular-nums text-[#FCF8F0]"
                  >
                    {schedule.waterTempC}℃
                  </div>
                </div>
                <div className="rounded-xl bg-[#261F1A] border border-[#5B452A] p-3">
                  <div className="flex items-center gap-1 text-[11px] text-[#E2AB5E]">
                    <Scale className="w-3.5 h-3.5" />
                    <span>投茶量</span>
                  </div>
                  <div
                    data-testid="leaf-grams"
                    className="mt-1 text-lg font-semibold tabular-nums text-[#E2AB5E]"
                  >
                    {leafGrams}g
                  </div>
                </div>
                <div className="rounded-xl bg-[#261F1A] border border-[#3A2F27] p-3">
                  <div className="flex items-center gap-1 text-[11px] text-[#A89A8C]">
                    <Droplets className="w-3.5 h-3.5 text-[#E2AB5E]" />
                    <span>茶水比</span>
                  </div>
                  <div className="mt-1 text-sm font-semibold tabular-nums text-[#FCF8F0] leading-7">
                    {schedule.ratioGramsPer100Ml}g/100ml
                  </div>
                </div>
              </div>
            </section>

            {/* Rinse Guide & Notes */}
            <section className="rounded-2xl bg-[#1E1814] border border-[#342A23] p-4 sm:p-5 space-y-3">
              <div className="text-xs font-medium text-[#E2AB5E]">润茶与冲泡要点</div>
              <p className="text-xs leading-relaxed text-[#D6CBBF]">{schedule.rinseNote}</p>
              {schedule.notes.length > 0 && (
                <ul className="space-y-1.5 pt-2 border-t border-[#312821]">
                  {schedule.notes.map((note, idx) => (
                    <li
                      key={idx}
                      className="text-xs text-[#B8ABA0] leading-relaxed flex items-start gap-2"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-1.5 w-1 h-1 rounded-full bg-[#C88A3B] shrink-0"
                      />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>

        {/* Interactive Infusion Schedule Stepper */}
        <section
          aria-label="冲泡节奏步骤条"
          className="rounded-2xl bg-[#1E1814] border border-[#342A23] p-4 sm:p-5 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-medium uppercase tracking-wider text-[#A89A8C]">
              冲泡节奏 · 点击任意步骤直接跳转
            </h2>
            <span className="text-xs text-[#9E9082] tabular-nums">
              共 {session.steps.length} 步
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
            {session.steps.map((step) => {
              const isCurrent = step.index === session.currentStepIndex
              const isDone =
                step.index < session.currentStepIndex ||
                (isSessionFinished && step.index === session.currentStepIndex)
              return (
                <button
                  key={step.index}
                  type="button"
                  onClick={() => setSession((prev) => selectStep(prev, step.index))}
                  className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-[#2E2319] border-[#C88A3B] text-[#FCF8F0]'
                      : isDone
                        ? 'bg-[#1A1512] border-[#352C24] text-[#9E9082]'
                        : 'bg-[#241D18] border-[#382E27] text-[#D7C4AC] hover:border-[#5B452A]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-medium truncate">{step.label}</span>
                    {isDone && <Check className="w-3.5 h-3.5 text-[#C88A3B] shrink-0" />}
                  </div>
                  <div
                    className={`text-xs tabular-nums mt-1 ${
                      isCurrent ? 'text-[#E2AB5E]' : 'text-[#9E9082]'
                    }`}
                  >
                    {formatDuration(step.durationSeconds)}
                  </div>
                </button>
              )
            })}
          </div>
        </section>
      </div>
    </div>
  )
}
