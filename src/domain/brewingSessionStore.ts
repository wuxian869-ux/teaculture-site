import {
  createBrewingSession,
  tickSession,
  type BrewingSessionState,
} from './brewingEngine'
import type { BrewingMethodId, TeaEntry } from './types'

export interface PersistedBrewingRecord {
  session: BrewingSessionState
  deadlineMs: number | null
}

const STORAGE_KEY = 'teaculture_active_brewing_session_v1'
let memoryRecord: PersistedBrewingRecord | null = null

export function syncSessionWithClock(
  record: PersistedBrewingRecord,
  nowMs = Date.now(),
): PersistedBrewingRecord {
  if (record.session.status !== 'running' || record.deadlineMs === null) {
    return record
  }
  const remaining = Math.max(0, Math.ceil((record.deadlineMs - nowMs) / 1000))
  const elapsed = Math.max(0, record.session.remainingSeconds - remaining)
  if (elapsed === 0 && remaining > 0) {
    return record
  }
  const nextSession = tickSession(
    record.session,
    elapsed > 0 ? elapsed : record.session.remainingSeconds,
  )
  return {
    session: nextSession,
    deadlineMs: nextSession.status === 'running' ? record.deadlineMs : null,
  }
}

export function savePersistedBrewingRecord(
  record: PersistedBrewingRecord,
): void {
  memoryRecord = record
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(record))
    }
  } catch {}
}

export function loadPersistedBrewingRecord(
  nowMs = Date.now(),
): PersistedBrewingRecord | null {
  let candidate = memoryRecord
  if (!candidate) {
    try {
      if (typeof sessionStorage !== 'undefined') {
        const raw = sessionStorage.getItem(STORAGE_KEY)
        if (raw) {
          candidate = JSON.parse(raw) as PersistedBrewingRecord
        }
      }
    } catch {
      candidate = null
    }
  }
  if (!candidate || !candidate.session || !Array.isArray(candidate.session.steps)) {
    return null
  }
  const synced = syncSessionWithClock(candidate, nowMs)
  memoryRecord = synced
  return synced
}

export function restoreOrCreateBrewingRecord(
  tea: TeaEntry,
  requestedMethod: BrewingMethodId | null,
  nowMs = Date.now(),
): PersistedBrewingRecord {
  const existing = loadPersistedBrewingRecord(nowMs)
  if (
    existing &&
    existing.session.teaSlug === tea.slug &&
    (requestedMethod === null || existing.session.methodId === requestedMethod)
  ) {
    return existing
  }
  return {
    session: createBrewingSession(tea, requestedMethod ?? undefined),
    deadlineMs: null,
  }
}

export function clearPersistedBrewingRecord(): void {
  memoryRecord = null
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem(STORAGE_KEY)
    }
  } catch {}
}
