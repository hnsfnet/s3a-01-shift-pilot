import type { Request, Response, NextFunction } from 'express'
import { shiftRepository, employeeRepository, leaveRepository } from '../repositories/index.js'
import type { SummaryData } from '../../shared/types.js'

const getWeekStart = (dateStr: string): string => {
  const d = new Date(dateStr)
  const day = d.getDay()
  const diff = day === 0 ? 6 : day - 1
  d.setDate(d.getDate() - diff)
  return d.toISOString().split('T')[0]
}

const parseTime = (time: string): number => {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

const calculateHours = (startTime: string, endTime: string): number => {
  const start = parseTime(startTime)
  const end = parseTime(endTime)
  return (end - start) / 60
}

export const getSummary = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const storeIdStr = req.query.storeId as string | undefined
    const weekStart = req.query.weekStart as string | undefined

    if (!storeIdStr) {
      res.status(400).json({ error: 'storeId is required' })
      return
    }
    const storeId = parseInt(storeIdStr, 10)
    if (isNaN(storeId)) {
      res.status(400).json({ error: 'storeId must be a number' })
      return
    }

    const today = new Date().toISOString().split('T')[0]
    const effectiveWeekStart = weekStart || getWeekStart(today)

    const employees = employeeRepository.getByStoreId(storeId)
    const shifts = shiftRepository.getByStoreIdAndWeek(storeId, effectiveWeekStart)
    const leaves = leaveRepository.getByStoreId(storeId)

    const totalShifts = shifts.length
    const assignedShifts = shifts.filter((s) => s.employeeId !== null).length
    const unassignedShifts = totalShifts - assignedShifts

    const todayShifts = shifts.filter((s) => s.date === today)
    const todayOpenShifts = todayShifts.filter((s) => s.employeeId === null).length

    let totalScheduledHours = 0
    const employeeHours = new Map<number, number>()

    for (const shift of shifts) {
      const hours = calculateHours(shift.startTime, shift.endTime)
      totalScheduledHours += hours
      if (shift.employeeId !== null) {
        employeeHours.set(shift.employeeId, (employeeHours.get(shift.employeeId) || 0) + hours)
      }
    }

    let overHoursEmployees = 0
    for (const emp of employees) {
      const scheduled = employeeHours.get(emp.id) || 0
      if (scheduled > emp.weeklyHoursLimit) {
        overHoursEmployees++
      }
    }

    const pendingLeaves = leaves.filter((l) => l.status === 'pending').length
    const approvedLeaves = leaves.filter((l) => l.status === 'approved').length

    const employeeWorkloads = employees.map((emp) => ({
      employeeId: emp.id,
      employeeName: emp.name,
      scheduledHours: employeeHours.get(emp.id) || 0,
      weeklyLimit: emp.weeklyHoursLimit,
    }))

    const data: SummaryData = {
      storeId,
      weekStart: effectiveWeekStart,
      totalEmployees: employees.length,
      totalShifts,
      assignedShifts,
      unassignedShifts,
      todayOpenShifts,
      totalScheduledHours,
      pendingLeaves,
      approvedLeaves,
      overHoursEmployees,
      employeeWorkloads,
    }

    res.json({ data })
  } catch (error) {
    next(error)
  }
}
