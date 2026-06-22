import { apiClient } from './client'
import type { Store } from '../../shared/types'

export const fetchStores = (): Promise<Store[]> => {
  return apiClient.get<Store[]>('/stores')
}
