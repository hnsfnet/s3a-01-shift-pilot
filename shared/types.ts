export interface Store {
  id: number;
  name: string;
  address: string;
}

export interface Position {
  id: number;
  name: string;
}

export interface Skill {
  id: number;
  name: string;
}

export interface TimeSlot {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}

export interface Employee {
  id: number;
  name: string;
  storeId: number;
  positionId: number;
  skillIds: number[];
  availableSlots: TimeSlot[];
  weeklyHoursLimit: number;
}

export interface Shift {
  id: number;
  storeId: number;
  date: string;
  startTime: string;
  endTime: string;
  positionId: number;
  requiredSkillIds: number[];
  employeeId: number | null;
}

export interface LeaveRequest {
  id: number;
  employeeId: number;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  type: 'annual' | 'sick' | 'personal';
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface ValidationWarning {
  type: 'understaffed' | 'skill_mismatch' | 'time_conflict' | 'over_hours';
  severity: 'error' | 'warning';
  message: string;
}

export interface EmployeeWorkload {
  employeeId: number;
  employeeName: string;
  scheduledHours: number;
  weeklyLimit: number;
}

export interface SummaryData {
  storeId: number;
  weekStart: string;
  totalEmployees: number;
  totalShifts: number;
  assignedShifts: number;
  unassignedShifts: number;
  todayOpenShifts: number;
  totalScheduledHours: number;
  pendingLeaves: number;
  approvedLeaves: number;
  overHoursEmployees: number;
  employeeWorkloads: EmployeeWorkload[];
}
