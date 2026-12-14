import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  Bell,
  BellOff,
  CheckCircle2,
  Droplets,
  Info,
  Pause,
  Play,
  RotateCcw,
  Scale,
  SkipForward,
  Thermometer,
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
import { playGentleChime } from '../utils/chime'

const VALID_METHODS: BrewingMethodId[] = ['gongfu', 'thermal', 'decoction']

function parseMethodParam(raw: string | null): BrewingMethodId | undefined {
  if (raw && VALID_METHODS.includes(raw as BrewingMethodId)) {
    return raw as BrewingMethodId
  }
  return undefined
}

export function BrewPage() {
  const { slug } = useParams<{ slug?: string }>()
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()

  const activeTea = (slug ? getTeaBySlug(slug) : undefined) ?? allTeas[0]
  const requestedMethod = parseMethodParam(searchParams.get('method'))

  const [session, setSession] = useState<BrewingSessionState>(() =>
    createBrewingSession(activeTea, requestedMethod),
  )
  const [soundEnabled, setSoundEnabled] = useState(true)

  // Sync session when route tea slug or query method changes externally
  useEffect(() => {
    setSession((prev) => {
      const targetSchedule = requestedMethod
        ? getScheduleForMethod(activeTea, requestedMethod)
        : activeTea.brewingSchedules[0]

      if (
        prev.teaSlug === activeTea.slug &&
        (!requestedMethod || prev.methodId === targetSchedule.methodId)
      ) {
        return prev
      }
      return createBrewingSession(activeTea, requestedMethod)
    })
  }, [activeTea, requestedMethod])

  // Real 1-second countdown interval powered by brewingEngine.tickSession
  useEffect(() => {
    if (session.status !== 'running') return
    const timerId = window.setInterval(() => {
      setSession((prev) => tickSession(prev, 1))
    }, 1000)
    return () => window.clearInterval(timerId)
  }, [session.status])

  // Play gentle chime on transition from running -> infusion_complete / session_complete
  const prevStatusRef = useRef(session.status)
  useEffect(() => {
    const prev = prevStatusRef.current
    if (
      prev === 'running' &&
      (session.status === 'infusion_complete' ||
        session.status === 'session_complete') &&
      soundEnabled
    ) {
      playGentleChime()
    }
    prevStatusRef.current = session.status
  }, [session.status, soundEnabled])

  const schedule = getScheduleForMethod(activeTea, session.methodId)
  const vessel = getVesselOption(schedule, session.vesselId)
  const leafGrams = calculateLeafGrams(
    schedule.ratioGramsPer100Ml,
    vessel.volumeMl,
  )
  const currentStep = session.steps[session.currentStepIndex]
  const totalStepDuration = currentStep?.durationSeconds || 1
  const elapsedRatio = Math.min(
    1,
    Math.max(0, 1 - session.remainingSeconds / totalStepDuration),
  )

  const handleSelectTea = (nextSlug: string) => {
    const targetTea = getTeaBySlug(nextSlug)
    if (!targetTea) return
    setSession(createBrewingSession(targetTea))
    navigate(`/brew/${nextSlug}`, { replace: true })
  }

  const handleSelectMethod = (methodId: BrewingMethodId) => {
    setSession(createBrewingSession(activeTea, methodId))
    setSearchParams({ method: methodId }, { replace: true })
  }

  const handleSelectVessel = (vesselId: string) => {
    setSession((prev) => ({
      ...prev,
      vesselId,
    }))
  }

  const handlePrimaryToggle = () => {
    setSession((prev) => {
      if (prev.status === 'running') {
        return pauseSession(prev)
      }
      if (prev.status === 'session_complete') {
        return startSession(resetSession(prev))
      }
      return startSession(prev)
    })
  }

  const primaryButtonLabel =
    session.status === 'running'
      ? '暂停计时'
      : session.status === 'paused'
        ? '继续计时'
        : session.status === 'infusion_complete'
          ? '开始下一泡'
          : session.status === 'session_complete'
            ? '重新开始本轮'
            : '开始计时'

  const statusText =
    session.status === 'running'
      ? '正在萃取计时'
      : session.status === 'paused'
        ? '已暂停'
        : session.status === 'infusion_complete'
          ? '出汤时间到'
          : session.status === 'session_complete'
            ? '本轮冲泡完成'
            : '准备就绪'

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
      {/* Compact Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-[#E4DBCD]">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#A63D2F] font-medium">
            Interactive Brewing Timer
          </p>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#231F1C] mt-0.5">
            交互式冲泡指南与计时器
          </h1>
        </div>
        <Link
          to={`/tea/${activeTea.slug}`}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#A63D2F] hover:underline self-start sm:self-auto"
        >
          <span>查看「{activeTea.name}」茶品志</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Step 1: Tea Selector (All 7 Teas, Horizontal Scroll on Mobile) */}
      <section aria-label="选择茶品" className="space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-[#5C5349]">1. 选择茶品</span>
          <span className="text-[#82776B]">共收录 {allTeas.length} 款代表茶目</span>
        </div>
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
          {allTeas.map((t) => {
            const isSelected = t.slug === activeTea.slug
            return (
              <button
                key={t.slug}
                type="button"
                onClick={() => handleSelectTea(t.slug)}
                aria-pressed={isSelected}
                className={`shrink-0 px-3.5 py-2 rounded-lg text-sm transition-colors border ${
                  isSelected
                    ? 'bg-[#231F1C] text-[#FAF7F2] border-[#231F1C] font-medium'
                    : 'bg-[#FFFDF9] text-[#5C5349] border-[#E4DBCD] hover:border-[#C8B9A4] hover:text-[#231F1C]'
                }`}
              >
                <span>{t.name}</span>
                {t.depth === 'monograph' && (
                  <span
                    className={`ml-1.5 text-[10px] px-1.5 py-0.5 rounded-sm ${
                      isSelected
                        ? 'bg-[#A63D2F] text-[#FAF7F2]'
                        : 'bg-[#F1EBE1] text-[#A63D2F]'
                    }`}
                  >
                    深度志
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </section>

      {/* Step 2 & 3: Brewing Method Tabs + Vessel Selector */}
      <section className="grid sm:grid-cols-2 gap-4">
        {/* Brewing Method Tabs */}
        <div className="rounded-xl border border-[#E4DBCD] bg-[#FFFDF9] p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#5C5349]">2. 冲泡方式</span>
            <span className="text-[#82776B]">
              支持 {activeTea.brewingSchedules.length} 种方式
            </span>
          </div>
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="冲泡方式">
            {activeTea.brewingSchedules.map((s) => {
              const isSelected = s.methodId === schedule.methodId
              return (
                <button
                  key={s.methodId}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectMethod(s.methodId)}
                  className={`flex-1 min-w-[84px] py-2.5 px-3 rounded-lg text-sm font-medium transition-colors border ${
                    isSelected
                      ? 'bg-[#A63D2F] text-[#FAF7F2] border-[#A63D2F]'
                      : 'bg-[#FAF7F2] text-[#5C5349] border-[#E4DBCD] hover:border-[#A63D2F]/50'
                  }`}
                >
                  {s.methodName}
                </button>
              )
            })}
          </div>
          <p className="text-xs text-[#82776B] leading-relaxed">
            {schedule.shortTip}
          </p>
        </div>

        {/* Vessel Selector */}
        <div className="rounded-xl border border-[#E4DBCD] bg-[#FFFDF9] p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#5C5349]">3. 选择茶器（自动算茶量）</span>
            <span className="text-[#82776B] tabular-nums">
              {schedule.ratioGramsPer100Ml}g / 100ml
            </span>
          </div>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="选择茶器">
            {schedule.vessels.map((v) => {
              const isSelected = v.id === vessel.id
              return (
                <button
                  key={v.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => handleSelectVessel(v.id)}
                  className={`flex-1 min-w-[110px] text-left py-2 px-3 rounded-lg border transition-colors ${
                    isSelected
                      ? 'bg-[#F1EBE1] border-[#A63D2F] text-[#231F1C]'
                      : 'bg-[#FAF7F2] border-[#E4DBCD] text-[#5C5349] hover:border-[#C8B9A4]'
                  }`}
                >
                  <div className="text-xs font-medium">{v.name}</div>
                  <div className="text-[11px] text-[#82776B] tabular-nums">
                    {v.volumeMl}ml
                  </div>
                </button>
              )
            })}
          </div>
          <p className="text-xs text-[#82776B] leading-relaxed">
            {vessel.materialNote}
          </p>
        </div>
      </section>

      {/* Live Parameter Strip */}
      <section
        aria-label="当前冲泡参数"
        className="grid grid-cols-3 gap-2.5 sm:gap-4"
      >
        <div className="rounded-xl border border-[#E4DBCD] bg-[#F1EBE1]/70 p-3.5 text-center">
          <div className="inline-flex items-center gap-1 text-[11px] text-[#82776B]">
            <Thermometer className="w-3.5 h-3.5 text-[#A63D2F]" />
            <span>建议水温</span>
          </div>
          <div
            data-testid="live-water-temp"
            className="font-editorial text-xl sm:text-2xl font-semibold text-[#231F1C] tabular-nums mt-1"
          >
            {schedule.waterTempC}℃
          </div>
        </div>

        <div className="rounded-xl border border-[#E4DBCD] bg-[#F1EBE1]/70 p-3.5 text-center">
          <div className="inline-flex items-center gap-1 text-[11px] text-[#82776B]">
            <Scale className="w-3.5 h-3.5 text-[#A63D2F]" />
            <span>精准投茶</span>
          </div>
          <div
            data-testid="live-leaf-grams"
            className="font-editorial text-xl sm:text-2xl font-semibold text-[#A63D2F] tabular-nums mt-1"
          >
            {leafGrams}g
          </div>
        </div>

        <div className="rounded-xl border border-[#E4DBCD] bg-[#F1EBE1]/70 p-3.5 text-center">
          <div className="inline-flex items-center gap-1 text-[11px] text-[#82776B]">
            <Droplets className="w-3.5 h-3.5 text-[#A63D2F]" />
            <span>茶器容量</span>
          </div>
          <div
            data-testid="live-vessel-volume"
            className="font-editorial text-xl sm:text-2xl font-semibold text-[#231F1C] tabular-nums mt-1"
          >
            {vessel.volumeMl}ml
          </div>
        </div>
      </section>

      {/* Main Countdown Timer Card (Mobile One-Handed Ergonomics) */}
      <section
        aria-label="冲泡倒计时器"
        className="rounded-2xl border border-[#E4DBCD] bg-[#FFFDF9] p-5 sm:p-7 shadow-xs space-y-5"
      >
        {/* Top Row: Step Title, Status Pill, Chime Toggle */}
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span
                data-testid="current-step-label"
                className="font-editorial text-lg sm:text-xl font-semibold text-[#231F1C]"
              >
                {currentStep?.label ?? '冲泡步骤'}
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-[#F1EBE1] text-[#5C5349] tabular-nums">
                {session.currentStepIndex + 1} / {session.steps.length}
              </span>
            </div>
            <p className="text-xs text-[#82776B] mt-0.5">
              {activeTea.name} · {schedule.methodName} · 设定 {formatDuration(totalStepDuration)}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            aria-pressed={soundEnabled}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#E4DBCD] bg-[#FAF7F2] text-xs text-[#5C5349] hover:border-[#A63D2F]/50 transition-colors"
            title="出汤提示音开关"
          >
            {soundEnabled ? (
              <Bell className="w-3.5 h-3.5 text-[#A63D2F]" />
            ) : (
              <BellOff className="w-3.5 h-3.5 text-[#82776B]" />
            )}
            <span>{soundEnabled ? '提示音开' : '已静音'}</span>
          </button>
        </div>

        {/* Visual Completion Banner ("出汤提示 / 进入下一泡") */}
        {session.status === 'infusion_complete' && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-xl border border-[#A63D2F]/40 bg-[#A63D2F]/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-[#A63D2F] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#A63D2F]">
                  出汤提示：{currentStep?.label} 时间已到，请立即出汤！
                </p>
                <p className="text-xs text-[#5C5349] mt-0.5">
                  出汤完毕后可点击进入下一泡继续计时。
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSession((prev) => nextInfusion(prev))}
              className="shrink-0 px-4 py-2 rounded-lg bg-[#A63D2F] text-[#FAF7F2] text-xs font-medium hover:bg-[#883024] transition-colors"
            >
              进入下一泡
            </button>
          </div>
        )}

        {session.status === 'session_complete' && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-xl border border-[#4A6B53]/40 bg-[#4A6B53]/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-[#4A6B53] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#2F4B37]">
                  本轮冲泡已全部完成
                </p>
                <p className="text-xs text-[#5C5349] mt-0.5">
                  若茶味尚浓，可重置尾泡适当延长秒数，或转入煮茶法继续品饮尾水。
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSession((prev) => resetSession(prev))}
              className="shrink-0 px-4 py-2 rounded-lg bg-[#4A6B53] text-[#FAF7F2] text-xs font-medium hover:bg-[#3A5742] transition-colors"
            >
              重新开始
            </button>
          </div>
        )}

        {/* Crisp Large Countdown Display & Progress Bar */}
        <div className="py-4 sm:py-6 text-center space-y-4">
          <div
            data-testid="timer-clock"
            className={`font-editorial text-6xl sm:text-7xl font-semibold tracking-tight tabular-nums transition-colors ${
              session.status === 'infusion_complete'
                ? 'text-[#A63D2F]'
                : session.status === 'running'
                  ? 'text-[#231F1C]'
                  : 'text-[#3B352F]'
            }`}
          >
            {formatClock(session.remainingSeconds)}
          </div>

          <div className="max-w-md mx-auto space-y-2">
            <div className="h-2 w-full rounded-full bg-[#EFE8DC] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  session.status === 'infusion_complete'
                    ? 'bg-[#A63D2F]'
                    : session.status === 'session_complete'
                      ? 'bg-[#4A6B53]'
                      : 'bg-[#A63D2F]'
                }`}
                style={{ width: `${Math.round(elapsedRatio * 100)}%` }}
              />
            </div>
            <div
              data-testid="timer-status"
              className="text-xs text-[#82776B] tracking-wide"
            >
              {statusText}
            </div>
          </div>
        </div>

        {/* One-Handed Ergonomic Large Control Buttons */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={handlePrimaryToggle}
            className={`w-full min-h-[54px] rounded-xl text-base font-medium inline-flex items-center justify-center gap-2 transition-colors shadow-xs active:scale-[0.99] ${
              session.status === 'running'
                ? 'bg-[#231F1C] text-[#FAF7F2] hover:bg-[#3A342F]'
                : 'bg-[#A63D2F] text-[#FAF7F2] hover:bg-[#883024]'
            }`}
          >
            {session.status === 'running' ? (
              <Pause className="w-5 h-5" />
            ) : (
              <Play className="w-5 h-5" />
            )}
            <span>{primaryButtonLabel}</span>
          </button>

          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => setSession((prev) => nextInfusion(prev))}
              disabled={session.currentStepIndex >= session.steps.length - 1}
              className="min-h-[46px] rounded-xl border border-[#E4DBCD] bg-[#FAF7F2] text-[#231F1C] text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1.5 hover:border-[#A63D2F]/60 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <SkipForward className="w-4 h-4" />
              <span>下一泡</span>
            </button>

            <button
              type="button"
              onClick={() => setSession((prev) => resetCurrentStep(prev))}
              className="min-h-[46px] rounded-xl border border-[#E4DBCD] bg-[#FAF7F2] text-[#231F1C] text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1.5 hover:border-[#A63D2F]/60 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>重置本泡</span>
            </button>

            <button
              type="button"
              onClick={() => setSession((prev) => resetSession(prev))}
              className="min-h-[46px] rounded-xl border border-[#E4DBCD] bg-[#FAF7F2] text-[#5C5349] text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1.5 hover:border-[#A63D2F]/60 hover:text-[#231F1C] transition-colors"
            >
              <span>重置全程</span>
            </button>
          </div>
        </div>

        {/* Clickable Infusion Schedule Step Pills */}
        <div className="pt-4 border-t border-[#EFE8DC] space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#5C5349]">
              冲泡节奏（点击任意泡次直接跳转）
            </span>
            <span className="text-[#82776B]">共 {session.steps.length} 步</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {session.steps.map((step) => {
              const isCurrent = step.index === session.currentStepIndex
              const isPast = step.index < session.currentStepIndex
              return (
                <button
                  key={step.index}
                  type="button"
                  onClick={() => setSession((prev) => selectStep(prev, step.index))}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`px-3 py-2 rounded-lg border text-xs transition-colors flex items-center gap-1.5 ${
                    isCurrent
                      ? 'bg-[#A63D2F] text-[#FAF7F2] border-[#A63D2F] font-medium'
                      : isPast
                        ? 'bg-[#F1EBE1] text-[#82776B] border-[#E4DBCD]'
                        : 'bg-[#FAF7F2] text-[#231F1C] border-[#E4DBCD] hover:border-[#A63D2F]/60'
                  }`}
                >
                  <span>{step.isRinse ? '温润泡' : step.label}</span>
                  <span
                    className={`tabular-nums ${
                      isCurrent ? 'text-[#FAF7F2]/85' : 'text-[#82776B]'
                    }`}
                  >
                    {formatDuration(step.durationSeconds)}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* Rinse Note & Brewing Tips */}
      <section className="rounded-xl border border-[#E4DBCD] bg-[#F1EBE1]/60 p-5 space-y-3">
        <div className="flex items-center gap-2 text-xs font-medium text-[#A63D2F]">
          <Info className="w-4 h-4" />
          <span>润茶与冲泡要点 · {activeTea.name}（{schedule.methodName}）</span>
        </div>
        <p className="text-sm text-[#231F1C] leading-relaxed">
          <strong className="font-medium">润茶建议：</strong>
          {schedule.rinseNote}
        </p>
        {schedule.notes.length > 0 && (
          <ul className="space-y-1.5 text-xs sm:text-sm text-[#5C5349] list-disc pl-5">
            {schedule.notes.map((note, idx) => (
              <li key={idx} className="leading-relaxed">
                {note}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
