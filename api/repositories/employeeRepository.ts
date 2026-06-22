import db from '../db/connection.js';
import type { Employee, TimeSlot } from '../../shared/types.js';

interface EmployeeRow {
  id: number;
  name: string;
  store_id: number;
  position_id: number;
  available_slots: string;
  weekly_hours_limit: number;
}

const mapRow = (row: EmployeeRow, skillIds: number[]): Employee => ({
  id: row.id,
  name: row.name,
  storeId: row.store_id,
  positionId: row.position_id,
  skillIds,
  availableSlots: JSON.parse(row.available_slots) as TimeSlot[],
  weeklyHoursLimit: row.weekly_hours_limit,
});

const getSkillIdsByEmployeeId = (employeeId: number): number[] => {
  const stmt = db.prepare('SELECT skill_id FROM employee_skills WHERE employee_id = ?');
  const rows = stmt.all(employeeId) as { skill_id: number }[];
  return rows.map((r) => r.skill_id);
};

const getSkillIdsByEmployeeIds = (employeeIds: number[]): Map<number, number[]> => {
  const result = new Map<number, number[]>();
  if (employeeIds.length === 0) return result;

  const placeholders = employeeIds.map(() => '?').join(',');
  const stmt = db.prepare(`SELECT employee_id, skill_id FROM employee_skills WHERE employee_id IN (${placeholders})`);
  const rows = stmt.all(...employeeIds) as { employee_id: number; skill_id: number }[];

  for (const row of rows) {
    if (!result.has(row.employee_id)) {
      result.set(row.employee_id, []);
    }
    result.get(row.employee_id)!.push(row.skill_id);
  }

  return result;
};

const getByStoreId = (storeId: number): Employee[] => {
  const stmt = db.prepare(
    'SELECT id, name, store_id, position_id, available_slots, weekly_hours_limit FROM employees WHERE store_id = ?',
  );
  const rows = stmt.all(storeId) as EmployeeRow[];

  if (rows.length === 0) return [];

  const employeeIds = rows.map((r) => r.id);
  const skillsMap = getSkillIdsByEmployeeIds(employeeIds);

  return rows.map((row) => mapRow(row, skillsMap.get(row.id) || []));
};

const getById = (id: number): Employee | undefined => {
  const stmt = db.prepare(
    'SELECT id, name, store_id, position_id, available_slots, weekly_hours_limit FROM employees WHERE id = ?',
  );
  const row = stmt.get(id) as EmployeeRow | undefined;
  if (!row) return undefined;

  const skillIds = getSkillIdsByEmployeeId(id);
  return mapRow(row, skillIds);
};

const getByIds = (ids: number[]): Employee[] => {
  if (ids.length === 0) return [];

  const placeholders = ids.map(() => '?').join(',');
  const stmt = db.prepare(
    `SELECT id, name, store_id, position_id, available_slots, weekly_hours_limit FROM employees WHERE id IN (${placeholders})`,
  );
  const rows = stmt.all(...ids) as EmployeeRow[];

  const skillsMap = getSkillIdsByEmployeeIds(ids);
  return rows.map((row) => mapRow(row, skillsMap.get(row.id) || []));
};

export default {
  getByStoreId,
  getById,
  getByIds,
};
