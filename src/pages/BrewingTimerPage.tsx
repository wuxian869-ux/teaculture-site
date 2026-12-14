import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  ArrowUpRight,
  Check,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react'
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
import { allTeas, getTeaBySlug } from '../domain/teaRepository'
import type { BrewingMethodId } from '../domain/types'
import { playBrewingChime } from '../utils/chime'

const STATUS_LABELS: Record<BrewingSessionState['status'], string> = {
  idle: '准备就绪',
  running: '静候出汤',
  paused: '已暂停',
  infusion_complete: '出汤完成',
  session_complete: '本轮完成',
}

export function BrewingTimerPage() {
  const { slug } = useParams<{ slug?: string }>()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const tea = useMemo(() => {
    if (slug) {
      return getTeaBySlug(slug) ?? allTeas[0]
    }
    return getTeaBySlug('liubao') ?? allTeas[0]
  }, [slug])

  const requestedMethod = searchParams.get('method') as BrewingMethodId | null

  const [session, setSession] = useState<BrewingSessionState>(() =>
    createBrewingSession(tea, requestedMethod ?? undefined),
  )
  const [soundEnabled, setSoundEnabled] = useState(true)
  const prevStatusRef = useRef<BrewingSessionState['status']>(session.status)

  // Re-initialize session when route tea or method query param changes
  useEffect(() => {
    setSession(createBrewingSession(tea, requestedMethod ?? undefined))
  }, [tea, requestedMethod])

  // Real 1-second countdown interval driven by brewingEngine.tickSession
  useEffect(() => {
    if (session.status !== 'running') return
    const timerId = window.setInterval(() => {
      setSession((prev) => tickSession(prev, 1))
    }, 1000)
    return () => window.clearInterval(timerId)
  }, [session.status])

  // Chime on infusion_complete or session_complete transition
  useEffect(() => {
    const prev = prevStatusRef.current
    if (
      soundEnabled &&
      prev === 'running' &&
      (session.status === 'infusion_complete' ||
        session.status === 'session_complete')
    ) {
      playBrewingChime()
    }
    prevStatusRef.current = session.status
  }, [session.status, soundEnabled])

  const schedule = getScheduleForMethod(tea, session.methodId)
  const vessel = getVesselOption(schedule, session.vesselId)
  const leafGrams = calculateLeafGrams(
    schedule.ratioGramsPer100Ml,
    vessel.volumeMl,
  )
  const currentStep = session.steps[session.currentStepIndex] ?? session.steps[0]

  // SVG circular progress geometry
  const radius = 108
  const circumference = 2 * Math.PI * radius
  const totalSec = Math.max(1, currentStep?.durationSeconds ?? 1)
  const elapsedRatio = Math.min(
    1,
    Math.max(0, (totalSec - session.remainingSeconds) / totalSec),
  )
  const dashOffset = circumference * (1 - elapsedRatio)

  const handleTeaChange = (nextSlug: string) => {
    navigate(`/brew/${nextSlug}`, { replace: true })
  }

  const handleMethodChange = (methodId: BrewingMethodId) => {
    setSession(createBrewingSession(tea, methodId))
  }

  const handleVesselChange = (vesselId: string) => {
    setSession((prev) => ({
      ...prev,
      vesselId,
    }))
  }

  const handlePrimaryAction = () => {
    if (session.status === 'running') {
      setSession((prev) => pauseSession(prev))
    } else if (session.status === 'session_complete') {
      setSession((prev) => startSession(resetSession(prev)))
    } else {
      setSession((prev) => startSession(prev))
    }
  }

  const primaryButtonLabel =
    session.status === 'running'
      ? '暂停'
      : session.status === 'paused'
        ? '继续计时'
        : session.status === 'infusion_complete'
          ? '下一泡 · 开始计时'
          : session.status === 'session_complete'
            ? '重新开始本轮'
            : '开始计时'

  const isLastStep = session.currentStepIndex >= session.steps.length - 1

  return (
    <div className="max-w-3xl mx-auto px-5 sm:px-8 py-8 sm:py-14 space-y-8 sm:space-y-10">
      {/* Header & Tea Switcher */}
      <header className="space-y-5 pb-6 border-b border-[#E6E5E0]">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-[11px] tracking-[0.22em] uppercase text-[#4A5D4E]">
              Interactive Brewing Timer · 冲泡计时器
            </p>
            <h1 className="font-serif-editorial text-2xl sm:text-3xl font-normal tracking-[0.12em]">
              {tea.name}
            </h1>
          </div>

          <Link
            to={`/tea/${tea.slug}`}
            className="inline-flex items-center gap-1 text-xs tracking-[0.1em] text-[#575751] hover:text-[#4A5D4E] border border-[#E6E5E0] px-3 py-1.5 bg-white shrink-0"
          >
            <span>茶品志</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Tea Switcher Strip */}
        <div className="space-y-2">
          <label
            htmlFor="tea-switcher"
            className="block text-[11px] tracking-[0.16em] uppercase text-[#8A8A82]"
          >
            切换茶叶
          </label>
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {allTeas.map((item) => {
              const active = item.slug === tea.slug
              return (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => handleTeaChange(item.slug)}
                  aria-pressed={active}
                  className={[
                    'px-3.5 py-2 text-xs tracking-[0.08em] border transition-colors whitespace-nowrap cursor-pointer',
                    active
                      ? 'border-[#1A1A18] bg-[#1A1A18] text-white'
                      : 'border-[#E6E5E0] bg-white text-[#575751] hover:border-[#4A5D4E] hover:text-[#1A1A18]',
                  ].join(' ')}
                >
                  {item.name}
                </button>
              )
            })}
          </div>
          {/* Accessible select mirror for quick mobile jumping */}
          <select
            id="tea-switcher"
            aria-label="选择茶叶"
            value={tea.slug}
            onChange={(e) => handleTeaChange(e.target.value)}
            className="sr-only"
          >
            {allTeas.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.name}
              </option>
            ))}
          </select>
        </div>
      </header>

      {/* Brewing Method & Vessel Selection */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Brewing Method Selector */}
        <div className="space-y-2.5">
          <p className="text-[11px] tracking-[0.16em] uppercase text-[#8A8A82]">
            冲泡方式
          </p>
          <div
            role="group"
            aria-label="选择冲泡方式"
            className="grid grid-cols-3 gap-2"
          >
            {tea.brewingSchedules.map((s) => {
              const active = s.methodId === schedule.methodId
              return (
                <button
                  key={s.methodId}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleMethodChange(s.methodId)}
                  className={[
                    'py-2.5 px-2 text-xs tracking-[0.1em] border transition-colors cursor-pointer text-center',
                    active
                      ? 'border-[#4A5D4E] bg-[#EEF2EE] text-[#1A1A18] font-medium'
                      : 'border-[#E6E5E0] bg-white text-[#575751] hover:border-[#1A1A18]',
                  ].join(' ')}
                >
                  {s.methodName}
                </button>
              )
            })}
          </div>
          <p className="text-xs leading-relaxed text-[#575751]">
            {schedule.shortTip}
          </p>
        </div>

        {/* Vessel Selector */}
        <div className="space-y-2.5">
          <p className="text-[11px] tracking-[0.16em] uppercase text-[#8A8A82]">
            茶器容量（自动换算投茶量）
          </p>
          <div
            role="group"
            aria-label="选择茶器"
            className="flex flex-wrap gap-2"
          >
            {schedule.vessels.map((v) => {
              const active = v.id === vessel.id
              return (
                <button
                  key={v.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleVesselChange(v.id)}
                  className={[
                    'px-3 py-2 text-xs border transition-colors cursor-pointer text-left',
                    active
                      ? 'border-[#4A5D4E] bg-[#EEF2EE] text-[#1A1A18] font-medium'
                      : 'border-[#E6E5E0] bg-white text-[#575751] hover:border-[#1A1A18]',
                  ].join(' ')}
                >
                  <span>{v.name}</span>
                  <span className="tabular-nums text-[11px] text-[#8A8A82] ml-1.5">
                    {v.volumeMl}ml
                  </span>
                </button>
              )
            })}
          </div>
          <p className="text-xs leading-relaxed text-[#575751]">
            {vessel.materialNote}
          </p>
        </div>
      </section>

      {/* Borderless Key Metrics Strip */}
      <section
        aria-label="当前冲泡参数"
        className="grid grid-cols-3 divide-x divide-[#E6E5E0] border-y border-[#E6E5E0] bg-white py-4"
      >
        <div className="px-3 sm:px-5 text-center space-y-1">
          <p className="text-[11px] tracking-[0.12em] text-[#8A8A82]">
            建议水温
          </p>
          <p className="font-serif-editorial text-xl sm:text-2xl tabular-nums text-[#1A1A18]">
            {schedule.waterTempC}℃
          </p>
        </div>
        <div className="px-3 sm:px-5 text-center space-y-1">
          <p className="text-[11px] tracking-[0.12em] text-[#8A8A82]">
            建议投茶
          </p>
          <p
            data-testid="leaf-grams"
            className="font-serif-editorial text-xl sm:text-2xl tabular-nums text-[#4A5D4E]"
          >
            {leafGrams}g
          </p>
        </div>
        <div className="px-3 sm:px-5 text-center space-y-1">
          <p className="text-[11px] tracking-[0.12em] text-[#8A8A82]">
            润茶建议
          </p>
          <p className="font-serif-editorial text-xl sm:text-2xl tabular-nums text-[#1A1A18]">
            {schedule.rinseSeconds > 0
              ? formatDuration(schedule.rinseSeconds)
              : '免洗茶'}
          </p>
        </div>
      </section>

      {/* Main Serene Circular Timer Card */}
      <section className="bg-white border border-[#E6E5E0] px-5 py-8 sm:p-10 flex flex-col items-center space-y-7">
        {/* Status & Sound Toggle Bar */}
        <div className="w-full flex items-center justify-between text-xs">
          <span
            data-testid="timer-status"
            className={[
              'inline-flex items-center gap-2 tracking-[0.14em] px-2.5 py-1 border',
              session.status === 'infusion_complete' ||
              session.status === 'session_complete'
                ? 'border-[#4A5D4E] bg-[#EEF2EE] text-[#4A5D4E] font-medium'
                : session.status === 'running'
                  ? 'border-[#4A5D4E]/40 text-[#4A5D4E]'
                  : 'border-[#E6E5E0] text-[#8A8A82]',
            ].join(' ')}
          >
            {STATUS_LABELS[session.status]}
          </span>

          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-[#575751] hover:text-[#1A1A18] cursor-pointer"
            aria-label={soundEnabled ? '关闭出汤提示音' : '开启出汤提示音'}
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 stroke-[1.6]" />
            ) : (
              <VolumeX className="w-4 h-4 stroke-[1.6] text-[#8A8A82]" />
            )}
            <span className="text-[11px] tracking-[0.1em]">
              {soundEnabled ? '提示音开' : '已静音'}
            </span>
          </button>
        </div>

        {/* Circular Progress Ring + Tabular-Nums Clock */}
        <div className="relative w-60 h-60 sm:w-64 sm:h-64 flex items-center justify-center">
          <svg
            className="w-full h-full -rotate-90"
            viewBox="0 0 240 240"
            aria-hidden="true"
          >
            <circle
              cx="120"
              cy="120"
              r={radius}
              fill="none"
              stroke="#ECEBE6"
              strokeWidth="2.5"
            />
            <circle
              cx="120"
              cy="120"
              r={radius}
              fill="none"
              stroke="#4A5D4E"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-[stroke-dashoffset] duration-500 ease-linear"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 space-y-2">
            <p className="text-xs tracking-[0.16em] text-[#4A5D4E]">
              {currentStep?.label}
            </p>
            <p
              data-testid="timer-clock"
              className="text-5xl sm:text-[56px] font-light tabular-nums tracking-[0.04em] text-[#1A1A18] leading-none"
            >
              {formatClock(session.remainingSeconds)}
            </p>
            <p className="text-[11px] tabular-nums tracking-[0.1em] text-[#8A8A82]">
              本泡时长 {formatDuration(currentStep?.durationSeconds ?? 0)}
            </p>
          </div>
        </div>

        {/* Clear Completion Feedback Banner */}
        {session.status === 'infusion_complete' && (
          <div
            role="status"
            className="w-full max-w-md bg-[#EEF2EE] border border-[#4A5D4E]/30 px-4 py-3 text-center space-y-1"
          >
            <p className="text-sm font-medium text-[#4A5D4E] tracking-[0.1em]">
              出汤完成 · 请及时滤出茶汤
            </p>
            <p className="text-xs text-[#575751]">
              点击下方按钮即可进入下一泡计时
            </p>
          </div>
        )}

        {session.status === 'session_complete' && (
          <div
            role="status"
            className="w-full max-w-md bg-[#EEF2EE] border border-[#4A5D4E]/30 px-4 py-3 text-center space-y-1"
          >
            <p className="text-sm font-medium text-[#4A5D4E] tracking-[0.1em]">
              本轮冲泡已圆满完成
            </p>
            <p className="text-xs text-[#575751]">
              若茶味仍有余韵，可适当延长秒数续泡，或转入煮茶法慢煮叶底。
            </p>
          </div>
        )}

        {/* Thumb-Friendly Controls */}
        <div className="w-full max-w-md space-y-3">
          <button
            type="button"
            onClick={handlePrimaryAction}
            className="w-full py-4 px-6 bg-[#1A1A18] text-white hover:bg-[#4A5D4E] active:scale-[0.99] transition-all flex items-center justify-center gap-2.5 text-sm tracking-[0.18em] cursor-pointer"
          >
            {session.status === 'running' ? (
              <Pause className="w-4 h-4 stroke-[1.8]" />
            ) : (
              <Play className="w-4 h-4 stroke-[1.8]" />
            )}
            <span>{primaryButtonLabel}</span>
          </button>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setSession((prev) => resetCurrentStep(prev))}
              className="py-2.5 px-2 border border-[#E6E5E0] text-xs tracking-[0.08em] text-[#575751] hover:border-[#1A1A18] hover:text-[#1A1A18] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>重置本泡</span>
            </button>
            <button
              type="button"
              disabled={isLastStep}
              onClick={() => setSession((prev) => nextInfusion(prev))}
              className="py-2.5 px-2 border border-[#E6E5E0] text-xs tracking-[0.08em] text-[#575751] hover:border-[#1A1A18] hover:text-[#1A1A18] disabled:opacity-40 disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <SkipForward className="w-3.5 h-3.5" />
              <span>下一泡</span>
            </button>
            <button
              type="button"
              onClick={() => setSession((prev) => resetSession(prev))}
              className="py-2.5 px-2 border border-[#E6E5E0] text-xs tracking-[0.08em] text-[#575751] hover:border-[#1A1A18] hover:text-[#1A1A18] transition-colors cursor-pointer"
            >
              重置全部
            </button>
          </div>
        </div>
      </section>

      {/* Interactive Infusion Schedule Step Bar */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[11px] tracking-[0.14em] uppercase text-[#8A8A82]">
            Infusion Schedule · 出汤节奏（点击可切换任意泡次）
          </p>
          <span className="text-[11px] tabular-nums text-[#8A8A82] shrink-0 whitespace-nowrap">
            {session.currentStepIndex + 1} / {session.steps.length}
          </span>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
          {session.steps.map((step, idx) => {
            const isCurrent = idx === session.currentStepIndex
            const isPast = idx < session.currentStepIndex
            return (
              <button
                key={`${step.label}-${idx}`}
                type="button"
                onClick={() => setSession((prev) => selectStep(prev, idx))}
                aria-current={isCurrent ? 'step' : undefined}
                className={[
                  'p-3 border text-left transition-colors cursor-pointer space-y-1',
                  isCurrent
                    ? 'border-[#4A5D4E] bg-[#EEF2EE] text-[#1A1A18]'
                    : isPast
                      ? 'border-[#E6E5E0] bg-[#FAFAF8] text-[#8A8A82]'
                      : 'border-[#E6E5E0] bg-white text-[#575751] hover:border-[#1A1A18]',
                ].join(' ')}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-medium truncate">
                    {step.isRinse ? '温润泡' : step.label}
                  </span>
                  {isPast && (
                    <Check className="w-3 h-3 text-[#4A5D4E] shrink-0" />
                  )}
                </div>
                <p className="text-xs tabular-nums text-[#8A8A82]">
                  {formatDuration(step.durationSeconds)}
                </p>
              </button>
            )
          })}
        </div>
      </section>

      {/* Rinse Guidance & Brewing Notes */}
      <section className="bg-[#F4F3EE] border border-[#E6E5E0] p-6 space-y-4">
        <div className="space-y-1.5">
          <h2 className="text-xs tracking-[0.16em] uppercase text-[#4A5D4E]">
            润茶与冲泡要点
          </h2>
          <p className="text-sm leading-[1.85] text-[#1A1A18]">
            {schedule.rinseNote}
          </p>
        </div>

        {schedule.notes.length > 0 && (
          <ul className="space-y-2 border-t border-[#E6E5E0] pt-4">
            {schedule.notes.map((note, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-xs sm:text-[13px] leading-[1.8] text-[#575751]"
              >
                <span className="tabular-nums text-[#4A5D4E] shrink-0">
                  0{idx + 1}
                </span>
                <span>{note}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
