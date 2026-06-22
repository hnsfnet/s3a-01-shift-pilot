import { apiClient } from './client'
import type { Employee } from '../../shared/types'

export const fetchEmployees = (storeId: number): Promise<Employee[]> => {
  return apiClient.get<Employee[]>('/employees', { storeId })
}
