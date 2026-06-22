import { useState, useEffect, useMemo } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import LeaveFilterBar, { type LeaveStatusFilter } from '@/components/leave/LeaveFilterBar'
import LeaveTable from '@/components/leave/LeaveTable'
import { useAppStore } from '@/store/appStore'
import { approveLeave, rejectLeave } from '@/api'

export default function LeavePage() {
  const [activeFilter, setActiveFilter] = useState<LeaveStatusFilter>('all')
  const { leaves, employees, loadLeaves, loadAll, currentStoreId } = useAppStore()

  useEffect(() => {
    if (currentStoreId === null) {
      loadAll().then(() => loadLeaves())
    } else {
      loadLeaves()
    }
  }, [currentStoreId, loadAll, loadLeaves])

  const filteredLeaves = useMemo(() => {
    if (activeFilter === 'all') return leaves
    return leaves.filter((l) => l.status === activeFilter)
  }, [leaves, activeFilter])

  const counts = useMemo(
    () => ({
      all: leaves.length,
      pending: leaves.filter((l) => l.status === 'pending').length,
      approved: leaves.filter((l) => l.status === 'approved').length,
      rejected: leaves.filter((l) => l.status === 'rejected').length,
    }),
    [leaves]
  )

  const handleApprove = async (id: number) => {
    try {
      await approveLeave(id)
      await loadLeaves()
    } catch (err) {
      console.error('Failed to approve leave:', err)
    }
  }

  const handleReject = async (id: number) => {
    try {
      await rejectLeave(id)
      await loadLeaves()
    } catch (err) {
      console.error('Failed to reject leave:', err)
    }
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900">请假管理</h1>
          <p className="mt-1 text-sm text-zinc-500">审批和管理员工的请假申请</p>
        </div>

        <LeaveFilterBar
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          counts={counts}
        />

        <LeaveTable
          leaves={filteredLeaves}
          employees={employees}
          onApprove={handleApprove}
          onReject={handleReject}
        />
      </div>
    </AppLayout>
  )
}
