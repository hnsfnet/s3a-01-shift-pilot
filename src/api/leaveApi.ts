import { apiClient } from './client'
import type { LeaveRequest } from '../../shared/types'

interface LeaveCreateInput {
  employeeId: number
  startDate: string
  endDate: string
  startTime: string
  endTime: string
  type: 'annual' | 'sick' | 'personal'
  reason: string
}

export const fetchLeaves = (storeId: number): Promise<LeaveRequest[]> => {
  return apiClient.get<LeaveRequest[]>('/leaves', { storeId })
}

export const createLeave = (data: LeaveCreateInput): Promise<LeaveRequest> => {
  return apiClient.post<LeaveRequest>('/leaves', data)
}

export const approveLeave = (id: number): Promise<LeaveRequest> => {
  return apiClient.put<LeaveRequest>(`/leaves/${id}/approve`)
}

export const rejectLeave = (id: number): Promise<LeaveRequest> => {
  return apiClient.put<LeaveRequest>(`/leaves/${id}/reject`)
}

export type { LeaveCreateInput }
