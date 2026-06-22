import type { Shift, Employee, LeaveRequest, ValidationWarning, TimeSlot } from '../../shared/types.js';
import { employeeRepository, shiftRepository, leaveRepository } from '../repositories/index.js';

const timeToMinutes = (time: string): number => {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};

const timesOverlap = (
  start1: string,
  end1: string,
  start2: string,
  end2: string,
): boolean => {
  const s1 = timeToMinutes(start1);
  const e1 = timeToMinutes(end1);
  const s2 = timeToMinutes(start2);
  const e2 = timeToMinutes(end2);
  return s1 < e2 && s2 < e1;
};

const getWeekStart = (date: string): string => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(d.setDate(diff));
  return monday.toISOString().split('T')[0];
};

const getWeekEnd = (weekStart: string): string => {
  const start = new Date(weekStart);
  start.setDate(start.getDate() + 6);
  return start.toISOString().split('T')[0];
};

const calculateShiftHours = (startTime: string, endTime: string): number => {
  const start = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);
  return (end - start) / 60;
};

export const checkUnderstaffed = (
  shift: Shift,
  allShiftsOfDay: Shift[],
): ValidationWarning | null => {
  const samePositionShifts = allShiftsOfDay.filter(
    (s) =>
      s.id !== shift.id &&
      s.positionId === shift.positionId &&
      timesOverlap(s.startTime, s.endTime, shift.startTime, shift.endTime),
  );

  const staffedCount = samePositionShifts.filter((s) => s.employeeId !== null).length;
  const currentStaffed = shift.employeeId !== null ? 1 : 0;

  if (staffedCount + currentStaffed <= 1) {
    return {
      type: 'understaffed',
      severity: staffedCount + currentStaffed === 0 ? 'error' : 'warning',
      message:
        staffedCount + currentStaffed === 0
          ? '该时段同岗位无人排班，存在人手严重不足风险'
          : '该时段同岗位仅1人覆盖，建议增加备份人手',
    };
  }
  return null;
};

export const checkSkillMismatch = (
  shift: Shift,
  employee: Employee,
): ValidationWarning | null => {
  const missingSkills = shift.requiredSkillIds.filter(
    (skillId) => !employee.skillIds.includes(skillId),
  );
  if (missingSkills.length > 0) {
    return {
      type: 'skill_mismatch',
      severity: 'error',
      message: `员工缺少 ${missingSkills.length} 项必要技能`,
    };
  }
  return null;
};

export const checkTimeConflict = (
  newShift: Shift,
  employeeShifts: Shift[],
): ValidationWarning | null => {
  const conflicts = employeeShifts.filter(
    (s) =>
      s.id !== newShift.id &&
      s.date === newShift.date &&
      timesOverlap(s.startTime, s.endTime, newShift.startTime, newShift.endTime),
  );
  if (conflicts.length > 0) {
    return {
      type: 'time_conflict',
      severity: 'error',
      message: `员工该时段已有 ${conflicts.length} 个排班冲突`,
    };
  }
  return null;
};

export const checkAvailableSlot = (
  shift: Shift,
  employee: Employee,
): ValidationWarning | null => {
  const shiftDate = new Date(shift.date);
  const dayOfWeek = shiftDate.getDay() === 0 ? 7 : shiftDate.getDay();

  const matchingSlot = employee.availableSlots.find(
    (slot: TimeSlot) =>
      slot.dayOfWeek === dayOfWeek &&
      timeToMinutes(slot.startTime) <= timeToMinutes(shift.startTime) &&
      timeToMinutes(slot.endTime) >= timeToMinutes(shift.endTime),
  );

  if (!matchingSlot) {
    return {
      type: 'time_conflict',
      severity: 'error',
      message: '员工该时段不在可工作时间范围内',
    };
  }
  return null;
};

export const checkLeaveConflict = (
  shift: Shift,
  approvedLeaves: LeaveRequest[],
): ValidationWarning | null => {
  const conflicts = approvedLeaves.filter(
    (leave) =>
      leave.startDate <= shift.date &&
      leave.endDate >= shift.date &&
      timesOverlap(leave.startTime, leave.endTime, shift.startTime, shift.endTime),
  );
  if (conflicts.length > 0) {
    return {
      type: 'time_conflict',
      severity: 'error',
      message: `员工该时段已有 ${conflicts.length} 个请假冲突`,
    };
  }
  return null;
};

export const checkWeeklyHours = (
  shift: Shift,
  employee: Employee,
  employeeWeekShifts: Shift[],
): ValidationWarning | null => {
  const currentWeekHours = employeeWeekShifts
    .filter((s) => s.id !== shift.id && s.employeeId === employee.id)
    .reduce((sum, s) => sum + calculateShiftHours(s.startTime, s.endTime), 0);

  const newShiftHours = calculateShiftHours(shift.startTime, shift.endTime);
  const totalHours = currentWeekHours + newShiftHours;

  if (totalHours > employee.weeklyHoursLimit) {
    return {
      type: 'over_hours',
      severity: 'error',
      message: `排班后本周工时将达 ${totalHours.toFixed(1)} 小时，超出上限 ${employee.weeklyHoursLimit} 小时`,
    };
  }
  return null;
};

export interface ShiftData {
  id?: number;
  storeId: number;
  date: string;
  startTime: string;
  endTime: string;
  positionId: number;
  requiredSkillIds: number[];
  employeeId: number | null;
}

export const validateShift = async (
  shiftData: ShiftData,
  excludeShiftId?: number,
): Promise<ValidationWarning[]> => {
  const warnings: ValidationWarning[] = [];
  const shiftId = excludeShiftId ?? shiftData.id;

  const shift: Shift = {
    id: shiftId ?? 0,
    storeId: shiftData.storeId,
    date: shiftData.date,
    startTime: shiftData.startTime,
    endTime: shiftData.endTime,
    positionId: shiftData.positionId,
    requiredSkillIds: shiftData.requiredSkillIds,
    employeeId: shiftData.employeeId,
  };

  const weekStart = getWeekStart(shiftData.date);
  const weekEnd = getWeekEnd(weekStart);
  const allWeekShifts = await shiftRepository.getByStoreIdAndWeek(shiftData.storeId, weekStart);
  const allShiftsOfDay = allWeekShifts.filter((s) => s.date === shiftData.date && s.id !== shiftId);

  const understaffedWarning = checkUnderstaffed(shift, allShiftsOfDay);
  if (understaffedWarning) warnings.push(understaffedWarning);

  if (shiftData.employeeId !== null) {
    const employee = await employeeRepository.getById(shiftData.employeeId);
    if (employee) {
      const skillWarning = checkSkillMismatch(shift, employee);
      if (skillWarning) warnings.push(skillWarning);

      const availableWarning = checkAvailableSlot(shift, employee);
      if (availableWarning) warnings.push(availableWarning);

      const employeeShifts = allWeekShifts.filter((s) => s.employeeId === shiftData.employeeId);
      const timeConflictWarning = checkTimeConflict(shift, employeeShifts);
      if (timeConflictWarning) warnings.push(timeConflictWarning);

      const approvedLeaves = await leaveRepository.getApprovedByEmployeeAndDateRange(
        shiftData.employeeId,
        weekStart,
        weekEnd,
      );
      const leaveWarning = checkLeaveConflict(shift, approvedLeaves);
      if (leaveWarning) warnings.push(leaveWarning);

      const hoursWarning = checkWeeklyHours(shift, employee, allWeekShifts);
      if (hoursWarning) warnings.push(hoursWarning);
    }
  }

  return warnings;
};

export default {
  checkUnderstaffed,
  checkSkillMismatch,
  checkTimeConflict,
  checkAvailableSlot,
  checkLeaveConflict,
  checkWeeklyHours,
  validateShift,
};
