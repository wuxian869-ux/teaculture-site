import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Droplets,
  Flame,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Thermometer,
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
} from '../domain/brewingEngine'
import {
  restoreOrCreateBrewingRecord,
  savePersistedBrewingRecord,
  syncSessionWithClock,
  type PersistedBrewingRecord,
} from '../domain/brewingSessionStore'
import { allTeas, brandSignature, getTeaBySlug } from '../domain/teaRepository'
import type { BrewingMethodId } from '../domain/types'
import { playBrewingChime, unlockBrewingAudio } from '../utils/chime'

const VALID_METHODS = new Set<BrewingMethodId>(['gongfu', 'thermal', 'decoction'])

function parseMethodParam(raw: string | null): BrewingMethodId | null {
  if (!raw) return null
  return VALID_METHODS.has(raw as BrewingMethodId) ? (raw as BrewingMethodId) : null
}

function buildRecordFromNextSession(
  next: PersistedBrewingRecord['session'],
  nowMs = Date.now(),
): PersistedBrewingRecord {
  return {
    session: next,
    deadlineMs:
      next.status === 'running' ? nowMs + next.remainingSeconds * 1000 : null,
  }
}

export function BrewingTimerPage() {
  const { slug } = useParams<{ slug?: string }>()
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()

  const requestedMethod = parseMethodParam(searchParams.get('method'))
  const tea = useMemo(() => {
    if (!slug) {
      return getTeaBySlug('liubao') ?? allTeas[0]
    }
    return getTeaBySlug(slug)
  }, [slug])

  const [record, setRecord] = useState<PersistedBrewingRecord>(() =>
    tea
      ? restoreOrCreateBrewingRecord(tea, requestedMethod)
      : {
          session: createBrewingSession(allTeas[0]),
          deadlineMs: null,
        },
  )
  const [soundEnabled, setSoundEnabled] = useState(true)
  const prevStatusRef = useRef(record.session.status)

  useEffect(() => {
    document.title = tea
      ? `${tea.name} 冲泡计时器 · ${brandSignature.name}`
      : `未找到茶品 · ${brandSignature.name}`
  }, [tea])

  useEffect(() => {
    if (!tea) return
    const nextRecord = restoreOrCreateBrewingRecord(tea, requestedMethod)
    setRecord(nextRecord)
    prevStatusRef.current = nextRecord.session.status
  }, [tea, requestedMethod])

  useEffect(() => {
    if (!tea) return
    savePersistedBrewingRecord(record)
  }, [record, tea])

  useEffect(() => {
    if (record.session.status !== 'running' || record.deadlineMs === null) return

    const syncNow = () => {
      setRecord((prev) => syncSessionWithClock(prev, Date.now()))
    }

    const timer = window.setInterval(syncNow, 250)
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncNow()
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)
    window.addEventListener('focus', syncNow)

    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', handleVisibility)
      window.removeEventListener('focus', syncNow)
    }
  }, [record.session.status, record.deadlineMs])

  useEffect(() => {
    const prev = prevStatusRef.current
    const current = record.session.status
    if (
      soundEnabled &&
      prev === 'running' &&
      (current === 'infusion_complete' || current === 'session_complete')
    ) {
      playBrewingChime()
    }
    prevStatusRef.current = current
  }, [record.session.status, soundEnabled])

  if (!tea) {
    return (
      <div className="max-w-3xl mx-auto px-5 sm:px-8 py-24 text-center space-y-6">
        <p className="text-xs tracking-[0.2em] uppercase text-[#6B6B63]">
          Tea Not Found
        </p>
        <h1 className="font-serif-editorial text-2xl tracking-[0.1em]">
          未找到对应的冲泡茶品
        </h1>
        <p className="text-sm text-[#575751]">
          请从已收录的中国茶列表中选择茶叶启动冲泡计时。
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/brew"
            className="inline-flex items-center gap-2 bg-[#1A1A18] text-white px-5 py-2.5 text-xs tracking-[0.14em] hover:bg-[#4A5D4E] transition-colors"
          >
            <span>进入默认冲泡计时器</span>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-2 border border-[#1A1A18] px-5 py-2.5 text-xs tracking-[0.14em] hover:bg-[#1A1A18] hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>返回馆藏导览</span>
          </Link>
        </div>
      </div>
    )
  }

  const { session } = record
  const schedule = getScheduleForMethod(tea, session.methodId)
  const vessel = getVesselOption(schedule, session.vesselId)
  const leafGrams = calculateLeafGrams(
    schedule.ratioGramsPer100Ml,
    vessel.volumeMl,
  )
  const currentStep = session.steps[session.currentStepIndex] ?? session.steps[0]
  const totalStepSeconds = Math.max(1, currentStep?.durationSeconds ?? 1)
  const progressRatio = Math.min(
    1,
    Math.max(0, session.remainingSeconds / totalStepSeconds),
  )

  const radius = 104
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference * (1 - progressRatio)

  const handleTeaChange = (nextSlug: string) => {
    navigate(`/brew/${nextSlug}`)
  }

  const handleMethodChange = (methodId: BrewingMethodId) => {
    const next = buildRecordFromNextSession(createBrewingSession(tea, methodId))
    savePersistedBrewingRecord(next)
    setRecord(next)
    setSearchParams({ method: methodId }, { replace: true })
  }

  const handleVesselChange = (vesselId: string) => {
    const next = buildRecordFromNextSession(
      createBrewingSession(tea, session.methodId, vesselId),
    )
    savePersistedBrewingRecord(next)
    setRecord(next)
  }

  const handlePrimaryAction = () => {
    if (soundEnabled) {
      unlockBrewingAudio()
    }
    if (session.status === 'running') {
      setRecord((prev) => {
        const synced = syncSessionWithClock(prev, Date.now())
        return {
          session: pauseSession(synced.session),
          deadlineMs: null,
        }
      })
    } else if (session.status === 'session_complete') {
      setRecord((prev) =>
        buildRecordFromNextSession(startSession(resetSession(prev.session))),
      )
    } else {
      setRecord((prev) =>
        buildRecordFromNextSession(startSession(prev.session)),
      )
    }
  }

  const handleSoundToggle = () => {
    setSoundEnabled((prev) => {
      const next = !prev
      if (next) {
        unlockBrewingAudio()
      }
      return next
    })
  }

  const primaryButtonLabel = (() => {
    switch (session.status) {
      case 'running':
        return '暂停'
      case 'paused':
        return '继续计时'
      case 'infusion_complete':
        return '进入下一泡并计时'
      case 'session_complete':
        return '重新开始本轮冲泡'
      default:
        return '开始计时'
    }
  })()

  const isLastStep = session.currentStepIndex >= session.steps.length - 1

  return (
    <div className="max-w-3xl mx-auto px-5 sm:px-8 pt-8 pb-16 sm:pt-12 sm:pb-20 space-y-10">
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

        <div className="space-y-2">
          <p className="text-[11px] tracking-[0.16em] uppercase text-[#6B6B63]">
            切换茶叶
          </p>
          <div
            role="group"
            aria-label="切换茶叶"
            className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
          >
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
        </div>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2.5">
          <p className="text-[11px] tracking-[0.16em] uppercase text-[#6B6B63]">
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

        <div className="space-y-2.5">
          <p className="text-[11px] tracking-[0.16em] uppercase text-[#6B6B63]">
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
                    'px-3 py-2 text-xs tracking-[0.06em] border transition-colors cursor-pointer',
                    active
                      ? 'border-[#4A5D4E] bg-[#EEF2EE] text-[#1A1A18] font-medium'
                      : 'border-[#E6E5E0] bg-white text-[#575751] hover:border-[#1A1A18]',
                  ].join(' ')}
                >
                  <span>{v.name}</span>
                  <span className="ml-1.5 text-[11px] tabular-nums text-[#6B6B63]">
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

      <section
        aria-label="当前冲泡参数"
        className="grid grid-cols-3 border-y border-[#E6E5E0] bg-white divide-x divide-[#E6E5E0]"
      >
        <div className="py-4 px-3 sm:px-5 text-center space-y-1">
          <p className="inline-flex items-center justify-center gap-1 text-[11px] tracking-[0.1em] text-[#6B6B63]">
            <Thermometer className="w-3.5 h-3.5 text-[#4A5D4E]" />
            <span>水温</span>
          </p>
          <p
            data-testid="metric-temp"
            className="font-serif-editorial text-xl sm:text-2xl tabular-nums text-[#1A1A18]"
          >
            {schedule.waterTempC}℃
          </p>
        </div>

        <div className="py-4 px-3 sm:px-5 text-center space-y-1">
          <p className="inline-flex items-center justify-center gap-1 text-[11px] tracking-[0.1em] text-[#6B6B63]">
            <Flame className="w-3.5 h-3.5 text-[#4A5D4E]" />
            <span>投茶量</span>
          </p>
          <p
            data-testid="metric-grams"
            className="font-serif-editorial text-xl sm:text-2xl tabular-nums text-[#4A5D4E]"
          >
            {leafGrams}g
          </p>
        </div>

        <div className="py-4 px-3 sm:px-5 text-center space-y-1">
          <p className="inline-flex items-center justify-center gap-1 text-[11px] tracking-[0.1em] text-[#6B6B63]">
            <Droplets className="w-3.5 h-3.5 text-[#4A5D4E]" />
            <span>茶器容量</span>
          </p>
          <p
            data-testid="metric-volume"
            className="font-serif-editorial text-xl sm:text-2xl tabular-nums text-[#1A1A18]"
          >
            {vessel.volumeMl}ml
          </p>
        </div>
      </section>

      <section className="bg-white border border-[#E6E5E0] px-5 py-8 sm:p-10 flex flex-col items-center space-y-7">
        <div className="w-full flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span
              className={[
                'w-2 h-2 rounded-full',
                session.status === 'running'
                  ? 'bg-[#4A5D4E] animate-pulse'
                  : session.status === 'infusion_complete' ||
                      session.status === 'session_complete'
                    ? 'bg-[#6B2D1F]'
                    : 'bg-[#D8D7D0]',
              ].join(' ')}
              aria-hidden="true"
            />
            <span className="text-xs tracking-[0.14em] text-[#575751]">
              {currentStep?.label}
            </span>
          </div>

          <button
            type="button"
            onClick={handleSoundToggle}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? '关闭提示音' : '开启提示音'}
            className="inline-flex items-center gap-1.5 text-xs text-[#575751] hover:text-[#1A1A18] transition-colors cursor-pointer"
          >
            {soundEnabled ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-[#4A5D4E]" />
                <span>提示音开</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5 text-[#6B6B63]" />
                <span>静音</span>
              </>
            )}
          </button>
        </div>

        <div className="relative w-60 h-60 sm:w-64 sm:h-64 flex items-center justify-center">
          <svg
            viewBox="0 0 240 240"
            className="w-full h-full -rotate-90"
            aria-hidden="true"
          >
            <circle
              cx="120"
              cy="120"
              r={radius}
              fill="none"
              stroke="#ECEBE6"
              strokeWidth="3"
            />
            <circle
              cx="120"
              cy="120"
              r={radius}
              fill="none"
              stroke={
                session.status === 'infusion_complete' ||
                session.status === 'session_complete'
                  ? '#6B2D1F'
                  : '#4A5D4E'
              }
              strokeWidth="3.5"
              strokeLinecap="butt"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className={
                session.status === 'running'
                  ? 'transition-[stroke-dashoffset] duration-300 ease-linear'
                  : ''
              }
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
            <span className="text-[11px] tracking-[0.18em] uppercase text-[#6B6B63]">
              {currentStep?.isRinse ? '温润醒茶' : schedule.methodName}
            </span>
            <p
              data-testid="timer-clock"
              aria-live="polite"
              className="font-serif-editorial text-5xl sm:text-[54px] tabular-nums tracking-[0.06em] text-[#1A1A18] mt-1"
            >
              {formatClock(session.remainingSeconds)}
            </p>
            <p className="text-xs text-[#6B6B63] tabular-nums mt-2">
              本步建议 {formatDuration(currentStep?.durationSeconds ?? 0)}
            </p>
          </div>
        </div>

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
              onClick={() =>
                setRecord((prev) =>
                  buildRecordFromNextSession(resetCurrentStep(prev.session)),
                )
              }
              className="py-2.5 px-2 border border-[#E6E5E0] text-xs tracking-[0.08em] text-[#575751] hover:border-[#1A1A18] hover:text-[#1A1A18] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>重置本泡</span>
            </button>
            <button
              type="button"
              disabled={isLastStep}
              onClick={() =>
                setRecord((prev) =>
                  buildRecordFromNextSession(nextInfusion(prev.session)),
                )
              }
              className="py-2.5 px-2 border border-[#E6E5E0] text-xs tracking-[0.08em] text-[#575751] hover:border-[#1A1A18] hover:text-[#1A1A18] disabled:opacity-40 disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <SkipForward className="w-3.5 h-3.5" />
              <span>下一泡</span>
            </button>
            <button
              type="button"
              onClick={() =>
                setRecord((prev) =>
                  buildRecordFromNextSession(resetSession(prev.session)),
                )
              }
              className="py-2.5 px-2 border border-[#E6E5E0] text-xs tracking-[0.08em] text-[#575751] hover:border-[#1A1A18] hover:text-[#1A1A18] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>重置全部</span>
            </button>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[11px] tracking-[0.14em] uppercase text-[#6B6B63]">
            Infusion Schedule · 出汤节奏（点击可切换任意泡次）
          </p>
          <span className="text-[11px] tabular-nums text-[#6B6B63] shrink-0 whitespace-nowrap">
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
                onClick={() =>
                  setRecord((prev) =>
                    buildRecordFromNextSession(selectStep(prev.session, idx)),
                  )
                }
                aria-current={isCurrent ? 'step' : undefined}
                className={[
                  'p-3 border text-left transition-colors cursor-pointer space-y-1',
                  isCurrent
                    ? 'border-[#4A5D4E] bg-[#EEF2EE] text-[#1A1A18]'
                    : isPast
                      ? 'border-[#E6E5E0] bg-[#FAFAF8] text-[#6B6B63]'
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
                <p className="text-xs tabular-nums text-[#6B6B63]">
                  {formatDuration(step.durationSeconds)}
                </p>
              </button>
            )
          })}
        </div>
      </section>

      <section className="border-t border-[#E6E5E0] pt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-2.5">
          <p className="text-[11px] tracking-[0.2em] uppercase text-[#4A5D4E]">
            温润泡指引
          </p>
          <p className="text-sm leading-[1.85] text-[#575751]">
            {schedule.rinseNote}
          </p>
        </div>

        <div className="space-y-2.5">
          <p className="text-[11px] tracking-[0.2em] uppercase text-[#4A5D4E]">
            冲泡要点
          </p>
          <ul className="space-y-2">
            {schedule.notes.map((note, idx) => (
              <li
                key={idx}
                className="text-sm leading-[1.8] text-[#575751] flex items-start gap-2.5"
              >
                <span className="text-[11px] tabular-nums text-[#6B6B63] pt-1">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
