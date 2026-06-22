import { AlertTriangle, Clock, UserX } from 'lucide-react'
import SummaryCard from './SummaryCard'
import { useAppStore } from '@/store/appStore'

export default function DashboardSummary() {
  const { summary, loadingSummary } = useAppStore()

  const value = (n: number | undefined) => (loadingSummary ? '--' : (n ?? 0))

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <SummaryCard
        title="今日缺口班次"
        value={value(summary?.todayOpenShifts)}
        icon={AlertTriangle}
        colorScheme="amber"
        description="需要尽快安排人员"
      />
      <SummaryCard
        title="待审批请假"
        value={value(summary?.pendingLeaves)}
        icon={Clock}
        colorScheme="blue"
        description="等待处理的请假申请"
      />
      <SummaryCard
        title="超工时员工"
        value={value(summary?.overHoursEmployees)}
        icon={UserX}
        colorScheme="red"
        description="本周工时超出限制"
      />
    </div>
  )
}
