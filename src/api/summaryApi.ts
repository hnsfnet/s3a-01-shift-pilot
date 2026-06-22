import { apiClient } from './client'
import type { SummaryData } from '../../shared/types'

export const fetchSummary = (storeId: number, weekStart?: string): Promise<SummaryData> => {
  return apiClient.get<SummaryData>('/summary', { storeId, weekStart })
}
