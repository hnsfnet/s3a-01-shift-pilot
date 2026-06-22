import { create } from 'zustand'
import type { Store, Position, Skill, Employee, Shift, LeaveRequest, SummaryData } from '../../shared/types'
import {
  fetchStores,
  fetchEmployees,
  fetchPositions,
  fetchSkills,
  fetchShifts,
  fetchLeaves,
  fetchSummary,
} from '../api'

const getWeekStart = (dateStr: string): string => {
  const d = new Date(dateStr)
  const day = d.getDay()
  const diff = day === 0 ? 6 : day - 1
  d.setDate(d.getDate() - diff)
  return d.toISOString().split('T')[0]
}

interface AppState {
  currentStoreId: number | null
  weekStart: string

  stores: Store[]
  positions: Position[]
  skills: Skill[]
  employees: Employee[]
  shifts: Shift[]
  leaves: LeaveRequest[]
  summary: SummaryData | null

  loadingStores: boolean
  loadingPositions: boolean
  loadingSkills: boolean
  loadingEmployees: boolean
  loadingShifts: boolean
  loadingLeaves: boolean
  loadingSummary: boolean
  loadingAll: boolean

  error: string | null

  setCurrentStoreId: (id: number | null) => void
  setWeekStart: (date: string) => void

  loadAll: () => Promise<void>
  loadShifts: () => Promise<void>
  loadLeaves: () => Promise<void>
  loadSummary: () => Promise<void>
}

export const useAppStore = create<AppState>((set, get) => ({
  currentStoreId: null,
  weekStart: getWeekStart(new Date().toISOString().split('T')[0]),

  stores: [],
  positions: [],
  skills: [],
  employees: [],
  shifts: [],
  leaves: [],
  summary: null,

  loadingStores: false,
  loadingPositions: false,
  loadingSkills: false,
  loadingEmployees: false,
  loadingShifts: false,
  loadingLeaves: false,
  loadingSummary: false,
  loadingAll: false,

  error: null,

  setCurrentStoreId: (id) => set({ currentStoreId: id }),
  setWeekStart: (date) => set({ weekStart: date }),

  loadAll: async () => {
    set({ loadingAll: true, error: null })
    try {
      const [stores, positions, skills] = await Promise.all([
        fetchStores(),
        fetchPositions(),
        fetchSkills(),
      ])
      const firstStoreId = stores.length > 0 ? stores[0].id : null
      let employees: Employee[] = []
      if (firstStoreId !== null) {
        employees = await fetchEmployees(firstStoreId)
      }
      set({
        stores,
        positions,
        skills,
        employees,
        currentStoreId: firstStoreId,
      })
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Failed to load data' })
    } finally {
      set({ loadingAll: false })
    }
  },

  loadShifts: async () => {
    const { currentStoreId, weekStart } = get()
    if (currentStoreId === null) return
    set({ loadingShifts: true, error: null })
    try {
      const shifts = await fetchShifts(currentStoreId, weekStart)
      set({ shifts })
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Failed to load shifts' })
    } finally {
      set({ loadingShifts: false })
    }
  },

  loadLeaves: async () => {
    const { currentStoreId } = get()
    if (currentStoreId === null) return
    set({ loadingLeaves: true, error: null })
    try {
      const leaves = await fetchLeaves(currentStoreId)
      set({ leaves })
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Failed to load leaves' })
    } finally {
      set({ loadingLeaves: false })
    }
  },

  loadSummary: async () => {
    const { currentStoreId, weekStart } = get()
    if (currentStoreId === null) return
    set({ loadingSummary: true, error: null })
    try {
      const summary = await fetchSummary(currentStoreId, weekStart)
      set({ summary })
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Failed to load summary' })
    } finally {
      set({ loadingSummary: false })
    }
  },
}))
