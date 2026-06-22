import type { Request, Response, NextFunction } from 'express'
import { employeeRepository } from '../repositories/index.js'

export const listEmployees = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const storeIdStr = req.query.storeId as string | undefined
    if (!storeIdStr) {
      res.status(400).json({ error: 'storeId is required' })
      return
    }
    const storeId = parseInt(storeIdStr, 10)
    if (isNaN(storeId)) {
      res.status(400).json({ error: 'storeId must be a number' })
      return
    }
    const employees = employeeRepository.getByStoreId(storeId)
    res.json({ data: employees })
  } catch (error) {
    next(error)
  }
}
