import { AlertTriangle } from 'lucide-react'
import type { Shift, Employee, Position, ValidationWarning } from '../../../shared/types'
import { useShiftDrawer } from '@/store/useShiftDrawer'
import { cn } from '@/lib/utils'

interface ShiftCardProps {
  shift: Shift
  employee?: Employee
  position?: Position
  warnings?: ValidationWarning[]
}

export default function ShiftCard({ shift, employee, position, warnings = [] }: ShiftCardProps) {
  const { openDrawer } = useShiftDrawer()
  const hasWarnings = warnings.length > 0

  const handleClick = () => {
    openDrawer(shift)
  }

  return (
    <button
      onClick={handleClick}
      className={cn(
        'w-full rounded-md border p-3 text-left transition-all hover:shadow-sm',
        hasWarnings
          ? 'border-red-300 bg-red-50 hover:bg-red-100'
          : 'border-zinc-200 bg-white hover:bg-zinc-50'
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-sm font-medium text-zinc-700 tabular-nums">
              {shift.startTime} - {shift.endTime}
            </span>
            {hasWarnings && (
              <AlertTriangle className="h-3.5 w-3.5 text-red-500 flex-shrink-0" />
            )}
          </div>
          {position && (
            <span className="mt-1.5 inline-flex items-center rounded-md bg-primary-50 px-2 py-0.5 text-xs font-medium text-primary">
              {position.name}
            </span>
          )}
          <div className="mt-1.5">
            {employee ? (
              <span className="text-sm text-zinc-700">{employee.name}</span>
            ) : (
              <span className="text-sm font-medium text-red-600">待分配</span>
            )}
          </div>
        </div>
      </div>
    </button>
  )
}
