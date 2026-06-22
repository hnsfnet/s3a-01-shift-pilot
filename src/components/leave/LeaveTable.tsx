import type { LeaveRequest, Employee } from '../../../shared/types'
import LeaveTableRow from './LeaveTableRow'

interface LeaveTableProps {
  leaves: LeaveRequest[]
  employees: Employee[]
  onApprove: (id: number) => void
  onReject: (id: number) => void
}

export default function LeaveTable({
  leaves,
  employees,
  onApprove,
  onReject,
}: LeaveTableProps) {
  const getEmployeeName = (employeeId: number): string => {
    const emp = employees.find((e) => e.id === employeeId)
    return emp ? emp.name : `员工#${employeeId}`
  }

  if (leaves.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-lg border border-zinc-200 bg-white">
        <div className="text-center">
          <p className="text-sm text-zinc-500">暂无请假申请</p>
        </div>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white">
      <table className="min-w-full divide-y divide-zinc-200">
        <thead className="bg-zinc-50">
          <tr>
            <th
              scope="col"
              className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500"
            >
              员工姓名
            </th>
            <th
              scope="col"
              className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500"
            >
              请假类型
            </th>
            <th
              scope="col"
              className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500"
            >
              时间范围
            </th>
            <th
              scope="col"
              className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500"
            >
              请假理由
            </th>
            <th
              scope="col"
              className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500"
            >
              状态
            </th>
            <th
              scope="col"
              className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500"
            >
              申请时间
            </th>
            <th
              scope="col"
              className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500"
            >
              操作
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100 bg-white">
          {leaves.map((leave) => (
            <LeaveTableRow
              key={leave.id}
              leave={leave}
              employeeName={getEmployeeName(leave.employeeId)}
              onApprove={onApprove}
              onReject={onReject}
            />
          ))}
        </tbody>
      </table>
    </div>
  )
}
