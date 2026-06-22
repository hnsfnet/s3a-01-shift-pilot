import db from '../db/connection.js';
import type { Shift } from '../../shared/types.js';

interface ShiftRow {
  id: number;
  store_id: number;
  date: string;
  start_time: string;
  end_time: string;
  position_id: number;
  employee_id: number | null;
}

interface ShiftCreateInput {
  storeId: number;
  date: string;
  startTime: string;
  endTime: string;
  positionId: number;
  requiredSkillIds: number[];
  employeeId: number | null;
}

interface ShiftUpdateInput {
  date?: string;
  startTime?: string;
  endTime?: string;
  positionId?: number;
  requiredSkillIds?: number[];
  employeeId?: number | null;
}

const mapRow = (row: ShiftRow, requiredSkillIds: number[]): Shift => ({
  id: row.id,
  storeId: row.store_id,
  date: row.date,
  startTime: row.start_time,
  endTime: row.end_time,
  positionId: row.position_id,
  requiredSkillIds,
  employeeId: row.employee_id,
});

const getSkillIdsByShiftId = (shiftId: number): number[] => {
  const stmt = db.prepare('SELECT skill_id FROM shift_skills WHERE shift_id = ?');
  const rows = stmt.all(shiftId) as { skill_id: number }[];
  return rows.map((r) => r.skill_id);
};

const getSkillIdsByShiftIds = (shiftIds: number[]): Map<number, number[]> => {
  const result = new Map<number, number[]>();
  if (shiftIds.length === 0) return result;

  const placeholders = shiftIds.map(() => '?').join(',');
  const stmt = db.prepare(`SELECT shift_id, skill_id FROM shift_skills WHERE shift_id IN (${placeholders})`);
  const rows = stmt.all(...shiftIds) as { shift_id: number; skill_id: number }[];

  for (const row of rows) {
    if (!result.has(row.shift_id)) {
      result.set(row.shift_id, []);
    }
    result.get(row.shift_id)!.push(row.skill_id);
  }

  return result;
};

const getWeekEndDate = (weekStart: string): string => {
  const start = new Date(weekStart);
  start.setDate(start.getDate() + 6);
  return start.toISOString().split('T')[0];
};

const getByStoreIdAndWeek = (storeId: number, weekStart: string): Shift[] => {
  const weekEnd = getWeekEndDate(weekStart);
  const stmt = db.prepare(
    'SELECT id, store_id, date, start_time, end_time, position_id, employee_id FROM shifts WHERE store_id = ? AND date BETWEEN ? AND ? ORDER BY date, start_time',
  );
  const rows = stmt.all(storeId, weekStart, weekEnd) as ShiftRow[];

  if (rows.length === 0) return [];

  const shiftIds = rows.map((r) => r.id);
  const skillsMap = getSkillIdsByShiftIds(shiftIds);

  return rows.map((row) => mapRow(row, skillsMap.get(row.id) || []));
};

const getById = (id: number): Shift | undefined => {
  const stmt = db.prepare(
    'SELECT id, store_id, date, start_time, end_time, position_id, employee_id FROM shifts WHERE id = ?',
  );
  const row = stmt.get(id) as ShiftRow | undefined;
  if (!row) return undefined;

  const requiredSkillIds = getSkillIdsByShiftId(id);
  return mapRow(row, requiredSkillIds);
};

const create = (input: ShiftCreateInput): Shift => {
  const insertShift = db.transaction((data: ShiftCreateInput) => {
    const stmt = db.prepare(
      'INSERT INTO shifts (store_id, date, start_time, end_time, position_id, employee_id) VALUES (?, ?, ?, ?, ?, ?)',
    );
    const result = stmt.run(
      data.storeId,
      data.date,
      data.startTime,
      data.endTime,
      data.positionId,
      data.employeeId,
    );
    const shiftId = result.lastInsertRowid as number;

    const insertSkill = db.prepare('INSERT INTO shift_skills (shift_id, skill_id) VALUES (?, ?)');
    for (const skillId of data.requiredSkillIds) {
      insertSkill.run(shiftId, skillId);
    }

    return shiftId;
  });

  const shiftId = insertShift(input);
  const created = getById(shiftId);
  if (!created) {
    throw new Error('Failed to create shift');
  }
  return created;
};

const update = (id: number, input: ShiftUpdateInput): Shift | undefined => {
  const existing = getById(id);
  if (!existing) return undefined;

  const updateShift = db.transaction((shiftId: number, data: ShiftUpdateInput) => {
    const fields: string[] = [];
    const values: unknown[] = [];

    if (data.date !== undefined) {
      fields.push('date = ?');
      values.push(data.date);
    }
    if (data.startTime !== undefined) {
      fields.push('start_time = ?');
      values.push(data.startTime);
    }
    if (data.endTime !== undefined) {
      fields.push('end_time = ?');
      values.push(data.endTime);
    }
    if (data.positionId !== undefined) {
      fields.push('position_id = ?');
      values.push(data.positionId);
    }
    if (data.employeeId !== undefined) {
      fields.push('employee_id = ?');
      values.push(data.employeeId);
    }

    if (fields.length > 0) {
      values.push(shiftId);
      const stmt = db.prepare(`UPDATE shifts SET ${fields.join(', ')} WHERE id = ?`);
      stmt.run(...values);
    }

    if (data.requiredSkillIds !== undefined) {
      db.prepare('DELETE FROM shift_skills WHERE shift_id = ?').run(shiftId);
      const insertSkill = db.prepare('INSERT INTO shift_skills (shift_id, skill_id) VALUES (?, ?)');
      for (const skillId of data.requiredSkillIds) {
        insertSkill.run(shiftId, skillId);
      }
    }
  });

  updateShift(id, input);
  return getById(id);
};

const remove = (id: number): boolean => {
  const deleteSkills = db.prepare('DELETE FROM shift_skills WHERE shift_id = ?');
  const deleteShift = db.prepare('DELETE FROM shifts WHERE id = ?');

  const deleteAll = db.transaction((shiftId: number) => {
    deleteSkills.run(shiftId);
    return deleteShift.run(shiftId).changes > 0;
  });

  return deleteAll(id);
};

const getByEmployeeIdAndDateRange = (
  employeeId: number,
  startDate: string,
  endDate: string,
): Shift[] => {
  const stmt = db.prepare(
    'SELECT id, store_id, date, start_time, end_time, position_id, employee_id FROM shifts WHERE employee_id = ? AND date BETWEEN ? AND ? ORDER BY date, start_time',
  );
  const rows = stmt.all(employeeId, startDate, endDate) as ShiftRow[];

  if (rows.length === 0) return [];

  const shiftIds = rows.map((r) => r.id);
  const skillsMap = getSkillIdsByShiftIds(shiftIds);

  return rows.map((row) => mapRow(row, skillsMap.get(row.id) || []));
};

export default {
  getByStoreIdAndWeek,
  getById,
  create,
  update,
  delete: remove,
  getByEmployeeIdAndDateRange,
};
