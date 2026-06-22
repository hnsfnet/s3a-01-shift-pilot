import { apiClient } from './client'
import type { Shift, ValidationWarning } from '../../shared/types'

interface ShiftCreateInput {
  storeId: number
  date: string
  startTime: string
  endTime: string
  positionId: number
  requiredSkillIds: number[]
  employeeId: number | null
}

interface ShiftUpdateInput {
  date?: string
  startTime?: string
  endTime?: string
  positionId?: number
  requiredSkillIds?: number[]
  employeeId?: number | null
}

interface ValidateResult {
  warnings: ValidationWarning[]
}

export const fetchShifts = (storeId: number, weekStart?: string): Promise<Shift[]> => {
  return apiClient.get<Shift[]>('/shifts', { storeId, weekStart })
}

export const createShift = (data: ShiftCreateInput): Promise<Shift> => {
  return apiClient.post<Shift>('/shifts', data)
}

export const updateShift = (id: number, data: ShiftUpdateInput): Promise<Shift> => {
  return apiClient.put<Shift>(`/shifts/${id}`, data)
}

export const deleteShift = (id: number): Promise<{ success: boolean }> => {
  return apiClient.delete<{ success: boolean }>(`/shifts/${id}`)
}

export const validateShifts = (params: {
  shifts?: Shift[]
  storeId?: number
  weekStart?: string
}): Promise<ValidateResult> => {
  return apiClient.post<ValidateResult>('/shifts/validate', params)
}

export type { ShiftCreateInput, ShiftUpdateInput, ValidateResult }
