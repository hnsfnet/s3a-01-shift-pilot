import { create } from 'zustand'
import type { Shift } from '../../shared/types'

interface ShiftDrawerState {
  open: boolean
  editingShift: Shift | null

  openDrawer: (shift?: Shift) => void
  closeDrawer: () => void
}

export const useShiftDrawer = create<ShiftDrawerState>((set) => ({
  open: false,
  editingShift: null,

  openDrawer: (shift) => set({ open: true, editingShift: shift ?? null }),
  closeDrawer: () => set({ open: false, editingShift: null }),
}))
