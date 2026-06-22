import { shiftRepository, leaveRepository, employeeRepository } from '../repositories/index.js';

export interface SummaryData {
  todayOpenShifts: number;
  pendingLeaves: number;
  overHoursEmployees: number;
}

const getWeekStart = (date: string): string => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(d.setDate(diff));
  return monday.toISOString().split('T')[0];
};

const timeToMinutes = (time: string): number => {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};

const calculateShiftHours = (startTime: string, endTime: string): number => {
  const start = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);
  return (end - start) / 60;
};

const getSummary = (storeId: number): SummaryData => {
  const today = new Date().toISOString().split('T')[0];
  const weekStart = getWeekStart(today);

  const weekShifts = shiftRepository.getByStoreIdAndWeek(storeId, weekStart);
  const todayShifts = weekShifts.filter((s) => s.date === today);
  const todayOpenShifts = todayShifts.filter((s) => s.employeeId === null).length;

  const allLeaves = leaveRepository.getByStoreId(storeId);
  const pendingLeaves = allLeaves.filter((l) => l.status === 'pending').length;

  const employees = employeeRepository.getByStoreId(storeId);
  let overHoursEmployees = 0;

  for (const employee of employees) {
    const employeeShifts = weekShifts.filter((s) => s.employeeId === employee.id);
    const totalHours = employeeShifts.reduce(
      (sum, s) => sum + calculateShiftHours(s.startTime, s.endTime),
      0,
    );
    if (totalHours > employee.weeklyHoursLimit) {
      overHoursEmployees++;
    }
  }

  return {
    todayOpenShifts,
    pendingLeaves,
    overHoursEmployees,
  };
};

export default {
  getSummary,
};
