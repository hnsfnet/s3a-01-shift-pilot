import { useEffect } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import DashboardSummary from '@/components/dashboard/DashboardSummary'
import { useAppStore } from '@/store/appStore'
import { useShiftDrawer } from '@/store/useShiftDrawer'
import { Plus } from 'lucide-react'

export default function Dashboard() {
  const {
    loadAll,
    loadSummary,
    loadShifts,
    shifts,
    employees,
    positions,
    currentStoreId,
  } = useAppStore()
  const { openDrawer } = useShiftDrawer()

  useEffect(() => {
    if (currentStoreId === null) {
      loadAll().then(() => {
        loadSummary()
        loadShifts()
      })
    } else {
      loadSummary()
      loadShifts()
    }
  }, [loadAll, loadSummary, loadShifts, currentStoreId])

  const today = new Date().toISOString().split('T')[0]
  const todayShifts = shifts
    .filter((s) => s.date === today)
    .sort((a, b) => a.startTime.localeCompare(b.startTime))

  const getPositionName = (id: number) => positions.find((p) => p.id === id)?.name ?? '--'
  const getEmployeeName = (id: number | null) =>
    id === null ? null : employees.find((e) => e.id === id)?.name ?? '--'

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900">仪表盘</h1>
          <p className="mt-1 text-sm text-zinc-500">今日运营概览，快速掌握门店状态</p>
        </div>

        <DashboardSummary />

        <div className="rounded-lg border border-zinc-200 bg-white">
          <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4">
            <h2 className="text-base font-semibold text-zinc-900">今日排班概览</h2>
            <div className="flex items-center gap-3">
              <span className="text-sm text-zinc-500">共 {todayShifts.length} 个班次</span>
              <button
                onClick={() => openDrawer()}
                className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-white transition-all hover:bg-primary/90"
              >
                <Plus className="h-4 w-4" />
                新建班次
              </button>
            </div>
          </div>
          <div className="divide-y divide-zinc-100">
            {todayShifts.length === 0 ? (
              <div className="px-6 py-12 text-center text-sm text-zinc-500">今日暂无排班</div>
            ) : (
              todayShifts.map((shift) => (
                <div
                  key={shift.id}
                  className="flex items-center justify-between px-6 py-4 transition-colors hover:bg-zinc-50"
                >
                  <div className="flex items-center gap-4">
                    <span className="w-28 font-mono text-sm text-zinc-600 tabular-nums">
                      {shift.startTime} - {shift.endTime}
                    </span>
                    <span className="inline-flex items-center rounded-md bg-primary-50 px-2.5 py-1 text-xs font-medium text-primary">
                      {getPositionName(shift.positionId)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {getEmployeeName(shift.employeeId) ? (
                      <span className="text-sm text-zinc-700">
                        {getEmployeeName(shift.employeeId)}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500"></span>
                        待分配
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
