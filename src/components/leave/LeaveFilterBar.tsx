import { cn } from '@/lib/utils'

export type LeaveStatusFilter = 'all' | 'pending' | 'approved' | 'rejected'

interface LeaveFilterBarProps {
  activeFilter: LeaveStatusFilter
  onFilterChange: (filter: LeaveStatusFilter) => void
  counts: {
    all: number
    pending: number
    approved: number
    rejected: number
  }
}

const tabs: { key: LeaveStatusFilter; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'pending', label: '待审批' },
  { key: 'approved', label: '已批准' },
  { key: 'rejected', label: '已拒绝' },
]

const statusBadgeColor: Record<LeaveStatusFilter, string> = {
  all: 'bg-zinc-100 text-zinc-600',
  pending: 'bg-amber-100 text-amber-700',
  approved: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-zinc-100 text-zinc-600',
}

export default function LeaveFilterBar({
  activeFilter,
  onFilterChange,
  counts,
}: LeaveFilterBarProps) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white p-1.5">
      {tabs.map((tab) => {
        const isActive = activeFilter === tab.key
        return (
          <button
            key={tab.key}
            onClick={() => onFilterChange(tab.key)}
            className={cn(
              'flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-all duration-200',
              isActive
                ? 'bg-primary text-white shadow-sm'
                : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
            )}
          >
            <span>{tab.label}</span>
            <span
              className={cn(
                'inline-flex items-center justify-center rounded-full px-2 py-0.5 text-xs font-medium',
                isActive ? 'bg-white/20 text-white' : statusBadgeColor[tab.key]
              )}
            >
              {counts[tab.key]}
            </span>
          </button>
        )
      })}
    </div>
  )
}
