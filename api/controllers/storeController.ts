import type { Request, Response, NextFunction } from 'express'
import { storeRepository } from '../repositories/index.js'

export const listStores = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const stores = storeRepository.getAll()
    res.json({ data: stores })
  } catch (error) {
    next(error)
  }
}
