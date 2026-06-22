import { useEffect } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { useAppStore } from '@/store/appStore'
import WeekCalendarHeader from '@/components/schedule/WeekCalendarHeader'
import WeekCalendarGrid from '@/components/schedule/WeekCalendarGrid'
import ShiftDrawer from '@/components/schedule/ShiftDrawer'

export default function SchedulePage() {
  const { loadShifts, loadAll, weekStart, currentStoreId } = useAppStore()

  useEffect(() => {
    if (currentStoreId === null) {
      loadAll()
    } else {
      loadShifts()
    }
  }, [loadAll, loadShifts, weekStart, currentStoreId])

  return (
    <AppLayout>
      <div className="flex h-full flex-col gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900">排班日历</h1>
          <p className="mt-1 text-sm text-zinc-500">
            按周查看和管理门店排班，快速分配员工到各个班次
          </p>
        </div>

        <WeekCalendarHeader />
        <WeekCalendarGrid />
        <ShiftDrawer />
      </div>
    </AppLayout>
  )
}
