import { CheckCircle, XCircle, Calendar } from 'lucide-react'
import type { LeaveRequest } from '../../../shared/types'
import { cn } from '@/lib/utils'

interface LeaveTableRowProps {
  leave: LeaveRequest
  employeeName: string
  onApprove: (id: number) => void
  onReject: (id: number) => void
}

const leaveTypeLabels: Record<LeaveRequest['type'], string> = {
  annual: '年假',
  sick: '病假',
  personal: '事假',
}

const leaveTypeBadgeColors: Record<LeaveRequest['type'], string> = {
  annual: 'bg-blue-50 text-blue-700',
  sick: 'bg-rose-50 text-rose-700',
  personal: 'bg-violet-50 text-violet-700',
}

const statusLabels: Record<LeaveRequest['status'], string> = {
  pending: '待审批',
  approved: '已批准',
  rejected: '已拒绝',
}

const statusBadgeColors: Record<LeaveRequest['status'], string> = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  rejected: 'bg-zinc-50 text-zinc-600 border-zinc-200',
}

function formatDateTime(dateStr: string, timeStr: string): string {
  const d = new Date(dateStr)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day} ${timeStr}`
}

function formatCreatedAt(createdAt: string): string {
  const d = new Date(createdAt)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const h = String(d.getHours()).padStart(2, '0')
  const min = String(d.getMinutes()).padStart(2, '0')
  return `${y}-${m}-${day} ${h}:${min}`
}

export default function LeaveTableRow({
  leave,
  employeeName,
  onApprove,
  onReject,
}: LeaveTableRowProps) {
  return (
    <tr className="transition-colors hover:bg-zinc-50">
      <td className="whitespace-nowrap px-6 py-4">
        <span className="text-sm font-medium text-zinc-900">{employeeName}</span>
      </td>
      <td className="whitespace-nowrap px-6 py-4">
        <span
          className={cn(
            'inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-medium',
            leaveTypeBadgeColors[leave.type]
          )}
        >
          {leaveTypeLabels[leave.type]}
        </span>
      </td>
      <td className="whitespace-nowrap px-6 py-4">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-zinc-400" strokeWidth={1.75} />
          <span className="text-sm text-zinc-700">
            {formatDateTime(leave.startDate, leave.startTime)}
          </span>
          <span className="text-sm text-zinc-400">~</span>
          <span className="text-sm text-zinc-700">
            {formatDateTime(leave.endDate, leave.endTime)}
          </span>
        </div>
      </td>
      <td className="px-6 py-4">
        <span className="text-sm text-zinc-600">{leave.reason}</span>
      </td>
      <td className="whitespace-nowrap px-6 py-4">
        <span
          className={cn(
            'inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-medium',
            statusBadgeColors[leave.status]
          )}
        >
          {statusLabels[leave.status]}
        </span>
      </td>
      <td className="whitespace-nowrap px-6 py-4">
        <span className="text-sm text-zinc-500">{formatCreatedAt(leave.createdAt)}</span>
      </td>
      <td className="whitespace-nowrap px-6 py-4">
        {leave.status === 'pending' ? (
          <div className="flex items-center gap-2">
            <button
              onClick={() => onApprove(leave.id)}
              className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-emerald-700"
            >
              <CheckCircle className="h-3.5 w-3.5" strokeWidth={2} />
              批准
            </button>
            <button
              onClick={() => onReject(leave.id)}
              className="inline-flex items-center gap-1.5 rounded-md border border-red-300 bg-white px-3 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50"
            >
              <XCircle className="h-3.5 w-3.5" strokeWidth={2} />
              拒绝
            </button>
          </div>
        ) : null}
      </td>
    </tr>
  )
}
