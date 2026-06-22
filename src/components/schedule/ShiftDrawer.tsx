import { useState, useEffect, useCallback } from 'react'
import { X, AlertCircle, AlertTriangle } from 'lucide-react'
import type { Shift, ValidationWarning, Skill, Position, Employee } from '../../../shared/types'
import { useAppStore } from '@/store/appStore'
import { useShiftDrawer } from '@/store/useShiftDrawer'
import { createShift, updateShift, validateShifts } from '@/api/shiftApi'
import { cn } from '@/lib/utils'

interface FormState {
  date: string
  startTime: string
  endTime: string
  positionId: number | null
  requiredSkillIds: number[]
  employeeId: number | null
}

const DEFAULT_FORM: FormState = {
  date: new Date().toISOString().split('T')[0],
  startTime: '09:00',
  endTime: '17:00',
  positionId: null,
  requiredSkillIds: [],
  employeeId: null,
}

export default function ShiftDrawer() {
  const { open, editingShift, closeDrawer } = useShiftDrawer()
  const {
    currentStoreId,
    positions,
    skills,
    employees,
    loadShifts,
    weekStart,
  } = useAppStore()

  const [form, setForm] = useState<FormState>(DEFAULT_FORM)
  const [warnings, setWarnings] = useState<ValidationWarning[]>([])
  const [validating, setValidating] = useState(false)
  const [saving, setSaving] = useState(false)

  const isEditing = editingShift !== null && editingShift.id !== 0

  const storeEmployees = employees.filter((e) => e.storeId === currentStoreId)

  const getPositionName = (positionId: number | null): string => {
    if (positionId === null) return ''
    const pos = positions.find((p) => p.id === positionId)
    return pos?.name ?? ''
  }

  const resetForm = useCallback(() => {
    if (editingShift) {
      setForm({
        date: editingShift.date,
        startTime: editingShift.startTime,
        endTime: editingShift.endTime,
        positionId: editingShift.positionId,
        requiredSkillIds: [...editingShift.requiredSkillIds],
        employeeId: editingShift.employeeId,
      })
    } else {
      setForm(DEFAULT_FORM)
    }
    setWarnings([])
  }, [editingShift])

  useEffect(() => {
    if (open) {
      resetForm()
    }
  }, [open, resetForm])

  const validate = useCallback(async () => {
    if (!currentStoreId) return
    if (form.positionId === null) {
      setWarnings([])
      return
    }

    setValidating(true)
    try {
      const tempShift: Shift = {
        id: editingShift?.id ?? 0,
        storeId: currentStoreId,
        date: form.date,
        startTime: form.startTime,
        endTime: form.endTime,
        positionId: form.positionId,
        requiredSkillIds: form.requiredSkillIds,
        employeeId: form.employeeId,
      }

      const result = await validateShifts({
        shifts: [tempShift],
        storeId: currentStoreId,
        weekStart,
      })
      setWarnings(result.warnings)
    } catch {
      setWarnings([])
    } finally {
      setValidating(false)
    }
  }, [form, currentStoreId, editingShift, weekStart])

  useEffect(() => {
    if (open) {
      validate()
    }
  }, [form, open, validate])

  const handleClose = () => {
    closeDrawer()
  }

  const handleChange = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const toggleSkill = (skillId: number) => {
    setForm((prev) => {
      const hasSkill = prev.requiredSkillIds.includes(skillId)
      return {
        ...prev,
        requiredSkillIds: hasSkill
          ? prev.requiredSkillIds.filter((id) => id !== skillId)
          : [...prev.requiredSkillIds, skillId],
      }
    })
  }

  const handleSave = async () => {
    if (!currentStoreId || form.positionId === null) return

    setSaving(true)
    try {
      if (isEditing && editingShift) {
        await updateShift(editingShift.id, {
          date: form.date,
          startTime: form.startTime,
          endTime: form.endTime,
          positionId: form.positionId,
          requiredSkillIds: form.requiredSkillIds,
          employeeId: form.employeeId,
        })
      } else {
        await createShift({
          storeId: currentStoreId,
          date: form.date,
          startTime: form.startTime,
          endTime: form.endTime,
          positionId: form.positionId,
          requiredSkillIds: form.requiredSkillIds,
          employeeId: form.employeeId,
        })
      }
      await loadShifts()
      closeDrawer()
    } catch (err) {
      console.error('Save failed:', err)
    } finally {
      setSaving(false)
    }
  }

  const isFormValid = form.positionId !== null

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50">
      <div
        className="absolute inset-0 bg-black/40 transition-opacity"
        onClick={handleClose}
      />
      <div
        className={cn(
          'absolute right-0 top-0 h-full bg-white shadow-xl transition-transform',
          'w-[420px] flex flex-col'
        )}
      >
        <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-zinc-900">
            {isEditing ? '编辑班次' : '新建班次'}
          </h2>
          <button
            onClick={handleClose}
            className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          <div className="space-y-5">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-zinc-700">
                日期
              </label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => handleChange('date', e.target.value)}
                className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm text-zinc-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-zinc-700">
                  开始时间
                </label>
                <input
                  type="time"
                  value={form.startTime}
                  onChange={(e) => handleChange('startTime', e.target.value)}
                  className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm text-zinc-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-zinc-700">
                  结束时间
                </label>
                <input
                  type="time"
                  value={form.endTime}
                  onChange={(e) => handleChange('endTime', e.target.value)}
                  className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm text-zinc-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-zinc-700">
                岗位
              </label>
              <select
                value={form.positionId ?? ''}
                onChange={(e) =>
                  handleChange(
                    'positionId',
                    e.target.value ? Number(e.target.value) : null
                  )
                }
                className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm text-zinc-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="">请选择岗位</option>
                {positions.map((pos: Position) => (
                  <option key={pos.id} value={pos.id}>
                    {pos.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-zinc-700">
                所需技能
              </label>
              <div className="space-y-2 rounded-md border border-zinc-200 p-3">
                {skills.length === 0 ? (
                  <p className="text-sm text-zinc-500">暂无技能配置</p>
                ) : (
                  skills.map((skill: Skill) => (
                    <label
                      key={skill.id}
                      className="flex items-center gap-2 text-sm text-zinc-700"
                    >
                      <input
                        type="checkbox"
                        checked={form.requiredSkillIds.includes(skill.id)}
                        onChange={() => toggleSkill(skill.id)}
                        className="h-4 w-4 rounded border-zinc-300 text-primary focus:ring-primary/20"
                      />
                      {skill.name}
                    </label>
                  ))
                )}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-zinc-700">
                员工
              </label>
              <select
                value={form.employeeId ?? ''}
                onChange={(e) =>
                  handleChange(
                    'employeeId',
                    e.target.value ? Number(e.target.value) : null
                  )
                }
                className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm text-zinc-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="">未分配</option>
                {storeEmployees.map((emp: Employee) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name} - {getPositionName(emp.positionId)}
                  </option>
                ))}
              </select>
            </div>

            {(warnings.length > 0 || validating) && (
              <div className="space-y-2">
                <label className="block text-sm font-medium text-zinc-700">
                  校验提示
                </label>
                {validating ? (
                  <div className="rounded-md border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-500">
                    正在校验...
                  </div>
                ) : (
                  <div className="space-y-2">
                    {warnings.map((w, idx) => (
                      <div
                        key={idx}
                        className={cn(
                          'flex items-start gap-2 rounded-md border px-4 py-3 text-sm',
                          w.severity === 'error'
                            ? 'border-red-200 bg-red-50 text-red-700'
                            : 'border-amber-200 bg-amber-50 text-amber-700'
                        )}
                      >
                        {w.severity === 'error' ? (
                          <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
                        ) : (
                          <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0" />
                        )}
                        <span>{w.message}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-zinc-200 px-6 py-4">
          <button
            onClick={handleClose}
            disabled={saving}
            className="h-9 rounded-md border border-zinc-300 px-4 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-50"
          >
            取消
          </button>
          <button
            onClick={handleSave}
            disabled={!isFormValid || saving}
            className="h-9 rounded-md bg-primary px-4 text-sm font-medium text-white transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? '保存中...' : '保存'}
          </button>
        </div>
      </div>
    </div>
  )
}
