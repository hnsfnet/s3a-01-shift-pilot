import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { useAppStore } from '@/store/appStore'
import { useShiftDrawer } from '@/store/useShiftDrawer'

const getWeekRangeText = (weekStart: string): string => {
  const start = new Date(weekStart)
  const end = new Date(start)
  end.setDate(end.getDate() + 6)

  const formatDate = (d: Date) => {
    const y = d.getFullYear()
    const m = d.getMonth() + 1
    const day = d.getDate()
    return `${y}年${m}月${day}日`
  }

  const startStr = formatDate(start)
  const endStr = `${end.getMonth() + 1}月${end.getDate()}日`

  return `${startStr} - ${endStr}`
}

const addDays = (dateStr: string, days: number): string => {
  const d = new Date(dateStr)
  d.setDate(d.getDate() + days)
  return d.toISOString().split('T')[0]
}

const getTodayStr = (): string => {
  return new Date().toISOString().split('T')[0]
}

export default function WeekCalendarHeader() {
  const { weekStart, setWeekStart } = useAppStore()
  const { openDrawer } = useShiftDrawer()

  const handlePrevWeek = () => {
    setWeekStart(addDays(weekStart, -7))
  }

  const handleNextWeek = () => {
    setWeekStart(addDays(weekStart, 7))
  }

  const handleToday = () => {
    const today = getTodayStr()
    const d = new Date(today)
    const day = d.getDay()
    const diff = day === 0 ? 6 : day - 1
    d.setDate(d.getDate() - diff)
    setWeekStart(d.toISOString().split('T')[0])
  }

  const handleNewShift = () => {
    openDrawer()
  }

  return (
    <div className="flex items-center justify-between rounded-lg border border-zinc-200 bg-white px-6 py-4">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1">
          <button
            onClick={handlePrevWeek}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-900"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={handleNextWeek}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-900"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <button
          onClick={handleToday}
          className="h-8 rounded-md border border-zinc-200 px-3 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-900"
        >
          今日
        </button>
        <div className="ml-2 text-base font-semibold text-zinc-900">
          {getWeekRangeText(weekStart)}
        </div>
      </div>
      <button
        onClick={handleNewShift}
        className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-4 text-sm font-medium text-white transition-colors hover:bg-primary-700"
      >
        <Plus className="h-4 w-4" />
        新建班次
      </button>
    </div>
  )
}
