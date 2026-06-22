import type { Request, Response, NextFunction } from 'express'
import { leaveRepository } from '../repositories/index.js'

interface LeaveCreateBody {
  employeeId: number
  startDate: string
  endDate: string
  startTime: string
  endTime: string
  type: 'annual' | 'sick' | 'personal'
  reason: string
}

export const listLeaves = (req: Request, res: Response, next: NextFunction): void => {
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
    const leaves = leaveRepository.getByStoreId(storeId)
    res.json({ data: leaves })
  } catch (error) {
    next(error)
  }
}

export const createLeave = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const body = req.body as Partial<LeaveCreateBody>

    if (
      body.employeeId === undefined ||
      !body.startDate ||
      !body.endDate ||
      !body.startTime ||
      !body.endTime ||
      !body.type ||
      body.reason === undefined
    ) {
      res.status(400).json({ error: 'Missing required fields' })
      return
    }

    if (!['annual', 'sick', 'personal'].includes(body.type)) {
      res.status(400).json({ error: 'Invalid leave type' })
      return
    }

    const leave = leaveRepository.create({
      employeeId: body.employeeId,
      startDate: body.startDate,
      endDate: body.endDate,
      startTime: body.startTime,
      endTime: body.endTime,
      type: body.type,
      reason: body.reason,
    })

    res.status(201).json({ data: leave })
  } catch (error) {
    next(error)
  }
}

export const approveLeave = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const idStr = req.params.id
    const id = parseInt(idStr, 10)
    if (isNaN(id)) {
      res.status(400).json({ error: 'Invalid leave id' })
      return
    }

    const updated = leaveRepository.updateStatus(id, 'approved')
    if (!updated) {
      res.status(404).json({ error: 'Leave request not found' })
      return
    }

    res.json({ data: updated })
  } catch (error) {
    next(error)
  }
}

export const rejectLeave = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const idStr = req.params.id
    const id = parseInt(idStr, 10)
    if (isNaN(id)) {
      res.status(400).json({ error: 'Invalid leave id' })
      return
    }

    const updated = leaveRepository.updateStatus(id, 'rejected')
    if (!updated) {
      res.status(404).json({ error: 'Leave request not found' })
      return
    }

    res.json({ data: updated })
  } catch (error) {
    next(error)
  }
}
