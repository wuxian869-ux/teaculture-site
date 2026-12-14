import type { BrewingMethodId, InfusionSchedule, TeaEntry, VesselOption } from './types'

export type BrewingSessionStatus =
  | 'idle'
  | 'running'
  | 'paused'
  | 'infusion_complete'
  | 'session_complete'

export interface BrewingStep {
  index: number
  label: string
  isRinse: boolean
  infusionNumber: number | null
  durationSeconds: number
}

export interface BrewingSessionState {
  teaSlug: string
  methodId: BrewingMethodId
  vesselId: string
  steps: BrewingStep[]
  currentStepIndex: number
  remainingSeconds: number
  status: BrewingSessionStatus
}

export function calculateLeafGrams(
  ratioGramsPer100Ml: number,
  vesselVolumeMl: number,
): number {
  if (ratioGramsPer100Ml <= 0 || vesselVolumeMl <= 0) {
    throw new Error('Ratio and vessel volume must be positive numbers')
  }
  const raw = (ratioGramsPer100Ml * vesselVolumeMl) / 100
  return Math.round(raw * 2) / 2
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds))
  const mins = Math.floor(safe / 60)
  const secs = safe % 60
  if (mins === 0) {
    return `${secs}秒`
  }
  return secs === 0 ? `${mins}分` : `${mins}分${secs.toString().padStart(2, '0')}秒`
}

export function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds))
  const mins = Math.floor(safe / 60)
  const secs = safe % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

export function buildBrewingSteps(schedule: InfusionSchedule): BrewingStep[] {
  const steps: BrewingStep[] = []
  let idx = 0
  if (schedule.rinseSeconds > 0) {
    steps.push({
      index: idx++,
      label: '温润泡（洗茶）',
      isRinse: true,
      infusionNumber: null,
      durationSeconds: schedule.rinseSeconds,
    })
  }
  schedule.infusionsSeconds.forEach((sec, i) => {
    const label =
      schedule.methodId === 'gongfu'
        ? `第 ${i + 1} 泡`
        : schedule.methodId === 'thermal'
          ? schedule.infusionsSeconds.length > 1
            ? `第 ${i + 1} 次闷泡`
            : '闷泡萃取'
          : schedule.infusionsSeconds.length > 1
            ? `第 ${i + 1} 壶煮茶`
            : '文火慢煮'
    steps.push({
      index: idx++,
      label,
      isRinse: false,
      infusionNumber: i + 1,
      durationSeconds: sec,
    })
  })
  return steps
}

export function getScheduleForMethod(
  tea: TeaEntry,
  methodId: BrewingMethodId,
): InfusionSchedule {
  const found = tea.brewingSchedules.find((s) => s.methodId === methodId)
  if (!found) {
    return tea.brewingSchedules[0]
  }
  return found
}

export function getVesselOption(
  schedule: InfusionSchedule,
  vesselId?: string,
): VesselOption {
  const found = vesselId
    ? schedule.vessels.find((v) => v.id === vesselId)
    : schedule.vessels.find((v) => v.id === schedule.defaultVesselId)
  return found ?? schedule.vessels[0]
}

export function createBrewingSession(
  tea: TeaEntry,
  methodId?: BrewingMethodId,
  vesselId?: string,
): BrewingSessionState {
  const schedule = methodId
    ? getScheduleForMethod(tea, methodId)
    : tea.brewingSchedules[0]
  const vessel = getVesselOption(schedule, vesselId)
  const steps = buildBrewingSteps(schedule)
  return {
    teaSlug: tea.slug,
    methodId: schedule.methodId,
    vesselId: vessel.id,
    steps,
    currentStepIndex: 0,
    remainingSeconds: steps[0]?.durationSeconds ?? 0,
    status: 'idle',
  }
}

export function startSession(state: BrewingSessionState): BrewingSessionState {
  if (state.status === 'session_complete' || state.steps.length === 0) {
    return state
  }
  if (state.status === 'infusion_complete') {
    const next = nextInfusion(state)
    return next.status === 'session_complete'
      ? next
      : { ...next, status: 'running' }
  }
  return { ...state, status: 'running' }
}

export function pauseSession(state: BrewingSessionState): BrewingSessionState {
  if (state.status !== 'running') return state
  return { ...state, status: 'paused' }
}

export function tickSession(
  state: BrewingSessionState,
  elapsedSeconds = 1,
): BrewingSessionState {
  if (state.status !== 'running') return state
  const nextRemaining = Math.max(0, state.remainingSeconds - elapsedSeconds)
  if (nextRemaining > 0) {
    return { ...state, remainingSeconds: nextRemaining }
  }
  const isLastStep = state.currentStepIndex >= state.steps.length - 1
  return {
    ...state,
    remainingSeconds: 0,
    status: isLastStep ? 'session_complete' : 'infusion_complete',
  }
}

export function nextInfusion(state: BrewingSessionState): BrewingSessionState {
  const nextIndex = state.currentStepIndex + 1
  if (nextIndex >= state.steps.length) {
    return {
      ...state,
      remainingSeconds: 0,
      status: 'session_complete',
    }
  }
  return {
    ...state,
    currentStepIndex: nextIndex,
    remainingSeconds: state.steps[nextIndex].durationSeconds,
    status: 'idle',
  }
}

export function selectStep(
  state: BrewingSessionState,
  stepIndex: number,
): BrewingSessionState {
  if (stepIndex < 0 || stepIndex >= state.steps.length) return state
  return {
    ...state,
    currentStepIndex: stepIndex,
    remainingSeconds: state.steps[stepIndex].durationSeconds,
    status: 'idle',
  }
}

export function resetCurrentStep(state: BrewingSessionState): BrewingSessionState {
  const current = state.steps[state.currentStepIndex]
  if (!current) return state
  return {
    ...state,
    remainingSeconds: current.durationSeconds,
    status: 'idle',
  }
}

export function resetSession(state: BrewingSessionState): BrewingSessionState {
  const first = state.steps[0]
  return {
    ...state,
    currentStepIndex: 0,
    remainingSeconds: first?.durationSeconds ?? 0,
    status: 'idle',
  }
}
