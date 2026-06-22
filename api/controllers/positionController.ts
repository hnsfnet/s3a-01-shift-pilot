import type { Request, Response, NextFunction } from 'express'
import { positionRepository } from '../repositories/index.js'

export const listPositions = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const positions = positionRepository.getAll()
    res.json({ data: positions })
  } catch (error) {
    next(error)
  }
}
