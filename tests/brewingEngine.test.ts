import { describe, expect, it } from 'vitest'
import {
  buildBrewingSteps,
  calculateLeafGrams,
  createBrewingSession,
  formatClock,
  formatDuration,
  getScheduleForMethod,
  nextInfusion,
  pauseSession,
  resetCurrentStep,
  resetSession,
  selectStep,
  startSession,
  tickSession,
} from '../src/domain/brewingEngine'
import { getTeaBySlug } from '../src/domain/teaRepository'

describe('Brewing Engine domain logic', () => {
  const liubao = getTeaBySlug('liubao')!
  const puerh = getTeaBySlug('puerh')!
  const longjing = getTeaBySlug('longjing')!

  it('calculates leaf dosage rounded to nearest 0.5g based on vessel volume', () => {
    expect(calculateLeafGrams(5.5, 120)).toBe(6.5)
    expect(calculateLeafGrams(5.5, 150)).toBe(8.5)
    expect(calculateLeafGrams(1.2, 500)).toBe(6)
    expect(calculateLeafGrams(1.0, 600)).toBe(6)
    expect(() => calculateLeafGrams(0, 120)).toThrow()
  })

  it('builds rinse + progressive infusion steps for Gongfu dark tea and skips rinse for Longjing', () => {
    const liubaoGongfu = buildBrewingSteps(getScheduleForMethod(liubao, 'gongfu'))
    expect(liubaoGongfu[0].isRinse).toBe(true)
    expect(liubaoGongfu[0].durationSeconds).toBe(8)
    expect(liubaoGongfu[1].label).toBe('第 1 泡')
    expect(liubaoGongfu[1].durationSeconds).toBe(8)

    const longjingGongfu = buildBrewingSteps(getScheduleForMethod(longjing, 'gongfu'))
    expect(longjingGongfu[0].isRinse).toBe(false)
    expect(longjingGongfu[0].label).toBe('第 1 泡')
  })

  it('supports Thermal Steeping and Decoction schedules for Liubao and Pu-erh', () => {
    const thermalSession = createBrewingSession(liubao, 'thermal', 'flask-500')
    expect(thermalSession.methodId).toBe('thermal')
    expect(thermalSession.vesselId).toBe('flask-500')
    expect(thermalSession.steps[1].durationSeconds).toBe(1200)

    const decoctionSession = createBrewingSession(puerh, 'decoction', 'clay-kettle-600')
    expect(decoctionSession.methodId).toBe('decoction')
    expect(decoctionSession.steps[1].durationSeconds).toBe(240)
  })

  it('runs a full Brewing Session lifecycle: start, tick, pause, resume, complete infusion, advance, reset', () => {
    let s = createBrewingSession(liubao, 'gongfu')
    expect(s.status).toBe('idle')
    expect(s.remainingSeconds).toBe(8)

    s = startSession(s)
    expect(s.status).toBe('running')

    s = tickSession(s, 3)
    expect(s.remainingSeconds).toBe(5)

    s = pauseSession(s)
    expect(s.status).toBe('paused')
    expect(tickSession(s, 2).remainingSeconds).toBe(5)

    s = startSession(s)
    s = tickSession(s, 5)
    expect(s.remainingSeconds).toBe(0)
    expect(s.status).toBe('infusion_complete')

    // Pressing start from infusion_complete advances to next infusion and runs
    s = startSession(s)
    expect(s.currentStepIndex).toBe(1)
    expect(s.status).toBe('running')

    // Jumping to the last step and finishing reaches session_complete
    s = selectStep(s, s.steps.length - 1)
    s = startSession(s)
    s = tickSession(s, s.remainingSeconds)
    expect(s.status).toBe('session_complete')

    // Reset current vs reset entire session
    s = resetCurrentStep(s)
    expect(s.status).toBe('idle')
    expect(s.currentStepIndex).toBe(s.steps.length - 1)

    s = resetSession(s)
    expect(s.currentStepIndex).toBe(0)
    expect(s.status).toBe('idle')

    s = nextInfusion(s)
    expect(s.currentStepIndex).toBe(1)
  })

  it('formats durations and clocks cleanly in Chinese', () => {
    expect(formatDuration(8)).toBe('8秒')
    expect(formatDuration(300)).toBe('5分')
    expect(formatDuration(125)).toBe('2分05秒')
    expect(formatClock(65)).toBe('01:05')
  })
})
