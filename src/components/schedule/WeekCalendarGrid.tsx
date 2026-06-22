import { Plus } from 'lucide-react'
import type { Shift, Employee, Position, ValidationWarning } from '../../../shared/types'
import { useAppStore } from '@/store/appStore'
import { useShiftDrawer } from '@/store/useShiftDrawer'
import { cn } from '@/lib/utils'
import ShiftCard from './ShiftCard'

const WEEKDAY_NAMES = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']

const addDays = (dateStr: string, days: number): string => {
  const d = new Date(dateStr)
  d.setDate(d.getDate() + days)
  return d.toISOString().split('T')[0]
}

const getTodayStr = (): string => {
  return new Date().toISOString().split('T')[0]
}

const formatDateShort = (dateStr: string): string => {
  const d = new Date(dateStr)
  return `${d.getMonth() + 1}/${d.getDate()}`
}

export default function WeekCalendarGrid() {
  const { weekStart, shifts, employees, positions, currentStoreId } = useAppStore()
  const { openDrawer } = useShiftDrawer()
  const today = getTodayStr()

  const storeEmployees = employees.filter((e) => e.storeId === currentStoreId)

  const getEmployee = (employeeId: number | null): Employee | undefined => {
    if (employeeId === null) return undefined
    return storeEmployees.find((e) => e.id === employeeId)
  }

  const getPosition = (positionId: number): Position | undefined => {
    return positions.find((p) => p.id === positionId)
  }

  const getShiftWarnings = (): ValidationWarning[] => {
    return []
  }

  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  const getShiftsForDate = (dateStr: string): Shift[] => {
    return shifts.filter((s) => s.date === dateStr)
  }

  const handleDayClick = (dateStr: string) => {
    const tempShift = {
      id: 0,
      storeId: currentStoreId ?? 0,
      date: dateStr,
      startTime: '09:00',
      endTime: '17:00',
      positionId: positions[0]?.id ?? 0,
      requiredSkillIds: [],
      employeeId: null,
    } as Shift
    openDrawer(tempShift)
  }

  return (
    <div className="flex-1 overflow-auto rounded-lg border border-zinc-200 bg-white">
      <div className="grid grid-cols-7 min-w-[800px]">
        {weekDays.map((dateStr, index) => {
          const isToday = dateStr === today
          const dayShifts = getShiftsForDate(dateStr)

          return (
            <div
              key={dateStr}
              className={cn(
                'flex flex-col border-r border-zinc-200 last:border-r-0',
                'min-h-[600px]'
              )}
            >
              <div
                className={cn(
                  'flex flex-col items-center border-b border-zinc-200 px-2 py-3',
                  isToday && 'bg-primary-50'
                )}
              >
                <span
                  className={cn(
                    'text-xs font-medium',
                    isToday ? 'text-primary' : 'text-zinc-500'
                  )}
                >
                  {WEEKDAY_NAMES[index]}
                </span>
                <span
                  className={cn(
                    'mt-0.5 text-sm font-semibold',
                    isToday ? 'text-primary' : 'text-zinc-900'
                  )}
                >
                  {formatDateShort(dateStr)}
                </span>
              </div>
              <div
                className="flex flex-1 flex-col gap-2 p-2 transition-colors hover:bg-zinc-50"
                onClick={() => handleDayClick(dateStr)}
              >
                {dayShifts.map((shift) => (
                  <div key={shift.id} onClick={(e) => e.stopPropagation()}>
                    <ShiftCard
                      shift={shift}
                      employee={getEmployee(shift.employeeId)}
                      position={getPosition(shift.positionId)}
                      warnings={getShiftWarnings()}
                    />
                  </div>
                ))}
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    handleDayClick(dateStr)
                  }}
                  className={cn(
                    'mt-auto flex h-8 w-full items-center justify-center gap-1 rounded-md border border-dashed text-sm font-medium transition-colors',
                    'border-zinc-200 text-zinc-400 hover:border-primary hover:bg-primary-50 hover:text-primary'
                  )}
                >
                  <Plus className="h-3.5 w-3.5" />
                  添加班次
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
