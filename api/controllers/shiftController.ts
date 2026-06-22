import type { Request, Response, NextFunction } from 'express'
import { shiftRepository, employeeRepository } from '../repositories/index.js'
import type { Shift, ValidationWarning } from '../../shared/types.js'

interface ShiftCreateBody {
  storeId: number
  date: string
  startTime: string
  endTime: string
  positionId: number
  requiredSkillIds: number[]
  employeeId: number | null
}

interface ShiftUpdateBody {
  date?: string
  startTime?: string
  endTime?: string
  positionId?: number
  requiredSkillIds?: number[]
  employeeId?: number | null
}

const parseTime = (time: string): number => {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

const getWeekStart = (dateStr: string): string => {
  const d = new Date(dateStr)
  const day = d.getDay()
  const diff = day === 0 ? 6 : day - 1
  d.setDate(d.getDate() - diff)
  return d.toISOString().split('T')[0]
}

const calculateHours = (startTime: string, endTime: string): number => {
  const start = parseTime(startTime)
  const end = parseTime(endTime)
  return (end - start) / 60
}

const hasTimeOverlap = (
  s1: { date: string; startTime: string; endTime: string },
  s2: { date: string; startTime: string; endTime: string },
): boolean => {
  if (s1.date !== s2.date) return false
  const s1Start = parseTime(s1.startTime)
  const s1End = parseTime(s1.endTime)
  const s2Start = parseTime(s2.startTime)
  const s2End = parseTime(s2.endTime)
  return s1Start < s2End && s2Start < s1End
}

const validateShifts = (shifts: Shift[]): ValidationWarning[] => {
  const warnings: ValidationWarning[] = []
  const employeeShifts = new Map<number, Shift[]>()

  for (const shift of shifts) {
    if (shift.employeeId === null) {
      warnings.push({
        type: 'understaffed',
        severity: 'warning',
        message: `Shift on ${shift.date} ${shift.startTime}-${shift.endTime} has no assigned employee`,
      })
      continue
    }

    if (!employeeShifts.has(shift.employeeId)) {
      employeeShifts.set(shift.employeeId, [])
    }
    employeeShifts.get(shift.employeeId)!.push(shift)
  }

  const employeeIds = Array.from(employeeShifts.keys())
  const employees = employeeRepository.getByIds(employeeIds)
  const employeeMap = new Map(employees.map((e) => [e.id, e]))

  for (const [empId, empShifts] of employeeShifts) {
    const employee = employeeMap.get(empId)
    if (!employee) continue

    const weeklyHours = new Map<string, number>()

    for (let i = 0; i < empShifts.length; i++) {
      const s1 = empShifts[i]
      const weekStart = getWeekStart(s1.date)
      const hours = calculateHours(s1.startTime, s1.endTime)
      weeklyHours.set(weekStart, (weeklyHours.get(weekStart) || 0) + hours)

      if (s1.requiredSkillIds.length > 0) {
        const missingSkills = s1.requiredSkillIds.filter((sid) => !employee.skillIds.includes(sid))
        if (missingSkills.length > 0) {
          warnings.push({
            type: 'skill_mismatch',
            severity: 'error',
            message: `Employee ${employee.name} lacks required skills for shift on ${s1.date}`,
          })
        }
      }

      for (let j = i + 1; j < empShifts.length; j++) {
        const s2 = empShifts[j]
        if (hasTimeOverlap(s1, s2)) {
          warnings.push({
            type: 'time_conflict',
            severity: 'error',
            message: `Employee ${employee.name} has time conflict between shifts on ${s1.date} ${s1.startTime}-${s1.endTime} and ${s2.startTime}-${s2.endTime}`,
          })
        }
      }
    }

    for (const [week, hours] of weeklyHours) {
      if (hours > employee.weeklyHoursLimit) {
        warnings.push({
          type: 'over_hours',
          severity: 'warning',
          message: `Employee ${employee.name} works ${hours.toFixed(1)}h in week starting ${week}, exceeding limit of ${employee.weeklyHoursLimit}h`,
        })
      }
    }
  }

  return warnings
}

export const listShifts = (req: Request, res: Response, next: NextFunction): void => {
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

    const effectiveWeekStart = weekStart || getWeekStart(new Date().toISOString().split('T')[0])

    const shifts = shiftRepository.getByStoreIdAndWeek(storeId, effectiveWeekStart)
    res.json({ data: shifts })
  } catch (error) {
    next(error)
  }
}

export const createShift = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const body = req.body as Partial<ShiftCreateBody>

    if (
      body.storeId === undefined ||
      !body.date ||
      !body.startTime ||
      !body.endTime ||
      body.positionId === undefined ||
      !body.requiredSkillIds
    ) {
      res.status(400).json({ error: 'Missing required fields' })
      return
    }

    const shift = shiftRepository.create({
      storeId: body.storeId,
      date: body.date,
      startTime: body.startTime,
      endTime: body.endTime,
      positionId: body.positionId,
      requiredSkillIds: body.requiredSkillIds,
      employeeId: body.employeeId ?? null,
    })

    res.status(201).json({ data: shift })
  } catch (error) {
    next(error)
  }
}

export const updateShift = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const idStr = req.params.id
    const id = parseInt(idStr, 10)
    if (isNaN(id)) {
      res.status(400).json({ error: 'Invalid shift id' })
      return
    }

    const body = req.body as ShiftUpdateBody
    const updated = shiftRepository.update(id, body)

    if (!updated) {
      res.status(404).json({ error: 'Shift not found' })
      return
    }

    res.json({ data: updated })
  } catch (error) {
    next(error)
  }
}

export const deleteShift = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const idStr = req.params.id
    const id = parseInt(idStr, 10)
    if (isNaN(id)) {
      res.status(400).json({ error: 'Invalid shift id' })
      return
    }

    const deleted = shiftRepository.delete(id)
    if (!deleted) {
      res.status(404).json({ error: 'Shift not found' })
      return
    }

    res.json({ data: { success: true } })
  } catch (error) {
    next(error)
  }
}

export const validateShiftList = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const body = req.body as { shifts?: Shift[]; storeId?: number; weekStart?: string }

    let shiftsToValidate: Shift[] = []

    if (body.shifts && Array.isArray(body.shifts)) {
      shiftsToValidate = body.shifts
    } else if (body.storeId !== undefined) {
      const effectiveWeekStart = body.weekStart || getWeekStart(new Date().toISOString().split('T')[0])
      shiftsToValidate = shiftRepository.getByStoreIdAndWeek(body.storeId, effectiveWeekStart)
    } else {
      res.status(400).json({ error: 'Either shifts array or storeId is required' })
      return
    }

    const warnings = validateShifts(shiftsToValidate)
    res.json({ data: { warnings } })
  } catch (error) {
    next(error)
  }
}
