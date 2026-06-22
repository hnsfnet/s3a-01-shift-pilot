import { apiClient } from './client'
import type { Position, Skill } from '../../shared/types'

export const fetchPositions = (): Promise<Position[]> => {
  return apiClient.get<Position[]>('/positions')
}

export const fetchSkills = (): Promise<Skill[]> => {
  return apiClient.get<Skill[]>('/skills')
}
